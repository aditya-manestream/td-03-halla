import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";
const out = "dist";
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "/vendor", { recursive: true });
mkdirSync(out + "/fonts", { recursive: true });
for (const p of ["index.html", "css", "js", "images"]) if (existsSync(p)) cpSync(p, out + "/" + p, { recursive: true });
const nm = "node_modules/";
const copy = {
  "vendor/gsap.min.js": "gsap/dist/gsap.min.js",
  "vendor/ScrollTrigger.min.js": "gsap/dist/ScrollTrigger.min.js",
  "vendor/lenis.min.js": "lenis/dist/lenis.min.js",
  "vendor/matter.min.js": "matter-js/build/matter.min.js",
  "fonts/dm-serif-display.woff2": "@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2",
  "fonts/dm-serif-display-italic.woff2": "@fontsource/dm-serif-display/files/dm-serif-display-latin-400-italic.woff2",
  "fonts/space-grotesk-wght.woff2": "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
};
for (const [to, from] of Object.entries(copy)) cpSync(nm + from, out + "/" + to);
console.log("built", Object.keys(copy).length, "npm files into dist/");
