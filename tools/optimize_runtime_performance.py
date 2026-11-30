from pathlib import Path

p = Path(__file__).resolve().parents[1] / "bombardeirojogo.html"
s = p.read_text(encoding="utf-8")

def replace_once(old, new, label):
    global s
    if s.count(new) == 1:
        return
    count = s.count(old)
    if count != 1:
        raise SystemExit(f"{label}: esperado 1 bloco antigo, encontrado {count}; novo={s.count(new)}")
    s = s.replace(old, new, 1)

replace_once(
'''const drawRowBuckets={crates:Array.from({length:ROWS},()=>[]),coins:Array.from({length:ROWS},()=>[]),spiders:Array.from({length:ROWS},()=>[]),chests:Array.from({length:ROWS},()=>[]),bombs:Array.from({length:ROWS},()=>[]),flames:Array.from({length:ROWS},()=>[]),templeWaves:Array.from({length:ROWS},()=>[]),enemies:enemyDrawRows};
function clearDrawRowBuckets(){for(const rows of Object.values(drawRowBuckets))for(const row of rows)row.length=0}''',
'''const drawRowBuckets={crates:Array.from({length:ROWS},()=>[]),coins:Array.from({length:ROWS},()=>[]),spiders:Array.from({length:ROWS},()=>[]),chests:Array.from({length:ROWS},()=>[]),bombs:Array.from({length:ROWS},()=>[]),flames:Array.from({length:ROWS},()=>[]),templeWaves:Array.from({length:ROWS},()=>[]),enemies:enemyDrawRows};
const drawRowBucketGroups=Object.values(drawRowBuckets);
function clearDrawRowBuckets(){for(const rows of drawRowBucketGroups)for(const row of rows)row.length=0}''',
"draw row buckets")

if "const expiredBombScratch=[];" not in s:
    replace_once(
'''let gameClock=0,lastTime=0,exit={x:-1,y:-1,found:false,spawnTime:0};''',
'''let gameClock=0,lastTime=0,exit={x:-1,y:-1,found:false,spawnTime:0};
const expiredBombScratch=[];''',
"expired bomb scratch")

replace_once(
''' const exploding=bombs.filter(b=>b.t<=0);bombs=bombs.filter(b=>b.t>0);for(const b of exploding)explode(b);if(playerDeathAnimation)return;
 for(const f of flames){f.t-=dt;f.age=(f.age||0)+dt}flames=flames.filter(f=>f.t>0);''',
''' expiredBombScratch.length=0;
 let activeBombWrite=0;
 for(let i=0;i<bombs.length;i++){
  const bomb=bombs[i];
  if(bomb.t<=0)expiredBombScratch.push(bomb);
  else bombs[activeBombWrite++]=bomb;
 }
 bombs.length=activeBombWrite;
 for(let i=0;i<expiredBombScratch.length;i++)explode(expiredBombScratch[i]);
 if(playerDeathAnimation)return;
 let activeFlameWrite=0;
 for(let i=0;i<flames.length;i++){
  const flame=flames[i];flame.t-=dt;flame.age=(flame.age||0)+dt;
  if(flame.t>0)flames[activeFlameWrite++]=flame;
 }
 flames.length=activeFlameWrite;''',
"bomb and flame compaction")

replace_once(
''' for(const enemy of enemies){
  if(!enemy.alive){enemy.deathTimer=Math.max(0,(enemy.deathTimer||0)-dt);continue}''',
''' for(const enemy of enemies){
  if(!enemy||enemy.isOceanStarfish||enemy.isSwampLog||enemy.isBlueFlame||enemy.isSwampGhost||enemy.isSpider||enemy.isForestWorm||enemy.isDesertWhirlwind||enemy.isDiamondCharger||enemy.isCrystalBomb||enemy._diamondPortalTransit)continue;
  if(!enemy.alive){enemy.deathTimer=Math.max(0,(enemy.deathTimer||0)-dt);continue}''',
"general AI specialized enemy guard")

replace_once(
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!e.isStarfishFake&&!e.isSwampLog&&!e.isSpider&&!(e.isDiamondCharger&&(e.diamondState==="stunned"||e.diamondState==="impact"))&&distance(e.x,e.y,player.x,player.y)<.43&&player.inv<=0){hurtPlayer();break}checkWin();''',
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!e.isStarfishFake&&!e.isSwampLog&&!e.isSpider&&!(e.isDiamondCharger&&(e.diamondState==="stunned"||e.diamondState==="impact"))&&distance(e.x,e.y,player.x,player.y)<(e.isOceanStarfish?.37:.43)&&player.inv<=0){hurtPlayer();break}checkWin();''',
"player collision specialized guard")

replace_once(
'''const swampLogUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;enemies=all.filter(e=>!e.isSwampLog);
 try{swampLogUpdateEnemiesBase(dt)}finally{enemies=all}
 if(currentWorld==="swamp"){
  for(const log of all)if(log&&log.isSwampLog)updateSwampLog(log,dt);
 }
};''',
'''const swampLogUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;
 swampLogUpdateEnemiesBase(dt);
 if(currentWorld==="swamp")for(const log of all)if(log&&log.isSwampLog)updateSwampLog(log,dt);
};''',
"swamp log update wrapper")

replace_once(
'''const swampLogUpdatePlayerBase=updatePlayer;
updatePlayer=function(dt){
 const all=enemies;enemies=all.filter(e=>!e.isSwampLog);
 try{swampLogUpdatePlayerBase(dt)}finally{enemies=all}
 if(currentWorld!=="swamp"||player.inv>0)return;
 for(const log of all)if(log&&log.isSwampLog&&log.alive&&!log.burrowing&&log.phase==="surface"&&distance(log.x,log.y,player.x,player.y)<.43){hurtPlayer();break}
};''',
'''const swampLogUpdatePlayerBase=updatePlayer;
updatePlayer=function(dt){
 swampLogUpdatePlayerBase(dt);
 if(currentWorld!=="swamp"||player.inv>0)return;
 for(const log of enemies)if(log&&log.isSwampLog&&log.alive&&!log.burrowing&&log.phase==="surface"&&distance(log.x,log.y,player.x,player.y)<.43){hurtPlayer();break}
};''',
"swamp log player wrapper")

replace_once(
'''const updateEnemiesBeforeBlueFlame=updateEnemies;
updateEnemies=function(dt){
 const all=enemies,regular=all.filter(e=>!e.isBlueFlame);
 enemies=regular;
 updateEnemiesBeforeBlueFlame(dt);
 enemies=all;
 updateBlueFlameEnemies(dt);
};
function updateBlueFlameEnemies(dt){
 const danger=getAllBombDangerCells();''',
'''const updateEnemiesBeforeBlueFlame=updateEnemies;
updateEnemies=function(dt){
 updateEnemiesBeforeBlueFlame(dt);
 if(currentWorld==="ice"&&enemies.some(e=>e&&e.isBlueFlame))updateBlueFlameEnemies(dt);
};
function updateBlueFlameEnemies(dt){
 const danger=getAllBombDangerCells();''',
"blue flame update wrapper")

