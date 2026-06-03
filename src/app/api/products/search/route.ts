import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, users, categories } from "@/lib/db/schema";
import { eq, and, sql, desc, asc } from "drizzle-orm";
import { rateLimit, getClientIp } from "@/lib/utils/rate-limit";
import { rateLimitError } from "@/lib/utils/validate";

export async function GET(req: NextRequest) {
  // Rate limit search
  const ip = getClientIp(req);
  const { success } = await rateLimit({
    key: `search:${ip}`,
    limit: 30,
    window: 60,
  });

  if (!success) return rateLimitError();

  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
  const offset = (page - 1) * limit;

  const conditions = [eq(products.status, "active")];

  // Category filter
  if (category) {
    const cat = await db.query.categories.findFirst({
      where: eq(categories.slug, category),
    });
    if (cat) {
      conditions.push(eq(products.categoryId, cat.id));
    }
  }

  // Full-text search using PostgreSQL
  if (q.trim()) {
    const tsQuery = q
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => `${word}:*`)
      .join(" & ");

    conditions.push(
      sql`to_tsvector('simple', ${products.title} || ' ' || coalesce(${products.description}, '')) @@ to_tsquery('simple', ${tsQuery})`
    );
  }

  const orderBy =
    sort === "price-asc"
      ? asc(products.price)
      : sort === "price-desc"
      ? desc(products.price)
      : sort === "popular"
      ? desc(products.soldCount)
      : desc(products.createdAt);

  const results = await db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
      price: products.price,
      originalPrice: products.originalPrice,
      stockCount: products.stockCount,
      soldCount: products.soldCount,
      imageUrl: products.imageUrl,
      createdAt: products.createdAt,
      sellerName: users.name,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(users, eq(products.sellerId, users.id))
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  return NextResponse.json({ products: results, page, limit });
}
