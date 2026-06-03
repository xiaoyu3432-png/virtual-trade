import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, orders } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getOrCreateWallet } from "@/lib/db/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";

export default async function SellerDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = session.user.id;

  // Get stats
  const [productCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.sellerId, userId));

  const [activeProducts] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(
      and(eq(products.sellerId, userId), eq(products.status, "active"))
    );

  const [orderCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(eq(orders.sellerId, userId));

  const [completedRevenue] = await db
    .select({
      total: sql<string>`coalesce(sum(${orders.sellerAmount}), '0')`,
    })
    .from(orders)
    .where(
      and(
        eq(orders.sellerId, userId),
        sql`${orders.status} in ('completed', 'confirmed')`
      )
    );

  const wallet = await getOrCreateWallet(userId);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">卖家概览</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              商品总数
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeProducts?.count || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              共 {productCount?.count || 0} 个商品
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              订单数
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
              累计收入
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ¥{Number(completedRevenue?.total || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              可用余额
            </CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              ¥{Number(wallet.balance).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              冻结: ¥{Number(wallet.frozenBalance).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
