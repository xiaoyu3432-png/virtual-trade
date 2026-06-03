import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, productKeys } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getOrderById } from "@/lib/db/queries";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  if (order.buyerId !== session.user.id) {
    return NextResponse.json({ error: "无权操作此订单" }, { status: 403 });
  }

  if (order.status !== "pending") {
    return NextResponse.json({ error: "只能取消待支付的订单" }, { status: 400 });
  }

  // Cancel order
  await db
    .update(orders)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(eq(orders.id, id));

  // Release locked key if any
  if (order.keyId) {
    await db
      .update(productKeys)
      .set({ status: "available", orderId: null })
      .where(eq(productKeys.id, order.keyId));
  }

  return NextResponse.json({ message: "订单已取消" });
}
