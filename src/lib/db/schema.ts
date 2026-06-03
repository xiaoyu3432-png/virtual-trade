import {
  pgTable,
  text,
  timestamp,
  integer,
  decimal,
  boolean,
  pgEnum,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==================== Enums ====================

export const userRoleEnum = pgEnum("user_role", [
  "buyer",
  "seller",
  "admin",
  "support",
]);

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "active",
  "paused",
  "deleted",
]);

export const keyStatusEnum = pgEnum("key_status", [
  "available",
  "locked",
  "sold",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "delivered",
  "confirmed",
  "completed",
  "disputed",
  "refunded",
  "cancelled",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "alipay",
  "wechat",
  "stripe",
  "paypal",
  "crypto_usdt",
  "balance",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "success",
  "failed",
  "refunded",
]);

export const disputeStatusEnum = pgEnum("dispute_status", [
  "open",
  "negotiating",
  "escalated",
  "resolved_refund",
  "resolved_release",
  "closed",
]);

export const sellerAppStatusEnum = pgEnum("seller_app_status", [
  "pending",
  "approved",
  "rejected",
]);

// ==================== Tables ====================

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").unique(),
    phone: text("phone").unique(),
    passwordHash: text("password_hash"),
    name: text("name").notNull(),
    avatar: text("avatar"),
    role: userRoleEnum("role").notNull().default("buyer"),
    walletAddress: text("wallet_address"),
    emailVerified: timestamp("email_verified"),
    phoneVerified: timestamp("phone_verified"),
    banned: boolean("banned").notNull().default(false),
    banReason: text("ban_reason"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("users_email_idx").on(table.email),
    index("users_phone_idx").on(table.phone),
    index("users_role_idx").on(table.role),
  ]
);

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refreshToken: text("refresh_token"),
    accessToken: text("access_token"),
    expiresAt: integer("expires_at"),
    tokenType: text("token_type"),
    scope: text("scope"),
    idToken: text("id_token"),
    sessionState: text("session_state"),
  },
  (table) => [
    uniqueIndex("accounts_provider_idx").on(
      table.provider,
      table.providerAccountId
    ),
  ]
);

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionToken: text("session_token").notNull().unique(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires").notNull(),
  },
  (table) => [
    uniqueIndex("verification_tokens_idx").on(table.identifier, table.token),
  ]
);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    parentId: uuid("parent_id"),
    icon: text("icon"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("categories_slug_idx").on(table.slug)]
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    title: text("title").notNull(),
    description: text("description"),
    price: decimal("price", { precision: 12, scale: 2 }).notNull(),
    originalPrice: decimal("original_price", { precision: 12, scale: 2 }),
    stockCount: integer("stock_count").notNull().default(0),
    soldCount: integer("sold_count").notNull().default(0),
    status: productStatusEnum("status").notNull().default("draft"),
    autoDelivery: boolean("auto_delivery").notNull().default(true),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("products_seller_idx").on(table.sellerId),
    index("products_category_idx").on(table.categoryId),
    index("products_status_idx").on(table.status),
  ]
);

