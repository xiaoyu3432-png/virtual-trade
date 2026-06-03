import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateBalance, getOrCreateWallet } from "@/lib/db/queries";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  if ((session.user as any).role !== "seller") {
    return NextResponse.json({ error: "只有卖家可以提现" }, { status: 403 });
  }

  const { amount } = await req.json();

  if (!amount || amount <= 0) {
    return NextResponse.json({ error: "请输入有效金额" }, { status: 400 });
  }

  // Check balance
  const wallet = await getOrCreateWallet(session.user.id);
  if (Number(wallet.balance) < amount) {
    return NextResponse.json({ error: "余额不足" }, { status: 400 });
  }

  try {
    const result = await updateBalance(
      session.user.id,
      -amount,
      "withdraw",
      `卖家提现 ¥${amount}`
    );

    return NextResponse.json({
      message: `提现成功，当前余额 ¥${result.balanceAfter.toFixed(2)}`,
      balance: result.balanceAfter,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "提现失败" },
      { status: 500 }
    );
  }
}
