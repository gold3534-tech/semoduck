import { getGalleries } from "@/server/db/galleries";
import { GalleryExplorer } from "@/widgets/gallery-explorer";

export async function GalleriesPage() {
  const galleries = await getGalleries();
  return <GalleryExplorer galleries={galleries} />;
}
