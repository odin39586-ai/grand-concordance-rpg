const VEHICLES = Object.freeze([
  { id: "terrafort-bastion-wagon", branches: ["Terrafort Legion"], type: "ground" },
  { id: "terrafort-stonebreaker", branches: ["Terrafort Legion"], type: "siege" },
  { id: "naval-tidecutter", branches: ["Naval Defence"], type: "ship" },
  { id: "naval-abyssal-skiff", branches: ["Naval Defence"], type: "underwater" },
  { id: "aerial-cloudgalleon", branches: ["Aerial Defence"], type: "airship" },
  { id: "aerial-stormwing", branches: ["Aerial Defence"], type: "flying-vessel" },
  { id: "dreadmarch-war-wagon", branches: ["Dreadmarch Covenant"], type: "ground" },
  { id: "abyssal-black-keel", branches: ["Abyssal Dominion"], type: "ship" },
  { id: "ebonwing-night-sailer", branches: ["Ebonwing Host"], type: "airship" },
  { id: "vanguard-concordant-escort", branches: ["Concordant Vanguard Corps"], type: "ground" },
  { id: "vanguard-aetherwing", branches: ["Concordant Vanguard Corps"], type: "airship" },
  { id: "eclipse-umbra-carriage", branches: ["Eclipse Directorate"], type: "ground" },
  { id: "eclipse-void-sloop", branches: ["Eclipse Directorate"], type: "ship" }
]);

export function getV3VehicleBlueprints(branch = null) {
  return VEHICLES.filter(item => !branch || item.branches.includes(String(branch))).map(item => ({ ...item, branches: [...item.branches] }));
}

export function validateV3VehicleOperation({ blueprintId, branch, specialistUnlocked = false }) {
  const blueprint = VEHICLES.find(item => item.id === String(blueprintId || ""));
  if (!blueprint) return { ok: false, error: "Unknown vehicle blueprint." };
  const selectedBranch=String(branch||"");
  if(!blueprint.branches.includes(selectedBranch))return {ok:false,error:"Your military branch is not authorized to operate this vehicle."};
  if(["Concordant Vanguard Corps","Eclipse Directorate"].includes(selectedBranch)&&!specialistUnlocked)return {ok:false,error:"Pass your specialist branch examination before operating its vehicles."};
  return {ok:true,blueprint:{...blueprint}};
}

export function normalizeV3Mount(value = {}) {
  return Object.freeze({ mountId: String(value.mountId || "").slice(0, 64), appearanceOnly: true, travelSpeedBonus: 0, combatBonus: 0, progressionBonus: 0 });
}

const TRAVEL_ROUTES=Object.freeze([
 {id:"aether-verdant-road",from:"aether",to:"verdant",vehicleTypes:["ground","siege"],durationMs:45000},
 {id:"verdant-aether-road",from:"verdant",to:"aether",vehicleTypes:["ground","siege"],durationMs:45000},
 {id:"aether-pyra-road",from:"aether",to:"pyra",vehicleTypes:["ground","siege"],durationMs:75000},
 {id:"pyra-aether-road",from:"pyra",to:"aether",vehicleTypes:["ground","siege"],durationMs:75000},
 {id:"aether-tide-crossing",from:"aether",to:"tide",vehicleTypes:["ship","underwater"],durationMs:90000},
 {id:"tide-aether-crossing",from:"tide",to:"aether",vehicleTypes:["ship","underwater"],durationMs:90000},
 {id:"aether-skyway",from:"aether",to:"sky",vehicleTypes:["airship","flying-vessel"],durationMs:90000},
 {id:"sky-aether-skyway",from:"sky",to:"aether",vehicleTypes:["airship","flying-vessel"],durationMs:90000},
 {id:"verdant-umbra-trail",from:"verdant",to:"umbra",vehicleTypes:["ground","siege"],durationMs:90000},
 {id:"umbra-verdant-trail",from:"umbra",to:"verdant",vehicleTypes:["ground","siege"],durationMs:90000},
 {id:"pyra-tide-passage",from:"pyra",to:"tide",vehicleTypes:["ship","underwater"],durationMs:120000},
 {id:"tide-pyra-passage",from:"tide",to:"pyra",vehicleTypes:["ship","underwater"],durationMs:120000},
 {id:"sky-frost-airway",from:"sky",to:"frost",vehicleTypes:["airship","flying-vessel"],durationMs:120000},
 {id:"frost-sky-airway",from:"frost",to:"sky",vehicleTypes:["airship","flying-vessel"],durationMs:120000},
 {id:"umbra-frost-shadow-route",from:"umbra",to:"frost",vehicleTypes:["airship","flying-vessel"],durationMs:150000},
 {id:"frost-umbra-shadow-route",from:"frost",to:"umbra",vehicleTypes:["airship","flying-vessel"],durationMs:150000},
 {id:"tide-frost-north-passage",from:"tide",to:"frost",vehicleTypes:["ship","underwater"],durationMs:150000},
 {id:"frost-tide-south-passage",from:"frost",to:"tide",vehicleTypes:["ship","underwater"],durationMs:150000}
]);
export function getV3TravelRoutes(fromRealm){return TRAVEL_ROUTES.filter(route=>route.from===String(fromRealm||"")).map(route=>({...route,vehicleTypes:[...route.vehicleTypes]}));}
export function validateV3TravelRoute({routeId,currentRealm,vehicleType}={}){
 const route=TRAVEL_ROUTES.find(item=>item.id===String(routeId||""));
 if(!route)return {ok:false,error:"Unknown travel route."};
 if(route.from!==String(currentRealm||""))return {ok:false,error:"Travel must begin in your current realm."};
 if(!route.vehicleTypes.includes(String(vehicleType||"")))return {ok:false,error:"This vehicle cannot operate the selected route."};
 return {ok:true,route:{...route,vehicleTypes:[...route.vehicleTypes]}};
}

const TRAVEL_EVENTS=Object.freeze([
 {id:"wayfarer-caravan",title:"A Wayfarer's Caravan",description:"A passing caravan shares news of changing conditions in the next realm."},
 {id:"storm-front",title:"A Shifting Front",description:"Unusual weather rolls across the route. Your crew records the change for future journeys."},
 {id:"lost-signal",title:"A Fading Signal",description:"A distant beacon briefly appears, then vanishes beyond the horizon."},
 {id:"old-waystone",title:"An Ancient Waystone",description:"Your vehicle passes a weathered waystone bearing the mark of an older Concordance."},
 {id:"patrol-crossing",title:"A Friendly Patrol",description:"A patrol from your side exchanges route intelligence and confirms the road ahead."},
 {id:"wildlife-migration",title:"Wildlife Migration",description:"A large migration crosses the route, revealing a rarely seen natural corridor."},
 {id:"distant-fortress",title:"A Distant Fortress",description:"A previously obscured fortress comes into view across the realm's skyline."}
]);
export function getV3TravelEvent({routeId="",requestId=""}={}){
 const key=String(routeId)+"|"+String(requestId);
 let hash=2166136261;
 for(let i=0;i<key.length;i++){hash^=key.charCodeAt(i);hash=Math.imul(hash,16777619);}
 const event=TRAVEL_EVENTS[(hash>>>0)%TRAVEL_EVENTS.length];
 return {...event,impact:"narrative-only"};
}
