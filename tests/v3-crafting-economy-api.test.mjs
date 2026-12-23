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


const buyer={id:"buyer-1",username:"Buyer"};
const marketListing={id:"market-12345678-1234-1234-1234-123456789abc",seller_user_id:"seller-1",material_id:"ore",grade:"rare",quantity:3,price_wood:5,price_stone:2,price_essence:1,status:"open"};
function purchaseRequest(body){return new Request("https://game.test/api/v3/crafting/market/buy",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function makePurchaseDb({priorSequence=[null],listing=marketListing,batchChanges=[1,1,1,1,1],batchError=null}={}){
 const calls=[];let priorReads=0;
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_market_purchase_requests WHERE buyer_user_id=? AND request_id=?"))return priorSequence[priorReads++]||null;if(sql.includes("FROM v3_crafting_market_listings WHERE id=? AND status='open'"))return listing;return null;},async run(){calls.push({sql,args:q.args});return {meta:{changes:1}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));if(batchError)throw batchError;return batchChanges.map(changes=>({meta:{changes}}));}};
}
const purchaseBody={listingId:marketListing.id,requestId:"marketbuy_retry_001"};
const priorPurchase={listing_id:marketListing.id,result_json:JSON.stringify({ok:true,listingId:marketListing.id,buyerUserId:buyer.id,materialId:"ore",grade:"rare",quantity:3,purchasedAt:123})};

test("market purchase debit atomically checks the request key and seller wallet",async()=>{
 const DB=makePurchaseDb();
 const response=await handleV3CraftingEconomy(purchaseRequest(purchaseBody),{DB},new URL("https://game.test/api/v3/crafting/market/buy"),buyer,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.listingId,marketListing.id);
 const debit=DB.calls.find(call=>call.sql.startsWith("UPDATE v2_world_resources SET wood=wood-?"));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_market_purchase_requests WHERE buyer_user_id=\? AND request_id=\?\)/);
 assert.match(debit.sql,/EXISTS\(SELECT 1 FROM v2_world_resources WHERE user_id=\?\)/);
 assert.deepEqual(debit.args.slice(9),[buyer.id,purchaseBody.requestId,"seller-1"]);
});

test("a concurrent retry of the same market purchase returns its stored result without a second debit",async()=>{
 const DB=makePurchaseDb({priorSequence:[null,priorPurchase],batchChanges:[0,0,0,0,0]});
 const response=await handleV3CraftingEconomy(purchaseRequest(purchaseBody),{DB},new URL("https://game.test/api/v3/crafting/market/buy"),buyer,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.listingId,marketListing.id);
 assert.equal(DB.calls.filter(call=>call.sql.startsWith("UPDATE v2_world_resources SET wood=wood-?")).length,1);
});

test("a market purchase request key cannot be reused for a different listing",async()=>{
 const other={...priorPurchase,listing_id:"market-abcdefab-cdef-abcd-efab-cdefabcdefab"};
 const DB=makePurchaseDb({priorSequence:[other]});
 const response=await handleV3CraftingEconomy(purchaseRequest({...purchaseBody,listingId:marketListing.id}),{DB},new URL("https://game.test/api/v3/crafting/market/buy"),buyer,headers);
 assert.equal(response.status,409);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v2_world_resources SET wood=wood-?")),false);
});

test("a market purchase batch uniqueness race replays the completed request when it exists",async()=>{
 const DB=makePurchaseDb({priorSequence:[null,priorPurchase],batchError:new Error("UNIQUE constraint failed: v3_market_purchase_requests.buyer_user_id, v3_market_purchase_requests.request_id")});
 const response=await handleV3CraftingEconomy(purchaseRequest(purchaseBody),{DB},new URL("https://game.test/api/v3/crafting/market/buy"),buyer,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.listingId,marketListing.id);
});


