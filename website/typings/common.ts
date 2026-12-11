export interface DynamicZoneProps {
  __component: string;
  id: number | string;
  [key: string]: unknown;
}

export interface LinkItem { href: string; label: string }

/** One headline line: plain strings, or `{ t }` for an accented run. */
export type TitleLines = (string | { t: string; soft?: boolean })[][];
