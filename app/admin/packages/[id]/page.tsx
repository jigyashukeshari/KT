import { getPackage } from "@/app/actions/package-actions";
import PackageFormNew from "@/components/admin/packages/PackageFormNew";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPackagePage({ params }: PageProps) {
  const { id } = await params;
  const pkg = await getPackage(id);

  if (!pkg) {
    notFound();
  }

  return <PackageFormNew initialData={pkg} isEdit={true} />;
}
