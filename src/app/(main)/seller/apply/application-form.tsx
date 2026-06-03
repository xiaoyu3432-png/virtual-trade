"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function SellerApplicationForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      shopName: formData.get("shopName"),
      description: formData.get("description"),
      contactInfo: formData.get("contactInfo"),
    };

    try {
      const res = await fetch("/api/seller/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || "申请失败");
      } else {
        toast.success(result.message);
        router.push("/seller");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="shopName">店铺名称 *</Label>
        <Input
          id="shopName"
          name="shopName"
          placeholder="例: CardShop"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">店铺描述</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="介绍你的店铺和主营商品..."
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contactInfo">联系方式</Label>
        <Input
          id="contactInfo"
          name="contactInfo"
          placeholder="微信/QQ/邮箱"
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "提交中..." : "提交申请"}
      </Button>
    </form>
  );
}
