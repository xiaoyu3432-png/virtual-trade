import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "support") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const { id } = await params;
  const { action } = await req.json();

  let newStatus: string;
  let message: string;

  switch (action) {
    case "activate":
      newStatus = "active";
      message = "商品已上架";
      break;
    case "pause":
      newStatus = "paused";
      message = "商品已暂停";
      break;
    case "delete":
      newStatus = "deleted";
      message = "商品已删除";
      break;
    default:
      return NextResponse.json({ error: "无效操作" }, { status: 400 });
  }

  await db
    .update(products)
    .set({ status: newStatus as any, updatedAt: new Date() })
    .where(eq(products.id, id));

  return NextResponse.json({ message });
}
