import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { messages, orders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

// Delete all messages in a conversation
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { orderId } = await params;
  const userId = session.user.id;

  // Verify user is part of this order
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });

  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  if (order.buyerId !== userId && order.sellerId !== userId) {
    return NextResponse.json({ error: "无权操作" }, { status: 403 });
  }

  // Delete all messages for this order
  await db.delete(messages).where(eq(messages.orderId, orderId));

  return NextResponse.json({ message: "对话已删除" });
}
