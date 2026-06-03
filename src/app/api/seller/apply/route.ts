import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createSellerApplication } from "@/lib/db/queries";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  if ((session.user as any).role === "seller") {
    return NextResponse.json({ error: "你已经是卖家了" }, { status: 400 });
  }

  const { shopName, description, contactInfo } = await req.json();

  if (!shopName) {
    return NextResponse.json({ error: "请填写店铺名称" }, { status: 400 });
  }

  await createSellerApplication({
    userId: session.user.id,
    shopName,
    description,
    contactInfo,
  });

  return NextResponse.json({
    message: "申请已提交，请等待管理员审核",
  });
}
