import { parseEther } from "viem";

export interface SeedMilestone {
  id: string;
  onChainIndex: number;
  title: string;
  description: string;
  deliverablesSummary: string;
  targetAmountWei: string; // wei string
  percentageBasisPts: number; // 10000 = 100%
  releasedAmountWei: string;
  deadline: string;
  status: "PENDING" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "RELEASED" | "REJECTED";
  evidenceDescription?: string;
  evidenceDocUrl?: string;
  evidenceIpfsHash?: string;
  submissionDate?: string;
  approvalDate?: string;
  releaseTxHash?: string;
  expenses: SeedExpense[];
  verificationLogs: SeedVerificationLog[];
}

export interface SeedExpense {
  id: string;
  title: string;
  description: string;
  category:
    | "SUPPLIES_MATERIALS"
    | "LOGISTICS_TRANSPORT"
    | "LABOR_CONTRACTORS"
    | "EQUIPMENT"
    | "ADMINISTRATIVE"
    | "MEDICAL"
    | "FOOD_WATER"
    | "OTHER";
  amountWei: string;
  currencySymbol: string;
  vendorName: string;
  vendorContact?: string;
  invoiceNumber?: string;
  receiptUrl?: string;
  receiptIpfsHash?: string;
  spentAt: string;
  recordedByWallet: string;
}

export interface SeedVerificationLog {
  id: string;
  verifierWallet: string;
  decision: "APPROVED" | "REJECTED";
  comments: string;
  txHash?: string;
  createdAt: string;
}

export interface SeedDonation {
  id: string;
  donorWallet: string;
  donorName?: string;
  donorEmail?: string;
  amountWei: string;
  currencySymbol: string;
  txHash: string;
  receiptNumber: string;
  message?: string;
  isAnonymous: boolean;
  timestamp: string;
}

export interface SeedCampaign {
  id: string;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  organizationLogo: string;
  organizationWallet: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerUrl: string;
  category:
    | "HEALTHCARE"
    | "EDUCATION"
    | "ENVIRONMENT"
    | "DISASTER_RELIEF"
    | "COMMUNITY_DEVELOPMENT"
    | "EMERGENCY_AID";
  targetAmountWei: string;
  raisedAmountWei: string;
  releasedAmountWei: string;
  spentAmountWei: string;
  currencySymbol: string;
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "CANCELLED";
  contractAddress: string;
  creationTxHash: string;
  verifierWallet: string;
  verifierName: string;
  startDate: string;
  endDate?: string;
  milestones: SeedMilestone[];
  donations: SeedDonation[];
}

