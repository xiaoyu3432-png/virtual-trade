import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { messages, users, orders, products } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChatInput } from "./chat-input";
import { MarkRead } from "./mark-read";
import { ChatMessages } from "./chat-messages";

export default async function ChatRoomPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { orderId } = await params;
  const userId = session.user.id;

  // Verify user is part of this order
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });

  if (!order) notFound();
  if (order.buyerId !== userId && order.sellerId !== userId) notFound();

  // Get messages
  const chatMessages = await db
    .select({
      id: messages.id,
      content: messages.content,
      createdAt: messages.createdAt,
      senderId: messages.senderId,
      senderName: users.name,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .where(eq(messages.orderId, orderId))
    .orderBy(asc(messages.createdAt));

  // Get product info
  const product = await db.query.products.findFirst({
    where: eq(products.id, order.productId),
  });

  const otherParty = order.buyerId === userId ? "卖家" : "买家";

  // Convert dates to strings for client component
  const serializedMessages = chatMessages.map((msg) => ({
    ...msg,
    senderName: msg.senderName || "未知用户",
    createdAt: msg.createdAt.toISOString(),
  }));

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <MarkRead orderId={orderId} />
      <div className="mb-4">
        <Link href="/chat">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            返回消息列表
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            与{otherParty}的对话
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            商品: {product?.title || "未知商品"}
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <ChatMessages
            orderId={orderId}
            userId={userId}
            initialMessages={serializedMessages}
          />

          {/* Input */}
          <div className="border-t p-4">
            <ChatInput orderId={orderId} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
