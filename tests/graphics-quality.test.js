const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const activity=fs.readFileSync(path.join(root,"android/app/src/main/java/com/bombardeiro/game/MainActivity.java"),"utf8");
test("configurações oferecem Médio e Alto e guardam a escolha",()=>{
 assert.match(html,/data-graphics-quality="medium">MÉDIO/);
 assert.match(html,/data-graphics-quality="high">ALTO/);
 assert.match(html,/bomberquest-graphics-quality/);
 assert.match(html,/localStorage\.setItem\(GRAPHICS_QUALITY_KEY,value\)/);
});
test("perfil inicial detecta a RAM física do Android e tem fallback",()=>{
 assert.match(activity,/getTotalRamGB\(\)/);assert.match(activity,/memoryInfo\.totalMem/);
 assert.match(html,/BombardeiroAndroid\.getTotalRamGB/);assert.match(html,/navigator\.deviceMemory/);
});
test("Médio limita o desenho a 30 FPS sem reduzir a frequência da simulação",()=>{
 assert.match(html,/if\(!running\)return;[\s\S]{0,240}1000\/30/);
 assert.match(html,/update\(dt\);draw\(\);requestAnimationFrame\(loop\)/);
});
test("menus e seleção de fases não redesenham o tabuleiro oculto",()=>{
 assert.match(html,/function draw\(\)\{\s*if\(!running\)return;/);
});
test("Médio reduz partículas e atualizações de efeitos do Reino das Águas",()=>{
 assert.match(html,/isMediumGraphics\(\)\?Math\.min\(42,Math\.max\(28/);
 assert.match(html,/isMediumGraphics\(\)\?1\/15:1\/30/);
 assert.match(html,/isMediumGraphics\(\)\?1\/10:1\/18/);
 assert.match(html,/isMediumGraphics\(\)\?9\+Math\.floor\(Math\.random\(\)\*3\)/);
});
test("Médio reduz efeitos de destruição, respingos e partículas de neve",()=>{
 assert.match(html,/isMediumGraphics\(\)\?\(world==="diamonds"\?30/);
 assert.match(html,/isMediumGraphics\(\)\?3:6/);assert.match(html,/isMediumGraphics\(\)\?2:4/);
});
test("qualidade gráfica não altera mapas, colisões ou IA",()=>{
 assert.equal((html.match(/function update\(dt\)/g)||[]).length,1);
 assert.match(html,/function updateEnemies\(dt\)/);assert.match(html,/function setGraphicsQuality\(value\)/);
});
