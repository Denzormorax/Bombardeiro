const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const starfish=require("../game-assets/scripts/enemies/ocean-starfish.js");
const optimizer=fs.readFileSync(path.join(__dirname,"..","tools","optimize_runtime_performance.py"),"utf8");

function context(enemies,player={x:5.5,y:5.5}){
 return {world:"ocean",enemies,player,cols:19,rows:13,tileAt:()=>0,bombAt:()=>null,danger:new Set(),findEnemyRoute:()=>[{x:6,y:5}],followEnemyPath:()=>true};
}
function enemy(x=5.5,y=3.5){
 return {x,y,isOceanStarfish:true,isStarfishFake:false,starfishState:"idle",starfishGroup:0,alive:true,hp:2,maxHp:2,path:[],speed:0,huntSpeed:2.2,repath:0};
}

test("fases 5 a 9 criam três estrelas e substituem dois inimigos comuns",()=>{
 assert.match(optimizer,/oceanStarfishCount=currentWorld==="ocean"&&level>=5&&level<=9\?3:0/);
 assert.match(optimizer,/baseEnemyCount-2/);
 assert.match(optimizer,/mushroomCount=currentWorld==="ocean"&&level>=5&&level<=9\?0/);
 assert.match(optimizer,/starfishSlots=new Set\(slots\.splice\(0,oceanStarfishCount\)\)/);
});

test("a estrela imóvel dispara o cerco com até quatro exemplares idênticos",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies);
 starfish.updateAll(.016,ctx);
 assert.equal(enemies.length,4);
 assert.equal(enemies.filter(e=>e.isStarfishFake).length,3);
 assert.equal(enemies.filter(e=>!e.isStarfishFake).length,1);
 assert.ok(enemies.every(e=>e.isOceanStarfish&&e.starfishState==="surround"));
});

test("quando há apenas uma posição livre, o cerco mantém somente a estrela verdadeira",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies);
 ctx.tileAt=(x,y)=>((x===5&&y===3)?0:1);
 starfish.updateAll(.016,ctx);
 assert.equal(enemies.length,1);
 assert.equal(real.isStarfishFake,false);
});

test("bomba em uma falsa remove todas as cópias e faz a verdadeira perseguir sem teleportar",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies);
 starfish.updateAll(.016,ctx);
 const positionBeforeHit={x:real.x,y:real.y};
 const fake=enemies.find(e=>e.isStarfishFake);
 assert.ok(fake);
 assert.equal(starfish.damageEnemy(fake,ctx),"fake");
 assert.equal(enemies.length,1);
 assert.equal(real.starfishState,"chase");
 assert.equal(real.mode,"chase");
 assert.equal(real.x,positionBeforeHit.x);
 assert.equal(real.y,positionBeforeHit.y);
 assert.ok(real._starfishMagicBursts&&real._starfishMagicBursts.length>=1);
 assert.equal(real.isStarfishFake,false);
});

test("a estrela perseguidora se teleporta ao receber dano e retorna ao estado parado",()=>{
 const real=enemy();real.starfishState="chase";
 const enemies=[real],ctx=context(enemies),oldX=real.x,oldY=real.y;
 starfish.updateAll(.2,ctx);
 assert.equal(real.starfishState,"chase");
 assert.equal(starfish.damageEnemy(real,ctx),"hit");
 assert.equal(real.starfishState,"idle");
 assert.ok(Math.hypot(real.x-oldX,real.y-oldY)>2.6);
 assert.equal(real.hp,1);
});


test("a estrela cria efeito de bolhas ao aparecer no cerco",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies);
 starfish.updateAll(.016,ctx);
 assert.ok(enemies.every(e=>e._starfishMagicBursts&&e._starfishMagicBursts.length===1));
 starfish.updateAll(.1,ctx);
 assert.ok(enemies.every(e=>e._starfishMagicBursts[0].particles.some(p=>p.age>0)));
});

test("a estrela detecta o jogador a até dois blocos também na diagonal",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies,{x:6.5,y:4.5});
 starfish.updateAll(.016,ctx);
 assert.equal(enemies.length,4);
 assert.equal(enemies.filter(e=>e.isStarfishFake).length,3);
});

test("o cerco usa somente as posições livres e mantém a verdadeira",()=>{
 for(const blocked of [1,2,3]){
  const real=enemy(),enemies=[real],ctx=context(enemies);
  const cells=[[5,3],[7,5],[5,7],[3,5]];
  const blockedKeys=new Set(cells.slice(0,blocked).map(p=>p.join(",")));
  ctx.tileAt=(x,y)=>blockedKeys.has(x+","+y)?1:0;
  starfish.updateAll(.016,ctx);
  assert.equal(enemies.length,4-blocked);
  assert.equal(enemies.filter(e=>!e.isStarfishFake).length,1);
 }
});

