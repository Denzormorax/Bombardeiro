const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const optimizer=fs.readFileSync(path.join(__dirname,"..","tools","optimize_runtime_performance.py"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("todos os inimigos atuais e futuros do Reino das Águas recebem rastros ao caminhar",()=>{
 assert.match(optimizer,/function drawOceanEnemyBubbleTrail\(e\)/);
 assert.match(optimizer,/if\(currentWorld===\\"ocean\\"\)drawOceanEnemyBubbleTrail\(e\);/);
 assert.match(optimizer,/movedSq>\.0009/);
 assert.match(optimizer,/e\.alive!==false/);
});

test("cada inimigo desenha seu rastro uma única vez por quadro, sem chamadas repetidas",()=>{
 assert.equal((html.match(/function drawOceanEnemyBubbleTrail\(e\)/g)||[]).length,1);
 assert.equal((html.match(/if\(currentWorld==="ocean"\)drawOceanEnemyBubbleTrail\(e\);/g)||[]).length,1);
 assert.equal((html.match(/if\(e&&e\.isOceanStarfish\)/g)||[]).length,1);
 assert.match(optimizer,/s = s\.replace\(trail_call, ""\)/);
});

test("rastros continuam pequenos, temporários e limitados para preservar memória e FPS",()=>{
 assert.match(optimizer,/particles\.length>=5/);
 assert.match(optimizer,/life:\.46\+phase\*\.12/);
 assert.match(optimizer,/particles\.length=write/);
 assert.match(optimizer,/globalCompositeOperation="screen"/);
 assert.doesNotMatch(optimizer,/shadowBlur/);
});
