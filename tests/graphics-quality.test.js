const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","bombardeirojogo.html"),"utf8");
test("Médio evita gradientes dinâmicos no jogador e nos inimigos do templo",()=>{
 assert.match(html,/if\(isMediumGraphics\(\)\)ctx\.fillStyle=hurt\?"#e4caca":"#e3f0f5";else\{const bodyGradient=ctx\.createRadialGradient/);
 assert.match(html,/hasTempleArmor&&!isMediumGraphics\(\)/);
});
test("Médio reduz a frequência dos efeitos animados dos mundos",()=>{
 assert.match(html,/let frameBase=Math\.floor\(gameClock\*12\)%TEMPLE_GRASS_FRAMES;if\(isMediumGraphics\(\)\)frameBase=Math\.floor\(gameClock\*6\)%TEMPLE_GRASS_FRAMES/);
 assert.match(html,/gameClock\*\(isMediumGraphics\(\)\?3\.6:7\.2\)/);
 assert.match(html,/gameClock\*\(isMediumGraphics\(\)\?4:7\.2\)/);
 assert.match(html,/isMediumGraphics\(\)\?1\/15:1\/30/);
});
test("Médio preserva os sprites dos blocos e reduz animações custosas de cenário",()=>{
 assert.match(html,/if\(isMediumGraphics\(\)\)\{ctx\.drawImage\(block,px,py,TILE,TILE\);continue\}/);
 assert.match(html,/if\(!isMediumGraphics\(\)\)\{\s*drawSwampTendril/);
});

test("Médio acompanha a frequência real do aparelho sem limitar simulação ou desenho a 30 FPS",()=>{
 assert.match(html,/requestAnimationFrame\(function loop\(t\)\{\s*const dt=Math\.min\(\.035,\(t-lastTime\)\/1000\|\|0\);lastTime=t;[\s\S]{0,260}update\(dt\);\s*draw\(\);\s*requestAnimationFrame\(loop\)/);
 assert.doesNotMatch(html,/mediumSimulationAccumulator/);
 assert.doesNotMatch(html,/now-lastGraphicsRender<1000\/30/);
});
