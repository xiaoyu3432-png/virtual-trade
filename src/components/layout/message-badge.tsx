"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export function MessageBadge() {
  const [count, setCount] = useState(0);

  const checkUnread = useCallback(async () => {
    try {
      const res = await fetch("/api/chat/unread", { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        setCount(data.count || 0);
      }
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    checkUnread();

    // Poll every 30s instead of 5s, only when tab is visible
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        checkUnread();
      }
    }, 30000);

    // Also check immediately when user switches back to the tab
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkUnread();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [checkUnread]);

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
