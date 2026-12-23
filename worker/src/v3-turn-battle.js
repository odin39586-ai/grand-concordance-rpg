// Server-authoritative, turn-driven squad encounters for the Seven Realms.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number(value)||0));
const copy=value=>JSON.parse(JSON.stringify(value));
const alive=actor=>actor&&Number(actor.hp)>0;
const status=(actor,id)=>Array.isArray(actor.statusEffects)?actor.statusEffects.find(item=>item.id===id):null;
function addStatus(actor,id,turns=1,power=0){
  actor.statusEffects=Array.isArray(actor.statusEffects)?actor.statusEffects:[];
  const current=status(actor,id);
  if(current){current.turns=Math.max(current.turns,turns);current.power=Math.max(Number(current.power)||0,power);}
  else actor.statusEffects.push({id,turns,power});
}
function removeStatus(actor,id){actor.statusEffects=(actor.statusEffects||[]).filter(item=>item.id!==id);}
function pushEvent(state,event){state.events.push({id:state.events.length+1,round:state.round,at:Date.now(),...event});state.events=state.events.slice(-40);}
function outcome(state){
  const party=state.actors.filter(actor=>actor.team==="party"&&alive(actor));
  const enemies=state.actors.filter(actor=>actor.team==="enemy"&&alive(actor));
  if(!enemies.length)state.outcome="victory";
  else if(!party.length)state.outcome="defeat";
  return state.outcome;
}
function actorOrder(state){return state.actors.slice().sort((a,b)=>b.initiative-a.initiative||a.id.localeCompare(b.id)).map(actor=>actor.id);}
function tickActorStart(actor){
  actor.cooldowns=actor.cooldowns||{};
  for(const [key,value] of Object.entries(actor.cooldowns))actor.cooldowns[key]=Math.max(0,Number(value)-1);
  for(const effect of [...(actor.statusEffects||[])]){
    if(effect.id==="poison"||effect.id==="burning"){
      const damage=Math.max(1,Number(effect.power)||4);actor.hp=Math.max(0,actor.hp-damage);
    }
    if(effect.id==="poison"||effect.id==="burning"){effect.turns=Math.max(0,Number(effect.turns)-1);if(effect.turns===0)removeStatus(actor,effect.id);}
  }
}
function chooseEnemyTarget(enemy,party){
  const ratio=actor=>actor.hp/Math.max(1,actor.maxHp);
  const ordered=[...party];
  if(enemy.role==="flanker")ordered.sort((a,b)=>(a.characterRole==="companion"?0:1)-(b.characterRole==="companion"?0:1)||ratio(a)-ratio(b));
  else if(enemy.role==="marksman")ordered.sort((a,b)=>ratio(b)-ratio(a)||a.id.localeCompare(b.id));
  else if(enemy.role==="controller")ordered.sort((a,b)=>((b.buffs||[]).length+(b.statusEffects||[]).length)-((a.buffs||[]).length+(a.statusEffects||[]).length)||ratio(a)-ratio(b));
  else if(enemy.role==="disruptor")ordered.sort((a,b)=>((status(b,"guarded")?1:0)+(b.buffs||[]).length)-((status(a,"guarded")?1:0)+(a.buffs||[]).length)||ratio(a)-ratio(b));
  else ordered.sort((a,b)=>ratio(a)-ratio(b)||a.id.localeCompare(b.id));
  return ordered[0];
}
function enemyTurn(state,enemy,now){
  const party=state.actors.filter(actor=>actor.team==="party"&&alive(actor));
  if(!party.length)return;
  if(enemy.role==="support"){
    const ally=state.actors.filter(actor=>actor.team==="enemy"&&alive(actor)&&actor.id!==enemy.id&&actor.hp<actor.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    if(ally){const healed=Math.min(16,ally.maxHp-ally.hp);ally.hp+=healed;pushEvent(state,{type:"enemy-support",actorId:enemy.id,targetId:ally.id,amount:healed,text:enemy.name+" restores "+ally.name+" for "+healed+" vitality."});return;}
  }
  const target=chooseEnemyTarget(enemy,party);
  const damageBase=clamp(enemy.damage||enemy.attackDamage||14,6,28);
  const damageScale=state.difficulty==="endgame"?1.5:state.difficulty==="hard"?1.25:state.difficulty==="easy"?.75:1;
  const marked=status(target,"marked"),guarded=status(target,"guarded"),evading=status(target,"evading");
  const damage=evading?0:Math.max(1,Math.round(damageBase*damageScale*(marked?1.2:1)*(guarded?.5:1)*(1-Math.min(.2,Number(target.damageReduction)||0))));
  pushEvent(state,{type:"enemy-telegraph",actorId:enemy.id,targetId:target.id,attack:enemy.isBoss?"guardian technique":"enemy formation strike",text:enemy.name+" telegraphs an attack against "+target.name+". Counterplay: guard, cleanse a mark, or defeat the attacker."});
  target.hp=Math.max(0,target.hp-damage);
  removeStatus(target,"guarded");removeStatus(target,"marked");removeStatus(target,"evading");
  if(target.hp>0&&enemy.role==="controller")addStatus(target,"slowed",1,1);
  if(target.hp>0&&enemy.role==="disruptor")addStatus(target,"marked",1,1);
  pushEvent(state,{type:evading?"party-evade":"enemy-hit",actorId:enemy.id,targetId:target.id,amount:damage,text:evading?target.name+" evades "+enemy.name+"’s telegraphed strike.":enemy.name+" hits "+target.name+" for "+damage+".",status:target.hp>0?(status(target,"marked")?"marked":status(target,"slowed")?"slowed":null):null});
}
function advance(state,connectedPlayerIds,now){
  const connected=new Set((connectedPlayerIds||[]).map(String));
  state.turnOrder=actorOrder(state);
  if(!connected.size){state.activeActorId=null;return;}
  if(!state.turnOrder.length){state.activeActorId=null;outcome(state);return;}
  let guard=0;
  while(guard++<state.actors.length*3){
    if(outcome(state))break;
    if(state.turnIndex>=state.turnOrder.length){state.turnIndex=0;state.round+=1;state.turnOrder=actorOrder(state);}
    const id=state.turnOrder[state.turnIndex];
    const actor=state.actors.find(item=>item.id===id);
    if(!alive(actor)){state.turnIndex+=1;continue;}
    if(actor.team==="party"){
      if(!connected.has(actor.playerId||actor.id)){state.turnIndex+=1;continue;}
      state.activeActorId=actor.id;tickActorStart(actor);
      if(!alive(actor)){state.turnIndex+=1;continue;}
      return;
    }
    tickActorStart(actor);
    if(alive(actor))enemyTurn(state,actor,now);
    state.turnIndex+=1;
  }
  state.activeActorId=null;outcome(state);
}
export function createV3TurnBattle({missionId,difficulty="medium",participants=[],enemies=[],boss=null,now=Date.now()}={}){
  const actors=[];
  for(const participant of participants){
    const playerId=String(participant.playerId||"");if(!playerId||actors.some(actor=>actor.playerId===playerId))continue;
    actors.push({id:playerId,playerId,characterId:String(participant.characterId||playerId),characterSlot:clamp(participant.characterSlot||1,1,3),name:String(participant.name||"Commander").slice(0,32),kind:participant.kind==="Magical Creature"?"Magical Creature":"Human",variant:String(participant.variant||"Hybrid").slice(0,40),characterRole:participant.role==="main"||Number(participant.characterSlot||1)===1?"main":"companion",team:"party",initiative:16,hp:clamp(participant.maxHp||100,100,105),maxHp:clamp(participant.maxHp||100,100,105),damageBonus:clamp(participant.damageBonus||0,0,.2),damageReduction:clamp(participant.damageReduction||0,0,.2),statusEffects:[],cooldowns:{},buffs:[]});
  }
  for(const enemy of enemies){
    if(!enemy?.id)continue;
    actors.push({id:String(enemy.id),name:String(enemy.name||enemy.archetype||"Enemy"),team:"enemy",role:String(enemy.role||"striker"),initiative:({flanker:15,striker:14,controller:13,marksman:12,disruptor:11,bulwark:10,support:9}[enemy.role]||12),hp:clamp(Number.isFinite(Number(enemy.hp))?Number(enemy.hp):(enemy.maxHp||40),0,99999),maxHp:clamp(Number.isFinite(Number(enemy.maxHp))?Number(enemy.maxHp):(enemy.hp||40),1,99999),damage:clamp(enemy.attackDamage||10,6,28),statusEffects:[],cooldowns:{},buffs:[],isBoss:false});
  }
  if(boss?.id)actors.push({id:String(boss.id),name:String(boss.name||"Realm Guardian"),team:"enemy",role:"guardian",initiative:10,hp:clamp(Number.isFinite(Number(boss.hp))?Number(boss.hp):(boss.maxHp||180),0,99999),maxHp:clamp(Number.isFinite(Number(boss.maxHp))?Number(boss.maxHp):(boss.hp||180),1,99999),damage:clamp(boss.attackDamage||18,8,30),statusEffects:[],cooldowns:{},buffs:[],isBoss:true});
  const state={version:1,missionId:String(missionId||""),difficulty:["easy","medium","hard","endgame"].includes(difficulty)?difficulty:"medium",round:1,turnIndex:0,turnOrder:[],activeActorId:null,actors,outcome:null,events:[],startedAt:now,updatedAt:now};
  state.turnOrder=actorOrder(state);state.activeActorId=state.turnOrder[0]||null;
  return state;
}
export function addV3TurnParticipant(value,participant,connectedPlayerIds=[],now=Date.now()){
  const state=copy(value);const previousActiveId=state.activeActorId;const playerId=String(participant?.playerId||"");
  if(!playerId)return {ok:false,error:"An authenticated party member is required."};
  let actor=state.actors.find(item=>item.playerId===playerId);
  if(!actor){
    actor={id:playerId,playerId,characterId:String(participant.characterId||playerId),characterSlot:clamp(participant.characterSlot||1,1,3),name:String(participant.name||"Commander").slice(0,32),kind:participant.kind==="Magical Creature"?"Magical Creature":"Human",variant:String(participant.variant||"Hybrid").slice(0,40),characterRole:participant.role==="main"||Number(participant.characterSlot||1)===1?"main":"companion",team:"party",initiative:16,hp:clamp(participant.maxHp||100,100,105),maxHp:clamp(participant.maxHp||100,100,105),damageBonus:clamp(participant.damageBonus||0,0,.2),damageReduction:clamp(participant.damageReduction||0,0,.2),statusEffects:[],cooldowns:{},buffs:[]};
    state.actors.push(actor);pushEvent(state,{type:"party-joined",actorId:playerId,text:actor.name+" joins the tactical lineup."});
  }else{
    actor.characterId=String(participant.characterId||actor.characterId);actor.characterSlot=clamp(participant.characterSlot||actor.characterSlot||1,1,3);actor.name=String(participant.name||actor.name).slice(0,32);actor.kind=participant.kind==="Magical Creature"?"Magical Creature":"Human";actor.variant=String(participant.variant||actor.variant||"Hybrid").slice(0,40);actor.characterRole=participant.role==="main"||Number(participant.characterSlot||actor.characterSlot||1)===1?"main":"companion";actor.maxHp=clamp(participant.maxHp||actor.maxHp||100,100,105);actor.hp=Math.min(actor.hp,actor.maxHp);actor.damageBonus=clamp(participant.damageBonus??actor.damageBonus??0,0,.2);actor.damageReduction=clamp(participant.damageReduction??actor.damageReduction??0,0,.2);
  }
  state.turnOrder=actorOrder(state);const previousIndex=state.turnOrder.indexOf(previousActiveId);if(previousIndex>=0)state.turnIndex=previousIndex;else state.turnIndex=Math.max(0,Math.min(Number(state.turnIndex)||0,state.turnOrder.length-1));
  state.updatedAt=now;advance(state,connectedPlayerIds,now);return {ok:true,state};
}
export function resolveV3TurnAction(value,{actorId,action,targetId="",connectedPlayerIds=[],now=Date.now()}={}){
  const state=copy(value);if(state.outcome)return {ok:false,error:"This tactical encounter has already ended."};
  const actor=state.actors.find(item=>item.id===String(actorId));
  if(!actor||actor.team!=="party"||state.activeActorId!==actor.id)return {ok:false,error:"It is not this commander's turn."};
  if(!(connectedPlayerIds||[]).map(String).includes(actor.playerId))return {ok:false,error:"The commander must be connected to take a turn."};
  const target=state.actors.find(item=>item.id===String(targetId));
  const fail=error=>({ok:false,error});
  if(action==="attack"||action==="ability"){
    if(!target||target.team!=="enemy"||!alive(target))return fail("Choose a living enemy target.");
    if(action==="ability"&&Number(actor.cooldowns.ability)>0)return fail("This signature ability is still recharging.");
    const rally=actor.buffs?.includes("rally"),exposed=status(target,"exposed");
    const base=action==="ability"?30:18,slowed=status(actor,"slowed");
    const damage=Math.max(1,Math.round(base*(1+Math.min(.2,Number(actor.damageBonus)||0))*(rally?1.3:1)*(exposed?1.4:1)*(slowed?.8:1)));
    target.hp=Math.max(0,target.hp-damage);if(rally)actor.buffs=actor.buffs.filter(item=>item!=="rally");if(exposed)removeStatus(target,"exposed");if(slowed)removeStatus(actor,"slowed");
    if(action==="ability"){actor.cooldowns.ability=2;if(target.hp>0)addStatus(target,"exposed",1,1);}
    pushEvent(state,{type:"party-"+action,actorId:actor.id,targetId:target.id,amount:damage,text:actor.name+" uses "+(action==="ability"?"a signature technique":"a focused strike")+" against "+target.name+" for "+damage+" damage."});
  }else if(action==="guard"){
    addStatus(actor,"guarded",1,1);pushEvent(state,{type:"party-guard",actorId:actor.id,text:actor.name+" braces behind a defensive guard."});
  }else if(action==="evade"){
    addStatus(actor,"evading",1,1);pushEvent(state,{type:"party-evade-ready",actorId:actor.id,text:actor.name+" prepares to evade the next telegraphed strike."});
  }else if(action==="rally"){
    actor.buffs=Array.isArray(actor.buffs)?actor.buffs:[];if(!actor.buffs.includes("rally"))actor.buffs.push("rally");pushEvent(state,{type:"party-rally",actorId:actor.id,text:actor.name+" rallies for a stronger next strike."});
  }else if(action==="heal"){
    if(Number(actor.cooldowns.heal)>0)return fail("Healing is still recharging.");
    const ally=target&&target.team==="party"&&alive(target)?target:actor;
    const restored=Math.min(26,ally.maxHp-ally.hp);if(restored<=0)return fail("That commander does not need healing.");
    ally.hp+=restored;actor.cooldowns.heal=2;pushEvent(state,{type:"party-heal",actorId:actor.id,targetId:ally.id,amount:restored,text:actor.name+" restores "+ally.name+" for "+restored+" vitality."});
  }else if(action==="revive"){
    if(Number(actor.cooldowns.revive)>0)return fail("Revival is still recharging.");
    if(!target||target.team!=="party"||alive(target))return fail("Choose a fallen party member to revive.");
    target.hp=Math.max(30,Math.round(target.maxHp*.35));target.statusEffects=[];actor.cooldowns.revive=3;
    pushEvent(state,{type:"party-revive",actorId:actor.id,targetId:target.id,amount:target.hp,text:actor.name+" revives "+target.name+" and restores "+target.hp+" vitality."});
  }else if(action==="cleanse"){
    const ally=target&&target.team==="party"&&alive(target)?target:actor;
    const before=(ally.statusEffects||[]).length;ally.statusEffects=(ally.statusEffects||[]).filter(effect=>!["marked","poison","burning","slowed"].includes(effect.id));
    if(ally.statusEffects.length===before)return fail("There is no removable affliction on that commander.");
    pushEvent(state,{type:"party-cleanse",actorId:actor.id,targetId:ally.id,text:actor.name+" cleanses "+ally.name+" of harmful effects."});
  }else if(action==="retreat"){
    state.outcome="retreat";
    pushEvent(state,{type:"party-retreat",actorId:actor.id,text:actor.name+" orders the squad to withdraw from the encounter."});
  }else if(action!=="end")return fail("Unknown tactical order.");
  state.updatedAt=now;outcome(state);state.turnIndex+=1;
  advance(state,connectedPlayerIds,now);
  state.updatedAt=now;return {ok:true,state,outcome:state.outcome,activeActorId:state.activeActorId};
}
export function getV3TurnBattlePublicState(value,viewerId=""){
  if(!value)return null;
  const state=copy(value);
  return {...state,actors:state.actors.map(actor=>({...actor,isActive:actor.id===state.activeActorId,isViewer:actor.playerId===String(viewerId)})),viewerCanAct:state.actors.some(actor=>actor.id===state.activeActorId&&actor.playerId===String(viewerId))};
}
