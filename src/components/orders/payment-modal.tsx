"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Smartphone, Bitcoin, Wallet } from "lucide-react";
import { toast } from "sonner";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string;
  amount: number;
  productTitle: string;
}

const paymentMethods = [
  {
    id: "alipay",
    name: "支付宝",
    nameEn: "Alipay",
    icon: CreditCard,
    color: "text-blue-500",
  },
  {
    id: "wechat",
    name: "微信支付",
    nameEn: "WeChat Pay",
    icon: Smartphone,
    color: "text-green-500",
  },
  {
    id: "crypto",
    name: "虚拟币 (USDT)",
    nameEn: "Crypto (USDT)",
    icon: Bitcoin,
    color: "text-orange-500",
  },
  {
    id: "balance",
    name: "余额支付",
    nameEn: "Balance",
    icon: Wallet,
    color: "text-purple-500",
  },
];

export function PaymentModal({
  open,
  onOpenChange,
  orderId,
  amount,
  productTitle,
}: PaymentModalProps) {
  const [selected, setSelected] = useState("balance");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handlePay() {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: selected }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "支付失败");
      } else {
        toast.success(data.message || "支付成功");
        onOpenChange(false);
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>选择支付方式</DialogTitle>
          <DialogDescription>{productTitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">支付金额</p>
            <p className="text-3xl font-bold text-primary">
              ¥{amount.toFixed(2)}
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelected(method.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  selected === method.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30"
                }`}
              >
                <method.icon className={`h-6 w-6 ${method.color}`} />
                <span className="text-sm font-medium">{method.name}</span>
                {selected === method.id && (
                  <Badge variant="default" className="text-xs">
                    已选择
                  </Badge>
                )}
              </button>
            ))}
          </div>

          <Button
            className="w-full mt-4"
            size="lg"
            onClick={handlePay}
            disabled={loading}
          >
            {loading ? "处理中..." : `确认支付 ¥${amount.toFixed(2)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
