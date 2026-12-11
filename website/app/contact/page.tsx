import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";

export const generateMetadata = async (): Promise<Metadata> => metadataFor((await getPage("contact")).seo);

export default async function Contact() {
  const page = await getPage("contact");
  return (
    <>
      <FullBlockRendererPages blocks={page.blocks} page="contact" />
      <Footer />
    </>
  );
}
