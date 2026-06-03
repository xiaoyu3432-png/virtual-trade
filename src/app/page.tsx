import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Zap, Users, TrendingUp, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "资金托管",
    description: "买家付款后资金由平台托管，确认收货后才放款给卖家",
  },
  {
    icon: Zap,
    title: "自动发货",
    description: "卡密商品付款即发，无需等待卖家手动操作",
  },
  {
    icon: Users,
    title: "纠纷仲裁",
    description: "遇到问题先协商，协商不成平台介入裁决",
  },
  {
    icon: TrendingUp,
    title: "卖家工具",
    description: "批量导入、API对接、销售数据统计一应俱全",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative py-24 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <Badge variant="secondary" className="mb-6">
            安全交易 · 自动发货 · 全品类覆盖
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            虚拟商品交易平台
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
            游戏账号、会员订阅、充值卡密、数字内容 — 安全便捷的C2C虚拟商品交易
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button size="lg" className="gap-2">
                浏览商品
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline">
                成为卖家
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">平台保障</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center border-0 bg-background shadow-sm">
                <CardHeader className="pb-2">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="container mx-auto text-center max-w-lg">
          <h2 className="text-3xl font-bold mb-4">准备好开始了吗？</h2>
          <p className="text-muted-foreground mb-8">
            注册账户即可购买商品，申请成为卖家即可开始出售
          </p>
          <Link href="/register">
            <Button size="lg" className="gap-2">
              立即注册
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; 2024 VirtualTrade. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
