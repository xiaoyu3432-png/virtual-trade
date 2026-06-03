import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, users, categories } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminProductActions } from "./product-actions";

export default async function AdminProductsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const allProducts = await db
    .select({
      id: products.id,
      title: products.title,
      price: products.price,
      stockCount: products.stockCount,
      soldCount: products.soldCount,
      status: products.status,
      createdAt: products.createdAt,
      sellerName: users.name,
      categoryName: categories.name,
    })
    .from(products)
    .leftJoin(users, eq(products.sellerId, users.id))
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt));

  const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    draft: { label: "草稿", variant: "outline" },
    active: { label: "上架中", variant: "default" },
    paused: { label: "已暂停", variant: "secondary" },
    deleted: { label: "已删除", variant: "destructive" },
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">商品管理</h1>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>商品名称</TableHead>
              <TableHead>分类</TableHead>
              <TableHead>卖家</TableHead>
              <TableHead>价格</TableHead>
              <TableHead>库存/已售</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allProducts.map((product) => {
              const status = statusLabels[product.status] || {
                label: product.status,
                variant: "secondary" as const,
              };
              return (
                <TableRow key={product.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {product.title}
                  </TableCell>
                  <TableCell>{product.categoryName}</TableCell>
                  <TableCell>{product.sellerName}</TableCell>
                  <TableCell>¥{Number(product.price).toFixed(2)}</TableCell>
                  <TableCell>
                    {product.stockCount}/{product.soldCount}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <AdminProductActions
                      productId={product.id}
                      status={product.status}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
