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
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!(e.isDiamondCharger&&(e.diamondState==="stunned"||e.diamondState==="impact"))&&distance(e.x,e.y,player.x,player.y)<.43&&player.inv<=0){hurtPlayer();break}checkWin();''',
''' for(const e of enemies)if(e.alive&&!e.burrowing&&!e.isStarfishFake&&!e.isSwampLog&&!e.isSpider&&!(e.isDiamondCharger&&(e.diamondState==="stunned"||e.diamondState==="impact"))&&distance(e.x,e.y,player.x,player.y)<.43&&player.inv<=0){hurtPlayer();break}checkWin();''',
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

p.write_text(s, encoding="utf-8")
print("Otimizações de alocação e atualização aplicadas ao motor do Bombardeiro.")
