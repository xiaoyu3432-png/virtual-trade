import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import {
  createOrder,
  createPayment,
  completePayment,
  deliverKey,
  updateBalance,
  getOrCreateWallet,
} from "@/lib/db/queries";
import { rateLimit, getClientIp } from "@/lib/utils/rate-limit";
import {
  validateRequest,
  createOrderSchema,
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
    key: `order:${ip}`,
    limit: 10,
    window: 60,
  });
  if (!success) return rateLimitError();

  const body = await req.json();
  const validation = validateRequest(createOrderSchema, body);
  if (!validation.success) return validationError(validation.error);

  const { productId, quantity } = validation.data;

  // Get product
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), eq(products.status, "active")),
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在或已下架" }, { status: 404 });
  }

  if (product.stockCount < quantity) {
    return NextResponse.json({ error: "库存不足" }, { status: 400 });
  }

  if (product.sellerId === session.user.id) {
    return NextResponse.json({ error: "不能购买自己的商品" }, { status: 400 });
  }

  // Calculate amounts
  const amount = Number(product.price) * quantity;
  const commissionRate = Number(process.env.COMMISSION_RATE || "0.05");
  const commission = Math.round(amount * commissionRate * 100) / 100;
  const sellerAmount = amount - commission;

  // Create order
  const order = await createOrder({
    buyerId: session.user.id,
    sellerId: product.sellerId,
    productId,
    quantity,
    amount: amount.toString(),
    commission: commission.toString(),
    sellerAmount: sellerAmount.toString(),
  });

  // Create payment record
  await createPayment({
    orderId: order.id,
    method: "balance",
    amount: amount.toString(),
  });

  // Check buyer balance and pay
  const wallet = await getOrCreateWallet(session.user.id);
  const balance = Number(wallet.balance);

  if (balance >= amount) {
    await updateBalance(
      session.user.id,
      -amount,
      "purchase",
      `购买商品: ${product.title}`,
      order.id
    );

    await completePayment(order.id);

    const key = await deliverKey(order.id, productId);

    if (key) {
      return NextResponse.json({
        orderId: order.id,
        status: "delivered",
        keyContent: key.keyContent,
        message: "购买成功，卡密已发放",
      });
    } else {
      return NextResponse.json({
        orderId: order.id,
        status: "paid",
        message: "支付成功，等待发货",
      });
    }
  }

  return NextResponse.json({
    orderId: order.id,
    status: "pending",
    message: "订单已创建，请完成支付",
    needPayment: true,
    amount,
  });
}
