import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("work")).seo);

export default async function Work() {
  const page = await getPage("work");
  return (
    <>
      <FullBlockRendererPages blocks={page.blocks} page="work" />
      <Footer />
    </>
  );
}
