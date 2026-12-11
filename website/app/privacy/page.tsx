import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("privacy")).seo);

export default async function Privacy() {
  const page = await getPage("privacy");
  return (
    <>
      <FullBlockRendererPages blocks={page.blocks} page="privacy" />
      <Footer />
    </>
  );
}
