import "@testing-library/jest-dom/vitest";

// jsdom has no layout, so these browser pieces are stood in for
class Observer { observe() {} unobserve() {} disconnect() {} }
globalThis.IntersectionObserver = Observer as never;
globalThis.ResizeObserver = Observer as never;
window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as never;
window.scrollTo = (() => {}) as never;