const refiner={id:"refiner-1",username:"Refiner"};
function refineRequest(body){return new Request("https://game.test/api/v3/crafting/refine",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function makeRefineDb({priorSequence=[null],batchChanges=[2,1,1,1]}={}){
 const calls=[];let priorReads=0;
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"verdant"};if(sql.includes("FROM v3_crafting_station_visits"))return {ok:1};if(sql.includes("FROM v3_profession_progress"))return {profession_rank:2,xp:100};if(sql.includes("FROM v3_refining_requests WHERE user_id=? AND request_id=?"))return priorSequence[priorReads++]||null;return null;},async run(){calls.push({sql,args:q.args});return {meta:{changes:1}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return batchChanges.map(changes=>({meta:{changes}}));}};
}
const refineBody={recipeId:"brew-herbal-concentrate",requestId:"refine_multi_001"};
const priorRefine={recipe_id:"brew-herbal-concentrate",result_json:JSON.stringify({ok:true,requestId:refineBody.requestId,recipeId:refineBody.recipeId,output:{id:"herbal-concentrate",grade:"rare",quantity:1}})};

test("multi-input refining gates the output on all consumed material rows",async()=>{
 const DB=makeRefineDb();
 const response=await handleV3CraftingEconomy(refineRequest(refineBody),{DB},new URL("https://game.test/api/v3/crafting/refine"),refiner,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.recipeId,"brew-herbal-concentrate");
 const consume=DB.calls.find(call=>call.sql.startsWith("UPDATE v3_gathering_materials SET quantity=quantity-(CASE"));
 assert.match(consume.sql,/NOT EXISTS\(SELECT 1 FROM v3_refining_requests WHERE user_id=\? AND request_id=\?\)/);
 assert.deepEqual(consume.args.slice(-2),[refiner.id,refineBody.requestId]);
 const output=DB.calls.find(call=>call.sql.startsWith("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at)"));
 assert.match(output.sql,/WHERE changes\(\)=\?/);
 assert.equal(output.args.at(-1),2);
});

test("multi-input refining does not produce output when only one input row was consumed",async()=>{
 const DB=makeRefineDb({batchChanges:[1,0,0,0]});
 const response=await handleV3CraftingEconomy(refineRequest(refineBody),{DB},new URL("https://game.test/api/v3/crafting/refine"),refiner,headers);
 assert.equal(response.status,409);
});

test("a concurrent refining retry replays the completed result",async()=>{
 const DB=makeRefineDb({priorSequence:[null,priorRefine],batchChanges:[0,0,0,0]});
 const response=await handleV3CraftingEconomy(refineRequest(refineBody),{DB},new URL("https://game.test/api/v3/crafting/refine"),refiner,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.recipeId,"brew-herbal-concentrate");
});

test("a refining request key cannot be reused for a different recipe",async()=>{
 const DB=makeRefineDb({priorSequence:[{...priorRefine,recipe_id:"weave-sailcloth"}]});
 const response=await handleV3CraftingEconomy(refineRequest(refineBody),{DB},new URL("https://game.test/api/v3/crafting/refine"),refiner,headers);
 assert.equal(response.status,409);
});


test("crafting station catalogue includes all seven realms and four frontier workshops",async()=>{
 const DB={prepare(sql){return {bind(){return this;},async first(){return {realm_id:"pyra"};},async all(){return {results:[]};}};}};
 const response=await handleV3CraftingEconomy(new Request("https://game.test/api/v3/crafting/stations"),{DB},new URL("https://game.test/api/v3/crafting/stations"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.stations.length,12);
 assert.deepEqual([...new Set(data.stations.map(station=>station.realm))].sort(),["aether","frost","pyra","sky","tide","umbra","verdant"]);
 assert.ok(data.stations.find(station=>station.id==="pyra-forge"&&station.available));
 assert.ok(data.refiningRecipes.some(recipe=>recipe.id==="shape-worldroot-plank"&&recipe.realm==="frost"));
});

test("frontier refining recipes are locked to their matching realm and visited station",async()=>{
 const calls=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v2_realm_exploration"))return {realm_id:"sky"};if(sql.includes("FROM v3_crafting_station_visits"))return {ok:1};if(sql.includes("FROM v3_profession_progress"))return {profession_rank:4,xp:300};return null;}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}};
 const body={recipeId:"distill-stormglass-essence",requestId:"phase8frontierrefine01"};
 const response=await handleV3CraftingEconomy(refineRequest(body),{DB},new URL("https://game.test/api/v3/crafting/refine"),refiner,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.output.id,"realm-essence");
 assert.equal(data.output.grade,"epic");
 assert.ok(calls.some(call=>call.sql.includes("v3_refining_requests")));
});
