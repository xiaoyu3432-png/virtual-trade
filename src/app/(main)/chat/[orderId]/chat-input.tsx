"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";
import { toast } from "sonner";

export function ChatInput({ orderId }: { orderId: string }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const router = useRouter();

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          content: message.trim(),
        }),
      });

      if (!res.ok) {
        toast.error("发送失败");
      } else {
        setMessage("");
        router.refresh();
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSend} className="flex gap-2">
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="输入消息..."
        disabled={sending}
      />
      <Button type="submit" size="icon" disabled={!message.trim() || sending}>
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
