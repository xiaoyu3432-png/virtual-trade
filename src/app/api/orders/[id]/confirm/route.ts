import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getOrderById, releaseFrozenBalance } from "@/lib/db/queries";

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

  if (order.status !== "delivered") {
    return NextResponse.json({ error: "订单状态异常" }, { status: 400 });
  }

  // Confirm order
  await db
    .update(orders)
    .set({ status: "completed", confirmedAt: new Date() })
    .where(eq(orders.id, id));

  // Release payment to seller
  await releaseFrozenBalance(order.sellerId, Number(order.sellerAmount));

  return NextResponse.json({
    status: "completed",
    message: "确认收货成功，款项已释放给卖家",
  });
}
