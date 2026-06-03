import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/virtual_trade";
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function createAdmin() {
  const email = "admin@test.com";
  const password = "admin123";
  const passwordHash = await bcrypt.hash(password, 12);

  // Check if admin exists
  const existing = await db.query.users.findFirst({
    where: eq(schema.users.email, email),
  });

  if (existing) {
    await db
      .update(schema.users)
      .set({ role: "admin", passwordHash })
      .where(eq(schema.users.email, email));
    console.log(`Updated existing user to admin: ${email}`);
  } else {
    const [user] = await db
      .insert(schema.users)
      .values({
        name: "Admin",
        email,
        passwordHash,
        role: "admin",
      })
      .returning();

    await db.insert(schema.wallets).values({ userId: user.id });
    console.log(`Created admin user: ${email} / ${password}`);
  }

  // Also create a support user
  const supportEmail = "support@test.com";
  const supportExisting = await db.query.users.findFirst({
    where: eq(schema.users.email, supportEmail),
  });

  if (!supportExisting) {
    const [supportUser] = await db
      .insert(schema.users)
      .values({
        name: "Support",
        email: supportEmail,
        passwordHash,
        role: "support",
      })
      .returning();
    await db.insert(schema.wallets).values({ userId: supportUser.id });
    console.log(`Created support user: ${supportEmail} / ${password}`);
  }

  await client.end();
}

createAdmin().catch(console.error);
