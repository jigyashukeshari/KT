import { getHotelForAdminEdit } from "@/app/actions/hotel-actions";
import HotelFormNew from "@/components/admin/hotels/HotelFormNew";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditHotelPage({ params }: PageProps) {
  const resolvedParams = await params;
  const hotel = await getHotelForAdminEdit(resolvedParams.id);

  if (!hotel) {
    notFound();
  }

  return <HotelFormNew initialData={hotel} isEditing />;
}
