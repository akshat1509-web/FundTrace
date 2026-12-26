
# FundTrace — Blockchain-Based Donation Transparency Platform

### Bringing Transparency, Accountability, and Trust to Charitable Funding.

[![Live Project](https://img.shields.io/badge/Live_Project-FundTrace-16a34a?style=for-the-badge)](https://aesthetic-eclair-d4b033.netlify.app/)

## Overview

FundTrace is a blockchain-based donation transparency platform designed to make charitable funding more accountable, traceable, and transparent.

Traditional donation systems often make it difficult for donors to understand how their contributions are allocated, whether funded projects have achieved their intended milestones, and how organizations use the received funds.

FundTrace addresses this challenge through a milestone-based funding model that combines smart-contract escrow, verification workflows, and auditable expense records.

The platform is designed to connect donors, charitable organizations, and auditors through a transparent funding lifecycle.

## The Problem

Conventional donation systems face several challenges:

- Limited visibility into how donations are allocated.
- Difficulty tracking funds after they are transferred.
- Lack of structured milestone-based verification.
- Limited accountability for project expenses.
- Reduced donor confidence due to fragmented reporting.

FundTrace aims to make the movement and utilization of donated funds easier to track and verify.

## Core Features

### 1. Smart Contract-Based Escrow

A milestone-based funding model designed to hold donated funds in escrow until the relevant project conditions are satisfied.

### 2. Milestone-Based Fund Distribution

Projects can be divided into milestones, allowing funding to be released in stages rather than transferring the entire amount upfront.

### 3. Verification Workflow

An auditor-oriented verification process is designed to review milestone completion and supporting evidence before funds are released.

### 4. Transparent Fund Allocation

The platform's documented model supports proportional donor allocation and clearer visibility into how contributions relate to project funding.

### 5. Expense Tracking

A categorized, line-item expense audit trail is part of the platform's transparency model, helping stakeholders understand how funds are utilized.

### 6. Blockchain Integration

The project is configured with Solidity and Hardhat for smart-contract development, alongside Wagmi and Viem for blockchain connectivity.

## How FundTrace Works

The documented funding workflow follows these stages:

1. **Donation:** A donor contributes funds to a project.
2. **Escrow:** Funds are held through the smart-contract escrow model.
3. **Project Execution:** The organization works toward completing the defined project milestones.
4. **Evidence Submission:** Supporting evidence is submitted for milestone verification.
5. **Auditor Verification:** An authorized auditor reviews the submitted evidence.
6. **Fund Release:** Approved milestone funds can be released through the contract workflow.
7. **Expense Transparency:** Project expenses are documented through categorized records.

## System Workflow

```mermaid
flowchart TD
    A[Donor] --> B[Donation]
    B --> C[Smart Contract Escrow]
    C --> D[Project Milestones]
    D --> E[Organization Submits Evidence]
    E --> F[Auditor Verification]
    F --> G{Milestone Approved?}
    G -->|Yes| H[Release Approved Funds]
    G -->|No| I[Further Review]
    I --> E
    H --> J[Expense Records]
    J --> K[Transparent Audit Trail]
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Application framework |
| React 18 | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Interface styling |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and management |
| Solidity 0.8.24 | Smart contract development |
| Hardhat | Smart contract compilation and testing |
| OpenZeppelin | Smart contract libraries |
| Wagmi | Blockchain interaction |
| Viem | Ethereum-compatible blockchain utilities |
| Recharts | Data visualization |
| Zod | Schema validation |

## Architecture

FundTrace is structured around three main layers:

**1. Application Layer**
- Next.js application
- React-based interface
- TypeScript components
- Dashboard and user-facing workflows

**2. Data Layer**
- PostgreSQL database
- Prisma ORM
- Structured application data

**3. Blockchain Layer**
- Solidity smart contracts
- Hardhat development environment
- OpenZeppelin contract libraries
- Wagmi and Viem integration

## Development Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/akshat1509-web/FundTrace.git
```

### 2. Navigate to the Project

```bash
cd FundTrace
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

Configure the required values for:

- PostgreSQL database connection
- Local blockchain RPC
- Sepolia RPC, if required
- Smart contract addresses
- Application URL
- Deployment credentials, where applicable

Never commit your `.env` file or expose private keys.

### 5. Generate Prisma Client

```bash
npm run db:generate
```

### 6. Configure the Database

```bash
npm run db:push
```

### 7. Compile Smart Contracts

```bash
npm run contracts:compile
```

### 8. Start the Development Server

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## Smart Contract Development

The project includes a Hardhat configuration for Solidity 0.8.24.

Available scripts include:

| Command | Purpose |
|---|---|
| `npm run contracts:compile` | Compile smart contracts |
| `npm run contracts:test` | Run contract tests |
| `npm run contracts:node` | Start a local Hardhat blockchain |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Synchronize database schema |
| `npm run db:seed` | Seed database data |

The configured networks include a local Hardhat development environment and Sepolia testnet.

## Project Vision

FundTrace aims to make charitable funding more transparent by connecting donations, project milestones, verification, and expense accountability into a structured funding lifecycle.

The broader vision is to use blockchain technology not just to record transactions, but to improve trust between donors and the organizations responsible for utilizing their contributions.

## Live Deployment

Explore the deployed project:

**[FundTrace — Live Application](https://aesthetic-eclair-d4b033.netlify.app/)**

## Author

**Akshat Kumar Taank**

## License

Copyright © 2026 Akshat Kumar Taank. All rights reserved.

No permission is granted to copy, modify, redistribute, or commercially use this source code without prior written consent.
