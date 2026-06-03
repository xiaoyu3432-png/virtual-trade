import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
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
  if (role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const { id } = await params;
  const { action, value } = await req.json();

  if (id === session.user.id) {
    return NextResponse.json({ error: "不能操作自己" }, { status: 400 });
  }

  switch (action) {
    case "changeRole":
      if (!["buyer", "seller", "admin", "support"].includes(value)) {
        return NextResponse.json({ error: "无效角色" }, { status: 400 });
      }
      await db
        .update(users)
        .set({ role: value, updatedAt: new Date() })
        .where(eq(users.id, id));
      return NextResponse.json({ message: `角色已更新为 ${value}` });

    case "ban":
      await db
        .update(users)
        .set({ banned: true, banReason: "管理员操作", updatedAt: new Date() })
        .where(eq(users.id, id));
      return NextResponse.json({ message: "用户已封禁" });

    case "unban":
      await db
        .update(users)
        .set({ banned: false, banReason: null, updatedAt: new Date() })
        .where(eq(users.id, id));
      return NextResponse.json({ message: "用户已解封" });

    default:
      return NextResponse.json({ error: "无效操作" }, { status: 400 });
  }
}
