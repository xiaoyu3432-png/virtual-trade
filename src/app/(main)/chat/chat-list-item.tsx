"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function ChatListItem({
  orderId,
  senderName,
  content,
  createdAt,
}: {
  orderId: string;
  senderName: string;
  content: string;
  createdAt: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("确定要删除这个对话吗？")) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/chat/${orderId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        toast.error("删除失败");
      } else {
        toast.success("对话已删除");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Link href={`/chat/${orderId}`}>
      <Card className="p-4 hover:bg-muted/50 transition-colors cursor-pointer">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="font-medium">{senderName}</p>
            <p className="text-sm text-muted-foreground truncate max-w-xs">
              {content}
            </p>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <p className="text-xs text-muted-foreground whitespace-nowrap">
              {new Date(createdAt).toLocaleString("zh-CN")}
            </p>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleDelete}
              disabled={loading}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}
