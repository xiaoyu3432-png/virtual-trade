import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProductById, getCategories } from "@/lib/db/queries";
import { EditProductForm } from "./edit-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();
  if (product.sellerId !== session.user.id) notFound();

  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">编辑商品</h1>
      <EditProductForm product={product} categories={categories} />
    </div>
  );
}
