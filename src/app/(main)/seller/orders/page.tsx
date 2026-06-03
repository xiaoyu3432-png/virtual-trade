import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrdersBySeller } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";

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

export default async function SellerOrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sellerOrders = await getOrdersBySeller(session.user.id);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">订单管理</h1>

      {sellerOrders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">暂无订单</p>
          </CardContent>
        </Card>
      ) : (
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
              {sellerOrders.map((order) => {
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
                    <TableCell className="text-destructive">
                      -¥{Number(order.commission).toFixed(2)}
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
      )}
    </div>
  );
}
