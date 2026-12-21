import { readFileSync } from "node:fs";
import { getV3D1SchemaQuery, validateV3D1SchemaRows } from "./v3-d1-schema.js";

if (process.argv.includes("--query")) {
  process.stdout.write(getV3D1SchemaQuery());
} else {
  const input = readFileSync(0, "utf8");
  const data = JSON.parse(input);
  const rows = data[0]?.results || data.results || [];
  const result = validateV3D1SchemaRows(rows);
  if (!result.ok) {
    if (result.missingTables.length) console.error("Missing Version 3 D1 tables:", result.missingTables.join(", "));
    if (!result.hasGuildSnapshot) console.error("Missing guild_id column on v3_pvp_territory_contributions.");
    process.exitCode = 1;
  } else {
    console.log("Verified", rows.filter(row => row.kind === "table").length, "Version 3 D1 tables and the guild attribution column.");
  }
}
