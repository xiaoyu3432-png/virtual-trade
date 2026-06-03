"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function WithdrawButton({ balance }: { balance: number }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleWithdraw() {
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      toast.error("请输入有效金额");
      return;
    }

    if (num > balance) {
      toast.error("提现金额不能超过可用余额");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/seller/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: num }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "提现失败");
      } else {
        toast.success(data.message);
        setAmount("");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <Label className="text-sm font-medium">余额提现</Label>
      <div className="flex gap-2">
        <Input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="提现金额"
          min="0.01"
          max={balance}
          step="0.01"
        />
        <Button
          onClick={handleWithdraw}
          disabled={loading || !amount || parseFloat(amount) <= 0}
        >
          {loading ? "处理中..." : "提现"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        可用余额: ¥{balance.toFixed(2)}，提现将直接转到您的账户
      </p>
    </div>
  );
}
