"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SortSelect({ defaultValue }: { defaultValue?: string }) {
  const router = useRouter();

  function handleChange(value: string | null) {
    if (!value) return;
    const params = new URLSearchParams(window.location.search);
    params.set("sort", value);
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <Select defaultValue={defaultValue || "newest"} onValueChange={handleChange}>
      <SelectTrigger className="w-full md:w-48">
        <SelectValue placeholder="排序方式" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="newest">最新上架</SelectItem>
        <SelectItem value="price-asc">价格从低到高</SelectItem>
        <SelectItem value="price-desc">价格从高到低</SelectItem>
        <SelectItem value="popular">最受欢迎</SelectItem>
      </SelectContent>
    </Select>
  );
}
