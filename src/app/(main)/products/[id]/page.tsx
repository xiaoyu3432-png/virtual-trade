import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { getProductById } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Shield, Zap, Star, User, MessageSquare } from "lucide-react";
import { BuyButton } from "./buy-button";
import { ContactSellerButton } from "./contact-seller";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "商品未找到" };
  return {
    title: `${product.title} - VirtualTrade`,
    description: product.description?.slice(0, 160) || `${product.title}，售价¥${product.price}`,
    openGraph: {
      title: product.title,
      description: product.description?.slice(0, 160),
      images: product.imageUrl ? [product.imageUrl] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product || product.status !== "active") {
    notFound();
  }

  const hasStock = product.stockCount > 0;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Product Info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <Badge variant="secondary" className="mb-2">
              {product.categoryName}
            </Badge>
            <h1 className="text-3xl font-bold">{product.title}</h1>
          </div>

          {product.imageUrl && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted relative">
              <Image
                src={product.imageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, 66vw"
                className="object-cover"
                priority
              />
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold mb-3">商品描述</h2>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {product.description || "暂无描述"}
            </p>
          </div>

          <Separator />

          {/* Seller Info */}
          <div className="flex items-center gap-3">
            <ContactSellerButton
              sellerId={product.sellerId}
              sellerName={product.sellerName || ""}
              productId={product.id}
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold">{product.soldCount}</p>
              <p className="text-sm text-muted-foreground">已售</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold">{product.stockCount}</p>
              <p className="text-sm text-muted-foreground">库存</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                4.8
              </p>
              <p className="text-sm text-muted-foreground">评分</p>
            </div>
          </div>
        </div>

        {/* Purchase Card */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary">
                  ¥{Number(product.price).toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ¥{Number(product.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>
              {product.originalPrice && (
                <Badge variant="destructive" className="w-fit">
                  省 ¥
                  {(
                    Number(product.originalPrice) - Number(product.price)
                  ).toFixed(2)}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-green-500" />
                  <span>自动发货 · 付款即得</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-500" />
                  <span>资金托管 · 确认后放款</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">库存</span>
                <span className={hasStock ? "text-green-600" : "text-destructive"}>
                  {hasStock ? `${product.stockCount} 件` : "已售罄"}
                </span>
              </div>

              <BuyButton productId={product.id} hasStock={hasStock} />

              <p className="text-xs text-muted-foreground text-center">
                购买后将自动发送卡密，请在订单中查看
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
