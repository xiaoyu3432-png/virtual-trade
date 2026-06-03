import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrdersByBuyer } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const userOrders = await getOrdersByBuyer(session.user.id);

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>

      {userOrders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">暂无订单</p>
            <Link href="/products" className="text-primary hover:underline mt-2 inline-block">
              去逛逛
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userOrders.map((order) => {
                const status = statusLabels[order.status] || { label: order.status, variant: "secondary" as const };
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      {order.orderNo}
                    </TableCell>
                    <TableCell>{order.productTitle}</TableCell>
                    <TableCell className="font-medium">
                      ¥{Number(order.amount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("zh-CN")}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-primary hover:underline text-sm"
                      >
                        查看详情
                      </Link>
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
