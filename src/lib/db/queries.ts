import { db } from "@/lib/db";
import {
  products,
  productKeys,
  orders,
  payments,
  wallets,
  walletTransactions,
  categories,
  users,
  disputes,
  messages,
  reviews,
  sellerApplications,
} from "./schema";
import { eq, and, desc, asc, sql, count, gt } from "drizzle-orm";
import { cached, invalidatePattern } from "@/lib/redis/cache";

// ==================== Products ====================

export async function getProducts(options?: {
  categoryId?: string;
  status?: string;
  search?: string;
  sortBy?: "newest" | "price-asc" | "price-desc" | "popular";
  page?: number;
  limit?: number;
}) {
  const {
    categoryId,
    status = "active",
    search,
    sortBy = "newest",
    page = 1,
    limit = 20,
  } = options || {};

  const cacheKey = `products:${status}:${categoryId || "all"}:${sortBy}:${page}:${limit}`;

  return cached(
    cacheKey,
    async () => {
      const conditions = [eq(products.status, status as any)];
      if (categoryId) conditions.push(eq(products.categoryId, categoryId));

      const orderBy =
        sortBy === "price-asc"
          ? asc(products.price)
          : sortBy === "price-desc"
          ? desc(products.price)
          : sortBy === "popular"
          ? desc(products.soldCount)
          : desc(products.createdAt);

      const offset = (page - 1) * limit;

      return db
        .select({
          id: products.id,
          title: products.title,
          description: products.description,
          price: products.price,
          originalPrice: products.originalPrice,
          stockCount: products.stockCount,
          soldCount: products.soldCount,
          imageUrl: products.imageUrl,
          createdAt: products.createdAt,
          sellerName: users.name,
          sellerAvatar: users.avatar,
          categoryName: categories.name,
          categorySlug: categories.slug,
        })
        .from(products)
        .leftJoin(users, eq(products.sellerId, users.id))
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);
    },
    30 // 30s TTL — products change more often
  );
}

export async function getProductById(productId: string) {
  return cached(
    `product:${productId}`,
    async () => {
      const result = await db
        .select({
          id: products.id,
          sellerId: products.sellerId,
          title: products.title,
          description: products.description,
          price: products.price,
          originalPrice: products.originalPrice,
          stockCount: products.stockCount,
          soldCount: products.soldCount,
          imageUrl: products.imageUrl,
          autoDelivery: products.autoDelivery,
          status: products.status,
          createdAt: products.createdAt,
          categoryId: products.categoryId,
          sellerName: users.name,
          sellerAvatar: users.avatar,
          categoryName: categories.name,
          categorySlug: categories.slug,
        })
        .from(products)
        .leftJoin(users, eq(products.sellerId, users.id))
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(eq(products.id, productId))
        .limit(1);

      return result[0] || null;
    },
    30 // 30s TTL
  );
}

export async function getProductsBySeller(sellerId: string) {
  return db
    .select()
    .from(products)
    .where(eq(products.sellerId, sellerId))
    .orderBy(desc(products.createdAt));
}

// ==================== Categories ====================

export async function getCategories() {
  return cached("categories:all", () =>
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    300 // 5 min TTL — categories rarely change
  );
}

// ==================== Orders ====================

