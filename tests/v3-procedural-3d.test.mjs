import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(readFileSync(path.join(root,'assets/3d/manifest.json'),'utf8'));
function parseGlb(file){
 const b=readFileSync(file);assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 const len=b.readUInt32LE(12);assert.equal(b.readUInt32LE(16),0x4e4f534a);const g=JSON.parse(b.subarray(20,20+len).toString('utf8').trim());const off=20+len;
 assert.equal(b.readUInt32LE(off+4),0x004e4942);assert.ok(b.readUInt32LE(off)>=g.buffers[0].byteLength);return g;
}
test('procedural fallback builds 35 valid GLB rig/animation prototypes without claiming production readiness',()=>{
 const out=mkdtempSync(path.join(os.tmpdir(),'gc-v3-prototypes-'));
 try{
  execFileSync(process.execPath,['scripts/generate-v3-procedural-3d.mjs',out],{cwd:root,stdio:'pipe'});
  const report=JSON.parse(readFileSync(path.join(out,'prototype-manifest.json'),'utf8'));
  assert.equal(report.count,35);assert.equal(report.productionReady,0);assert.match(report.warning,/Not final/);
  assert.equal(readdirSync(out).filter(x=>x.endsWith('.glb')).length,35);
  for(const lineage of manifest.lineages){
   const file=path.join(out,lineage.id+'.glb');assert.ok(statSync(file).size>1000);
   const g=parseGlb(file);assert.equal(g.asset.version,'2.0');assert.equal(g.skins.length,1);
   assert.ok(g.skins[0].joints.length>=15);assert.equal(g.accessors[g.skins[0].inverseBindMatrices].count,g.skins[0].joints.length);
   assert.deepEqual(g.animations.map(x=>x.name),['Idle','Move','Attack','Dodge','Hit','Cast','Gather']);
   for(const p of g.meshes[0].primitives){assert.ok(Number.isInteger(p.attributes.JOINTS_0));assert.ok(Number.isInteger(p.attributes.WEIGHTS_0));const bounds=g.accessors[p.attributes.POSITION];assert.equal(bounds.min.length,3);assert.equal(bounds.max.length,3);}
   for(const a of g.animations){for(const s of a.samplers){assert.deepEqual(g.accessors[s.input].min,[0]);assert.deepEqual(g.accessors[s.input].max,[1]);}for(const c of a.channels)assert.ok(c.target.node<g.nodes.length);}
  }
 }finally{rmSync(out,{recursive:true,force:true});}
});
