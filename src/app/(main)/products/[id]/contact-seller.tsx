"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { User, MessageSquare } from "lucide-react";
import { toast } from "sonner";

export function ContactSellerButton({
  sellerId,
  sellerName,
  productId,
}: {
  sellerId: string;
  sellerName: string;
  productId: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleContact() {
    if (!session) {
      router.push("/login");
      return;
    }

    // Can't contact yourself
    if ((session.user as any).id === sellerId) {
      toast.error("不能联系自己");
      return;
    }

    setLoading(true);
    try {
      // Create a temporary order for chat purposes
      const res = await fetch("/api/chat/create-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId, productId }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "操作失败");
      } else {
        router.push(`/chat/${data.orderId}`);
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex items-center gap-3 cursor-pointer group"
      onClick={handleContact}
    >
      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
        <User className="h-5 w-5" />
      </div>
      <div>
        <p className="font-medium group-hover:text-primary transition-colors">
          {sellerName}
        </p>
        <p className="text-sm text-muted-foreground flex items-center gap-1">
          <MessageSquare className="h-3 w-3" />
          点击联系卖家
        </p>
      </div>
    </div>
  );
}
