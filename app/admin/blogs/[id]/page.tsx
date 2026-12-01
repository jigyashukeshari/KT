import { notFound } from "next/navigation";
import { getBlogByIdAction } from "@/app/actions/blog-actions";
import BlogForm from "@/components/admin/blogs/BlogForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBlogPage({ params }: PageProps) {
  const { id } = await params;
  const blog = await getBlogByIdAction(id);

  if (!blog) {
    notFound();
  }

  return <BlogForm initialData={blog} />;
}
