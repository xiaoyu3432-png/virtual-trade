"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Ban, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

export function UserActions({
  userId,
  currentRole,
  banned,
  isSelf,
}: {
  userId: string;
  currentRole: string;
  banned: boolean;
  isSelf: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const router = useRouter();

  async function handleAction(action: string, value?: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, value }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "操作失败");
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

  async function handleDeposit() {
    const amount = Number(depositAmount);
    if (!amount || amount <= 0) {
      toast.error("请输入有效金额");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/add-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, amount }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "充值失败");
      } else {
        toast.success(data.message);
        setDepositOpen(false);
        setDepositAmount("");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  if (isSelf) return <span className="text-xs text-muted-foreground">当前用户</span>;

  return (
    <div className="flex items-center gap-2">
      <Select
        defaultValue={currentRole}
        onValueChange={(v) => v && handleAction("changeRole", v)}
      >
        <SelectTrigger className="w-24 h-8">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="buyer">买家</SelectItem>
          <SelectItem value="seller">卖家</SelectItem>
          <SelectItem value="support">客服</SelectItem>
          <SelectItem value="admin">管理员</SelectItem>
        </SelectContent>
      </Select>

      {/* Balance deposit for buyers */}
      {currentRole === "buyer" && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setDepositOpen(true)}
          title="充值余额"
        >
          <Wallet className="h-4 w-4 text-green-500" />
        </Button>
      )}

      {banned ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleAction("unban")}
          disabled={loading}
        >
          <ShieldCheck className="h-4 w-4 text-green-500" />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleAction("ban")}
          disabled={loading}
        >
          <Ban className="h-4 w-4 text-destructive" />
        </Button>
      )}

      {/* Deposit Dialog */}
      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>充值余额</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              为目标用户直接充值，金额将立即到账。
            </p>
            <Input
              type="number"
              placeholder="输入充值金额"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              min={1}
              max={100000}
              disabled={loading}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDepositOpen(false)}
              disabled={loading}
            >
              取消
            </Button>
            <Button
              onClick={handleDeposit}
              disabled={loading || !depositAmount || Number(depositAmount) <= 0}
            >
              {loading ? "处理中..." : "确认充值"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
