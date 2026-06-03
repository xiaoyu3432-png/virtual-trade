"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ShoppingCart, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export function BuyButton({
  productId,
  hasStock,
}: {
  productId: string;
  hasStock: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    keyContent?: string;
    message: string;
    orderId: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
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

      // Show result dialog with key info
      setResult({
        keyContent: data.keyContent,
        message: data.message,
        orderId: data.orderId,
      });
      toast.success("下单成功！");
    } catch {
      toast.error("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  function copyKey() {
    if (result?.keyContent) {
      navigator.clipboard.writeText(result.keyContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <>
      <Button
        className="w-full"
        size="lg"
        disabled={!hasStock || loading}
        onClick={handleBuy}
      >
        <ShoppingCart className="mr-2 h-5 w-5" />
        {loading ? "处理中..." : hasStock ? "立即购买" : "已售罄"}
      </Button>

      <Dialog open={!!result} onOpenChange={() => setResult(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>购买成功</DialogTitle>
            <DialogDescription>{result?.message}</DialogDescription>
          </DialogHeader>

          {result?.keyContent && (
            <div className="space-y-2">
              <p className="text-sm font-medium">您的卡密：</p>
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md font-mono text-sm break-all">
                <span className="flex-1">{result.keyContent}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={copyKey}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                请妥善保存卡密，关闭后可在订单中查看
              </p>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setResult(null)}
            >
              继续购买
            </Button>
            <Button
              className="flex-1"
              onClick={() => router.push(`/orders/${result?.orderId}`)}
            >
              查看订单
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
