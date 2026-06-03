"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ShoppingCart,
  Store,
  Shield,
  LogOut,
  Home,
  Package,
  Wallet,
  Headphones,
  MessageSquare,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { MessageBadge } from "./message-badge";

export function Header() {
  const { data: session, status } = useSession();
  const role = (session?.user as any)?.role;

  function handleLogout() {
    signOut({ callbackUrl: "/", redirect: true });
  }

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-lg shrink-0"
          >
            <Store className="h-5 w-5 text-primary" />
            <span>VirtualTrade</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {/* Buyer nav */}
            {(!role || role === "buyer") && (
              <>
                <Link href="/">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <Home className="h-4 w-4" />
                    首页
                  </Button>
                </Link>
                <Link href="/products">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <Package className="h-4 w-4" />
                    商品
                  </Button>
                </Link>
                <Link href="/support">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <Headphones className="h-4 w-4" />
                    客服
                  </Button>
                </Link>
              </>
            )}

            {/* Seller nav - only seller center */}
            {role === "seller" && (
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <Store className="h-4 w-4" />
                  卖家中心
                </Button>
              </Link>
            )}

            {/* Admin nav - only admin panel */}
            {role === "admin" && (
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <Shield className="h-4 w-4" />
                  管理面板
                </Button>
              </Link>
            )}

            {/* Support nav - only workbench */}
            {role === "support" && (
              <Link href="/support/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <Headphones className="h-4 w-4" />
                  客服工作台
                </Button>
              </Link>
            )}
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />

          {status === "loading" ? (
            <div className="h-8 w-8 rounded-full bg-muted animate-pulse ml-2" />
          ) : session?.user ? (
            <>
              {/* Role indicator badge */}
              <div className="hidden sm:flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-full bg-muted text-xs font-medium">
                {role === "admin" && <Shield className="h-3 w-3" />}
                {role === "seller" && <Store className="h-3 w-3" />}
                {role === "support" && <Headphones className="h-3 w-3" />}
                {role === "buyer" && <Package className="h-3 w-3" />}
                {role === "admin"
                  ? "管理员"
                  : role === "seller"
                  ? "卖家"
                  : role === "support"
                  ? "客服"
                  : "买家"}
              </div>

              {/* Buyer and Seller see messages with badge */}
              {(!role || role === "buyer" || role === "seller") && (
                <MessageBadge />
              )}

              {/* Buyer sees cart */}
              {(!role || role === "buyer") && (
                <Link href="/orders">
                  <Button variant="ghost" size="icon">
                    <ShoppingCart className="h-4 w-4" />
                  </Button>
                </Link>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger className="relative h-8 w-8 rounded-full ml-1 inline-flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={session.user.image || ""}
                      alt={session.user.name || ""}
                    />
                    <AvatarFallback>
                      {session.user.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{session.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {session.user.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />

                  {/* Buyer menu */}
                  {(!role || role === "buyer") && (
                    <>
                      <DropdownMenuItem>
                        <Link href="/profile" className="flex items-center w-full">
                          <Wallet className="mr-2 h-4 w-4" />
                          个人中心
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Link href="/orders" className="flex items-center w-full">
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          我的订单
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Link href="/support" className="flex items-center w-full">
                          <Headphones className="mr-2 h-4 w-4" />
                          联系客服
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {/* Seller menu */}
                  {role === "seller" && (
                    <>
                      <DropdownMenuItem>
                        <Link href="/seller" className="flex items-center w-full">
                          <Store className="mr-2 h-4 w-4" />
                          卖家中心
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Link href="/profile" className="flex items-center w-full">
                          <Wallet className="mr-2 h-4 w-4" />
                          个人中心
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {/* Admin menu */}
                  {role === "admin" && (
                    <DropdownMenuItem>
                      <Link href="/admin" className="flex items-center w-full">
                        <Shield className="mr-2 h-4 w-4" />
                        管理面板
                      </Link>
                    </DropdownMenuItem>
                  )}

                  {/* Support menu */}
                  {role === "support" && (
                    <DropdownMenuItem>
                      <Link href="/support/dashboard" className="flex items-center w-full">
                        <Headphones className="mr-2 h-4 w-4" />
                        客服工作台
                      </Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive focus:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    退出登录
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  登录
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">注册</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
