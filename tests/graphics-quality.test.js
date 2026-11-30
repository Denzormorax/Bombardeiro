const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");

test("o jogo usa sempre o visual completo e não oferece seletor de qualidade",()=>{
 assert.doesNotMatch(html,/isMediumGraphics|graphicsQuality|data-graphics-quality|GRAPHICS_QUALITY_KEY/);
 assert.match(html,/createRadialGradient\(-5,-7,2,0,0,19\)/);
 assert.match(html,/drawForestEnemyDetails\(e\)/);
 assert.match(html,/drawTempleCommonEnemyDetails\(e,templePalette\)/);
});
test("efeitos e animações mantêm a quantidade e frequência do perfil visual completo",()=>{
 assert.ok(html.includes('const count=false?(world==="diamonds"?30:world==="desert"?12:world==="ice"?16:14):(world==="diamonds"?72:world==="desert"?26:world==="ice"?34:30)'));
 assert.match(html,/for\(let i=0;i<\(false\?3:6\);i\+\+\)/);
 assert.match(html,/Math\.floor\(gameClock\*12\)%TEMPLE_GRASS_FRAMES/);
 assert.match(html,/gameClock\*\(false\?3\.6:7\.2\)/);
});
test("simulação e desenho continuam acompanhando requestAnimationFrame sem limite artificial de 30 FPS",()=>{
 assert.match(html,/requestAnimationFrame\(function loop\(t\)\{\s*const dt=Math\.min\(\.035,\(t-lastTime\)\/1000\|\|0\);lastTime=t;[\s\S]{0,260}update\(dt\);\s*draw\(\);\s*(?:updateFpsCounter\(t\);\s*)?requestAnimationFrame\(loop\)/);
 assert.doesNotMatch(html,/mediumSimulationAccumulator|now-lastGraphicsRender<1000\/30/);
});
test("perigo das bombas reutiliza o cálculo quando mapa e bombas não mudam",()=>{
 assert.match(html,/let bombDangerCacheSignature="",bombDangerCache=new Set\(\);\s*function getAllBombDangerCells\(\)\{[\s\S]{0,900}if\(signature===bombDangerCacheSignature\)return bombDangerCache/);
});
test("animação da vegetação da floresta é composta em camada cacheada sem perder os quadros",()=>{
 assert.match(html,/forestDecorationLayerCanvas=document\.createElement\("canvas"\)/);
 assert.match(html,/drawForestRockGrass\(tile,index,layer\)/);
 assert.match(html,/ctx\.drawImage\(forestDecorationLayerCanvas,0,0\)/);
});
test("grama de primeiro plano do templo usa busca indexada por célula",()=>{
 assert.match(html,/templeGrassLookupSource!==templeGrassTufts/);
 assert.match(html,/templeGrassLookup\.set\(item\.y\*COLS\+item\.x,item\)/);
 assert.match(html,/templeGrassLookup\.get\(ty\*COLS\+tx\)/);
});

test("contador de FPS é opcional, fica desligado inicialmente e mede o loop real",()=>{
 assert.match(html,/<div id="fpsCounter" class="hidden" aria-live="off">FPS: --<\/div>/);
 assert.match(html,/id="toggleFpsCounter"[^>]*>CONTADOR DE FPS: DESLIGADO/);
 assert.match(html,/function setFpsCounterEnabled\(enabled\)/);
 assert.match(html,/function updateFpsCounter\(timestamp\)/);
 assert.match(html,/counter\.textContent="FPS: "\+fps/);
 assert.match(html,/updateFpsCounter\(t\)/);
});

test("colisões de chamas reutilizam pools e preservam o processamento em todos os mundos",()=>{
 assert.match(html,/const flameBuckets=new Map\(\),flameBucketPool=\[\];/);
 assert.match(html,/flameBucketPoolUsed=0;flameBuckets\.clear\(\)/);
 assert.match(html,/bucket=flameBucketPool\[flameBucketPoolUsed\]/);
 assert.doesNotMatch(html,/const flameBuckets=new Map\(\);/);
});
test("cache das bolhas do Reino das Águas reutiliza o conjunto de caixas em chamas sem reduzir quadros",()=>{
 assert.match(html,/const oceanBurningCrateCells=new Set\(\);/);
 assert.match(html,/burningCrateCells=oceanBurningCrateCells/);
 assert.match(html,/gameClock\*\(false\?10:18\)/);
 assert.doesNotMatch(html,/new Set\(burningCrates\.map\(crate=>crate\.y\*COLS\+crate\.x\)\)/);
});
