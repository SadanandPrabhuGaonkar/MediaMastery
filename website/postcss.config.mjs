import { fileURLToPath } from "node:url";

// a full path, because the build runs this from its own folder
const desktopHover = fileURLToPath(new URL("./postcss-desktop-hover.cjs", import.meta.url));

export default { plugins: { "@tailwindcss/postcss": {}, [desktopHover]: {} } };
