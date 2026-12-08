/* Grand Concordance RPG — Version 2.0 third-person field prototype.
   Procedural placeholder geometry is used until production character/environment assets are commissioned. */
(() => {
  const $ = id => document.getElementById(id);
  const progressKey = 'gc3dPrototypeProgress';
  let engine = null, scene = null, player = null, camera = null, enemy = null, enemyHealth = 100;
  let playerHealth = 100, chestOpened = false, enemyDefeated = false, npcMet = false;
  let initialized = false, running = false, lastDamage = 0, abilityReadyAt = 0, jumpVelocity = 0, grounded = true;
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
        $('gc3d-completion-summary').textContent='Scout Elowen confirms the supply route is secure and the frontier sentinel has been defeated. The Verdant Frontier field trial is complete.';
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
    $('gc3d-objective').textContent = enemyDefeated && chestOpened ? 'Frontier surveyed' : chestOpened ? 'Defeat the frontier guardian' : enemyDefeated ? 'Find the supply cache' : 'Explore · Meet the scout · Secure the cache';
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
  function buildScene() {
    scene=new BABYLON.Scene(engine);
    scene.clearColor=new BABYLON.Color4(.55,.68,.68,1);
    scene.fogMode=BABYLON.Scene.FOGMODE_EXP2; scene.fogDensity=.008;
    scene.fogColor=new BABYLON.Color3(.55,.66,.62);
    const hemi=new BABYLON.HemisphericLight('softSky',new BABYLON.Vector3(0,1,0),scene); hemi.intensity=.78;
    const sun=new BABYLON.DirectionalLight('lateAfternoonSun',new BABYLON.Vector3(-.45,-1,.35),scene);
    sun.position=new BABYLON.Vector3(-25,40,-20); sun.intensity=1.25;
    const shadows=new BABYLON.ShadowGenerator(1024,sun); shadows.useBlurExponentialShadowMap=true; shadows.blurKernel=18;
    const groundMat=material('forestFloor','#536c4c');
    const ground=BABYLON.MeshBuilder.CreateGround('forest-floor',{width:180,height:180,subdivisions:48},scene);
    ground.position.y=0; ground.material=groundMat; ground.receiveShadows=true;
    const grass=material('grass-patch','#6c8055');
    for(let i=0;i<30;i++){const patch=BABYLON.MeshBuilder.CreateDisc('moss-patch',{radius:1+Math.random()*4,tessellation:16},scene);patch.rotation.x=Math.PI/2;patch.position.set((Math.random()-.5)*130,.012,(Math.random()-.5)*130);patch.material=grass;}
    const hillMat=material('distant-hills','#43594b');
    for(let i=0;i<12;i++){const hill=BABYLON.MeshBuilder.CreateSphere('woodland-rise',{diameter:1,segments:10},scene);hill.scaling.set(9+Math.random()*9,2+Math.random()*4,7+Math.random()*7);hill.position.set((Math.random()-.5)*125,1,(Math.random()-.5)*125);hill.material=hillMat;}
    const woodMat=material('tree-bark','#554332');
    const leafMats=[material('deep-leaves','#304f3c'),material('sunlit-leaves','#486b46'),material('fern-leaves','#61794a')];
    const rockMat=material('stone','#657066');
    for(let i=0;i<95;i++){
      const x=(Math.random()-.5)*135,z=(Math.random()-.5)*135;
      if(Math.abs(x)<12&&Math.abs(z)<18)continue;
      createTree(x,z,.7+Math.random()*.8,woodMat,leafMats);
    }
    for(let i=0;i<32;i++){const x=(Math.random()-.5)*95,z=(Math.random()-.5)*95;if(Math.abs(x)>10||Math.abs(z)>15)createRock(x,z,.5+Math.random()*1.2,rockMat);}
    const pathMat=material('worn-earth-path','#8b795c');
    const path=BABYLON.MeshBuilder.CreateGround('winding-path',{width:7,height:78,subdivisions:1},scene);
    path.position.set(0,.025,0);path.rotation.y=.12;path.material=pathMat;
    const waterMat=material('still-water','#496e70',.25,.1);
    const pool=BABYLON.MeshBuilder.CreateCylinder('shallow-pool',{height:.08,diameter:15,tessellation:48},scene);
    pool.position.set(25,.05,22);pool.material=waterMat;
    // Small ruined arch gives the clearing a visible landmark.
    const ruinMat=material('old-stone','#77796c');
    for(const x of [-5,5]){const pillar=BABYLON.MeshBuilder.CreateBox('ruin-pillar',{width:1.1,height:5,depth:1.1},scene);pillar.position.set(x,2.5,28);pillar.material=ruinMat;pillar.receiveShadows=true;}
    const lintel=BABYLON.MeshBuilder.CreateBox('ruin-lintel',{width:11,height:1.2,depth:1.3},scene);lintel.position.set(0,5,28);lintel.material=ruinMat;
    const playerMaterials={skin:'#bd9676',cloth:'#354b55',trim:'#b59a62'};
    player=createHumanoid('Wayfarer',new BABYLON.Vector3(0,0,0),playerMaterials,1);
    player.position.z=-3;window.gc3dPlayer=player;
    shadows.addShadowCaster(player.getChildMeshes()[0]||player);
    player.getChildMeshes().forEach(m=>{m.receiveShadows=true;shadows.addShadowCaster(m);});
    const npcMaterials={skin:'#d2ae8a',cloth:'#526c4d',trim:'#b9a56d'};
    const npc=createHumanoid('ScoutElowen',new BABYLON.Vector3(4,0,7),npcMaterials,.95);
    npc.rotation.y=-.5; npc.metadata.kind='npc'; window.gc3dNPC=npc;
    npc.getChildMeshes().forEach(m=>shadows.addShadowCaster(m));
    // Enemy sentinel is a temporary creature stand-in for combat and targeting tests.
    const wolfMat=material('sentinel-hide','#554f48'),glowMat=material('sentinel-eyes','#d78b43',.35);
    enemy=new BABYLON.TransformNode('frontierSentinel',scene); enemy.position.set(-7,0,17); enemyHealth=100;
    const torso=BABYLON.MeshBuilder.CreateSphere('sentinel-body',{diameter:1.8,segments:12},scene);torso.parent=enemy;torso.position.y=1;torso.scaling.set(1.35,.75,.75);torso.material=wolfMat;
    const head=BABYLON.MeshBuilder.CreateSphere('sentinel-head',{diameter:1,segments:12},scene);head.parent=enemy;head.position.set(0,1.35,.85);head.material=wolfMat;
    for(const x of [-.22,.22]){const eye=BABYLON.MeshBuilder.CreateSphere('sentinel-eye',{diameter:.12},scene);eye.parent=enemy;eye.position.set(x,1.42,1.27);eye.material=glowMat;}
    for(const x of [-.5,.5]){const leg=BABYLON.MeshBuilder.CreateCylinder('sentinel-leg',{height:.9,diameterTop:.2,diameterBottom:.3},scene);leg.parent=enemy;leg.position.set(x,.42,.15);leg.material=wolfMat;}
    enemy.getChildMeshes().forEach(m=>shadows.addShadowCaster(m));window.gc3dEnemy=enemy;
    const chestMat=material('supply-cache-wood','#65452d'),goldMat=material('cache-brass','#c2a15d',.35,.6);
    const chest=new BABYLON.TransformNode('supplyCache',scene);chest.position.set(8,0,20);window.gc3dChest=chest;
    const box=BABYLON.MeshBuilder.CreateBox('cache-body',{width:1.8,height:1.1,depth:1.2},scene);box.parent=chest;box.position.y=.55;box.material=chestMat;
    const lid=BABYLON.MeshBuilder.CreateBox('cache-lid',{width:1.9,height:.35,depth:1.3},scene);lid.parent=chest;lid.position.y=1.25;lid.material=goldMat;chest.metadata={lid};
    const cameraTarget=new BABYLON.Vector3(0,2,0);
    camera=new BABYLON.ArcRotateCamera('thirdPersonCamera',-Math.PI/2,1.12,10,cameraTarget,scene);
    camera.lowerRadiusLimit=6;camera.upperRadiusLimit=15;camera.lowerBetaLimit=.65;camera.upperBetaLimit=1.42;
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
        player.metadata.legs[0].rotation.x=Math.sin(player.metadata.anim)*.55;
        player.metadata.legs[1].rotation.x=-Math.sin(player.metadata.anim)*.55;
        player.metadata.arms[0].rotation.x=-Math.sin(player.metadata.anim)*.35;
        player.metadata.arms[1].rotation.x=Math.sin(player.metadata.anim)*.35;
      } else {
        player.metadata.legs.forEach(m=>m.rotation.x*=.8);
        player.metadata.arms.forEach(m=>m.rotation.x*=.8);
      }
      if(!grounded){jumpVelocity-=18*dt;player.position.y+=jumpVelocity*dt;if(player.position.y<=0){player.position.y=0;grounded=true;jumpVelocity=0;}}
      camera.target.copyFrom(new BABYLON.Vector3(player.position.x,player.position.y+2,player.position.z));
      if(enemy&&!enemyDefeated){
        const delta=player.position.subtract(enemy.position);delta.y=0;const distance=delta.length();
        if(distance>2.3&&distance<18){delta.normalize();enemy.position.addInPlace(delta.scale(dt*1.25));enemy.rotation.y=Math.atan2(delta.x,delta.z);}
        if(distance<2.3&&performance.now()-lastDamage>1400){playerHealth=Math.max(0,playerHealth-7);lastDamage=performance.now();updateHud();if(playerHealth<=0){playerHealth=100;player.position.set(0,0,0);say('The sentinel drove you back. You have recovered at the woodland entrance.');updateHud();}}
      }
      if(player.position.length()>75){player.position.x=Math.max(-75,Math.min(75,player.position.x));player.position.z=Math.max(-75,Math.min(75,player.position.z));}
      updateInteraction();
    });
    return scene;
  }
  function nearestInteractable(){
    if(!player)return null;
    const options=[];
    if(!npcMet)options.push({kind:'npc',label:'Speak with Scout Elowen',position:new BABYLON.Vector3(4,0,7),distance:player.position.subtract(new BABYLON.Vector3(4,0,7)).length()});
    if(!chestOpened)options.push({kind:'chest',label:'Open the supply cache',position:new BABYLON.Vector3(8,0,20),distance:player.position.subtract(new BABYLON.Vector3(8,0,20)).length()});
    if(enemy&&!enemyDefeated)options.push({kind:'enemy',label:'Engage the frontier sentinel',position:enemy.position,distance:player.position.subtract(enemy.position).length()});
    return options.filter(x=>x.distance<3.8).sort((a,b)=>a.distance-b.distance)[0]||null;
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
      enemyHealth=Math.max(0,enemyHealth-35);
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
    const canvas=$('gc3d-canvas');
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
    $('gc3d-reset').addEventListener('click',()=>resetField());
    $('gc3d-fullscreen').addEventListener('click',()=>{const stage=$('view-field3d').querySelector('.gc3d-stage');if(stage.requestFullscreen)stage.requestFullscreen();});
    $('gc3d-retry').addEventListener('click',()=>start());
    window.addEventListener('resize',()=>engine?.resize());
  }
  function resetField(){
    chestOpened=false;enemyDefeated=false;npcMet=false;enemyHealth=100;playerHealth=100;completionShown=false;if(completionEl)completionEl.hidden=true;
    if(enemy){enemy.setEnabled(true);enemy.position.set(-7,0,17);}
    if(player){player.position.set(0,0,-3);player.rotation.y=0;}
    if(window.gc3dChest?.metadata?.lid)window.gc3dChest.metadata.lid.rotation.x=0;
    saveProgress();hideDialogue();updateHud();say('Field progress reset. Explore the frontier again.');
  }
  function start(){
    if(initialized){engine?.resize();return;}
    window.gc3dPrototypeReady=false;
    loadingEl.hidden=false;errorEl.hidden=true;
    if(!window.BABYLON){loadingEl.hidden=true;errorEl.hidden=false;$('gc3d-error-text').textContent='The Babylon.js library did not load. Check your internet connection and refresh the game.';return;}
    try{
      const saved=readProgress();chestOpened=!!saved.chestOpened;enemyDefeated=!!saved.enemyDefeated;npcMet=!!saved.npcMet;playerHealth=Number.isFinite(saved.playerHealth)?saved.playerHealth:100;
      if(!window.gcV2GetFieldProgress?.())saveProgress();
      engine=new BABYLON.Engine($('gc3d-canvas'),true,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:true});
      buildScene();
      window.gc3dPrototypeReady=true;
      if(enemyDefeated)enemy.setEnabled(false);
      if(chestOpened&&window.gc3dChest?.metadata?.lid)window.gc3dChest.metadata.lid.rotation.x=-.7;
      updateHud();bindControls();initialized=true;running=true;
      engine.runRenderLoop(()=>{if(scene&&$('view-field3d')?.classList.contains('active'))scene.render();});
      loadingEl.hidden=true;say('The frontier is ready. Click the field to look around and begin exploring.');
    }catch(error){window.gc3dPrototypeReady=false;console.error('3D prototype initialization failed:',error);loadingEl.hidden=true;errorEl.hidden=false;$('gc3d-error-text').textContent='The 3D scene could not start: '+error.message;}
  }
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
  });
})();
