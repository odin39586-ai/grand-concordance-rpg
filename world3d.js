/* Grand Concordance RPG — Version 3 character/equipment 3D asset showcase.
   This is a non-gameplay turntable preview; the main playable world remains the top-down 2D RPG.
   Procedural preview geometry is used until final production character/environment assets are approved. */
(() => {
  const $ = id => document.getElementById(id);
  const progressKey = 'gc3dPrototypeProgress';
  const activeRealm = () => window.GC_V2_WORLDS?.getRealm($('gc3d-realm-select')?.value || 'verdant') || null;
  const updateRealmBrief = () => {
    const realm=activeRealm(),mission=realm?.missions?.[0],brief=$('gc3d-world-brief');
    if(brief&&realm&&mission)brief.textContent=realm.name+' · '+realm.biome+'\n'+realm.tone+'\n\n'+mission.act+' — '+mission.title+'\n'+mission.brief+'\n\nFIELD OBJECTIVES\n'+mission.objectives.map((item,index)=>(index+1)+'. '+item).join('\n');
  };
  let engine = null, scene = null, player = null, camera = null, enemy = null, enemyTell = null, shadows = null, enemyHealth = 100;
  const PREVIEW_ONLY=true;
  let previewVisual=null,previewGear="branch",previewWorld="realm",previewAnimation="idle",photoMode=false,weatherMeshes=[],babylonLoading=null;
  let onboardingPreviewEngine=null,onboardingPreviewScene=null,onboardingPreviewRoot=null,onboardingPreviewCanvas=null,onboardingPreviewResize=null;
  const GC3D_PREVIEW_ROSTER=[
   ["Hybrid","Human"],["Mage","Human"],["Knight","Human"],["Ranger","Human"],["Scholar","Human"],
   ["Elven Ranger","Elf"],["Elven Mage","Elf"],["Elven Healer","Elf"],
   ["Aetherwing Dragon","Creature"],["Ember Dragon","Creature"],["Frost Dragon","Creature"],["Verdant Dragon","Creature"],["Storm Dragon","Creature"],
   ["Celestial Phoenix","Creature"],["Moon Phoenix","Creature"],["Griffin","Creature"],["Hippogriff","Creature"],["Kitsune","Creature"],
   ["Celestial Fox","Creature"],["Shadow Wolf","Creature"],["Dire Wolf","Creature"],["Moon Stag","Creature"],["Crystal Elk","Creature"],
   ["Thunder Roc","Creature"],["Basilisk","Creature"],["Wyvern","Creature"],["Drake","Creature"],["Serpent Wyrm","Creature"],
   ["Leviathan","Creature"],["Siren","Creature"],["Naga","Creature"],["Faerie","Creature"],["Dryad","Creature"],
   ["Golem","Creature"],["Stoneborn Giant","Creature"],["Unicorn","Creature"],["Pegasus","Creature"],["Manticore","Creature"]
  ];

  let playerHealth = 100, chestOpened = false, enemyDefeated = false, npcMet = false;
  let initialized = false, running = false, lastDamage = 0, lastHeal = 0, abilityReadyAt = 0, enemyAttackReadyAt = 0, enemyWindupUntil = 0, jumpVelocity = 0, grounded = true;
  const keys = new Set();
  let statusEl, interactionEl, dialogueEl, completionEl, loadingEl, errorEl, completionShown=false;
  const say = message => { if (statusEl) statusEl.textContent = message; };
  const readProgress = () => {
    try {
      const synced=typeof window.gcV2GetFieldProgress==='function'?window.gcV2GetFieldProgress():null;
      if(synced)return synced;
      return JSON.parse(localStorage.getItem(progressKey)||'{}');
    } catch { return {}; }
  };
  const saveProgress = () => {
    const progress={chestOpened,enemyDefeated,npcMet,playerHealth};
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch {}
    if(typeof window.gcV2SaveFieldProgress==='function')window.gcV2SaveFieldProgress(progress);
    if(npcMet&&chestOpened&&enemyDefeated&&!completionShown){
      completionShown=true;
      const firstClear=typeof window.gcV2CompleteFieldMission==='function'&&window.gcV2CompleteFieldMission();
      if(completionEl){
        $('gc3d-completion-title').textContent=firstClear?'Mission complete':'Replay complete';
        const realm=activeRealm();$('gc3d-completion-summary').textContent='The field patrol confirms '+(realm?.name||'the realm')+' is secure. '+(realm?.missions?.[0]?.reveal||'The first field operation is complete.');
        $('gc3d-completion-rewards').innerHTML=firstClear?'<span>+3 Wood</span><span>+2 Stone</span><span>+1 Essence</span>':'<span>First-clear rewards already claimed</span>';
        $('gc3d-completion-progress').textContent=firstClear?'Mission record, achievement, and resources added to your profile. Online sync follows your account connection.':'Replay progress saved to your profile; first-clear resources are not awarded again.';
        completionEl.hidden=false;
      }
    }
  };
  const showDialogue = (title, message) => {
    $('gc3d-dialogue-title').textContent = title;
    $('gc3d-dialogue-text').textContent = message;
    dialogueEl.hidden = false;
  };
  const hideDialogue = () => { dialogueEl.hidden = true; };
  const updateHud = () => {
    $('gc3d-health-value').textContent = Math.max(0, Math.round(playerHealth)) + ' / 100';
    $('gc3d-health-bar').style.width = Math.max(0, playerHealth) + '%';
    const realm=activeRealm();$('gc3d-objective').textContent = enemyDefeated && chestOpened ? (realm?.name||'Frontier')+' surveyed' : chestOpened ? 'Defeat the realm guardian' : enemyDefeated ? 'Find the supply cache' : 'Explore · Meet the scout · Secure the cache';
  };
  const material = (name, color, roughness=0.9, metallic=0) => {
    const m = new BABYLON.StandardMaterial(name, scene);
    m.diffuseColor = BABYLON.Color3.FromHexString(color);
    m.specularColor = new BABYLON.Color3(0.18,0.18,0.18);
    m.roughness = roughness; m.metallic = metallic;
    return m;
  };
  function createHumanoid(name, position, colors, scale=1) {
    const root = new BABYLON.TransformNode(name+'Root', scene);
    root.position.copyFrom(position); root.scaling.setAll(scale);
    const skin=material(name+'Skin',colors.skin), cloth=material(name+'Cloth',colors.cloth), trim=material(name+'Trim',colors.trim,0.55,0.25);
    const part=(mesh,mat,x,y,z,sx,sy,sz)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh;};
    part(BABYLON.MeshBuilder.CreateBox(name+'Torso',{width:.8,height:1.05,depth:.42},scene),cloth,0,1.42,0,1,1,1);
    part(BABYLON.MeshBuilder.CreateSphere(name+'Head',{diameter:1,segments:16},scene),skin,0,2.25,0,0.38,0.46,0.38);
    part(BABYLON.MeshBuilder.CreateBox(name+'Belt',{width:.84,height:.13,depth:.46},scene),trim,0,.98,0,1,1,1);
    const armL=part(BABYLON.MeshBuilder.CreateCapsule(name+'ArmL',{height:.8,radius:.13},scene),cloth,-.52,1.48,0,1,1,1);
    const armR=part(BABYLON.MeshBuilder.CreateCapsule(name+'ArmR',{height:.8,radius:.13},scene),cloth,.52,1.48,0,1,1,1);
    const legL=part(BABYLON.MeshBuilder.CreateCapsule(name+'LegL',{height:.88,radius:.16},scene),trim,-.22,.48,0,1,1,1);
    const legR=part(BABYLON.MeshBuilder.CreateCapsule(name+'LegR',{height:.88,radius:.16},scene),trim,.22,.48,0,1,1,1);
    root.metadata={arms:[armL,armR],legs:[legL,legR],baseY:position.y,anim:0};
    return root;
  }
  function attachBanner(root,banner,y=1.55,z=-.48){
    const colors={Red:'#b53c42',Blue:'#3475bd',Green:'#39865d',Yellow:'#c39a36',Purple:'#7754a5',Gray:'#aeb9c7',Black:'#303641',White:'#e6dfc9',Pink:'#c36e8d',Teal:'#328f91'};
    const base=colors[banner?.color]||'#3475bd';
    const texture=new BABYLON.DynamicTexture('player-field-banner',{width:128,height:192},scene,false);
    const ctx=texture.getContext();
    ctx.fillStyle=base;ctx.fillRect(0,0,128,192);
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=9;
    if(banner?.pattern==='Split field'){ctx.fillStyle='rgba(10,15,20,.32)';ctx.fillRect(64,0,64,192)}
    else if(banner?.pattern==='Crossed lines'){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(128,192);ctx.moveTo(128,0);ctx.lineTo(0,192);ctx.stroke()}
    else if(banner?.pattern==='Radiant rays'){for(let a=0;a<Math.PI*2;a+=Math.PI/6){ctx.beginPath();ctx.moveTo(64,96);ctx.lineTo(64+Math.cos(a)*150,96+Math.sin(a)*220);ctx.stroke()}}
    else if(banner?.pattern==='Waves'){for(let y0=38;y0<192;y0+=42){ctx.beginPath();for(let x=0;x<=128;x+=4){const y=y0+Math.sin(x/12)*8;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}}
    else {ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(64,82);ctx.lineTo(128,30);ctx.moveTo(0,92);ctx.lineTo(64,144);ctx.lineTo(128,92);ctx.stroke()}
    const marks={Dragon:'♜',Star:'✦',Crown:'♛',Oak:'❧',Phoenix:'✺'};
    ctx.fillStyle='#f5dfaa';ctx.strokeStyle='rgba(20,20,20,.5)';ctx.lineWidth=3;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 58px serif';
    ctx.strokeText(marks[banner?.insignia]||'✦',64,102);ctx.fillText(marks[banner?.insignia]||'✦',64,102);
    texture.update();
    const mat=new BABYLON.StandardMaterial('player-field-banner-material',scene);mat.diffuseTexture=texture;mat.backFaceCulling=false;mat.specularColor=new BABYLON.Color3(.28,.25,.18);
    const flag=BABYLON.MeshBuilder.CreatePlane('player-field-banner',{width:.82,height:1.18,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);
    flag.parent=root;flag.position.set(0,y,z);flag.material=mat;flag.receiveShadows=true;
    return flag;
  }
  function createDragonAvatar(name,position,colors,banner){
    const root=new BABYLON.TransformNode(name+'Root',scene);root.position.copyFrom(position);
    const scales=material(name+'Scales',colors.skin),membrane=material(name+'WingMembrane',colors.cloth,.8,.18),trim=material(name+'HornTrim',colors.trim,.5,.3);
    const part=(mesh,mat,x,y,z,sx=1,sy=1,sz=1)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh};
    part(BABYLON.MeshBuilder.CreateSphere(name+'Body',{diameter:1,segments:18},scene),scales,0,1.12,0,.72,.48,1.18);
    part(BABYLON.MeshBuilder.CreateSphere(name+'Chest',{diameter:1,segments:16},scene),scales,0,1.28,.56,.52,.55,.58);
    const neck=part(BABYLON.MeshBuilder.CreateCylinder(name+'Neck',{height:.92,diameterTop:.34,diameterBottom:.48,tessellation:12},scene),scales,0,1.5,.82,1,1,1);neck.rotation.x=Math.PI/2;
    part(BABYLON.MeshBuilder.CreateSphere(name+'Head',{diameter:1,segments:16},scene),scales,0,1.78,1.12,.42,.35,.48);
    part(BABYLON.MeshBuilder.CreateBox(name+'Muzzle',{width:.44,height:.22,depth:.46},scene),trim,0,1.62,1.47,1,1,1);
    for(const side of [-1,1]){const horn=part(BABYLON.MeshBuilder.CreateCylinder(name+'Horn',{height:.42,diameterTop:0,diameterBottom:.16,tessellation:8},scene),trim,side*.25,2.08,1.05,1,1,1);horn.rotation.z=side*.28}
    const legs=[];
    for(const x of [-.42,.42])for(const z of [-.64,.58])legs.push(part(BABYLON.MeshBuilder.CreateCapsule(name+'Leg',{height:.72,radius:.14},scene),scales,x,.43,z,1,1,1));
    const wings=[];
    for(const side of [-1,1]){const wing=part(BABYLON.MeshBuilder.CreatePlane(name+'Wing',{width:1.55,height:1.22,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),membrane,side*.82,1.55,-.08,1,1,1);wing.rotation.z=side*-.32;wing.rotation.y=side*.12;wings.push(wing)}
    const tail=part(BABYLON.MeshBuilder.CreateCylinder(name+'Tail',{height:1.55,diameterTop:.04,diameterBottom:.28,tessellation:10},scene),scales,0,1.1,-1.18,1,1,1);tail.rotation.x=Math.PI/2;
    root.metadata={legs,arms:[],wings,tail,anim:0,avatarType:'dragon'};
    attachBanner(root,banner,1.35,-.54);
    return root;
  }
  function createWingedAvatar(name,position,colors,banner){
    const root=new BABYLON.TransformNode(name+'Root',scene);root.position.copyFrom(position);
    const feathers=material(name+'Feathers',colors.skin),wingMat=material(name+'WingFeathers',colors.cloth,.7,.2),trim=material(name+'Beak',colors.trim);
    const part=(mesh,mat,x,y,z,sx=1,sy=1,sz=1)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh};
    part(BABYLON.MeshBuilder.CreateSphere(name+'Body',{diameter:1,segments:16},scene),feathers,0,1.12,0,.58,.58,.95);
    part(BABYLON.MeshBuilder.CreateSphere(name+'Head',{diameter:.72,segments:14},scene),feathers,0,1.82,.72,.48,.48,.5);
    const beak=part(BABYLON.MeshBuilder.CreateCylinder(name+'Beak',{height:.48,diameterTop:0,diameterBottom:.24,tessellation:8},scene),trim,0,1.72,1.08,1,1,1);beak.rotation.x=Math.PI/2;
    const wings=[];
    for(const side of [-1,1]){const wing=part(BABYLON.MeshBuilder.CreatePlane(name+'Wing',{width:1.8,height:1.15,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),wingMat,side*.8,1.55,-.12,1,1,1);wing.rotation.z=side*-.28;wings.push(wing)}
    const legs=[];
    for(const x of [-.25,.25])legs.push(part(BABYLON.MeshBuilder.CreateCapsule(name+'Leg',{height:.65,radius:.12},scene),trim,x,.48,.05,1,1,1));
    const tail=part(BABYLON.MeshBuilder.CreatePlane(name+'TailPlume',{width:.75,height:.9,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),wingMat,0,.95,-1.02,1,1,1);
    root.metadata={legs,arms:[],wings,tail,anim:0,avatarType:'winged'};
    attachBanner(root,banner,1.35,-.48);
    return root;
  }
  function createSerpentAvatar(name,position,colors,banner){
    const root=new BABYLON.TransformNode(name+'Root',scene);root.position.copyFrom(position);
    const scales=material(name+'Scales',colors.skin),trim=material(name+'Crest',colors.trim);
    const part=(mesh,mat,x,y,z,sx=1,sy=1,sz=1)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh};
    const segments=[];
    for(let i=0;i<5;i++)segments.push(part(BABYLON.MeshBuilder.CreateSphere(name+'Coil',{diameter:1,segments:14},scene),scales,0,.78,-.22-i*.36,.46-i*.045,.38-i*.03,.55));
    part(BABYLON.MeshBuilder.CreateSphere(name+'Head',{diameter:.82,segments:14},scene),scales,0,1.25,.88,.48,.42,.58);
    part(BABYLON.MeshBuilder.CreateBox(name+'Snout',{width:.42,height:.2,depth:.5},scene),trim,0,1.12,1.28,1,1,1);
    const crest=part(BABYLON.MeshBuilder.CreateCylinder(name+'Crest',{height:.36,diameterTop:0,diameterBottom:.22,tessellation:8},scene),trim,0,1.65,.76,1,1,1);
    const tail=segments[segments.length-1];
    root.metadata={legs:[],arms:[],bodySegments:segments,wings:[],tail,anim:0,avatarType:'serpent'};
    attachBanner(root,banner,1.15,-.62);
    return root;
  }
  function createBeastAvatar(name,position,colors,banner){
    const root=new BABYLON.TransformNode(name+'Root',scene);root.position.copyFrom(position);
    const fur=material(name+'Fur',colors.skin),trim=material(name+'Mane',colors.cloth,.7,.2);
    const part=(mesh,mat,x,y,z,sx=1,sy=1,sz=1)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh};
    part(BABYLON.MeshBuilder.CreateSphere(name+'Body',{diameter:1,segments:16},scene),fur,0,1.02,0,.72,.5,1.05);
    part(BABYLON.MeshBuilder.CreateSphere(name+'Head',{diameter:.72,segments:14},scene),fur,0,1.48,.82,.48,.48,.5);
    part(BABYLON.MeshBuilder.CreateBox(name+'Muzzle',{width:.38,height:.22,depth:.45},scene),trim,0,1.32,1.18,1,1,1);
    for(const side of [-1,1]){const ear=part(BABYLON.MeshBuilder.CreateCylinder(name+'Ear',{height:.34,diameterTop:0,diameterBottom:.18,tessellation:8},scene),fur,side*.28,1.9,.75,1,1,1);ear.rotation.z=side*.3}
    const legs=[];
    for(const x of [-.4,.4])for(const z of [-.62,.58])legs.push(part(BABYLON.MeshBuilder.CreateCapsule(name+'Leg',{height:.7,radius:.14},scene),fur,x,.42,z,1,1,1));
    const tail=part(BABYLON.MeshBuilder.CreateCylinder(name+'Tail',{height:.9,diameterTop:.04,diameterBottom:.18,tessellation:8},scene),fur,0,1.05,-.9,1,1,1);tail.rotation.x=Math.PI/2;
    root.metadata={legs,arms:[],wings:[],tail,anim:0,avatarType:'beast'};
    attachBanner(root,banner,1.35,-.5);
    return root;
  }
  function createAquaticAvatar(name,position,colors,banner){
    const root=createSerpentAvatar(name,position,colors,banner),finMat=material(name+'Fin',colors.cloth,.55,.25);
    for(const side of [-1,1]){
      const fin=BABYLON.MeshBuilder.CreatePlane(name+'PectoralFin',{width:.9,height:.55,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);
      fin.parent=root;fin.position.set(side*.48,.95,-.05);fin.rotation.z=side*-.35;fin.material=finMat;
      const gill=BABYLON.MeshBuilder.CreateCylinder(name+'GillPlate',{height:.42,diameterTop:.12,diameterBottom:.3,tessellation:10},scene);
      gill.parent=root;gill.position.set(side*.34,1.28,.72);gill.rotation.z=side*Math.PI/2;gill.material=finMat;
    }
    root.metadata.avatarType='aquatic';return root;
  }
  function createSpiritAvatar(name,position,colors,banner,variant){
    const root=createHumanoid(name,position,colors,.92),glow=material(name+'SpiritGlow',colors.trim,.25,.4);
    glow.alpha=.7;
    const orb=BABYLON.MeshBuilder.CreateSphere(name+'SpiritCore',{diameter:.42,segments:16},scene);
    orb.parent=root;orb.position.set(0,1.35,-.28);orb.material=glow;
    if(variant.toLowerCase()==='faerie'){
      for(const side of [-1,1]){const wing=BABYLON.MeshBuilder.CreatePlane(name+'IridescentWing',{width:.8,height:1.25,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);wing.parent=root;wing.position.set(side*.48,1.65,-.25);wing.rotation.z=side*-.22;wing.material=glow;}
    }else{
      for(const side of [-1,1]){const branch=BABYLON.MeshBuilder.CreateCylinder(name+'BranchAntler',{height:1.15,diameterTop:.04,diameterBottom:.13,tessellation:7},scene);branch.parent=root;branch.position.set(side*.24,2.55,-.05);branch.rotation.z=side*.5;branch.material=glow;}
    }
    root.metadata.avatarType='spirit';return root;
  }
  function createGolemAvatar(name,position,colors,banner,giant=false){
    const root=new BABYLON.TransformNode(name+'Root',scene);root.position.copyFrom(position);root.scaling.setAll(giant?1.3:1);
    const stone=material(name+'Stone',colors.skin,.95,.08),rune=material(name+'Core',colors.trim,.35,.35);rune.emissiveColor=BABYLON.Color3.FromHexString(colors.trim);
    const part=(mesh,mat,x,y,z)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.material=mat;return mesh;};
    part(BABYLON.MeshBuilder.CreateBox(name+'Torso',{width:1.2,height:1.35,depth:.72},scene),stone,0,1.3,0);
    part(BABYLON.MeshBuilder.CreateBox(name+'Head',{width:.75,height:.7,depth:.65},scene),stone,0,2.35,.05);
    for(const side of [-1,1]){
      part(BABYLON.MeshBuilder.CreateBox(name+'ShoulderPlate',{width:.62,height:.55,depth:.7},scene),stone,side*.88,1.85,0);
      part(BABYLON.MeshBuilder.CreateBox(name+'Arm',{width:.38,height:.95,depth:.42},scene),stone,side*.92,1.12,0);
      part(BABYLON.MeshBuilder.CreateBox(name+'Leg',{width:.45,height:.82,depth:.5},scene),stone,side*.34,.42,0);
    }
    part(BABYLON.MeshBuilder.CreateSphere(name+'RuneCore',{diameter:.36,segments:12},scene),rune,0,1.35,.39);
    root.metadata={legs:[],arms:[],wings:[],anim:0,avatarType:'golem'};
    attachBanner(root,banner,1.65,-.42);return root;
  }
  function addElfSignature(root,variant,colors){
    const earMat=material(variant+'ElvenEar',colors.skin,.82,0),ornament=material(variant+'LivingSilver',colors.trim,.42,.48);
    for(const side of [-1,1]){
      const ear=BABYLON.MeshBuilder.CreateCylinder(variant+'ElvenEar',{height:.62,diameterTop:0,diameterBottom:.2,tessellation:10},scene);
      ear.parent=root;ear.position.set(side*.39,2.22,.015);ear.rotation.z=side*Math.PI/2;ear.material=earMat;
      const cuff=BABYLON.MeshBuilder.CreateTorus(variant+'EarCuff',{diameter:.22,thickness:.035,tessellation:16},scene);
      cuff.parent=root;cuff.position.set(side*.48,2.18,.04);cuff.rotation.y=Math.PI/2;cuff.material=ornament;
    }
    if(variant==='Elven Ranger'){
      for(const side of [-1,1]){const leaf=BABYLON.MeshBuilder.CreatePlane('ElvenRangerLeafMantle',{width:.36,height:.72,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);leaf.parent=root;leaf.position.set(side*.34,1.72,-.22);leaf.rotation.z=side*.28;leaf.material=ornament;}
    }else if(variant==='Elven Mage'){
      const circlet=BABYLON.MeshBuilder.CreateTorus('ElvenMageCirclet',{diameter:.72,thickness:.055,tessellation:32},scene);circlet.parent=root;circlet.position.set(0,2.49,0);circlet.material=ornament;
      const gem=BABYLON.MeshBuilder.CreatePolyhedron('ElvenMageFocus',{type:1,size:.16},scene);gem.parent=root;gem.position.set(0,2.52,.34);gem.material=ornament;
    }else{
      const halo=BABYLON.MeshBuilder.CreateTorus('ElvenHealerHalo',{diameter:.78,thickness:.045,tessellation:32},scene);halo.parent=root;halo.position.set(0,2.52,-.08);halo.material=ornament;
      const sigil=BABYLON.MeshBuilder.CreatePolyhedron('ElvenHealerSigil',{type:1,size:.22},scene);sigil.parent=root;sigil.position.set(0,1.38,-.28);sigil.material=ornament;
    }
  }
  function addHumanSignature(root,variant,colors){
    const trim=material(variant+'SignatureMetal',colors.trim,.5,.4);
    const add=(mesh,x,y,z)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.material=trim;return mesh;};
    const key=variant.toLowerCase();
    if(key==='mage'){
      const focus=add(BABYLON.MeshBuilder.CreateSphere('MageArcaneFocus',{diameter:.3},scene),.68,1.7,.1);
      focus.material.emissiveColor=BABYLON.Color3.FromHexString(colors.trim);
      const staff=add(BABYLON.MeshBuilder.CreateCylinder('MageStaff',{height:2.5,diameter:.07,tessellation:8},scene),.88,1.1,.25);
      staff.rotation.z=-.08;
    }else if(key==='knight'){
      add(BABYLON.MeshBuilder.CreateBox('KnightBreastplate',{width:.88,height:.8,depth:.48},scene),0,1.45,.02);
      add(BABYLON.MeshBuilder.CreateSphere('KnightHelm',{diameter:.8,segments:12},scene),0,2.37,0);
      add(BABYLON.MeshBuilder.CreateBox('KnightShield',{width:.62,height:.9,depth:.12},scene),-.86,1.35,.2);
    }else if(key==='ranger'){
      const bow=add(BABYLON.MeshBuilder.CreateTorus('RangerBow',{diameter:1.25,thickness:.045,tessellation:20},scene),-.88,1.55,.1);
      bow.scaling.set(.55,1,1);bow.rotation.z=Math.PI/2;
      add(BABYLON.MeshBuilder.CreateBox('RangerQuiver',{width:.22,height:.7,depth:.2},scene),.46,1.55,-.3);
    }else if(key==='scholar'){
      add(BABYLON.MeshBuilder.CreateBox('ScholarSatchel',{width:.42,height:.48,depth:.22},scene),-.55,1.05,-.25);
      add(BABYLON.MeshBuilder.CreateBox('ScholarCodex',{width:.36,height:.48,depth:.08},scene),.6,1.2,.1);
    }
  }
  function attachEquipmentPreview(root,family,colors){
    const color=previewGear==='dark'?'#66577f':previewGear==='light'?'#d6c18a':previewGear==='explorer'?'#66866a':colors.trim;
    const plate=material('PreviewArmor_'+previewGear,color,.55,.35),handle=material('PreviewToolHandle','#755339'),metal=material('PreviewToolMetal','#b6a36f',.4,.65);
    const part=(mesh,x,y,z,mat=metal)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.material=mat;return mesh;};
    if(previewGear==='weapon'){
      if(family==='human'||family==='mystic-humanoid'){
        const grip=part(BABYLON.MeshBuilder.CreateCylinder('HumanWeaponGrip',{height:1.05,diameter:.07,tessellation:8},scene),.92,1.05,.2,handle);grip.rotation.z=-.12;
        const blade=part(BABYLON.MeshBuilder.CreateBox('HumanWeaponBlade',{width:.13,height:1.25,depth:.07},scene),.92,2.05,.2,metal);blade.rotation.z=-.12;
      }else if(family==='dragon'){
        for(const side of [-1,1]){const talon=part(BABYLON.MeshBuilder.CreateCylinder('DragonClawWeapon',{height:.75,diameterTop:.02,diameterBottom:.16,tessellation:8},scene),side*.55,.48,.48,plate);talon.rotation.z=side*.35;}
      }else if(family==='winged'){
        for(const side of [-1,1]){const talon=part(BABYLON.MeshBuilder.CreateCylinder('WingedTalonBlade',{height:.65,diameterTop:0,diameterBottom:.12,tessellation:8},scene),side*.38,.42,.35,metal);talon.rotation.z=side*.3;}
      }else if(family==='serpent'||family==='aquatic'){
        const fin=part(BABYLON.MeshBuilder.CreatePlane('SerpentineFinBlade',{width:.9,height:.55,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),.55,1.2,.3,plate);fin.rotation.z=-.35;
      }else if(family==='spirit'){
        for(const side of [-1,1]){const shard=part(BABYLON.MeshBuilder.CreatePolyhedron('SpiritFloatingRuneBlade',{type:1,size:.45},scene),side*.75,1.45,.2,plate);shard.rotation.z=side*.3;}
      }else if(family==='golem'){
        const hammer=part(BABYLON.MeshBuilder.CreateBox('GolemStoneHammer',{width:.75,height:.9,depth:.55},scene),1,1.2,.15,plate);hammer.rotation.z=-.2;
      }else{
        for(const side of [-1,1]){const claw=part(BABYLON.MeshBuilder.CreateCylinder('BeastPawClaw',{height:.55,diameterTop:0,diameterBottom:.12,tessellation:8},scene),side*.38,.45,.48,metal);claw.rotation.z=side*.25;}
      }
      return;
    }
    if(previewGear==='explorer'){
      if(family==='human'||family==='mystic-humanoid'){
        const shaft=part(BABYLON.MeshBuilder.CreateCylinder('GatheringToolWoodenHandle',{height:1.5,diameter:.07,tessellation:8},scene),.95,1,.2,handle);shaft.rotation.z=-.18;
        const head=part(BABYLON.MeshBuilder.CreateBox('GatheringToolMetalHead',{width:.72,height:.2,depth:.16},scene),.95,1.72,.2,metal);
        const point=part(BABYLON.MeshBuilder.CreateCylinder('GatheringToolPickPoint',{height:.5,diameterTop:0,diameterBottom:.17,tessellation:8},scene),1.32,1.72,.2,metal);point.rotation.z=Math.PI/2;
      }else if(family==='dragon'){
        for(const side of [-1,1]){const claw=part(BABYLON.MeshBuilder.CreateTorus('DragonForeclawGatheringHarness',{diameter:.38,thickness:.09},scene),side*.48,.52,.42,plate);claw.rotation.x=Math.PI/2;const cutter=part(BABYLON.MeshBuilder.CreateCylinder('DragonCrystalGatheringCutter',{height:.55,diameterTop:0,diameterBottom:.18,tessellation:8},scene),side*.48,.35,.68,metal);cutter.rotation.x=Math.PI/2;}
      }else if(family==='winged'){
        for(const side of [-1,1]){const guard=part(BABYLON.MeshBuilder.CreateTorus('WingedTalonToolMount',{diameter:.32,thickness:.08},scene),side*.35,.48,.25,plate);guard.rotation.x=Math.PI/2;part(BABYLON.MeshBuilder.CreateCylinder('WingedBeakHarvestHook',{height:.5,diameterTop:0,diameterBottom:.1,tessellation:8},scene),side*.35,.2,.48,metal);}
      }else if(family==='serpent'||family==='aquatic'){
        const harness=part(BABYLON.MeshBuilder.CreateTorus('CoilMountedGatheringHarness',{diameter:1.05,thickness:.1},scene),0,.92,-.12,plate);harness.rotation.x=Math.PI/2;
        const blade=part(BABYLON.MeshBuilder.CreatePlane('FinMountedGatheringBlade',{width:.7,height:.45,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),.55,1.2,.35,metal);blade.rotation.z=-.4;
      }else if(family==='spirit'){
        const focus=part(BABYLON.MeshBuilder.CreatePolyhedron('SpiritFloatingGatheringFocus',{type:1,size:.35},scene),.72,1.4,.2,plate);focus.material.emissiveColor=BABYLON.Color3.FromHexString(color);
        for(const side of [-1,1])part(BABYLON.MeshBuilder.CreateTorus('SpiritRuneOrbit',{diameter:.48,thickness:.035},scene),side*.72,1.4,.2,metal);
      }else if(family==='golem'){
        const chisel=part(BABYLON.MeshBuilder.CreateBox('GolemIntegratedStoneChisel',{width:.32,height:1.05,depth:.34},scene),.92,1.05,.25,plate);
        part(BABYLON.MeshBuilder.CreatePolyhedron('GolemChiselPoint',{type:1,size:.32},scene),.92,.45,.25,metal);
      }else{
        const pawMount=part(BABYLON.MeshBuilder.CreateTorus('BeastPawGatheringMount',{diameter:.36,thickness:.08},scene),.38,.5,.35,plate);pawMount.rotation.x=Math.PI/2;
        part(BABYLON.MeshBuilder.CreateCylinder('BeastClawGatheringHook',{height:.48,diameterTop:0,diameterBottom:.12,tessellation:8},scene),.38,.22,.55,metal);
      }
      return;
    }
    if(family==='dragon'){
      for(let i=0;i<4;i++){const scale=part(BABYLON.MeshBuilder.CreateSphere('DragonAnatomyScalePlate',{diameter:.5},scene),(i-1.5)*.34,1.72,-.35,plate);scale.scaling.set(1,.45,.7);}
      for(const side of [-1,1])part(BABYLON.MeshBuilder.CreateTorus('DragonWingCuff',{diameter:.48,thickness:.09},scene),side*.9,1.4,-.12,plate);
    }else if(family==='winged'){
      const chest=part(BABYLON.MeshBuilder.CreateSphere('WingedChestHarness',{diameter:.8},scene),0,1.2,.3,plate);chest.scaling.set(1,.7,.4);
      for(const side of [-1,1])part(BABYLON.MeshBuilder.CreateCapsule('WingedTalonsGuard',{height:.55,radius:.13},scene),side*.36,.5,.2,plate);
    }else if(family==='serpent'||family==='aquatic'){
      for(let i=0;i<4;i++){const ring=part(BABYLON.MeshBuilder.CreateTorus('CoilArmorRing',{diameter:.8-i*.07,thickness:.1},scene),0,.8,-.35-i*.34,plate);ring.rotation.x=Math.PI/2;}
    }else if(family==='golem'){
      for(const side of [-1,1])part(BABYLON.MeshBuilder.CreateBox('GolemRuneShoulderPlate',{width:.7,height:.6,depth:.75},scene),side*.9,1.9,0,plate);
    }else if(family==='spirit'){
      for(const side of [-1,1]){const vine=part(BABYLON.MeshBuilder.CreateTorus('SpiritVineMantle',{diameter:1.2,thickness:.08},scene),0,1.25,0,plate);vine.rotation.y=side*.4;}
    }else{
      const chest=part(BABYLON.MeshBuilder.CreateSphere('BeastAnatomyChestGuard',{diameter:.8},scene),0,1.08,.35,plate);chest.scaling.set(1,.55,.4);
    }
  }
  function createHybridAquaticAvatar(name,position,colors,banner,variant){
    const root=createAquaticAvatar(name,position,colors,banner),skin=material(name+'UpperBody',colors.skin);
    const torso=BABYLON.MeshBuilder.CreateBox(name+'AquaticTorso',{width:.7,height:.95,depth:.38},scene);torso.parent=root;torso.position.set(0,1.75,.05);torso.material=skin;
    for(const side of [-1,1]){const arm=BABYLON.MeshBuilder.CreateCapsule(name+'AquaticArm',{height:.78,radius:.12},scene);arm.parent=root;arm.position.set(side*.48,1.75,.08);arm.material=skin;}
    root.metadata.avatarType=variant.toLowerCase()==='naga'?'naga':'siren';return root;
  }
  function addLineageSignature(root,variant,colors){
    const key=variant.toLowerCase(),accent=material(variant+'LineageAccent',colors.trim,.4,.35),skin=material(variant+'LineageHide',colors.skin);
    const part=(mesh,x,y,z,mat=accent)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.material=mat;return mesh;};
    if(['aetherwing dragon','ember dragon','frost dragon','verdant dragon','storm dragon','wyvern','drake'].includes(key)){
      for(let i=0;i<5;i++){
        const spike=part(BABYLON.MeshBuilder.CreateCylinder(variant+'DorsalSpine',{height:.35+(i%2)*.12,diameterTop:0,diameterBottom:.16,tessellation:7},scene),0,1.65,-.7+i*.34,accent);spike.rotation.x=Math.PI/2;
      }
      if(key==='frost dragon'||key==='storm dragon')for(const side of [-1,1]){const crystal=part(BABYLON.MeshBuilder.CreatePolyhedron(variant+'CrystalHorn',{type:1,size:.38},scene),side*.42,2.05,1.02,accent);crystal.scaling.set(.65,1.5,.65);}
      if(key==='verdant dragon')for(let i=0;i<3;i++){const leaf=part(BABYLON.MeshBuilder.CreatePlane('VerdantDragonLeafFrill',{width:.55,height:.8,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),(i-1)*.38,1.7,-.5+i*.4,accent);leaf.rotation.z=(i-1)*.25;}
    }else if(key==='kitsune'||key==='celestial fox'){
      for(let i=0;i<5;i++){const tail=part(BABYLON.MeshBuilder.CreateCylinder(variant+'SpiritTail',{height:1.55,diameterTop:.04,diameterBottom:.18,tessellation:9},scene),(i-2)*.22,1.12,-1.15,skin);tail.rotation.x=Math.PI/2;tail.rotation.z=(i-2)*.2;}
    }else if(key==='moon stag'||key==='crystal elk'||key==='unicorn'){
      const count=key==='unicorn'?1:3;
      for(let i=0;i<count;i++){const horn=part(BABYLON.MeshBuilder.CreateCylinder(variant+'AntlerOrHorn',{height:key==='unicorn'?.95:1.15,diameterTop:0,diameterBottom:.12,tessellation:8},scene),(i-(count-1)/2)*.24,2.05,.55,accent);horn.rotation.z=(i-(count-1)/2)*.32;}
    }else if(key==='manticore'){
      const tail=part(BABYLON.MeshBuilder.CreateCylinder('ManticoreScorpionTail',{height:1.45,diameterTop:.04,diameterBottom:.2,tessellation:10},scene),.15,1.25,-1.1,skin);tail.rotation.x=Math.PI/2;tail.rotation.z=.25;
      const barb=part(BABYLON.MeshBuilder.CreateCylinder('ManticoreTailBarb',{height:.55,diameterTop:0,diameterBottom:.16,tessellation:8},scene),.15,1.25,-1.85,accent);barb.rotation.x=Math.PI/2;
    }else if(key==='shadow wolf'||key==='dire wolf'){
      for(let i=0;i<5;i++){const mane=part(BABYLON.MeshBuilder.CreateCylinder('WolfShoulderManeSpine',{height:.55,diameterTop:0,diameterBottom:.16,tessellation:7},scene),(i-2)*.22,1.62,-.15,accent);mane.rotation.z=(i-2)*.18;}
    }else if(key==='celestial phoenix'||key==='moon phoenix'){
      for(let i=0;i<5;i++){const plume=part(BABYLON.MeshBuilder.CreatePlane('PhoenixTailPlume',{width:.35,height:1.2,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),(i-2)*.22,.95,-1.05,accent);plume.rotation.z=(i-2)*.18;}
    }else if(key==='basilisk'){
      for(let i=0;i<4;i++){const crest=part(BABYLON.MeshBuilder.CreateCylinder('BasiliskCrestSpine',{height:.42,diameterTop:0,diameterBottom:.13,tessellation:7},scene),0,1.55,.4-i*.25,accent);crest.rotation.x=Math.PI/2;}
    }else if(key==='leviathan'){
      for(const side of [-1,1]){const fin=part(BABYLON.MeshBuilder.CreatePlane('LeviathanGreatFin',{width:1.4,height:.8,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),side*.65,1.15,-.3,accent);fin.rotation.z=side*.5;}
    }else if(key==='griffin'||key==='hippogriff'){
      const hind=BABYLON.MeshBuilder.CreateSphere(variant+'EquineHindquarters',{diameter:1},scene);hind.parent=root;hind.position.set(0,1.05,-.6);hind.scaling.set(.7,.55,.8);hind.material=skin;
      for(const side of [-1,1]){const talon=part(BABYLON.MeshBuilder.CreateCylinder(variant+'RaptorTalon',{height:.5,diameterTop:0,diameterBottom:.13,tessellation:8},scene),side*.28,.42,.55,accent);talon.rotation.z=side*.18;}
    }
  }
  function createPlayerAvatar(visual,position,colors){
    const variant=(visual.variant||'Hybrid'),key=variant.toLowerCase(),kind=visual.kind||'Human',name=visual.name||'Wayfarer',banner=visual.banner||{};
    const dragon=new Set(['aetherwing dragon','ember dragon','frost dragon','verdant dragon','storm dragon','wyvern','drake']);
    const winged=new Set(['celestial phoenix','moon phoenix','griffin','hippogriff','thunder roc','pegasus']);
    const serpent=new Set(['basilisk','serpent wyrm']);
    const aquatic=new Set(['leviathan']);
    const beast=new Set(['kitsune','celestial fox','shadow wolf','dire wolf','moon stag','crystal elk','unicorn','manticore']);
    const spirit=new Set(['faerie','dryad']);
    const golem=new Set(['golem','stoneborn giant']);
    let family='human',avatar;
    if(kind!=='Human'&&dragon.has(key)){family='dragon';avatar=createDragonAvatar(name,position,colors,banner);}
    else if(kind!=='Human'&&winged.has(key)){family='winged';avatar=createWingedAvatar(name,position,colors,banner);}
    else if(kind!=='Human'&&serpent.has(key)){family='serpent';avatar=createSerpentAvatar(name,position,colors,banner);}
    else if(kind!=='Human'&&aquatic.has(key)){family='aquatic';avatar=createAquaticAvatar(name,position,colors,banner);}
    else if(kind!=='Human'&&(key==='siren'||key==='naga')){family='aquatic';avatar=createHybridAquaticAvatar(name,position,colors,banner,variant);}
    else if(kind!=='Human'&&beast.has(key)){family='beast';avatar=createBeastAvatar(name,position,colors,banner);}
    else if(kind!=='Human'&&spirit.has(key)){family='spirit';avatar=createSpiritAvatar(name,position,colors,banner,variant);}
    else if(kind!=='Human'&&golem.has(key)){family='golem';avatar=createGolemAvatar(name,position,colors,banner,key==='stoneborn giant');}
    else{
      avatar=createHumanoid(name,position,colors,1);
      avatar.metadata.avatarType='humanoid';
      if(kind==='Human')addHumanSignature(avatar,variant,colors);
      else if(kind==='Elf'){family='humanoid';addElfSignature(avatar,variant,colors);}
      else family='mystic-humanoid';
      attachBanner(avatar,banner,1.55,-.42);
    }
    avatar.metadata.characterName=name;avatar.metadata.variant=variant;avatar.metadata.rigFamily=family;avatar.metadata.baseY=avatar.position.y;avatar.metadata.previewClock=0;
    if(kind!=='Human')addLineageSignature(avatar,variant,colors);
    attachEquipmentPreview(avatar,family,colors);
    return avatar;
  }
  function createCurrentPlayer(position){
    const visual=previewVisual||(typeof window.gcV2GetPlayerVisual==='function'?window.gcV2GetPlayerVisual():{name:'Wayfarer',kind:'Human',variant:'Hybrid',banner:{color:'Blue',insignia:'Star',pattern:'Chevron'}});
    const palettes=[['#b8c6d6','#435a73','#d8c58f'],['#b76b4e','#713f35','#e2b26d'],['#a8c4cf','#3d6475','#d4e5ec'],['#809a65','#425c45','#c7a66a'],['#aaa0cf','#5c4d7a','#dfc9e8'],['#b7a08b','#645449','#d5bf91']];
    const hash=Array.from(visual.variant||'Hybrid').reduce((n,ch)=>n+ch.charCodeAt(0),0),palette=palettes[hash%palettes.length];
    const bannerHex={Red:'#b53c42',Blue:'#3475bd',Green:'#39865d',Yellow:'#c39a36',Purple:'#7754a5',Gray:'#aeb9c7',Black:'#303641',White:'#e6dfc9',Pink:'#c36e8d',Teal:'#328f91'};
    const colors=visual.kind==='Human'?{skin:'#bd9676',cloth:bannerHex[visual.banner?.color]||'#354b55',trim:'#b59a62'}:{skin:palette[0],cloth:palette[1],trim:palette[2]};
    window.gc3dPlayerVisual=visual;
    return createPlayerAvatar(visual,position,colors);
  }
  function rebuildPlayerAvatar(){
    if(!scene||!player)return;
    const position=player.position.clone(),rotation=player.rotation.clone(),old=player;
    old.getChildMeshes().forEach(mesh=>shadows?.removeShadowCaster(mesh));
    old.dispose(false,true);
    player=createCurrentPlayer(position);player.rotation.copyFrom(rotation);
    player.getChildMeshes().forEach(mesh=>shadows?.addShadowCaster(mesh));
    if(camera)camera.lockedTarget=player;
    window.gc3dPlayer=player;
  }
  function createTree(x,z,size=1,woodMat,leafMats) {
    const trunk=BABYLON.MeshBuilder.CreateCylinder('tree-trunk',{height:3.5*size,diameter:.55*size,tessellation:9},scene);
    trunk.position.set(x,1.7*size,z); trunk.material=woodMat; trunk.receiveShadows=true;
    const crown=BABYLON.MeshBuilder.CreateSphere('tree-canopy',{diameter:3.5*size,segments:10},scene);
    crown.position.set(x,3.65*size,z); crown.scaling.y=1.15; crown.material=leafMats[Math.floor(Math.random()*leafMats.length)]; crown.receiveShadows=true;
    const crown2=BABYLON.MeshBuilder.CreateSphere('tree-canopy-upper',{diameter:2.3*size,segments:9},scene);
    crown2.position.set(x+.45*size,4.5*size,z-.15*size); crown2.material=leafMats[1];
  }
  function createRock(x,z,s=1,rockMat) {
    const r=BABYLON.MeshBuilder.CreatePolyhedron('mossy-rock',{type:1,size:1},scene);
    r.position.set(x,.25*s,z); r.scaling.set(1.4*s,.65*s,1*s); r.rotation.y=Math.random()*Math.PI;
    r.material=rockMat; r.receiveShadows=true;
  }
  function createWeatherEffects(realm){
    const month=new Date().getUTCMonth(),day=new Date().getUTCDate(),season=day>=16?(month<3?'spring':month<6?'summer':month<9?'autumn':'winter'):'neutral';
    const kind=realm?.id==='frost'||season==='winter'?'snow':realm?.id==='pyra'||season==='summer'?'ember':realm?.id==='tide'?'rain':realm?.id==='sky'?'wind':season==='autumn'?'leaf':season==='spring'?'petal':'aether';
    const colors={snow:'#d9ecf5',ember:'#f18a48',rain:'#8cb8d4',wind:'#c7d4e0',leaf:'#c58b4b',petal:'#e5a9b9',aether:'#a6b7ed'};
    const particleMat=material('realm-weather-'+kind,colors[kind],.35,.1);particleMat.emissiveColor=BABYLON.Color3.FromHexString(colors[kind]);particleMat.alpha=.76;
    weatherMeshes=[];
    for(let i=0;i<44;i++){
      const mesh=kind==='rain'?BABYLON.MeshBuilder.CreateCylinder('weather-drop',{height:.55,diameter:.025,tessellation:5},scene):BABYLON.MeshBuilder.CreateSphere('weather-mote',{diameter:kind==='ember'?.09:.13,segments:6},scene);
      mesh.position.set((Math.random()-.5)*90,2+Math.random()*18,(Math.random()-.5)*90);mesh.material=particleMat;
      mesh.metadata={phase:Math.random()*Math.PI*2,kind};weatherMeshes.push(mesh);
    }
    scene.onBeforeRenderObservable.add(()=>{
      const reduced=document.body.classList.contains('gc-reduced-motion')||document.body.classList.contains('gc-effects-off');
      for(const mesh of weatherMeshes)mesh.isVisible=!reduced;
      if(reduced)return;
      const dt=Math.min(engine?.getDeltaTime?.()/1000||.016,.05);
      for(const mesh of weatherMeshes){
        mesh.metadata.phase+=dt;
        const falling=kind==='snow'||kind==='rain'||kind==='leaf'||kind==='petal'||kind==='ember';
        mesh.position.y+=falling?-dt*(kind==='rain'?12:kind==='ember'?1.5:2.2):Math.sin(mesh.metadata.phase)*dt*.4;
        mesh.position.x+=Math.sin(mesh.metadata.phase)*dt*(kind==='wind'?2:.7);
        if(mesh.position.y<.2){mesh.position.y=18+Math.random()*8;mesh.position.x=(Math.random()-.5)*90;mesh.position.z=(Math.random()-.5)*90;}
      }
    });
  }
  function createCastlePreview(kind){
    const light=kind==='light-castle',stoneColor=light?'#d8d5c8':'#29283a',trimColor=light?'#c9a65c':'#8e68c9',bannerColor=light?'#4f86ad':'#8f345e';
    const stone=material(kind+'CastleStone',stoneColor,.85,.12),trim=material(kind+'CastleTrim',trimColor,.4,.55),banner=material(kind+'CastleBanner',bannerColor,.7,.1),glass=material(kind+'CastleWindows',light?'#8fc9db':'#a66be0',.2,.4);
    glass.emissiveColor=BABYLON.Color3.FromHexString(light?'#427b9a':'#623b8e');
    const ground=BABYLON.MeshBuilder.CreateGround(kind+'Courtyard',{width:38,height:34,subdivisions:2},scene);ground.position.set(0,.04,15);ground.material=material(kind+'CourtyardStone',light?'#a9a99d':'#3b394b');
    const part=(mesh,x,y,z,mat=stone)=>{mesh.position.set(x,y,z);mesh.material=mat;mesh.receiveShadows=true;shadows.addShadowCaster(mesh);return mesh;};
    part(BABYLON.MeshBuilder.CreateBox(kind+'CentralKeep',{width:12,height:10,depth:8},scene),0,5,16);
    part(BABYLON.MeshBuilder.CreateBox(kind+'UpperKeep',{width:8,height:4,depth:6},scene),0,12,16);
    part(BABYLON.MeshBuilder.CreateBox(kind+'FrontWall',{width:32,height:4,depth:1.4},scene),0,2,1.5);
    part(BABYLON.MeshBuilder.CreateBox(kind+'RearWall',{width:32,height:4,depth:1.4},scene),0,2,29);
    for(const side of [-1,1]){
      part(BABYLON.MeshBuilder.CreateBox(kind+'SideWall',{width:1.4,height:4,depth:28},scene),side*16,2,15);
      const tower=part(BABYLON.MeshBuilder.CreateCylinder(kind+'RoundTower',{height:13,diameter:5,tessellation:16},scene),side*12,6.5,15);
      const roof=part(BABYLON.MeshBuilder.CreateCylinder(kind+'TowerSpire',{height:5,diameterTop:0,diameterBottom:5,tessellation:16},scene),side*12,15.5,15,trim);
      part(BABYLON.MeshBuilder.CreateBox(kind+'TowerBanner',{width:1.3,height:3.4,depth:.12},scene),side*12,12,12.25,banner);
      for(let row=0;row<3;row++)part(BABYLON.MeshBuilder.CreateBox(kind+'TowerWindow',{width:.45,height:.75,depth:.12},scene),side*12,5+row*2,12.42,glass);
    }
    for(const side of [-1,1]){
      part(BABYLON.MeshBuilder.CreateBox(kind+'GatePillar',{width:2.2,height:7,depth:2.2},scene),side*3.1,3.5,1.4,trim);
      part(BABYLON.MeshBuilder.CreateBox(kind+'KeepWing',{width:4,height:7,depth:6},scene),side*8,3.5,16,stone);
      part(BABYLON.MeshBuilder.CreateCylinder(kind+'KeepTurret',{height:5,diameter:2.8,tessellation:12},scene),side*8,9.5,16,trim);
    }
    part(BABYLON.MeshBuilder.CreateBox(kind+'GateLintel',{width:8.5,height:1.4,depth:2.2},scene),0,7,1.4,trim);
    for(let i=-3;i<=3;i++)part(BABYLON.MeshBuilder.CreateBox(kind+'PortcullisBar',{width:.12,height:5.2,depth:.12},scene),i*.48,2.7,2.35,trim);
    for(let i=0;i<5;i++)part(BABYLON.MeshBuilder.CreateBox(kind+'KeepWindow',{width:.6,height:1.2,depth:.12},scene),(i-2)*2,6,11.92,glass);
    const crest=part(BABYLON.MeshBuilder.CreatePolyhedron(kind+'Crest',{type:1,size:1.2},scene),0,15,16,trim);crest.rotation.y=Math.PI/4;
    return {kind,light};
  }
  function createRealmLandmarks(realmKey,palette){
    const stone=material('landmark-'+realmKey+'-stone',palette.rock,.88,.12),accent=material('landmark-'+realmKey+'-accent',palette.accent,.38,.38);
    accent.emissiveColor=BABYLON.Color3.FromHexString(palette.accent);
    const place=(mesh,x,y,z,mat=stone)=>{mesh.position.set(x,y,z);mesh.material=mat;mesh.receiveShadows=true;shadows?.addShadowCaster(mesh);return mesh;};
    if(realmKey==='aether'){
      place(BABYLON.MeshBuilder.CreateCylinder('AetherionRunicSpire',{height:13,diameterTop:.25,diameterBottom:2.2,tessellation:8},scene),-15,6.5,18,accent);
      for(let i=0;i<3;i++){const ring=place(BABYLON.MeshBuilder.CreateTorus('AetherionOrbitRing',{diameter:5+i*1.5,thickness:.12,tessellation:48},scene),-15,7+i*1.6,18,accent);ring.rotation.x=.35+i*.3;ring.rotation.z=.2+i*.18;}
    }else if(realmKey==='verdant'){
      place(BABYLON.MeshBuilder.CreateCylinder('VerdantWorldheartTrunk',{height:17,diameterTop:2.2,diameterBottom:4,tessellation:16},scene),-18,8.5,20);
      for(let i=0;i<5;i++)place(BABYLON.MeshBuilder.CreateSphere('VerdantWorldheartCanopy',{diameter:1,segments:12},scene),-18+(i%2)*4,15+(i%3)*1.2,20+(i-2)*2,accent);
      for(let i=0;i<3;i++){const root=BABYLON.MeshBuilder.CreateCylinder('VerdantRootArch',{height:5,diameterTop:.25,diameterBottom:.8,tessellation:8},scene);place(root,-14+i*3,2.5,23);root.rotation.z=.6;}
    }else if(realmKey==='pyra'){
      for(let i=0;i<5;i++){const spire=place(BABYLON.MeshBuilder.CreateCylinder('PyraxisBasaltObelisk',{height:7+(i%3)*2,diameterTop:.12,diameterBottom:1.5,tessellation:6},scene),-22+i*3,4+i%2,22,stone);spire.rotation.z=(i-2)*.08;}
      for(let i=0;i<3;i++){const lava=place(BABYLON.MeshBuilder.CreateBox('PyraxisLavaRunnel',{width:1.1,height:.08,depth:15},scene),-12+i*3,.08,18,accent);lava.rotation.y=.35;}
    }else if(realmKey==='tide'){
      for(const side of [-1,1]){const arch=place(BABYLON.MeshBuilder.CreateTorus('TidemarchCoralArch',{diameter:8,thickness:.55,tessellation:32},scene),side*17,5,21,accent);arch.rotation.x=Math.PI/2;place(BABYLON.MeshBuilder.CreateCylinder('TidemarchSeaPillar',{height:9,diameterTop:.4,diameterBottom:1.5,tessellation:12},scene),side*17,4.5,21,stone);}
      for(let i=0;i<4;i++)place(BABYLON.MeshBuilder.CreateSphere('TidemarchPearl',{diameter:.75,segments:12},scene),-4+i*2,1.1,25,accent);
    }else if(realmKey==='sky'){
      for(let i=0;i<4;i++){const island=place(BABYLON.MeshBuilder.CreateSphere('SkyrendFloatingIsle',{diameter:1,segments:12},scene),-22+i*12,10+(i%2)*5,22+(i%2)*7,stone);island.scaling.set(5,1.4,4);const spire=place(BABYLON.MeshBuilder.CreateCylinder('SkyrendCloudspire',{height:7,diameterTop:0,diameterBottom:2,tessellation:8},scene),-22+i*12,15+(i%2)*5,22+(i%2)*7,accent);spire.rotation.z=Math.PI;}
      const halo=place(BABYLON.MeshBuilder.CreateTorus('SkyrendAerialGate',{diameter:10,thickness:.18,tessellation:48},scene),0,9,29,accent);halo.rotation.x=Math.PI/2;
    }else if(realmKey==='umbra'){
      for(const side of [-1,1])place(BABYLON.MeshBuilder.CreateBox('UmbralEclipseMonolith',{width:2,height:12,depth:1.4},scene),side*6,6,23,stone);
      const sun=place(BABYLON.MeshBuilder.CreateDisc('UmbralBlackSun',{radius:2.2,tessellation:48},scene),0,9,24,material('UmbralBlackSunMaterial','#080b16',.3,.5));sun.rotation.x=Math.PI/2;
      const ring=place(BABYLON.MeshBuilder.CreateTorus('UmbralSilverEclipseRing',{diameter:5.4,thickness:.16,tessellation:64},scene),0,9,24,accent);ring.rotation.x=Math.PI/2;
      for(let i=0;i<4;i++)place(BABYLON.MeshBuilder.CreateCylinder('UmbralShard',{height:5+i%2*2,diameterTop:0,diameterBottom:.7,tessellation:5},scene),-14+i*9,2.5,30,accent);
    }else if(realmKey==='frost'){
      for(let i=0;i<7;i++){const crystal=place(BABYLON.MeshBuilder.CreateCylinder('FrostboundCrystalPillar',{height:6+(i%3)*2,diameterTop:0,diameterBottom:1.1,tessellation:6},scene),-21+i*7,3+i%2,24,accent);crystal.rotation.z=(i%2?-.12:.12);}
      for(let i=0;i<3;i++)place(BABYLON.MeshBuilder.CreatePolyhedron('FrostboundIceShard',{type:1,size:1.2},scene),-10+i*5,1.2,29,stone);
    }
  }
  function buildScene() {
    const realm=activeRealm(),palette=realm?.palette||{sky:'#9ab9a0',fog:'#9ab9a0',ground:'#536c4c',foliage:'#486b46',canopy:'#304f3c',rock:'#657066',water:'#496e70',path:'#8b795c',accent:'#83b77b'};
    scene=new BABYLON.Scene(engine);
    const skyColor=BABYLON.Color3.FromHexString(palette.sky),fogColor=BABYLON.Color3.FromHexString(palette.fog);
    scene.clearColor=new BABYLON.Color4(skyColor.r,skyColor.g,skyColor.b,1);
    scene.fogMode=BABYLON.Scene.FOGMODE_EXP2; scene.fogDensity=.008;
    createWeatherEffects(realm);
    scene.fogColor=fogColor;
    const hemi=new BABYLON.HemisphericLight('softSky',new BABYLON.Vector3(0,1,0),scene); hemi.intensity=.78;
    const sun=new BABYLON.DirectionalLight('lateAfternoonSun',new BABYLON.Vector3(-.45,-1,.35),scene);
    sun.position=new BABYLON.Vector3(-25,40,-20); sun.intensity=1.25;
    shadows=new BABYLON.ShadowGenerator(1024,sun); shadows.useBlurExponentialShadowMap=true; shadows.blurKernel=18;
    const groundMat=material('realmFloor',palette.ground);
    const ground=BABYLON.MeshBuilder.CreateGround('forest-floor',{width:180,height:180,subdivisions:48},scene);
    ground.position.y=0; ground.material=groundMat; ground.receiveShadows=true;
    const grass=material('realm-ground-cover',palette.foliage);
    for(let i=0;i<30;i++){const patch=BABYLON.MeshBuilder.CreateDisc('moss-patch',{radius:1+Math.random()*4,tessellation:16},scene);patch.rotation.x=Math.PI/2;patch.position.set((Math.random()-.5)*130,.012,(Math.random()-.5)*130);patch.material=grass;}
    const hillMat=material('distant-ridges',palette.canopy);
    for(let i=0;i<12;i++){const hill=BABYLON.MeshBuilder.CreateSphere('woodland-rise',{diameter:1,segments:10},scene);hill.scaling.set(9+Math.random()*9,2+Math.random()*4,7+Math.random()*7);hill.position.set((Math.random()-.5)*125,1,(Math.random()-.5)*125);hill.material=hillMat;}
    const woodMat=material('realm-structure','#554b42');
    const leafMats=[material('realm-foliage-deep',palette.canopy),material('realm-foliage-mid',palette.foliage),material('realm-foliage-light',palette.accent)];
    const rockMat=material('realm-stone',palette.rock);
    for(let i=0;i<95;i++){
      const x=(Math.random()-.5)*135,z=(Math.random()-.5)*135;
      if(Math.abs(x)<12&&Math.abs(z)<18)continue;
      createTree(x,z,.7+Math.random()*.8,woodMat,leafMats);
    }
    for(let i=0;i<32;i++){const x=(Math.random()-.5)*95,z=(Math.random()-.5)*95;if(Math.abs(x)>10||Math.abs(z)>15)createRock(x,z,.5+Math.random()*1.2,rockMat);}
    const pathMat=material('realm-trail',palette.path);
    const path=BABYLON.MeshBuilder.CreateGround('winding-path',{width:7,height:78,subdivisions:1},scene);
    path.position.set(0,.025,0);path.rotation.y=.12;path.material=pathMat;
    const waterMat=material('realm-water',palette.water,.25,.1);
    const pool=BABYLON.MeshBuilder.CreateCylinder('shallow-pool',{height:.08,diameter:15,tessellation:48},scene);
    pool.position.set(25,.05,22);pool.material=waterMat;
    // Small ruined arch gives the clearing a visible landmark.
    const ruinMat=material('realm-landmark-stone',palette.rock);
    for(const x of [-5,5]){const pillar=BABYLON.MeshBuilder.CreateBox('ruin-pillar',{width:1.1,height:5,depth:1.1},scene);pillar.position.set(x,2.5,28);pillar.material=ruinMat;pillar.receiveShadows=true;}
    const lintel=BABYLON.MeshBuilder.CreateBox('ruin-lintel',{width:11,height:1.2,depth:1.3},scene);lintel.position.set(0,5,28);lintel.material=ruinMat;
    player=createCurrentPlayer(new BABYLON.Vector3(0,0,0));
    player.position.z=-3;window.gc3dPlayer=player;
    shadows.addShadowCaster(player.getChildMeshes()[0]||player);
    player.getChildMeshes().forEach(m=>{m.receiveShadows=true;shadows.addShadowCaster(m);});
    const npcMaterials={skin:'#d2ae8a',cloth:palette.canopy,trim:palette.accent};
    const npc=createHumanoid('ScoutElowen',new BABYLON.Vector3(4,0,7),npcMaterials,.95);
    npc.rotation.y=-.5; npc.metadata.kind='npc'; window.gc3dNPC=npc;
    if(PREVIEW_ONLY)npc.setEnabled(false);
    npc.getChildMeshes().forEach(m=>shadows.addShadowCaster(m));
    // Enemy sentinel is a temporary creature stand-in for combat and targeting tests.
    const wolfMat=material('realm-guardian-hide',palette.canopy),glowMat=material('realm-guardian-eyes',palette.accent,.35);
    enemy=new BABYLON.TransformNode('frontierSentinel',scene); enemy.position.set(-7,0,17); enemyHealth=100;
    const torso=BABYLON.MeshBuilder.CreateSphere('sentinel-body',{diameter:1.8,segments:12},scene);torso.parent=enemy;torso.position.y=1;torso.scaling.set(1.35,.75,.75);torso.material=wolfMat;
    const head=BABYLON.MeshBuilder.CreateSphere('sentinel-head',{diameter:1,segments:12},scene);head.parent=enemy;head.position.set(0,1.35,.85);head.material=wolfMat;
    for(const x of [-.22,.22]){const eye=BABYLON.MeshBuilder.CreateSphere('sentinel-eye',{diameter:.12},scene);eye.parent=enemy;eye.position.set(x,1.42,1.27);eye.material=glowMat;}
    for(const x of [-.5,.5]){const leg=BABYLON.MeshBuilder.CreateCylinder('sentinel-leg',{height:.9,diameterTop:.2,diameterBottom:.3},scene);leg.parent=enemy;leg.position.set(x,.42,.15);leg.material=wolfMat;}
    enemy.getChildMeshes().forEach(m=>shadows.addShadowCaster(m));window.gc3dEnemy=enemy;
    if(PREVIEW_ONLY)enemy.setEnabled(false);
    const tellMat=new BABYLON.StandardMaterial('sentinel-attack-warning-material',scene);
    tellMat.emissiveColor=new BABYLON.Color3(.95,.16,.08);
    tellMat.alpha=.72;
    enemyTell=BABYLON.MeshBuilder.CreateTorus('sentinel-attack-warning',{diameter:4.2,thickness:.1,tessellation:48},scene);
    enemyTell.position.set(enemy.position.x,.08,enemy.position.z);
    enemyTell.material=tellMat;
    enemyTell.setEnabled(false);
    const chestMat=material('supply-cache-wood','#65452d'),goldMat=material('cache-brass','#c2a15d',.35,.6);
    const chest=new BABYLON.TransformNode('supplyCache',scene);chest.position.set(8,0,20);window.gc3dChest=chest;
    if(PREVIEW_ONLY)chest.setEnabled(false);
    const box=BABYLON.MeshBuilder.CreateBox('cache-body',{width:1.8,height:1.1,depth:1.2},scene);box.parent=chest;box.position.y=.55;box.material=chestMat;
    const lid=BABYLON.MeshBuilder.CreateBox('cache-lid',{width:1.9,height:.35,depth:1.3},scene);lid.parent=chest;lid.position.y=1.25;lid.material=goldMat;chest.metadata={lid};
    if(previewWorld!=='realm')createCastlePreview(previewWorld);
    const cameraTarget=previewWorld==='realm'?new BABYLON.Vector3(0,2,0):new BABYLON.Vector3(0,6,14);
    camera=new BABYLON.ArcRotateCamera('assetTurntableCamera',-Math.PI/2,1.12,previewWorld==='realm'?10:30,cameraTarget,scene);
    camera.lowerRadiusLimit=previewWorld==='realm'?6:18;camera.upperRadiusLimit=previewWorld==='realm'?15:48;camera.lowerBetaLimit=.65;camera.upperBetaLimit=1.42;
    camera.panningSensibility=0;camera.wheelPrecision=55;camera.inertia=.82;camera.attachControl($('gc3d-canvas'),true);
    camera.inputs.attached.pointers.buttons=[0,1,2];camera.angularSensibilityX=2400;camera.angularSensibilityY=2400;
    camera.keysUp=[];camera.keysDown=[];camera.keysLeft=[];camera.keysRight=[];
    camera.setTarget(cameraTarget);scene.activeCamera=camera;
    scene.onBeforeRenderObservable.add(()=>{
      if(!player)return;
      const dt=Math.min(engine.getDeltaTime()/1000,.05);
      const forward=new BABYLON.Vector3(-Math.cos(camera.alpha),0,-Math.sin(camera.alpha));
      const right=new BABYLON.Vector3(forward.z,0,-forward.x);
      let move=BABYLON.Vector3.Zero();
      if(keys.has('KeyW'))move.addInPlace(forward);
      if(keys.has('KeyS'))move.subtractInPlace(forward);
      if(keys.has('KeyD'))move.addInPlace(right);
      if(keys.has('KeyA'))move.subtractInPlace(right);
      const moving=move.lengthSquared()>.001;
      if(moving){
        move.normalize();const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?8.2:4.5;
        player.position.addInPlace(move.scale(speed*dt));
        const targetYaw=Math.atan2(move.x,move.z);
        let diff=((targetYaw-player.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
        player.rotation.y+=diff*Math.min(1,dt*10);
        player.metadata.anim+=dt*(speed>6?13:8);
        const md=player.metadata,phase=md.anim;
        if(md.legs?.length)md.legs.forEach((m,i)=>{m.rotation.x=Math.sin(phase+(i%2?Math.PI:0))*.48});
        if(md.arms?.length>=2){md.arms[0].rotation.x=-Math.sin(phase)*.35;md.arms[1].rotation.x=Math.sin(phase)*.35}
        if(md.wings?.length>=2){md.wings[0].rotation.z=-.28-Math.sin(phase)*.24;md.wings[1].rotation.z=.28+Math.sin(phase)*.24}
        if(md.tail)md.tail.rotation.y=Math.sin(phase*.55)*.12;
        if(md.bodySegments?.length)md.bodySegments.forEach((m,i)=>{m.rotation.y=Math.sin(phase*.65-i*.55)*.12});
      } else {
        const md=player.metadata;md.anim+=dt*1.3;
        md.legs?.forEach(m=>m.rotation.x*=.8);
        md.arms?.forEach(m=>m.rotation.x*=.8);
        if(md.wings?.length>=2){md.wings[0].rotation.z=-.28-Math.sin(md.anim)*.08;md.wings[1].rotation.z=.28+Math.sin(md.anim)*.08}
        if(md.tail)md.tail.rotation.y=Math.sin(md.anim*.4)*.08;
        if(md.bodySegments?.length)md.bodySegments.forEach((m,i)=>{m.rotation.y=Math.sin(md.anim*.4-i*.55)*.06});
      }
      if(!grounded){jumpVelocity-=18*dt;player.position.y+=jumpVelocity*dt;if(player.position.y<=0){player.position.y=0;grounded=true;jumpVelocity=0;}}
      camera.target.copyFrom(new BABYLON.Vector3(player.position.x,player.position.y+2,player.position.z));
      if(enemy&&!enemyDefeated){
        const now=performance.now();
        const delta=player.position.subtract(enemy.position);delta.y=0;
        const distance=delta.length();
        if(distance>2.6&&distance<22&&enemyWindupUntil===0){
          delta.normalize();
          enemy.position.addInPlace(delta.scale(dt*1.7));
          enemy.rotation.y=Math.atan2(delta.x,delta.z);
        }
        if(enemyTell){
          enemyTell.position.x=enemy.position.x;
          enemyTell.position.z=enemy.position.z;
        }
        if(distance<=3.5&&now>=enemyAttackReadyAt&&enemyWindupUntil===0){
          enemyWindupUntil=now+720;
          enemyAttackReadyAt=now+2850;
          if(enemyTell)enemyTell.setEnabled(true);
          say('The sentinel is winding up a heavy strike — evade now!');
        }
        if(enemyWindupUntil>0&&now>=enemyWindupUntil){
          enemyWindupUntil=0;
          if(enemyTell)enemyTell.setEnabled(false);
          const impactDistance=player.position.subtract(enemy.position).length();
          if(impactDistance<=3.9){
            const effects=typeof window.gcV2GetSpecialtyEffects==='function'?window.gcV2GetSpecialtyEffects():{};
            const incoming=Math.max(1,Math.round(12*(1-(effects.damageReduction||0))));
            playerHealth=Math.max(0,playerHealth-incoming);
            lastDamage=now;
            say('The sentinel lands its strike. Health lost: '+incoming+'.');
            if(playerHealth<=0){
              playerHealth=100;
              player.position.set(0,0,0);
              say('The sentinel drove you back. You have recovered at the woodland entrance.');
            }
            updateHud();
          }else{
            say('You evaded the sentinel’s heavy strike.');
          }
        }
      }
      const specialtyEffects=typeof window.gcV2GetSpecialtyEffects==='function'?window.gcV2GetSpecialtyEffects():{};
      if(specialtyEffects.healthRegen&&playerHealth<100&&performance.now()-lastHeal>5000){playerHealth=Math.min(100,playerHealth+specialtyEffects.healthRegen);lastHeal=performance.now();updateHud();}
      if(player.position.length()>75){player.position.x=Math.max(-75,Math.min(75,player.position.x));player.position.z=Math.max(-75,Math.min(75,player.position.z));}
      updateInteraction();
    });
    return scene;
  }
  function nearestInteractable(){
    if(!player)return null;
    const options=[],effects=typeof window.gcV2GetSpecialtyEffects==='function'?window.gcV2GetSpecialtyEffects():{},interactionRange=effects.interactionRange||3.8;
    if(!npcMet)options.push({kind:'npc',label:'Speak with Scout Elowen',position:new BABYLON.Vector3(4,0,7),distance:player.position.subtract(new BABYLON.Vector3(4,0,7)).length()});
    if(!chestOpened)options.push({kind:'chest',label:'Open the supply cache',position:new BABYLON.Vector3(8,0,20),distance:player.position.subtract(new BABYLON.Vector3(8,0,20)).length()});
    if(enemy&&!enemyDefeated)options.push({kind:'enemy',label:'Engage the frontier sentinel',position:enemy.position,distance:player.position.subtract(enemy.position).length()});
    return options.filter(x=>x.distance<interactionRange).sort((a,b)=>a.distance-b.distance)[0]||null;
  }
  function updateInteraction(){
    if(!interactionEl)return;const item=nearestInteractable();
    interactionEl.hidden=!item;if(item)interactionEl.textContent='E  ·  '+item.label;
  }
  function interact(){
    const item=nearestInteractable();
    if(!item){say('Move closer to the scout, supply cache, or sentinel to interact.');return;}
    if(item.kind==='npc'){
      npcMet=true;saveProgress();showDialogue('Scout Elowen','You made it to the Verdant Frontier. The old road is quiet, but a sentinel has been prowling near the ruined arch. There is a supply cache beyond the clearing. Secure it, then deal with the guardian.');say('You met Scout Elowen.');updateHud();
    } else if(item.kind==='chest'){
      chestOpened=true;saveProgress();if(window.gc3dChest?.metadata?.lid)window.gc3dChest.metadata.lid.rotation.x=-.7;
      showDialogue('Supply cache secured','Inside you find a small bundle of field supplies and a weathered map fragment. The cache has been recorded in this prototype save.');say('Supply cache opened.');updateHud();
    } else if(item.kind==='enemy'){
      castAbility();
    }
  }
  function castAbility(){
    const now=performance.now();
    if(now<abilityReadyAt){say('Your arcane burst is still recharging.');return;}
    abilityReadyAt=now+1800;
    if(enemy&&!enemyDefeated&&player.position.subtract(enemy.position).length()<16){
      const effects=typeof window.gcV2GetSpecialtyEffects==='function'?window.gcV2GetSpecialtyEffects():{},damage=Math.round(35*(1+(effects.abilityDamage||0)));
      enemyHealth=Math.max(0,enemyHealth-damage);
      const flash=BABYLON.MeshBuilder.CreateSphere('arcane-impact',{diameter:1.4,segments:8},scene);
      flash.position.copyFrom(enemy.position.add(new BABYLON.Vector3(0,1,0)));
      const fm=new BABYLON.StandardMaterial('arcane-impact-mat',scene);fm.emissiveColor=new BABYLON.Color3(.35,.75,1);fm.alpha=.75;flash.material=fm;
      setTimeout(()=>{if(flash&&!flash.isDisposed())flash.dispose();},220);
      if(enemyHealth<=0){enemyDefeated=true;enemy.setEnabled(false);saveProgress();say('The frontier sentinel has been defeated.');}
      else say('Arcane burst struck the sentinel. Remaining vitality: '+enemyHealth+'.');
    } else say('Arcane burst released. No hostile target was in range.');
    updateHud();
  }
  function bindControls(){
    const canvas=$('gc3d-canvas'),stage=$('view-field3d').querySelector('.gc3d-stage');
    if(PREVIEW_ONLY){
      stage.classList.add('gc3d-preview-only');
      interactionEl.hidden=true;dialogueEl.hidden=true;completionEl.hidden=true;
    }else{
      interactionEl.addEventListener('click',interact);
      canvas.addEventListener('click',()=>{if(document.pointerLockElement!==canvas&&canvas.requestPointerLock)canvas.requestPointerLock();});
      window.addEventListener('keydown',e=>{
        if(!document.getElementById('view-field3d')?.classList.contains('active'))return;
        if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))e.preventDefault();
        keys.add(e.code);
        if(e.code==='KeyE'&&!e.repeat)interact();
        if(e.code==='KeyQ'&&!e.repeat)castAbility();
        if(e.code==='Space'&&!e.repeat&&grounded){grounded=false;jumpVelocity=7.2;}
      },{passive:false});
      window.addEventListener('keyup',e=>keys.delete(e.code));
      document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas)keys.clear();});
      $('gc3d-dialogue-close').addEventListener('click',hideDialogue);
      $('gc3d-completion-close').addEventListener('click',()=>{completionEl.hidden=true});
    }
    $('gc3d-reset').addEventListener('click',()=>{
      if(PREVIEW_ONLY){if(camera){camera.alpha=-Math.PI/2;camera.beta=1.12;camera.radius=10;}rebuildPlayerAvatar();say('3D preview view reset.');}
      else resetField();
    });
    $('gc3d-realm-select')?.addEventListener('change',()=>{
      const realm=activeRealm();updateRealmBrief();
      if(initialized){
        if(!PREVIEW_ONLY)resetField();
        scene?.dispose();buildScene();
        updateHud();say('Preview environment changed to '+(realm?.name||'the selected realm')+'.');
      }
    });
    $('gc3d-fullscreen').addEventListener('click',()=>{const target=$('view-field3d').querySelector('.gc3d-stage');if(target.requestFullscreen)target.requestFullscreen();});
    $('gc3d-retry').addEventListener('click',()=>start());
    window.addEventListener('resize',()=>engine?.resize());
  }
  function resetField(){
    chestOpened=false;enemyDefeated=false;npcMet=false;enemyHealth=100;playerHealth=100;lastDamage=0;lastHeal=0;abilityReadyAt=0;enemyAttackReadyAt=0;enemyWindupUntil=0;enemyTell?.setEnabled(false);completionShown=false;if(completionEl)completionEl.hidden=true;
    if(enemy){enemy.setEnabled(!PREVIEW_ONLY);enemy.position.set(-7,0,17);}
    if(player){player.position.set(0,0,-3);player.rotation.y=0;}
    if(window.gc3dChest?.metadata?.lid)window.gc3dChest.metadata.lid.rotation.x=0;
    saveProgress();hideDialogue();updateHud();say('Field progress reset. Explore the frontier again.');
  }
  function ensureBabylon(){
    if(window.BABYLON)return Promise.resolve();
    if(babylonLoading)return babylonLoading;
    babylonLoading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='https://cdn.babylonjs.com/babylon.js';script.async=true;
      script.onload=()=>window.BABYLON?resolve():reject(new Error('Babylon.js loaded without exposing its engine.'));
      script.onerror=()=>reject(new Error('The 3D engine could not be downloaded. Check your connection and retry.'));
      document.head.appendChild(script);
    }).catch(error=>{babylonLoading=null;throw error;});
    return babylonLoading;
  }
  async function start(){
    if(initialized){engine?.resize();return;}
    window.gc3dPrototypeReady=false;
    loadingEl.hidden=false;errorEl.hidden=true;
    try{
      await ensureBabylon();
      const realm=activeRealm();updateRealmBrief();
      const saved=readProgress();chestOpened=!!saved.chestOpened;enemyDefeated=!!saved.enemyDefeated;npcMet=!!saved.npcMet;playerHealth=Number.isFinite(saved.playerHealth)?saved.playerHealth:100;
      if(!window.gcV2GetFieldProgress?.())saveProgress();
      engine=new BABYLON.Engine($('gc3d-canvas'),true,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:true});
      buildScene();
      window.gc3dPrototypeReady=true;
      if(enemyDefeated){enemy.setEnabled(false);enemyTell?.setEnabled(false);}
      if(chestOpened&&window.gc3dChest?.metadata?.lid)window.gc3dChest.metadata.lid.rotation.x=-.7;
      updateHud();bindControls();initialized=true;running=true;
      engine.runRenderLoop(()=>{if(scene&&$('view-field3d')?.classList.contains('active')){updatePreviewAnimation(engine.getDeltaTime()/1000);scene.render();}});
      loadingEl.hidden=true;say('The frontier is ready. Click the field to look around and begin exploring.');
    }catch(error){window.gc3dPrototypeReady=false;console.error('3D prototype initialization failed:',error);loadingEl.hidden=true;errorEl.hidden=false;$('gc3d-error-text').textContent='The 3D scene could not start: '+error.message;}
  }
  window.gc3dRefreshPlayerAvatar=function(){if(scene&&player)rebuildPlayerAvatar();else if(typeof window.gcV2GetPlayerVisual==='function')window.gc3dPlayerVisual=window.gcV2GetPlayerVisual()};
  window.addEventListener('gc-v2-character-updated',()=>window.gc3dRefreshPlayerAvatar());
  function updatePreviewAnimation(dt){
    if(!PREVIEW_ONLY||!player?.metadata)return;
    const md=player.metadata,reduced=document.body.classList.contains('gc-reduced-motion')||document.body.classList.contains('gc-effects-off'),t=md.previewClock=(Number(md.previewClock)||0)+(reduced?0:Math.min(.05,Math.max(0,dt))),mode=previewAnimation;
    const rate=mode==='walk'?7.5:mode==='flight'?5.5:mode==='swim'?4.2:mode==='attack'?8.5:mode==='dodge'?10:mode==='hit'?5.2:mode==='cast'?3.2:mode==='gather'?2.8:1.7;
    const wave=Math.sin(t*rate),slow=Math.sin(t*1.35),baseY=Number(md.baseY)||0;
    player.position.y=baseY+(mode==='walk'?Math.abs(wave)*.055:mode==='flight'?.18+Math.sin(t*2.8)*.12:mode==='swim'?.035*Math.sin(t*2.2):mode==='dodge'?Math.abs(wave)*.12:mode==='hit'?.018*Math.sin(t*rate):.025*slow);
    player.rotation.x=mode==='attack'?.045*Math.sin(t*rate):mode==='dodge'?.18*Math.sin(t*rate):mode==='hit'?.14*Math.sin(t*rate):mode==='gather'?.075:mode==='cast'?.025:0;
    if(md.legs?.length)md.legs.forEach((mesh,i)=>{
      const offset=i%2?Math.PI:0;
      mesh.rotation.x=mode==='walk'?Math.sin(t*rate+offset)*.48:mode==='attack'?Math.sin(t*rate+offset)*.22:mode==='gather'?-.08:0;
    });
    if(md.arms?.length)md.arms.forEach((mesh,i)=>{
      const side=i===0?-1:1;
      mesh.rotation.x=mode==='walk'?Math.sin(t*rate+(i?Math.PI:0))*.28:mode==='attack'?Math.sin(t*rate)*.82*side:mode==='dodge'?-.72+Math.sin(t*rate)*.18*side:mode==='hit'?.42*side+Math.sin(t*rate)*.08:mode==='cast'?-.85+Math.sin(t*rate)*.12:mode==='gather'?.55+Math.sin(t*rate)*.16:0;
      mesh.rotation.z=mode==='cast'?side*.24:0;
    });
    if(md.wings?.length>=2)md.wings.forEach((mesh,i)=>{
      const side=i===0?-1:1,rest=side*-.28;
      mesh.rotation.z=mode==='flight'?rest+side*Math.sin(t*rate)*.62:mode==='attack'?rest+side*Math.sin(t*rate)*.24:rest+side*Math.sin(t*1.7)*.045;
    });
    if(md.tail)md.tail.rotation.y=mode==='swim'?Math.sin(t*rate)*.42:mode==='attack'?Math.sin(t*rate)*.3:Math.sin(t*1.15)*.12;
    if(md.bodySegments?.length)md.bodySegments.forEach((mesh,i)=>{mesh.rotation.y=Math.sin(t*rate-i*.55)*(mode==='swim'?.22:.09)});
  }
  function setupPreviewControls(){
    const select=$('gc3d-preview-select'),gear=$('gc3d-preview-gear'),stage=document.querySelector('.gc3d-stage');
    if(select){
      select.innerHTML='<option value="current">My character</option>'+GC3D_PREVIEW_ROSTER.map(([variant,kind])=>'<option value="'+variant.replaceAll('"','&quot;')+'">'+(kind==='Human'?'Human · ':kind==='Elf'?'Elf · ':'Creature · ')+variant+'</option>').join('');
      select.addEventListener('change',()=>{
        const item=GC3D_PREVIEW_ROSTER.find(row=>row[0]===select.value);
        previewVisual=item?{name:item[0],kind:item[1],variant:item[0],banner:window.gcV2GetPlayerVisual?.().banner||{color:'Blue',insignia:'Star',pattern:'Chevron'}}:null;
        if(initialized)rebuildPlayerAvatar();
        say(previewVisual?'Previewing '+previewVisual.variant+'. Your saved main character is unchanged.':'Showing your saved main character.');
      });
    }
    gear?.addEventListener('change',()=>{previewGear=gear.value;if(initialized)rebuildPlayerAvatar();say('Equipment preview changed. The selected model remains a visual preview.');});
    $('gc3d-animation-preview')?.addEventListener('change',event=>{previewAnimation=event.target.value;if(player?.metadata)player.metadata.previewClock=0;say('Showing '+event.target.options[event.target.selectedIndex].text.toLowerCase()+'. This is an illustrative animation preview, not a production rig.');});
    $('gc3d-world-preview')?.addEventListener('change',event=>{
      previewWorld=event.target.value;
      if(initialized){scene?.dispose();buildScene();say(previewWorld==='light-castle'?'Showing the Light campaign castle.':previewWorld==='dark-castle'?'Showing the Dark campaign castle.':'Showing the Seven Realms environment.');}
    });
    $('gc3d-photo-mode')?.addEventListener('click',()=>{
      photoMode=!photoMode;stage?.classList.toggle('gc3d-photo-active',photoMode);
      $('gc3d-photo-mode').textContent=photoMode?'Exit photo mode':'Photo mode';
      say(photoMode?'Photo mode enabled. HUD overlays are hidden.':'Photo mode closed.');
    });
    $('gc3d-capture')?.addEventListener('click',()=>{
      const canvas=$('gc3d-canvas');if(!canvas)return;
      try{const image=canvas.toDataURL('image/png'),tab=window.open('','_blank');if(!tab){say('Allow pop-ups to open the captured realm image.');return;}tab.document.title='Grand Concordance — Realm Capture';tab.document.body.style.cssText='margin:0;background:#101827;display:grid;place-items:center;min-height:100vh';const img=tab.document.createElement('img');img.src=image;img.alt='Captured Grand Concordance 3D realm preview';img.style.cssText='max-width:100%;max-height:100vh;object-fit:contain';tab.document.body.appendChild(img);say('Realm image captured in a new tab.');}
      catch(error){say('Capture unavailable: '+error.message);}
    });
  }
  window.gc3dDisposeOnboardingPreview=function(){
    onboardingPreviewEngine?.stopRenderLoop();
    onboardingPreviewResize&&window.removeEventListener('resize',onboardingPreviewResize);
    onboardingPreviewScene?.dispose();onboardingPreviewEngine?.dispose();
    onboardingPreviewEngine=null;onboardingPreviewScene=null;onboardingPreviewRoot=null;onboardingPreviewCanvas=null;onboardingPreviewResize=null;
  };
  window.gc3dCreateCharacterPreview=async function(canvas,options={}){
    if(!canvas)return false;
    try{
      await ensureBabylon();
      if(onboardingPreviewCanvas!==canvas||!onboardingPreviewEngine){
        window.gc3dDisposeOnboardingPreview();
        onboardingPreviewCanvas=canvas;
        onboardingPreviewEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:true,antialias:true});
        onboardingPreviewScene=new BABYLON.Scene(onboardingPreviewEngine);
        onboardingPreviewScene.clearColor=new BABYLON.Color4(.025,.035,.052,0);
        const camera=new BABYLON.ArcRotateCamera('openingCharacterCamera',-Math.PI/2,1.18,5.8,new BABYLON.Vector3(0,1.25,0),onboardingPreviewScene);
        camera.lowerRadiusLimit=4.6;camera.upperRadiusLimit=7.2;camera.lowerBetaLimit=.85;camera.upperBetaLimit=1.45;camera.wheelPrecision=80;camera.panningSensibility=0;camera.attachControl(canvas,true);
        const hemi=new BABYLON.HemisphericLight('openingCharacterHemi',new BABYLON.Vector3(0,1,0),onboardingPreviewScene);hemi.intensity=.9;
        const key=new BABYLON.DirectionalLight('openingCharacterKey',new BABYLON.Vector3(-.4,-1,.5),onboardingPreviewScene);key.position=new BABYLON.Vector3(3,6,-3);key.intensity=1.15;
        const ground=BABYLON.MeshBuilder.CreateDisc('openingCharacterGround',{radius:1.6,tessellation:48},onboardingPreviewScene);ground.rotation.x=Math.PI/2;ground.position.y=-.06;
        const groundMat=new BABYLON.StandardMaterial('openingCharacterGroundMaterial',onboardingPreviewScene);groundMat.diffuseColor=BABYLON.Color3.FromHexString('#172635');groundMat.specularColor=new BABYLON.Color3(.12,.12,.12);ground.material=groundMat;
        onboardingPreviewResize=()=>onboardingPreviewEngine?.resize();window.addEventListener('resize',onboardingPreviewResize);
        onboardingPreviewEngine.runRenderLoop(()=>{if(!onboardingPreviewCanvas?.isConnected)return;const dt=Math.min(.05,Math.max(0,onboardingPreviewEngine.getDeltaTime()/1000));if(onboardingPreviewRoot)onboardingPreviewRoot.rotation.y+=dt*.28;onboardingPreviewScene?.render();});
      }
      if(onboardingPreviewRoot){onboardingPreviewRoot.dispose(false,true);onboardingPreviewRoot=null;}
      const oldScene=scene;scene=onboardingPreviewScene;
      const palette={skin:options.gender==='female'?'#d8b7a0':'#bd9478',cloth:String(options.primaryColor||'#3475bd'),trim:'#d7bb82'};
      const variants={'human-berserker':'Knight','human-bowman':'Ranger','human-sorcerer':'Mage','elven-ranger':'Ranger','elven-mage':'Mage','elven-healer':'Scholar'};
      const variant=variants[String(options.archetype||'human-berserker')]||'Knight';
      const root=createHumanoid('OpeningCharacter_'+variant,new BABYLON.Vector3(0,0,0),palette,1.12);
      addHumanSignature(root,variant,palette);
      if(String(options.archetype||'').startsWith('elven-')){
        const earMat=material('OpeningElfEarMaterial',palette.skin,.85,0);
        for(const side of [-1,1]){
          const ear=BABYLON.MeshBuilder.CreateCylinder('OpeningElfEar',{height:.42,diameterTop:0,diameterBottom:.22,tessellation:8},onboardingPreviewScene);
          ear.parent=root;ear.position.set(side*.34,2.22,.01);ear.rotation.z=side*.42;ear.material=earMat;
        }
      }
      root.scaling.x*=options.gender==='female'?.96:1;
      root.metadata.previewArchetype=String(options.archetype||'human-berserker');
      root.metadata.previewGender=String(options.gender||'male');
      root.metadata.previewColor=String(options.primaryColor||'#3475bd');
      onboardingPreviewRoot=root;
      scene=oldScene;
      onboardingPreviewEngine.resize();
      return true;
    }catch(error){
      console.warn('3D opening character preview unavailable:',error);
      return false;
    }
  };
  function watchNavigation(){
    document.getElementById('mainNav')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-view="field3d"]');
      if(button){setTimeout(()=>{start();engine?.resize();},60);}
    });
    document.querySelectorAll('[data-go="field3d"]').forEach(button=>button.addEventListener('click',()=>setTimeout(start,60)));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&initialized)engine?.resize();});
  }
  document.addEventListener('DOMContentLoaded',()=>{
    statusEl=$('gc3d-status');interactionEl=$('gc3d-interaction');dialogueEl=$('gc3d-dialogue');completionEl=$('gc3d-completion');loadingEl=$('gc3d-loading');errorEl=$('gc3d-error');
    watchNavigation();
    setupPreviewControls();
  });
})();
