import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { messages, users, orders } from "@/lib/db/schema";
import { eq, desc, and, or, sql } from "drizzle-orm";
import { Card } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";
import { ChatListItem } from "./chat-list-item";

export default async function ChatListPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = session.user.id;

  // Get conversations where user is buyer or seller of the order
  const conversations = await db
    .select({
      id: messages.id,
      content: messages.content,
      createdAt: messages.createdAt,
      senderId: messages.senderId,
      orderId: messages.orderId,
      senderName: users.name,
      buyerId: orders.buyerId,
      sellerId: orders.sellerId,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .leftJoin(orders, eq(messages.orderId, orders.id))
    .where(
      or(
        eq(orders.buyerId, userId),
        eq(orders.sellerId, userId)
      )
    )
    .orderBy(desc(messages.createdAt))
    .limit(100);

  // Deduplicate by orderId - keep the latest message for each conversation
  const seen = new Set<string>();
  const uniqueConversations = conversations.filter((msg) => {
    if (!msg.orderId) return false;
    if (seen.has(msg.orderId)) return false;
    seen.add(msg.orderId);
    return true;
  });

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <MessageSquare className="h-6 w-6" />
        我的消息
      </h1>

      {uniqueConversations.length === 0 ? (
        <Card className="p-8 text-center">
          <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">暂无消息</p>
          <p className="text-sm text-muted-foreground mt-1">
            在商品详情页可以联系卖家
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {uniqueConversations.map((conv) => {
            // Show the other party's name
            const isBuyer = conv.buyerId === userId;
            const otherPartyName = isBuyer
              ? (conv.senderId === userId ? "卖家" : conv.senderName)
              : (conv.senderId === userId ? "买家" : conv.senderName);

            return (
              <ChatListItem
                key={conv.id}
                orderId={conv.orderId!}
                senderName={otherPartyName || "未知用户"}
                content={conv.content}
                createdAt={conv.createdAt.toISOString()}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
