const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.resolve(__dirname,"../bombardeirojogo.html"),"utf8");

test("Cogumelo do oceano vira coral-anêmona com paleta quente própria",()=>{
 assert.match(html,/OCEAN_MUSHROOM_ENEMY_PALETTE=\{deep:"#482447",body:"#e8a0a0",cap:"#e85d86"/);
 assert.match(html,/function drawOceanMushroomEnemy\(\)/);
 assert.match(html,/Coroa de pétalas arredondadas/);
 assert.match(html,/currentWorld==="ocean"\)\{drawOceanMushroomEnemy\(\)\}/);
 assert.match(html,/e\.isMushroom\?OCEAN_MUSHROOM_ENEMY_PALETTE\.body/);
});

test("Caçador Elite do oceano vira peixe predador abissal, sem silhueta de crustáceo",()=>{
 assert.match(html,/OCEAN_HUNTER_ELITE_PALETTE=\{deep:"#241331",body:"#51245f",mid:"#87366f"/);
 assert.match(html,/function drawOceanHunterEliteEnemy\(e\)/);
 assert.match(html,/Peixe predador abissal com cauda bifurcada/);
 assert.match(html,/currentWorld==="ocean"&&e\.isHunter&&!e\.isSnowman\)\{drawOceanHunterEliteEnemy\(e\)\}/);
 assert.match(html,/e\.isHunter\?OCEAN_HUNTER_ELITE_PALETTE\.body/);
 assert.match(html,/ctx\.rotate\(facing\)/);
});

test("as artes oceânicas especiais são limitadas aos dois inimigos e não alteram o crustáceo",()=>{
 assert.match(html,/if\(currentWorld==="ocean"&&e\.isOceanCrustacean\)/);
 assert.match(html,/drawImage\(getOceanCrabSprite\(oceanThemeIndex\(\),e\.oceanCrabVariant\|\|0\)/);
 assert.match(html,/OCEAN_CRAB_SPAWN_CHANCE=\.28/);
});
