const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const game = fs.readFileSync(path.join(__dirname, "..", "bombardeirojogo.html"), "utf8");

test("minhocas temáticas aparecem na floresta entre as fases 4 e 9, em grupos de duas ou três", () => {
  assert.match(game, /currentWorld==="forest"&&level>=4&&level<=9/);
  assert.match(game, /const count=2\+Math\.floor\(Math\.random\(\)\*2\)/);
  assert.match(game, /isForestWorm:worm/);
  assert.match(game, /hp:worm\?2:3,maxHp:worm\?2:3/);
  assert.match(game, /drawForestWorm\(e,color,helmetColor,deathProgress\)/);
  assert.match(game, /trail:Array\.from\(\{length:22\},\(\)=>\(\{x:p\.x\+\.5,y:p\.y\+\.5\}\)\)/);
  assert.match(game, /specialEnemyDrawBase\(head,wormBase,wormLight,deathProgress\)/);
  assert.match(game, /const radii=\[9\.6,8\.7,7\.8,6\.9,6\.0,5\.1,4\.2\]/);
});

test("furacões dourados aparecem no deserto entre as fases 4 e 9, em grupos aleatórios de dois ou três", () => {
  assert.match(game, /currentWorld==="desert"&&level>=4&&level<=9/);
  assert.match(game, /const count=2\+Math\.floor\(Math\.random\(\)\*2\)/);
  assert.match(game, /specialEnemySpawnOne\("whirlwind"\)/);
  assert.match(game, /isDesertWhirlwind:!worm/);
  assert.match(game, /hp:worm\?2:3,maxHp:worm\?2:3/);
  assert.match(game, /drawDesertWhirlwind\(e\)/);
  assert.match(game, /spin=enemy\.anim\*4\.4/);
  assert.match(game, /for\(let i=0;i<38;i\+\+\)/);
  assert.match(game, /const fade=Math\.sin\(phase\*Math\.PI\)/);
  assert.match(game, /for\(let ring=0;ring<6;ring\+\+\)/);
});

test("a minhoca mantém patrulha e acelera mais somente ao perseguir bomba à frente", () => {
  assert.match(game, /enemy\.preferHorizontal!==false/);
  assert.match(game, /enemy\.preferHorizontal=enemy\.preferHorizontal===false/);
  assert.match(game, /wormSpeed:1\.02,wormChaseMultiplier:1\.6/);
  assert.match(game, /forward>0&&forward<=6&&lateral<=2/);
  assert.match(game, /chasingBombInFront\?specialEnemyTuning\.wormChaseMultiplier:1/);
  assert.match(game, /function specialEnemyMove\(enemy,dt,speed\)/);
});

test("a rota da minhoca recalcula caminhos diante de blocos, bombas e qualquer inimigo", () => {
  assert.match(game, /function specialEnemyCellOpen\(x,y,ignoreBomb=null\)/);
  assert.match(game, /tileAt\(x,y\)!==0/);
  assert.match(game, /other!==enemy&&other\.alive&&distance\(x\+\.5,y\+\.5,other\.x,other\.y\)<\.76/);
  assert.match(game, /enemy\.path=\[\];enemy\.repath=0;enemy\._patrolBlocked=0/);
  assert.match(game, /specialEnemyCellOpen\(tx,ty,enemy\.pathBombTarget\)/);
});

test("a minhoca inicia patrulha ao nascer e procura qualquer corredor alcançável", () => {
  assert.match(game, /enemies\.push\(enemy\);\s*if\(worm\)specialEnemyChooseRoute\(enemy\)/);
  assert.match(game, /while\(head<queue\.length&&head<COLS\*ROWS\)/);
  assert.match(game, /enemy\.path=choice\.path;enemy\.patrolTargetKey=choice\.key/);
  assert.match(game, /enemy\.repath=\.18;specialEnemyChooseRoute\(enemy,enemy\.patrolTargetKey\?\?null\)/);
});

test("a cauda nasce agrupada e cada esfera respeita colisão proporcional sem cobrir obstáculos", () => {
  assert.match(game, /trail:Array\.from\(\{length:22\},\(\)=>\(\{x:p\.x\+\.5,y:p\.y\+\.5\}\)\)/);
  assert.match(game, /const radiusInTiles=r\/TILE/);
  assert.match(game, /if\(!specialEnemyCellOpen\(cx,cy\)\)\{clear=false;break\}/);
  assert.match(game, /ctx\.rect\(ox\+Math\.floor\(p\.x\)\*TILE,oy\+Math\.floor\(p\.y\)\*TILE,TILE,TILE\);ctx\.clip\(\)/);
});

test("a minhoca encontra uma rota até a bomba e a engole sem atravessar blocos nem acelerar", () => {
  assert.match(game, /specialEnemyRoute\(enemy,b\.x,b\.y,b\)/);
  assert.match(game, /specialEnemyMove\(enemy,dt,specialEnemyTuning\.wormSpeed\*\(enemy\.chasingBombInFront\?specialEnemyTuning\.wormChaseMultiplier:1\)\)/);
  assert.match(game, /specialEnemyEatBomb\(enemy,target\)/);
});

