import test from "node:test";
import assert from "node:assert/strict";
import {
  V2_WORLD_EVENT_PHASES, initializeV2SharedWorldEvent, normalizeV2SharedWorldEvent, advanceV2SharedWorldEvent,
  recordV2WorldEventContribution, completeV2SharedWorldEvent,
  getV2WorldEventContribution, getV2WorldEventBonusReward
} from "../worker/src/v2-world-events.js";

const base = () => initializeV2SharedWorldEvent({
  key: "2026-12", id: "starlit-concordance", missionId: "aether-02",
  endsAt: Date.parse("2027-01-01T00:00:00.000Z"),
  reward: { xp: 60, wood: 2, stone: 1, essence: 2 }
}, Date.parse("2026-12-13T12:00:00.000Z"));

test("shared event phase schedule advances from one authoritative timeline", () => {
  const start = Date.parse("2026-12-13T12:00:00.000Z");
  let event = base();
  assert.equal(event.phase, "scouting");
  for (let index = 1; index < V2_WORLD_EVENT_PHASES.length; index++) {
    event = advanceV2SharedWorldEvent(event, start + V2_WORLD_EVENT_PHASES.slice(0,index).reduce((sum,p)=>sum+p.durationMs,0));
    assert.equal(event.phase, V2_WORLD_EVENT_PHASES[index].id);
  }
  const unchanged = advanceV2SharedWorldEvent(event, start + 1);
  assert.equal(unchanged, event);
});

test("missed phase alarms catch up without skipping or reversing event phases", () => {
  const start = Date.parse("2026-12-13T12:00:00.000Z");
  const event = advanceV2SharedWorldEvent(base(), start + 20 * 60_000);
  assert.equal(event.phase, "reporting");
  assert.equal(event.phaseIndex, 4);
});

test("contribution ledger records weighted objective and combat participation", () => {
  let event = base();
  event = recordV2WorldEventContribution(event, "player-a", "contact");
  event = recordV2WorldEventContribution(event, "player-a", "bossDamage", 25);
  event = recordV2WorldEventContribution(event, "player-b", "collect");
  assert.deepEqual(event.participants, ["player-a", "player-b"]);
  assert.equal(event.contributions["player-a"].score, 52);
  assert.equal(event.contributions["player-a"].actions.bossDamage, 25);
  assert.equal(event.contributions["player-b"].score, 2);
  assert.equal(recordV2WorldEventContribution(event, "player-a", "not-an-action"), event);
});

test("only contributors to completed shared events qualify for the event reward", () => {
  let event = base();
  event = recordV2WorldEventContribution(event, "player-a", "report");
  assert.equal(getV2WorldEventContribution(event, "player-a"), null);
  event = completeV2SharedWorldEvent(event, Date.now());
  assert.equal(getV2WorldEventContribution(event, "player-a").score, 3);
  assert.equal(getV2WorldEventContribution(event, "player-b"), null);
  assert.deepEqual(getV2WorldEventBonusReward(event), { xp: 15, wood: 1, stone: 1, essence: 1 });
  assert.equal(recordV2WorldEventContribution(event, "player-b", "bossDamage"), event);
});

test("event phase closes exactly at its UTC monthly deadline",()=>{
  const event=base();
  const closed=advanceV2SharedWorldEvent(event,event.endsAt);
  assert.equal(closed.phase,"closed");
  assert.equal(closed.nextPhaseAt,0);
  assert.equal(closed.closedAt,event.endsAt);
});

test("legacy persisted event snapshots normalize their phase clock and do not award room presence",()=>{
  const legacy={key:"2026-12",id:"starlit-concordance",missionId:"aether-02",phase:"trial",progress:2,participants:["player-a"],startedAt:1000,endsAt:Date.now()+600000,reward:{xp:60}};
  const normalized=normalizeV2SharedWorldEvent(legacy,5000,false);
  assert.equal(normalized.phase,"trial");
  assert.equal(normalized.phaseIndex,1);
  assert.ok(normalized.nextPhaseAt>5000);
  assert.deepEqual(normalized.participants,[]);
  assert.deepEqual(normalized.contributions,{});
  const completed=normalizeV2SharedWorldEvent({...legacy,phase:"completed"},5000,false);
  assert.equal(completed.completed,true);
  assert.equal(completed.phase,"reporting");
  assert.equal(completed.nextPhaseAt,0);
});

test("contributions and shared rewards stop at the monthly event deadline",()=>{
  let event=base();
  const afterEnd=event.endsAt+1;
  assert.equal(recordV2WorldEventContribution(event,"late-player","report",1,afterEnd),event);
  const expired=completeV2SharedWorldEvent(event,afterEnd);
  assert.equal(expired.completed,false);
  assert.equal(expired.phase,"closed");
  assert.equal(getV2WorldEventContribution(expired,"late-player"),null);
});
