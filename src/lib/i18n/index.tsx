"use client";

type Locale = "zh" | "en";

const translations: Record<Locale, Record<string, string>> = {
  zh: {
    // Common
    "app.name": "VirtualTrade",
    "app.desc": "安全、便捷的虚拟商品C2C交易平台",
    "common.search": "搜索商品...",
    "common.allCategories": "全部分类",
    "common.sort": "排序方式",
    "common.newest": "最新上架",
    "common.priceAsc": "价格从低到高",
    "common.priceDesc": "价格从高到低",
    "common.popular": "最受欢迎",
    "common.submit": "提交",
    "common.cancel": "取消",
    "common.confirm": "确认",
    "common.save": "保存",
    "common.delete": "删除",
    "common.edit": "编辑",
    "common.back": "返回",
    "common.loading": "加载中...",
    "common.noData": "暂无数据",

    // Nav
    "nav.home": "首页",
    "nav.products": "全部商品",
    "nav.login": "登录",
    "nav.register": "注册",
    "nav.logout": "退出登录",
    "nav.profile": "个人中心",
    "nav.orders": "我的订单",
    "nav.seller": "卖家中心",
    "nav.admin": "管理面板",
    "nav.wallet": "我的钱包",

    // Home
    "home.hero.badge": "安全交易 · 自动发货 · 全品类覆盖",
    "home.hero.title": "虚拟商品交易平台",
    "home.hero.desc": "游戏账号、会员订阅、充值卡密、数字内容 — 安全便捷的C2C虚拟商品交易",
    "home.hero.browse": "浏览商品",
    "home.hero.sell": "成为卖家",
    "home.features.title": "平台保障",
    "home.features.escrow": "资金托管",
    "home.features.escrowDesc": "买家付款后资金由平台托管，确认收货后才放款给卖家",
    "home.features.auto": "自动发货",
    "home.features.autoDesc": "卡密商品付款即发，无需等待卖家手动操作",
    "home.features.dispute": "纠纷仲裁",
    "home.features.disputeDesc": "遇到问题先协商，协商不成平台介入裁决",
    "home.features.tools": "卖家工具",
    "home.features.toolsDesc": "批量导入、API对接、销售数据统计一应俱全",
    "home.cta.title": "准备好开始了吗？",
    "home.cta.desc": "注册账户即可购买商品，申请成为卖家即可开始出售",
    "home.cta.button": "立即注册",

    // Products
    "product.buy": "立即购买",
    "product.stock": "库存",
    "product.sold": "已售",
    "product.seller": "卖家",
    "product.price": "价格",
    "product.originalPrice": "原价",
    "product.description": "商品描述",
    "product.noDescription": "暂无描述",
    "product.outOfStock": "已售罄",
    "product.inStock": "件",
    "product.save": "省",
    "product.autoDelivery": "自动发货 · 付款即得",
    "product.escrow": "资金托管 · 确认后放款",
    "product.keyNotice": "购买后将自动发送卡密，请在订单中查看",
    "product.searchResults": "搜索",
    "product.found": "找到",
    "product.results": "个结果",
    "product.noResults": "没有找到相关商品",

    // Orders
    "order.title": "我的订单",
    "order.noOrders": "暂无订单",
    "order.goShopping": "去逛逛",
    "order.orderNo": "订单号",
    "order.product": "商品",
    "order.amount": "金额",
    "order.status": "状态",
    "order.time": "时间",
    "order.detail": "查看详情",
    "order.pay": "立即支付",
    "order.confirmReceive": "确认收货",
    "order.cancel": "取消订单",
    "order.payMethod": "选择支付方式",
    "order.alipay": "支付宝",
    "order.wechat": "微信支付",
    "order.crypto": "虚拟币 (USDT)",
    "order.balance": "余额支付",
    "order.cancelConfirm": "确定要取消这个订单吗？",
    "order.cancelled": "订单已取消",
    "order.autoCancel": "超过10分钟未支付将自动取消",

    // Status
    "status.pending": "待支付",
    "status.paid": "已支付",
    "status.delivered": "已发货",
    "status.confirmed": "已确认",
    "status.completed": "已完成",
    "status.disputed": "纠纷中",
    "status.refunded": "已退款",
    "status.cancelled": "已取消",

    // Profile
    "profile.title": "个人中心",
    "profile.wallet": "我的钱包",
    "profile.balance": "可用余额",
    "profile.frozen": "冻结金额",
    "profile.earned": "累计收入",
    "profile.deposit": "快速充值",
    "profile.customAmount": "自定义金额",
    "profile.depositButton": "充值",
    "profile.info": "账户信息",
    "profile.username": "用户名",
    "profile.email": "邮箱",
    "profile.role": "角色",

    // Seller
    "seller.title": "卖家中心",
    "seller.overview": "概览",
    "seller.products": "商品管理",
    "seller.newProduct": "发布商品",
    "seller.orders": "订单管理",
    "seller.apply": "申请成为卖家",
    "seller.totalProducts": "商品总数",
    "seller.totalOrders": "订单数",
    "seller.totalRevenue": "累计收入",
    "seller.availableBalance": "可用余额",

    // Admin
    "admin.title": "管理面板",
    "admin.dashboard": "数据概览",
    "admin.users": "用户管理",
    "admin.products": "商品管理",
    "admin.orders": "订单管理",
    "admin.disputes": "纠纷处理",
    "admin.totalUsers": "总用户",
    "admin.sellers": "卖家",
    "admin.activeProducts": "在售商品",
    "admin.totalOrders": "总订单",
    "admin.totalGMV": "总 GMV",
    "admin.commission": "平台佣金收入",
    "admin.openDisputes": "待处理纠纷",

    // Auth
    "auth.login": "登录",
    "auth.register": "注册",
    "auth.email": "邮箱",
    "auth.password": "密码",
    "auth.name": "用户名",
    "auth.or": "或",
    "auth.noAccount": "还没有账户？",
    "auth.hasAccount": "已有账户？",
    "auth.registerNow": "立即注册",
    "auth.loginNow": "立即登录",

    // Role switcher
    "role.switch": "切换角色",
    "role.buyer": "买家",
    "role.seller": "卖家",
    "role.admin": "管理员",
    "role.support": "客服",
  },
  en: {
    // Common
    "app.name": "VirtualTrade",
    "app.desc": "Secure & convenient C2C virtual goods trading platform",
    "common.search": "Search products...",
    "common.allCategories": "All Categories",
    "common.sort": "Sort By",
    "common.newest": "Newest",
    "common.priceAsc": "Price: Low to High",
    "common.priceDesc": "Price: High to Low",
    "common.popular": "Most Popular",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "common.confirm": "Confirm",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.back": "Back",
    "common.loading": "Loading...",
    "common.noData": "No data",

    // Nav
    "nav.home": "Home",
    "nav.products": "Products",
    "nav.login": "Login",
    "nav.register": "Register",
    "nav.logout": "Logout",
    "nav.profile": "Profile",
    "nav.orders": "My Orders",
    "nav.seller": "Seller Center",
    "nav.admin": "Admin Panel",
    "nav.wallet": "My Wallet",

    // Home
    "home.hero.badge": "Secure Trade · Auto Delivery · All Categories",
    "home.hero.title": "Virtual Goods Trading",
    "home.hero.desc": "Game accounts, memberships, gift cards, digital content — secure C2C trading",
    "home.hero.browse": "Browse Products",
    "home.hero.sell": "Become a Seller",
    "home.features.title": "Platform Guarantees",
    "home.features.escrow": "Escrow Protection",
    "home.features.escrowDesc": "Funds held by platform until buyer confirms receipt",
    "home.features.auto": "Auto Delivery",
    "home.features.autoDesc": "Card keys delivered instantly upon payment",
    "home.features.dispute": "Dispute Resolution",
    "home.features.disputeDesc": "Negotiate first, platform arbitration if needed",
    "home.features.tools": "Seller Tools",
    "home.features.toolsDesc": "Bulk import, API sync, sales analytics",
    "home.cta.title": "Ready to Start?",
    "home.cta.desc": "Register to buy, apply to become a seller",
    "home.cta.button": "Register Now",

    // Products
    "product.buy": "Buy Now",
    "product.stock": "Stock",
    "product.sold": "Sold",
    "product.seller": "Seller",
    "product.price": "Price",
    "product.originalPrice": "Original",
    "product.description": "Description",
    "product.noDescription": "No description",
    "product.outOfStock": "Out of Stock",
    "product.inStock": "",
    "product.save": "Save",
    "product.autoDelivery": "Auto delivery · Instant",
    "product.escrow": "Escrow · Release on confirm",
    "product.keyNotice": "Card key will be sent automatically after purchase",
    "product.searchResults": "Search",
    "product.found": "Found",
    "product.results": "results",
    "product.noResults": "No products found",

    // Orders
    "order.title": "My Orders",
    "order.noOrders": "No orders yet",
    "order.goShopping": "Go Shopping",
    "order.orderNo": "Order No",
    "order.product": "Product",
    "order.amount": "Amount",
    "order.status": "Status",
    "order.time": "Time",
    "order.detail": "View Details",
    "order.pay": "Pay Now",
    "order.confirmReceive": "Confirm Receipt",
    "order.cancel": "Cancel Order",
    "order.payMethod": "Select Payment Method",
    "order.alipay": "Alipay",
    "order.wechat": "WeChat Pay",
    "order.crypto": "Crypto (USDT)",
    "order.balance": "Balance",
    "order.cancelConfirm": "Are you sure you want to cancel this order?",
    "order.cancelled": "Order cancelled",
    "order.autoCancel": "Auto-cancel after 10 minutes if unpaid",

    // Status
    "status.pending": "Pending",
    "status.paid": "Paid",
    "status.delivered": "Delivered",
    "status.confirmed": "Confirmed",
    "status.completed": "Completed",
    "status.disputed": "Disputed",
    "status.refunded": "Refunded",
    "status.cancelled": "Cancelled",

    // Profile
    "profile.title": "Profile",
    "profile.wallet": "My Wallet",
    "profile.balance": "Balance",
    "profile.frozen": "Frozen",
    "profile.earned": "Total Earned",
    "profile.deposit": "Quick Deposit",
    "profile.customAmount": "Custom amount",
    "profile.depositButton": "Deposit",
    "profile.info": "Account Info",
    "profile.username": "Username",
    "profile.email": "Email",
    "profile.role": "Role",

    // Seller
    "seller.title": "Seller Center",
    "seller.overview": "Overview",
    "seller.products": "Products",
    "seller.newProduct": "New Product",
    "seller.orders": "Orders",
    "seller.apply": "Apply to Sell",
    "seller.totalProducts": "Products",
    "seller.totalOrders": "Orders",
    "seller.totalRevenue": "Revenue",
    "seller.availableBalance": "Balance",

    // Admin
    "admin.title": "Admin Panel",
    "admin.dashboard": "Dashboard",
    "admin.users": "Users",
    "admin.products": "Products",
    "admin.orders": "Orders",
    "admin.disputes": "Disputes",
    "admin.totalUsers": "Total Users",
    "admin.sellers": "Sellers",
    "admin.activeProducts": "Active Products",
    "admin.totalOrders": "Total Orders",
    "admin.totalGMV": "Total GMV",
    "admin.commission": "Commission",
    "admin.openDisputes": "Open Disputes",

    // Auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Username",
    "auth.or": "or",
    "auth.noAccount": "Don't have an account?",
    "auth.hasAccount": "Already have an account?",
    "auth.registerNow": "Register now",
    "auth.loginNow": "Login now",

    // Role switcher
    "role.switch": "Switch Role",
    "role.buyer": "Buyer",
    "role.seller": "Seller",
    "role.admin": "Admin",
    "role.support": "Support",
  },
};

// Simple zustand-like store using React context
import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "zh",
  setLocale: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("zh");

  const t = useCallback(
    (key: string) => translations[locale][key] || key,
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
