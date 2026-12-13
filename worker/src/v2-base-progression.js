// Shared server-side outpost economy rules. Keep every resource award and capacity check on this model.
export const V2_OUTPOST_MAX_LEVEL=12;
export const V2_OUTPOST_BASE_STORAGE=1000;
export const V2_OUTPOST_STORAGE_PER_LEVEL=250;
const UPGRADE_COSTS=Object.freeze([null,{wood:3,stone:2,essence:0},{wood:4,stone:3,essence:0},{wood:5,stone:4,essence:0},{wood:6,stone:5,essence:0},{wood:8,stone:6,essence:1},{wood:10,stone:7,essence:2},{wood:12,stone:9,essence:3},{wood:15,stone:12,essence:5},{wood:18,stone:14,essence:7},{wood:20,stone:17,essence:9},{wood:24,stone:20,essence:12}]);
export function getV2OutpostStorageCapacity(outposts=[]){return V2_OUTPOST_BASE_STORAGE+(Array.isArray(outposts)?outposts:[]).reduce((sum,outpost)=>{const raw=Number(outpost?.level),level=Number.isFinite(raw)?Math.max(1,Math.min(V2_OUTPOST_MAX_LEVEL,Math.floor(raw))):1;return sum+(level-1)*V2_OUTPOST_STORAGE_PER_LEVEL;},0);}
export function getV2OutpostUpgradeCost(currentLevel){const level=Math.floor(Number(currentLevel));if(!Number.isFinite(level)||level<1||level>=V2_OUTPOST_MAX_LEVEL)return null;const cost=UPGRADE_COSTS[level];return cost?{...cost}:null;}
export function getV2OutpostHourlyProduction(value){const raw=Number(value),level=Number.isFinite(raw)?Math.max(1,Math.min(V2_OUTPOST_MAX_LEVEL,Math.floor(raw))):1;if(level<6)return {wood:0,stone:0,essence:0};return {wood:(level>=9?2:1)+(level>=12?1:0),stone:(level>=8?1:0)+(level>=10?1:0)+(level>=12?1:0),essence:(level>=7?1:0)+(level>=11?1:0)+(level>=12?1:0)};}
