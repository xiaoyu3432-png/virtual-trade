import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrCreateWallet } from "@/lib/db/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet } from "lucide-react";
import { DepositButton } from "./deposit-button";
import { WithdrawButton } from "./withdraw-button";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const wallet = await getOrCreateWallet(session.user.id);
  const role = (session.user as any).role;

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">个人中心</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            我的钱包
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">
                ¥{Number(wallet.balance).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">可用余额</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-orange-500">
                ¥{Number(wallet.frozenBalance).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">冻结金额</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-green-500">
                ¥{Number(wallet.totalEarned).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">累计收入</p>
            </div>
          </div>

          {/* Buyers can deposit, sellers can withdraw */}
          {role === "buyer" && <DepositButton />}
          {role === "seller" && <WithdrawButton balance={Number(wallet.balance)} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>账户信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">用户名</span>
            <span>{session.user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">邮箱</span>
            <span>{session.user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">角色</span>
            <span className="capitalize">{role}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
