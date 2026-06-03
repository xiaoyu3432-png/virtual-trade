import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { getProducts, getCategories } from "@/lib/db/queries";
import { SearchBar } from "@/components/products/search-bar";
import { CategoryFilter } from "@/components/products/category-filter";
import { SortSelect } from "@/components/products/sort-select";

// Loading skeleton for the product grid
function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="flex flex-col">
          <CardHeader className="pb-3">
            <div className="h-5 w-16 bg-muted rounded animate-pulse" />
            <div className="h-5 w-3/4 bg-muted rounded animate-pulse mt-2" />
            <div className="h-4 w-full bg-muted rounded animate-pulse mt-1" />
          </CardHeader>
          <CardContent className="flex-1">
            <div className="h-8 w-20 bg-muted rounded animate-pulse" />
            <div className="h-4 w-24 bg-muted rounded animate-pulse mt-2" />
          </CardContent>
          <CardFooter>
            <div className="h-9 w-full bg-muted rounded animate-pulse" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

// Server component that fetches and renders products
async function ProductGrid({
  category,
  sort,
  q,
}: {
  category?: string;
  sort?: string;
  q?: string;
}) {
  const categories = await getCategories();

  const products = await getProducts({
    categoryId: category
      ? categories.find((c) => c.slug === category)?.id
      : undefined,
    sortBy: (sort as any) || "newest",
  });

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <SearchBar defaultValue={q} />
        <CategoryFilter categories={categories} defaultValue={category} />
        <SortSelect defaultValue={sort} />
      </div>

      {/* Results count */}
      {q && (
        <p className="text-sm text-muted-foreground mb-4">
          搜索 "{q}" 找到 {products.length} 个结果
        </p>
      )}

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">
            {q ? "没有找到相关商品" : "暂无商品"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card
              key={product.id}
              className="flex flex-col hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">
                    {product.categoryName || "未分类"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    库存 {product.stockCount}
                  </span>
                </div>
                <CardTitle className="text-base line-clamp-2 mt-2">
                  {product.title}
                </CardTitle>
                <CardDescription className="line-clamp-2 text-xs">
                  {product.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                {product.imageUrl && (
                  <div className="aspect-video rounded-md overflow-hidden bg-muted relative mb-3">
                    <Image
                      src={product.imageUrl}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-primary">
                    ¥{Number(product.price).toFixed(0)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      ¥{Number(product.originalPrice).toFixed(0)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span>卖家: {product.sellerName}</span>
                  <span>已售 {product.soldCount}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/products/${product.id}`} className="w-full">
                  <Button className="w-full" size="sm">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    立即购买
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; q?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductGrid
          category={params.category}
          sort={params.sort}
          q={params.q}
        />
      </Suspense>
    </div>
  );
}
