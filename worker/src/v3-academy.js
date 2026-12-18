export const V3_ACADEMY_QUESTS = Object.freeze([
 {id:"academy-lore",title:"The Concordance Chronicle",topic:"History & lore",brief:"Study the founding of the Seven Realms and identify why the Concordance must be protected.",steps:[
  {prompt:"The Seven Realms were bound by the Concordance. What is its central purpose?",options:["To preserve cooperation and balance between realms","To place every realm under one permanent ruler","To seal all travel between realms"],correct:0,explanation:"The Concordance is a pact of cooperation and balance, not a single empire."},
  {prompt:"A newly discovered archive contradicts a familiar legend. What should an officer do?",options:["Destroy the archive","Compare sources and record what is known and uncertain","Accept the oldest story without review"],correct:1,explanation:"Reliable history depends on evidence, comparison and honest uncertainty."}
 ]},
 {id:"academy-movement",practicalProof:"movement-record",title:"Across the Muster Ground",topic:"Movement & field awareness",brief:"Read the terrain, choose a safe route and move your squad without exposing it to avoidable danger.",steps:[
  {prompt:"A narrow bridge is exposed to ranged attacks. What is the soundest approach?",options:["Run across one at a time without cover","Scout alternate crossings and coordinate a protected movement","Send the slowest member first"],correct:1,explanation:"Reconnaissance and coordinated movement reduce exposure."},
  {prompt:"Your formation becomes separated in difficult terrain. What should you do?",options:["Regroup at the agreed rally point and confirm everyone's status","Continue alone toward the objective","Abandon the route markers"],correct:0,explanation:"A rally point restores shared awareness and prevents isolated movement."}
 ]},
 {id:"academy-interaction",title:"Voices of the Realms",topic:"Interactions & diplomacy",brief:"Speak with realm residents, gather testimony and resolve a tense situation without losing sight of the mission.",steps:[
  {prompt:"Two residents give conflicting accounts of a missing supply cart. What comes first?",options:["Accuse the least popular resident","Verify details and seek independent evidence","Ignore both accounts"],correct:1,explanation:"Respectful verification prevents false accusations."},
  {prompt:"A local guide refuses to enter a dangerous ruin. What is the best response?",options:["Threaten the guide","Respect the concern and seek a safer alternative or more information","Leave the guide behind without explanation"],correct:1,explanation:"Local knowledge and consent matter; find a safe, informed route."}
 ]},
 {id:"academy-combat",practicalProof:"combat-actions",title:"The First Engagement",topic:"Combat fundamentals",brief:"Choose a measured response to a threat and learn when to strike, defend or withdraw.",steps:[
  {prompt:"An enemy begins charging a powerful attack. What is the best response?",options:["Ignore the telegraph and use a slow attack","Use the indicated counter such as guard, evade or interrupt","Spend every ability immediately"],correct:1,explanation:"Readable enemy telegraphs reward timely defensive counterplay."},
  {prompt:"Your party's defender is under pressure while a support enemy heals. What should the squad consider?",options:["Coordinate pressure on the support while protecting the defender","Each member attacks a different target without a plan","Stop defending entirely"],correct:0,explanation:"Target priority and team roles make difficult battles strategic."}
 ]},
 {id:"academy-objectives",practicalProof:"three-missions",title:"Orders Under Pressure",topic:"Objectives & mission planning",brief:"Understand primary objectives, optional discoveries and the conditions for a successful operation.",steps:[
  {prompt:"A mission has a primary objective and an optional relic. What takes priority?",options:["The relic regardless of danger","The primary objective and safe completion conditions","Neither; split the squad randomly"],correct:1,explanation:"Optional discoveries should not compromise the mission's essential objective."},
  {prompt:"A new hazard makes the original objective unsafe. What should the commander do?",options:["Reassess, report the change and choose a proportionate plan","Continue because orders can never change","Hide the hazard from the team"],correct:0,explanation:"A good plan adapts when verified conditions change."}
 ]},
 {id:"academy-loot",practicalProof:"field-rewards",title:"Quartermaster's Ledger",topic:"Loot & resources",brief:"Identify useful field rewards, avoid waste and keep a clear record of recovered supplies.",steps:[
  {prompt:"A cache contains a rare material and common supplies. What should be recorded?",options:["Only the rare material","All recovered items and their condition","Nothing until the next rank"],correct:1,explanation:"Accurate inventories support crafting, logistics and future missions."},
  {prompt:"A teammate needs a material for a mission-critical tool. What is the best response?",options:["Check shared stores and distribute supplies according to need","Hide all materials","Discard common resources"],correct:0,explanation:"Responsible logistics keep the whole party operational."}
 ]},
 {id:"academy-equipment",practicalProof:"equipment-item",title:"The Armory Oath",topic:"Equipment & lineage compatibility",brief:"Select equipment that fits the character's body, lineage, role and mission rather than rarity alone.",steps:[
  {prompt:"A dragon companion is offered a human longsword. What should the quartermaster do?",options:["Equip it because it is rare","Choose anatomy-compatible dragon equipment instead","Force the dragon to carry it"],correct:1,explanation:"Equipment must be authored for the character's species and anatomy."},
  {prompt:"Two pieces of armour have different rarity but one fits the mission better. Which matters most?",options:["The highest rarity label alone","Compatibility, protection and the mission's actual needs","The item with the longest name"],correct:1,explanation:"Useful equipment is a considered fit, not a rarity contest."}
 ]},
 {id:"academy-healing",practicalProof:"completed-mission",title:"The Field Medic's Charge",topic:"Healing & recovery",brief:"Keep allies alive, understand recovery windows and avoid wasting scarce medical supplies.",steps:[
  {prompt:"An ally is downed while enemies prepare another attack. What is the priority?",options:["Secure the area or create cover, then revive safely","Ignore the ally until the battle ends","Use every healing item on yourself"],correct:0,explanation:"Revival requires timing and protection from immediate threats."},
  {prompt:"A party member is poisoned and low on health. Which response is most useful?",options:["Use an appropriate cleanse and follow with healing if needed","Use only a movement speed boost","Wait for the poison to become stronger"],correct:0,explanation:"Remove the harmful effect and restore health with suitable actions."}
 ]},
 {id:"academy-tools",practicalProof:"gathering-harvest",title:"Tools of the Frontier",topic:"Gathering & tools",brief:"Match gathering tools to resource nodes and understand how tool quality affects recovery.",steps:[
  {prompt:"A mineral seam requires a mining tool. Which tool should be selected?",options:["A compatible pick with sufficient quality for the node","Any tool regardless of type","A cosmetic banner"],correct:0,explanation:"Gathering requires the correct tool family and sufficient quality."},
  {prompt:"A resource site is depleted or unsafe. What should the gatherer do?",options:["Repeat the same failed harvest indefinitely","Respect the site's state and locate another safe node","Claim materials without a valid harvest"],correct:1,explanation:"Gathering must respect node availability, cooldowns and safety."}
 ]},
 {id:"academy-party-report",practicalProof:"completed-mission",title:"The Final Field Record",topic:"Parties & mission reporting",brief:"Coordinate a mixed party, complete an operation and file an accurate report for command.",steps:[
  {prompt:"A party is formed from several character lineages. What should guide each member's role?",options:["Their compatible abilities, anatomy and team purpose","Give every member identical equipment and tasks","Choose roles by appearance alone"],correct:0,explanation:"A strong party uses distinct strengths and species-appropriate equipment."},
  {prompt:"After an operation ends in defeat, what should the report state?",options:["Claim victory rewards anyway","Record the failure, relevant events and recovery status honestly","Delete the report"],correct:1,explanation:"Failure reports preserve learning and prevent invalid victory rewards."}
 ]}
]);

export const V3_ACADEMY_FINAL_EXAM = Object.freeze([
 {prompt:"A mission's risk changes beyond acceptable limits. What is the commander's duty?",options:["Reassess and communicate a safe change of plan","Continue for prestige","Hide the new risk"],correct:0},
 {prompt:"A dragon ally needs new armour. What is the correct selection rule?",options:["Use human armour in a smaller size","Use armour designed for the dragon's anatomy","Choose rarity above compatibility"],correct:1},
 {prompt:"A support enemy is healing its allies during a difficult encounter. What should the party do?",options:["Coordinate a response to the support while managing the frontline","Ignore the support for the entire battle","Spend defensive abilities before any threat appears"],correct:0},
 {prompt:"A gathering tool cannot harvest a resource node. What should happen?",options:["Bypass the tool check","Use a compatible tool with sufficient quality","Claim the material anyway"],correct:1},
 {prompt:"A mission ends in a full-party defeat. What is the valid result?",options:["A victory report with full rewards","A failure report, no victory rewards and a recovery process","No record of the encounter"],correct:1}
]);
