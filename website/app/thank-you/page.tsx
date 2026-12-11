import type { Metadata } from "next";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("thank-you")).seo);

export default async function ThankYou() {
  const page = await getPage("thank-you");
  return <FullBlockRendererPages blocks={page.blocks} page="thank-you" />;
}