export const productKeys = pgTable(
  "product_keys",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    keyContent: text("key_content").notNull(),
    status: keyStatusEnum("status").notNull().default("available"),
    orderId: uuid("order_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("product_keys_product_idx").on(table.productId),
    index("product_keys_status_idx").on(table.status),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderNo: text("order_no").notNull().unique(),
    buyerId: uuid("buyer_id")
      .notNull()
      .references(() => users.id),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    keyId: uuid("key_id").references(() => productKeys.id),
    quantity: integer("quantity").notNull().default(1),
    amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
    commission: decimal("commission", { precision: 12, scale: 2 }).notNull(),
    sellerAmount: decimal("seller_amount", {
      precision: 12,
      scale: 2,
    }).notNull(),
    status: orderStatusEnum("status").notNull().default("pending"),
    paidAt: timestamp("paid_at"),
    deliveredAt: timestamp("delivered_at"),
    confirmedAt: timestamp("confirmed_at"),
    autoConfirmAt: timestamp("auto_confirm_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("orders_buyer_idx").on(table.buyerId),
    index("orders_seller_idx").on(table.sellerId),
    index("orders_status_idx").on(table.status),
    index("orders_order_no_idx").on(table.orderNo),
  ]
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    method: paymentMethodEnum("method").notNull(),
    amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
    status: paymentStatusEnum("status").notNull().default("pending"),
    externalId: text("external_id"),
    externalData: text("external_data"),
    paidAt: timestamp("paid_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("payments_order_idx").on(table.orderId),
    index("payments_status_idx").on(table.status),
  ]
);

export const wallets = pgTable(
  "wallets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id)
      .unique(),
    balance: decimal("balance", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    frozenBalance: decimal("frozen_balance", {
      precision: 12,
      scale: 2,
    })
      .notNull()
      .default("0"),
    totalEarned: decimal("total_earned", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    totalSpent: decimal("total_spent", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("wallets_user_idx").on(table.userId)]
);

export const walletTransactions = pgTable(
  "wallet_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    type: text("type").notNull(), // deposit, withdraw, purchase, earn, refund, commission
    amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
    balanceBefore: decimal("balance_before", {
      precision: 12,
      scale: 2,
    }).notNull(),
    balanceAfter: decimal("balance_after", {
      precision: 12,
      scale: 2,
    }).notNull(),
    description: text("description"),
    relatedOrderId: uuid("related_order_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("wallet_transactions_user_idx").on(table.userId),
    index("wallet_transactions_type_idx").on(table.type),
  ]
);

export const disputes = pgTable(
  "disputes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    initiatorId: uuid("initiator_id")
      .notNull()
      .references(() => users.id),
    reason: text("reason").notNull(),
    status: disputeStatusEnum("status").notNull().default("open"),
    resolution: text("resolution"),
    resolvedBy: uuid("resolved_by").references(() => users.id),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("disputes_order_idx").on(table.orderId),
    index("disputes_status_idx").on(table.status),
  ]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id),
    receiverId: uuid("receiver_id")
      .references(() => users.id),
    disputeId: uuid("dispute_id").references(() => disputes.id),
    orderId: uuid("order_id").references(() => orders.id),
    content: text("content").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("messages_dispute_idx").on(table.disputeId),
    index("messages_order_idx").on(table.orderId),
    index("messages_receiver_idx").on(table.receiverId),
    index("messages_read_idx").on(table.isRead),
  ]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id)
      .unique(),
    buyerId: uuid("buyer_id")
      .notNull()
      .references(() => users.id),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("reviews_seller_idx").on(table.sellerId),
    index("reviews_rating_idx").on(table.rating),
  ]
);

export const sellerApplications = pgTable("seller_applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  shopName: text("shop_name").notNull(),
  description: text("description"),
  contactInfo: text("contact_info"),
  status: sellerAppStatusEnum("status").notNull().default("pending"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewNote: text("review_note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ==================== Relations ====================

export const usersRelations = relations(users, ({ many, one }) => ({
  products: many(products),
  buyerOrders: many(orders, { relationName: "buyer" }),
  sellerOrders: many(orders, { relationName: "seller" }),
  wallet: one(wallets),
  reviews: many(reviews, { relationName: "buyerReviews" }),
  sellerReviews: many(reviews, { relationName: "sellerReviews" }),
  disputes: many(disputes),
  messages: many(messages),
}));

export const categoriesRelations = relations(categories, ({ many, one }) => ({
  products: many(products),
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  children: many(categories),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(users, { fields: [products.sellerId], references: [users.id] }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  keys: many(productKeys),
  orders: many(orders),
}));

export const productKeysRelations = relations(productKeys, ({ one }) => ({
  product: one(products, {
    fields: [productKeys.productId],
    references: [products.id],
  }),
  order: one(orders, {
    fields: [productKeys.orderId],
    references: [orders.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.id],
    relationName: "buyer",
  }),
  seller: one(users, {
    fields: [orders.sellerId],
    references: [users.id],
    relationName: "seller",
  }),
  product: one(products, {
    fields: [orders.productId],
    references: [products.id],
  }),
  key: one(productKeys, {
    fields: [orders.keyId],
    references: [productKeys.id],
  }),
  payments: many(payments),
  dispute: one(disputes),
  review: one(reviews),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const walletsRelations = relations(wallets, ({ one }) => ({
  user: one(users, { fields: [wallets.userId], references: [users.id] }),
}));

export const disputesRelations = relations(disputes, ({ one, many }) => ({
  order: one(orders, {
    fields: [disputes.orderId],
    references: [orders.id],
  }),
  initiator: one(users, {
    fields: [disputes.initiatorId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
  dispute: one(disputes, {
    fields: [messages.disputeId],
    references: [disputes.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  order: one(orders, { fields: [reviews.orderId], references: [orders.id] }),
  buyer: one(users, {
    fields: [reviews.buyerId],
    references: [users.id],
    relationName: "buyerReviews",
  }),
  seller: one(users, {
    fields: [reviews.sellerId],
    references: [users.id],
    relationName: "sellerReviews",
  }),
}));
