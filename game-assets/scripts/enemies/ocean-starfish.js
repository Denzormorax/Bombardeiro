/* Inimigo especial do Reino das Águas: estrela-do-mar imitadora. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 root.BombardeiroOceanStarfishModule=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const CARDINALS=[[0,-2],[2,0],[0,2],[-2,0]];
 let nextGroupId=1;
 const BURST_PARTICLES=9,MAX_BURSTS=5,PARTICLE_LIFE=.42;
 function validCell(x,y,ctx,used){
  const cx=Math.floor(x),cy=Math.floor(y),key=cx+","+cy;
  return cx>0&&cy>0&&cx<ctx.cols-1&&cy<ctx.rows-1&&ctx.tileAt(cx,cy)===0&&!ctx.bombAt(cx,cy)&&!ctx.danger.has(key)&&!used.has(key);
 }
 function emitMagicBurst(target,x,y){
  if(!target)return;
  let bursts=target._starfishMagicBursts;
  if(!bursts){bursts=[];target._starfishMagicBursts=bursts}
  if(bursts.length>=MAX_BURSTS)bursts.splice(0,bursts.length-MAX_BURSTS+1);
  const particles=[];
  for(let i=0;i<BURST_PARTICLES;i++){
   const angle=(Math.PI*2*i/BURST_PARTICLES)+(i%2)*.16;
   const spread=.08+(i%3)*.055,speed=.22+(i%3)*.055;
   particles.push({x:x+Math.cos(angle)*spread,y:y+Math.sin(angle)*spread,vx:Math.cos(angle)*speed*.42,vy:Math.sin(angle)*speed*.42-.08,age:0,r:.12+(i%3)*.022});
  }
  bursts.push({particles});
 }
 function updateMagic(target,dt){
  const bursts=target._starfishMagicBursts;if(!bursts||!bursts.length)return;
  let write=0;
  for(let i=0;i<bursts.length;i++){
   const burst=bursts[i],parts=burst.particles;let particleWrite=0;
   for(let j=0;j<parts.length;j++){
    const p=parts[j];p.age+=dt;
    if(p.age<PARTICLE_LIFE){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.48*dt;parts[particleWrite++]=p}
   }
   parts.length=particleWrite;
   if(parts.length)bursts[write++]=burst;
  }
  bursts.length=write;
 }
 function drawMagic(target,ctx,opts){
  const bursts=target._starfishMagicBursts;if(!bursts||!bursts.length)return;
  const scale=opts.tile;
  ctx.save();ctx.globalCompositeOperation="screen";
  for(let i=0;i<bursts.length;i++){
   const parts=bursts[i].particles;
   for(let j=0;j<parts.length;j++){
    const p=parts[j],fade=1-p.age/PARTICLE_LIFE,x=opts.ox+p.x*scale,y=opts.oy+p.y*scale,r=(p.r+p.age*.045)*scale;
    ctx.globalAlpha=.28*fade;ctx.fillStyle="#9cefff";ctx.beginPath();ctx.arc(x,y,r*1.35,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.20*fade;ctx.fillStyle="#c8faff";ctx.beginPath();ctx.arc(x,y,r*.78,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.92*fade;ctx.strokeStyle="#e8fdff";ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=.86*fade;ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(x-r*.28,y-r*.32,Math.max(.8,r*.25),0,Math.PI*2);ctx.fill();
   }
  }
  ctx.restore();
 }
 function removeGroupFakes(enemy,ctx){
  const group=enemy.starfishGroup;
  for(let i=ctx.enemies.length-1;i>=0;i--){
   const other=ctx.enemies[i];
   if(other&&other!==enemy&&other.isOceanStarfish&&other.isStarfishFake&&other.starfishGroup===group){
    emitMagicBurst(enemy,other.x,other.y);
    ctx.enemies.splice(i,1);
   }
  }
 }
 function teleportIdle(enemy,ctx){
  const oldX=enemy.x,oldY=enemy.y;
  emitMagicBurst(enemy,oldX,oldY);
  let destination=null;
  for(let i=0;i<72;i++){
   const x=1+Math.floor(Math.random()*(ctx.cols-2)),y=1+Math.floor(Math.random()*(ctx.rows-2)),key=x+","+y;
   if(ctx.tileAt(x,y)!==0||ctx.bombAt(x,y)||ctx.danger.has(key)||Math.hypot(x+.5-ctx.player.x,y+.5-ctx.player.y)<5.2)continue;
   let occupied=false;
   for(const other of ctx.enemies)if(other!==enemy&&other.alive&&!other.isStarfishFake&&Math.hypot(x+.5-other.x,y+.5-other.y)<1.15){occupied=true;break}
   if(!occupied){destination={x,y};break}
  }
  if(!destination){
   const width=Math.max(1,ctx.cols-2),height=Math.max(1,ctx.rows-2),start=Math.floor(Math.random()*width*height);
   for(let i=0;i<width*height;i++){
    const index=(start+i)%(width*height),x=1+(index%width),y=1+Math.floor(index/width),key=x+","+y;
    if(Math.hypot(x+.5-oldX,y+.5-oldY)<2.6||ctx.tileAt(x,y)!==0||ctx.bombAt(x,y)||ctx.danger.has(key)||Math.hypot(x+.5-ctx.player.x,y+.5-ctx.player.y)<5.2)continue;
    let occupied=false;
    for(const other of ctx.enemies)if(other!==enemy&&other.alive&&!other.isStarfishFake&&Math.hypot(x+.5-other.x,y+.5-other.y)<1.15){occupied=true;break}
    if(!occupied){destination={x,y};break}
   }
  }
  if(destination){enemy.x=destination.x+.5;enemy.y=destination.y+.5;emitMagicBurst(enemy,enemy.x,enemy.y)}
  enemy.starfishState="idle";enemy.starfishGroup=0;enemy.starfishFake=false;enemy.starfishTriggerCooldown=.72;
  enemy.path=[];enemy.repath=0;enemy.mode="patrol";enemy.lastSeen=null;enemy.alert=0;
  enemy.starfishFloatPhase=Math.random()*Math.PI*2;
 }
 function beginChase(enemy,ctx){
  removeGroupFakes(enemy,ctx);
  enemy.starfishFake=false;enemy.starfishState="chase";enemy.starfishGroup=0;
  enemy.path=[];enemy.repath=0;enemy.mode="chase";enemy.alert=1.5;
  enemy.lastSeen={x:ctx.player.x,y:ctx.player.y};
 }
 function surround(enemy,ctx){
  const used=new Set(),spots=[];
  for(const [dx,dy] of CARDINALS){
   const x=ctx.player.x+dx,y=ctx.player.y+dy;
   if(validCell(x,y,ctx,used)){const cx=Math.floor(x),cy=Math.floor(y);used.add(cx+","+cy);spots.push({x:cx+.5,y:cy+.5})}
  }
  if(!spots.length){
   const sx=Math.floor(enemy.x),sy=Math.floor(enemy.y);
   if(validCell(sx+.5,sy+.5,ctx,used))spots.push({x:sx+.5,y:sy+.5});
  }
  if(!spots.length){enemy.starfishTriggerCooldown=.25;return}
  const group=nextGroupId++,realIndex=Math.floor(Math.random()*spots.length);
  enemy.x=spots[realIndex].x;enemy.y=spots[realIndex].y;
  enemy.starfishState="surround";enemy.starfishGroup=group;enemy.starfishFake=false;
  enemy.path=[];enemy.speed=0;emitMagicBurst(enemy,enemy.x,enemy.y);
  for(let i=0;i<spots.length;i++){
   if(i===realIndex)continue;
   const p=spots[i],fake={...enemy,x:p.x,y:p.y,isOceanStarfish:true,isStarfishFake:true,starfishGroup:group,hp:2,maxHp:2,path:[],_starfishMagicBursts:[]};
   emitMagicBurst(fake,fake.x,fake.y);ctx.enemies.push(fake);
  }
 }
 function starfishBlockedCell(x,y,e,ctx){
  const key=x+","+y;
  if(x<=0||y<=0||x>=ctx.cols-1||y>=ctx.rows-1||ctx.tileAt(x,y)!==0)return true;
  if(ctx.danger&&ctx.danger.has(key))return true;
  if(ctx.bombAt&&ctx.bombAt(x,y))return true;
  for(const other of ctx.enemies){
   if(!other||other===e||!other.alive||other.isStarfishFake)continue;
   if(Math.floor(other.x)===x&&Math.floor(other.y)===y)return true;
  }
  return false;
 }
 function findCardinalRoute(e,ctx){
  const sx=Math.floor(e.x),sy=Math.floor(e.y),px=Math.floor(ctx.player.x),py=Math.floor(ctx.player.y);
  const goals=[[px,py-1],[px+1,py],[px,py+1],[px-1,py]],goalKeys=new Set();
  for(const [x,y] of goals)if(!starfishBlockedCell(x,y,e,ctx))goalKeys.add(x+","+y);
  if(!goalKeys.size)return [];
  const start=sx+","+sy,queue=[[sx,sy]],previous=new Map([[start,null]]);
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]];let found=null;
  for(let head=0;head<queue.length;head++){
   const [x,y]=queue[head],key=x+","+y;
   if(goalKeys.has(key)){found=key;break}
   for(const [dx,dy] of dirs){
    const nx=x+dx,ny=y+dy,nk=nx+","+ny;
    if(previous.has(nk)||starfishBlockedCell(nx,ny,e,ctx))continue;
    previous.set(nk,key);queue.push([nx,ny]);
   }
  }
  if(!found)return [];
  const route=[];let key=found;
  while(key!==start&&key!==null){const [x,y]=key.split(",").map(Number);route.push({x,y});key=previous.get(key)}
  route.reverse();return route;
 }
 function followCardinalRoute(e,dt,ctx){
  if(!e.path||!e.path.length)return;
  const next=e.path[0],tx=next.x+.5,ty=next.y+.5;
  if(starfishBlockedCell(next.x,next.y,e,ctx)){e.path=[];e.repath=0;return}
  const step=Math.max(0,e.speed||2.45)*dt,dx=tx-e.x,dy=ty-e.y;
  if(Math.abs(dx)>.025){
   e.y=Math.floor(e.y)+.5;
   const amount=Math.min(Math.abs(dx),step);e.x+=Math.sign(dx)*amount;
   if(Math.abs(tx-e.x)<.025){e.x=tx;e.y=ty;e.path.shift()}
  }else{
   e.x=tx;
   const amount=Math.min(Math.abs(dy),step);e.y+=Math.sign(dy)*amount;
   if(Math.abs(ty-e.y)<.025){e.y=ty;e.path.shift()}
  }
 }
 function updateAll(dt,ctx){
  if(ctx.world!=="ocean")return;
  for(let i=0;i<ctx.enemies.length;i++){
   const e=ctx.enemies[i];if(!e||!e.isOceanStarfish)continue;
   updateMagic(e,dt);
   if(!e.alive){e.deathTimer=Math.max(0,(e.deathTimer||0)-dt);continue}
   e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.hurtTimer=Math.max(0,(e.hurtTimer||0)-dt);
   e.starfishFloatPhase=(e.starfishFloatPhase||0)+dt*2.1;
   if(e.isStarfishFake)continue;
   if(e.starfishState==="chase"){
    e.lastSeen={x:ctx.player.x,y:ctx.player.y};
    e.speed=Math.max(2.45,e.huntSpeed||2.2);e.repath=(e.repath||0)-dt;
    if(e.repath<=0||!e.path||!e.path.length){e.path=findCardinalRoute(e,ctx);e.repath=.10}
    followCardinalRoute(e,dt,ctx);
    continue;
   }
   e.speed=0;e.path=[];
   e.starfishTriggerCooldown=Math.max(0,(e.starfishTriggerCooldown||0)-dt);
   if(e.starfishState==="idle"&&e.starfishTriggerCooldown<=0&&Math.hypot(ctx.player.x-e.x,ctx.player.y-e.y)<=2.15)surround(e,ctx);
  }
 }
 function damageEnemy(enemy,ctx){
  if(!enemy||!enemy.alive)return "ignored";
  if(enemy.isStarfishFake){
   const original=ctx.enemies.find(e=>e&&e.isOceanStarfish&&!e.isStarfishFake&&e.starfishGroup===enemy.starfishGroup&&e.alive);
   if(original){beginChase(original,ctx)}
   else{const index=ctx.enemies.indexOf(enemy);if(index>=0)ctx.enemies.splice(index,1)}
   return "fake";
  }
  enemy.hp=Math.max(0,(enemy.hp||2)-1);
  enemy.hitFlash=.24;enemy.hurtTimer=.24;
  removeGroupFakes(enemy,ctx);
  if(enemy.hp<=0)return "dead";
  teleportIdle(enemy,ctx);
  return "hit";
 }
 function drawStarfish(e,ctx,opts){
  const px=opts.ox+e.x*opts.tile,py=opts.oy+e.y*opts.tile+Math.sin(e.starfishFloatPhase||0)*2.1;
  const scale=opts.tile/48,fade=e.alive?1:Math.max(0,(e.deathTimer||0)/.38);
  ctx.save();ctx.translate(px,py);ctx.scale(scale,scale);ctx.rotate(Math.sin((e.starfishFloatPhase||0)*.65)*.045);ctx.globalAlpha=fade;
  ctx.fillStyle="rgba(3,24,39,.32)";ctx.beginPath();ctx.ellipse(0,14,17,4,0,0,Math.PI*2);ctx.fill();
  const path=()=>{
   ctx.beginPath();ctx.moveTo(0,-22);
   ctx.bezierCurveTo(4,-20,5,-13,8,-10);ctx.bezierCurveTo(12,-10,20,-14,22,-9);
   ctx.bezierCurveTo(24,-4,16,0,14,4);ctx.bezierCurveTo(15,9,19,17,14,20);
   ctx.bezierCurveTo(9,23,3,14,0,12);ctx.bezierCurveTo(-4,14,-10,23,-15,20);
   ctx.bezierCurveTo(-20,17,-15,9,-14,4);ctx.bezierCurveTo(-16,0,-24,-4,-22,-9);
   ctx.bezierCurveTo(-20,-14,-12,-10,-8,-10);ctx.bezierCurveTo(-5,-13,-4,-20,0,-22);ctx.closePath();
  };
  const body=ctx.createRadialGradient(-7,-12,2,2,2,29);
  body.addColorStop(0,"#c8fff1");body.addColorStop(.22,"#54e5d0");body.addColorStop(.58,"#159fb1");body.addColorStop(1,"#07506f");
  path();ctx.fillStyle=body;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#b6fff0";ctx.stroke();
  const center=ctx.createRadialGradient(-3,-6,1,0,0,12);
  center.addColorStop(0,"#fff1bd");center.addColorStop(.3,"#ffd27b");center.addColorStop(.68,"#ef8d75");center.addColorStop(1,"#a94f76");
  ctx.beginPath();ctx.ellipse(0,0,8.2,7.4,-.18,0,Math.PI*2);ctx.fillStyle=center;ctx.fill();
  ctx.strokeStyle="rgba(255,244,206,.9)";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="rgba(239,255,239,.68)";
  for(const p of [[0,-15],[-13,-7],[13,-7],[-9,11],[9,11]]){ctx.beginPath();ctx.arc(p[0],p[1],1.35,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle="rgba(255,255,255,.72)";ctx.beginPath();ctx.ellipse(-6,-13,3.2,1.35,-.62,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(5,7,2.1,1,-.5,0,Math.PI*2);ctx.fill();
  ctx.restore();
  drawMagic(e,ctx,opts);
  if(e.alive&&!e.isStarfishFake&&e.starfishState!=="surround"){
   const width=34*scale,height=5*scale,x=px-width/2,y=py-31*scale;
   ctx.fillStyle="rgba(3,22,34,.94)";ctx.fillRect(x-1,y-1,width+2*scale,height+2*scale);
   for(let i=0;i<2;i++){ctx.fillStyle=i<e.hp?"#53e8d5":"#31566a";ctx.fillRect(x+i*(width/2+scale),y,width/2-scale,height)}
   ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=scale;ctx.strokeRect(x-.5*scale,y-.5*scale,width+scale,height+scale);
  }
 }
 return Object.freeze({updateAll,damageEnemy,drawStarfish,surround,beginChase,teleportIdle});
});
