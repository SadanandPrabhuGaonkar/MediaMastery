// Hover effects are for computers only: every :hover rule applies from 1025px up.
const MIN = "(min-width: 1025px)";
const hovers = (selector) => selector.replace(/:not\([^()]*\)/g, "").includes(":hover");

module.exports = () => ({
  postcssPlugin: "desktop-hover",
  OnceExit(root, { AtRule }) {
    const found = [];
    root.walkRules((rule) => { if (rule.selectors.some(hovers)) found.push(rule); });
    for (const rule of found) {
      const hover = rule.selectors.filter(hovers);
      const rest = rule.selectors.filter((s) => !hovers(s));
      const only = new AtRule({ name: "media", params: MIN, source: rule.source });
      only.append(rule.clone({ selectors: hover }));
      rule.after(only);
      if (rest.length) rule.selectors = rest; else rule.remove();
    }
  },
});
module.exports.postcss = true;
