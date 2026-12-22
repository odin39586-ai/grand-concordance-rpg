import { cpSync, existsSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_FILES = [
  "index.html",
  "styles.css",
  "auth.js",
  "game.js",
  "version2-content.js",
  "version2.js",
  "world2d-gamepad.js",
  "world2d.js",
  "world3d.js",
  "staff-room.js",
];

export function buildWorkerAssets(root = ROOT) {
  const publicDir = join(root, "worker", "public");
  const assetDir = join(root, "assets");

  for (const file of PUBLIC_FILES) {
    if (!existsSync(join(root, file))) {
      throw new Error(`Required public game file is missing: ${file}`);
    }
  }
  if (!existsSync(assetDir)) {
    throw new Error("Required public game assets directory is missing: assets/");
  }

  rmSync(publicDir, { recursive: true, force: true });
  mkdirSync(publicDir, { recursive: true });

  for (const file of PUBLIC_FILES) {
    cpSync(join(root, file), join(publicDir, file), { recursive: true });
  }
  cpSync(assetDir, join(publicDir, "assets"), { recursive: true });

  const countFiles = (directory) => readdirSync(directory, { withFileTypes: true })
    .reduce((total, entry) => total + (entry.isDirectory()
      ? countFiles(join(directory, entry.name))
      : 1), 0);

  const fileCount = countFiles(publicDir);
  return { publicDir, fileCount, files: [...PUBLIC_FILES, "assets/"] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = buildWorkerAssets();
  console.log(`Built ${result.fileCount} allowlisted public Worker assets in ${result.publicDir}`);
}
