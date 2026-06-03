"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Play, Pause, Trash2 } from "lucide-react";
import { toast } from "sonner";

export function AdminProductActions({
  productId,
  status,
}: {
  productId: string;
  status: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(action: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
    <div className="flex items-center gap-1">
      {status === "active" && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleAction("pause")}
          disabled={loading}
        >
          <Pause className="h-4 w-4" />
        </Button>
      )}
      {(status === "paused" || status === "draft") && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleAction("activate")}
          disabled={loading}
        >
          <Play className="h-4 w-4" />
        </Button>
      )}
      {status !== "deleted" && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleAction("delete")}
          disabled={loading}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      )}
    </div>
  );
}
