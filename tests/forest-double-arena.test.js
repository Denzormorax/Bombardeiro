const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("a primeira fase da Floresta ativa um mundo aberto com seis arenas em grade 3x2",()=>{
 assert.match(html,/forestOpenWorldActive=true/);
 assert.match(html,/COLS=59;ROWS=27/);
 assert.match(html,/forestOpenWorldOffsets\(\)/);
 assert.match(html,/\{x:0,y:0\},\{x:20,y:0\},\{x:40,y:0\}/);
 assert.match(html,/\{x:0,y:14\},\{x:20,y:14\},\{x:40,y:14\}/);
});

test("as seis arenas mantêm seus mapas originais e recebem corredores de ligação",()=>{
 assert.match(html,/map\[offset\.y\+y\]\[offset\.x\+x\]=originalMap\[y\]\[x\]/);
 assert.match(html,/for\(const wallX of \[19,39\]\)/);
 assert.match(html,/for\(const centerX of \[9,29,49\]\)/);
 assert.match(html,/map\[y\]\[x\]=0/);
});

test("cada arena recebe inimigos, itens, poças e conteúdo de blocos independentes",()=>{
 assert.match(html,/for\(let i=0;i<offsets\.length;i\+\+\)/);
 assert.match(html,/forestCloneEntity\(enemy,offset\.x,offset\.y\)/);
 assert.match(html,/forestReplicateList\(list,offsets\)/);
 assert.match(html,/for\(const list of \[coinsOnMap,waterPuddles,treasureChests,burningCrates\]\)/);
 assert.match(html,/coinDrops\[cellKey\(parts\[0\]\+offset\.x,parts\[1\]\+offset\.y\)\]/);
});

test("a câmera acompanha suavemente o personagem nos dois eixos e respeita os limites do mundo",()=>{
 assert.match(html,/W\*\.5-player\.x\*TILE/);
 assert.match(html,/H\*\.5-player\.y\*TILE/);
 assert.match(html,/ox\+=\(target\.x-ox\)\*blend;oy\+=\(target\.y-oy\)\*blend/);
 assert.match(html,/Math\.exp\(-Math\.max\(0,Math\.min\(\.08,dt\)\)\*9\)/);
});

test("a renderização estática e os buffers de desenho crescem para as 27 linhas sem recriar efeitos",()=>{
 assert.match(html,/while\(staticRowCanvases\.length<ROWS\)/);
 assert.match(html,/while\(enemyDrawRows\.length<ROWS\)/);
 assert.match(html,/forestEnsureOpenWorldCaches\(\)/);
 assert.match(html,/rebuildStaticMapCache\(\)/);
});

test("a fase só termina depois que todos os inimigos das seis arenas forem derrotados",()=>{
 assert.match(html,/return enemies\.length>0&&enemies\.every\(enemy=>!enemy\.alive\)/);
});

test("morte e renascimento retornam ao ponto inicial da primeira arena e reposicionam a câmera",()=>{
 assert.match(html,/player\.x=1\.5;player\.y=1\.5;player\.passBomb=null/);
 assert.match(html,/forestResetOpenWorldCamera\(\)/);
});
