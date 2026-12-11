// Site-wide words: navigation, footer and the labels inside the interactive pieces.
// Components read them with useSite(); this file is the shape and the fallback.
import site from "@/content/site.json";
export type Site = typeof site;
export default site;
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
