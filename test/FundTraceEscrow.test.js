const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FundTraceEscrow & Factory Financial Invariants", function () {
  let factory, escrow;
  let deployer, ngo, verifier, donor1, donor2, unauthorized;
  const campaignId = "camp_clean_water_001";
  const titles = ["Phase 1: Well Drilling & Equipment", "Phase 2: Filtration & Distribution"];
  const targets = [ethers.parseEther("2.0"), ethers.parseEther("3.0")]; // Total: 5.0 ETH

  beforeEach(async function () {
    [deployer, ngo, verifier, donor1, donor2, unauthorized] = await ethers.getSigners();

    const FactoryContract = await ethers.getContractFactory("FundTraceFactory");
    factory = await FactoryContract.deploy();
    await factory.waitForDeployment();

    const tx = await factory.createCampaign(
      ngo.address,
      verifier.address,
      campaignId,
      titles,
      targets
    );
    await tx.wait();

    const escrowAddress = await factory.campaignIdToEscrow(campaignId);
    const EscrowContract = await ethers.getContractFactory("FundTraceEscrow");
    escrow = EscrowContract.attach(escrowAddress);
  });

  it("Invariant 1: Correctly initializes immutable targets and verifies total target calculation", async function () {
    expect(await escrow.ngoWallet()).to.equal(ngo.address);
    expect(await escrow.verifier()).to.equal(verifier.address);
    expect(await escrow.campaignId()).to.equal(campaignId);
    expect(await escrow.totalTarget()).to.equal(ethers.parseEther("5.0"));
    expect(await escrow.getMilestonesCount()).to.equal(2);

    const m0 = await escrow.getMilestone(0);
    expect(m0.title).to.equal(titles[0]);
    expect(m0.targetAmount).to.equal(targets[0]);
    expect(m0.status).to.equal(0); // Pending
  });

  it("Invariant 2: Donors can contribute; escrow balance and donor tracking update correctly", async function () {
    const donationAmount = ethers.parseEther("2.5");
    await expect(escrow.connect(donor1).donate("Supporting clean water project", { value: donationAmount }))
      .to.emit(escrow, "DonationReceived")
      .withArgs(donor1.address, donationAmount, donationAmount, "Supporting clean water project");

    expect(await escrow.totalRaised()).to.equal(donationAmount);
    expect(await escrow.donorContributions(donor1.address)).to.equal(donationAmount);
    expect(await escrow.getEscrowBalance()).to.equal(donationAmount);
  });

  it("Invariant 3 & 5: Access Control - Only NGO can submit evidence; Non-NGO is rejected", async function () {
    const dummyHash = ethers.keccak256(ethers.toUtf8Bytes("evidence doc"));

    // Unauthorized fails
    await expect(
      escrow.connect(unauthorized).submitMilestoneEvidence(0, "ipfs://QmDummy123", dummyHash)
    ).to.be.revertedWith("FundTrace: Caller is not the authorized NGO");

    // NGO succeeds
    await expect(
      escrow.connect(ngo).submitMilestoneEvidence(0, "ipfs://QmDummy123", dummyHash)
    )
      .to.emit(escrow, "MilestoneEvidenceSubmitted")
      .withArgs(0, "ipfs://QmDummy123", dummyHash);

    const m0 = await escrow.getMilestone(0);
    expect(m0.status).to.equal(1); // Submitted
  });

  it("Invariant 4 & 6: Access Control - Only Verifier can approve/reject; Non-verifier is rejected", async function () {
    const dummyHash = ethers.keccak256(ethers.toUtf8Bytes("evidence doc"));
    await escrow.connect(ngo).submitMilestoneEvidence(0, "ipfs://QmDummy123", dummyHash);

    // Non-verifier fails
    await expect(
      escrow.connect(unauthorized).verifyMilestone(0, true, "Looks good")
    ).to.be.revertedWith("FundTrace: Caller is not the authorized verifier");

    // Verifier succeeds
    await expect(
      escrow.connect(verifier).verifyMilestone(0, true, "Site audit passed. Invoices verified.")
    )
      .to.emit(escrow, "MilestoneVerified")
      .withArgs(0, verifier.address, true, "Site audit passed. Invoices verified.");

    const m0 = await escrow.getMilestone(0);
    expect(m0.status).to.equal(2); // Approved
  });

  it("Invariant 7: Milestone fund release executes exact tranche to NGO wallet and prevents double-release", async function () {
    // 1. Donor funds escrow with 4.0 ETH
    await escrow.connect(donor1).donate("Donation 1", { value: ethers.parseEther("4.0") });

    // 2. Submit milestone 0
    const dummyHash = ethers.keccak256(ethers.toUtf8Bytes("evidence 0"));
    await escrow.connect(ngo).submitMilestoneEvidence(0, "ipfs://Qm0", dummyHash);

    // 3. Verifier approves milestone 0
    await escrow.connect(verifier).verifyMilestone(0, true, "Approved milestone 0");

    // 4. Release milestone 0 (target is 2.0 ETH)
    const initialNgoBalance = await ethers.provider.getBalance(ngo.address);
    const releaseTx = await escrow.releaseMilestoneFunds(0);
    await releaseTx.wait();

    const finalNgoBalance = await ethers.provider.getBalance(ngo.address);
    expect(finalNgoBalance - initialNgoBalance).to.equal(ethers.parseEther("2.0"));

    expect(await escrow.totalReleased()).to.equal(ethers.parseEther("2.0"));
    expect(await escrow.getEscrowBalance()).to.equal(ethers.parseEther("2.0"));

    const m0 = await escrow.getMilestone(0);
    expect(m0.status).to.equal(3); // Released
    expect(m0.releasedAmount).to.equal(ethers.parseEther("2.0"));

    // Double release MUST fail
    await expect(escrow.releaseMilestoneFunds(0)).to.be.revertedWith(
      "FundTrace: Milestone is not approved for release"
    );
  });

  it("Invariant 8: Release cannot exceed total raised funds / available balance", async function () {
    // Only 1.0 ETH raised (milestone 0 target is 2.0 ETH)
    await escrow.connect(donor1).donate("Small donation", { value: ethers.parseEther("1.0") });

    const dummyHash = ethers.keccak256(ethers.toUtf8Bytes("evidence"));
    await escrow.connect(ngo).submitMilestoneEvidence(0, "ipfs://Qm", dummyHash);
    await escrow.connect(verifier).verifyMilestone(0, true, "Approved");

    // Attempting to release 2.0 ETH when balance is 1.0 ETH fails
    await expect(escrow.releaseMilestoneFunds(0)).to.be.revertedWith(
      "FundTrace: Insufficient escrow contract balance"
    );
  });
});
