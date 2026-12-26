// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./FundTraceEscrow.sol";

/**
 * @title FundTraceFactory
 * @notice Factory for deploying and registering FundTraceEscrow campaign contracts.
 */
contract FundTraceFactory {
    struct CampaignRecord {
        address escrowAddress;
        address ngoWallet;
        address verifier;
        string campaignId;
        uint256 totalTarget;
        uint256 createdAt;
    }

    CampaignRecord[] public deployedCampaigns;
    mapping(string => address) public campaignIdToEscrow;

    event CampaignDeployed(
        address indexed escrowAddress,
        address indexed ngoWallet,
        address indexed verifier,
        string campaignId,
        uint256 totalTarget
    );

    /**
     * @notice Deploys a new FundTraceEscrow contract for an NGO campaign.
     */
    function createCampaign(
        address _ngoWallet,
        address _verifier,
        string calldata _campaignId,
        string[] calldata _titles,
        uint256[] calldata _targets
    ) external returns (address) {
        require(campaignIdToEscrow[_campaignId] == address(0), "FundTraceFactory: Campaign ID already exists");

        FundTraceEscrow escrow = new FundTraceEscrow(
            _ngoWallet,
            _verifier,
            _campaignId,
            _titles,
            _targets
        );

        address escrowAddress = address(escrow);
        campaignIdToEscrow[_campaignId] = escrowAddress;

        deployedCampaigns.push(
            CampaignRecord({
                escrowAddress: escrowAddress,
                ngoWallet: _ngoWallet,
                verifier: _verifier,
                campaignId: _campaignId,
                totalTarget: escrow.totalTarget(),
                createdAt: block.timestamp
            })
        );

        emit CampaignDeployed(
            escrowAddress,
            _ngoWallet,
            _verifier,
            _campaignId,
            escrow.totalTarget()
        );

        return escrowAddress;
    }

    function getCampaignsCount() external view returns (uint256) {
        return deployedCampaigns.length;
    }

    function getAllCampaigns() external view returns (CampaignRecord[] memory) {
        return deployedCampaigns;
    }
}
