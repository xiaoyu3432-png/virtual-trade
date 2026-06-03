"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Wallet, Search } from "lucide-react";
import { toast } from "sonner";

export default function AddBalancePage() {
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [foundUser, setFoundUser] = useState<any>(null);

  async function handleSearch() {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/admin/users?email=${userEmail}`);
      const data = await res.json();
      if (res.ok && data.user) {
        setFoundUser(data.user);
      } else {
        toast.error("未找到用户");
        setFoundUser(null);
      }
    } catch {
      toast.error("搜索失败");
    }
  }

  async function handleAddBalance() {
    if (!foundUser || !amount) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/add-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: foundUser.id,
          amount: parseFloat(amount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "操作失败");
      } else {
        toast.success(data.message);
        setAmount("");
        handleSearch(); // Refresh user data
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Wallet className="h-6 w-6" />
        手动添加余额
      </h1>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>为用户充值</CardTitle>
          <CardDescription>搜索用户邮箱后手动添加余额</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="email">用户邮箱</Label>
              <Input
                id="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleSearch} variant="secondary">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {foundUser && (
            <Card className="p-4 bg-muted/50">
              <p className="font-medium">{foundUser.name}</p>
              <p className="text-sm text-muted-foreground">{foundUser.email}</p>
              <p className="text-sm mt-1">
                当前余额: <span className="font-bold text-primary">¥{parseFloat(foundUser.balance || "0").toFixed(2)}</span>
              </p>
            </Card>
          )}

          {foundUser && (
            <>
              <div>
                <Label htmlFor="amount">充值金额 (¥)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="100"
                  min="0.01"
                  step="0.01"
                />
              </div>
              <div className="flex gap-2">
                {[10, 50, 100, 500].map((v) => (
                  <Button
                    key={v}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(v.toString())}
                  >
                    ¥{v}
                  </Button>
                ))}
              </div>
              <Button
                className="w-full"
                onClick={handleAddBalance}
                disabled={loading || !amount}
              >
                {loading ? "处理中..." : `充值 ¥${amount || "0"}`}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
