import { existsSync } from "node:fs";
import Footer from "@/components/Footer";
import Stage from "@/components/Stage";
import { getPage } from "@/lib/content";
import FullBlockRendererPages from "@/utils/FullBlockRendererPages";
import type { StrapiMedia } from "@/typings/strapi";

// Drop the real reel at public/video/hero.mp4 and it replaces the still, until the CMS provides one.
const reel: StrapiMedia = { id: 0, documentId: "hero-reel", url: "/video/hero.mp4", alternativeText: null, width: 0, height: 0, mime: "video/mp4", name: "hero.mp4" };

export default async function Home() {
  const page = await getPage("home");
    const blocks = page.blocks.map((b) => (b.__component === "blocks.hero" && !b.video && existsSync("public/video/hero.mp4") ? { ...b, video: reel } : b));
  return (
    <>
      <FullBlockRendererPages blocks={blocks} page="home" />
      <Footer />
      <Stage />
    </>
  );
}
