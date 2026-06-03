import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { messages, orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { orderId, content } = await req.json();

  if (!orderId || !content?.trim()) {
    return NextResponse.json({ error: "消息不能为空" }, { status: 400 });
  }

  // Verify user is part of this order
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });

  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  if (order.buyerId !== session.user.id && order.sellerId !== session.user.id) {
    return NextResponse.json({ error: "无权操作" }, { status: 403 });
  }

  // Determine receiver
  const receiverId = order.buyerId === session.user.id
    ? order.sellerId
    : order.buyerId;

  await db.insert(messages).values({
    senderId: session.user.id,
    receiverId,
    orderId,
    content: content.trim(),
    isRead: false,
  });

  return NextResponse.json({ message: "发送成功" });
}
