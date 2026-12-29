import { redirect } from "next/navigation";

export default async function OldBlogDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  redirect(`/blog/${params.id}`);
}
