import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("transforming-goa")).seo);

export default async function Project() {
  const page = await getPage("transforming-goa");
  return (
    <>
      <FullBlockRendererPages blocks={page.blocks} page="transforming-goa" />
      <Footer />
    </>
  );
}
