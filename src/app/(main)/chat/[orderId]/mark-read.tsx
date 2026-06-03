"use client";

import { useEffect } from "react";

export function MarkRead({ orderId }: { orderId: string }) {
  useEffect(() => {
    async function markAsRead() {
      try {
        await fetch(`/api/chat/${orderId}/read`, {
          method: "POST",
        });
      } catch {
        // Silently fail
      }
    }

    markAsRead();
  }, [orderId]);

  return null;
}
