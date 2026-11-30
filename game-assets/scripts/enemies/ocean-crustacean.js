/* Inimigo exclusivo do Mundo 8: crustáceo neutralizador de bombas. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 root.BombardeiroOceanCrustaceanModule=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const HOLD_SECONDS=6,SHOT_SPEED=4.0,MAX_RANGE=6,HELD_BUBBLE_SCALE=1.15;
 function clearCardinalLine(enemy,bomb,ctx){
  const ex=Math.floor(enemy.x),ey=Math.floor(enemy.y),bx=bomb.x,by=bomb.y;
  if(ey!==by&&ex!==bx)return null;
  const dx=ey===by?Math.sign((bx+.5)-enemy.x):0;
  const dy=ex===bx?Math.sign((by+.5)-enemy.y):0;
  const steps=Math.abs(bx-ex)+Math.abs(by-ey);
  if(!steps||steps>MAX_RANGE)return null;
  for(let n=1;n<steps;n++)if(ctx.tileAt(ex+(ey===by?Math.sign(bx-ex):0)*n,ey+(ex===bx?Math.sign(by-ey):0)*n)!==0)return null;
  return {dx,dy,steps,laneX:ex===bx?bx+.5:null,laneY:ey===by?by+.5:null};
 }
 function acquireBomb(enemy,ctx){
  if((enemy.bubbleCooldown||0)>0||enemy.bubbleShotActive)return false;
  let target=null,line=null,best=Infinity;
  for(const bomb of ctx.bombs){
   if(!bomb||bomb.crustaceanBubbleHeld||bomb.freezing||bomb.frozen||bomb.extinguished||bomb.chainTriggered||bomb.tornadoSucked||bomb.tornadoTravel)continue;
   const candidate=clearCardinalLine(enemy,bomb,ctx);
   if(!candidate)continue;
   if(candidate.steps<best){best=candidate.steps;target=bomb;line=candidate}
  }
  if(!target)return false;
  enemy.bubbleShotActive=true;enemy.bubbleCooldown=1.05;
  ctx.bubbleShots.push({enemy,bomb:target,x:line.laneX===null?enemy.x:line.laneX,y:line.laneY===null?enemy.y:line.laneY,dx:line.dx,dy:line.dy,age:0,laneX:line.laneX,laneY:line.laneY});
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
 function addBurst(ctx,bomb){
  if(!Array.isArray(ctx.bubbleBursts))ctx.bubbleBursts=[];
  const x=bomb.x+.5,y=bomb.y+.5;
  for(let i=0;i<22;i++){
   const angle=(Math.PI*2*i)/22+(i%3)*.07,speed=.22+(i%5)*.075;
   ctx.bubbleBursts.push({x,y,vx:Math.cos(angle)*speed,vy:-.48-(i%4)*.105,age:0,life:.62+(i%5)*.075,radius:.055+(i%4)*.012});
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
    shot.x=tx;shot.y=ty;bomb.crustaceanBubbleHeld={timer:HOLD_SECONDS+dt,source:enemy};bomb.crustaceanFuseHidden=true;enemy.bubbleShotActive=false;shots.splice(i,1);continue;
   }
   if(shot.dx)shot.x+=shot.dx*step;
   if(shot.dy)shot.y+=shot.dy*step;
   if(shot.laneX!==null&&shot.laneX!==undefined)shot.x=shot.laneX;
   if(shot.laneY!==null&&shot.laneY!==undefined)shot.y=shot.laneY;
  }
  for(const bomb of ctx.bombs){
   if(!bomb.crustaceanBubbleHeld)continue;
   if(bomb.chainTriggered){delete bomb.crustaceanBubbleHeld;bomb.crustaceanFuseHidden=false;continue}
   bomb.crustaceanBubbleHeld.timer-=dt;
   if(bomb.crustaceanBubbleHeld.timer<=0){
    delete bomb.crustaceanBubbleHeld;bomb.crustaceanFuseHidden=false;addBurst(ctx,bomb);
    if(typeof ctx.explode==="function")ctx.explode(bomb);
   }
  }
  const bursts=ctx.bubbleBursts||[];
  for(let i=bursts.length-1;i>=0;i--){
   const p=bursts[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=.12*dt;
   if(p.age>=p.life)bursts.splice(i,1);
  }
 }
 function drawBubbles(ctx,shots,bombs,opts){
  const tile=opts&&opts.tileSize||48,ox=opts&&opts.offsetX||0,oy=opts&&opts.offsetY||0;
  if(opts&&typeof opts.getBubbleImage==="function"){
   const image=opts.getBubbleImage();
   if(image&&image.complete&&image.naturalWidth){
    ctx.save();ctx.globalCompositeOperation="screen";
    for(const shot of shots){const x=ox+shot.x*tile,y=oy+shot.y*tile,size=tile*.58;ctx.globalAlpha=.94;ctx.drawImage(image,x-size/2,y-size/2,size,size)}
    for(const bomb of bombs)if(bomb.crustaceanBubbleHeld){
     const x=ox+(bomb.x+.5)*tile,y=oy+(bomb.y+.5)*tile,size=tile*HELD_BUBBLE_SCALE,pulse=1+Math.sin((bomb.animTime||0)*4)*.018;
     ctx.globalAlpha=.94;ctx.drawImage(image,x-size*pulse/2,y-size*pulse/2,size*pulse,size*pulse);
    }
    ctx.restore();
   }
  }
  const bursts=opts&&opts.bubbleBursts;
  if(bursts&&bursts.length){
   ctx.save();ctx.globalCompositeOperation="screen";
   for(const p of bursts){
    const fade=Math.max(0,1-p.age/p.life),x=ox+p.x*tile,y=oy+p.y*tile,r=p.radius*tile*(1+p.age*1.8);
    ctx.globalAlpha=.72*fade;ctx.fillStyle="#baf8ff";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.9*fade;ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1,tile*.018);ctx.stroke();
   }
   ctx.restore();
  }
 }
 return Object.freeze({updateEnemy,updateBubbles,drawBubbles,HOLD_SECONDS,MAX_RANGE,HELD_BUBBLE_SCALE});
});
