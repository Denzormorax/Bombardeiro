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

test("o salto termina exatamente no centro da bomba e a aciona imediatamente",()=>{
 assert.match(section,/const landedOnBomb=jumpBomb&&bombs\.includes\(jumpBomb\)/);
 assert.match(section,/e\.x=bx\+\.5;e\.y=by\+\.5/);
 assert.match(section,/jumpBomb\.t=Math\.min\(jumpBomb\.t,\.05\)/);
 assert.match(section,/e\.x=e\.blueFlameJumpStart\.x\+/);
 assert.match(html,/const hitEnemies=new Set\(\)/);
 assert.doesNotMatch(html,/blueFlameReachedBomb|stillAdjacent/);
});

test("o Foguinho possui cinco níveis de vida",()=>{
 assert.match(html,/hp:5,maxHp:5/);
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
 assert.match(section,/e\.blueFlameRestTimer=2/);
 assert.match(section,/e\.mode="bomb-rest"/);
 assert.match(section,/if\(e\.blueFlameRestTimer>0\)continue/);
 assert.match(section,/e\.path\.length=0;e\.repath=0;e\.patrolWait=0/);
 assert.match(section,/e\.mode="patrol";e\.speed=e\.baseSpeed/);
 assert.match(html,/const resting=e\.mode==="bomb-rest"&&e\.alive/);
 assert.match(html,/const drawX=px,drawY=groundY/);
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
