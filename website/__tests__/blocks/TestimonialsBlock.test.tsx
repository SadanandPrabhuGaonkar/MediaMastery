import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TestimonialsBlock from "@/components/blocks/TestimonialsBlock";
import type { TestimonialsBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

const block = blockFrom<TestimonialsBlockProps>("home", "testimonials");

describe("TestimonialsBlock", () => {
  it("shows its content", () => {
    render(<TestimonialsBlock block={block} />);
    for (const q of block.quotes) expect(screen.getByText(q.brand)).toBeInTheDocument();
  });
});
