import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, products, orders, disputes } from "@/lib/db/schema";
import { sql, eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "support") redirect("/");

  // Platform stats
  const [userCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users);

  const [sellerCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.role, "seller"));

  const [productCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.status, "active"));

  const [orderCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders);

  const [totalGMV] = await db
    .select({
      total: sql<string>`coalesce(sum(${orders.amount}), '0')`,
    })
    .from(orders)
    .where(sql`${orders.status} in ('completed', 'confirmed', 'delivered')`);

  const [totalCommission] = await db
    .select({
      total: sql<string>`coalesce(sum(${orders.commission}), '0')`,
    })
    .from(orders)
    .where(sql`${orders.status} in ('completed', 'confirmed')`);

  const [openDisputes] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(disputes)
    .where(
      sql`${disputes.status} in ('open', 'negotiating', 'escalated')`
    );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">平台数据概览</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              总用户
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount?.count || 0}</div>
            <p className="text-xs text-muted-foreground">
              卖家 {sellerCount?.count || 0} 人
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              在售商品
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {productCount?.count || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              总订单
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orderCount?.count || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              总 GMV
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ¥{Number(totalGMV?.total || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              平台佣金收入
            </CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              ¥{Number(totalCommission?.total || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              待处理纠纷
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {openDisputes?.count || 0}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
