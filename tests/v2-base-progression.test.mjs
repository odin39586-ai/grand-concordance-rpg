import test from "node:test";
import assert from "node:assert/strict";
import {V2_CRAFT_RECIPES} from "../worker/src/v2-world.js";
import {getV2OutpostUpgradeCost} from "../worker/src/v2-base-progression.js";

test("all twenty-three equipment recipes have valid server-owned costs and power",()=>{
 const recipes=Object.entries(V2_CRAFT_RECIPES);
 assert.equal(recipes.length,23);
 for(const [id,recipe] of recipes){assert.ok(id.length>0);assert.ok(recipe.name&&recipe.slot);for(const material of ["wood","stone","essence"])assert.ok(Number.isInteger(recipe[material])&&recipe[material]>=0);assert.ok(Number.isFinite(recipe.power)&&recipe.power>0);assert.ok((recipe.minBaseLevel||3)>=1&&(recipe.minBaseLevel||3)<=12);}
});

test("advanced masterwork recipes are gated behind their corresponding outpost tiers",()=>{
 const expected={"verdant-heartwood-staff":9,"pyraxis-embercrown":10,"tidemarch-abyssal-mail":10,"skyrend-tempest-lance":11,"umbral-eclipse-mantle":11,"frostbound-glacier-heart":12,"concordance-sevenfold-circlet":12};
 for(const [id,level] of Object.entries(expected))assert.equal(V2_CRAFT_RECIPES[id].minBaseLevel,level);
});

test("upgrade costs are available for each level before the maximum and no further",()=>{for(let level=1;level<12;level++)assert.ok(getV2OutpostUpgradeCost(level));assert.equal(getV2OutpostUpgradeCost(12),null);});
