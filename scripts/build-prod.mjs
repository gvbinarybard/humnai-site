import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

function fail(message) {
  console.error(`build:prod: ${message}`);
  process.exit(1);
}

function requireAsset(publicPath) {
  const file = join(root, publicPath.slice(1));
  try {
    if (statSync(file).size < 1000) fail(`${publicPath} looks empty`);
  } catch {
    fail(`missing ${publicPath}`);
  }
  return { file, publicPath };
}

const video = requireAsset("/assets/video/demo-walkthrough.mp4");
const poster = requireAsset("/assets/img/demo-walkthrough-poster.jpg");
if (statSync(video.file).size < 100_000) fail("walkthrough mp4 looks empty");

const htmlFiles = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const file = join(dir, name);
    if (statSync(file).isDirectory()) walk(file);
    else if (name.endsWith(".html")) htmlFiles.push(file);
  }
}
walk(root);

const home = readFileSync(join(root, "index.html"), "utf8");
const videoTag = home.match(/<video\b[^>]*>/i);
if (!videoTag) fail("homepage is missing a video element");
const tag = videoTag[0];
for (const attr of ["controls", "playsinline", 'preload="metadata"', `poster="${poster.publicPath}"`]) {
  if (!tag.includes(attr)) fail(`video tag is missing ${attr}`);
}
if (!home.includes(`src="${video.publicPath}"`)) fail("homepage video does not use the walkthrough mp4");
if (!home.includes('id="document-ai"')) fail("homepage is missing the Document AI section");
if (!home.includes("mailto:hello@humnai.ai")) fail("homepage is missing the hello@humnai.ai contact");

const forbidden = ["humnai-doc-ai-demo.netlify.app", "becrafty.ai", "Crafty", "crafty"];
for (const file of htmlFiles) {
  const text = readFileSync(file, "utf8");
  for (const word of forbidden) {
    if (text.includes(word)) fail(`${file} mentions ${word}`);
  }
}

const mb = (statSync(video.file).size / 1e6).toFixed(1);
console.log(`build:prod: GitHub Pages site includes ${video.publicPath} (${mb} MB) and ${poster.publicPath}`);
