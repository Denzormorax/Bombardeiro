/* Inimigo exclusivo do Mundo 8: crustáceo neutralizador de bombas. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 root.BombardeiroOceanCrustaceanModule=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const HOLD_SECONDS=5,SHOT_SPEED=6.2,MAX_RANGE=6,ALIGN_EPSILON=.18;
 function clearCardinalLine(enemy,bomb,ctx){
  const ex=Math.floor(enemy.x),ey=Math.floor(enemy.y),bx=bomb.x,by=bomb.y;
  if(ey!==by&&ex!==bx)return null;
  const dx=Math.sign(bx-ex),dy=Math.sign(by-ey),steps=Math.abs(bx-ex)+Math.abs(by-ey);
  if(!steps||steps>MAX_RANGE)return null;
  for(let n=1;n<steps;n++)if(ctx.tileAt(ex+dx*n,ey+dy*n)!==0)return null;
  return {dx,dy,steps};
 }
 function acquireBomb(enemy,ctx){
  if((enemy.bubbleCooldown||0)>0||(enemy.bubbleShotActive))return false;
  let target=null,line=null,best=Infinity;
  for(const bomb of ctx.bombs){
   if(!bomb||bomb.crustaceanBubbleHeld||bomb.freezing||bomb.frozen||bomb.extinguished||bomb.chainTriggered||bomb.tornadoSucked||bomb.tornadoTravel)continue;
   const candidate=clearCardinalLine(enemy,bomb,ctx);
   if(!candidate)continue;
   if(candidate.steps<best){best=candidate.steps;target=bomb;line=candidate}
  }
  if(!target)return false;
  enemy.bubbleShotActive=true;enemy.bubbleCooldown=1.05;
  ctx.bubbleShots.push({enemy,bomb:target,x:enemy.x,y:enemy.y,dx:line.dx,dy:line.dy,age:0});
  enemy.path=[];enemy.speed=0;
  return true;
 }
 function updateEnemy(enemy,dt,ctx){
  enemy.bubbleCooldown=Math.max(0,(enemy.bubbleCooldown||0)-dt);
  if(acquireBomb(enemy,ctx))return;
  const sees=ctx.canSeePlayer(enemy);
  if(sees){enemy.mode="chase";enemy.alert=1.5;enemy.lastSeen={x:ctx.player.x,y:ctx.player.y}}
  else if(enemy.mode==="chase"||enemy.mode==="search"){
   enemy.alert=Math.max(0,(enemy.alert||0)-dt);
   if(enemy.alert<=0){enemy.mode="patrol";enemy.lastSeen=null;enemy.path=[]}
  }
  enemy.speed=sees||enemy.mode==="chase"?enemy.huntSpeed:enemy.baseSpeed;
  enemy.repath=(enemy.repath||0)-dt;
  if((enemy.mode==="chase"||enemy.mode==="search")&&enemy.lastSeen){
   if(enemy.repath<=0||!enemy.path.length){enemy.path=ctx.findEnemyPath(enemy,enemy.lastSeen.x,enemy.lastSeen.y);enemy.repath=.14}
  }else if((enemy.repath<=0||!enemy.path.length)&&!(enemy.path||[]).length){
   enemy.patrolWait=Math.max(0,(enemy.patrolWait||0)-dt);
   if(enemy.patrolWait<=0){ctx.choosePatrolPath(enemy,ctx.danger);enemy.patrolWait=.04}
  }
  if(enemy.path&&enemy.path.length){
   if(!ctx.followEnemyPath(enemy,dt)){enemy.path=[];enemy.patrolTarget=null;enemy.repath=0}
  }
 }
 function updateBubbles(dt,ctx){
  const shots=ctx.bubbleShots;
  for(let i=shots.length-1;i>=0;i--){
   const shot=shots[i],enemy=shot.enemy,bomb=shot.bomb;
   if(!enemy||!enemy.alive||!ctx.bombs.includes(bomb)||bomb.crustaceanBubbleHeld){if(enemy)enemy.bubbleShotActive=false;shots.splice(i,1);continue}
   shot.age+=dt;
   const tx=bomb.x+.5,ty=bomb.y+.5,remaining=Math.hypot(tx-shot.x,ty-shot.y),step=SHOT_SPEED*dt;
   if(remaining<=step+.09){
    shot.x=tx;shot.y=ty;bomb.crustaceanBubbleHeld={timer:HOLD_SECONDS+dt,source:enemy};enemy.bubbleShotActive=false;shots.splice(i,1);continue;
   }
   shot.x+=shot.dx*step;shot.y+=shot.dy*step;
  }
  for(const bomb of ctx.bombs){
   if(!bomb.crustaceanBubbleHeld)continue;
   if(bomb.chainTriggered){delete bomb.crustaceanBubbleHeld;continue}
   bomb.crustaceanBubbleHeld.timer-=dt;
   if(bomb.crustaceanBubbleHeld.timer<=0)delete bomb.crustaceanBubbleHeld;
  }
 }
 function drawBubbles(ctx,shots,bombs,opts){
  if(!opts||typeof opts.getBubbleImage!=="function")return;
  const image=opts.getBubbleImage();if(!image||!image.complete||!image.naturalWidth)return;
  const tile=opts.tileSize||48,ox=opts.offsetX||0,oy=opts.offsetY||0;
  ctx.save();ctx.globalCompositeOperation="screen";
  for(const shot of shots){const x=ox+shot.x*tile,y=oy+shot.y*tile,size=tile*.58;ctx.globalAlpha=.94;ctx.drawImage(image,x-size/2,y-size/2,size,size)}
  for(const bomb of bombs)if(bomb.crustaceanBubbleHeld){
   const x=ox+(bomb.x+.5)*tile,y=oy+(bomb.y+.5)*tile,size=tile*1.09,pulse=1+Math.sin((bomb.animTime||0)*4)*.018;
   ctx.globalAlpha=.94;ctx.drawImage(image,x-size*pulse/2,y-size*pulse/2,size*pulse,size*pulse);
  }
  ctx.restore();
 }
 return Object.freeze({updateEnemy,updateBubbles,drawBubbles,HOLD_SECONDS,MAX_RANGE});
});
