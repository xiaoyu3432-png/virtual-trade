import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { redis } from "@/lib/redis";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if ((session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { role, permission, enabled } = await req.json();

  if (!role || !permission) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  // Store permission in Redis
  const key = `permissions:${role}`;
  if (enabled) {
    await redis.sadd(key, permission);
  } else {
    await redis.srem(key, permission);
  }

  return NextResponse.json({ success: true });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = req.nextUrl.searchParams.get("role");
  if (!role) {
    return NextResponse.json({ error: "Role required" }, { status: 400 });
  }

  const key = `permissions:${role}`;
  const permissions = await redis.smembers(key);

  return NextResponse.json({ permissions });
}
