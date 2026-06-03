import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateBalance } from "@/lib/db/queries";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if ((session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, amount } = await req.json();

  if (!userId || !amount || amount <= 0) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  try {
    const result = await updateBalance(
      userId,
      amount,
      "admin_deposit",
      `管理员充值 ¥${amount}`
    );

    return NextResponse.json({
      message: `充值成功，当前余额 ¥${result.balanceAfter.toFixed(2)}`,
      balance: result.balanceAfter,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "充值失败" },
      { status: 500 }
    );
  }
}
