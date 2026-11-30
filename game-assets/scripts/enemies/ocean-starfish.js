/* Inimigo especial do Reino das Águas: estrela-do-mar imitadora. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 root.BombardeiroOceanStarfishModule=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const CARDINALS=[[0,-2],[2,0],[0,2],[-2,0]];
 let nextGroupId=1;
 function validCell(x,y,ctx,used){
  const cx=Math.floor(x),cy=Math.floor(y),key=cx+","+cy;
  return cx>0&&cy>0&&cx<ctx.cols-1&&cy<ctx.rows-1&&ctx.tileAt(cx,cy)===0&&!ctx.bombAt(cx,cy)&&!ctx.danger.has(key)&&!used.has(key);
 }
 function teleportIdle(enemy,ctx){
  let destination=null;
  for(let i=0;i<72;i++){
   const x=1+Math.floor(Math.random()*(ctx.cols-2)),y=1+Math.floor(Math.random()*(ctx.rows-2)),key=x+","+y;
   if(ctx.tileAt(x,y)!==0||ctx.bombAt(x,y)||ctx.danger.has(key)||Math.hypot(x+.5-ctx.player.x,y+.5-ctx.player.y)<5.2)continue;
   let occupied=false;
   for(const other of ctx.enemies)if(other!==enemy&&other.alive&&!other.isStarfishFake&&Math.hypot(x+.5-other.x,y+.5-other.y)<1.15){occupied=true;break}
   if(!occupied){destination={x,y};break}
  }
  if(destination){enemy.x=destination.x+.5;enemy.y=destination.y+.5}
  enemy.starfishState="idle";enemy.starfishGroup=0;enemy.starfishFake=false;
  enemy.path=[];enemy.repath=0;enemy.mode="patrol";enemy.lastSeen=null;enemy.alert=0;
  enemy.starfishFloatPhase=Math.random()*Math.PI*2;
 }
 function beginChase(enemy,ctx){
  const group=enemy.starfishGroup;
  for(let i=ctx.enemies.length-1;i>=0;i--){
   const other=ctx.enemies[i];
   if(other&&other!==enemy&&other.isOceanStarfish&&other.isStarfishFake&&other.starfishGroup===group)ctx.enemies.splice(i,1);
  }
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
  enemy.path=[];enemy.speed=0;
  for(let i=0;i<spots.length;i++){
   if(i===realIndex)continue;
   const p=spots[i];
   ctx.enemies.push({...enemy,x:p.x,y:p.y,isOceanStarfish:true,isStarfishFake:true,starfishGroup:group,hp:2,maxHp:2,path:[],_oceanBubbleTrail:undefined,_oceanBubbleLastX:undefined,_oceanBubbleLastY:undefined,_oceanBubbleLastEmit:undefined});
  }
 }
 function updateAll(dt,ctx){
  if(ctx.world!=="ocean")return;
  for(let i=0;i<ctx.enemies.length;i++){
   const e=ctx.enemies[i];if(!e||!e.isOceanStarfish)continue;
   if(!e.alive){e.deathTimer=Math.max(0,(e.deathTimer||0)-dt);continue}
   e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.hurtTimer=Math.max(0,(e.hurtTimer||0)-dt);
   e.starfishFloatPhase=(e.starfishFloatPhase||0)+dt*2.1;
   if(e.isStarfishFake)continue;
   if(e.starfishState==="chase"){
    const dist=Math.hypot(ctx.player.x-e.x,ctx.player.y-e.y);
    if(dist>=5){teleportIdle(e,ctx);continue}
    e.speed=e.huntSpeed||2.2;e.repath=(e.repath||0)-dt;
    if(e.repath<=0||!e.path||!e.path.length){
     e.path=ctx.findEnemyRoute(e,ctx.player.x,ctx.player.y,ctx.danger);
     e.repath=.16;
    }
    if(e.path&&e.path.length){
     if(!ctx.followEnemyPath(e,dt)){e.path=[];e.repath=0}
    }
    continue;
   }
   e.speed=0;e.path=[];
   e.starfishTriggerCooldown=Math.max(0,(e.starfishTriggerCooldown||0)-dt);
   const dx=Math.abs(ctx.player.x-e.x),dy=Math.abs(ctx.player.y-e.y);
   const nearRow=dy<.62&&dx<=2.05,nearColumn=dx<.62&&dy<=2.05;
   if(e.starfishState==="idle"&&e.starfishTriggerCooldown<=0&&(nearRow||nearColumn))surround(e,ctx);
  }
 }
 function damageEnemy(enemy,ctx){
  if(!enemy||!enemy.alive)return "ignored";
  if(enemy.isStarfishFake){
   const original=ctx.enemies.find(e=>e&&e.isOceanStarfish&&!e.isStarfishFake&&e.starfishGroup===enemy.starfishGroup&&e.alive);
   if(original)beginChase(original,ctx);
   return "fake";
  }
  enemy.hp=Math.max(0,(enemy.hp||2)-1);
  enemy.hitFlash=.24;enemy.hurtTimer=.24;
  if(enemy.hp<=0)return "dead";
  if(enemy.starfishState==="chase")teleportIdle(enemy,ctx);
  return "hit";
 }
 function drawStarfish(e,ctx,opts){
  const px=opts.ox+e.x*opts.tile,py=opts.oy+e.y*opts.tile+Math.sin(e.starfishFloatPhase||0)*2.1;
  const scale=opts.tile/48,fade=e.alive?1:Math.max(0,(e.deathTimer||0)/.38);
  ctx.save();ctx.translate(px,py);ctx.scale(scale,scale);ctx.rotate(Math.sin((e.starfishFloatPhase||0)*.65)*.045);ctx.globalAlpha=fade;
  // Sombra estática simples: sem blur ou filtros por quadro.
  ctx.fillStyle="rgba(3,24,39,.32)";ctx.beginPath();ctx.ellipse(0,14,17,4,0,0,Math.PI*2);ctx.fill();
  const path=()=>{
   ctx.beginPath();ctx.moveTo(0,-22);
   ctx.bezierCurveTo(4,-20,5,-13,8,-10);
   ctx.bezierCurveTo(12,-10,20,-14,22,-9);
   ctx.bezierCurveTo(24,-4,16,0,14,4);
   ctx.bezierCurveTo(15,9,19,17,14,20);
   ctx.bezierCurveTo(9,23,3,14,0,12);
   ctx.bezierCurveTo(-4,14,-10,23,-15,20);
   ctx.bezierCurveTo(-20,17,-15,9,-14,4);
   ctx.bezierCurveTo(-16,0,-24,-4,-22,-9);
   ctx.bezierCurveTo(-20,-14,-12,-10,-8,-10);
   ctx.bezierCurveTo(-5,-13,-4,-20,0,-22);ctx.closePath();
  };
  const body=ctx.createRadialGradient(-7,-12,2,2,2,29);
  body.addColorStop(0,"#c8fff1");body.addColorStop(.22,"#54e5d0");body.addColorStop(.58,"#159fb1");body.addColorStop(1,"#07506f");
  path();ctx.fillStyle=body;ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle="#b6fff0";ctx.stroke();
  // Centro elevado e brilho em duas cores oceânicas.
  const center=ctx.createRadialGradient(-3,-6,1,0,0,12);
  center.addColorStop(0,"#fff1bd");center.addColorStop(.3,"#ffd27b");center.addColorStop(.68,"#ef8d75");center.addColorStop(1,"#a94f76");
  ctx.beginPath();ctx.ellipse(0,0,8.2,7.4,-.18,0,Math.PI*2);ctx.fillStyle=center;ctx.fill();
  ctx.strokeStyle="rgba(255,244,206,.9)";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="rgba(239,255,239,.68)";
  for(const p of [[0,-15],[-13,-7],[13,-7],[-9,11],[9,11]]){ctx.beginPath();ctx.arc(p[0],p[1],1.35,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle="rgba(255,255,255,.72)";ctx.beginPath();ctx.ellipse(-6,-13,3.2,1.35,-.62,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(5,7,2.1,1,-.5,0,Math.PI*2);ctx.fill();
  ctx.restore();
  if(e.alive&&!e.isStarfishFake){
   const width=34*scale,height=5*scale,x=px-width/2,y=py-31*scale;
   ctx.fillStyle="rgba(3,22,34,.94)";ctx.fillRect(x-1,y-1,width+2*scale,height+2*scale);
   for(let i=0;i<2;i++){
    ctx.fillStyle=i<e.hp?"#53e8d5":"#31566a";
    ctx.fillRect(x+i*(width/2+scale),y,width/2-scale,height);
   }
   ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=scale;ctx.strokeRect(x-.5*scale,y-.5*scale,width+scale,height+scale);
  }
 }
 return Object.freeze({updateAll,damageEnemy,drawStarfish,surround,beginChase,teleportIdle});
});
