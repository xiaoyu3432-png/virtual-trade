import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as any)?.role;

  // Public routes
  const publicRoutes = ["/", "/login", "/register", "/products"];
  if (publicRoutes.some((r) => pathname === r || pathname.startsWith("/products/"))) {
    return NextResponse.next();
  }

  // Must be logged in for everything else
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Role-based route protection
  if (pathname.startsWith("/admin") && userRole !== "admin" && userRole !== "support") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/seller") && userRole !== "seller" && userRole !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/support/dashboard") && userRole !== "support" && userRole !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Buyer-only routes
  if (pathname.startsWith("/support") && !pathname.startsWith("/support/dashboard") && userRole !== "buyer") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
