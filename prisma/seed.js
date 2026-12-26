const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding FundTrace database...");

  // Clear existing
  await prisma.verificationLog.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.donation.deleteMany({});
  await prisma.milestone.deleteMany({});
  await prisma.campaign.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.organization.deleteMany({});

  // 1. Create Organizations
  const org1 = await prisma.organization.create({
    data: {
      id: "org_hopewater_global",
      name: "HopeWater Global Initiative",
      slug: "hopewater-global",
      description: "Dedicated to solving the clean water crisis across Sub-Saharan Africa and arid regions.",
      logoUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=150&auto=format&fit=crop&q=80",
      website: "https://hopewaterglobal.org",
      registrationNo: "NGO-KE-2018-99042",
      country: "Kenya",
      contactEmail: "contact@hopewaterglobal.org",
      walletAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      isVerified: true,
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      id: "org_rapid_relief",
      name: "Rapid Relief International",
      slug: "rapid-relief",
      description: "Emergency humanitarian response and disaster medicine deployment.",
      logoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80",
      website: "https://rapidrelief.ngo",
      registrationNo: "NGO-IN-2020-4410",
      country: "India",
      contactEmail: "ops@rapidrelief.ngo",
      walletAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
      isVerified: true,
    },
  });

  const org3 = await prisma.organization.create({
    data: {
      id: "org_solhealth",
      name: "SolHealth Global Foundation",
      slug: "solhealth",
      description: "Renewable energy infrastructure for rural hospitals and maternity clinics.",
      logoUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=150&auto=format&fit=crop&q=80",
      website: "https://solhealth.org",
      registrationNo: "NGO-US-501C3-78901",
      country: "United States",
      contactEmail: "info@solhealth.org",
      walletAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      isVerified: true,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
