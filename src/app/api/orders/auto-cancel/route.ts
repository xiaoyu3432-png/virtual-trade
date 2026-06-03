import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, productKeys } from "@/lib/db/schema";
import { eq, and, lt, sql } from "drizzle-orm";

// Auto-cancel orders unpaid for more than 10 minutes
export async function POST() {
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

  // Find expired orders
  const expiredOrders = await db
    .select({ id: orders.id, keyId: orders.keyId })
    .from(orders)
    .where(
      and(
        eq(orders.status, "pending"),
        lt(orders.createdAt, tenMinutesAgo)
      )
    );

  if (expiredOrders.length === 0) {
    return NextResponse.json({ cancelled: 0 });
  }

  // Cancel them
  await db
    .update(orders)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(
      and(
        eq(orders.status, "pending"),
        lt(orders.createdAt, tenMinutesAgo)
      )
    );

  // Release locked keys
  for (const order of expiredOrders) {
    if (order.keyId) {
      await db
        .update(productKeys)
        .set({ status: "available", orderId: null })
        .where(eq(productKeys.id, order.keyId));
    }
  }

  return NextResponse.json({ cancelled: expiredOrders.length });
}
