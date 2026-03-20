import "dotenv/config";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const employees = [
    { userCode: "IND001", name: "Nicolas Vega" },
    { userCode: "IND002", name: "Laura Martinez" },
    { userCode: "IND003", name: "Camilo Diaz" }
  ];

  for (const employee of employees) {
    await prisma.employee.upsert({
      where: { userCode: employee.userCode },
      create: employee,
      update: {
        name: employee.name
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
