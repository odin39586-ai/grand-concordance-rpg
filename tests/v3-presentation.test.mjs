import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../game.js", import.meta.url), "utf8");
const auth = readFileSync(new URL("../auth.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const sprites = readFileSync(new URL("../assets/sprites/character-roster.svg", import.meta.url), "utf8");

test("presentation controls live in the dedicated Settings screen", () => {
  assert.match(html, /data-view="settings"/);
  assert.match(html, /id="view-settings"/);
  for (const id of ["gc-audio-toggle", "gc-effects-toggle", "gc-motion-toggle"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing settings control " + id);
  }
  assert.doesNotMatch(html.slice(html.indexOf('<div class="top-actions">'), html.indexOf("</div>", html.indexOf('<div class="top-actions">'))), /gc-audio-toggle|gc-effects-toggle/);
});

test("music cannot start before a player chooses a campaign branch", () => {
  assert.match(game, /function gcStartAmbientAudio\(\)\{\s*if\(!state\.presentation\?\.sound\|\|!state\.character\?\.branchChosen\|\|!gcCurrentMusicBranch\(\)\)return/);
  assert.match(game, /function gcStopAmbientAudio\(\)/);
});

test("seasonal music follows the UTC second-half-of-month rule", () => {
  assert.match(game, /now\.getUTCMonth\(\),day=now\.getUTCDate\(\)/);
  assert.match(game, /const seasonal=day>=16/);
  for (const season of ["spring", "summer", "autumn", "winter"]) assert.ok(game.includes(season + ":{"));
  assert.match(game, /currentProfile\.key!==musicKey/);
});

test("the four primary military branches have distinct musical progressions", () => {
  const music = game.slice(game.indexOf("const GC_BRANCH_MUSIC"), game.indexOf("function gcCurrentMusicBranch"));
  const progressions = ["terrafort", "naval", "aerial", "vanguard"].map(branch => {
    const line = music.split(String.fromCharCode(10)).find(row => row.trim().startsWith(branch + ":"));
    assert.ok(line, "missing primary branch music " + branch);
    const progression = line.match(/progression:(.*),tempo:/)?.[1];
    assert.ok(progression, "missing progression for " + branch);
    return progression;
  });
  assert.equal(new Set(progressions).size, 4, "primary branch progressions must not be duplicates");
});

test("branch music develops across long 64-step phrases with eight-harmony cycles and a separate viola counterline", () => {
  assert.ok(game.includes("const phrase=[],count=64"));
  assert.ok(game.includes("const step=gcMusicStep%64"));
  assert.ok(game.includes("if(gcMusicStep%64===0)"));
  assert.ok(game.includes("if(step%8===3||step%8===7)"));
  const music = game.slice(game.indexOf("const GC_BRANCH_MUSIC"), game.indexOf("function gcCurrentMusicBranch"));
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    const line = music.split(String.fromCharCode(10)).find(row => row.trim().startsWith(branch+":"));
    assert.ok(line, "missing branch music " + branch);
    const progression = line.slice(line.indexOf("progression:") + 12, line.indexOf(",tempo:"));
    assert.ok(progression.startsWith("[[") && progression.endsWith("]]"), branch + " progression must be an array of chord arrays");
    assert.equal([...progression].filter(char => char === "[").length, 9, branch + " should have eight chord changes");
  }
});

test("branch and seasonal transitions crossfade instead of cutting the previous track", () => {
  assert.match(game, /linearRampToValueAtTime\(\.0001,now\+2\.8\)/);
  assert.match(game, /linearRampToValueAtTime\(\.78,now\+2\.8\)/);
  assert.match(game, /gcRetiringAudio/);
});

test("reduced-motion preference is saved and disables decorative motion", () => {
  assert.match(game, /state\.presentation\.reducedMotion=!state\.presentation\.reducedMotion/);
  assert.match(game, /gc-reduced-motion/);
  assert.match(css, /body\.gc-reduced-motion/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("account onboarding keeps the original moving fantasy scene layers", () => {
  for (const layer of ["gc-auth-dragon", "gc-auth-airship", "gc-auth-warship", "gc-auth-soldiers", "gc-auth-spell"]) {
    assert.ok(auth.includes(layer), "missing animated onboarding layer " + layer);
  }
  assert.match(css, /gc-auth-airship/);
});

test("starter character creator uses the six archetypes and a live 3D preview with a safe fallback", () => {
  const ids = [...sprites.matchAll(/<g id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, 35);
  assert.deepEqual(ids.slice(0,5), ["human-hybrid","human-mage","human-knight","human-ranger","human-scholar"]);
  assert.equal(new Set(ids).size, 35);
  assert.match(game, /id="gc-onboarding-3d-canvas"/);
  assert.match(game, /gc3dCreateCharacterPreview\(canvas/);
  assert.match(game, /gc-starter-preview/);
  assert.match(game, /human-berserker.*human-bowman.*human-sorcerer/s);
  assert.match(game, /elven-ranger.*elven-mage.*elven-healer/s);
});

test("account banner editor uses the three requested rendered silhouettes", () => {
  assert.match(game, /const shapes=\['Shield','Classic','Cut'\]/);
  assert.match(game, /gc-onboarding-banner-preview/);
  assert.match(game, /preview\.dataset\.shape= formEl\.elements\.shape\.value|preview\.dataset\.shape=formEl\.elements\.shape\.value/);
  for (const shape of ["shield","classic","cut"]) {
    assert.ok(css.includes('data-shape="' + shape + '"'), "missing rendered banner shape " + shape);
  }
});

test("audio preference requires an explicit gesture and cannot play before branch selection", () => {
  const toggleStart = game.indexOf("function gcToggleAudio()");
  const toggleEnd = game.indexOf("\nfunction gcToggleEffects()", toggleStart);
  const toggle = game.slice(toggleStart, toggleEnd);
  assert.match(toggle, /gcPrepareAudioContext\(\)/);
  assert.match(toggle, /state\.character\?\.branchChosen/);
  assert.match(game, /if\(!state\.presentation\?\.sound\|\|!state\.character\?\.branchChosen\|\|!gcCurrentMusicBranch\(\)\)return/);
});

test("onboarding seasonal treatment uses UTC date and begins on day sixteen", () => {
  assert.match(auth, /getUTCDate\(\)\s*>=\s*16/);
  assert.match(auth, /getUTCMonth\(\)/);
  for (const season of ["spring", "summer", "autumn", "winter"]) {
    assert.ok(css.includes('data-season="' + season + '"'), "missing seasonal onboarding theme " + season);
  }
});

test("lineage comparison exposes the requested five starting attributes", () => {
  assert.match(game, /LINEAGE_STAT_LABELS=\['Vitality','Power','Defence','Speed','Resource Efficiency'\]/);
  assert.match(game, /gcBalanceLineageProfile\(rawProfile\)/);
});

test("account reset stops music and clears the saved sound preference", () => {
  const resetStart = game.indexOf("await cloudRequest('/api/account/reset'");
  const resetEnd = game.indexOf("beginCharacterCreation();", resetStart);
  const resetFlow = game.slice(resetStart, resetEnd);
  assert.ok(resetStart >= 0 && resetEnd > resetStart);
  const resetHandlerStart = game.lastIndexOf("if(reset)reset.onclick=async()=>{", resetStart);
  const resetHandler = game.slice(resetHandlerStart, resetStart);
  assert.ok(resetHandlerStart >= 0);
  assert.match(resetHandler, /gcStopAmbientAudio\(\)/, "music must stop immediately when reset begins");
  assert.ok(resetHandler.indexOf("gcStopAmbientAudio()") < resetHandler.indexOf("while(cloudSaveBusy)"), "music must stop before waiting for pending cloud saves");
  assert.match(resetFlow, /gcStopAmbientAudio\(\)/);
  assert.match(resetFlow, /state\.presentation=\{sound:false,effects:true,reducedMotion:false\}/);
});

test("seasonal visuals and music refresh at UTC midnight after a tab resumes", () => {
  assert.match(game, /gcBackdropRefreshTimer=setTimeout/);
  assert.match(game, /document\.addEventListener\('visibilitychange'/);
  assert.match(auth, /scheduleAuthSeasonalRefresh/);
  assert.match(auth, /nextUtcMidnight/);
});

test("all seven branches have their own animated environmental treatment", () => {
  assert.match(game, /function gcEnsureAmbientBackdrop/);
  assert.match(game, /gcEnsureAmbientBackdrop\(\)/);
  assert.match(game, /if\(branch\)document\.body\.classList\.add\('gc-v2-branch-'\+branch\)/);
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    assert.ok(css.includes("body.gc-v2-branch-" + branch + " #gc-ambient-backdrop"), "missing animated branch scene " + branch);
  }
  for (const season of ["spring","summer","autumn","winter"]) {
    assert.ok(css.includes('data-gc-season="' + season + '"] #gc-ambient-backdrop'), "missing seasonal scene " + season);
  }
});

test("seasonal ambience is active during character creation before branch selection", () => {
  assert.match(game, /const seasonal=utcDay>=16/);
  assert.match(game, /dataset\.gcBackdrop=!branch\?\(seasonal\?'seasonal':'unselected'\)/);
  assert.match(game, /if\(!state\.presentation\?\.sound\|\|!state\.character\?\.branchChosen\|\|!gcCurrentMusicBranch\(\)\)return/);
});

test("saved branch themes are restored at launch while the unselected backdrop stays calm", () => {
  const start = game.indexOf("function initializeExpansion()");
  const end = game.indexOf("\n}",start);
  const init = game.slice(start,end);
  assert.match(init,/gcApplyV2BackdropTheme/);
  assert.match(init,/gcSyncBranchMusic/);
  assert.match(css,/body\[data-gc-backdrop="unselected"\] #gc-ambient-backdrop\{opacity:\.2\}/);
});

test("every campaign branch has an original commander portrait asset", () => {
  const welcomeStart = game.indexOf("function showCommanderWelcome");
  const welcomeEnd = game.indexOf("\nfunction releaseCommanderAtRank15",welcomeStart);
  const welcome = game.slice(welcomeStart,welcomeEnd);
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    const portrait = readFileSync(new URL("../assets/sprites/commander-" + branch + ".svg", import.meta.url),"utf8");
    assert.match(portrait, /<svg/);
    assert.ok(welcome.includes("commander-" + branch + ".svg"), "welcome panel missing portrait mapping for " + branch);
  }
  assert.match(welcome,/gc-branch-letter-scroll/);
});

// Regression guard for overlapping auth/save startup events.
// Keep startup concurrency covered while browser onboarding runs under CI load.
test("campaign selection prevents duplicate overlays during asynchronous account startup", () => {
  assert.match(game,/let gcBranchSelectionLoading=false,gcBranchSelectionOpen=false/);
  assert.match(game,/if\(gcBranchSelectionLoading\|\|gcBranchSelectionOpen\)return/);
  assert.match(game,/gcBranchSelectionOpen=true/);
  assert.match(game,/gcBranchSelectionOpen=false/);
});

  assert.match(game, /const phrase=\[\],count=64/);
  assert.match(game, /const step=gcMusicStep%64/);
  assert.match(game, /if\(gcMusicStep%64===0\)/);
  assert.match(game, /if\(step%8===3\|\|step%8===7\)/);
  const music = game.slice(game.indexOf("const GC_BRANCH_MUSIC"), game.indexOf("function gcCurrentMusicBranch"));
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    const line = music.split("\n").find(row => row.trim().startsWith(branch+":"));
    assert.ok(line, "missing branch music " + branch);
    assert.match(line, /progression:\[\[[^\]]+\](,\[[^\]]+\]){7}\]/, branch + " should have eight chord changes");
  }
});

test("branch and seasonal transitions crossfade instead of cutting the previous track", () => {
  assert.match(game, /linearRampToValueAtTime\(\.0001,now\+2\.8\)/);
  assert.match(game, /linearRampToValueAtTime\(\.78,now\+2\.8\)/);
  assert.match(game, /gcRetiringAudio/);
});

test("reduced-motion preference is saved and disables decorative motion", () => {
  assert.match(game, /state\.presentation\.reducedMotion=!state\.presentation\.reducedMotion/);
  assert.match(game, /gc-reduced-motion/);
  assert.match(css, /body\.gc-reduced-motion/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("account onboarding keeps the original moving fantasy scene layers", () => {
  for (const layer of ["gc-auth-dragon", "gc-auth-airship", "gc-auth-warship", "gc-auth-soldiers", "gc-auth-spell"]) {
    assert.ok(auth.includes(layer), "missing animated onboarding layer " + layer);
  }
  assert.match(css, /gc-auth-airship/);
});

test("starter character creator uses the six archetypes and a live 3D preview with a safe fallback", () => {
  const ids = [...sprites.matchAll(/<g id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, 35);
  assert.deepEqual(ids.slice(0,5), ["human-hybrid","human-mage","human-knight","human-ranger","human-scholar"]);
  assert.equal(new Set(ids).size, 35);
  assert.match(game, /id="gc-onboarding-3d-canvas"/);
  assert.match(game, /gc3dCreateCharacterPreview\(canvas/);
  assert.match(game, /gc-starter-preview/);
  assert.match(game, /human-berserker.*human-bowman.*human-sorcerer/s);
  assert.match(game, /elven-ranger.*elven-mage.*elven-healer/s);
});

test("account banner editor uses the three requested rendered silhouettes", () => {
  assert.match(game, /const shapes=\['Shield','Classic','Cut'\]/);
  assert.match(game, /gc-onboarding-banner-preview/);
  assert.match(game, /preview\.dataset\.shape= formEl\.elements\.shape\.value|preview\.dataset\.shape=formEl\.elements\.shape\.value/);
  for (const shape of ["shield","classic","cut"]) {
    assert.ok(css.includes('data-shape="' + shape + '"'), "missing rendered banner shape " + shape);
  }
});

test("audio preference requires an explicit gesture and cannot play before branch selection", () => {
  const toggleStart = game.indexOf("function gcToggleAudio()");
  const toggleEnd = game.indexOf("\nfunction gcToggleEffects()", toggleStart);
  const toggle = game.slice(toggleStart, toggleEnd);
  assert.match(toggle, /gcPrepareAudioContext\(\)/);
  assert.match(toggle, /state\.character\?\.branchChosen/);
  assert.match(game, /if\(!state\.presentation\?\.sound\|\|!state\.character\?\.branchChosen\|\|!gcCurrentMusicBranch\(\)\)return/);
});

test("onboarding seasonal treatment uses UTC date and begins on day sixteen", () => {
  assert.match(auth, /getUTCDate\(\)\s*>=\s*16/);
  assert.match(auth, /getUTCMonth\(\)/);
  for (const season of ["spring", "summer", "autumn", "winter"]) {
    assert.ok(css.includes('data-season="' + season + '"'), "missing seasonal onboarding theme " + season);
  }
});

test("lineage comparison exposes the requested five starting attributes", () => {
  assert.match(game, /LINEAGE_STAT_LABELS=\['Vitality','Power','Defence','Speed','Resource Efficiency'\]/);
  assert.match(game, /gcBalanceLineageProfile\(rawProfile\)/);
});

test("account reset stops music and clears the saved sound preference", () => {
  const resetStart = game.indexOf("await cloudRequest('/api/account/reset'");
  const resetEnd = game.indexOf("beginCharacterCreation();", resetStart);
  const resetFlow = game.slice(resetStart, resetEnd);
  assert.ok(resetStart >= 0 && resetEnd > resetStart);
  const resetHandlerStart = game.lastIndexOf("if(reset)reset.onclick=async()=>{", resetStart);
  const resetHandler = game.slice(resetHandlerStart, resetStart);
  assert.ok(resetHandlerStart >= 0);
  assert.match(resetHandler, /gcStopAmbientAudio\(\)/, "music must stop immediately when reset begins");
  assert.ok(resetHandler.indexOf("gcStopAmbientAudio()") < resetHandler.indexOf("while(cloudSaveBusy)"), "music must stop before waiting for pending cloud saves");
  assert.match(resetFlow, /gcStopAmbientAudio\(\)/);
  assert.match(resetFlow, /state\.presentation=\{sound:false,effects:true,reducedMotion:false\}/);
});

test("seasonal visuals and music refresh at UTC midnight after a tab resumes", () => {
  assert.match(game, /gcBackdropRefreshTimer=setTimeout/);
  assert.match(game, /document\.addEventListener\('visibilitychange'/);
  assert.match(auth, /scheduleAuthSeasonalRefresh/);
  assert.match(auth, /nextUtcMidnight/);
});

test("all seven branches have their own animated environmental treatment", () => {
  assert.match(game, /function gcEnsureAmbientBackdrop/);
  assert.match(game, /gcEnsureAmbientBackdrop\(\)/);
  assert.match(game, /if\(branch\)document\.body\.classList\.add\('gc-v2-branch-'\+branch\)/);
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    assert.ok(css.includes("body.gc-v2-branch-" + branch + " #gc-ambient-backdrop"), "missing animated branch scene " + branch);
  }
  for (const season of ["spring","summer","autumn","winter"]) {
    assert.ok(css.includes('data-gc-season="' + season + '"] #gc-ambient-backdrop'), "missing seasonal scene " + season);
  }
});

test("seasonal ambience is active during character creation before branch selection", () => {
  assert.match(game, /const seasonal=utcDay>=16/);
  assert.match(game, /dataset\.gcBackdrop=!branch\?\(seasonal\?'seasonal':'unselected'\)/);
  assert.match(game, /if\(!state\.presentation\?\.sound\|\|!state\.character\?\.branchChosen\|\|!gcCurrentMusicBranch\(\)\)return/);
});

test("saved branch themes are restored at launch while the unselected backdrop stays calm", () => {
  const start = game.indexOf("function initializeExpansion()");
  const end = game.indexOf("\n}",start);
  const init = game.slice(start,end);
  assert.match(init,/gcApplyV2BackdropTheme/);
  assert.match(init,/gcSyncBranchMusic/);
  assert.match(css,/body\[data-gc-backdrop="unselected"\] #gc-ambient-backdrop\{opacity:\.2\}/);
});

test("every campaign branch has an original commander portrait asset", () => {
  const welcomeStart = game.indexOf("function showCommanderWelcome");
  const welcomeEnd = game.indexOf("\nfunction releaseCommanderAtRank15",welcomeStart);
  const welcome = game.slice(welcomeStart,welcomeEnd);
  for (const branch of ["terrafort","naval","aerial","vanguard","dreadmarch","abyssal","ebonwing"]) {
    const portrait = readFileSync(new URL("../assets/sprites/commander-" + branch + ".svg", import.meta.url),"utf8");
    assert.match(portrait, /<svg/);
    assert.ok(welcome.includes("commander-" + branch + ".svg"), "welcome panel missing portrait mapping for " + branch);
  }
  assert.match(welcome,/gc-branch-letter-scroll/);
});

// Regression guard for overlapping auth/save startup events.
// Keep startup concurrency covered while browser onboarding runs under CI load.
test("campaign selection prevents duplicate overlays during asynchronous account startup", () => {
  assert.match(game,/let gcBranchSelectionLoading=false,gcBranchSelectionOpen=false/);
  assert.match(game,/if\(gcBranchSelectionLoading\|\|gcBranchSelectionOpen\)return/);
  assert.match(game,/gcBranchSelectionOpen=true/);
  assert.match(game,/gcBranchSelectionOpen=false/);
});
