import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const root=process.cwd();
const manifest=JSON.parse(await readFile(path.join(root,'assets/3d/manifest.json'),'utf8'));
const out=path.resolve(process.argv[2]||'/tmp/gc-rpg-v3-3d-prototypes');
await mkdir(out,{recursive:true});
const palettes=['#5b86a8','#b56a42','#719a78','#8d78aa','#a78a56','#568c99','#9c6479','#6678a8'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const hash=s=>[...s].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
const q=(axis,a)=>{const s=Math.sin(a/2);return [axis[0]*s,axis[1]*s,axis[2]*s,Math.cos(a/2)];};
const makeRig=family=>{
 const b=[['root',-1,[0,0,0]],['pelvis',0,[0,0,.9]],['spine',1,[0,0,.32]],['head',2,[0,0,.48]],['armL',2,[-.38,0,.16]],['handL',4,[-.3,0,0]],['armR',2,[.38,0,.16]],['handR',6,[.3,0,0]],['legL',1,[-.16,0,-.42]],['footL',8,[0,0,-.38]],['legR',1,[.16,0,-.42]],['footR',10,[0,0,-.38]],['tail',1,[0,-.3,0]],['wingL',2,[-.24,0,.2]],['wingR',2,[.24,0,.2]]];
 if(family==='serpentine')b.push(['coil',1,[0,-.3,-.1]],['coilTip',15,[0,-.3,-.1]]);
 if(family==='aquatic')b.push(['finL',2,[-.25,0,.05]],['finR',2,[.25,0,.05]]);
 return b;
};
function create(lineage){
 const family=lineage.rigFamily,bones=makeRig(family),global=[];
 bones.forEach((b,i)=>global[i]=b[1]<0?b[2]:global[b[1]].map((v,k)=>v+b[2][k]));
 const groups=[0,1].map(()=>({p:[],n:[],uv:[],j:[],w:[],idx:[]}));
 const ell=(c,s,joint,mat=0)=>{
  const g=groups[mat],base=g.p.length/3,seg=10,rings=7;
  for(let r=0;r<=rings;r++)for(let k=0;k<=seg;k++){
   const ph=Math.PI*r/rings,th=2*Math.PI*k/seg,nx=Math.sin(ph)*Math.cos(th),ny=Math.sin(ph)*Math.sin(th),nz=Math.cos(ph);
   g.p.push(c[0]+nx*s[0],c[1]+ny*s[1],c[2]+nz*s[2]);
   const l=Math.hypot(nx/s[0],ny/s[1],nz/s[2])||1;g.n.push(nx/s[0]/l,ny/s[1]/l,nz/s[2]/l);
   g.uv.push(k/seg,1-r/rings);g.j.push(joint,0,0,0);g.w.push(1,0,0,0);
  }
  for(let r=0;r<rings;r++)for(let k=0;k<seg;k++){const a=base+r*(seg+1)+k,b=a+seg+1;g.idx.push(a,b,a+1,b,b+1,a+1);}
 };
 if(family==='humanoid'||family==='spirit'){
  ell([0,0,.94],[.28,.19,.35],1);ell([0,0,1.31],[.34,.2,.3],2);ell([0,.02,1.75],[.17,.16,.2],3,1);
  for(const side of [-1,1]){const arm=side<0?4:6,leg=side<0?8:10;ell([side*.48,0,1.23],[.12,.13,.25],arm);ell([side*.7,0,.98],[.09,.1,.23],arm+1);ell([side*.17,0,.48],[.14,.16,.33],leg);ell([side*.17,.02,.15],[.11,.13,.28],leg+1);}
  ell([0,.21,1.27],[.22,.04,.22],2,1);
 } else if(family==='dragon'||family==='winged'){
  ell([0,-.1,.88],[.43,.66,.31],1);ell([0,.46,1.05],[.2,.34,.21],2);ell([0,.8,1.14],[.22,.24,.18],3,1);
  for(const side of [-1,1]){const leg=side<0?8:10,wing=side<0?13:14;ell([side*.3,.18,.48],[.13,.16,.3],leg);ell([side*.3,.24,.2],[.1,.13,.21],leg+1);ell([side*.62,-.18,1.12],[.5,.1,.16],wing,1);ell([side*.98,-.35,1.35],[.28,.08,.08],wing,1);}
  ell([0,-.82,.82],[.14,.48,.13],12);ell([0,-1.16,.8],[.1,.25,.1],12,1);
 } else if(family==='quadruped'){
  ell([0,-.08,.87],[.4,.7,.33],1);ell([0,.52,1.04],[.25,.33,.24],2);ell([0,.8,1.08],[.21,.22,.17],3,1);
  for(const side of [-1,1])for(const front of [-1,1]){const leg=side<0?8:10;ell([side*.25,front*.38,.48],[.13,.16,.34],leg);ell([side*.25,front*.42,.16],[.1,.13,.22],leg+1);}
  ell([0,-.82,.87],[.1,.4,.1],12);
  if(['moon-stag','crystal-elk','unicorn'].includes(lineage.id))for(const side of [-1,1])ell([side*.12,.87,1.38],[.035,.08,.32],3,1);
 } else if(family==='serpentine'){
  for(let i=0;i<7;i++)ell([0,-.65+i*.22,.5+i*.07],[.25-i*.01,.23,.23],i?15:1);
  ell([0,.9,1.02],[.24,.28,.21],3,1);ell([0,1.12,.94],[.17,.17,.12],3);ell([0,-.9,.4],[.18,.27,.16],16);
 } else if(family==='aquatic'){
  ell([0,-.08,.9],[.4,.76,.31],1);ell([0,.7,.98],[.26,.3,.22],3,1);ell([0,-.95,.9],[.23,.28,.2],12,1);
  ell([-.48,.1,.9],[.28,.12,.17],15,1);ell([.48,.1,.9],[.28,.12,.17],16,1);
 } else if(family==='golem'){
  ell([0,0,.72],[.4,.32,.42],1);ell([0,0,1.28],[.36,.3,.34],2);ell([0,0,1.78],[.24,.23,.25],3,1);
  ell([-.52,0,1.22],[.18,.2,.38],4);ell([.52,0,1.22],[.18,.2,.38],6);ell([-.18,0,.2],[.18,.22,.3],8);ell([.18,0,.2],[.18,.22,.3],10);
 }
 const bonesChildren=Array.from({length:bones.length},()=>[]);
 bones.forEach((b,i)=>{if(b[1]>=0)bonesChildren[b[1]].push(i+1);});
 const meshNode=bones.length+1,nodes=[{name:lineage.name+' Root',children:[1,meshNode]}];
 bones.forEach((b,i)=>nodes.push({name:b[0],translation:b[2],...(bonesChildren[i].length?{children:bonesChildren[i]}:{})}));
 nodes.push({name:lineage.name+' Skinned Mesh',mesh:0,skin:0});
 const bin=[],views=[],accessors=[];let offset=0;
 const put=(typed,componentType,type,count,target)=>{
  while(offset%4){bin.push(Buffer.from([0]));offset++;}
  const data=Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength),view={buffer:0,byteOffset:offset,byteLength:data.length};if(target)view.target=target;
  const vi=views.push(view)-1;bin.push(data);offset+=data.length;return accessors.push({bufferView:vi,componentType,count,type})-1;
 };
 const primitives=[];
 for(let mi=0;mi<2;mi++){const g=groups[mi];if(!g.idx.length)continue;
  const pos=put(new Float32Array(g.p),5126,'VEC3',g.p.length/3,34962);
  const bounds=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]];
  for(let i=0;i<g.p.length;i+=3)for(let k=0;k<3;k++){bounds[0][k]=Math.min(bounds[0][k],g.p[i+k]);bounds[1][k]=Math.max(bounds[1][k],g.p[i+k]);}
  accessors[pos].min=bounds[0];accessors[pos].max=bounds[1];
  const nor=put(new Float32Array(g.n),5126,'VEC3',g.n.length/3,34962),uv=put(new Float32Array(g.uv),5126,'VEC2',g.uv.length/2,34962);
  const joints=put(new Uint16Array(g.j),5123,'VEC4',g.j.length/4,34962),weights=put(new Float32Array(g.w),5126,'VEC4',g.w.length/4,34962),max=g.p.length/3-1,Arr=max>65535?Uint32Array:Uint16Array;
  const indices=put(new Arr(g.idx),max>65535?5125:5123,'SCALAR',g.idx.length,34963);
  primitives.push({attributes:{POSITION:pos,NORMAL:nor,TEXCOORD_0:uv,JOINTS_0:joints,WEIGHTS_0:weights},indices,material:mi,mode:4});
 }
 const ibm=[];global.forEach(([x,y,z])=>ibm.push(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1));
 const ibmAccessor=put(new Float32Array(ibm),5126,'MAT4',bones.length);
 const time=put(new Float32Array([0,.5,1]),5126,'SCALAR',3);accessors[time].min=[0];accessors[time].max=[1];
 const definitions=[['Idle',[[3,[0,0,1],.04],[12,[0,1,0],.05]]],['Move',[[8,[1,0,0],.35],[10,[1,0,0],-.35],[4,[1,0,0],-.25],[6,[1,0,0],.25]]],['Attack',[[2,[1,0,0],.22],[6,[1,0,0],-.8]]],['Dodge',[[2,[1,0,0],.4],[8,[1,0,0],.25]]],['Hit',[[2,[1,0,0],-.25],[3,[1,0,0],.18]]],['Cast',[[4,[1,0,0],-.6],[6,[1,0,0],.6],[3,[0,1,0],.14]]],['Gather',[[2,[1,0,0],.25],[6,[1,0,0],-.7]]]];
 const animations=definitions.map(([name,tracks])=>{const samplers=[],channels=[];for(const [bone,axis,angle] of tracks){const output=put(new Float32Array([0,0,0,1,...q(axis,angle),0,0,0,1]),5126,'VEC4',3);const s=samplers.push({input:time,output,interpolation:'LINEAR'})-1;channels.push({sampler:s,target:{node:bone+1,path:'rotation'}});}return {name,samplers,channels};});
 const h=hash(lineage.id),body=rgb(palettes[h%palettes.length]),accent=rgb(palettes[(h+3)%palettes.length]);
 const gltf={asset:{version:'2.0',generator:'Grand Concordance procedural prototype generator'},scene:0,scenes:[{nodes:[0]}],nodes,meshes:[{name:lineage.name+' prototype',primitives}],skins:[{name:lineage.name+' skeleton',inverseBindMatrices:ibmAccessor,skeleton:1,joints:bones.map((_,i)=>i+1)}],materials:[{name:'Body PBR prototype',pbrMetallicRoughness:{baseColorFactor:[...body,1],metallicFactor:.12,roughnessFactor:.76}},{name:'Accent PBR prototype',pbrMetallicRoughness:{baseColorFactor:[...accent,1],metallicFactor:.28,roughnessFactor:.48}}],animations,buffers:[{byteLength:offset}],bufferViews:views,accessors};
 const json=Buffer.from(JSON.stringify(gltf)),jp=(4-json.length%4)%4,b=Buffer.concat(bin),bp=(4-b.length%4)%4,jc=Buffer.concat([json,Buffer.alloc(jp,32)]),bc=Buffer.concat([b,Buffer.alloc(bp)]);
 const header=Buffer.alloc(12);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+jc.length+8+bc.length,8);
 const jh=Buffer.alloc(8);jh.writeUInt32LE(jc.length,0);jh.writeUInt32LE(0x4e4f534a,4);const bh=Buffer.alloc(8);bh.writeUInt32LE(bc.length,0);bh.writeUInt32LE(0x004e4942,4);
 return Buffer.concat([header,jh,jc,bh,bc]);
}
const assets=[];
for(const lineage of manifest.lineages){const glb=create(lineage),file=lineage.id+'.glb';await writeFile(path.join(out,file),glb);assets.push({id:lineage.id,name:lineage.name,file,bytes:glb.length,sha256:createHash('sha256').update(glb).digest('hex'),status:'prototype-only'});}
const report={schemaVersion:1,project:manifest.project,count:assets.length,productionReady:0,warning:'Low-poly procedural geometry and basic rig/animation prototypes only. Not final authored art, texture maps, equipment, anatomy review, animation polish or production-ready assets.',assets};
await writeFile(path.join(out,'prototype-manifest.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({outDir:out,count:assets.length,productionReady:0,bytes:assets.reduce((n,a)=>n+a.bytes,0)}));
