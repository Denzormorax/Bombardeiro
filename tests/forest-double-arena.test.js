const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");
test("inimigos nunca nascem no corredor nem na faixa de segurança das entradas",()=>{
 assert.match(html,/function isForestPassageSpawnBuffer\(x,y\)/);
 assert.match(html,/currentWorld==="forest"&&level===1&&Math\.abs\(x-9\)<=2&&\(y<=2\|\|y>=ROWS-3\)/);
 assert.match(html,/isStartSafeCell\(x,y\)\|\|isForestPassageSpawnBuffer\(x,y\)/);
 assert.equal((html.match(/isForestPassageSpawnBuffer\(x,y\)/g)||[]).length,3);
});
test("a fase 1 da Floresta cria duas arenas iguais ligadas por uma passagem estreita",()=>{
 assert.match(html,/let ROWS=13/);
 assert.match(html,/const upperMap=originalMap\.map\(row=>row\.slice\(\)\)/);
 assert.match(html,/lowerMap=originalMap\.map\(row=>row\.slice\(\)\)/);
 assert.match(html,/upperMap\[ROWS-1\]\[9\]=0/);
 assert.match(html,/lowerMap\[0\]\[9\]=0/);
 assert.match(html,/const connector=Array\.from\(\{length:COLS\},\(_,x\)=>x===9\?0:1\)/);
 assert.match(html,/map=\[\.\.\.upperMap,connector,\.\.\.lowerMap\]/);
 assert.match(html,/player\.y\+=14/);
});
test("a câmera fica fixa na arena e troca de posição rapidamente ao atravessar a passagem",()=>{
 assert.match(html,/forestCameraLowerOy=8-14\*TILE/);
 assert.match(html,/forestCameraUpperOy=8/);
 assert.match(html,/forestCameraTransition=\{from:oy,to:forestCameraTargetOy,elapsed:0,duration:\.20\}/);
 assert.match(html,/const nextArea=player\.y<13\.5\?"upper":"lower"/);
 assert.match(html,/forestMoveCameraToArena\(nextArea\)/);
 assert.match(html,/const eased=1-Math\.pow\(1-progress,3\)/);
 assert.match(html,/oy=forestCameraTargetOy/);
 assert.doesNotMatch(html,/80-player\.y\*TILE/);
 assert.match(html,/ctx\.drawImage\(staticFloorCanvas,0,oy\)/);
});
test("somente os inimigos da arena atual recebem atualização, preservando os da outra arena",()=>{
 assert.match(html,/forestLowerEnemies=enemies/);
 assert.match(html,/forestUpperEnemies=upperEnemies/);
 assert.match(html,/enemies=forestUpperEnemies/);
 assert.match(html,/enemies=forestLowerEnemies/);
 assert.match(html,/forestLowerEnemies\.every\(enemy=>!enemy\.alive\)&&forestUpperEnemies\.every\(enemy=>!enemy\.alive\)/);
});
test("barreiras invisíveis impedem inimigos de atravessar entre as duas arenas",()=>{
 assert.match(html,/function forestClampEnemyToArena\(enemy,area\)/);
 assert.match(html,/const limit=area==="lower"\?14\.5:12\.5/);
 assert.match(html,/forestShiftEntityY\(enemy,delta\)/);
 assert.match(html,/enemy\.path=\[\]/);
 assert.match(html,/for\(const enemy of forestLowerEnemies\)forestClampEnemyToArena\(enemy,"lower"\)/);
 assert.match(html,/for\(const enemy of forestUpperEnemies\)forestClampEnemyToArena\(enemy,"upper"\)/);
 assert.match(html,/forestDoubleArenaUpdateBase\(dt\);\s*forestClampEnemyArenaBoundaries\(\)/);
});
test("a restauração após morte retorna à câmera fixa da arena principal",()=>{
 assert.match(html,/player\.x=1\.5;player\.y=15\.5/);
 assert.match(html,/forestCameraTargetOy=forestCameraLowerOy;forestCameraTransition=null;oy=forestCameraLowerOy/);
});
