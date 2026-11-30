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
 assert.match(html,/layer\.drawImage\(frame,ox\+tile\.x\*TILE-B,oy\+tile\.y\*TILE-B\)/);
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
 assert.match(html,/oceanSoapBubbleImages=Array\(10\)\.fill\(null\)/);
 assert.match(html,/oceanBubbleShadowImage\.src="game-assets\/sprites\/ocean_bubble_pixel_ground_shadow\.svg"/);
 assert.match(html,/function buildOceanBubbleBlockSpriteAtlas\(stage\)[\s\S]*?loadOceanSoapBubbleImage\(stage\)/);
 assert.match(html,/const OCEAN_BUBBLE_BLOCK_FRAME_WIDTH=112,OCEAN_BUBBLE_BLOCK_FRAME_HEIGHT=144,OCEAN_BUBBLE_BLOCK_FRAME_COUNT=54/);
 assert.match(html,/time=frame\/18,bob=Math\.sin\(time\*2\.15\)\*tileSize\*\.055/);
 assert.match(html,/frame=\(frameBase\+\(tile\.x\*7\+tile\.y\*11\)%OCEAN_BUBBLE_BLOCK_FRAME_COUNT\)%OCEAN_BUBBLE_BLOCK_FRAME_COUNT/);
 assert.match(html,/layer\.drawImage\(atlas,sx,sy,OCEAN_BUBBLE_BLOCK_FRAME_WIDTH,OCEAN_BUBBLE_BLOCK_FRAME_HEIGHT/);
});

