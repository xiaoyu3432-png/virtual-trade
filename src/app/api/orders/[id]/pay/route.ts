import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrderById, completePayment, deliverKey, updateBalance, getOrCreateWallet } from "@/lib/db/queries";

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
    return NextResponse.json({ error: "订单状态异常" }, { status: 400 });
  }

  const amount = Number(order.amount);

  // Check balance
  const wallet = await getOrCreateWallet(session.user.id);
  if (Number(wallet.balance) < amount) {
    return NextResponse.json({ error: "余额不足，请先充值" }, { status: 400 });
  }

  // Deduct balance
  await updateBalance(
    session.user.id,
    -amount,
    "purchase",
    `购买商品: ${order.productTitle}`,
    order.id
  );

  // Complete payment
  await completePayment(order.id);

  // Auto deliver
  const key = await deliverKey(order.id, order.productId);

  if (key) {
    return NextResponse.json({
      status: "delivered",
      keyContent: key.keyContent,
      message: "支付成功，卡密已发放",
    });
  }

  return NextResponse.json({
    status: "paid",
    message: "支付成功，等待发货",
  });
}
