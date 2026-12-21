import test from "node:test";
import assert from "node:assert/strict";
import { handleV3CraftingEconomy } from "../worker/src/v3-crafting-economy-api.js";

const headers={},user={id:"seller-1",username:"Seller"};
function request(body){return new Request("https://game.test/api/v3/crafting/market/list",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function makeDb({prior=null,afterBatchPrior=null,batchChanges=[1,1]}={}){
 const calls=[];let listingLookups=0;
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_crafting_market_listings WHERE seller_user_id=? AND request_key=?"))return listingLookups++===0?prior:afterBatchPrior;return null;},async run(){calls.push({sql,args:q.args});return {meta:{changes:1}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return batchChanges.map(changes=>({meta:{changes}}));}};
}
const valid={materialId:"ore",grade:"rare",quantity:2,requestId:"marketlist_retry_001",price:{wood:5,stone:0,essence:2}};

test("market listing requires a replay key",async()=>{
 const DB=makeDb();
 const response=await handleV3CraftingEconomy(request({...valid,requestId:""}),{DB},new URL("https://game.test/api/v3/crafting/market/list"),user,headers);
 assert.equal(response.status,400);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_gathering_materials")),false);
});

test("new market listings atomically debit escrowed materials and store the replay key",async()=>{
 const DB=makeDb();
 const response=await handleV3CraftingEconomy(request(valid),{DB},new URL("https://game.test/api/v3/crafting/market/list"),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.listing.materialId,"ore");
 const debit=DB.calls.find(call=>call.sql.startsWith("UPDATE v3_gathering_materials"));
 const insert=DB.calls.find(call=>call.sql.includes("INSERT OR IGNORE INTO v3_crafting_market_listings"));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_crafting_market_listings/);
 assert.equal(debit.args[7],valid.requestId);
 assert.match(insert.sql,/request_key/);
 assert.equal(insert.args[9],valid.requestId);
});

test("a retried market listing returns the original listing without a second material debit",async()=>{
 const prior={id:"market-original",material_id:"ore",grade:"rare",quantity:2,price_wood:5,price_stone:0,price_essence:2,status:"open"};
 const DB=makeDb({prior});
 const response=await handleV3CraftingEconomy(request(valid),{DB},new URL("https://game.test/api/v3/crafting/market/list"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyListed,true);
 assert.equal(data.listing.id,"market-original");
 assert.equal(data.listing.price.essence,2);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_gathering_materials")),false);
});

test("a duplicate request key discovered after the atomic batch returns the original listing",async()=>{
 const prior={id:"market-race",material_id:"ore",grade:"rare",quantity:2,price_wood:5,price_stone:0,price_essence:2,status:"open"};
 const DB=makeDb({batchChanges:[0,0],afterBatchPrior:prior});
 const response=await handleV3CraftingEconomy(request(valid),{DB},new URL("https://game.test/api/v3/crafting/market/list"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyListed,true);
 assert.equal(data.listing.id,"market-race");
});