test("as dez texturas solares são repetidas em tiles quadrados por fase, com cache leve",()=>{
 assert.equal(world.floorAssets.length,10);
 for(const asset of world.floorAssets)assert.equal(fs.existsSync(path.join(root,asset)),true);
 assert.equal(world.groundTexture.type,"phase_specific_solar_caustics");
 assert.equal(world.groundTexture.renderingMode,"repeated_square_tiles");
 assert.equal(world.groundTexture.cacheScope,"one_TILE_by_TILE_canvas_per_loaded_phase");
 assert.match(html,/oceanFloorImages=Array\(10\)\.fill\(null\)/);
 assert.match(html,/oceanFloorTileCache=Array\(10\)\.fill\(null\)/);
 assert.match(html,/function loadOceanFloorImage\(stage\)/);
 assert.match(html,/function buildOceanFloorTileCache\(stage\)/);
 assert.match(html,/q\.drawImage\(image,0,0,size,size\)/);
 assert.match(html,/target\.drawImage\(floor,px,py,TILE,TILE\)/);
 assert.doesNotMatch(html,/oceanFloorMapCache|buildOceanFloorMapCache/);
});
test("as pontas das algas ultrapassam esquerda, direita e topo como a grama do Mundo 7",()=>{
 assert.match(html,/q\.clearRect\(0,0,canvas\.width,canvas\.height\)/);
 assert.match(html,/const edge=blade%4,rootX=edge===0\?B\+rand\(\)\*10:edge===1\?B\+TILE-rand\(\)\*10:B\+rand\(\)\*TILE/);
 assert.match(html,/const rootY=blade%5===0\?B\+rand\(\)\*12/);
 assert.match(html,/direction=edge===0\?-1:edge===1\?1/);
 assert.match(html,/tipX=Math\.max\(0,Math\.min\(canvas\.width,rootX\+lean\+sway\)\),tipY=Math\.max\(1,rootY-height\)/);
 assert.match(html,/Primeiro recompõe o fundo de todos os blocos; depois sobrepõe as algas transparentes/);
 assert.match(html,/if\(background\)for\(const tile of indestructibleTilePositions\)backgroundMapCtx\.drawImage\(background/);
 assert.match(html,/layer\.drawImage\(frame,ox\+tile\.x\*TILE-B,oy\+tile\.y\*TILE-B\)/);
 assert.doesNotMatch(html,/q\.fillStyle=theme\.near;q\.fillRect\(0,0,W,H\)/);
});
test("o cache de algas é gerado somente para a fase atual",()=>{
 assert.match(html,/function buildOceanSeaweedTileCache\(stage=oceanThemeIndex\(\)\)/);
 assert.match(html,/if\(oceanSeaweedTileCache\[stage\]\)return Promise\.resolve\(oceanSeaweedTileCache\[stage\]\)/);
 assert.match(html,/buildOceanSeaweedTileCache\(stage\)/);
});
test("bolhas destrutíveis explodem em partículas esféricas peroladas na paleta da fase",()=>{
 assert.match(html,/function spawnOceanBubbleBurst\(x,y\)/);
 assert.match(html,/function oceanBubbleBurstSpriteSet\(stage\)/);
 assert.match(html,/function updateOceanBubbleBurstParticles\(dt\)/);
 assert.match(html,/function drawOceanBubbleBurstParticles\(\)/);
 assert.match(html,/if\(currentWorld==="ocean"\)spawnOceanBubbleBurst\(x\+\.5,y\+\.5\);else spawnTempleBlockDebris/);
 assert.match(html,/drawDirtParticles\(\);drawWaterParticles\(\);drawOceanBubbleBurstParticles\(\)/);
});
test("inimigos do Reino das Águas recebem paleta marinha e variantes de crustáceos",()=>{
 assert.match(html,/isOceanCrustacean=currentWorld==="ocean"&&!isOceanStarfish&&Math\.random\(\)<OCEAN_CRAB_SPAWN_CHANCE/);
 assert.match(html,/if\(currentWorld==="ocean"\)\{const t=oceanThemes\[oceanThemeIndex\(\)\]/);
 assert.match(html,/if\(currentWorld==="ocean"&&e\.isOceanCrustacean\)/);
 assert.match(html,/Carapaça perolada em camadas/);
 assert.match(html,/pinças arredondadas dos dois lados/);
});

test("partículas pequenas e detalhes das bolhas são pré-compostos em atlas animado",()=>{
 assert.match(html,/const oceanSmallBubbleSprite=\(\(\)=>/);
 assert.match(html,/function buildOceanBubbleBlockSpriteAtlas\(stage\)/);
 assert.match(html,/q\.drawImage\(oceanSmallBubbleSprite,bx-radius,by-radius,radius\*2,radius\*2\)/);
 assert.match(html,/const OCEAN_BUBBLE_BLOCK_FRAME_WIDTH=112,OCEAN_BUBBLE_BLOCK_FRAME_HEIGHT=144,OCEAN_BUBBLE_BLOCK_FRAME_COUNT=54/);
 assert.doesNotMatch(html,/layer\.drawImage\(oceanSmallBubbleSprite/);
 assert.doesNotMatch(html,/createRadialGradient\(bx-radius/);
});

test("o Mundo 8 prepara texturas em etapas sem travar a abertura do mapa ou a entrada na fase",()=>{
 assert.match(html,/const oceanSeaweedBuildPromises=Array\(10\)\.fill\(null\)/);
 assert.match(html,/if\(oceanSeaweedBuildPromises\[stage\]\)return oceanSeaweedBuildPromises\[stage\]/);
 assert.match(html,/requestAnimationFrame\(buildNextFrame\)/);
 assert.match(html,/prepareOceanPhaseAssets\(selectedMapLevel-1\)/);
 assert.match(html,/prepareOceanPhaseAssets\(i-1\)/);
 assert.match(html,/prepareOceanPhaseAssets\(n-1\)\.then\(/);
 assert.match(html,/if\(currentWorld==="ocean"&&!running\)return/);
 assert.match(html,/oceanSeaweedMapBackgroundCache\.mapRef!==map/);
 assert.doesNotMatch(html,/indestructibleTilePositions\.map\(tile=>tile\.x\+":"\+tile\.y\)/);
});
test("efeitos de bolhas reaproveitam camada e sprites carregados sob demanda",()=>{
 assert.match(html,/oceanFloorBubbleCacheTime>=\(false\?1\/15:1\/30\)/);
 assert.match(html,/ctx\.drawImage\(oceanFloorBubbleCanvas,0,0\)/);
 assert.match(html,/function loadOceanSoapBubbleImage\(stage=oceanThemeIndex\(\)\)/);
 assert.equal((html.match(/oceanSoapBubbleImages\[oceanThemeIndex\(\)\]/g)||[]).length,1);
 assert.match(html,/const frameBase=Math\.floor\(gameClock\*\(false\?10:18\)\)%OCEAN_BUBBLE_BLOCK_FRAME_COUNT,burningCrateCells=oceanBurningCrateCells/);
 assert.match(html,/burningCrateCells\.clear\(\);[\s\S]{0,120}for\(const crate of burningCrates\)burningCrateCells\.add\(crate\.y\*COLS\+crate\.x\)/);
});

test("bolhas de sabão recebem filete branco animado pré-renderizado no contorno",()=>{
 assert.match(html,/const OCEAN_BUBBLE_LIGHT_FRAME_SIZE=96,OCEAN_BUBBLE_LIGHT_FRAME_COUNT=24/);
 assert.match(html,/function oceanBubbleLightAtlas\(stage\)/);
 assert.match(html,/grad\.addColorStop\(\.5,"rgba\(255,255,255,1\)"\)/);
 assert.match(html,/q\.drawImage\(lightAtlas,lightX,lightY,OCEAN_BUBBLE_LIGHT_FRAME_SIZE,OCEAN_BUBBLE_LIGHT_FRAME_SIZE,drawX,drawY,drawSize,drawSize\)/);
});
test("camadas animadas do oceano usam cache e as bolhas são compostas em atlas a 18 Hz",()=>{
 assert.match(html,/gameClock-oceanSeaweedLayerCacheTime>=\(false\?1\/15:1\/30\)/);
 assert.match(html,/ctx\.drawImage\(oceanSeaweedFrameCanvas,0,0\)/);
 assert.match(html,/gameClock-oceanBubbleBlockCacheTime>=\(false\?1\/10:1\/18\)/);
 assert.match(html,/ctx\.drawImage\(oceanBubbleBlockCanvas,0,0\)/);
 assert.match(html,/function buildOceanBubbleBlockSpriteAtlas\(stage\)/);
 assert.match(html,/layer\.drawImage\(atlas,sx,sy,OCEAN_BUBBLE_BLOCK_FRAME_WIDTH,OCEAN_BUBBLE_BLOCK_FRAME_HEIGHT,drawX,drawY,drawWidth,drawHeight\)/);
 assert.match(html,/const oceanBurningCrateCells=new Set\(\)/);\n assert.match(html,/burningCrateCells=oceanBurningCrateCells/);\n assert.doesNotMatch(html,/new Set\(burningCrates\.map\(crate=>crate\.y\*COLS\+crate\.x\)\)/);
});

test("crustáceos usam sprites pré-renderizados por fase e variante para reduzir desenho por quadro",()=>{
 assert.match(html,/const OCEAN_CRAB_SPAWN_CHANCE=\.28/);
 assert.match(html,/oceanCrabSpriteCache=Array\.from\(\{length:10\},\(\)=>Array\(4\)\.fill\(null\)\)/);
 assert.match(html,/function getOceanCrabSprite\(stage,variant\)/);
 assert.match(html,/function buildOceanCrabSpriteSet\(stage\)/);
 assert.match(html,/ctx\.drawImage\(getOceanCrabSprite\(oceanThemeIndex\(\),e\.oceanCrabVariant\|\|0\),-22,-20,44,32\)/);
 assert.match(html,/isOceanCrustacean=currentWorld==="ocean"&&!isOceanStarfish&&Math\.random\(\)<OCEAN_CRAB_SPAWN_CHANCE/);
});
test("o filete de luz fica alinhado ao contorno externo real da bolha",()=>{
 assert.match(html,/const cx=size\/2,cy=size\/2,radius=35\.1/);
 assert.match(html,/const drawX=originX-tileSize\*\.045,drawY=originY-tileSize\*\.045\+bob/);
 assert.match(html,/drawSize=tileSize\*1\.09/);
});
test("texturas e efeitos da fase oceânica são carregados antes de iniciar e o quadro é pré-composto",()=>{
 assert.match(html,/function waitForOceanImage\(image\)/);
 assert.match(html,/function prepareOceanPhaseAssets\(stage\)/);
 assert.match(html,/waitForOceanImage\(floor\),waitForOceanImage\(soap\)/);
 assert.match(html,/waitForOceanImage\(oceanBubbleImage\),waitForOceanImage\(oceanBubbleShadowImage\)/);
 assert.match(html,/buildOceanFloorTileCache\(stage\);oceanBubbleLightAtlas\(stage\);buildOceanBubbleBlockSpriteAtlas\(stage\);buildOceanCrabSpriteSet\(stage\)/);
 assert.match(html,/prepareOceanPhaseAssets\(n-1\)\.then\(/);
 assert.match(html,/prepareOceanPhaseAssets\(level\)/);
 assert.match(html,/if\(currentWorld==="ocean"\)draw\(\);beginPhaseIntro\(\)/);
 assert.match(html,/prepareOceanPhaseAssets\(oceanThemeIndex\(\)\)\.then\(/);
});

test("atlas das bolhas limita memória às fases atual e anterior",()=>{
 assert.match(html,/const oceanBubbleBlockSpriteAtlases=Array\(10\)\.fill\(null\)/);
 assert.match(html,/i!==stage&&i!==stage-1\)oceanBubbleBlockSpriteAtlases\[i\]=null/);
});
test("texturas antigas do Mundo 8 que não participam das fases foram removidas",()=>{
 const obsolete=[
  "ocean_bubble_ground_shadow.svg",
  "ocean_soap_bubbles_10_variants.svg",
  "ocean_soap_bubbles_pixel_3d_10_variants.svg",
  "ocean_seaweed_indestructible_animated.png",
  ...Array.from({length:10},(_,i)=>"ocean_algae_phase_"+String(i+1).padStart(2,"0")+".png")
 ];
 for(const file of obsolete)assert.equal(fs.existsSync(path.join(root,"game-assets/sprites",file)),false,file);
 assert.equal(fs.existsSync(path.join(root,"game-assets/sprites/ocean_bubble_pixel_ground_shadow.svg")),true);
 assert.equal(fs.existsSync(path.join(root,"game-assets/sprites/ocean_bubbles_animated.png")),true);
});

test("as dez bolhas destrutíveis preservam transparência e nunca usam fallback do atlas opaco",()=>{
 for(const asset of world.destructibleBlock.phaseAssets){
  const svg=fs.readFileSync(path.join(root,asset),"utf8");
   assert.ok(svg.trimStart().startsWith("<svg"),asset);
  assert.equal(svg.includes('<rect x="0" y="0" width="256" height="256"'),false,asset);
 }
 const start=html.indexOf("function buildOceanBubbleBlockSpriteAtlas(stage)");
 const end=html.indexOf("const oceanBubbleBlockCanvas",start);
 const builder=html.slice(start,end);
 assert.match(builder,/if\(!bubbleReady\)return null/);
 assert.match(builder,/q\.drawImage\(bubble,drawX,drawY,drawSize,drawSize\)/);
 assert.doesNotMatch(builder,/oceanThemedSpriteSheets|q\.drawImage\(sheet/);
});
