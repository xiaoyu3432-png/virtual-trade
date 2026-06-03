import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sellerApplications, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SellerAppActions } from "./app-actions";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "待审核", variant: "secondary" },
  approved: { label: "已通过", variant: "default" },
  rejected: { label: "已拒绝", variant: "destructive" },
};

export default async function SellerAppsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "admin") redirect("/");

  const apps = await db
    .select({
      id: sellerApplications.id,
      shopName: sellerApplications.shopName,
      description: sellerApplications.description,
      contactInfo: sellerApplications.contactInfo,
      status: sellerApplications.status,
      createdAt: sellerApplications.createdAt,
      userName: users.name,
      userEmail: users.email,
      userId: sellerApplications.userId,
    })
    .from(sellerApplications)
    .leftJoin(users, eq(sellerApplications.userId, users.id))
    .orderBy(desc(sellerApplications.createdAt));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">卖家入驻审核</h1>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>申请人</TableHead>
              <TableHead>邮箱</TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>联系方式</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apps.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  暂无申请
                </TableCell>
              </TableRow>
            ) : (
              apps.map((app) => {
                const status = statusLabels[app.status] || {
                  label: app.status,
                  variant: "secondary" as const,
                };
                return (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.userName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {app.userEmail}
                    </TableCell>
                    <TableCell>{app.shopName}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {app.description || "-"}
                    </TableCell>
                    <TableCell>{app.contactInfo || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(app.createdAt).toLocaleDateString("zh-CN")}
                    </TableCell>
                    <TableCell>
                      {app.status === "pending" && (
                        <SellerAppActions appId={app.id} userId={app.userId} />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
