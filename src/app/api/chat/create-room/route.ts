import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { sellerId, productId } = await req.json();

  if (!sellerId || !productId) {
    return NextResponse.json({ error: "参数错误" }, { status: 400 });
  }

  // Check if there's already an existing order between buyer and seller for this product
  const existingOrder = await db.query.orders.findFirst({
    where: and(
      eq(orders.buyerId, session.user.id),
      eq(orders.sellerId, sellerId),
      eq(orders.productId, productId)
    ),
  });

  if (existingOrder) {
    return NextResponse.json({ orderId: existingOrder.id });
  }

  // Get product info
  const product = await db.query.products.findFirst({
    where: eq(products.id, productId),
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  // Create a chat-only order (zero amount, status pending)
  const orderNo = `CHAT${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const [order] = await db
    .insert(orders)
    .values({
      orderNo,
      buyerId: session.user.id,
      sellerId,
      productId,
      quantity: 0,
      amount: "0",
      commission: "0",
      sellerAmount: "0",
      status: "pending",
    })
    .returning();

  return NextResponse.json({ orderId: order.id });
}
