/* Gamepad adapter for the top-down field. Uses the standard browser Gamepad API. */
(() => {
  'use strict';
  function createGamepadInput(getGamepads) {
    const previous = new Map();
    const deadzone = value => Math.abs(value) < 0.18 ? 0 : Math.max(-1, Math.min(1, value));
    function poll() {
      const pads = typeof getGamepads === 'function' ? getGamepads() : [];
      const pad = Array.from(pads || []).find(item => item && item.connected !== false);
      if (!pad) { previous.clear(); return {x:0,y:0,sprint:false,pressed:[],connected:false}; }
      const axisX=deadzone(Number(pad.axes?.[0])||0),axisY=deadzone(Number(pad.axes?.[1])||0);
      const button=index=>!!pad.buttons?.[index]?.pressed;
      const dpadX=(button(15)?1:0)-(button(14)?1:0),dpadY=(button(13)?1:0)-(button(12)?1:0);
      const x=Math.abs(axisX)>=Math.abs(dpadX)?axisX:dpadX,y=Math.abs(axisY)>=Math.abs(dpadY)?axisY:dpadY;
      const mapping={attack:0,interact:1,ability:2,tonic:3,guard:4,dodge:5,revive:6},pressed=[];
      for(const [action,index] of Object.entries(mapping)){const down=button(index),wasDown=previous.get(index)===true;if(down&&!wasDown)pressed.push(action);previous.set(index,down);}
      return {x,y,sprint:button(10)||button(7),pressed,connected:true};
    }
    return {poll};
  }
  const api={createGamepadInput};
  if(typeof window!=='undefined')window.gc2dGamepad=createGamepadInput(()=>navigator.getGamepads?.()||[]);
  if(typeof globalThis!=='undefined')globalThis.GC2DGamepad=api;
})();
