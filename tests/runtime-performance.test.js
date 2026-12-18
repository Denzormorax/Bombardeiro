const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("listas de bombas e chamas são compactadas no lugar sem filter a cada quadro",()=>{
 const start=html.indexOf("function update(dt){");
 const end=html.indexOf("/* DESENHO DO CENÁRIO */",start);
 assert.ok(start>=0&&end>start);
 const update=html.slice(start,end);
 assert.match(html,/const expiredBombScratch=\[\]/);
 assert.match(update,/expiredBombScratch\.length=0/);
 assert.match(update,/let activeBombWrite=0/);
 assert.match(update,/let activeFlameWrite=0/);
 assert.doesNotMatch(update,/bombs\.filter\(|flames\.filter\(/);
});

test("baldes de desenho reutilizam a lista de grupos entre quadros",()=>{
 assert.match(html,/const drawRowBucketGroups=Object\.values\(drawRowBuckets\)/);
 const start=html.indexOf("function clearDrawRowBuckets()");
 const end=html.indexOf("\nfunction addDrawRowItem",start);
 assert.ok(start>=0&&end>start);
 assert.match(html.slice(start,end),/drawRowBucketGroups/);
 assert.doesNotMatch(html.slice(start,end),/Object\.values/);
});

test("inimigos especiais ficam fora da IA genérica e usam seus controladores próprios",()=>{
 assert.match(html,/enemy\.isSwampLog\|\|enemy\.isBlueFlame\|\|enemy\.isSwampGhost\|\|enemy\.isSpider\|\|enemy\.isForestWorm\|\|enemy\.isDesertWhirlwind\|\|enemy\.isDiamondCharger\|\|enemy\.isCrystalBomb\|\|enemy\._diamondPortalTransit/);
 assert.match(html,/if\(currentWorld==="swamp"\)for\(const log of all\)if\(log&&log\.isSwampLog\)updateSwampLog/);
 assert.match(html,/if\(currentWorld==="volcano"&&enemies\.some\(e=>e&&e\.isBlueFlame\)\)\{[\s\S]*?updateBlueFlameEnemies\(dt\)/);
 assert.match(html,/if\(currentWorld!=="forest"&&currentWorld!=="swamp"\)return;\s*spiderUpdateDisguises/);
 assert.match(html,/if\(currentWorld==="forest"\|\|currentWorld==="desert"\)updateSpecialEnemies/);
});

test("Foguinho Azul atualiza movimento e temporizador de morte exclusivamente no Reino das Lavas",()=>{
 const start=html.indexOf("function updateBlueFlameEnemies(dt)");
 const end=html.indexOf("\nfunction buildBlueFlameFrames",start);
 assert.ok(start>=0&&end>start);
 const update=html.slice(start,end);
 assert.match(update,/if\(!e\.alive\)\{e\.deathTimer=Math\.max\(0,\(e\.deathTimer\|\|0\)-dt\);continue\}/);
 assert.match(update,/followEnemyPath\(e,dt\)/);
 assert.match(html,/if\(currentWorld==="volcano"&&enemies\.some\(e=>e&&e\.isBlueFlame\)\)\{[\s\S]*?updateBlueFlameEnemies\(dt\)/);
 assert.doesNotMatch(html,/if\(currentWorld==="ice"&&enemies\.some\(e=>e&&e\.isBlueFlame\)\)updateBlueFlameEnemies\(dt\)/);
});
test("Foguinho Azul nunca persegue o jogador e só caça bombas na velocidade natural",()=>{
 const start=html.indexOf("function updateBlueFlameEnemies(dt)");
 const end=html.indexOf("\nfunction buildBlueFlameFrames",start);
 assert.ok(start>=0&&end>start);
 const ai=html.slice(start,end);
 assert.match(ai,/findBlueFlameBombTarget\(e\)/);
 assert.match(ai,/e\.speed=e\.baseSpeed/);
 assert.match(ai,/choosePatrolPath\(e,danger\)/);
 assert.doesNotMatch(ai,/canSeePlayer|player\.x|player\.y|huntSpeed|blueFlameFuse|detonateBlueFlame\(e\)|blueFlameBombJump|\.speed=e\.baseSpeed\s*\*/);
 assert.doesNotMatch(ai,/e\.mode="chase"|e\.mode="detonate"/);
});
test("Foguinho Azul só detona a bomba após completar o salto; explosão próxima causa dano",()=>{
 const start=html.indexOf("function findBlueFlameBombTarget");
 const end=html.indexOf("\nfunction buildBlueFlameFrames",start);
 assert.ok(start>=0&&end>start);
 const ai=html.slice(start,end);
 assert.match(ai,/steps>3/);
 assert.match(ai,/dx===0&&dy!==0/);
 assert.match(ai,/dy===0&&dx!==0/);
 assert.match(ai,/e\.mode="bomb-hunt";e\.speed=e\.baseSpeed/);
 assert.match(ai,/e\.blueFlameJumpBomb=targetBomb/);
 assert.match(ai,/e\.blueFlameJumpTimer=e\.blueFlameJumpDuration/);
 assert.match(ai,/jumpBomb\._blueFlameTrigger=e/);
 assert.match(ai,/jumpBomb\._blueFlameJumpConfirmed=true/);
 assert.match(ai,/jumpBomb\.t=Math\.min\(jumpBomb\.t,\.05\)/);
 assert.doesNotMatch(ai,/targetBomb\._blueFlameTrigger=e/);
 assert.match(ai,/const landedOnBomb=jumpBomb&&bombs\.includes\(jumpBomb\)/);
 assert.match(ai,/e\.x=bx\+\.5;e\.y=by\+\.5/);
 assert.match(ai,/e\.x=e\.blueFlameJumpStart\.x\+/);
 assert.match(html,/const hitEnemies=new Set\(\)/);
 assert.doesNotMatch(html,/blueFlameReachedBomb|stillAdjacent/);
 assert.match(html,/hp:5,maxHp:5/);
 assert.doesNotMatch(html,/function updateBlueFlameStationaryBlast|function detonateBlueFlame|blueFlameFuse|blueFlameDetonating/);
});
test("colisão do jogador com aranhas e troncos usa verificações próprias sem copiar a lista global",()=>{
 assert.match(html,/!e\.isSwampLog&&!e\.isSpider/);
 const spiderStart=html.indexOf("const spiderUpdatePlayerBase=updatePlayer");
 const spiderEnd=html.indexOf("const spiderAllEnemiesDefeatedBase",spiderStart);
 assert.ok(spiderStart>=0&&spiderEnd>spiderStart);
 assert.doesNotMatch(html.slice(spiderStart,spiderEnd),/allEnemies\.filter|enemies=allEnemies/);
 const logStart=html.indexOf("const swampLogUpdatePlayerBase=updatePlayer");
 const logEnd=html.indexOf("const swampLogAllEnemiesBase",logStart);
 assert.ok(logStart>=0&&logEnd>logStart);
 assert.doesNotMatch(html.slice(logStart,logEnd),/all\.filter|enemies=all/);
});

test("coleta de moedas compacta a lista existente sem alocar filter por movimento",()=>{
 const start=html.indexOf("function collectCoins()");
 const end=html.indexOf("/* LOJINHA */",start);
 assert.ok(start>=0&&end>start);
 const collect=html.slice(start,end);
 assert.match(collect,/let coinWrite=0/);
 assert.match(collect,/coinsOnMap\[coinWrite\+\+\]=c/);
 assert.match(collect,/coinsOnMap\.length=coinWrite/);
 assert.doesNotMatch(collect,/coinsOnMap=coinsOnMap\.filter/);
});
test("tiros de bolha dos crustáceos reutilizam a lista de desenho sem filter por inimigo",()=>{
 assert.match(html,/const oceanCrustaceanBubbleShotScratch=\[\]/);
 const start=html.indexOf("function drawOceanCrustaceanBubbleShots");
 const end=html.indexOf("\nfunction drawOceanCrustaceanHeldBubble",start);
 assert.ok(start>=0&&end>start);
 const draw=html.slice(start,end);
 assert.match(draw,/shots=oceanCrustaceanBubbleShotScratch;shots\.length=0/);
 assert.match(draw,/for\(const shot of oceanCrustaceanBubbleShots\)if\(shot\.enemy===enemy\)shots\.push\(shot\)/);
 assert.doesNotMatch(draw,/oceanCrustaceanBubbleShots\.filter/);
});

test("contato com fogo dos Templos reutiliza dois conjuntos e não aloca Set nos outros mundos",()=>{
 const start=html.indexOf("function applyTempleGrassFireContact");
 const end=html.indexOf("/* INTELIGÊNCIA DOS INIMIGOS */",start);
 assert.ok(start>=0&&end>start);
 const contact=html.slice(start,end);
 assert.match(contact,/if\(entity\._templeGrassFireContacts\)entity\._templeGrassFireContacts\.clear\(\)/);
 assert.match(contact,/entity\._templeGrassFireActiveScratch\|\|new Set\(\)/);
 assert.match(contact,/entity\._templeGrassFireActiveScratch=previous/);
 assert.match(contact,/active\.clear\(\)/);
 assert.doesNotMatch(contact,/entity\._templeGrassFireContacts=new Set/);
});

test("brilhos elétricos são pré-renderizados em cache por quadro e reutilizados sem perder animação",()=>{
 const glowStart=html.indexOf("function drawElectricOrbFestiveGlow");
 const glowEnd=html.indexOf("\nfunction drawElectricBlocks",glowStart);
 const spriteStart=html.indexOf("function buildElectricOrbGlowSprite");
 const spriteEnd=html.indexOf("\nfunction drawElectricOrbFestiveGlow",spriteStart);
 assert.ok(glowStart>=0&&glowEnd>glowStart&&spriteStart>=0&&spriteEnd>spriteStart);
 const glow=html.slice(glowStart,glowEnd),sprite=html.slice(spriteStart,spriteEnd);
 assert.match(html,/electricOrbGlowBaseSprites=Array\(10\)\.fill\(null\)/);
 assert.match(html,/electricOrbGlowSpriteCache=Array\.from\(\{length:10\},\(\)=>Array\(48\)\.fill\(null\)\)/);
 assert.match(html,/function buildElectricOrbGlowBase\(stage\)/);
 assert.match(sprite,/buildElectricOrbGlowBase\(stage\)/);
 assert.match(sprite,/spriteCtx\.drawImage\(base\.aura/);
 assert.match(sprite,/spriteCtx\.drawImage\(base\.rim/);
 assert.match(glow,/buildElectricOrbGlowSprite\(stage,frame,variant\)/);
 assert.match(glow,/layer\.drawImage\(sprite,px,py,TILE,TILE\)/);
 assert.doesNotMatch(glow,/createRadialGradient|createLinearGradient|beginPath|arc\(/);
 assert.match(sprite,/for\(let bolt=0;bolt<3;bolt\+\+\)/);
 assert.match(sprite,/const angle=cycle\*\.22\+seed\*\.31\+bolt\*\(Math\.PI\*2\/3\)/);
 assert.match(sprite,/spriteCtx\.strokeStyle="#ffffff";spriteCtx\.lineWidth=1\.05/);
 assert.match(sprite,/for\(let i=0;i<9;i\+\+\)/);
});
test("assinatura dos blocos em chamas evita Set, ordenação e strings temporárias a cada desenho",()=>{
 const start=html.indexOf("function drawElectricBlocks()");
 const end=html.indexOf("\nconst themeBeforeElectric",start);
 assert.ok(start>=0&&end>start);
 const draw=html.slice(start,end);
 assert.match(draw,/Math\.imul\(burningSignature,16777619\)/);
 assert.match(draw,/if\(burningSignature!==electricBurningSignature\|\|burningCrates\.length!==electricBurningCount\)/);
 assert.doesNotMatch(draw,/Array\.from\(electricBurningCells\)|\.sort\(|\.join\(/);
});



test("Foguinho Azul fica fora da evasão genérica que altera velocidade ao surgir uma bomba",()=>{
 const start=html.indexOf("function isStandardBombEvader");
 const end=html.indexOf("\nfunction followEnemyPath",start);
 assert.ok(start>=0&&end>start);
 const ai=html.slice(start,end);
 assert.match(ai,/!enemy\.isBlueFlame/);
 const reactStart=html.indexOf("function reactToNewBomb");
 const reactEnd=html.indexOf("\nfunction followEnemyPath",reactStart);
 assert.ok(reactStart>=0&&reactEnd>reactStart);
 const react=html.slice(reactStart,reactEnd);
 const standardBranch=react.indexOf("if(isStandardBombEvader(enemy))");
 assert.ok(standardBranch>=0);
 assert.match(react.slice(standardBranch),/enemy\.speed=Math\.max/);
 assert.doesNotMatch(react.slice(0,standardBranch),/enemy\.speed\s*=/);
});

test("rota do Foguinho termina em uma casa livre adjacente à bomba, nunca dentro dela",()=>{
 const start=html.indexOf("function findEnemyRoute");
 const end=html.indexOf("\nfunction canSeePlayer",start);
 assert.ok(start>=0&&end>start);
 const route=html.slice(start,end);
 assert.match(route,/\[\[0,0\],\[0,-1\],\[1,0\],\[0,1\],\[-1,0\]\]/);
 assert.match(route,/tileAt\(x,y\)!==0\|\|bombAt\(x,y\)/);
 const blueStart=html.indexOf("function updateBlueFlameEnemies");
 const blueEnd=html.indexOf("\nfunction buildBlueFlameFrames",blueStart);
 const blue=html.slice(blueStart,blueEnd);
 assert.match(blue,/findEnemyRoute\(e,targetBomb\.x\+\.5,targetBomb\.y\+\.5,null\)/);
 assert.match(blue,/Math\.abs\(Math\.floor\(e\.x\)-bx\)\+Math\.abs\(Math\.floor\(e\.y\)-by\)===1/);
});

test("Foguinho não persegue o jogador nem detona por proximidade",()=>{
 const start=html.indexOf("function updateBlueFlameEnemies");
 const end=html.indexOf("\nfunction buildBlueFlameFrames",start);
 assert.ok(start>=0&&end>start);
 const ai=html.slice(start,end);
 assert.doesNotMatch(ai,/canSeePlayer|player\.x|player\.y|blueFlameFuse|detonateBlueFlame/);
 assert.match(ai,/findBlueFlameBombTarget\(e\)/);
 assert.match(ai,/choosePatrolPath\(e,danger\)/);
 assert.doesNotMatch(html,/function updateBlueFlameStationaryBlast|function detonateBlueFlame/);
});
test("morte do Foguinho tem temporizador e é desenhada somente durante o fade-out",()=>{
 const start=html.indexOf("function killEnemy");
 const end=html.indexOf("\nfunction damageEnemy",start);
 assert.ok(start>=0&&end>start);
 assert.match(html.slice(start,end),/enemy\.alive=false/);
 assert.match(html.slice(start,end),/enemy\.deathTimer=ENEMY_DEATH_TIME/);
 const blueStart=html.indexOf("function updateBlueFlameEnemies");
 const blueEnd=html.indexOf("\nfunction buildBlueFlameFrames",blueStart);
 assert.match(html.slice(blueStart,blueEnd),/if\(!e\.alive\)\{e\.deathTimer=Math\.max\(0,\(e\.deathTimer\|\|0\)-dt\);continue\}/);
 assert.match(html,/if\(enemy\.alive\|\|\(enemy\.deathTimer\|\|0\)>0\)addDrawRowItem\(enemyDrawRows,enemy,enemy\.y\)/);
});

test("Foguinho mantém a velocidade-base durante patrulha e caça e não herda multiplicadores",()=>{
 const start=html.indexOf("function updateBlueFlameEnemies");
 const end=html.indexOf("\nfunction buildBlueFlameFrames",start);
 assert.ok(start>=0&&end>start);
 const blue=html.slice(start,end);
 assert.match(blue,/e\.mode="bomb-hunt";e\.speed=e\.baseSpeed/);
 assert.match(blue,/e\.speed=e\.baseSpeed;\s*e\.patrolWait/);
 assert.doesNotMatch(blue,/huntSpeed|\*\s*1\.[0-9]+|canSeePlayer|player\.x|player\.y|mode="chase"/);
});
