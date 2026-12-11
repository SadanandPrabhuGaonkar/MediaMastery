import { localPage } from "@/lib/content";
import type { DynamicZoneProps } from "@/typings/common";

const find = (blocks: DynamicZoneProps[], type: string): DynamicZoneProps | undefined => {
  for (const b of blocks) {
    if (b.__component === type) return b;
    const inner = Array.isArray(b.blocks) ? find(b.blocks as DynamicZoneProps[], type) : undefined;
    if (inner) return inner;
  }
};

/** The block exactly as the page receives it, from content/. */
export function blockFrom<T>(page: Parameters<typeof localPage>[0], type: string): T {
  const found = find(localPage(page).blocks, `blocks.${type}`);
  if (!found) throw new Error(`${type} is not on ${page}`);
  return found as unknown as T;
}
