import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, products, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "待支付", variant: "secondary" },
  paid: { label: "已支付", variant: "default" },
  delivered: { label: "已发货", variant: "default" },
  confirmed: { label: "已确认", variant: "default" },
  completed: { label: "已完成", variant: "default" },
  disputed: { label: "纠纷中", variant: "destructive" },
  refunded: { label: "已退款", variant: "outline" },
  cancelled: { label: "已取消", variant: "outline" },
};

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const allOrders = await db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      amount: orders.amount,
      commission: orders.commission,
      status: orders.status,
      createdAt: orders.createdAt,
      productTitle: products.title,
      buyerName: users.name,
    })
    .from(orders)
    .leftJoin(products, eq(orders.productId, products.id))
    .leftJoin(users, eq(orders.buyerId, users.id))
    .orderBy(desc(orders.createdAt))
    .limit(100);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">订单管理</h1>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>订单号</TableHead>
              <TableHead>商品</TableHead>
              <TableHead>买家</TableHead>
              <TableHead>金额</TableHead>
              <TableHead>佣金</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allOrders.map((order) => {
              const status = statusLabels[order.status] || {
                label: order.status,
                variant: "secondary" as const,
              };
              return (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">
                    {order.orderNo}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {order.productTitle}
                  </TableCell>
                  <TableCell>{order.buyerName}</TableCell>
                  <TableCell className="font-medium">
                    ¥{Number(order.amount).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-green-600">
                    ¥{Number(order.commission).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString("zh-CN")}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
