import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const path of ["../worker/wrangler.toml","../worker/wrangler.dev.toml"]) {
  test(path+" enables redacted logs, sampled traces and Issues",()=>{
    const config=readFileSync(new URL(path,import.meta.url),"utf8");
    assert.match(config,/compatibility_date\s*=\s*"2026-12-21"/);
    assert.match(config,/\[observability\]\s*\nenabled\s*=\s*true/);
    assert.match(config,/redact_query_string\s*=\s*true/);
    assert.match(config,/\[observability\.logs\][\s\S]*?enabled\s*=\s*true/);
    assert.match(config,/invocation_logs\s*=\s*true/);
    assert.match(config,/head_sampling_rate\s*=\s*0\.25/);
    assert.match(config,/\[observability\.traces\][\s\S]*?enabled\s*=\s*true/);
    assert.match(config,/head_sampling_rate\s*=\s*0\.05/);
    assert.match(config,/\[observability\.issues\][\s\S]*?enabled\s*=\s*true/);
  });
}
