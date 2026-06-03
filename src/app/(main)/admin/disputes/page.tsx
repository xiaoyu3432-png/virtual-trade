import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { disputes, orders, products, users } from "@/lib/db/schema";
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
  open: { label: "待处理", variant: "destructive" },
  negotiating: { label: "协商中", variant: "secondary" },
  escalated: { label: "已升级", variant: "destructive" },
  resolved_refund: { label: "已退款", variant: "outline" },
  resolved_release: { label: "已放款", variant: "default" },
  closed: { label: "已关闭", variant: "outline" },
};

export default async function AdminDisputesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const allDisputes = await db
    .select({
      id: disputes.id,
      reason: disputes.reason,
      status: disputes.status,
      createdAt: disputes.createdAt,
      orderNo: orders.orderNo,
      productTitle: products.title,
      initiatorName: users.name,
    })
    .from(disputes)
    .leftJoin(orders, eq(disputes.orderId, orders.id))
    .leftJoin(products, eq(orders.productId, products.id))
    .leftJoin(users, eq(disputes.initiatorId, users.id))
    .orderBy(desc(disputes.createdAt));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">纠纷处理</h1>

      {allDisputes.length === 0 ? (
        <Card>
          <div className="py-12 text-center text-muted-foreground">
            暂无纠纷
          </div>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>发起人</TableHead>
                <TableHead>原因</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allDisputes.map((dispute) => {
                const status = statusLabels[dispute.status] || {
                  label: dispute.status,
                  variant: "secondary" as const,
                };
                return (
                  <TableRow key={dispute.id}>
                    <TableCell className="font-mono text-xs">
                      {dispute.orderNo}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {dispute.productTitle}
                    </TableCell>
                    <TableCell>{dispute.initiatorName}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {dispute.reason}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(dispute.createdAt).toLocaleDateString("zh-CN")}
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
