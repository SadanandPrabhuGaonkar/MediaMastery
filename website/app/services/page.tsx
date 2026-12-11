import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Stage from "@/components/Stage";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("services")).seo);

export default async function Services() {
  const page = await getPage("services");
  return (
    <>
      <FullBlockRendererPages blocks={page.blocks} page="services" />
      <Footer />
      <Stage />
    </>
  );
}
