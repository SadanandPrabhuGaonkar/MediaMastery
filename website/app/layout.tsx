import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import Intro from "@/components/Intro";
import ActiveGlow from "@/components/ActiveGlow";
import Nav from "@/components/Nav";
import Shell from "@/components/Shell";
import WhatsApp from "@/components/WhatsApp";
import SiteProvider from "@/components/SiteProvider";
import { getSite } from "@/lib/content";
import "lenis/dist/lenis.css";
import "./globals.css";

const agency = localFont({ src: "../public/fonts/agency.otf", variable: "--agency", display: "block" });
const inter = Inter({ subsets: ["latin"], variable: "--inter" });

export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  return {
    title: { default: defaultSeo.title, template: defaultSeo.template },
    description: defaultSeo.description,
    // review link: keep it out of search results. Remove this line when the site launches.
    robots: { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: "#050708" };

// Runs before first paint: a poster greets the first page of a visit, whichever page a shared link opens; never again in that tab.
// If the poster never gets drawn, the page uncovers itself.
const boot = `try{var d=document.documentElement;d.classList.add("js");if(!sessionStorage.getItem("mm-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("intro-on");sessionStorage.setItem("mm-intro","1");setTimeout(function(){if(!window.__mmIntro){d.classList.remove("intro-on");d.classList.add("ready")}},6000)}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <html lang="en" className={`${agency.variable} ${inter.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>
        <a className="skip" href="#main">{site.skipLink}</a>
        <SiteProvider site={site}>
          <Intro />
          <Shell>
            <Nav />
            <ActiveGlow />
            <main id="main">{children}</main>
            <WhatsApp />
          </Shell>
        </SiteProvider>
      </body>
    </html>
  );
}
