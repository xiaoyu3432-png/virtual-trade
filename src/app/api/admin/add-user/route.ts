import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, wallets } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  if ((session.user as any).role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const { name, email, password, role } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "所有字段都是必填的" }, { status: 400 });
  }

  // Only allow creating support accounts
  if (role !== "support") {
    return NextResponse.json(
      { error: "管理员只能创建客服账号" },
      { status: 400 }
    );
  }

  // Check if user exists
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (existingUser) {
    return NextResponse.json({ error: "该邮箱已被注册" }, { status: 400 });
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const [newUser] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
      role: "support",
    })
    .returning();

  // Create wallet
  await db.insert(wallets).values({
    userId: newUser.id,
  });

  return NextResponse.json({
    message: "客服账号创建成功",
    userId: newUser.id,
  });
}