replace_once(
'''function swampGhostResolveTouchCollisions(danger){
 const active=enemies.filter(g=>g.isSwampGhost&&g.alive&&g.teleporting<=0);
 for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
  const a=active[i],b=active[j];''',
'''function swampGhostResolveTouchCollisions(danger){
 for(let i=0;i<enemies.length;i++){
  const a=enemies[i];if(!a||!a.isSwampGhost||!a.alive||a.teleporting>0)continue;
  for(let j=i+1;j<enemies.length;j++){
  const b=enemies[j];if(!b||!b.isSwampGhost||!b.alive||b.teleporting>0)continue;''',
"swamp ghost collision scan start")

replace_once(
'''  swampGhostStartTeleport(a,destinationA,true,true,true);
  swampGhostStartTeleport(b,destinationB,true,true,true);
 }
}
function drawSwampGhost(g){''',
'''  swampGhostStartTeleport(a,destinationA,true,true,true);
  swampGhostStartTeleport(b,destinationB,true,true,true);
  }
 }
}
function drawSwampGhost(g){''',
"swamp ghost collision scan end")

replace_once(
'''const swampUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){const all=enemies;enemies=all.filter(e=>!e.isSwampGhost);try{swampUpdateEnemiesBase(dt)}finally{enemies=all}if(currentWorld==="swamp"){const danger=getAllBombDangerCells();for(const g of all)if(g.isSwampGhost)updateSwampGhost(g,dt,danger);swampGhostResolveTouchCollisions(danger)}};''',
'''const swampUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;swampUpdateEnemiesBase(dt);
 if(currentWorld==="swamp"){
  const danger=getAllBombDangerCells();
  for(const g of all)if(g&&g.isSwampGhost)updateSwampGhost(g,dt,danger);
  swampGhostResolveTouchCollisions(danger);
 }
};''',
"swamp ghost update wrapper")

replace_once(
'''const spiderUpdatePlayerBase=updatePlayer;
updatePlayer=function(dt){
 const originalHurt=hurtPlayer;
 const allEnemies= enemies;
 // A rotina genérica não calcula dano para a aranha: isso é tratado abaixo
 // por uma única distância curta, evitando o gatilho antigo de tile adjacente.
 enemies=allEnemies.filter(enemy=>!enemy||!enemy.isSpider);
 try{
  spiderUpdatePlayerBase(dt);
 }finally{
  enemies=allEnemies;
  hurtPlayer=originalHurt;
 }
 if(player.inv>0)return;
 for(const spider of allEnemies){''',
'''const spiderUpdatePlayerBase=updatePlayer;
updatePlayer=function(dt){
 spiderUpdatePlayerBase(dt);
 if(player.inv>0||(currentWorld!=="forest"&&currentWorld!=="swamp"))return;
 for(const spider of enemies){''',
"spider player wrapper")

replace_once(
'''const spiderUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;enemies=all.filter(e=>!e.isSpider);
 try{spiderUpdateEnemiesBase(dt)}finally{enemies=all}
 spiderUpdateDisguises(dt);
 const activeSpiders=all.filter(e=>e.isSpider);
 if(activeSpiders.length){const spiderDanger=getAllBombDangerCells();for(const e of activeSpiders)spiderUpdateEnemy(e,dt,spiderDanger)}
};''',
'''const spiderUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;spiderUpdateEnemiesBase(dt);
 if(currentWorld!=="forest"&&currentWorld!=="swamp")return;
 spiderUpdateDisguises(dt);
 let spiderDanger=null;
 for(const e of all)if(e&&e.isSpider){if(!spiderDanger)spiderDanger=getAllBombDangerCells();spiderUpdateEnemy(e,dt,spiderDanger)}
};''',
"spider enemy update wrapper")

replace_once(
'''const updateEnemiesBeforeDiamondPortals=updateEnemies;
updateEnemies=function(dt){
 if(currentWorld!=="diamonds"){updateEnemiesBeforeDiamondPortals(dt);return;}
 const allEnemies=enemies,transiting=allEnemies.filter(e=>e&&e._diamondPortalTransit);
 if(transiting.length){
  enemies=allEnemies.filter(e=>!e._diamondPortalTransit);
  try{updateEnemiesBeforeDiamondPortals(dt)}finally{enemies=allEnemies;}
  for(const enemy of transiting){const transit=enemy._diamondPortalTransit;if(transit){transit.elapsed+=dt;if(transit.elapsed>=transit.duration)enemy._diamondPortalTransit=null;}}
 }else updateEnemiesBeforeDiamondPortals(dt);
 for(const enemy of enemies){''',
'''const updateEnemiesBeforeDiamondPortals=updateEnemies;
updateEnemies=function(dt){
 updateEnemiesBeforeDiamondPortals(dt);
 if(currentWorld!=="diamonds")return;
 const allEnemies=enemies;
 for(const enemy of allEnemies)if(enemy&&enemy._diamondPortalTransit){const transit=enemy._diamondPortalTransit;transit.elapsed+=dt;if(transit.elapsed>=transit.duration)enemy._diamondPortalTransit=null;}
 for(const enemy of allEnemies){''',
"diamond portal update wrapper")

replace_once(
'''const diamondChargerUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;
 if(!all.some(enemy=>enemy&&enemy.isDiamondCharger)){diamondChargerUpdateEnemiesBase(dt);return}
 enemies=all.filter(enemy=>!enemy.isDiamondCharger);
 try{diamondChargerUpdateEnemiesBase(dt)}finally{enemies=all}
 let danger=null,dangerReady=false;''',
'''const diamondChargerUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;
 diamondChargerUpdateEnemiesBase(dt);
 if(currentWorld!=="diamonds")return;
 let danger=null,dangerReady=false;''',
"diamond charger update wrapper")

replace_once(
'''const crystalBombUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;
 if(!all.some(enemy=>enemy&&enemy.isCrystalBomb)){crystalBombUpdateEnemiesBase(dt);return}
 enemies=all.filter(enemy=>!enemy.isCrystalBomb);
 try{crystalBombUpdateEnemiesBase(dt)}finally{enemies=all}
 for(const enemy of all)if(enemy&&enemy.isCrystalBomb){''',
'''const crystalBombUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;
 crystalBombUpdateEnemiesBase(dt);
 if(currentWorld!=="diamonds")return;
 for(const enemy of all)if(enemy&&enemy.isCrystalBomb){''',
"crystal bomb update wrapper")

