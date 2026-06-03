import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProductsBySeller } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit } from "lucide-react";
import Link from "next/link";
import { ProductActions } from "./product-actions";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  draft: { label: "草稿", variant: "outline" },
  active: { label: "上架中", variant: "default" },
  paused: { label: "已暂停", variant: "secondary" },
  deleted: { label: "已删除", variant: "destructive" },
};

export default async function SellerProductsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const products = await getProductsBySeller(session.user.id);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Link href="/seller/products/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            发布商品
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">还没有商品</p>
            <Link href="/seller/products/new">
              <Button>发布第一个商品</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>商品名称</TableHead>
                <TableHead>价格</TableHead>
                <TableHead>库存</TableHead>
                <TableHead>已售</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const status = statusLabels[product.status] || {
                  label: product.status,
                  variant: "secondary" as const,
                };
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium max-w-xs truncate">
                      {product.title}
                    </TableCell>
                    <TableCell>
                      ¥{Number(product.price).toFixed(2)}
                    </TableCell>
                    <TableCell>{product.stockCount}</TableCell>
                    <TableCell>{product.soldCount}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Link href={`/seller/products/${product.id}/edit`}>
                          <Button variant="ghost" size="icon-sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <ProductActions
                          productId={product.id}
                          status={product.status}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
