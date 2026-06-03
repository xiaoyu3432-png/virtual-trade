"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Ban, ShieldCheck } from "lucide-react";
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
    </div>
  );
}
