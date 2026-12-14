import test from "node:test";
import assert from "node:assert/strict";
import {
  getV2SeasonalModifier,
  getV2SeasonalFestival,
  getV2HolidayEvents,
  getV2RecurringOperationPeriods
} from "../worker/src/v2-seasonal.js";

test("season keys remain stable across the December-to-February winter boundary", () => {
  const december = getV2SeasonalModifier("2026-12-31T23:59:59.999Z");
  const january = getV2SeasonalModifier("2027-01-01T00:00:00.000Z");
  const february = getV2SeasonalModifier("2027-02-28T23:59:59.999Z");
  const march = getV2SeasonalModifier("2027-03-01T00:00:00.000Z");

  assert.equal(december.seasonKey, "2026-winter");
  assert.equal(january.seasonKey, "2026-winter");
  assert.equal(february.seasonKey, "2026-winter");
  assert.equal(march.seasonKey, "2027-spring");
  assert.equal(december.eventKey, "2026-12");
  assert.equal(january.eventKey, "2027-01");
});

test("monthly event windows use UTC month boundaries and retain distinct event identities", () => {
  const before = getV2SeasonalModifier("2026-12-31T23:59:59.999Z");
  const after = getV2SeasonalModifier("2027-01-01T00:00:00.000Z");

  assert.equal(before.event.startAt, Date.parse("2026-12-01T00:00:00.000Z"));
  assert.equal(before.event.endAt, Date.parse("2027-01-01T00:00:00.000Z"));
  assert.equal(after.event.startAt, Date.parse("2027-01-01T00:00:00.000Z"));
  assert.notEqual(before.event.id, after.event.id);
  assert.notEqual(before.eventKey, after.eventKey);
});

test("seasonal festivals are active for exactly the first seven UTC days", () => {
  const start = getV2SeasonalFestival("2027-03-01T00:00:00.000Z");
  const lastMoment = getV2SeasonalFestival("2027-03-07T23:59:59.999Z");
  const ended = getV2SeasonalFestival("2027-03-08T00:00:00.000Z");

  assert.equal(start.id, "verdant-awakening");
  assert.equal(start.active, true);
  assert.equal(lastMoment.active, true);
  assert.equal(ended.active, false);
  assert.equal(start.startAt, Date.parse("2027-03-01T00:00:00.000Z"));
  assert.equal(start.endAt, Date.parse("2027-03-08T00:00:00.000Z"));
  assert.equal(start.requirements.missions, 3);
  assert.equal(start.requirements.realms, 2);
});

test("festival recovery keeps the same account claim period throughout its season", () => {
  const earlyWinter = getV2SeasonalFestival("2026-12-02T12:00:00.000Z");
  const lateWinter = getV2SeasonalFestival("2027-02-20T12:00:00.000Z");

  assert.equal(earlyWinter.active, true);
  assert.equal(lateWinter.active, false);
  assert.equal(earlyWinter.seasonKey, "2026-winter");
  assert.equal(lateWinter.seasonKey, "2026-winter");
  assert.equal(earlyWinter.id, lateWinter.id);
  assert.deepEqual(earlyWinter.reward, lateWinter.reward);
});

test("annual holidays expose current and next year with exact UTC claim windows", () => {
  const events = getV2HolidayEvents("2026-11-12T00:00:00.000Z");
  const remembrance = events.find(event => event.id === "first-watch-remembrance" && event.year === 2026);
  const nextFounding = events.find(event => event.id === "concordance-founding" && event.year === 2027);
  const nextLongNight = events.find(event => event.id === "long-night-eve" && event.year === 2027);

  assert.ok(remembrance);
  assert.equal(remembrance.active, true);
  assert.equal(remembrance.startAt, Date.parse("2026-11-11T00:00:00.000Z"));
  assert.equal(remembrance.endAt, Date.parse("2026-11-14T00:00:00.000Z"));
  assert.ok(nextFounding);
  assert.equal(nextFounding.startAt, Date.parse("2027-07-04T00:00:00.000Z"));
  assert.ok(nextLongNight);
  assert.equal(nextLongNight.startAt, Date.parse("2027-12-21T00:00:00.000Z"));
  assert.equal(new Set(events.map(event => event.key)).size, events.length);
});

test("holiday windows close at the exact UTC end and past events remain available for recovery", () => {
  const lastMoment = getV2HolidayEvents("2026-11-13T23:59:59.999Z")
    .find(event => event.id === "first-watch-remembrance" && event.year === 2026);
  const after = getV2HolidayEvents("2026-11-14T00:00:00.000Z")
    .find(event => event.id === "first-watch-remembrance" && event.year === 2026);

  assert.equal(lastMoment.active, true);
  assert.equal(after.active, false);
  assert.equal(after.key, lastMoment.key);
  assert.deepEqual(after.reward, lastMoment.reward);
  assert.deepEqual(after.requirements, lastMoment.requirements);
});

test("daily operations roll over at UTC midnight and use date-specific keys", () => {
  const before = getV2RecurringOperationPeriods("2026-12-31T23:59:59.999Z");
  const after = getV2RecurringOperationPeriods("2027-01-01T00:00:00.000Z");

  assert.equal(before.daily.key, "2026-12-31");
  assert.equal(after.daily.key, "2027-01-01");
  assert.equal(before.daily.endAt, after.daily.startAt);
  assert.equal(after.daily.endAt - after.daily.startAt, 86400000);
  assert.equal(after.daily.requirements.missions, 1);
});

test("weekly operations use ISO weeks beginning Monday, including year rollover", () => {
  const friday = getV2RecurringOperationPeriods("2027-01-01T12:00:00.000Z");
  const monday = getV2RecurringOperationPeriods("2027-01-04T00:00:00.000Z");

  assert.equal(friday.weekly.key, "2026-W53");
  assert.equal(friday.weekly.startAt, Date.parse("2026-12-28T00:00:00.000Z"));
  assert.equal(friday.weekly.endAt, Date.parse("2027-01-04T00:00:00.000Z"));
  assert.equal(monday.weekly.key, "2027-W01");
  assert.equal(monday.weekly.startAt, friday.weekly.endAt);
  assert.deepEqual(friday.weekly.stages.map(stage => [stage.missions, stage.realms]), [[1,1],[3,2],[5,3]]);
});

test("all calendar helpers reject invalid dates rather than producing claim keys", () => {
  assert.throws(() => getV2SeasonalModifier("not-a-date"), TypeError);
  assert.throws(() => getV2SeasonalFestival("not-a-date"), TypeError);
  assert.throws(() => getV2HolidayEvents("not-a-date"), TypeError);
  assert.throws(() => getV2RecurringOperationPeriods("not-a-date"), TypeError);
});


test("monthly world event state is shared, time-bounded and starts with a clean contribution ledger",async()=>{
  const {createV2WorldEventState,getV2SeasonalModifier}=await import("../worker/src/v2-seasonal.js");
  const now=new Date("2026-12-13T12:00:00.000Z");
  const modifier=getV2SeasonalModifier(now);
  const state=createV2WorldEventState(modifier,now.getTime());
  assert.equal(state.key,"2026-12");
  assert.equal(state.missionId,modifier.event.missionId);
  assert.equal(state.phase,"scouting");
  assert.equal(state.progress,0);
  assert.deepEqual(state.participants,[]);
  assert.equal(state.startedAt,now.getTime());
  assert.equal(state.endsAt,Date.UTC(2027,0,1));
  assert.equal(createV2WorldEventState({},now.getTime()),null);
});
