import test from "node:test";
import assert from "node:assert/strict";
import { V3_BRANCH_COMMAND_POSTS, V3_SETTLEMENT_DECORATIONS, V3_SETTLEMENT_MODULES, V3_SETTLEMENT_SERVICES } from "../worker/src/v3-settlement-api.js";

test("all eight Light and Dark branches receive a distinct command-post blueprint",()=>{
  const entries=Object.entries(V3_BRANCH_COMMAND_POSTS);
  assert.equal(entries.length,8);
  assert.equal(new Set(entries.map(([,post])=>post.id)).size,8);
  assert.equal(entries.filter(([,post])=>post.campaign==="light").length,4);
  assert.equal(entries.filter(([,post])=>post.campaign==="dark").length,4);
  assert.equal(new Set(entries.map(([,post])=>post.theme)).size,8);
  assert.equal(new Set(entries.map(([,post])=>post.emblem)).size,8);
  for(const [branch,post] of entries){
    assert.ok(post.name.length>5,branch);
    assert.ok(post.doctrine.length>20,branch);
  }
});

test("settlement modules cover core construction and have bounded upgrade costs",()=>{
  assert.deepEqual(V3_SETTLEMENT_MODULES.map(item=>item.id).sort(),["barracks","granary","infirmary","watchtower","workshop"]);
  for(const module of V3_SETTLEMENT_MODULES){
    assert.ok(module.rank>=10&&module.rank<=20);
    assert.ok(module.wood>0&&module.stone>0);
    assert.ok(module.essence>=0);
    assert.ok(module.description.length>20);
  }
});

test("decoration catalogue and settlement services are complete and module-gated",()=>{
  assert.equal(V3_SETTLEMENT_DECORATIONS.length,6);
  assert.equal(new Set(V3_SETTLEMENT_DECORATIONS.map(item=>item.id)).size,6);
  assert.equal(V3_SETTLEMENT_SERVICES.length,4);
  const moduleIds=new Set(V3_SETTLEMENT_MODULES.map(item=>item.id));
  for(const decoration of V3_SETTLEMENT_DECORATIONS)assert.ok(decoration.wood+decoration.stone+decoration.essence>0);
  for(const service of V3_SETTLEMENT_SERVICES){
    assert.ok(moduleIds.has(service.module));
    assert.ok(service.rank>=10&&service.rank<=20);
    assert.ok(service.wood+service.stone+service.essence>0);
  }
});
