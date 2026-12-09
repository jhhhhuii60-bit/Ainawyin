// Sinh icon PWA và ảnh PNG từ ảnh đại diện của nawyin (public/images/nawyin-avatar.svg).
// Chạy: node scripts/generate-icons.mjs
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const svg = await readFile(path.join(publicDir, "images", "nawyin-avatar.svg"));

await mkdir(path.join(publicDir, "icons"), { recursive: true });

const render = (size) => sharp(svg, { density: 144 }).resize(size, size).png().toBuffer();

async function writeTransparent(file, size) {
  await sharp(await render(size)).toFile(path.join(publicDir, file));
  console.log(`✓ ${file} (${size}x${size})`);
}

// Nền đen đặc: dùng cho icon "maskable" (Android) và apple-touch-icon (iOS không hỗ trợ nền trong suốt)
async function writeOnBlack(file, size, innerSize) {
  await sharp({ create: { width: size, height: size, channels: 4, background: "#000000" } })
    .composite([{ input: await render(innerSize), gravity: "center" }])
    .png()
    .toFile(path.join(publicDir, file));
  console.log(`✓ ${file} (${size}x${size}, nền đen)`);
}

await writeTransparent("icons/icon-192.png", 192);
await writeTransparent("icons/icon-512.png", 512);
await writeTransparent("images/nawyin-avatar.png", 512);
await writeOnBlack("icons/icon-maskable-512.png", 512, 432);
await writeOnBlack("icons/apple-touch-icon.png", 180, 168);
