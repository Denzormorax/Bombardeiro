const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const world=JSON.parse(fs.readFileSync(path.join(root,"game-assets/worlds/electric-world.json"),"utf8"));

test("Reino Elétrico é o Mundo 9 e possui dez fases, com chefe exclusivo na fase 10",()=>{
 assert.equal(world.world,9);assert.equal(world.id,"electric");assert.equal(world.name,"Reino Elétrico");assert.equal(world.phaseCount,10);
 assert.equal(world.phases.length,10);assert.equal(new Set(world.phases.map(p=>p.name)).size,10);
 assert.equal(world.phases[9].bossPhase,true);assert.ok(world.phases.slice(0,9).every(p=>!p.bossPhase));
});
test("as dez fases usam as novas spritesheets PNG de 12 quadros",()=>{
 assert.equal(world.destructibleBlock.type,"animated_transparent_electric_orb");
 assert.equal(world.destructibleBlock.phaseAssets.length,10);
 assert.equal(world.destructibleBlock.frames,12);
 assert.equal(world.destructibleBlock.columns,4);
 assert.equal(world.destructibleBlock.rows,3);
 assert.equal(world.destructibleBlock.frameRate,"24 quadros por segundo");
 for(let i=0;i<10;i++){
  const expected="design-previews/electric-kingdom/destructible/orbe-eletrico-fase-"+String(i+1).padStart(2,"0")+"-"+["azul","ciano","violeta","roxo","verde","amarelo","laranja","vermelho","magenta","branco"][i]+"-12frames.png";
  assert.equal(world.destructibleBlock.phaseAssets[i],expected);
  assert.equal(fs.existsSync(path.join(root,expected)),true,expected);
  assert.ok(html.includes(expected));
 }
 assert.equal(world.destructibleBlock.animation.type,"animated_png_spritesheet_internal_lightning_and_prismatic_festive_lights");
 assert.match(html,/const isSpriteSheet=true/);
 assert.match(html,/Math.floor\(gameClock\*24\)%12/);
});
test("o Mundo 9 usa o elenco comum do Mundo 1 até a fase 9 e não cria inimigos comuns na fase 10",()=>{
 assert.equal(world.enemyRoster.source,"common_world_1");
 assert.deepEqual(world.enemyRoster.phases,[1,2,3,4,5,6,7,8,9]);
 assert.equal(world.enemyRoster.phase10,"boss_only");
 assert.match(html,/const baseEnemyCount=currentWorld==="electric"&&level===10\?0:/);
 assert.match(html,/electricVariant:Math\.floor\(Math\.random\(\)\*4\)/);
 assert.match(html,/electricEnemyPalette\(e\)\.body/);
});
test("o mundo tem painel próprio, progresso separado e entra na ordem como nono mundo",()=>{
 assert.match(html,/bomberquest-electric-unlocked/);
 assert.match(html,/card\.id="electricBtn"/);
 assert.match(html,/panel\.id="electricPanel"/);
 assert.match(html,/showMenuScreen\("electric"\)/);
 assert.match(html,/worldOrder\.push\("electric"\)/);
 assert.match(html,/electric:9\}\)\[currentWorld\]/);
});
test("blocos destrutíveis elétricos não recebem a textura quadrada antiga por baixo das esferas transparentes",()=>{
 const start=html.indexOf("function rebuildStaticMapCache()");
 const end=html.indexOf("\nfunction drawCharacter",start);
 assert.ok(start>=0&&end>start,"função de cache do mapa não encontrada");
 const cache=html.slice(start,end);
 assert.ok(cache.includes('if(type!==0&&!(currentWorld==="electric"&&type===2))drawTileTo(rowCtx,x,y,type,rowOffset)'));
 assert.ok(html.includes('if(currentWorld==="electric")drawElectricBlocks()'));
});

test("as esferas e os blocos indestrutíveis são desenhados em camada cacheada antes dos personagens",()=>{
 assert.match(html,/function drawElectricBlocks\(\)/);
 assert.match(html,/electricOrbCacheTime<0\|\|electricOrbCacheStage!==stage\|\|electricOrbCacheMap!==map\|\|electricOrbCacheFrame!==frame\|\|electricOrbCacheBurningSignature!==burningSignature/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256/);
 assert.match(html,/if\(currentWorld==="electric"\)drawElectricBlocks\(\)/);
 assert.match(html,/function buildElectricIndestructibleSprite\(stage\)/);
});

test("as dez fases elétricas usam paletas prismáticas multicoloridas e pulsação lenta otimizada",()=>{
 assert.equal(world.visualDirection.phaseColorMix.length,10);
 assert.equal(world.visualDirection.lighting.bloom.includes("Pulsação lenta"),true);
 assert.equal(world.visualDirection.lighting.performance.includes("shadowBlur"),true);
 assert.ok(world.phases.every(p=>p.secondaryColors.length>=5));
 assert.match(html,/const ELECTRIC_SPECTRUM=/);
 assert.match(html,/Math\.sin\(gameClock\*\.72\)/);
 assert.match(html,/createRadialGradient/);
});

test("as esferas usam somente a spritesheet PNG, sem sobreposição procedural antiga",()=>{
 assert.equal(world.destructibleBlock.animation.type,"animated_png_spritesheet_internal_lightning_and_prismatic_festive_lights");
 assert.equal(world.destructibleBlock.phaseAssets.length,10);
 assert.match(html,/const frame=Math\.floor\(gameClock\*24\)%12/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256,px-4,py-5,TILE\+8,TILE\+8\)/);
 assert.doesNotMatch(html,/drawElectricOrbFestiveGlow|buildElectricOrbGlowSprite|buildElectricOrbGlowBase|electricOrbGlowSpriteCache|electricOrbGlowBaseSprites/);
 const start=html.indexOf("function drawElectricBlocks()");
 const end=html.indexOf("\nconst themeBeforeElectric",start);
 assert.ok(start>=0&&end>start);
 const draw=html.slice(start,end);
 assert.doesNotMatch(draw,/createRadialGradient|drawElectricOrbFestiveGlow/);
});

test("a composição antiga de raios e luzes não é recriada em canvas",()=>{
 assert.doesNotMatch(html,/for\(let bolt=0;bolt<3;bolt\+\+\)|for\(let i=0;i<9;i\+\+\)/);
 assert.doesNotMatch(html,/electricOrbGlowSpriteCache|electricOrbGlowBaseSprites/);
});

test("as dez fases usam texturas próprias de cerâmica preta carregadas e cacheadas",()=>{
 const floor=world.floorTexture;
 assert.equal(floor.runtimeCache.variants,10);assert.equal(floor.runtimeCache.tileSize,48);
 assert.equal(floor.scope.includes("exclusivamente"),true);
 assert.equal(floor.phaseAssets.length,10);
 for(const asset of floor.phaseAssets)assert.equal(fs.existsSync(path.join(root,asset)),true,asset);
 assert.ok(html.includes("ELECTRIC_FLOOR_PHASE_PATHS="));
 assert.ok(html.includes("electricFloorImages=Array(10).fill(null)"));
 assert.ok(html.includes("target.drawImage(tile,px,py,TILE,TILE)"));
 assert.ok(html.includes("electricFloorTileCache=Array(10).fill(null)"));
});