replace_once(
'''const specialEnemyUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 const all=enemies;enemies=all.filter(e=>!e.isForestWorm&&!e.isDesertWhirlwind);
 try{specialEnemyUpdateEnemiesBase(dt)}finally{enemies=all}
 updateSpecialEnemies(dt);
};''',
'''const specialEnemyUpdateEnemiesBase=updateEnemies;
updateEnemies=function(dt){
 specialEnemyUpdateEnemiesBase(dt);
 if(currentWorld==="forest"||currentWorld==="desert")updateSpecialEnemies(dt);
};''',
"special enemy update wrapper")

replace_once(
'''   const minDistance=enemyCollisionRadius(a)+enemyCollisionRadius(b)+.10;
   if(distance(a.x,a.y,b.x,b.y)>=minDistance)continue;''',
'''   const minDistance=enemyCollisionRadius(a)+enemyCollisionRadius(b)+.10,dx=a.x-b.x,dy=a.y-b.y;
   if(dx*dx+dy*dy>=minDistance*minDistance)continue;''',
"collision distance squared")

# Rastro compartilhado e limitado de bolhas para qualquer inimigo do Reino das Águas.
# A chamada fica no ponto comum de desenho: inimigos atuais e futuros recebem o efeito automaticamente.
bubble_trail_anchor = "function drawEnemy(e){"
if s.count(bubble_trail_anchor) != 1:
    raise SystemExit(f"Rastros oceânicos: esperado 1 drawEnemy comum, encontrado {s.count(bubble_trail_anchor)}")
bubble_trail_code = """function drawOceanEnemyBubbleTrail(e){
 if(!e)return;
 const now=gameClock||0;
 let particles=e._oceanBubbleTrail;
 if(!particles){particles=[];e._oceanBubbleTrail=particles}
 const lastX=e._oceanBubbleLastX,lastY=e._oceanBubbleLastY;
 if(e.alive!==false&&lastX!==undefined){
  const dx=e.x-lastX,dy=e.y-lastY,movedSq=dx*dx+dy*dy;
  if(movedSq>.0009&&now-(e._oceanBubbleLastEmit===undefined?-1:e._oceanBubbleLastEmit)>=.105){
   const inv=1/Math.sqrt(movedSq);
   if(particles.length>=5)particles.splice(0,1);
   const phase=(now*17+e.x*13+e.y*7)%1;
   particles.push({x:e.x-dx*inv*.22,y:e.y-dy*inv*.22,age:0,life:.46+phase*.12,radius:.032+phase*.012,driftX:-dx*inv*.035,driftY:-dy*inv*.035});
   e._oceanBubbleLastEmit=now;
  }
 }
 e._oceanBubbleLastX=e.x;e._oceanBubbleLastY=e.y;
 const previousTime=e._oceanBubbleTrailTime,delta=previousTime===undefined?0:Math.min(.05,Math.max(0,now-previousTime));
 e._oceanBubbleTrailTime=now;
 let write=0;
 for(let i=0;i<particles.length;i++){
  const p=particles[i];p.age+=delta;
  if(p.age<p.life){p.x+=p.driftX*delta;p.y+=p.driftY*delta;particles[write++]=p}
 }
 particles.length=write;
 if(!particles.length)return;
 ctx.save();ctx.globalCompositeOperation="screen";
 for(let i=0;i<particles.length;i++){
  const p=particles[i],fade=1-p.age/p.life,x=ox+p.x*TILE,y=oy+p.y*TILE,r=(p.radius+p.age*.012)*TILE;
  ctx.globalAlpha=.2*fade;ctx.fillStyle="#b8f4ff";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.78*fade;ctx.strokeStyle="#e9fdff";ctx.lineWidth=.85;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.62*fade;ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(x-r*.28,y-r*.3,Math.max(.45,r*.2),0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function drawEnemy(e){
 if(currentWorld==="ocean")drawOceanEnemyBubbleTrail(e);"""
s = s.replace(bubble_trail_anchor, bubble_trail_code, 1)


