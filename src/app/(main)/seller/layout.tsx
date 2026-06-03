"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  Plus,
} from "lucide-react";

const navItems = [
  { href: "/seller", label: "概览", icon: BarChart3 },
  { href: "/seller/products", label: "商品管理", icon: Package },
  { href: "/seller/products/new", label: "发布商品", icon: Plus },
  { href: "/seller/orders", label: "订单管理", icon: ShoppingCart },
];

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-56 shrink-0">
          <h2 className="text-lg font-bold mb-4">卖家中心</h2>
          <nav className="space-y-1">
            {navItems.map((item) => {
              // Exact match for "/seller", prefix match for others but exclude "/seller/products" matching "/seller/products/new"
              const isActive =
                pathname === item.href ||
                (item.href === "/seller/products" &&
                  pathname.startsWith("/seller/products") &&
                  !pathname.startsWith("/seller/products/new"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
