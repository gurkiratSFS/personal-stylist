import { redirect } from "next/navigation";

export default async function WardrobeItemPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  redirect(`/wardrobe?edit=${itemId}`);
}
