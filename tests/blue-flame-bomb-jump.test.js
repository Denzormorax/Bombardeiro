const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");
const section=html.slice(html.indexOf("/* INIMIGO FOGUINHO AZUL"),html.indexOf("function buildBlueFlameFrames"));

test("o Foguinho inicia um salto ao alcançar a casa adjacente, sem detonar antes",()=>{
 assert.match(section,/if\(adjacent\)\{[\s\S]*?blueFlameJumpBomb=targetBomb[\s\S]*?blueFlameJumpTimer=e\.blueFlameJumpDuration/);
 assert.doesNotMatch(section,/if\(adjacent\)\{[\s\S]{0,420}?targetBomb\.t=Math\.min/);
});

test("a bomba só é acionada e marcada como salto concluído ao terminar a animação",()=>{
 assert.match(section,/if\(e\.blueFlameJumpTimer<=0\)[\s\S]*?bombs\.includes\(jumpBomb\)[\s\S]*?_blueFlameJumpConfirmed=true[\s\S]*?jumpBomb\.t=Math\.min\(jumpBomb\.t,\.05\)/);
});

test("a imunidade na explosão depende da confirmação do salto, não apenas da proximidade",()=>{
 assert.match(html,/blueFlameReachedBomb=!!\(b\._blueFlameJumpConfirmed&&blueFlameTrigger/);
});

test("o foguinho recebe dano normal e não cria explosão própria ao ser atingido",()=>{
 const damage=section.slice(section.indexOf("function damageBlueFlameByPlayerBomb"),section.indexOf("damageEnemy=function(e)"));
 assert.match(damage,/playSfx\("enemyHit"\)/);
 assert.doesNotMatch(damage,/detonateBlueFlame/);
 assert.doesNotMatch(html,/function updateBlueFlameStationaryBlast|function detonateBlueFlame|blueFlameFuse|blueFlameDetonating/);
});

test("a animação visual faz o foguinho saltar por cima da bomba",()=>{
 assert.match(html,/jumpHeight=jumpProgress>0\?jumpArc\*25:0/);
 // O salto é estritamente vertical: não pode haver deslocamento lateral nem diagonal.
 assert.match(html,/const jumpOffsetX=0/);
 assert.match(html,/const jumpOffsetY=0/);
 assert.doesNotMatch(html,/jumpOffsetX=jumpProgress|jumpOffsetY=jumpProgress/);
 assert.match(section,/e\.blueFlameRestTimer=3/);
 assert.match(section,/e\.mode="bomb-rest"/);
 assert.match(html,/const resting=e\.mode==="bomb-rest"&&e\.alive/);
 assert.match(html,/drawX=px\+jumpOffsetX,drawY=groundY\+jumpOffsetY/);
 assert.match(html,/drawImage\(blueFlameFrames\[frame\],drawX-38,drawY-59\+bob-jumpHeight/);
});

test("módulo de inimigos aquáticos é carregado uma única vez",()=>{
 const script='<script src="game-assets/scripts/enemies/ocean-starfish.js"></script>';
 assert.equal(html.split(script).length-1,1);
});

test("scripts JavaScript incorporados no HTML passam pela análise de sintaxe",()=>{
 const inline=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([,attrs,body])=>body.trim()&&!/\bsrc\s*=/.test(attrs));
 assert.ok(inline.length>=2);
 for(let i=0;i<inline.length;i++)new vm.Script(inline[i][2],{filename:"bombardeiro-inline-"+i+".js"});
});
