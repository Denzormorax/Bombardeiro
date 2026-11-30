const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const moduleSource=fs.readFileSync(path.join(root,"game-assets/scripts/enemies/ocean-crustacean.js"),"utf8");
const crustacean=require("../game-assets/scripts/enemies/ocean-crustacean.js");

test("o crustáceo exclusivo do Reino das Águas tem três pontos de vida",()=>{
 assert.ok(html.includes('isOceanCrustacean=currentWorld==="ocean"'));
 assert.ok(html.includes("hp:isOceanCrustacean?3:isTempleElite?5"));
 assert.ok(html.includes("maxHp:isOceanCrustacean?3:isTempleElite?5"));
 assert.ok(html.includes("getOceanCrabSprite"));
});
test("o módulo do crustáceo é carregado e controla sua IA isoladamente",()=>{
 assert.ok(html.includes("scripts/enemies/ocean-crustacean.js"));
 assert.ok(html.includes("BombardeiroOceanCrustaceanModule"));
 assert.ok(html.includes("updateOceanCrustaceanEnemy(enemy,dt,danger)"));
 assert.ok(moduleSource.includes("function updateEnemy(enemy,dt,ctx)"));
});
test("a bolha só é disparada em linha ou coluna, nunca na diagonal",()=>{
 const ctx={tileAt:()=>0,bombs:[],bubbleShots:[],player:{x:1,y:1},canSeePlayer:()=>false,findEnemyPath:()=>[],choosePatrolPath:()=>{},followEnemyPath:()=>false,danger:new Set()};
 const enemy={x:2.5,y:2.5,alive:true,bubbleCooldown:0,baseSpeed:1,huntSpeed:1.4,path:[]};
 const horizontal={x:4,y:2,t:2},diagonal={x:4,y:4,t:2};
 ctx.bombs=[diagonal];crustacean.updateEnemy(enemy,.016,ctx);assert.equal(ctx.bubbleShots.length,0);
 enemy.bubbleCooldown=0;ctx.bombs=[horizontal];crustacean.updateEnemy(enemy,.016,ctx);assert.equal(ctx.bubbleShots.length,1);
});
test("o disparo fica exatamente no centro do corredor até alcançar a bomba",()=>{
 const ctx={tileAt:()=>0,bombs:[{x:4,y:2,t:2}],bubbleShots:[],player:{x:1,y:1},canSeePlayer:()=>false,findEnemyPath:()=>[],choosePatrolPath:()=>{},followEnemyPath:()=>false,danger:new Set()};
 const enemy={x:2.5,y:2.73,alive:true,bubbleCooldown:0,baseSpeed:1,huntSpeed:1.4,path:[]};
 crustacean.updateEnemy(enemy,.016,ctx);
 assert.equal(ctx.bubbleShots.length,1);
 assert.equal(ctx.bubbleShots[0].y,2.5);
 crustacean.updateBubbles(.1,ctx);
 assert.equal(ctx.bubbleShots[0].y,2.5);
});
test("a bolha segura a bomba por cinco segundos, apaga o pavio e o reacende ao estourar",()=>{
 const enemy={alive:true},bomb={x:3,y:2,t:1.7},shots=[{enemy,bomb,x:3.45,y:2.5,dx:1,dy:0,laneX:null,laneY:2.5}],ctx={bubbleShots:shots,bombs:[bomb]};
 crustacean.updateBubbles(.05,ctx);
 assert.ok(bomb.crustaceanBubbleHeld);
 assert.equal(bomb.crustaceanFuseHidden,true);
 assert.equal(bomb.crustaceanBubbleHeld.timer,5);
 assert.ok(html.includes("else if(b.crustaceanBubbleHeld)"),"o desenho da bomba deve ocultar a chama do pavio durante a captura");
 const timer=bomb.t;
 crustacean.updateBubbles(4.99,ctx);
 assert.ok(bomb.crustaceanBubbleHeld);
 assert.equal(bomb.t,timer);
 assert.equal(bomb.crustaceanFuseHidden,true);
 crustacean.updateBubbles(.02,ctx);
 assert.equal(bomb.crustaceanBubbleHeld,undefined);
 assert.equal(bomb.crustaceanFuseHidden,false);
 assert.equal(bomb.t,timer);
 assert.ok(ctx.bubbleBursts.length>0);
});
test("a bolha de captura fica um pouco maior e gera partículas leves ao estourar",()=>{
 assert.ok(moduleSource.includes("HELD_BUBBLE_SCALE=1.15"));
 assert.ok(moduleSource.includes("getBubbleImage"));
 assert.ok(moduleSource.includes("ctx.bubbleBursts"));
 assert.ok(html.includes("drawOceanCrustaceanBubbleShots(e)"));
 assert.ok(html.includes("drawOceanCrustaceanHeldBubble(b)"));
});