export async function createOrder(data: {
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  amount: string;
  commission: string;
  sellerAmount: string;
}) {
  const orderNo = `VT${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const [order] = await db
    .insert(orders)
    .values({
      orderNo,
      ...data,
      status: "pending",
      autoConfirmAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    })
    .returning();

  return order;
}

export async function getOrderById(orderId: string) {
  const result = await db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      buyerId: orders.buyerId,
      sellerId: orders.sellerId,
      productId: orders.productId,
      keyId: orders.keyId,
      quantity: orders.quantity,
      amount: orders.amount,
      commission: orders.commission,
      sellerAmount: orders.sellerAmount,
      status: orders.status,
      paidAt: orders.paidAt,
      deliveredAt: orders.deliveredAt,
      confirmedAt: orders.confirmedAt,
      autoConfirmAt: orders.autoConfirmAt,
      createdAt: orders.createdAt,
      productTitle: products.title,
      productImageUrl: products.imageUrl,
      sellerName: users.name,
      keyContent: productKeys.keyContent,
    })
    .from(orders)
    .leftJoin(products, eq(orders.productId, products.id))
    .leftJoin(users, eq(orders.sellerId, users.id))
    .leftJoin(productKeys, eq(orders.keyId, productKeys.id))
    .where(eq(orders.id, orderId))
    .limit(1);

  return result[0] || null;
}

export async function getOrdersByBuyer(buyerId: string) {
  return db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      amount: orders.amount,
      status: orders.status,
      createdAt: orders.createdAt,
      productTitle: products.title,
      productImageUrl: products.imageUrl,
      sellerName: users.name,
    })
    .from(orders)
    .leftJoin(products, eq(orders.productId, products.id))
    .leftJoin(users, eq(orders.sellerId, users.id))
    .where(eq(orders.buyerId, buyerId))
    .orderBy(desc(orders.createdAt));
}

export async function getOrdersBySeller(sellerId: string) {
  return db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      amount: orders.amount,
      commission: orders.commission,
      status: orders.status,
      createdAt: orders.createdAt,
      productTitle: products.title,
      buyerName: users.name,
    })
    .from(orders)
    .leftJoin(products, eq(orders.productId, products.id))
    .leftJoin(users, eq(orders.buyerId, users.id))
    .where(eq(orders.sellerId, sellerId))
    .orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  extra?: Record<string, any>
) {
  return db
    .update(orders)
    .set({ status: status as any, updatedAt: new Date(), ...extra })
    .where(eq(orders.id, orderId));
}

// ==================== Payments ====================

export async function createPayment(data: {
  orderId: string;
  method: string;
  amount: string;
}) {
  const [payment] = await db
    .insert(payments)
    .values({
      ...data,
      method: data.method as any,
      status: "pending",
    })
    .returning();

  return payment;
}

export async function completePayment(orderId: string) {
  await db
    .update(payments)
    .set({ status: "success", paidAt: new Date() })
    .where(eq(payments.orderId, orderId));

  await db
    .update(orders)
    .set({ status: "paid", paidAt: new Date() })
    .where(eq(orders.id, orderId));
}

// ==================== Auto Delivery ====================

export async function deliverKey(orderId: string, productId: string) {
  // Find an available key
  const [key] = await db
    .select()
    .from(productKeys)
    .where(
      and(
        eq(productKeys.productId, productId),
        eq(productKeys.status, "available")
      )
    )
    .limit(1);

  if (!key) return null;

  // Lock the key
  await db
    .update(productKeys)
    .set({ status: "sold", orderId })
    .where(eq(productKeys.id, key.id));

  // Update order
  await db
    .update(orders)
    .set({
      keyId: key.id,
      status: "delivered",
      deliveredAt: new Date(),
    })
    .where(eq(orders.id, orderId));

  // Update stock
  await db
    .update(products)
    .set({
      stockCount: sql`${products.stockCount} - 1`,
      soldCount: sql`${products.soldCount} + 1`,
    })
    .where(eq(products.id, productId));

  return key;
}

// ==================== Wallet ====================

export async function getOrCreateWallet(userId: string) {
  let wallet = await db.query.wallets.findFirst({
    where: eq(wallets.userId, userId),
  });

  if (!wallet) {
    [wallet] = await db
      .insert(wallets)
      .values({ userId })
      .returning();
  }

  return wallet;
}

export async function updateBalance(
  userId: string,
  amount: number,
  type: string,
  description?: string,
  relatedOrderId?: string
) {
  const wallet = await getOrCreateWallet(userId);
  const balanceBefore = Number(wallet.balance);
  const balanceAfter = balanceBefore + amount;

  if (balanceAfter < 0) {
    throw new Error("Insufficient balance");
  }

  await db
    .update(wallets)
    .set({ balance: balanceAfter.toString(), updatedAt: new Date() })
    .where(eq(wallets.userId, userId));

  await db.insert(walletTransactions).values({
    userId,
    type,
    amount: amount.toString(),
    balanceBefore: balanceBefore.toString(),
    balanceAfter: balanceAfter.toString(),
    description,
    relatedOrderId,
  });

  return { balanceBefore, balanceAfter };
}

export async function freezeBalance(userId: string, amount: number) {
  const wallet = await getOrCreateWallet(userId);
  const balance = Number(wallet.balance);

  if (balance < amount) {
    throw new Error("Insufficient balance");
  }

  await db
    .update(wallets)
    .set({
      balance: (balance - amount).toString(),
      frozenBalance: (Number(wallet.frozenBalance) + amount).toString(),
      updatedAt: new Date(),
    })
    .where(eq(wallets.userId, userId));
}

export async function releaseFrozenBalance(userId: string, amount: number) {
  const wallet = await getOrCreateWallet(userId);

  await db
    .update(wallets)
    .set({
      frozenBalance: (Number(wallet.frozenBalance) - amount).toString(),
      totalEarned: (Number(wallet.totalEarned) + amount).toString(),
      balance: (Number(wallet.balance) + amount).toString(),
      updatedAt: new Date(),
    })
    .where(eq(wallets.userId, userId));
}

// ==================== Seller Applications ====================

export async function createSellerApplication(data: {
  userId: string;
  shopName: string;
  description?: string;
  contactInfo?: string;
}) {
  const [app] = await db
    .insert(sellerApplications)
    .values(data)
    .returning();

  return app;
}

export async function approveSellerApplication(appId: string, reviewedBy: string) {
  const [app] = await db
    .update(sellerApplications)
    .set({ status: "approved", reviewedBy, updatedAt: new Date() })
    .where(eq(sellerApplications.id, appId))
    .returning();

  if (app) {
    await db
      .update(users)
      .set({ role: "seller" })
      .where(eq(users.id, app.userId));
  }

  return app;
}

// ==================== Reviews ====================

export async function createReview(data: {
  orderId: string;
  buyerId: string;
  sellerId: string;
  rating: number;
  comment?: string;
}) {
  const [review] = await db.insert(reviews).values(data).returning();
  return review;
}

export async function getReviewsBySeller(sellerId: string) {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.sellerId, sellerId))
    .orderBy(desc(reviews.createdAt));
}
