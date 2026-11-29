const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");
test("Médio limita simulação e desenho a 30 FPS sem alterar o passo da física",()=>{
 assert.match(html,/mediumSimulationAccumulator=Math\.min\(mediumSimulationAccumulator\+dt,2\/30\)/);
 assert.match(html,/while\(mediumSimulationAccumulator>=1\/30\)\{update\(1\/30\)/);
 assert.match(html,/if\(now-lastGraphicsRender<1000\/30\)return/);
 assert.match(html,/else\{mediumSimulationAccumulator=0;update\(dt\)\}/);
});
test("todas as entidades móveis são agrupadas por linha uma única vez por quadro",()=>{
 for(const bucket of ["crates","coins","spiders","chests","bombs","flames","templeWaves"])assert.ok(html.includes(bucket+":Array.from({length:ROWS},()=>[])"),bucket);
 assert.match(html,/for\(const enemy of enemies\)if\(enemy\.alive\|\|\(enemy\.deathTimer\|\|0\)>0\)addDrawRowItem\(enemyDrawRows,enemy,enemy\.y\)/);
 assert.match(html,/for\(const enemy of enemyDrawRows\[y\]\)\{drawEnemy\(enemy\)/);
 assert.doesNotMatch(html,/else\{for\(const e of enemies\)\{if\(Math\.floor\(e\.y\)!==y\)/);
});
test("Médio reduz efeitos visuais de inimigos e efeitos especiais em todos os mundos",()=>{
 assert.match(html,/isMediumGraphics\(\)\?4:11/);
 assert.match(html,/isMediumGraphics\(\)\?\(kind==="reveal"\?9:kind==="burst"\?11:4\)/);
 assert.match(html,/ambientParticles\.length<\(isMediumGraphics\(\)\?6:18\)/);
 assert.match(html,/hasTempleArmor&&!isMediumGraphics\(\)/);
 assert.match(html,/currentWorld==="forest"&&!isMediumGraphics\(\)/);
 assert.match(html,/!isMediumGraphics\(\)&&\(e\.isSnowman/);
 assert.match(html,/cell\.isTempleElite&&!isMediumGraphics\(\)/);
});
test("perfil Alto continua com a simulação original baseada no delta do quadro",()=>{
 assert.match(html,/else\{mediumSimulationAccumulator=0;update\(dt\)\}/);
});
