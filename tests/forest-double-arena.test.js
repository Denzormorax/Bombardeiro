const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("a primeira fase da Floresta usa novamente uma única arena original",()=>{
 assert.match(html,/let COLS=19,ROWS=13/);
 assert.match(html,/FLORESTA — ARENA ÚNICA ORIGINAL/);
 assert.doesNotMatch(html,/forestOpenWorldActive|forestDoubleArenaActive|forestBuildOpenWorldMap|forestOpenWorldOffsets/);
});

test("a fase 1 não duplica inimigos, itens ou mapa e não cria corredores entre arenas",()=>{
 assert.doesNotMatch(html,/forestCloneEntity|forestReplicateList|forestMainEnemies|forestExtraEnemies|forestUpperEnemies|forestLowerEnemies/);
 assert.match(html,/function isForestPassageSpawnBuffer\(x,y\)\{return false;\}/);
});
