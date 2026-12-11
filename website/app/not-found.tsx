import { getPage } from "@/lib/content";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";


export default async function NotFound() {
  const page = await getPage("not-found");
  return <FullBlockRendererPages blocks={page.blocks} page="not-found" />;
}
