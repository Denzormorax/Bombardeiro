const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const world=JSON.parse(fs.readFileSync(path.join(root,"game-assets/worlds/ocean-world.json"),"utf8"));
const atlas=fs.readFileSync(path.join(root,"game-assets/sprites/ocean_reef_themes.svg"),"utf8");

test("Reino das Águas é o Mundo 8 e possui dez fases únicas",()=>{
 assert.equal(world.world,8);assert.equal(world.id,"ocean");assert.equal(world.name,"Reino das Águas");assert.equal(world.phaseCount,10);assert.equal(world.phases.length,10);
 assert.equal(new Set(world.phases.map(p=>p.name)).size,10);
 assert.equal(world.phases[9].bossPhase,true);
});
test("o atlas submarino contém dez linhas de quatro peças",()=>{
 assert.match(atlas,/width="512" height="1280"/);assert.match(atlas,/viewBox="0 0 512 1280"/);
 assert.equal((atlas.match(/<g transform="translate\(0 /g)||[]).length,10);
});
test("algas e bolhas são PNGs APNG separados e ligados ao mundo",()=>{
 assert.equal(world.indestructibleBlock.type,"animated_phase_seaweed_filled_tile");
 assert.equal(world.indestructibleBlock.variants,4);assert.equal(world.indestructibleBlock.frames,12);
 assert.equal(world.indestructibleBlock.texture.fillsTile,true);assert.equal(world.indestructibleBlock.texture.bleedPixels,5);
 assert.deepEqual(world.indestructibleBlock.texture.bleedEdges,["left","right","top"]);
 assert.equal(world.indestructibleBlock.animation.axis,"horizontal");
 assert.equal(world.destructibleBlock.type,"animated_phase_soap_bubble_pixel_art");
 assert.equal(world.destructibleBlock.phaseAssets.length,10);
 assert.equal(world.destructibleBlock.shadowAsset,"game-assets/sprites/ocean_bubble_pixel_ground_shadow.svg");
 assert.equal(world.destructibleBlock.animation.axis,"y");
 assert.equal(world.destructibleBlock.animation.shadowFollows,false);
 assert.equal(world.ambientEffects.floorBubbles.asset,"game-assets/sprites/ocean_bubbles_animated.png");
 for(const asset of world.destructibleBlock.phaseAssets)assert.equal(fs.existsSync(path.join(root,asset)),true);
});
test("o Mundo 8 possui cartão, painel de dez fases e progresso independente",()=>{
 assert.match(html,/MUNDO 8 — REINO DAS ÁGUAS: integração temática independente/);
 assert.match(html,/card\.id="oceanBtn"/);assert.match(html,/panel\.id="oceanPanel"/);
 assert.match(html,/showMenuScreen\("ocean"\)/);assert.match(html,/oceanLevelNodes/);
 assert.match(html,/bomberquest-ocean-unlocked/);assert.match(html,/worldOrder\.push\("ocean"\)/);
 assert.match(html,/currentWorld==="ocean"\?level\+70/);
});
test("o visual do Mundo 7 é reutilizado como referência sem alterar o painel original",()=>{
 assert.match(html,/const panel=\$\("templePanel"\)\.cloneNode\(true\);panel\.id="oceanPanel"/);
 assert.match(html,/#oceanLevelNodes \.mapNode/);
 assert.match(html,/REINO DAS ÁGUAS/);
});
test("algas animadas e bolhas ascendentes são desenhadas atrás das entidades",()=>{
 assert.match(html,/function drawOceanSeaweedBlocks\(\)/);
 assert.match(html,/function drawOceanDestructibleBlocks\(\)/);
 assert.match(html,/function drawOceanFloorBubbles\(\)/);assert.match(html,/function buildOceanSeaweedTileCache\(\)/);assert.match(html,/OCEAN_SEAWEED_VARIANTS=4,OCEAN_SEAWEED_FRAMES=12,OCEAN_SEAWEED_BLEED=5/);assert.match(html,/oceanSeaweedTileCache\[stage\]=variants/);assert.match(html,/ctx\.drawImage\(frame,ox\+tile\.x\*TILE-B,oy\+tile\.y\*TILE-B\)/);
 assert.match(html,/const rise=\(gameClock\*p\.speed\+p\.phase\)%\(ROWS\+1\)/);
 assert.match(html,/if\(currentWorld==="ocean"\)drawOceanDestructibleBlocks\(\)/);
 assert.match(html,/function drawOceanSeaweedBlocks\(\)/);
 assert.match(html,/oceanBubbleImage\.src="game-assets\/sprites\/ocean_bubbles_animated\.png"/);
 const bubbles=html.indexOf('if(currentWorld==="ocean")drawOceanFloorBubbles();');
 const actors=html.indexOf("for(let y=0;y<ROWS;y++){",html.indexOf("function draw(){"));
 assert.ok(bubbles>0&&bubbles<actors);
});
test("o atlas mantém os blocos indestrutíveis e os destrutíveis separados no desenho",()=>{
 assert.match(html,/const column=type===1\?2:/);
 assert.match(html,/if\(type===2\)return/);
 assert.match(html,/function drawBurningCrate\(crate\)[\s\S]*?if\(currentWorld!=="ocean"\)return drawCrateBeforeOcean\(crate\)/);
 assert.match(html,/oceanSoapBubbleImages=Array\.from\(\{length:10\}/);
 assert.match(html,/oceanBubbleShadowImage\.src="game-assets\/sprites\/ocean_bubble_pixel_ground_shadow\.svg"/);
 assert.match(html,/function drawOceanDestructibleBlocks\(\)[\s\S]*?oceanSoapBubbleImages\[oceanThemeIndex\(\)\]/);
 assert.match(html,/const bob=Math\.sin\(gameClock\*2\.15\+phase\)\*TILE\*\.055/);
});

test("as dez texturas solares são aplicadas como piso contínuo por fase",()=>{
 assert.equal(world.floorAssets.length,10);
 for(const asset of world.floorAssets)assert.equal(fs.existsSync(path.join(root,asset)),true);
 assert.equal(world.groundTexture.type,"phase_specific_solar_caustics");
 assert.match(html,/oceanFloorImages=Array\.from\(\{length:10\}/);
 assert.match(html,/function buildOceanFloorMapCache\(stage\)/);
 assert.match(html,/target\.drawImage\(floor,x\*TILE,y\*TILE,TILE,TILE,px,py,TILE,TILE\)/);
});
test("o cache de algas é gerado somente para a fase atual",()=>{
 assert.match(html,/function buildOceanSeaweedTileCache\(stage=oceanThemeIndex\(\)\)/);
 assert.match(html,/if\(oceanSeaweedTileCache\[stage\]\)return/);
 assert.match(html,/buildOceanSeaweedTileCache\(stage\)/);
});
test("partículas pequenas dos blocos destrutíveis são maiores, mais brancas e pré-renderizadas",()=>{
 assert.match(html,/const oceanSmallBubbleSprite=\(\(\)=>/);
 assert.match(html,/TILE\*\(\.036\+\(i%2\)\*\.012\)/);
 assert.match(html,/const alpha=\(\.74\*\(1-rise\*\.72\)\)/);
 assert.match(html,/ctx\.drawImage\(oceanSmallBubbleSprite,bx-radius,by-radius,radius\*2,radius\*2\)/);
 assert.doesNotMatch(html,/createRadialGradient\(bx-radius/);
});

test("as dez texturas solares são aplicadas como piso contínuo por fase",()=>{
 assert.equal(world.floorAssets.length,10);
 for(const asset of world.floorAssets)assert.equal(fs.existsSync(path.join(root,asset)),true);
 assert.equal(world.groundTexture.type,"phase_specific_solar_caustics");
 assert.match(html,/oceanFloorImages=Array\.from\(\{length:10\}/);
 assert.match(html,/function buildOceanFloorMapCache\(stage\)/);
 assert.match(html,/target\.drawImage\(floor,x\*TILE,y\*TILE,TILE,TILE,px,py,TILE,TILE\)/);
});
test("o cache de algas é gerado somente para a fase atual",()=>{
 assert.match(html,/function buildOceanSeaweedTileCache\(stage=oceanThemeIndex\(\)\)/);
 assert.match(html,/if\(oceanSeaweedTileCache\[stage\]\)return/);
 assert.match(html,/buildOceanSeaweedTileCache\(stage\)/);
});
test("partículas pequenas dos blocos destrutíveis são maiores, mais brancas e pré-renderizadas",()=>{
 assert.match(html,/const oceanSmallBubbleSprite=\(\(\)=>/);
 assert.match(html,/TILE\*\(\.036\+\(i%2\)\*\.012\)/);
 assert.match(html,/const alpha=\(\.74\*\(1-rise\*\.72\)\)/);
 assert.match(html,/ctx\.drawImage\(oceanSmallBubbleSprite,bx-radius,by-radius,radius\*2,radius\*2\)/);
 assert.doesNotMatch(html,/createRadialGradient\(bx-radius/);
});
