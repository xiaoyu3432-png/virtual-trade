import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { RolePermissionManager } from "./role-permissions";

const defaultPermissions = {
  buyer: {
    label: "买家",
    permissions: [
      { key: "products.view", label: "浏览商品", enabled: true },
      { key: "orders.create", label: "创建订单", enabled: true },
      { key: "orders.view", label: "查看订单", enabled: true },
      { key: "chat.send", label: "发送消息", enabled: true },
      { key: "chat.view", label: "查看消息", enabled: true },
      { key: "wallet.deposit", label: "充值余额", enabled: true },
      { key: "profile.view", label: "查看个人中心", enabled: true },
      { key: "support.contact", label: "联系客服", enabled: true },
    ],
  },
  seller: {
    label: "卖家",
    permissions: [
      { key: "products.view", label: "浏览商品", enabled: true },
      { key: "products.create", label: "发布商品", enabled: true },
      { key: "products.edit", label: "编辑商品", enabled: true },
      { key: "products.delete", label: "删除商品", enabled: true },
      { key: "orders.view", label: "查看订单", enabled: true },
      { key: "chat.send", label: "发送消息", enabled: true },
      { key: "chat.view", label: "查看消息", enabled: true },
      { key: "wallet.withdraw", label: "提现", enabled: true },
      { key: "profile.view", label: "查看个人中心", enabled: true },
    ],
  },
  support: {
    label: "客服",
    permissions: [
      { key: "disputes.view", label: "查看纠纷", enabled: true },
      { key: "disputes.handle", label: "处理纠纷", enabled: true },
      { key: "chat.send", label: "发送消息", enabled: true },
      { key: "chat.view", label: "查看消息", enabled: true },
    ],
  },
  admin: {
    label: "管理员",
    permissions: [
      { key: "admin.dashboard", label: "数据概览", enabled: true },
      { key: "admin.users", label: "用户管理", enabled: true },
      { key: "admin.add_support", label: "添加客服", enabled: true },
      { key: "admin.add_balance", label: "添加余额", enabled: true },
      { key: "admin.products", label: "商品管理", enabled: true },
      { key: "admin.orders", label: "订单管理", enabled: true },
      { key: "admin.disputes", label: "纠纷处理", enabled: true },
      { key: "admin.seller_apps", label: "卖家审核", enabled: true },
      { key: "admin.roles", label: "角色管理", enabled: true },
    ],
  },
};

export default async function RolesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  if ((session.user as any).role !== "admin") redirect("/");

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Shield className="h-6 w-6" />
        角色权限管理
      </h1>

      <div className="space-y-6">
        {Object.entries(defaultPermissions).map(([role, config]) => (
          <Card key={role}>
            <CardHeader>
              <CardTitle className="text-lg">{config.label} ({role})</CardTitle>
            </CardHeader>
            <CardContent>
              <RolePermissionManager role={role} permissions={config.permissions} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