# Estrela-do-mar imitadora: integração controlada no motor principal.
replace_once(
''' const baseEnemyCount=4+Math.floor(Math.random()*3),
   count=currentWorld==="forest"&&level>=4&&level<=9?Math.max(2,baseEnemyCount-2):baseEnemyCount,''',
''' const baseEnemyCount=4+Math.floor(Math.random()*3),
   oceanStarfishCount=currentWorld==="ocean"&&level>=5&&level<=9?3:0,
   count=(currentWorld==="ocean"&&level>=5&&level<=9)?Math.max(1,baseEnemyCount-2):currentWorld==="forest"&&level>=4&&level<=9?Math.max(2,baseEnemyCount-2):baseEnemyCount,''',
"starfish spawn count")
replace_once(
'''   mushroomCount=currentWorld==="diamonds"?0:level>=5&&level<=9?Math.min(2,Math.max(1,Math.ceil(count/3)),count):level>=4&&level<=8?Math.min(2,Math.floor(Math.random()*3),count):0,''',
'''   mushroomCount=currentWorld==="ocean"&&level>=5&&level<=9?0:currentWorld==="diamonds"?0:level>=5&&level<=9?Math.min(2,Math.max(1,Math.ceil(count/3)),count):level>=4&&level<=8?Math.min(2,Math.floor(Math.random()*3),count):0,''',
"remove common mushroom from starfish phases")
replace_once(
'''   spawnPositions=createEnemySpawnPositions(count+builderCount+snowmanCount+templeBruteCount+templeEliteCount);prepareCoinDrops();
  const slots=shuffleArray(Array.from({length:spawnPositions.length},(_,i)=>i)),builderSlots=new Set(slots.splice(0,builderCount)),mushroomSlots=new Set(slots.splice(0,mushroomCount)),hornedSlots=new Set(slots.splice(0,hornedCount)),snowmanSlots=new Set(slots.splice(0,snowmanCount)),templeBruteSlots=new Set(slots.splice(0,templeBruteCount)),templeEliteSlots=new Set(slots.splice(0,templeEliteCount)),hunterSlots=new Set(slots.slice(0,Math.min(3,slots.length)));''',
'''   spawnPositions=createEnemySpawnPositions(count+oceanStarfishCount+builderCount+snowmanCount+templeBruteCount+templeEliteCount);prepareCoinDrops();
  const slots=shuffleArray(Array.from({length:spawnPositions.length},(_,i)=>i)),starfishSlots=new Set(slots.splice(0,oceanStarfishCount)),builderSlots=new Set(slots.splice(0,builderCount)),mushroomSlots=new Set(slots.splice(0,mushroomCount)),hornedSlots=new Set(slots.splice(0,hornedCount)),snowmanSlots=new Set(slots.splice(0,snowmanCount)),templeBruteSlots=new Set(slots.splice(0,templeBruteCount)),templeEliteSlots=new Set(slots.splice(0,templeEliteCount)),hunterSlots=new Set(slots.slice(0,Math.min(3,slots.length)));''',
"starfish spawn slots")
replace_once(
'''spawnPositions.forEach((p,index)=>{const isBuilder=currentWorld!=="diamonds"&&builderSlots.has(index),isMushroom=currentWorld!=="diamonds"&&mushroomSlots.has(index),isHorned=currentWorld!=="diamonds"&&hornedSlots.has(index),isSnowman=snowmanSlots.has(index),isTempleElite=templeEliteSlots.has(index),isBrute=templeBruteSlots.has(index)||isTempleElite,isHunter=isSnowman||(!isBuilder&&!isMushroom&&!isHorned&&(level>=5&&level<=9?true:hunterSlots.has(index))),isOceanCrustacean=currentWorld==="ocean"&&Math.random()<OCEAN_CRAB_SPAWN_CHANCE,baseSpeed=1.35+Math.min(level*.07,.9);enemies.push({x:p.x+.5,y:p.y+.5,forestColorIndex:Math.floor(Math.random()*4),isOceanCrustacean,oceanCrabVariant:Math.floor(Math.random()*4),speed:baseSpeed*(isBrute?.92:1),baseSpeed:baseSpeed*(isBrute?.92:1),huntSpeed:baseSpeed*(isBuilder?1.62:isSnowman?1.55:isHorned?1.72:isHunter&&!isBrute?1.55:isBrute?1.35:1.28),isBuilder,isHunter:isHunter&&!isBrute,isHorned,isMushroom,isSnowman,isBrute,isTempleElite,isEnraged:false,hp:isOceanCrustacean?3:isTempleElite?5:isSnowman?3:isBuilder?3:isBrute?4:isHunter||isHorned?2:1,maxHp:isOceanCrustacean?3:isTempleElite?5:isSnowman?3:isBuilder?3:isBrute?4:isHunter||isHorned?2:1,hitFlash:0,hurtTimer:0,deathTimer:0,facingX:0,facingY:1,path:[],repath:0,alive:true,mode:"patrol",alert:0,lastSeen:null,patrolTarget:null,patrolWait:Math.random()*.8,patrolDirection:Math.random()<.5?1:-1,visionTimer:Math.random()*.08,seesPlayer:false,teleportTimer:7+Math.random()*5,burrowTimer:0,burrowDuration:.72,emergeTimer:0,burrowing:false,evadeTimer:0,evadeRepath:0,bombEscapePending:false,bombReactionTimer:0,building:false,buildTimer:0,buildCheckTimer:0,freezingBomb:null,freezeCooldown:0,templeBruteAttackState:"idle",templeBruteAttackTimer:0})})''',
'''  spawnPositions.forEach((p,index)=>{const isOceanStarfish=currentWorld==="ocean"&&starfishSlots.has(index),isBuilder=currentWorld!=="diamonds"&&builderSlots.has(index),isMushroom=currentWorld!=="diamonds"&&mushroomSlots.has(index),isHorned=currentWorld!=="diamonds"&&hornedSlots.has(index),isSnowman=snowmanSlots.has(index),isTempleElite=templeEliteSlots.has(index),isBrute=templeBruteSlots.has(index)||isTempleElite,isHunter=!isOceanStarfish&&(isSnowman||(!isBuilder&&!isMushroom&&!isHorned&&(level>=5&&level<=9?true:hunterSlots.has(index)))),isOceanCrustacean=currentWorld==="ocean"&&!isOceanStarfish&&Math.random()<OCEAN_CRAB_SPAWN_CHANCE,baseSpeed=1.35+Math.min(level*.07,.9);enemies.push({x:p.x+.5,y:p.y+.5,forestColorIndex:Math.floor(Math.random()*4),isOceanStarfish,isStarfishFake:false,starfishState:"idle",starfishGroup:0,starfishFloatPhase:Math.random()*Math.PI*2,starfishTriggerCooldown:0,isOceanCrustacean,oceanCrabVariant:Math.floor(Math.random()*4),speed:isOceanStarfish?0:baseSpeed*(isBrute?.92:1),baseSpeed:baseSpeed*(isBrute?.92:1),huntSpeed:baseSpeed*(isBuilder?1.62:isSnowman?1.55:isHorned?1.72:isHunter&&!isBrute?1.55:isBrute?1.35:1.28),isBuilder,isHunter:isHunter&&!isBrute,isHorned,isMushroom,isSnowman,isBrute,isTempleElite,isEnraged:false,hp:isOceanStarfish?2:isOceanCrustacean?3:isTempleElite?5:isSnowman?3:isBuilder?3:isBrute?4:isHunter||isHorned?2:1,maxHp:isOceanStarfish?2:isOceanCrustacean?3:isTempleElite?5:isSnowman?3:isBuilder?3:isBrute?4:isHunter||isHorned?2:1,hitFlash:0,hurtTimer:0,deathTimer:0,facingX:0,facingY:1,path:[],repath:0,alive:true,mode:"patrol",alert:0,lastSeen:null,patrolTarget:null,patrolWait:Math.random()*.8,patrolDirection:Math.random()<.5?1:-1,visionTimer:Math.random()*.08,seesPlayer:false,teleportTimer:7+Math.random()*5,burrowTimer:0,burrowDuration:.72,emergeTimer:0,burrowing:false,evadeTimer:0,evadeRepath:0,bombEscapePending:false,bombReactionTimer:0,building:false,buildTimer:0,buildCheckTimer:0,freezingBomb:null,freezeCooldown:0,templeBruteAttackState:"idle",templeBruteAttackTimer:0})})''',
"create starfish enemies")
replace_once(
'''function damageEnemy(enemy){if(enemy&&enemy.isOceanStarfish){const module=window.BombardeiroOceanStarfishModule;if(!module)return;playSfx("enemyHit");const result=module.damageEnemy(enemy,{enemies,player});enemy.hitFlash=.24;if(result==="dead")killEnemy(enemy);return}if(!enemy.alive||enemy.burrowing)return;playSfx("enemyHit");''',
'''function damageEnemy(enemy){if(enemy&&enemy.isOceanStarfish){const module=window.BombardeiroOceanStarfishModule;if(!module)return;playSfx("enemyHit");const result=module.damageEnemy(enemy,{world:currentWorld,enemies,player,cols:COLS,rows:ROWS,tileAt,bombAt,danger:getAllBombDangerCells(),findEnemyRoute,followEnemyPath});enemy.hitFlash=.24;if(result==="dead")killEnemy(enemy);return}if(!enemy.alive||enemy.burrowing)return;''',
"starfish bomb damage")
replace_once(
'''function updateEnemies(dt){
 const danger=getAllBombDangerCells();
 for(const enemy of enemies){
  if(!enemy||enemy.isSwampLog''',
'''function updateEnemies(dt){
 const danger=getAllBombDangerCells();
 if(currentWorld==="ocean"&&window.BombardeiroOceanStarfishModule)window.BombardeiroOceanStarfishModule.updateAll(dt,{world:currentWorld,enemies,player,cols:COLS,rows:ROWS,tileAt,bombAt,danger,findEnemyRoute,followEnemyPath});
 for(const enemy of enemies){
  if(!enemy||enemy.isOceanStarfish||enemy.isSwampLog''',
"starfish update hook")
replace_once(
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!e.isSwampLog&&!e.isSpider&&!(e.isDiamondCharger''',
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!e.isStarfishFake&&!e.isSwampLog&&!e.isSpider&&!(e.isDiamondCharger''',
"starfish fake player collision")
replace_once(
'''function drawEnemy(e){''',
'''function drawEnemy(e){
 if(e&&e.isOceanStarfish){const module=window.BombardeiroOceanStarfishModule;if(module){module.drawStarfish(e,ctx,{ox,oy,tile:TILE});return}}''',
"starfish draw hook")
replace_once(
'''</body>''',
'''<script src="game-assets/scripts/enemies/ocean-starfish.js"></script>
</body>''',
"load ocean starfish module")


# Arena 2 automática: sorteia uma das quatro direções e divide os inimigos
# originais entre as duas cópias do mapa, sem duplicar a quantidade de inimigos.
replace_once(
'''const W=960,H=640,TILE=48,COLS=19;let ROWS=13,oy=(H-ROWS*TILE)/2;const ox=(W-COLS*TILE)/2;''',
'''const W=960,H=640,TILE=48;let COLS=19,ROWS=13,oy=(H-ROWS*TILE)/2;const forestArenaBaseOx=(W-19*TILE)/2;let ox=forestArenaBaseOx;''',
"arena 2 camera dimensions")

replace_once(
'''function isForestPassageSpawnBuffer(x,y){
 // Na fase 1 da Floresta, reserva três fileiras e cinco colunas
 // ao redor das duas entradas do corredor entre as arenas.
 return currentWorld==="forest"&&level===1&&Math.abs(x-9)<=2&&(y<=2||y>=ROWS-3);
}''',
'''function isForestPassageSpawnBuffer(x,y){
 if(currentWorld!=="forest"||level!==1)return false;
 const direction=typeof forestArenaDirection==="undefined"?"down":forestArenaDirection;
 if(direction==="up")return Math.abs(x-9)<=2&&y<=2;
 if(direction==="down")return Math.abs(x-9)<=2&&y>=ROWS-3;
 if(direction==="left")return Math.abs(y-6)<=2&&x<=2;
 return Math.abs(y-6)<=2&&x>=COLS-3;
}''',
"arena 2 directional spawn buffer")

replace_once(
'''function rebuildStaticMapCache(){
 cachedTileThemeIndex=Math.max(0,Math.min(9,level-1));
 staticFloorCtx.clearRect(0,0,W,27*TILE);indestructibleTilePositions.length=0;destructibleTilePositions.length=0;
 for(let y=0;y<ROWS;y++){
  const rowCtx=staticRowCtx[y],rowOffset=oy+y*TILE;rowCtx.clearRect(0,0,W,TILE);
  for(let x=0;x<COLS;x++){drawTileTo(staticFloorCtx,x,y,0,oy);const type=map[y][x];if(type===1)indestructibleTilePositions.push({x,y});else if(type===2)destructibleTilePositions.push({x,y});if(type!==0)drawTileTo(rowCtx,x,y,type,rowOffset)}
 }
}''',
'''function rebuildStaticMapCache(){
 const cameraOx=ox,cacheWidth=forestArenaBaseOx+COLS*TILE;
 ox=forestArenaBaseOx;
 if(staticFloorCanvas.width!==cacheWidth)staticFloorCanvas.width=cacheWidth;
 if(staticFloorCanvas.height!==27*TILE)staticFloorCanvas.height=27*TILE;
 for(const canvas of staticRowCanvases)if(canvas.width!==cacheWidth)canvas.width=cacheWidth;
 cachedTileThemeIndex=Math.max(0,Math.min(9,level-1));
 staticFloorCtx.clearRect(0,0,cacheWidth,27*TILE);indestructibleTilePositions.length=0;destructibleTilePositions.length=0;
 for(let y=0;y<ROWS;y++){
  const rowCtx=staticRowCtx[y],rowOffset=oy+y*TILE;rowCtx.clearRect(0,0,cacheWidth,TILE);
  for(let x=0;x<COLS;x++){drawTileTo(staticFloorCtx,x,y,0,oy);const type=map[y][x];if(type===1)indestructibleTilePositions.push({x,y});else if(type===2)destructibleTilePositions.push({x,y});if(type!==0)drawTileTo(rowCtx,x,y,type,rowOffset)}
 }
 ox=cameraOx;
}''',
"arena 2 wide static map cache")

replace_once(
''' ctx.drawImage(staticFloorCanvas,0,oy);''',
''' ctx.drawImage(staticFloorCanvas,ox-forestArenaBaseOx,oy);''',
"arena 2 floor camera")
replace_once(
''' for(let y=0;y<ROWS;y++)ctx.drawImage(staticRowCanvases[y],0,oy+y*TILE);''',
''' for(let y=0;y<ROWS;y++)ctx.drawImage(staticRowCanvases[y],ox-forestArenaBaseOx,oy+y*TILE);''',
"arena 2 row camera")

forest_start = "/* FLORESTA — duas arenas empilhadas apenas na fase 1, com uma única arena ativa por vez. */"
forest_end = "\n\n})();"
if s.count(forest_start) != 1:
    if "/* FLORESTA — ARENA 2 AUTOMÁTICA" not in s:
        raise SystemExit(f"Arena 2: bloco antigo não localizado de forma única ({s.count(forest_start)}).")
    forest_start = "/* FLORESTA — ARENA 2 AUTOMÁTICA"
start = s.index(forest_start)
end = s.index(forest_end, start)
forest_section = r'''/* FLORESTA — ARENA 2 AUTOMÁTICA, SORTEADA ENTRE CIMA, BAIXO, ESQUERDA E DIREITA. */
let forestDoubleArenaActive=false,forestMainEnemies=[],forestExtraEnemies=[],forestArenaArea="main";
var forestArenaDirection="down";let forestArenaOrientation="vertical";
let forestMainOffsetX=0,forestMainOffsetY=0,forestExtraOffsetX=0,forestExtraOffsetY=0;
let forestCameraTargetOx=forestArenaBaseOx,forestCameraTargetOy=8,forestCameraTransition=null;
function forestShiftEntity(entity,dx,dy){
 if(!entity||typeof entity!=="object")return;
 for(const key of ["x","renderX","startX","toX","fromX","_previousX"])if(Number.isFinite(entity[key]))entity[key]+=dx;
 for(const key of ["y","renderY","startY","toY","fromY","_previousY"])if(Number.isFinite(entity[key]))entity[key]+=dy;
 for(const key of ["lastSeen","patrolTarget"])if(entity[key]){
  if(Number.isFinite(entity[key].x))entity[key].x+=dx;
  if(Number.isFinite(entity[key].y))entity[key].y+=dy;
 }
 if(Array.isArray(entity.path))for(const point of entity.path)if(point){
  if(Number.isFinite(point.x))point.x+=dx;
  if(Number.isFinite(point.y))point.y+=dy;
 }
}
function forestShiftList(list,dx,dy){if(Array.isArray(list))for(const item of list)forestShiftEntity(item,dx,dy)}
function forestShiftLists(lists,dx,dy){for(const list of lists)forestShiftList(list,dx,dy)}
function forestEnsureArenaRows(){
 while(staticRowCanvases.length<27){const canvas=document.createElement("canvas");canvas.width=W;canvas.height=TILE;staticRowCanvases.push(canvas);staticRowCtx.push(canvas.getContext("2d"))}
 while(enemyDrawRows.length<27)enemyDrawRows.push([]);
 for(const rows of drawRowBucketGroups)while(rows.length<27)rows.push([]);
 const cacheWidth=forestArenaBaseOx+COLS*TILE;
 if(staticFloorCanvas.width!==cacheWidth)staticFloorCanvas.width=cacheWidth;
 if(staticFloorCanvas.height!==27*TILE)staticFloorCanvas.height=27*TILE;
 for(const canvas of staticRowCanvases)if(canvas.width!==cacheWidth)canvas.width=cacheWidth;
}
function forestOffsetForArea(area){
 return area==="main"?{x:forestMainOffsetX,y:forestMainOffsetY}:{x:forestExtraOffsetX,y:forestExtraOffsetY};
}
function forestCameraForArea(area){
 const offset=forestOffsetForArea(area);
 return {x:forestArenaBaseOx-offset.x*TILE,y:8-offset.y*TILE};
}
function forestPlacePlayerAtMainSpawn(){
 const safeCells=[[1,1],[2,1],[1,2],[2,2],[3,1],[1,3]];
 const safeKeys=new Set();
 for(const [x,y] of safeCells){
  const mx=x+forestMainOffsetX,my=y+forestMainOffsetY;
  if(map[my]&&map[my][mx]!==undefined)map[my][mx]=0;
  safeKeys.add(cellKey(mx,my));
 }
 const spawnBombs=bombs.filter(b=>safeKeys.has(cellKey(Math.floor(b.x),Math.floor(b.y))));
 for(const bomb of spawnBombs)if(!bomb.activeSlotReleased)activeBombs=Math.max(0,activeBombs-1);
 if(spawnBombs.length)bombs=bombs.filter(b=>!spawnBombs.includes(b));
 player.x=1.5+forestMainOffsetX;player.y=1.5+forestMainOffsetY;player.passBomb=null;
}
function forestMoveCameraToArena(area){
 const target=forestCameraForArea(area);
 forestCameraTargetOx=target.x;forestCameraTargetOy=target.y;
 forestCameraTransition={fromX:ox,fromY:oy,toX:target.x,toY:target.y,elapsed:0,duration:.20};
}
const forestDoubleArenaNewLevelBase=newLevel;
newLevel=function(preservePowerUps=false){
 COLS=19;ROWS=13;ox=forestArenaBaseOx;oy=(H-ROWS*TILE)/2;
 forestDoubleArenaActive=false;forestMainEnemies=[];forestExtraEnemies=[];forestArenaArea="main";
 forestArenaDirection=currentWorld==="forest"&&level===1?["up","down","left","right"][Math.floor(Math.random()*4)]:"down";
 forestDoubleArenaNewLevelBase(preservePowerUps);
 if(currentWorld!=="forest"||level!==1)return;
 const originalMap=map.map(row=>row.slice());
 const arena1=originalMap.map(row=>row.slice()),arena2=originalMap.map(row=>row.slice());
 const originalEnemies=shuffleArray(enemies.slice()),mainCount=Math.max(1,Math.ceil(originalEnemies.length/2));
 forestMainEnemies=originalEnemies.slice(0,mainCount);
 forestExtraEnemies=originalEnemies.slice(mainCount);
 const extraCoins=coinsOnMap.map(coin=>({...coin})),extraPuddles=waterPuddles.map(puddle=>({...puddle}));
 const originalPuddleKeys=Array.from(waterPuddleCells),originalCoinDrops={...coinDrops};
 forestArenaOrientation=(forestArenaDirection==="left"||forestArenaDirection==="right")?"horizontal":"vertical";
 if(forestArenaOrientation==="vertical"){
  COLS=19;ROWS=27;
  const first=forestArenaDirection==="up"?arena2:arena1,second=forestArenaDirection==="up"?arena1:arena2;
  first[ROWS-15][9]=0;second[0][9]=0;
  const connector=Array.from({length:COLS},(_,x)=>x===9?0:1);
  map=[...first,connector,...second];
  forestMainOffsetY=forestArenaDirection==="up"?14:0;forestExtraOffsetY=forestArenaDirection==="up"?0:14;
  forestMainOffsetX=0;forestExtraOffsetX=0;
 }else{
  COLS=39;ROWS=13;
  const first=forestArenaDirection==="left"?arena2:arena1,second=forestArenaDirection==="left"?arena1:arena2;
  map=Array.from({length:ROWS},(_,y)=>[...first[y],y===6?0:1,...second[y]]);
  map[6][18]=0;map[6][19]=0;map[6][20]=0;
  forestMainOffsetX=forestArenaDirection==="left"?20:0;forestExtraOffsetX=forestArenaDirection==="left"?0:20;
  forestMainOffsetY=0;forestExtraOffsetY=0;
 }
 for(const enemy of forestMainEnemies)forestShiftEntity(enemy,forestMainOffsetX,forestMainOffsetY);
 for(const enemy of forestExtraEnemies)forestShiftEntity(enemy,forestExtraOffsetX,forestExtraOffsetY);
 const mainLists=[coinsOnMap,waterPuddles,treasureChests,burningCrates,bombs,flames,dirtParticles,waterParticles,builderBuildAnimations,treasureEffects,destroyedBlockEffects,diamondChargerParticles];
 forestShiftLists(mainLists,forestMainOffsetX,forestMainOffsetY);
 forestShiftLists([extraCoins,extraPuddles],forestExtraOffsetX,forestExtraOffsetY);
 coinsOnMap.push(...extraCoins);waterPuddles.push(...extraPuddles);
 if(typeof spiderDisguises!=="undefined"){forestShiftList(spiderDisguises,forestMainOffsetX,forestMainOffsetY)}
 if(typeof forestWorms!=="undefined")forestShiftList(forestWorms,forestMainOffsetX,forestMainOffsetY);
 if(typeof forestWormParticles!=="undefined")forestShiftList(forestWormParticles,forestMainOffsetX,forestMainOffsetY);
 waterPuddleCells.clear();
 for(const key of originalPuddleKeys){
  const parts=key.split(",").map(Number);if(parts.length!==2)continue;
  waterPuddleCells.add(cellKey(parts[0]+forestMainOffsetX,parts[1]+forestMainOffsetY));
  waterPuddleCells.add(cellKey(parts[0]+forestExtraOffsetX,parts[1]+forestExtraOffsetY));
 }
 coinDrops={};
 for(const key of Object.keys(originalCoinDrops)){
  const parts=key.split(",").map(Number);if(parts.length!==2)continue;
  coinDrops[cellKey(parts[0]+forestMainOffsetX,parts[1]+forestMainOffsetY)]=originalCoinDrops[key];
  coinDrops[cellKey(parts[0]+forestExtraOffsetX,parts[1]+forestExtraOffsetY)]=originalCoinDrops[key];
 }
 enemies=forestMainEnemies;
 forestPlacePlayerAtMainSpawn();
 forestArenaArea="main";forestDoubleArenaActive=true;
 const camera=forestCameraForArea("main");
 forestCameraTargetOx=camera.x;forestCameraTargetOy=camera.y;forestCameraTransition=null;ox=camera.x;oy=camera.y;
 forestEnsureArenaRows();rebuildStaticMapCache();
};
const forestDoubleArenaAllEnemiesBase=allEnemiesDefeated;
allEnemiesDefeated=function(){
 if(!forestDoubleArenaActive)return forestDoubleArenaAllEnemiesBase();
 const total=forestMainEnemies.length+forestExtraEnemies.length;
 return total>0&&forestMainEnemies.every(enemy=>!enemy.alive)&&forestExtraEnemies.every(enemy=>!enemy.alive);
};
function forestClampEnemyToArena(enemy,area){
 if(!enemy||!Number.isFinite(enemy.x)||!Number.isFinite(enemy.y))return;
 let clamped=false;
 if(forestArenaOrientation==="vertical"){
  const offset=area==="main"?forestMainOffsetY:forestExtraOffsetY;
  if(offset===0&&enemy.y>12.5){forestShiftEntity(enemy,0,12.5-enemy.y);clamped=true}
  else if(offset===14&&enemy.y<14.5){forestShiftEntity(enemy,0,14.5-enemy.y);clamped=true}
 }else{
  const offset=area==="main"?forestMainOffsetX:forestExtraOffsetX;
  if(offset===0&&enemy.x>18.5){forestShiftEntity(enemy,18.5-enemy.x,0);clamped=true}
  else if(offset===20&&enemy.x<20.5){forestShiftEntity(enemy,20.5-enemy.x,0);clamped=true}
 }
 if(!clamped)return;
 enemy.path=[];enemy.repath=0;enemy.patrolTarget=null;enemy.patrolWait=0;enemy.evadeRepath=0;
}
function forestClampEnemyArenaBoundaries(){
 if(!forestDoubleArenaActive)return;
 for(const enemy of forestMainEnemies)forestClampEnemyToArena(enemy,"main");
 for(const enemy of forestExtraEnemies)forestClampEnemyToArena(enemy,"extra");
}
const forestDoubleArenaUpdateBase=update;
update=function(dt){
 forestDoubleArenaUpdateBase(dt);
 if(!forestDoubleArenaActive||!player)return;
 forestClampEnemyArenaBoundaries();
 let nextArea="main";
 if(forestArenaOrientation==="vertical"){
  const inMain=forestMainOffsetY===0?player.y<13.5:player.y>13.5;
  nextArea=inMain?"main":"extra";
 }else{
  const inMain=forestMainOffsetX===0?player.x<19.5:player.x>19.5;
  nextArea=inMain?"main":"extra";
 }
 if(nextArea!==forestArenaArea){
  if(nextArea==="main"){forestExtraEnemies=enemies;enemies=forestMainEnemies}
  else{forestMainEnemies=enemies;enemies=forestExtraEnemies}
  forestArenaArea=nextArea;forestMoveCameraToArena(nextArea);
 }
 if(forestCameraTransition){
  const transition=forestCameraTransition;
  transition.elapsed=Math.min(transition.duration,transition.elapsed+Math.max(0,dt));
  const progress=transition.duration>0?transition.elapsed/transition.duration:1,eased=1-Math.pow(1-progress,3);
  ox=transition.fromX+(transition.toX-transition.fromX)*eased;
  oy=transition.fromY+(transition.toY-transition.fromY)*eased;
  if(progress>=1){ox=transition.toX;oy=transition.toY;forestCameraTransition=null}
 }else{ox=forestCameraTargetOx;oy=forestCameraTargetOy}
};
const forestDoubleArenaRespawnBase=restorePlayerAtSafeSpawn;
restorePlayerAtSafeSpawn=function(){
 if(!forestDoubleArenaActive){forestDoubleArenaRespawnBase();return}
 if(forestArenaArea==="extra"){forestExtraEnemies=enemies;enemies=forestMainEnemies;forestArenaArea="main"}
 forestDoubleArenaRespawnBase();
 forestPlacePlayerAtMainSpawn();
 const camera=forestCameraForArea("main");
 forestCameraTargetOx=camera.x;forestCameraTargetOy=camera.y;forestCameraTransition=null;ox=camera.x;oy=camera.y;
 rebuildStaticMapCache();
};'''
s = s[:start] + forest_section + s[end:]


# Pools de colisão: reutilizam os arrays temporários de chamas entre quadros.
# Não alteram duração, posição, dano ou desenho das chamas; apenas evitam lixo de memória.
replace_once(
'''const flameBuckets=new Map();''',
'''const flameBuckets=new Map(),flameBucketPool=[];
let flameBucketPoolUsed=0;''',
"reusable flame collision buckets")

replace_once(
''' flameBuckets.clear();
 for(const f of flames){const key=cellKey(f.x,f.y);let bucket=flameBuckets.get(key);if(!bucket){bucket=[];flameBuckets.set(key,bucket)}bucket.push(f)}''',
''' for(let i=0;i<flameBucketPoolUsed;i++)flameBucketPool[i].length=0;
 flameBucketPoolUsed=0;flameBuckets.clear();
 for(const f of flames){
  const key=cellKey(f.x,f.y);let bucket=flameBuckets.get(key);
  if(!bucket){
   bucket=flameBucketPool[flameBucketPoolUsed];
   if(!bucket){bucket=[];flameBucketPool.push(bucket)}
   flameBucketPoolUsed++;flameBuckets.set(key,bucket);
  }
  bucket.push(f);
 }''',
"reuse flame collision bucket arrays")

# Cache permanente para as células de caixas em chamas na composição do Mundo das Águas.
# A camada continua atualizando na mesma frequência e com os mesmos sprites/quadros.
replace_once(
'''function drawOceanDestructibleBlocks(){''',
'''const oceanBurningCrateCells=new Set();
function drawOceanDestructibleBlocks(){''',
"reusable ocean burning-crate lookup")

replace_once(
'''  const frameBase=Math.floor(gameClock*(false?10:18))%OCEAN_BUBBLE_BLOCK_FRAME_COUNT,burningCrateCells=burningCrates.length?new Set(burningCrates.map(crate=>crate.y*COLS+crate.x)):null;''',
'''  const frameBase=Math.floor(gameClock*(false?10:18))%OCEAN_BUBBLE_BLOCK_FRAME_COUNT,burningCrateCells=oceanBurningCrateCells;
  burningCrateCells.clear();
  for(const crate of burningCrates)burningCrateCells.add(crate.y*COLS+crate.x);''',
"reuse ocean burning-crate lookup")


# Coleta de moedas: compacta a lista existente, sem criar um novo array a cada movimento.
# Som, pontuação, HUD e mensagens continuam sendo disparados no mesmo instante.
replace_once(
'''function collectCoins(){
 coinsOnMap=coinsOnMap.filter(c=>{
  if(distance(player.x,player.y,c.x,c.y)>.58)return true;
  // O efeito sonoro é disparado no primeiro ponto da detecção da coleta,
  // antes de atualizar o saldo ou exibir qualquer aviso visual.
  playSfx("coin");
  const value=Number.isFinite(c.value)?c.value:coinValue(c.type);coins+=value;
  updateHUD();message("+"+value+" MOEDAS!");
  return false;
 });
}''',
'''function collectCoins(){
 let coinWrite=0;
 for(let i=0;i<coinsOnMap.length;i++){
  const c=coinsOnMap[i];
  if(distance(player.x,player.y,c.x,c.y)>.58){coinsOnMap[coinWrite++]=c;continue}
  // O efeito sonoro é disparado no primeiro ponto da detecção da coleta,
  // antes de atualizar o saldo ou exibir qualquer aviso visual.
  playSfx("coin");
  const value=Number.isFinite(c.value)?c.value:coinValue(c.type);coins+=value;
  updateHUD();message("+"+value+" MOEDAS!");
 }
 coinsOnMap.length=coinWrite;
}''',
"coin list in-place compaction")

# Desenho dos tiros de bolha: reutiliza a lista filtrada entre inimigos e quadros.
# drawBubbles consome o array sincronamente e não o modifica.
replace_once(
'''function drawOceanCrustaceanBubbleShots(enemy){
 const module=window.BombardeiroOceanCrustaceanModule;if(!module||currentWorld!=="ocean")return;
 const shots=oceanCrustaceanBubbleShots.filter(shot=>shot.enemy===enemy);
 if(shots.length)module.drawBubbles(ctx,shots,[],oceanCrustaceanBubbleOptions());
}''',
'''const oceanCrustaceanBubbleShotScratch=[];
function drawOceanCrustaceanBubbleShots(enemy){
 const module=window.BombardeiroOceanCrustaceanModule;if(!module||currentWorld!=="ocean")return;
 const shots=oceanCrustaceanBubbleShotScratch;shots.length=0;
 for(const shot of oceanCrustaceanBubbleShots)if(shot.enemy===enemy)shots.push(shot);
 if(shots.length)module.drawBubbles(ctx,shots,[],oceanCrustaceanBubbleOptions());
}''',
"reuse ocean crustacean shot draw list")


# Contato com a grama em chamas: mantém dois Sets por entidade e os alterna.
# Fora do Mundo dos Templos, apenas limpa o estado anterior; não cria Sets por quadro.
replace_once(
'''function applyTempleGrassFireContact(entity,r,isPlayer=false){
 if(currentWorld!=="temples"||!templeGrassTufts.length){entity._templeGrassFireContacts=new Set();return false}
 const active=new Set();
 for(const tuft of templeGrassTufts)if(tuft.burning&&circleRectCollision(entity.x,entity.y,r,tuft.x,tuft.y,1,1))active.add(cellKey(tuft.x,tuft.y));
 const previous=entity._templeGrassFireContacts||new Set();let entered=false;
 for(const key of active)if(!previous.has(key)){entered=true;break}
 entity._templeGrassFireContacts=active;
 if(!entered)return false;
 if(isPlayer){entity.inv=0;hurtPlayer();entity._templeGrassFireContacts=new Set();return true}
 damageEnemy(entity);return true;
}''',
'''function applyTempleGrassFireContact(entity,r,isPlayer=false){
 if(currentWorld!=="temples"||!templeGrassTufts.length){
  if(entity._templeGrassFireContacts)entity._templeGrassFireContacts.clear();
  return false;
 }
 const previous=entity._templeGrassFireContacts||new Set();
 const active=entity._templeGrassFireActiveScratch||new Set();active.clear();
 for(const tuft of templeGrassTufts)if(tuft.burning&&circleRectCollision(entity.x,entity.y,r,tuft.x,tuft.y,1,1))active.add(cellKey(tuft.x,tuft.y));
 let entered=false;
 for(const key of active)if(!previous.has(key)){entered=true;break}
 entity._templeGrassFireContacts=active;entity._templeGrassFireActiveScratch=previous;
 if(!entered)return false;
 if(isPlayer){entity.inv=0;hurtPlayer();entity._templeGrassFireContacts.clear();return true}
 damageEnemy(entity);return true;
}''',
"reuse temple grass contact sets")

p.write_text(s, encoding="utf-8")
print("Otimizações de alocação e atualização aplicadas ao motor do Bombardeiro.")
