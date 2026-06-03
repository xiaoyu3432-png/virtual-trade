"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function CategoryFilter({
  categories,
  defaultValue,
}: {
  categories: Category[];
  defaultValue?: string;
}) {
  const router = useRouter();

  function handleChange(value: string | null) {
    if (!value) return;
    const params = new URLSearchParams(window.location.search);
    if (value === "all") {
      params.delete("category");
    } else {
      params.set("category", value);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <Select defaultValue={defaultValue || "all"} onValueChange={handleChange}>
      <SelectTrigger className="w-full md:w-48">
        <SelectValue placeholder="商品分类" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部分类</SelectItem>
        {categories.map((cat) => (
          <SelectItem key={cat.slug} value={cat.slug}>
            {cat.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
