const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const moduleSource=fs.readFileSync(path.join(root,"game-assets/scripts/enemies/ocean-crustacean.js"),"utf8");
const crustacean=require("../game-assets/scripts/enemies/ocean-crustacean.js");

test("o crustáceo exclusivo do Reino das Águas tem três pontos de vida",()=>{
 assert.match(html,/isOceanCrustacean=currentWorld==="ocean"/);
 assert.match(html,/hp:isOceanCrustacean\\?3:isTempleElite\\?5/);\n assert.match(html,/maxHp:isOceanCrustacean\\?3:isTempleElite\\?5/);
 assert.match(html,/e\.isOceanCrustacean\)\{[\s\S]*?getOceanCrabSprite/);
});
test("o módulo do crustáceo é carregado e controla sua IA isoladamente",()=>{
 assert.match(html,/scripts\/enemies\/ocean-crustacean\.js/);
 assert.match(html,/BombardeiroOceanCrustaceanModule/);
 assert.match(html,/updateOceanCrustaceanEnemy\(enemy,dt,danger\)/);
 assert.match(moduleSource,/function updateEnemy\(enemy,dt,ctx\)/);
});
test("a bolha só é disparada em linha ou coluna, nunca na diagonal",()=>{
 const ctx={tileAt:()=>0,bombs:[],bubbleShots:[],player:{x:1,y:1},canSeePlayer:()=>false,findEnemyPath:()=>[],choosePatrolPath:()=>{},followEnemyPath:()=>false,danger:new Set()};
 const enemy={x:2.5,y:2.5,alive:true,bubbleCooldown:0,baseSpeed:1,huntSpeed:1.4,path:[]};
 const horizontal={x:4,y:2,t:2},vertical={x:2,y:5,t:2},diagonal={x:4,y:4,t:2};
 ctx.bombs=[diagonal];crustacean.updateEnemy(enemy,.016,ctx);assert.equal(ctx.bubbleShots.length,0);
 enemy.bubbleCooldown=0;ctx.bombs=[horizontal];crustacean.updateEnemy(enemy,.016,ctx);assert.equal(ctx.bubbleShots.length,1);
});
test("a bolha segura a bomba por cinco segundos sem alterar o tempo restante",()=>{
 const enemy={alive:true},bomb={x:3,y:2,t:1.7},shots=[{enemy,bomb,x:3.45,y:2.5,dx:1,dy:0}],ctx={bubbleShots:shots,bombs:[bomb]};
 crustacean.updateBubbles(.05,ctx);
 assert.ok(bomb.crustaceanBubbleHeld);
 assert.equal(bomb.crustaceanBubbleHeld.timer,5);
 const timer=bomb.t;
 crustacean.updateBubbles(4.99,ctx);
 assert.ok(bomb.crustaceanBubbleHeld);
 assert.equal(bomb.t,timer);
 crustacean.updateBubbles(.02,ctx);
 assert.equal(bomb.crustaceanBubbleHeld,undefined);
 assert.equal(bomb.t,timer);
});
test("a bolha visual usa o sprite da bolha do Reino das Águas e o tamanho do bloco",()=>{
 assert.match(moduleSource,/size=tile\*1\.09/);
 assert.match(moduleSource,/getBubbleImage/);
 assert.match(html,/drawOceanCrustaceanBubbleShots\(e\)/);assert.match(html,/drawOceanCrustaceanHeldBubble\(b\)/);
});
