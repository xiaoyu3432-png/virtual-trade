import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/virtual_trade";
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function resetUsers() {
  console.log("Creating test users...");

  const passwordHash = await bcrypt.hash("123456", 12);

  // Create test users for each role
  const testUsers = [
    { name: "管理员", email: "admin@test.com", role: "admin" as const },
    { name: "卖家", email: "seller@test.com", role: "seller" as const },
    { name: "买家", email: "buyer@test.com", role: "buyer" as const },
    { name: "客服", email: "support@test.com", role: "support" as const },
  ];

  for (const userData of testUsers) {
    // Check if exists
    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, userData.email),
    });

    if (existing) {
      // Update role and password
      await db
        .update(schema.users)
        .set({ role: userData.role, passwordHash, banned: false })
        .where(eq(schema.users.email, userData.email));
      console.log(`Updated: ${userData.email} (${userData.role})`);
    } else {
      // Create new
      const [user] = await db
        .insert(schema.users)
        .values({
          name: userData.name,
          email: userData.email,
          passwordHash,
          role: userData.role,
        })
        .returning();
      await db.insert(schema.wallets).values({ userId: user.id });
      console.log(`Created: ${userData.email} (${userData.role})`);
    }
  }

  console.log("\nTest accounts:");
  console.log("  Admin:   admin@test.com / 123456");
  console.log("  Seller:  seller@test.com / 123456");
  console.log("  Buyer:   buyer@test.com / 123456");
  console.log("  Support: support@test.com / 123456");

  await client.end();
}

resetUsers().catch(console.error);
