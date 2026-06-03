import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrderById } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Key, Package, Clock, CheckCircle } from "lucide-react";
import { OrderActions } from "./order-actions";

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

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();
  if (order.buyerId !== session.user.id && order.sellerId !== session.user.id) {
    notFound();
  }

  const status = statusLabels[order.status] || { label: order.status, variant: "secondary" as const };
  const isBuyer = order.buyerId === session.user.id;

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">订单详情</h1>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      {/* Product Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Package className="h-5 w-5" />
            商品信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium">{order.productTitle}</p>
          <p className="text-sm text-muted-foreground mt-1">
            卖家: {order.sellerName}
          </p>
          <Separator className="my-4" />
          <div className="flex justify-between">
            <span className="text-muted-foreground">订单号</span>
            <span className="font-mono text-sm">{order.orderNo}</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-muted-foreground">下单时间</span>
            <span className="text-sm">
              {new Date(order.createdAt).toLocaleString("zh-CN")}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Payment Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            支付信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between">
            <span className="text-muted-foreground">商品金额</span>
            <span>¥{Number(order.amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-muted-foreground">平台服务费</span>
            <span>¥{Number(order.commission).toFixed(2)}</span>
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-bold">
            <span>实付金额</span>
            <span className="text-primary text-lg">
              ¥{Number(order.amount).toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Key Content */}
      {order.keyContent && (
        <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-green-700 dark:text-green-300">
              <Key className="h-5 w-5" />
              卡密信息
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-background rounded-lg border font-mono text-sm break-all">
              {order.keyContent}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              请妥善保管卡密信息，勿泄露给他人
            </p>
          </CardContent>
        </Card>
      )}

      {/* Completed */}
      {order.status === "completed" && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CardContent className="py-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
            <p className="text-green-700 dark:text-green-300 font-medium">
              交易已完成
            </p>
            {order.confirmedAt && (
              <p className="text-sm text-muted-foreground mt-1">
                确认时间: {new Date(order.confirmedAt).toLocaleString("zh-CN")}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <OrderActions
        orderId={order.id}
        status={order.status}
        amount={Number(order.amount)}
        productTitle={order.productTitle || ""}
        isBuyer={isBuyer}
      />
    </div>
  );
}
