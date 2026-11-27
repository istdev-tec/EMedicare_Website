import "dotenv/config";
import bcrypt from "bcrypt";
import { z } from "zod";

import prisma from "../src/config/prisma.js";

const schema = z.object({
  email: z.string().trim().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Za-z]/)
    .regex(/[0-9]/)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});

async function createSuperAdmin() {
  const credentials = schema.parse({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });

  const email = credentials.email.toLowerCase();

  const existingUser = await prisma.users.findFirst({
    where: {
      email: {
        equals: email,
        mode: "insensitive",
      },
    },
  });

  if (existingUser) {
    console.log("An account with this email already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash(credentials.password, 10);

  await prisma.users.create({
    data: {
      full_name: "System Administrator",
      email,
      password_hash: passwordHash,
      role: "SUPER_ADMIN",
      email_verified: true,
      account_status: "ACTIVE",
    },
  });

  console.log("Super administrator created successfully.");
}

createSuperAdmin()
  .catch((error) => {
    console.error("Failed to create super administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
