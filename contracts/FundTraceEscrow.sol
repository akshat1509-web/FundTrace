// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FundTraceEscrow
 * @notice Enforces milestone-based escrow locking and verifier-authorized tranche release.
 * Financial Invariants Enforced:
 * 1. Sum of milestone allocations equals totalTarget (immutable after deployment).
 * 2. Cumulative released funds cannot exceed total raised funds.
 * 3. A milestone cannot be released more than once.
 * 4. Released amount strictly equals the milestone target allocation.
 * 5. Only the designated NGO can submit milestone completion evidence.
 * 6. Only the designated Verifier can approve/reject milestones.
 * 7. All financial transfers and state changes emit structured events.
 */
contract FundTraceEscrow {
    enum MilestoneStatus {
        Pending,
        Submitted,
        Approved,
        Released,
        Rejected
    }

    struct Milestone {
        string title;
        uint256 targetAmount;
        uint256 releasedAmount;
        string evidenceUri;
        bytes32 evidenceHash;
        MilestoneStatus status;
    }

    address public immutable factory;
    address public immutable ngoWallet;
    address public immutable verifier;
    string public campaignId;
    uint256 public immutable totalTarget;
    uint256 public totalRaised;
    uint256 public totalReleased;
    bool public isCompleted;

    Milestone[] public milestones;
    mapping(address => uint256) public donorContributions;

    // Events
    event DonationReceived(
        address indexed donor,
        uint256 amount,
        uint256 totalRaised,
        string message
    );
    event MilestoneEvidenceSubmitted(
        uint256 indexed milestoneIndex,
        string evidenceUri,
        bytes32 evidenceHash
    );
    event MilestoneVerified(
        uint256 indexed milestoneIndex,
        address indexed verifier,
        bool approved,
        string comments
    );
    event FundsReleased(
        uint256 indexed milestoneIndex,
        uint256 amount,
        address indexed recipient
    );
    event CampaignCompleted();

    modifier onlyNGO() {
        require(msg.sender == ngoWallet, "FundTrace: Caller is not the authorized NGO");
        _;
    }

    modifier onlyVerifier() {
        require(msg.sender == verifier, "FundTrace: Caller is not the authorized verifier");
        _;
    }

    constructor(
        address _ngoWallet,
        address _verifier,
        string memory _campaignId,
        string[] memory _titles,
        uint256[] memory _targets
    ) {
        require(_ngoWallet != address(0), "FundTrace: Invalid NGO wallet");
        require(_verifier != address(0), "FundTrace: Invalid verifier wallet");
        require(_titles.length == _targets.length && _titles.length > 0, "FundTrace: Invalid milestone arrays");

        factory = msg.sender;
        ngoWallet = _ngoWallet;
        verifier = _verifier;
        campaignId = _campaignId;

        uint256 sumTargets = 0;
        for (uint256 i = 0; i < _titles.length; i++) {
            require(_targets[i] > 0, "FundTrace: Milestone target must be > 0");
            milestones.push(
                Milestone({
                    title: _titles[i],
                    targetAmount: _targets[i],
                    releasedAmount: 0,
                    evidenceUri: "",
                    evidenceHash: bytes32(0),
                    status: MilestoneStatus.Pending
                })
            );
            sumTargets += _targets[i];
        }
        totalTarget = sumTargets;
    }

    /**
     * @notice Allows donors to contribute native currency into the escrow.
     * @param message Optional message attached to the donation.
     */
    function donate(string calldata message) external payable {
        require(msg.value > 0, "FundTrace: Donation must be > 0");
        require(!isCompleted, "FundTrace: Campaign is already completed");

        donorContributions[msg.sender] += msg.value;
        totalRaised += msg.value;

        emit DonationReceived(msg.sender, msg.value, totalRaised, message);
    }

    /**
     * @notice Allows the NGO to submit completion evidence for a milestone.
     * @param index Milestone index.
     * @param evidenceUri URI link to proof/documentation.
     * @param evidenceHash Cryptographic SHA-256 hash of the evidence for integrity.
     */
    function submitMilestoneEvidence(
        uint256 index,
        string calldata evidenceUri,
        bytes32 evidenceHash
    ) external onlyNGO {
        require(index < milestones.length, "FundTrace: Milestone index out of bounds");
        Milestone storage m = milestones[index];
        require(
            m.status == MilestoneStatus.Pending || m.status == MilestoneStatus.Rejected,
            "FundTrace: Milestone is not in a submittable state"
        );
        require(bytes(evidenceUri).length > 0, "FundTrace: Evidence URI cannot be empty");

        m.evidenceUri = evidenceUri;
        m.evidenceHash = evidenceHash;
        m.status = MilestoneStatus.Submitted;

        emit MilestoneEvidenceSubmitted(index, evidenceUri, evidenceHash);
    }

    /**
     * @notice Allows the authorized verifier to approve or reject a submitted milestone.
     * @param index Milestone index.
     * @param approved True to approve, false to reject.
     * @param comments Verification audit notes.
     */
    function verifyMilestone(
        uint256 index,
        bool approved,
        string calldata comments
    ) external onlyVerifier {
        require(index < milestones.length, "FundTrace: Milestone index out of bounds");
        Milestone storage m = milestones[index];
        require(
            m.status == MilestoneStatus.Submitted,
            "FundTrace: Milestone must be in Submitted state to verify"
        );

        if (approved) {
            m.status = MilestoneStatus.Approved;
        } else {
            m.status = MilestoneStatus.Rejected;
        }

        emit MilestoneVerified(index, msg.sender, approved, comments);
    }

    /**
     * @notice Releases approved milestone funds to the NGO operational wallet.
     * @param index Milestone index.
     */
    function releaseMilestoneFunds(uint256 index) external {
        require(index < milestones.length, "FundTrace: Milestone index out of bounds");
        Milestone storage m = milestones[index];
        require(
            m.status == MilestoneStatus.Approved,
            "FundTrace: Milestone is not approved for release"
        );
        require(m.releasedAmount == 0, "FundTrace: Milestone tranche already released");

        uint256 amountToRelease = m.targetAmount;
        require(
            address(this).balance >= amountToRelease,
            "FundTrace: Insufficient escrow contract balance"
        );
        require(
            totalReleased + amountToRelease <= totalRaised,
            "FundTrace: Cumulative releases cannot exceed total raised"
        );

        m.status = MilestoneStatus.Released;
        m.releasedAmount = amountToRelease;
        totalReleased += amountToRelease;

        (bool sent, ) = ngoWallet.call{value: amountToRelease}("");
        require(sent, "FundTrace: Native currency transfer to NGO failed");

        emit FundsReleased(index, amountToRelease, ngoWallet);

        if (totalReleased >= totalTarget) {
            isCompleted = true;
            emit CampaignCompleted();
        }
    }

    // View Functions
    function getMilestone(uint256 index) external view returns (Milestone memory) {
        require(index < milestones.length, "FundTrace: Milestone index out of bounds");
        return milestones[index];
    }

    function getMilestonesCount() external view returns (uint256) {
        return milestones.length;
    }

    function getEscrowBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
