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
import { Headphones } from "lucide-react";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  open: { label: "待处理", variant: "destructive" },
  negotiating: { label: "协商中", variant: "secondary" },
  escalated: { label: "已升级", variant: "destructive" },
  resolved_refund: { label: "已退款", variant: "outline" },
  resolved_release: { label: "已放款", variant: "default" },
  closed: { label: "已关闭", variant: "outline" },
};

export default async function SupportDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "support" && role !== "admin") redirect("/");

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
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Headphones className="h-6 w-6" />
        客服工作台
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-destructive">
            {allDisputes.filter((d) => d.status === "open" || d.status === "escalated").length}
          </p>
          <p className="text-sm text-muted-foreground">待处理</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-orange-500">
            {allDisputes.filter((d) => d.status === "negotiating").length}
          </p>
          <p className="text-sm text-muted-foreground">协商中</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-green-500">
            {allDisputes.filter((d) => d.status.startsWith("resolved")).length}
          </p>
          <p className="text-sm text-muted-foreground">已处理</p>
        </Card>
      </div>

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
            {allDisputes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  暂无纠纷
                </TableCell>
              </TableRow>
            ) : (
              allDisputes.map((dispute) => {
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
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
