import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/db/schema";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/virtual_trade";
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function seed() {
  console.log("Seeding database...");

  // Create categories
  const categoriesData = [
    { name: "游戏", slug: "games", description: "游戏账号、装备、皮肤", sortOrder: 1 },
    { name: "会员", slug: "memberships", description: "订阅账号、VIP会员", sortOrder: 2 },
    { name: "卡密", slug: "cards", description: "充值卡、礼品卡、激活码", sortOrder: 3 },
    { name: "数字内容", slug: "digital", description: "课程、模板、素材", sortOrder: 4 },
  ];

  const insertedCategories = await db
    .insert(schema.categories)
    .values(categoriesData)
    .returning();
  console.log(`Created ${insertedCategories.length} categories`);

  // Create seller user
  const passwordHash = await bcrypt.hash("123456", 12);
  const [seller] = await db
    .insert(schema.users)
    .values({
      name: "CardShop",
      email: "seller@test.com",
      passwordHash,
      role: "seller",
    })
    .returning();

  // Create wallet for seller
  await db.insert(schema.wallets).values({ userId: seller.id });
  console.log(`Created seller: seller@test.com / 123456`);

  // Create another seller
  const [seller2] = await db
    .insert(schema.users)
    .values({
      name: "GameTrader",
      email: "seller2@test.com",
      passwordHash,
      role: "seller",
    })
    .returning();
  await db.insert(schema.wallets).values({ userId: seller2.id });

  // Create products with keys
  const productsData = [
    {
      sellerId: seller.id,
      categoryId: insertedCategories[2].id, // cards
      title: "Steam 余额充值卡 $50",
      description: "Steam 平台余额充值卡，即买即用。支持全球区Steam账户。",
      price: "320.00",
      originalPrice: "350.00",
      stockCount: 10,
      soldCount: 234,
      status: "active" as const,
    },
    {
      sellerId: seller.id,
      categoryId: insertedCategories[1].id, // memberships
      title: "Netflix 高级会员 1个月",
      description: "Netflix Premium 4K 会员，支持4个设备同时观看。",
      price: "45.00",
      originalPrice: "65.00",
      stockCount: 20,
      soldCount: 567,
      status: "active" as const,
    },
    {
      sellerId: seller2.id,
      categoryId: insertedCategories[0].id, // games
      title: "原神五星账号 - 雷电将军+胡桃",
      description: "冒险等级55，拥有雷电将军、胡桃等限定角色。绑邮可改。",
      price: "299.00",
      originalPrice: "500.00",
      stockCount: 3,
      soldCount: 12,
      status: "active" as const,
    },
    {
      sellerId: seller.id,
      categoryId: insertedCategories[1].id, // memberships
      title: "ChatGPT Plus 账号 1个月",
      description: "OpenAI ChatGPT Plus 会员，GPT-4 无限使用。",
      price: "128.00",
      originalPrice: "150.00",
      stockCount: 15,
      soldCount: 89,
      status: "active" as const,
    },
    {
      sellerId: seller.id,
      categoryId: insertedCategories[1].id, // memberships
      title: "Spotify Premium 年卡",
      description: "Spotify 高级会员，无广告离线播放。",
      price: "98.00",
      originalPrice: "148.00",
      stockCount: 50,
      soldCount: 345,
      status: "active" as const,
    },
    {
      sellerId: seller2.id,
      categoryId: insertedCategories[2].id, // cards
      title: "PSN 港区 $100 充值卡",
      description: "PlayStation Store 港区充值卡，即买即用。",
      price: "680.00",
      originalPrice: "720.00",
      stockCount: 8,
      soldCount: 23,
      status: "active" as const,
    },
    {
      sellerId: seller.id,
      categoryId: insertedCategories[3].id, // digital
      title: "Next.js 全栈开发课程",
      description: "从零到一构建全栈应用，包含项目实战。",
      price: "199.00",
      stockCount: 999,
      soldCount: 45,
      status: "active" as const,
    },
    {
      sellerId: seller2.id,
      categoryId: insertedCategories[0].id, // games
      title: "王者荣耀皮肤礼包",
      description: "包含5款传说皮肤兑换码。",
      price: "88.00",
      originalPrice: "120.00",
      stockCount: 25,
      soldCount: 156,
      status: "active" as const,
    },
  ];

  for (const productData of productsData) {
    const [product] = await db
      .insert(schema.products)
      .values(productData)
      .returning();

    // Generate keys for each product
    const keys = Array.from({ length: productData.stockCount }, (_, i) => ({
      productId: product.id,
      keyContent: `VT-${product.id.slice(0, 8)}-${String(i + 1).padStart(4, "0")}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      status: "available" as const,
    }));

    await db.insert(schema.productKeys).values(keys);
    console.log(`Created product: ${productData.title} (${productData.stockCount} keys)`);
  }

  console.log("\nSeed complete!");
  console.log("Seller login: seller@test.com / 123456");
  console.log("Seller2 login: seller2@test.com / 123456");

  await client.end();
}

seed().catch(console.error);
