import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../world2d-gamepad.js',import.meta.url),'utf8');
function adapter(getGamepads){const context={window:undefined};vm.runInNewContext(source,context);return context.GC2DGamepad.createGamepadInput(getGamepads);}
const plain=value=>JSON.parse(JSON.stringify(value));
function pad({axes=[0,0],buttons=[]}={}){return {connected:true,axes,buttons:Array.from({length:17},(_,i)=>({pressed:!!buttons[i]}))};}
test('analog movement applies a deadzone and clamps axis values',()=>{const input=adapter(()=>[pad({axes:[.1,-.8]})]);assert.deepEqual(plain(input.poll()),{x:0,y:-.8,sprint:false,pressed:[],connected:true});});
test('D-pad movement works alongside analog sticks',()=>{const input=adapter(()=>[pad({axes:[.3,0],buttons:{15:true}})]);assert.equal(input.poll().x,1);});
test('action buttons emit once per press and can be pressed again after release',()=>{let buttons={0:true,1:true};const input=adapter(()=>[pad({buttons})]);assert.deepEqual(plain(input.poll().pressed),['attack','interact']);assert.deepEqual(plain(input.poll().pressed),[]);buttons={};input.poll();buttons={0:true};assert.deepEqual(plain(input.poll().pressed),['attack']);});
test('sprint, disconnect and reconnect states are safe',()=>{let connected=true;const input=adapter(()=>connected?[pad({buttons:{10:true}})]:[]);assert.equal(input.poll().sprint,true);connected=false;assert.deepEqual(plain(input.poll()),{x:0,y:0,sprint:false,pressed:[],connected:false});});
