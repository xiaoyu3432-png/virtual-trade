import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, productKeys } from "@/lib/db/schema";
import { rateLimit, getClientIp } from "@/lib/utils/rate-limit";
import {
  validateRequest,
  createProductSchema,
  rateLimitError,
  validationError,
} from "@/lib/utils/validate";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // Rate limit
  const ip = getClientIp(req);
  const { success } = await rateLimit({
    key: `create-product:${ip}`,
    limit: 5,
    window: 60,
  });
  if (!success) return rateLimitError();

  const body = await req.json();
  const validation = validateRequest(createProductSchema, body);
  if (!validation.success) return validationError(validation.error);

  const { title, description, price, originalPrice, categoryId, keys } =
    validation.data;

  // Create product
  const [product] = await db
    .insert(products)
    .values({
      sellerId: session.user.id,
      categoryId,
      title,
      description,
      price: price.toString(),
      originalPrice: originalPrice?.toString(),
      stockCount: keys.length,
      status: "active",
    })
    .returning();

  // Create keys
  const keyValues = keys.map((key: string) => ({
    productId: product.id,
    keyContent: key,
    status: "available" as const,
  }));

  await db.insert(productKeys).values(keyValues);

  return NextResponse.json({
    productId: product.id,
    message: `商品发布成功，共 ${keys.length} 个卡密`,
  });
}
