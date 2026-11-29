const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");
test("a fase 1 da Floresta cria duas arenas iguais ligadas por uma passagem estreita",()=>{
 assert.match(html,/let ROWS=13/);
 assert.match(html,/const upperMap=originalMap\.map\(row=>row\.slice\(\)\)/);
 assert.match(html,/const lowerMap=originalMap\.map\(row=>row\.slice\(\)\)/);
 assert.match(html,/upperMap\[ROWS-1\]\[9\]=0/);
 assert.match(html,/lowerMap\[0\]\[9\]=0/);
 assert.match(html,/const connector=Array\.from\(\{length:COLS\},\(_,x\)=>x===9\?0:1\)/);
 assert.match(html,/map=\[\.\.\.upperMap,connector,\.\.\.lowerMap\]/);
 assert.match(html,/player\.y\+=14/);
});
test("a câmera acompanha o jogador e mantém o deslocamento dentro das duas arenas",()=>{
 assert.match(html,/const targetOy=Math\.max\(8-14\*TILE,Math\.min\(8,80-player\.y\*TILE\)\)/);
 assert.match(html,/oy\+=\(targetOy-oy\)\*Math\.min\(1,Math\.max\(0,dt\)\*12\)/);
 assert.match(html,/ctx\.drawImage\(staticFloorCanvas,0,oy\)/);
});
test("somente os inimigos da arena atual recebem atualização, preservando os da outra arena",()=>{
 assert.match(html,/forestLowerEnemies=enemies/);
 assert.match(html,/forestUpperEnemies=upperEnemies/);
 assert.match(html,/enemies=forestUpperEnemies/);
 assert.match(html,/enemies=forestLowerEnemies/);
 assert.match(html,/forestLowerEnemies\.every\(enemy=>!enemy\.alive\)&&forestUpperEnemies\.every\(enemy=>!enemy\.alive\)/);
});
test("a restauração após morte retorna ao ponto inicial da arena principal",()=>{
 assert.match(html,/player\.x=1\.5;player\.y=15\.5/);
 assert.match(html,/oy=8-14\*TILE/);
});