test("a minhoca engole bombas e libera imediatamente o espaço de bomba sem explodir", () => {
  const start = game.indexOf("function specialEnemyEatBomb(enemy,bomb)");
  const end = game.indexOf("\n}", start);
  const fn = game.slice(start, end + 2);
  assert.match(fn, /activeBombs=Math\.max\(0,activeBombs-1\)/);
  assert.match(fn, /player\.passBomb=null/);
  assert.match(fn, /bombs=bombs\.filter\(b=>b!==bomb\)/);
  assert.doesNotMatch(fn, /explode\(/);
});

test("furacão suga bombas somente na horizontal ou vertical até dois blocos e se recupera se uma bomba explodir", () => {
  assert.match(game, /let target=null,best=2\.01/);
  assert.match(game, /const axisDistance=dx<\.25\?dy:\(dy<\.25\?dx:Infinity\)/);
  assert.match(game, /if\(axisDistance<=2&&axisDistance<best/);
  assert.doesNotMatch(game, /const range=Math\.hypot\(dx,dy\)/);
  assert.match(game, /!bombs\.includes\(enemy\.suctionBomb\)/);
  assert.match(game, /enemy\.suctionBomb=null;enemy\.suctionTimer=0/);
  assert.match(game, /b\.chainTriggered\)continue/);
  assert.match(game, /if\(enemy\.isForestWorm\)\{/);
  assert.match(game, /distance\(head\.x,head\.y,trail\[0\]\.x,trail\[0\]\.y\)>=\.075/);
  assert.match(game, /const enemyCollision=enemies\.some\(other=>other!==enemy&&other\.alive&&distance\(nx,ny,other\.x,other\.y\)<\.68\)/);
  assert.match(game, /separation>=2\.2/);
  assert.match(game, /tornadoSucked=\{enemy,t:0,duration:\.24/);
  assert.match(game, /if\(Math\.abs\(dx\)>=Math\.abs\(dy\)\)vx=Math\.sign\(dx\)\|\|1;else vy=Math\.sign\(dy\)\|\|1/);
  assert.match(game, /tornadoTravel=\{dx:vx,dy:vy,speed:8\.6,source:enemy\}/);
  assert.doesNotMatch(game, /tornadoTravel=\{dx:dx\/len,dy:dy\/len/);
  assert.match(game, /if\(hitPlayer\|\|hitEnemy\|\|otherBomb\)\{delete b\.tornadoTravel;b\.t=\.01\}/);
  assert.match(game, /tileAt\(Math\.floor\(ax\+dx\*t\),Math\.floor\(ay\+dy\*t\)\)!==0/);
});

test("inimigos especiais recebem dano individual e permanecem na contagem de inimigos da fase", () => {
  assert.match(game, /enemy\.hp=Math\.max\(0,\(enemy\.hp\|\|1\)-1\)/);
  assert.match(game, /if\(enemy\.hp<=0\)killEnemy\(enemy\)/);
  assert.match(game, /function allEnemiesDefeated\(\)\{return enemies\.length>0&&enemies\.every\(e=>!e\.alive\)\}/);
});

test("a floresta reserva espaço para o grupo de minhocas sem aumentar o total de inimigos", () => {
  assert.match(game, /const baseEnemyCount=currentWorld==="electric"&&level===10\?0:4\+Math\.floor\(Math\.random\(\)\*3\)/);
  assert.match(game, /currentWorld==="forest"&&level>=4&&level<=9\?Math\.max\(2,baseEnemyCount-2\):baseEnemyCount/);
});

test("as cores da minhoca acompanham a paleta temática da fase atual", () => {
  assert.match(game, /const theme=currentForestTheme\(\),wormBase=theme\.accent,wormLight=theme\.glow,wormFar=theme\.far,wormNear=theme\.near/);
  assert.match(game, /specialEnemyDrawBase\(head,wormBase,wormLight,deathProgress\)/);
});

test("a patrulha escolhe destinos longos e evita repetir o destino anterior", () => {
  assert.match(game, /function specialEnemyChooseRoute\(enemy,avoidTargetKey=null\)/);
  assert.match(game, /manhattan>=3&&separation>=2\.2&&key!==avoidTargetKey/);
  assert.match(game, /enemy\.patrolTargetKey=choice\.key/);
  assert.match(game, /specialEnemyChooseRoute\(enemy,enemy\.patrolTargetKey\?\?null\)/);
});

test("a minhoca destrava a rota quando fica bloqueada e não colide a cabeça com o próprio rastro", () => {
  assert.match(game, /\(enemy\._patrolBlocked\|\|0\)>\.28/);
  assert.match(game, /\(enemy\._patrolStuck\|\|0\)>\.65/);
  assert.match(game, /Os segmentos da própria minhoca/);
  const start = game.indexOf("function specialEnemyMove(enemy,dt,speed)");
  const end = game.indexOf("\nfunction specialEnemySpawnOne", start);
  const move = game.slice(start, end);
  assert.doesNotMatch(move, /enemy\.trail/);
});

test("furacão mostra somente a barra dourada superior, um pouco maior", () => {
  assert.match(game, /ctx\.fillRect\(px-17,barY,34,6\)/);
  assert.match(game, /ctx\.fillRect\(px-16,barY\+1,32\*ratio,4\)/);
  assert.match(game, /const desertWhirlwindDrawBase=drawEnemy/);
  assert.match(game, /const wasHunter=e\.isHunter;e\.isHunter=false/);
});