test("matar a estrela original remove todas as falsas restantes imediatamente",()=>{
 const real=enemy(),ctx=context([real]);
 starfish.updateAll(.016,ctx);
 const fakes=ctx.enemies.filter(e=>e.isStarfishFake);
 assert.ok(fakes.length>0);
 assert.equal(starfish.damageEnemy(real,ctx),"hit");
 assert.equal(starfish.damageEnemy(real,ctx),"dead");
 assert.equal(ctx.enemies.filter(e=>e&&e.isStarfishFake&&e.starfishGroup===real.starfishGroup).length,0);
 assert.ok(real._starfishMagicBursts&&real._starfishMagicBursts.length>0);
});

test("duas explosões eliminam a estrela verdadeira",()=>{
 const real=enemy(),ctx=context([real]);
 assert.equal(starfish.damageEnemy(real,ctx),"hit");
 assert.equal(starfish.damageEnemy(real,ctx),"dead");
 assert.equal(real.hp,0);
 assert.equal(ctx.enemies.filter(e=>e&&e.isStarfishFake&&e.starfishGroup===real.starfishGroup).length,0);
});

test("o desenho tem barra segmentada de duas vidas e não usa blur pesado",()=>{
 const moduleSource=fs.readFileSync(path.join(__dirname,"..","game-assets","scripts","enemies","ocean-starfish.js"),"utf8");
 assert.match(moduleSource,/for\(let i=0;i<2;i\+\+\)/);
 assert.match(moduleSource,/e\.starfishState!=="surround"/);
 assert.doesNotMatch(moduleSource,/shadowBlur|filter\s*=/);
 assert.match(moduleSource,/BURST_PARTICLES=9,MAX_BURSTS=5,PARTICLE_LIFE=\.42/);
 assert.match(moduleSource,/r:\.12\+\(i%3\)\*\.022/);
 assert.match(optimizer,/module\.drawStarfish\(e,ctx/);
 assert.match(optimizer,/BombardeiroOceanStarfishModule\.updateAll\(dt/);
 assert.match(optimizer,/module\.damageEnemy\(enemy,\{world:currentWorld,enemies,player,cols:COLS,rows:ROWS,tileAt,bombAt,danger:getAllBombDangerCells\(\),findEnemyRoute,followEnemyPath\}\)/);
 assert.match(optimizer,/distance\(e\.x,e\.y,player\.x,player\.y\)<\(e\.isOceanStarfish\?\.37:\.43\)/);
 assert.match(optimizer,/!e\.isStarfishFake/);
});


test("atingir um clone falso faz a estrela verdadeira perseguir o jogador",()=>{
 const real=enemy(),enemies=[real],ctx=context(enemies);
 starfish.updateAll(.016,ctx);
 const fake=enemies.find(e=>e.isStarfishFake);
 assert.ok(fake);
 assert.equal(starfish.damageEnemy(fake,ctx),"fake");
 assert.equal(enemies.length,1);
 assert.equal(real.starfishState,"chase");
 assert.equal(real.mode,"chase");
});

test("a perseguição não abandona o jogador só porque ele está longe",()=>{
 const real=enemy(2.5,2.5),enemies=[real],ctx=context(enemies,{x:15.5,y:9.5});
 real.starfishState="chase";
 starfish.updateAll(.2,ctx);
 assert.equal(real.starfishState,"chase");
 assert.ok(real.speed>=2.45);
 assert.ok(real.path.length>0);
});

test("a perseguição usa somente trechos horizontais e verticais alinhados ao centro dos blocos",()=>{
 const real=enemy(2.5,2.5),enemies=[real],ctx=context(enemies,{x:8.5,y:7.5});
 real.starfishState="chase";
 starfish.updateAll(.016,ctx);
 assert.ok(real.path.length>0);
 for(let i=1;i<real.path.length;i++){
  const dx=Math.abs(real.path[i].x-real.path[i-1].x),dy=Math.abs(real.path[i].y-real.path[i-1].y);
  assert.equal(dx+dy,1);
 }
 for(let i=0;i<30;i++)starfish.updateAll(.05,ctx);
 const centeredX=Math.abs((real.x-.5)-Math.round(real.x-.5))<.001;
 const centeredY=Math.abs((real.y-.5)-Math.round(real.y-.5))<.001;
 assert.ok(centeredX||centeredY,"a estrela deve permanecer alinhada em pelo menos um eixo");
});
test("a estrela desvia de bombas e inimigos e recalcula quando a bomba bloqueia o próximo bloco",()=>{
 const real=enemy(2.5,5.5),other={x:4.5,y:5.5,alive:true};
 const enemies=[real,other],ctx=context(enemies,{x:8.5,y:5.5});
 const bombs=new Set(["3,5"]);
 ctx.bombAt=(x,y)=>bombs.has(x+","+y);
 real.starfishState="chase";
 starfish.updateAll(.016,ctx);
 assert.ok(real.path.length>0);
 assert.ok(!real.path.some(p=>p.x===3&&p.y===5));
 assert.ok(!real.path.some(p=>p.x===4&&p.y===5));
 const first=real.path[0];bombs.add(first.x+","+first.y);
 starfish.updateAll(.016,ctx);
 assert.ok(!real.path.some(p=>p.x===first.x&&p.y===first.y));
 assert.equal(real.starfishState,"chase");
});
