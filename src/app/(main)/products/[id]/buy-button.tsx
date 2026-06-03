"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export function BuyButton({
  productId,
  hasStock,
}: {
  productId: string;
  hasStock: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  async function handleBuy() {
    if (!session) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "下单失败");
        return;
      }

      toast.success("下单成功！");
      router.push(`/orders/${data.orderId}`);
    } catch {
      toast.error("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      className="w-full"
      size="lg"
      disabled={!hasStock || loading}
      onClick={handleBuy}
    >
      <ShoppingCart className="mr-2 h-5 w-5" />
      {loading ? "处理中..." : hasStock ? "立即购买" : "已售罄"}
    </Button>
  );
}
