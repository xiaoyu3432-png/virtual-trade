"use server";

import { db } from "@/lib/db";
import { users, wallets, sellerApplications } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function register(data: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  const { name, email, password, role } = data;

  if (!name || !email || !password) {
    return { error: "所有字段都是必填的" };
  }

  if (password.length < 6) {
    return { error: "密码至少需要6位" };
  }

  try {
    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      return { error: "该邮箱已被注册" };
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // All users register as buyer
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role: "buyer",
      })
      .returning();

    // Create wallet
    await db.insert(wallets).values({
      userId: newUser.id,
    });

    // If seller, create seller application for admin review
    if (role === "seller") {
      await db.insert(sellerApplications).values({
        userId: newUser.id,
        shopName: `${name}的店铺`,
        status: "pending",
      });
      return {
        success: true,
        role: "seller_pending",
        message: "注册成功！卖家申请已提交，请等待管理员审核。您现在可以以买家身份登录。",
      };
    }

    return { success: true, role: "buyer" };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "注册失败，请稍后重试" };
  }
}

export async function login(data: { email: string; password: string }) {
  const { email, password } = data;

  if (!email || !password) {
    return { error: "请输入邮箱和密码" };
  }

  try {
    // Verify credentials first
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user || !user.passwordHash) {
      return { error: "邮箱或密码错误" };
    }

    if (user.banned) {
      return { error: "账户已被封禁" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return { error: "邮箱或密码错误" };
    }

    // Determine redirect URL based on role
    let redirectTo = "/";
    switch (user.role) {
      case "admin":
        redirectTo = "/admin";
        break;
      case "seller":
        redirectTo = "/seller";
        break;
      case "support":
        redirectTo = "/support/dashboard";
        break;
      default:
        redirectTo = "/";
    }

    // Call signIn - this will throw a redirect error on success
    await signIn("credentials", {
      email,
      password,
      redirectTo,
    });
  } catch (error: any) {
    // NextAuth throws a redirect error on success, which is expected
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Login error:", error);
    return { error: "登录失败，请重试" };
  }
}

export async function logout() {
  try {
    await signOut({ redirectTo: "/login" });
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
  }
}
