import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SellerApplicationForm } from "./application-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store } from "lucide-react";

export default async function SellerApplyPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="container mx-auto py-8 px-4 max-w-lg">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
            <Store className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">申请成为卖家</CardTitle>
          <CardDescription>
            提交申请后，管理员审核通过即可开始出售商品
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SellerApplicationForm />
        </CardContent>
      </Card>
    </div>
  );
}
