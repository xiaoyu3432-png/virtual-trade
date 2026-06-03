import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { approveSellerApplication } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { sellerApplications, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  if ((session.user as any).role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const { id } = await params;
  const { action, userId } = await req.json();

  if (action === "approve") {
    await approveSellerApplication(id, session.user.id);
    return NextResponse.json({ message: "已通过，用户已成为卖家" });
  }

  if (action === "reject") {
    await db
      .update(sellerApplications)
      .set({
        status: "rejected",
        reviewedBy: session.user.id,
        updatedAt: new Date(),
      })
      .where(eq(sellerApplications.id, id));
    return NextResponse.json({ message: "已拒绝" });
  }

  return NextResponse.json({ error: "无效操作" }, { status: 400 });
}
