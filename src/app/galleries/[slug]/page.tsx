import { GalleryDetailPage } from "@/_pages/gallery-detail";
import { getGalleryDetail } from "@/_pages/gallery-detail/index.server";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const data = await getGalleryDetail({ params });
  return <GalleryDetailPage data={data} />;
}
