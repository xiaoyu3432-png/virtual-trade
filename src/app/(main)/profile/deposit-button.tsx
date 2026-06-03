"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const amounts = [10, 50, 100, 500];

export function DepositButton() {
  const [selected, setSelected] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const displayAmount = selected ?? Number(customAmount);
  const canDeposit = displayAmount > 0 && !loading;

  async function handleDeposit() {
    if (!canDeposit) return;

    setLoading(true);
    try {
      const res = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: displayAmount }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "充值失败");
      } else {
        toast.success(data.message);
        setSelected(null);
        setCustomAmount("");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <p className="text-sm font-medium mb-3">快速充值</p>
      <div className="grid grid-cols-4 gap-2 mb-3">
        {amounts.map((amt) => (
          <Button
            key={amt}
            variant={selected === amt ? "default" : "outline"}
            onClick={() => {
              setSelected(amt);
              setCustomAmount("");
            }}
            disabled={loading}
          >
            ¥{amt}
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          type="number"
          placeholder="自定义金额"
          value={customAmount}
          onChange={(e) => {
            setCustomAmount(e.target.value);
            setSelected(null);
          }}
          min={1}
          max={10000}
          disabled={loading}
        />
        <Button onClick={handleDeposit} disabled={!canDeposit}>
          {loading ? "处理中..." : "确认充值"}
        </Button>
      </div>
    </div>
  );
}