export const INITIAL_SEED_CAMPAIGNS: SeedCampaign[] = [
  {
    id: "camp_clean_water_001",
    organizationId: "org_hopewater_global",
    organizationName: "HopeWater Global Initiative",
    organizationSlug: "hopewater-global",
    organizationLogo: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=150&auto=format&fit=crop&q=80",
    organizationWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    title: "Clean Water Wells for 10,000 People in Turkana Basin",
    slug: "turkana-clean-water-wells",
    summary:
      "Drilling 4 solar-powered borehole wells and establishing piped distribution stations in remote, drought-affected villages in Turkana.",
    description: `Access to clean drinking water is the single most urgent health crisis facing the Turkana Basin community. Currently, women and children walk over 8 kilometers daily to collect contaminated water from dry riverbeds.

This project delivers 4 deep-aquifer borehole wells equipped with solar submersible pumps, elevated 10,000-liter storage tanks, and multi-tap distribution kiosks. 

### Milestone-Gated Execution
1. **Phase 1 (Survey & Drilling)**: Hydrogeological surveying, heavy rig mobilization, drilling 4 boreholes to 120m depth, and water quality laboratory testing.
2. **Phase 2 (Solar Pumping & Storage)**: Installation of Lorentz solar submersible pumps, 10kW PV arrays, elevated steel towers, and food-grade storage tanks.
3. **Phase 3 (Distribution & Training)**: 4.2 km of underground distribution pipes, tap kiosks, and training local community water management committees.`,
    bannerUrl: "/images/campaigns/clean-water.svg",
    category: "ENVIRONMENT",
    targetAmountWei: parseEther("10.0").toString(), // 10.0 ETH
    raisedAmountWei: parseEther("8.5").toString(),  // 8.5 ETH
    releasedAmountWei: parseEther("3.0").toString(), // 3.0 ETH
    spentAmountWei: parseEther("2.85").toString(),   // 2.85 ETH
    currencySymbol: "ETH",
    status: "ACTIVE",
    contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    creationTxHash: "0x3a4b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
    verifierWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    verifierName: "Bureau Veritas Humanitarian Audits",
    startDate: "2026-08-01T00:00:00.000Z",
    milestones: [
      {
        id: "ms_water_01",
        onChainIndex: 0,
        title: "Phase 1: Hydrogeological Survey & Deep Well Drilling",
        description:
          "Geophysical survey, mobilizing drilling rigs to 4 sites, drilling down to 120 meters, and casing installation.",
        deliverablesSummary:
          "4 drilled and cased boreholes, certified water flow yield tests (>5m³/hr), and ISO-certified chemical/biological safety lab reports.",
        targetAmountWei: parseEther("3.0").toString(), // 3.0 ETH (30%)
        percentageBasisPts: 3000,
        releasedAmountWei: parseEther("3.0").toString(),
        deadline: "2026-08-15T00:00:00.000Z",
        status: "RELEASED",
        evidenceDescription:
          "All 4 boreholes successfully drilled and cased. Water flow rates exceeded target at 6.8 m³/hr. Water quality tests confirm 0% coliform bacteria and safe TDS levels.",
        evidenceDocUrl: "https://ipfs.io/ipfs/bafybeiclk4v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5",
        evidenceIpfsHash: "0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b",
        submissionDate: "2026-08-12T10:00:00.000Z",
        approvalDate: "2026-08-14T14:30:00.000Z",
        releaseTxHash: "0x8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e",
        verificationLogs: [
          {
            id: "vlog_01",
            verifierWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            decision: "APPROVED",
            comments:
              "Field engineer inspected all 4 wellheads on August 13. GPS coordinates verified against survey map. Water yield and lab toxicology certificates confirmed authentic.",
            txHash: "0x11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff",
            createdAt: "2026-08-14T14:30:00.000Z",
          },
        ],
        expenses: [
          {
            id: "exp_01",
            title: "Drilling Rig Mobilization & Heavy Machinery",
            description: "Transport of 2 hydraulic rotary drilling rigs, support trucks, and mud pumps to Turkana.",
            category: "LOGISTICS_TRANSPORT",
            amountWei: parseEther("0.95").toString(),
            currencySymbol: "ETH",
            vendorName: "Rift Valley Heavy Haulage Ltd",
            vendorContact: "dispatch@riftvalleyhaulage.co.ke",
            invoiceNumber: "INV-RVH-2026-881",
            receiptUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
            spentAt: "2026-08-04T09:00:00.000Z",
            recordedByWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          },
          {
            id: "exp_02",
            title: "Stainless Steel Well Casings & Gravel Packs",
            description: "480 meters of 8-inch slotted stainless steel casing pipes and graded silica sand filters.",
            category: "SUPPLIES_MATERIALS",
            amountWei: parseEther("1.20").toString(),
            currencySymbol: "ETH",
            vendorName: "AfriPipe Industrial Solutions",
            vendorContact: "sales@afripipe.co.ke",
            invoiceNumber: "INV-APS-9042",
            receiptUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x2345678901abcdef2345678901abcdef2345678901abcdef2345678901abcdef",
            spentAt: "2026-08-08T11:30:00.000Z",
            recordedByWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          },
          {
            id: "exp_03",
            title: "Hydrogeological Engineers & Local Drilling Crew",
            description: "10-day specialist drilling labor, mud logging, and site safety management.",
            category: "LABOR_CONTRACTORS",
            amountWei: parseEther("0.70").toString(),
            currencySymbol: "ETH",
            vendorName: "Equator Geoscience Services",
            vendorContact: "ops@equatorgeo.com",
            invoiceNumber: "INV-EGS-1104",
            receiptUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x3456789012abcdef3456789012abcdef3456789012abcdef3456789012abcdef",
            spentAt: "2026-08-11T16:00:00.000Z",
            recordedByWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          },
        ],
      },
      {
        id: "ms_water_02",
        onChainIndex: 1,
        title: "Phase 2: Solar Pumping Arrays & Elevated Storage Tanks",
        description:
          "Installing Lorentz submersible solar pumps, 10kW monocrystalline solar panel arrays with security cages, and 4x 10,000L elevated water storage tanks.",
        deliverablesSummary:
          "4 operational solar pump systems, steel support towers, UV-stabilized food grade tanks, and automated float-switch controls.",
        targetAmountWei: parseEther("4.0").toString(), // 4.0 ETH (40%)
        percentageBasisPts: 4000,
        releasedAmountWei: "0",
        deadline: "2026-09-10T00:00:00.000Z",
        status: "APPROVED",
        evidenceDescription:
          "Solar panels installed and tested with zero grid reliance. Pumps generating 7,200 liters/hour under peak sunlight. Water storage towers fully erected and pressure-tested.",
        evidenceDocUrl: "https://ipfs.io/ipfs/bafybeihpv6w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7",
        evidenceIpfsHash: "0x8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c",
        submissionDate: "2026-08-25T14:00:00.000Z",
        approvalDate: "2026-08-28T09:15:00.000Z",
        verificationLogs: [
          {
            id: "vlog_02",
            verifierWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            decision: "APPROVED",
            comments:
              "Verified solar inverter telemetry logs and drone photographic evidence. Solar pumping array operates as specified. Milestone approved and cleared for on-chain tranche release.",
            txHash: "0x223344556677889900aabbccddeeff11223344556677889900aabbccddeeff22",
            createdAt: "2026-08-28T09:15:00.000Z",
          },
        ],
        expenses: [],
      },
      {
        id: "ms_water_03",
        onChainIndex: 2,
        title: "Phase 3: Piped Distribution Kiosks & Community WASH Training",
        description:
          "Laying 4.2km HDPE piping to central village kiosks, installing metered distribution taps, and conducting sanitation and maintenance training.",
        deliverablesSummary:
          "8 community tap stands, water committee governance charter, and 12 trained local maintenance technicians.",
        targetAmountWei: parseEther("3.0").toString(), // 3.0 ETH (30%)
        percentageBasisPts: 3000,
        releasedAmountWei: "0",
        deadline: "2026-10-01T00:00:00.000Z",
        status: "PENDING",
        expenses: [],
        verificationLogs: [],
      },
    ],
    donations: [
      {
        id: "don_001",
        donorWallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        donorName: "Ananya Sharma",
        donorEmail: "ananya.sharma@example.com",
        amountWei: parseEther("2.5").toString(),
        currencySymbol: "ETH",
        txHash: "0xaa11bb22cc33dd44ee55ff667788990011223344556677889900aabbccddeeff",
        receiptNumber: "FT-2026-TURK-001",
        message: "Clean water changes everything. Grateful for this transparency!",
        isAnonymous: false,
        timestamp: "2026-08-02T14:22:00.000Z",
      },
      {
        id: "don_002",
        donorWallet: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4df",
        donorName: "Rohan Patel",
        donorEmail: "rohan.patel@example.com",
        amountWei: parseEther("3.0").toString(),
        currencySymbol: "ETH",
        txHash: "0xbb22cc33dd44ee55ff667788990011223344556677889900aabbccddeeffaa11",
        receiptNumber: "FT-2026-TURK-002",
        message: "Happy to fund the well drilling phase directly.",
        isAnonymous: false,
        timestamp: "2026-08-03T18:45:00.000Z",
      },
      {
        id: "don_003",
        donorWallet: "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
        amountWei: parseEther("1.0").toString(),
        currencySymbol: "ETH",
        txHash: "0xcc33dd44ee55ff667788990011223344556677889900aabbccddeeffaa11bb22",
        receiptNumber: "FT-2026-TURK-003",
        message: "Anonymous donation for solar pumps.",
        isAnonymous: true,
        timestamp: "2026-08-05T09:12:00.000Z",
      },
      {
        id: "don_004",
        donorWallet: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
        donorName: "Elena Rostova",
        donorEmail: "elena.r@example.org",
        amountWei: parseEther("2.0").toString(),
        currencySymbol: "ETH",
        txHash: "0xdd44ee55ff667788990011223344556677889900aabbccddeeffaa11bb22cc33",
        receiptNumber: "FT-2026-TURK-004",
        message: "Excited to watch the milestone verification process on-chain.",
        isAnonymous: false,
        timestamp: "2026-08-07T12:05:00.000Z",
      },
    ],
  },
  {
    id: "camp_flood_relief_002",
    organizationId: "org_rapid_relief",
    organizationName: "Rapid Relief International",
    organizationSlug: "rapid-relief",
    organizationLogo: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80",
    organizationWallet: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    title: "Emergency Medical & Sanitation Aid for Flood Victims",
    slug: "brahmaputra-flood-medical-aid",
    summary:
      "Rapid deployment of boat clinics, anti-venom supplies, water purification sachets, and trauma response across 14 inundated river islands.",
    description: `Severe seasonal flooding along the river basin has submerged over 450 villages, displacing 85,000 residents and cutting off primary health centers.

This emergency relief campaign funds immediate life-saving medical supplies, mobile medical boats, and cholera prevention kits. Every rupee is locked into three milestone tranches, verified by independent Red Cross field auditors before funds are released.`,
    bannerUrl: "/images/campaigns/flood-relief.svg",
    category: "DISASTER_RELIEF",
    targetAmountWei: parseEther("6.0").toString(), // 6.0 ETH
    raisedAmountWei: parseEther("4.5").toString(),  // 4.5 ETH
    releasedAmountWei: parseEther("2.5").toString(), // 2.5 ETH
    spentAmountWei: parseEther("2.40").toString(),   // 2.40 ETH
    currencySymbol: "ETH",
    status: "ACTIVE",
    contractAddress: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    creationTxHash: "0x4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c",
    verifierWallet: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    verifierName: "Disaster Assessment Field Auditor",
    startDate: "2026-08-10T00:00:00.000Z",
    milestones: [
      {
        id: "ms_flood_01",
        onChainIndex: 0,
        title: "Milestone 1: Emergency Trauma Kits & Anti-Venom Dispatch",
        description:
          "Immediate air and boat procurement of 2,000 sterile trauma kits, 500 vials of polyvalent snake anti-venom, and emergency antibiotics.",
        deliverablesSummary:
          "Receipts from licensed pharmaceutical distributors, customs dispatch notes, and district magistrate receipt confirmation.",
        targetAmountWei: parseEther("2.5").toString(),
        percentageBasisPts: 4167,
        releasedAmountWei: parseEther("2.5").toString(),
        deadline: "2026-08-18T00:00:00.000Z",
        status: "RELEASED",
        evidenceDescription:
          "Trauma supplies arrived at base camp on Aug 14 and were distributed across 8 forward aid posts. Invoices and photo verification submitted.",
        evidenceDocUrl: "https://ipfs.io/ipfs/bafybeihpv7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v8",
        evidenceIpfsHash: "0x9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d",
        submissionDate: "2026-08-15T12:00:00.000Z",
        approvalDate: "2026-08-16T17:00:00.000Z",
        releaseTxHash: "0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b",
        verificationLogs: [
          {
            id: "vlog_flood_01",
            verifierWallet: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
            decision: "APPROVED",
            comments:
              "Verified batch numbers on anti-venom vials and confirmed cold-chain storage compliance at Guwahati central warehouse.",
            txHash: "0x3344556677889900aabbccddeeff11223344556677889900aabbccddeeff33",
            createdAt: "2026-08-16T17:00:00.000Z",
          },
        ],
        expenses: [
          {
            id: "exp_flood_01",
            title: "500 Vials Polyvalent Snake Anti-Venom",
            description: "Cold-chain pharmaceutical delivery of WHO-standard anti-venom for snakebite emergency response.",
            category: "MEDICAL",
            amountWei: parseEther("1.40").toString(),
            currencySymbol: "ETH",
            vendorName: "Bharat Serum & Vaccines Ltd",
            vendorContact: "emergency@bharatserum.com",
            invoiceNumber: "BSV-MED-2026-4412",
            receiptUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x4567890123abcdef4567890123abcdef4567890123abcdef4567890123abcdef",
            spentAt: "2026-08-14T11:00:00.000Z",
            recordedByWallet: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
          },
          {
            id: "exp_flood_02",
            title: "2,000 Emergency Trauma Response Packs",
            description: "Surgical gauze, antiseptics, sutures, burn dressings, and IV saline bags.",
            category: "MEDICAL",
            amountWei: parseEther("1.00").toString(),
            currencySymbol: "ETH",
            vendorName: "Apex Surgical Supplies",
            vendorContact: "orders@apexsurgical.in",
            invoiceNumber: "APX-TR-9921",
            receiptUrl: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x5678901234abcdef5678901234abcdef5678901234abcdef5678901234abcdef",
            spentAt: "2026-08-15T09:30:00.000Z",
            recordedByWallet: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
          },
        ],
      },
      {
        id: "ms_flood_02",
        onChainIndex: 1,
        title: "Milestone 2: Mobile Riverboat Clinics & Water Purification",
        description:
          "Chartering and retrofitting 3 motorized riverboats as mobile triage clinics, distributing 50,000 Aquatabs water purification sachets.",
        deliverablesSummary:
          "Boat charter agreements, daily patient triage logs (>1,500 patients treated), and community water purification receipts.",
        targetAmountWei: parseEther("2.0").toString(),
        percentageBasisPts: 3333,
        releasedAmountWei: "0",
        deadline: "2026-09-01T00:00:00.000Z",
        status: "SUBMITTED",
        evidenceDescription:
          "3 boat clinics active since August 20. Over 1,840 villagers treated for waterborne diseases and skin infections. 50,000 Aquatabs distributed across 14 river islands.",
        evidenceDocUrl: "https://ipfs.io/ipfs/bafybeihpv8w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v9",
        evidenceIpfsHash: "0x0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e",
        submissionDate: "2026-08-27T16:00:00.000Z",
        expenses: [],
        verificationLogs: [],
      },
      {
        id: "ms_flood_03",
        onChainIndex: 2,
        title: "Milestone 3: Post-Flood Disease Surveillance & Water Well Sanitation",
        description:
          "Chlorination and shock-treatment of 200 submerged drinking wells and epidemiologic surveillance for malaria/leptospirosis.",
        deliverablesSummary:
          "Water test reports for 200 treated wells and district health directorate clearance certificate.",
        targetAmountWei: parseEther("1.5").toString(),
        percentageBasisPts: 2500,
        releasedAmountWei: "0",
        deadline: "2026-09-20T00:00:00.000Z",
        status: "PENDING",
        expenses: [],
        verificationLogs: [],
      },
    ],
    donations: [
      {
        id: "don_flood_01",
        donorWallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        donorName: "Dr. Vikram Seth",
        donorEmail: "vikram.seth@healthnet.org",
        amountWei: parseEther("2.5").toString(),
        currencySymbol: "ETH",
        txHash: "0xee55ff667788990011223344556677889900aabbccddeeffaa11bb22cc33dd44",
        receiptNumber: "FT-2026-FLOOD-001",
        message: "For emergency anti-venom supply.",
        isAnonymous: false,
        timestamp: "2026-08-11T10:15:00.000Z",
      },
      {
        id: "don_flood_02",
        donorWallet: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
        donorName: "Kavita Nair",
        donorEmail: "kavita.nair@example.com",
        amountWei: parseEther("2.0").toString(),
        currencySymbol: "ETH",
        txHash: "0xff667788990011223344556677889900aabbccddeeffaa11bb22cc33dd44ee55",
        receiptNumber: "FT-2026-FLOOD-002",
        message: "Sending prayers to the affected families.",
        isAnonymous: false,
        timestamp: "2026-08-12T15:30:00.000Z",
      },
    ],
  },
  {
    id: "camp_solar_clinic_003",
    organizationId: "org_solhealth",
    organizationName: "SolHealth Global Foundation",
    organizationSlug: "solhealth",
    organizationLogo: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=150&auto=format&fit=crop&q=80",
    organizationWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    title: "Solar Power & Vaccine Cold Chain for Rural Maternity Clinic",
    slug: "rural-solar-maternity-clinic",
    summary:
      "Installing a 15kW off-grid solar and battery storage system to provide 24/7 electricity for emergency nighttime births and vaccine refrigeration.",
    description: `The primary rural healthcare center in Daringbadi currently experiences 14+ hours of daily blackouts, forcing midwives to perform emergency cesareans by candlelight and spoiling hundreds of infant vaccines.

This initiative installs a high-reliability solar microgrid with lithium-iron-phosphate (LiFePO4) battery storage, medical-grade vaccine refrigerators, and continuous energy telemetry.`,
    bannerUrl: "/images/campaigns/solar-clinic.svg",
    category: "HEALTHCARE",
    targetAmountWei: parseEther("8.0").toString(), // 8.0 ETH
    raisedAmountWei: parseEther("8.0").toString(),  // 8.0 ETH (100% Funded)
    releasedAmountWei: parseEther("4.0").toString(), // 4.0 ETH
    spentAmountWei: parseEther("3.90").toString(),   // 3.90 ETH
    currencySymbol: "ETH",
    status: "ACTIVE",
    contractAddress: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
    creationTxHash: "0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d",
    verifierWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    verifierName: "Clean Energy & Healthcare Audit Board",
    startDate: "2026-08-05T00:00:00.000Z",
    milestones: [
      {
        id: "ms_solar_01",
        onChainIndex: 0,
        title: "Milestone 1: 15kW Solar PV Array & LiFePO4 Battery Bank",
        description:
          "Roof mounting of 36 tier-1 monocrystalline panels, 30kWh lithium iron phosphate battery cabinet, and 10kW hybrid inverter.",
        deliverablesSummary:
          "Grid interconnection certificate, electrical inspection compliance, and 48-hour continuous power telemetry graph.",
        targetAmountWei: parseEther("4.0").toString(),
        percentageBasisPts: 5000,
        releasedAmountWei: parseEther("4.0").toString(),
        deadline: "2026-08-20T00:00:00.000Z",
        status: "RELEASED",
        evidenceDescription:
          "Solar microgrid completed. Clinic has had zero power interruptions since August 18. Telemetry dashboard is publicly accessible.",
        evidenceDocUrl: "https://ipfs.io/ipfs/bafybeihpv9w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v7w5v0",
        evidenceIpfsHash: "0x1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f",
        submissionDate: "2026-08-18T15:00:00.000Z",
        approvalDate: "2026-08-19T11:00:00.000Z",
        releaseTxHash: "0xab12cd34ef56ab78cd90ef12ab34cd56ef78ab90cd12ef34ab56cd78ef90ab12",
        verificationLogs: [
          {
            id: "vlog_solar_01",
            verifierWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            decision: "APPROVED",
            comments:
              "Certified electrical engineer confirmed wiring, grounding, and surge protection meet hospital standards. Battery warranty registered.",
            txHash: "0x44556677889900aabbccddeeff11223344556677889900aabbccddeeff44",
            createdAt: "2026-08-19T11:00:00.000Z",
          },
        ],
        expenses: [
          {
            id: "exp_solar_01",
            title: "36x 420W Monocrystalline PV Panels & Mounting Racks",
            description: "High-efficiency bifacial solar modules and anodized aluminum roof racking.",
            category: "EQUIPMENT",
            amountWei: parseEther("1.80").toString(),
            currencySymbol: "ETH",
            vendorName: "SunPower India Solutions",
            vendorContact: "sales@sunpowerindia.com",
            invoiceNumber: "SPI-2026-7781",
            receiptUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x6789012345abcdef6789012345abcdef6789012345abcdef6789012345abcdef",
            spentAt: "2026-08-10T14:00:00.000Z",
            recordedByWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          },
          {
            id: "exp_solar_02",
            title: "30kWh LiFePO4 Battery Storage & Hybrid Inverter",
            description: "Hospital-grade battery storage cabinet with integrated fire suppression and 6,000 cycle warranty.",
            category: "EQUIPMENT",
            amountWei: parseEther("2.10").toString(),
            currencySymbol: "ETH",
            vendorName: "VoltMax Industrial Energy",
            vendorContact: "support@voltmax.in",
            invoiceNumber: "VMX-BAT-8802",
            receiptUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&auto=format&fit=crop&q=80",
            receiptIpfsHash: "0x7890123456abcdef7890123456abcdef7890123456abcdef7890123456abcdef",
            spentAt: "2026-08-14T16:30:00.000Z",
            recordedByWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          },
        ],
      },
      {
        id: "ms_solar_02",
        onChainIndex: 1,
        title: "Milestone 2: Medical Vaccine Refrigeration & LED Surgical Lighting",
        description:
          "Procuring 2 WHO-prequalified solar direct drive vaccine refrigerators and installing surgical lighting in delivery suites.",
        deliverablesSummary:
          "Refrigeration continuous temperature logs (2°C to 8°C) and clinical lighting sign-off from Chief Medical Officer.",
        targetAmountWei: parseEther("2.5").toString(),
        percentageBasisPts: 3125,
        releasedAmountWei: "0",
        deadline: "2026-09-15T00:00:00.000Z",
        status: "IN_PROGRESS",
        expenses: [],
        verificationLogs: [],
      },
      {
        id: "ms_solar_03",
        onChainIndex: 2,
        title: "Milestone 3: 2-Year Maintenance Fund & Training",
        description:
          "Establishing local spare parts inventory, inverter maintenance contract, and training 4 hospital staff members.",
        deliverablesSummary:
          "Signed service level agreement (SLA) with certified regional solar technician and training certificates.",
        targetAmountWei: parseEther("1.5").toString(),
        percentageBasisPts: 1875,
        releasedAmountWei: "0",
        deadline: "2026-10-15T00:00:00.000Z",
        status: "PENDING",
        expenses: [],
        verificationLogs: [],
      },
    ],
    donations: [
      {
        id: "don_solar_01",
        donorWallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        donorName: "Ananya Sharma",
        donorEmail: "ananya.sharma@example.com",
        amountWei: parseEther("4.0").toString(),
        currencySymbol: "ETH",
        txHash: "0x11aabbccddeeff0011223344556677889900aabbccddeeffaa11bb22cc33dd44",
        receiptNumber: "FT-2026-SOL-001",
        message: "Empowering rural mothers and babies with 24/7 clean energy.",
        isAnonymous: false,
        timestamp: "2026-08-06T11:00:00.000Z",
      },
      {
        id: "don_solar_02",
        donorWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        donorName: "Dr. Alok Verma",
        donorEmail: "alok.verma@example.com",
        amountWei: parseEther("4.0").toString(),
        currencySymbol: "ETH",
        txHash: "0x22bbccddeeff0011223344556677889900aabbccddeeffaa11bb22cc33dd44ee",
        receiptNumber: "FT-2026-SOL-002",
        message: "Matching grant for maternity clinic solar microgrid.",
        isAnonymous: false,
        timestamp: "2026-08-06T15:20:00.000Z",
      },
    ],
  },
];
