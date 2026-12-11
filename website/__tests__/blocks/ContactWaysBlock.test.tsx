import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ContactWaysBlock from "@/components/blocks/ContactWaysBlock";
import type { ContactWaysBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ContactWaysBlockProps>("contact", "contact-ways");

describe("ContactWaysBlock", () => {
  it("shows its content", () => {
    render(<ContactWaysBlock block={block} />);
    expect(screen.getAllByRole("link")).toHaveLength(block.ways.length + 1); // the ways, plus directions on the map
    expect(screen.getByRole("link", { name: "Get directions" }).getAttribute("href")).toContain(`destination=${block.mapLat},${block.mapLng}`);
  });
});
