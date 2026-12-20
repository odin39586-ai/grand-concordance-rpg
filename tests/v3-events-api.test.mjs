import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Events } from "../worker/src/v3-events-api.js";

test("seasonal event board exposes shared guardian health and account contribution",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",title:"Frostbound Convergence",starts_at:now-86400000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03",reward:{id:"seasonal-token",quantity:10,gold:200}})};
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};return null;},async all(){if(sql.includes("FROM v3_named_events"))return {results:[event]};if(sql.includes("FROM v3_event_claims"))return {results:[]};if(sql.includes("FROM v3_event_spectacles"))return {results:[{event_id:event.event_id,boss_id:"frost-guardian",boss_name:"Frostbound Titan",realm_id:"frost",max_health:10000,health:6200,phase:2,status:"active",started_at:event.starts_at}]};if(sql.includes("FROM v3_event_spectacle_contributions"))return {results:[{event_id:event.event_id,damage:300}]};if(sql.includes("FROM v3_event_cosmetic_unlocks"))return {results:[]};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(){return [];}};
 const request=new Request("https://game.test/api/v3/events");
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"event-player"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.events[0].spectacle.bossName,"Frostbound Titan");
 assert.equal(data.events[0].spectacle.health,6200);
 assert.equal(data.events[0].spectacle.phase,2);
 assert.equal(data.events[0].spectacle.contributedDamage,300);
});
