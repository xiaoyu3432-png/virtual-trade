import { z, ZodSchema } from "zod";
import { NextResponse } from "next/server";

export function validateRequest<T>(
  schema: ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);

  if (!result.success) {
    const firstError = result.error.issues[0];
    return {
      success: false,
      error: firstError?.message || "参数校验失败",
    };
  }

  return { success: true, data: result.data };
}

export function validationError(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function rateLimitError() {
  return NextResponse.json(
    { error: "请求过于频繁，请稍后再试" },
    { status: 429 }
  );
}

// Common schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createOrderSchema = z.object({
  productId: z.string().uuid("无效的商品ID"),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
});

export const depositSchema = z.object({
  amount: z.coerce.number().min(1, "最少充值1元").max(10000, "单次最多充值10000元"),
});

export const createProductSchema = z.object({
  title: z.string().min(1, "商品名称不能为空").max(200),
  description: z.string().max(2000).optional(),
  price: z.coerce.number().min(0.01, "价格必须大于0"),
  originalPrice: z.coerce.number().min(0).optional(),
  categoryId: z.string().uuid("无效的分类ID"),
  keys: z.array(z.string().min(1)).min(1, "至少添加一个卡密").max(10000),
});

export const sellerApplySchema = z.object({
  shopName: z.string().min(1, "店铺名称不能为空").max(100),
  description: z.string().max(500).optional(),
  contactInfo: z.string().max(200).optional(),
});
