"use client";

import { createContext, useContext } from "react";
import local, { type Site } from "@/lib/site";

const Words = createContext<Site>(local);
export const useSite = () => useContext(Words);

export default function SiteProvider({ site, children }: { site: Site; children: React.ReactNode }) {
  return <Words.Provider value={site}>{children}</Words.Provider>;
}
