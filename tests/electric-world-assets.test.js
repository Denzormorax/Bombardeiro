const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
const base="design-previews/electric-kingdom/destructible/";
const names=[
  "orbe-eletrico-fase-01-azul-12frames.png",
  "orbe-eletrico-fase-02-ciano-12frames.png",
  "orbe-eletrico-fase-03-violeta-12frames.png",
  "orbe-eletrico-fase-04-roxo-12frames.png",
  "orbe-eletrico-fase-05-verde-12frames.png",
  "orbe-eletrico-fase-06-amarelo-12frames.png",
  "orbe-eletrico-fase-07-laranja-12frames.png",
  "orbe-eletrico-fase-08-vermelho-12frames.png",
  "orbe-eletrico-fase-09-magenta-12frames.png"
];
test("as nove fases elétricas apontam para as spritesheets PNG antigas preservadas",()=>{
 for(const name of names){
  const asset=base+name,file=path.join(root,asset);
  assert.ok(fs.existsSync(file),"spritesheet antiga ausente: "+asset);
  assert.ok(fs.statSync(file).size>1000000,"spritesheet incompleta: "+asset);
  assert.equal(html.split(asset).length-1,1,"o HTML deve referenciar uma vez "+asset);
 }
 const original10=base+"orbe-eletrico-fase-10-branco-original.png";
 assert.ok(fs.existsSync(path.join(root,original10)));assert.ok(html.includes(original10));
});
test("o renderizador percorre os 12 quadros da grade 4x3 a 24 FPS e mantém a fase 10 estática",()=>{
 assert.match(html,/const frame=Math.floor\(gameClock\*24\)%12/);
 assert.match(html,/const isAnimatedSheet=stage<9/);
 assert.match(html,/,sx=\(frame%4\)\*256,sy=Math.floor\(frame\/4\)\*256/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256/);
 assert.match(html,/orbLayer\.drawImage\(image,0,0,image\.naturalWidth,image\.naturalHeight/);
 assert.doesNotMatch(html,/electricOrbFrameCtx\.drawImage\(image,0,0,112,112\)/);
});
test("o workflow valida e empacota as nove spritesheets antigas sem renderizador SVG",()=>{
 for(const name of names)assert.ok(workflow.includes(name),"workflow não valida/copia "+name);
 assert.ok(workflow.includes("orbe-eletrico-fase-10-branco-original.png"));
 assert.ok(workflow.includes('grep -Fq "design-previews/electric-kingdom/destructible/$image" bombardeirojogo.html'));
 assert.ok(workflow.includes('test -s "$GAME_ASSETS/design-previews/electric-kingdom/destructible/$image"'));
 assert.ok(!workflow.includes("tools/render_electric_svg_sheets.js"));
});
