import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, productKeys } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

// Update product
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // Verify ownership
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, id), eq(products.sellerId, session.user.id)),
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  const { title, description, price, originalPrice, categoryId, imageUrl } = body;

  await db
    .update(products)
    .set({
      title,
      description,
      price: price?.toString(),
      originalPrice: originalPrice?.toString() || null,
      categoryId,
      imageUrl: imageUrl || null,
      updatedAt: new Date(),
    })
    .where(eq(products.id, id));

  return NextResponse.json({ message: "商品已更新" });
}

// Delete/pause/activate product
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const { action } = await req.json();

  // Verify ownership
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, id), eq(products.sellerId, session.user.id)),
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  if (action === "delete") {
    // Actually delete from database
    // First delete related keys
    await db.delete(productKeys).where(eq(productKeys.productId, id));
    // Then delete the product
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ message: "商品已删除" });
  }

  let newStatus: string;
  let message: string;

  switch (action) {
    case "activate":
      newStatus = "active";
      message = "商品已上架";
      break;
    case "pause":
      newStatus = "paused";
      message = "商品已暂停";
      break;
    default:
      return NextResponse.json({ error: "无效操作" }, { status: 400 });
  }

  await db
    .update(products)
    .set({ status: newStatus as any, updatedAt: new Date() })
    .where(eq(products.id, id));

  return NextResponse.json({ message });
}
