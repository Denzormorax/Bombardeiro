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
 assert.match(html,/if\(currentWorld==="ice"&&enemies\.some\(e=>e&&e\.isBlueFlame\)\)updateBlueFlameEnemies/);
 assert.match(html,/if\(currentWorld!=="forest"&&currentWorld!=="swamp"\)return;\s*spiderUpdateDisguises/);
 assert.match(html,/if\(currentWorld==="forest"\|\|currentWorld==="desert"\)updateSpecialEnemies/);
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
