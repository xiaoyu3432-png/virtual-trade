"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PaymentModal } from "@/components/orders/payment-modal";
import { toast } from "sonner";

export function OrderActions({
  orderId,
  status,
  amount,
  productTitle,
  isBuyer,
}: {
  orderId: string;
  status: string;
  amount: number;
  productTitle: string;
  isBuyer: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const router = useRouter();

  async function handleConfirm() {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "确认失败");
      } else {
        toast.success(data.message);
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!confirm("确定要取消这个订单吗？")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "取消失败");
      } else {
        toast.success(data.message || "订单已取消");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  if (!isBuyer) return null;

  return (
    <div className="mt-6 space-y-3">
      {status === "pending" && (
        <>
          <Button
            className="w-full"
            size="lg"
            onClick={() => setShowPayment(true)}
            disabled={loading}
          >
            选择支付方式
          </Button>
          <Button
            className="w-full"
            variant="outline"
            size="lg"
            onClick={handleCancel}
            disabled={loading}
          >
            取消订单
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            超过10分钟未支付将自动取消
          </p>
        </>
      )}
      {status === "delivered" && (
        <Button
          className="w-full"
          size="lg"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? "处理中..." : "确认收货"}
        </Button>
      )}

      <PaymentModal
        open={showPayment}
        onOpenChange={setShowPayment}
        orderId={orderId}
        amount={amount}
        productTitle={productTitle}
      />
    </div>
  );
}
