import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ContactFormBlock from "@/components/blocks/ContactFormBlock";
import type { ContactFormBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ContactFormBlockProps>("contact", "contact-form");

describe("ContactFormBlock", () => {
  it("shows its content", () => {
    render(<ContactFormBlock block={block} />);
    expect(screen.getByText(block.legend)).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(block.services.length);
  });
});
