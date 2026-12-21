import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateV3DAssetManifest } from "./v3-3d-assets.js";

const here=dirname(fileURLToPath(import.meta.url));
const manifestPath=resolve(here,"../assets/3d/manifest.json");
const manifest=JSON.parse(readFileSync(manifestPath,"utf8"));
const result=validateV3DAssetManifest(manifest,{fileExists:path=>existsSync(resolve(dirname(manifestPath),path))});
console.log(JSON.stringify(result,null,2));
if(!result.ok||(process.argv.includes("--strict")&&result.counts.productionReady!==35))process.exitCode=1;
