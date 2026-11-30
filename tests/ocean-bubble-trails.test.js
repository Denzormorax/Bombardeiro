const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const optimizer=fs.readFileSync(path.join(__dirname,"..","tools","optimize_runtime_performance.py"),"utf8");

test("todos os inimigos atuais e futuros do Reino das Águas recebem rastros ao caminhar",()=>{
 assert.match(optimizer,/function drawOceanEnemyBubbleTrail\(e\)/);
 assert.match(optimizer,/if\(currentWorld==="ocean"\)drawOceanEnemyBubbleTrail\(e\)/);
 assert.match(optimizer,/movedSq>\.0009/);
 assert.match(optimizer,/e\.alive!==false/);
});

test("rastros são pequenos, temporários e limitados para preservar memória e FPS",()=>{
 assert.match(optimizer,/particles\.length>=5/);
 assert.match(optimizer,/life:\.46\+phase\*\.12/);
 assert.match(optimizer,/particles\.length=write/);
 assert.match(optimizer,/globalCompositeOperation="screen"/);
 assert.doesNotMatch(optimizer,/shadowBlur/);
});
