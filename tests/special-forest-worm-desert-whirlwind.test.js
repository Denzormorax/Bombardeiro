const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const game = fs.readFileSync(path.join(__dirname, "..", "bombardeirojogo.html"), "utf8");

test("minhoca verde aparece somente na floresta entre as fases 3 e 9, com dois pontos de vida", () => {
  assert.match(game, /currentWorld==="forest"&&level>=3&&level<=9/);
  assert.match(game, /specialEnemySpawnOne\("worm"\)/);
  assert.match(game, /isForestWorm:worm/);
  assert.match(game, /hp:worm\?2:3,maxHp:worm\?2:3/);
  assert.match(game, /drawForestWorm\(e,color,helmetColor,deathProgress\)/);
  assert.match(game, /trail:Array\.from\(\{length:22\},\(_,i\)=>\(\{x:p\.x\+\.5-initialFacing\*i\*\.075,y:p\.y\+\.5\}\)\)/);
  assert.match(game, /specialEnemyDrawBase\(head,"#2f8f4e","#b5df79",deathProgress\)/);
  assert.match(game, /const radii=\[9\.6,8\.7,7\.8,6\.9,6\.0,5\.1,4\.2\]/);
});

test("furacões dourados aparecem no deserto entre as fases 4 e 9, em grupos aleatórios de dois ou três", () => {
  assert.match(game, /currentWorld==="desert"&&level>=4&&level<=9/);
  assert.match(game, /const count=2\+Math\.floor\(Math\.random\(\)\*2\)/);
  assert.match(game, /specialEnemySpawnOne\("whirlwind"\)/);
  assert.match(game, /isDesertWhirlwind:!worm/);
  assert.match(game, /hp:worm\?2:3,maxHp:worm\?2:3/);
  assert.match(game, /drawDesertWhirlwind\(e\)/);
});

test("a minhoca alterna preferência de rota e acelera moderadamente ao perseguir bomba à frente", () => {
  assert.match(game, /const horizontalFirst=enemy\.preferHorizontal!==false/);
  assert.match(game, /enemy\.preferHorizontal=!horizontalFirst/);
  assert.match(game, /wormSpeed:1\.02,wormChaseMultiplier:1\.3/);
  assert.match(game, /forward>0&&forward<=6&&lateral<=2/);
  assert.match(game, /chasingBombInFront\?specialEnemyTuning\.wormChaseMultiplier:1/);
  assert.match(game, /function specialEnemyMove\(enemy,dt,speed\)/);
});

test("a rota da minhoca recalcula caminhos diante de blocos, bombas e qualquer inimigo", () => {
  assert.match(game, /function specialEnemyCellOpen\(x,y,ignoreBomb=null\)/);
  assert.match(game, /tileAt\(x,y\)!==0/);
  assert.match(game, /other!==enemy&&other\.alive&&distance\(x\+\.5,y\+\.5,other\.x,other\.y\)<\.72/);
  assert.match(game, /enemy\.path=\[\];enemy\.repath=0;specialEnemyChooseRoute\(enemy\)/);
  assert.match(game, /specialEnemyCellOpen\(tx,ty,enemy\.pathBombTarget\)/);
});

test("a minhoca inicia patrulha ao nascer e procura qualquer corredor alcançável", () => {
  assert.match(game, /enemies\.push\(enemy\);\s*if\(worm\)specialEnemyChooseRoute\(enemy\)/);
  assert.match(game, /while\(head<queue\.length&&head<COLS\*ROWS\)/);
  assert.match(game, /enemy\.path=pool\[Math\.floor\(Math\.random\(\)\*pool\.length\)\]\.path\.reverse\(\)/);
  assert.match(game, /enemy\.repath=enemy\.isForestWorm \? \.28/);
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

test("furacão suga bombas a até cerca de dois blocos e as lança na direção do jogador", () => {
  assert.match(game, /let target=null,best=2\.01/);
  assert.match(game, /const axisDistance=dx<\.25\?dy:\(dy<\.25\?dx:Infinity\)/);
  assert.match(game, /if\(axisDistance<=2&&axisDistance<best/);
  assert.match(game, /if\(enemy\.isForestWorm\)\{/);
  assert.match(game, /distance\(head\.x,head\.y,trail\[0\]\.x,trail\[0\]\.y\)>=\.075/);
  assert.match(game, /const enemyCollision=enemies\.some\(other=>other!==enemy&&other\.alive&&distance\(nx,ny,other\.x,other\.y\)<\.72\)/);
  assert.match(game, /distance\(x\+\.5,y\+\.5,other\.x,other\.y\)<1\.05/);
  assert.match(game, /tornadoSucked=\{enemy,t:0,duration:\.24/);
  assert.match(game, /tornadoTravel=\{dx:dx\/len,dy:dy\/len,speed:8\.6,source:enemy\}/);
  assert.match(game, /if\(hitPlayer\|\|hitEnemy\|\|otherBomb\)\{delete b\.tornadoTravel;b\.t=\.01\}/);
  assert.match(game, /tileAt\(Math\.floor\(ax\+dx\*t\),Math\.floor\(ay\+dy\*t\)\)!==0/);
});

test("inimigos especiais recebem dano individual e permanecem na contagem de inimigos da fase", () => {
  assert.match(game, /enemy\.hp=Math\.max\(0,\(enemy\.hp\|\|1\)-1\)/);
  assert.match(game, /if\(enemy\.hp<=0\)killEnemy\(enemy\)/);
  assert.match(game, /function allEnemiesDefeated\(\)\{return enemies\.length>0&&enemies\.every\(e=>!e\.alive\)\}/);
});
