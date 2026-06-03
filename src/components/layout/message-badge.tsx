"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export function MessageBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function checkUnread() {
      try {
        const res = await fetch("/api/chat/unread");
        if (res.ok) {
          const data = await res.json();
          setCount(data.count || 0);
        }
      } catch {
        // Silently fail
      }
    }

    checkUnread();
    // Poll every 5 seconds for real-time feel
    const interval = setInterval(checkUnread, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Link href="/chat" className="relative">
      <Button variant="ghost" size="icon">
        <MessageSquare className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold animate-pulse">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Button>
    </Link>
  );
}
