"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function ProductForm({
  categories,
  initialData,
}: {
  categories: Category[];
  initialData?: {
    id: string;
    title: string;
    description: string;
    price: string;
    originalPrice: string;
    categoryId: string;
  };
}) {
  const [loading, setLoading] = useState(false);
  const [keys, setKeys] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title"),
      description: formData.get("description"),
      price: formData.get("price"),
      originalPrice: formData.get("originalPrice") || null,
      categoryId: formData.get("categoryId"),
      keys: keys
        .split("\n")
        .map((k) => k.trim())
        .filter(Boolean),
    };

    try {
      const url = initialData
        ? `/api/seller/products/${initialData.id}`
        : "/api/seller/products";
      const method = initialData ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || "操作失败");
      } else {
        toast.success(result.message);
        router.push("/seller/products");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>{initialData ? "编辑商品" : "商品信息"}</CardTitle>
          <CardDescription>
            {initialData ? "修改商品信息" : "填写商品基本信息和卡密"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">商品名称 *</Label>
            <Input
              id="title"
              name="title"
              placeholder="例: Steam $50 充值卡"
              defaultValue={initialData?.title}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">商品分类 *</Label>
            <Select name="categoryId" defaultValue={initialData?.categoryId}>
              <SelectTrigger>
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">售价 (¥) *</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="320.00"
                defaultValue={initialData?.price}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="originalPrice">原价 (¥)</Label>
              <Input
                id="originalPrice"
                name="originalPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="350.00"
                defaultValue={initialData?.originalPrice}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">商品描述</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="描述你的商品..."
              rows={4}
              defaultValue={initialData?.description}
            />
          </div>

          {!initialData && (
            <div className="space-y-2">
              <Label htmlFor="keys">卡密列表（每行一个）*</Label>
              <Textarea
                id="keys"
                placeholder="STEAM-XXXX-YYYY-ZZZZ&#10;STEAM-AAAA-BBBB-CCCC&#10;..."
                rows={6}
                value={keys}
                onChange={(e) => setKeys(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                每行一个卡密，买家购买后自动发放
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "提交中..." : initialData ? "保存修改" : "发布商品"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              取消
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
