// Phase 2: authored, account-scoped character journeys and relationship rules.
const CAMPAIGN_CHAPTERS = Object.freeze([
  Object.freeze({id:"origin",title:"Echoes of Origin",order:1,kind:"origin"}),
  Object.freeze({id:"conviction",title:"The Chosen Conviction",order:2,kind:"decision"}),
  Object.freeze({id:"legacy",title:"A Name in the Concordance",order:3,kind:"legacy"})
]);
const ORIGIN_BY_FAMILY = Object.freeze({
  humanoid:"A memory from before enlistment resurfaces, revealing why this hero chose the Concordance.",
  dragon:"An ancestral sky-roost answers the dragon's call and reveals a fragment of its first oath.",
  winged:"A lost flight-song returns, carrying the memory of a guardian who vanished beyond the clouds.",
  quadruped:"A trail of ancient scent-marks leads to the creature's forgotten pack or herd.",
  serpentine:"A sealed coil-script reveals the lineage's duty to guard a passage between realms.",
  aquatic:"A deep-current vision recalls the creature's place in an old covenant beneath the waves.",
  insectoid:"A dormant chitin-memory awakens, exposing the purpose of the lineage's first molt.",
  golem:"A pulse from the maker's forge restores a fragment of the construct's original directive.",
  spirit:"A drifting soul-light recalls the promise that bound this spirit to the living realms."
});
const CONVICTION_BY_CAMPAIGN = Object.freeze({
  light:"Choose what must be protected when duty, mercy and the safety of the Seven Realms conflict.",
  dark:"Choose what must be conquered, what should be spared, and what price your ambition will demand."
});
export function getV3PersonalCampaign({campaign="light",character={},completedChapters=[]}={}) {
  const side=campaign==="dark"?"dark":"light";
  const lineage=String(character.variant||character.species||"human").slice(0,48);
  const family=String(character.speciesFamily||"").toLowerCase();
  const origin=ORIGIN_BY_FAMILY[family]||ORIGIN_BY_FAMILY.humanoid;
  const chapters=CAMPAIGN_CHAPTERS.map(chapter=>({
    id:chapter.id,title:chapter.title,order:chapter.order,
    description:chapter.kind==="origin"?origin:chapter.kind==="decision"?CONVICTION_BY_CAMPAIGN[side]:"Define the legacy this character leaves in the shared history of the Seven Realms.",
    status:completedChapters.includes(chapter.id)?"complete":completedChapters.length===chapter.order-1?"available":"locked",choices:({origin:[{id:"protect-roots",label:"Protect the homeland"},{id:"seek-truth",label:"Uncover the forgotten truth"}],conviction:[{id:"mercy-first",label:"Choose mercy where possible"},{id:"unyielding-duty",label:"Put duty before mercy"}],legacy:[{id:"restore-realms",label:"Restore what was broken"},{id:"forge-unity",label:"Forge a new concord"}]})[chapter.id]
  }));
  return {campaign:side,lineage,characterName:String(character.name||"Unnamed Hero").slice(0,24),chapters};
}
export function validateV3PersonalCampaignAdvance({campaign,completedChapters=[],chapterId,verifiedVictory=false}={}) {
  const side=campaign==="dark"?"dark":campaign==="light"?"light":null;
  if(!side)return {ok:false,error:"A valid Light or Dark campaign identity is required."};
  const next=CAMPAIGN_CHAPTERS.find(item=>item.order===completedChapters.length+1);
  if(!next||next.id!==chapterId)return {ok:false,error:"Complete personal campaign chapters in order."};
  if(!verifiedVictory)return {ok:false,error:"A verified mission victory is required to advance this personal campaign."};
  return {ok:true,chapterId:next.id,chapterNumber:next.order};
}
export function normalizeV3RelationshipBond(value) {
  return Math.max(0,Math.min(100,Math.floor(Number(value)||0)));
}
export function validateV3RelationshipBond({slotA,slotB,existingBond=0,verifiedTogether=false}={}) {
  const a=Number(slotA),b=Number(slotB);
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||a>3||b<1||b>3||a===b)return {ok:false,error:"Choose two different valid character slots."};
  if(!verifiedTogether)return {ok:false,error:"Both characters must appear together in a verified mission victory."};
  const current=normalizeV3RelationshipBond(existingBond);
  if(current>=100)return {ok:false,error:"This character bond has reached its maximum."};
  return {ok:true,slotA:Math.min(a,b),slotB:Math.max(a,b),bond:Math.min(100,current+5),increase:Math.min(5,100-current)};
}
