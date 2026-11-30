const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("Arena 2 sorteia uma das quatro direções a cada entrada ou reinício da fase",()=>{
 assert.match(html,/forestArenaDirection=currentWorld==="forest"&&level===1\?\["up","down","left","right"\]/);
 assert.match(html,/forestArenaOrientation=\(forestArenaDirection==="left"\|\|forestArenaDirection==="right"\)\?"horizontal":"vertical"/);
 assert.match(html,/forestDoubleArenaNewLevelBase\(preservePowerUps\)/);
 assert.match(html,/\["up","down","left","right"\]\[Math\.floor\(Math\.random\(\)\*4\)\]/);
});

test("as duas arenas usam o mesmo mapa e a passagem abre na direção sorteada",()=>{
 assert.match(html,/const arena1=originalMap\.map\(row=>row\.slice\(\)\),arena2=originalMap\.map\(row=>row\.slice\(\)\)/);
 assert.match(html,/first\[ROWS-15\]\[9\]=0;second\[0\]\[9\]=0/);
 assert.match(html,/const connector=Array\.from\(\{length:COLS\},\(_,x\)=>x===9\?0:1\)/);
 assert.match(html,/map=\[\.\.\.first,connector,\.\.\.second\]/);
 assert.match(html,/COLS=39;ROWS=13/);
 assert.match(html,/map=Array\.from\(\{length:ROWS\},\(_,y\)=>\[\.\.\.first\[y\],y===6\?0:1,\.\.\.second\[y\]\]\)/);
 assert.match(html,/map\[6\]\[18\]=0;map\[6\]\[19\]=0;map\[6\]\[20\]=0/);
});

test("todos os inimigos da fase 1 são divididos entre Arena 1 e Arena 2 sem duplicação",()=>{
 assert.match(html,/const originalEnemies=shuffleArray\(enemies\.slice\(\)\),mainCount=Math\.max\(1,Math\.ceil\(originalEnemies\.length\/2\)\)/);
 assert.match(html,/forestMainEnemies=originalEnemies\.slice\(0,mainCount\)/);
 assert.match(html,/forestExtraEnemies=originalEnemies\.slice\(mainCount\)/);
 assert.match(html,/for\(const enemy of forestMainEnemies\)forestShiftEntity\(enemy,forestMainOffsetX,forestMainOffsetY\)/);
 assert.match(html,/for\(const enemy of forestExtraEnemies\)forestShiftEntity\(enemy,forestExtraOffsetX,forestExtraOffsetY\)/);
});

test("inimigos não nascem junto às passagens e não conseguem atravessar sozinhos",()=>{
 assert.match(html,/function isForestPassageSpawnBuffer\(x,y\)/);
 assert.match(html,/if\(direction==="up"\)return Math\.abs\(x-9\)<=2&&y<=2/);
 assert.match(html,/if\(direction==="down"\)return Math\.abs\(x-9\)<=2&&y>=ROWS-3/);
 assert.match(html,/if\(direction==="left"\)return Math\.abs\(y-6\)<=2&&x<=2/);
 assert.match(html,/return Math\.abs\(y-6\)<=2&&x>=COLS-3/);
 assert.match(html,/function forestClampEnemyToArena\(enemy,area\)/);
 assert.match(html,/forestShiftEntity\(enemy,0,12\.5-enemy\.y\)/);
 assert.match(html,/forestShiftEntity\(enemy,0,14\.5-enemy\.y\)/);
 assert.match(html,/forestShiftEntity\(enemy,18\.5-enemy\.x,0\)/);
 assert.match(html,/forestShiftEntity\(enemy,20\.5-enemy\.x,0\)/);
});

test("a câmera acompanha a arena ativa nos dois eixos sem mostrar as duas ao mesmo tempo",()=>{
 assert.match(html,/forestCameraTransition=\{fromX:ox,fromY:oy,toX:target\.x,toY:target\.y,elapsed:0,duration:\.20\}/);
 assert.match(html,/const inMain=forestMainOffsetY===0\?player\.y<13\.5:player\.y>13\.5/);
 assert.match(html,/const inMain=forestMainOffsetX===0\?player\.x<19\.5:player\.x>19\.5/);
 assert.match(html,/ox=transition\.fromX\+\(transition\.toX-transition\.fromX\)\*eased/);
 assert.match(html,/oy=transition\.fromY\+\(transition\.toY-transition\.fromY\)\*eased/);
 assert.match(html,/ctx\.drawImage\(staticFloorCanvas,ox-forestArenaBaseOx,oy\)/);
 assert.match(html,/ctx\.drawImage\(staticRowCanvases\[y\],ox-forestArenaBaseOx,oy\+y\*TILE\)/);
});

test("somente os inimigos da arena atual são atualizados e a fase exige derrotar todos",()=>{
 assert.match(html,/if\(nextArea==="main"\)\{forestExtraEnemies=enemies;enemies=forestMainEnemies\}/);
 assert.match(html,/else\{forestMainEnemies=enemies;enemies=forestExtraEnemies\}/);
 assert.match(html,/forestMainEnemies\.every\(enemy=>!enemy\.alive\)&&forestExtraEnemies\.every\(enemy=>!enemy\.alive\)/);
});

test("o cache estático aumenta para a arena horizontal sem recriar telas pesadas",()=>{
 assert.match(html,/const cacheWidth=forestArenaBaseOx\+COLS\*TILE/);
 assert.match(html,/staticFloorCanvas\.width!==cacheWidth/);
 assert.match(html,/for\(const canvas of staticRowCanvases\)if\(canvas\.width!==cacheWidth\)canvas\.width=cacheWidth/);
 assert.match(html,/const cameraOx=ox,cacheWidth=forestArenaBaseOx\+COLS\*TILE/);
});

test("a restauração após morte retorna à Arena 1 e à câmera principal",()=>{
 assert.match(html,/if\(forestArenaArea==="extra"\)\{forestExtraEnemies=enemies;enemies=forestMainEnemies;forestArenaArea="main"\}/);
 assert.match(html,/player\.x=1\.5\+forestMainOffsetX;player\.y=1\.5\+forestMainOffsetY/);
 assert.match(html,/forestCameraTargetOx=camera\.x;forestCameraTargetOy=camera\.y;forestCameraTransition=null;ox=camera\.x;oy=camera\.y/);
});

test("a direção da Arena 2 não entra em zona temporal morta durante a criação inicial das poças",()=>{
 assert.match(html,/var forestArenaDirection="down";let forestArenaOrientation="vertical"/);
 assert.match(html,/const direction=typeof forestArenaDirection==="undefined"\?"down":forestArenaDirection/);
});


test("o nascimento e o renascimento usam sempre o ponto fixo da Arena 1, respeitando o deslocamento",()=>{
 assert.match(html,/function forestPlacePlayerAtMainSpawn\(\)/);
 assert.match(html,/player\.x=1\.5\+forestMainOffsetX;player\.y=1\.5\+forestMainOffsetY/);
 assert.match(html,/forestPlacePlayerAtMainSpawn\(\);/);
 assert.match(html,/forestCameraForArea\("main"\)/);
});
