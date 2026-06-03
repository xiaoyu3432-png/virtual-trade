import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Headphones, MessageSquare } from "lucide-react";
import Link from "next/link";

export default async function SupportPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Headphones className="h-6 w-6" />
        联系客服
      </h1>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">需要帮助？</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              如果您在交易过程中遇到问题，可以通过以下方式联系我们：
            </p>

            <div className="grid gap-3">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">在线客服</p>
                    <p className="text-sm text-muted-foreground">
                      工作时间 9:00-21:00
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <Headphones className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-medium">提交工单</p>
                    <p className="text-sm text-muted-foreground">
                      描述您的问题，我们会尽快回复
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="pt-4">
              <p className="text-sm text-muted-foreground mb-2">
                常见问题：
              </p>
              <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                <li>卡密无法使用 → 请在订单详情页提交纠纷</li>
                <li>支付失败 → 请检查余额或更换支付方式</li>
                <li>退款申请 → 请联系卖家协商或申请平台仲裁</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* My disputes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">我的纠纷</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm mb-4">
              查看您提交的纠纷和处理进度
            </p>
            <Link href="/orders">
              <Button variant="outline">查看我的订单</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
