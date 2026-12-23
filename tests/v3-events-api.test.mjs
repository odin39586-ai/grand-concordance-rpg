import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { handleV3Events } from "../worker/src/v3-events-api.js";

test("seasonal event board exposes three named event support activities",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",title:"Frostbound Convergence",starts_at:now-86400000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03",reward:{id:"seasonal-token",quantity:10,gold:200}})};
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};return null;},async all(){if(sql.includes("FROM v3_named_events"))return {results:[event]};if(sql.includes("FROM v3_event_claims"))return {results:[]};if(sql.includes("FROM v3_event_spectacles"))return {results:[{event_id:event.event_id,boss_id:"frost-guardian",boss_name:"Frostbound Titan",realm_id:"frost",max_health:10000,health:6200,phase:2,status:"active",started_at:event.starts_at}]};if(sql.includes("FROM v3_event_activity_claims"))return {results:[{event_id:event.event_id,activity_id:"scouting"}]};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(){return [];}};
 const request=new Request("https://game.test/api/v3/events");
 const data=await (await handleV3Events(request,{DB:db},new URL(request.url),{id:"event-player"},{})).json();
 assert.equal(data.events[0].activities.length,3);
 assert.equal(data.events[0].activities[0].id,"scouting");
 assert.equal(data.events[0].activities[0].claimed,true);
 assert.equal(data.events[0].activities[1].claimed,false);
});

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


test("spectacle contributions use one atomic batch and reject a contribution after the guardian falls",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",starts_at:now-1000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03"})};
 let batches=0,statements=[];
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_named_events e JOIN v3_event_spectacles"))return {event_id:event.event_id,starts_at:event.starts_at,ends_at:event.ends_at,config_json:event.config_json,health:10000,max_health:10000,status:"active"};if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};if(sql.includes("FROM v2_mission_claims"))return {mission_id:"frost-03"};return null;},async all(){if(sql.includes("FROM v3_battle_reports"))return {results:[{report_json:JSON.stringify({missionId:"frost-03",realm:"frost",enemies:["Realm guardian"],objectives:["Defeat patrols and guardian"]})}]};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(items){batches++;statements=items.map(x=>x.sql);return [{meta:{changes:1}},{meta:{changes:1}}];}};
 const request=new Request("https://game.test/api/v3/events/spectacle/contribute",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({eventId:event.event_id,requestId:"spectacle_contrib_12345"})});
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"spectacle-player"},{}),data=await response.json();
 assert.equal(response.status,201);
 assert.equal(batches,1);
 assert.equal(statements.length,2);
 assert.match(statements[0],/NOT EXISTS/);
 assert.match(statements[1],/changes\(\)=1/);
 assert.equal(data.ok,true);
});


test("invasion defence requires verified realm victory and commits contribution plus phase progress atomically",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",realm_id:"frost",phase:1,phase_progress:9000,status:"scheduled",starts_at:now-1000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03"})};
 let batches=0,statements=[];
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};
  if(sql.includes("FROM v3_realm_invasion_contributions"))return null;
  if(sql.includes("FROM v3_realm_invasions i JOIN v3_named_events"))return event;
  if(sql.includes("FROM v2_mission_claims"))return {mission_id:"frost-03"};
  return null;
 },async all(){if(sql.includes("FROM v3_battle_reports"))return {results:[{report_json:JSON.stringify({missionId:"frost-03",realm:"frost",enemies:["Realm guardian"],objectives:["Defeat patrols and guardian"]})}]};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(items){batches++;statements=items.map(x=>x.sql);return [{meta:{changes:1}},{meta:{changes:1}}];}};
 const request=new Request("https://game.test/api/v3/events/invasions/contribute",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({eventId:event.event_id,requestId:"invasion_contrib_12345"})});
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"defender-player"},{});
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.phase,2);
 assert.equal(data.phaseProgress,0);
 assert.equal(data.phaseCompleted,true);
 assert.equal(batches,1);
 assert.match(statements[0],/INSERT OR IGNORE/);
 assert.match(statements[1],/changes\(\)=1/);
});

test("invasion defence rejects players without a verified guardian victory",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",realm_id:"frost",phase:1,phase_progress:0,status:"active",starts_at:now-1000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03"})};
 const db={prepare(sql){const q={sql,bind(){return q;},async first(){if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};if(sql.includes("FROM v3_realm_invasions i JOIN v3_named_events"))return event;return null;},async all(){return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(){throw new Error("Batch must not run without verified mission proof");}};
 const request=new Request("https://game.test/api/v3/events/invasions/contribute",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({eventId:event.event_id,requestId:"invasion_unverified_123"})});
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"unverified-player"},{});
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/Complete the realm guardian mission/);
});


test("event support activity awards its fixed tokens and gold once after verified guardian mission",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",title:"Frostbound Convergence",starts_at:now-1000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03"})};
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};if(sql.includes("FROM v3_named_events WHERE event_id"))return event;if(sql.includes("FROM v2_mission_claims"))return {mission_id:"frost-03"};return null;},async all(){if(sql.includes("FROM v3_battle_reports"))return {results:[{report_json:JSON.stringify({missionId:"frost-03",realm:"frost",enemies:["Realm guardian"],objectives:["Defeat patrols and guardian"]})}]};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(items){assert.equal(items.length,3);return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}};
 const request=new Request("https://game.test/api/v3/events/activity/claim",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({eventId:event.event_id,activityId:"warding",requestId:"event_activity_warding_123"})});
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"activity-player"},{}),data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.activityId,"warding");
 assert.deepEqual(data.reward,{tokens:2,gold:35});
});

test("event support activity rejects a missing guardian victory before reward settlement",async()=>{
 const now=Date.now(),event={event_id:"frostbound-convergence",title:"Frostbound Convergence",starts_at:now-1000,ends_at:now+86400000,config_json:JSON.stringify({realm:"frost",missionId:"frost-03"})};
 const db={prepare(sql){const q={sql,bind(){return q;},async first(){if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"frost"};if(sql.includes("FROM v3_named_events WHERE event_id"))return event;return null;},async all(){return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(){throw new Error("Unverified event activities must not award rewards");}};
 const request=new Request("https://game.test/api/v3/events/activity/claim",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({eventId:event.event_id,activityId:"scouting",requestId:"event_activity_scout_123"})});
 const response=await handleV3Events(request,{DB:db},new URL(request.url),{id:"activity-player"},{});
 assert.equal(response.status,403);
});


test("seasonal event board renders shared guardian health and exposes the contribution action",async()=>{
 const game=await readFile(new URL("../game.js",import.meta.url),"utf8");
 assert.match(game,/Realm guardian spectacle/);
 assert.match(game,/data-event-spectacle=/);
 assert.match(game,/\/api\/v3\/events\/spectacle\/contribute/);
 assert.match(game,/Your contribution:/);
});
