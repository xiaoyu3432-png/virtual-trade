"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

export function SellerAppActions({
  appId,
  userId,
}: {
  appId: string;
  userId: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(action: "approve" | "reject") {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/seller-apps/${appId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, userId }),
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

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => handleAction("approve")}
        disabled={loading}
      >
        <Check className="h-4 w-4 text-green-500" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => handleAction("reject")}
        disabled={loading}
      >
        <X className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}
