import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCategories } from "@/lib/db/queries";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">发布商品</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
