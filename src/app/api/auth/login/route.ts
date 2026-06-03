import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signIn } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
      return NextResponse.json(
        { error: "请输入邮箱和密码" },
        { status: 400 }
      );
    }

    // Verify credentials
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "邮箱或密码错误" },
        { status: 401 }
      );
    }

    if (user.banned) {
      return NextResponse.json(
        { error: "账户已被封禁" },
        { status: 403 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "邮箱或密码错误" },
        { status: 401 }
      );
    }

    // Use NextAuth signIn to create session
    try {
      await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
    } catch (error: any) {
      if (error?.digest?.startsWith("NEXT_REDIRECT")) {
        // Success - redirect happened
        return NextResponse.json({ role: user.role });
      }
      console.error("SignIn error:", error);
      return NextResponse.json(
        { error: "登录失败，请重试" },
        { status: 500 }
      );
    }

    return NextResponse.json({ role: user.role });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "登录失败，请重试" },
      { status: 500 }
    );
  }
}
