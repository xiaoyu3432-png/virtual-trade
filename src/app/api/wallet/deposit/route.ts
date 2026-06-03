import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateBalance } from "@/lib/db/queries";
import { rateLimit, getClientIp } from "@/lib/utils/rate-limit";
import {
  validateRequest,
  depositSchema,
  rateLimitError,
  validationError,
} from "@/lib/utils/validate";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // Rate limit deposits
  const ip = getClientIp(req);
  const { success } = await rateLimit({
    key: `deposit:${ip}`,
    limit: 5,
    window: 60,
  });
  if (!success) return rateLimitError();

  const body = await req.json();
  const validation = validateRequest(depositSchema, body);
  if (!validation.success) return validationError(validation.error);

  const { amount } = validation.data;

  // Simulate payment success
  const result = await updateBalance(
    session.user.id,
    amount,
    "deposit",
    `充值 ¥${amount}`
  );

  return NextResponse.json({
    balance: result.balanceAfter,
    message: `充值成功，当前余额 ¥${result.balanceAfter.toFixed(2)}`,
  });
}
