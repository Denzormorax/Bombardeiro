const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
test("as nove fases elétricas apontam para as spritesheets PNG geradas das artes SVG",()=>{
 for(let phase=1;phase<=9;phase++){
  const id=String(phase).padStart(2,"0");
  const asset="assets/eletro/generated/orbe-eletrico-fase-"+id+"-animado.png";
  assert.ok(fs.existsSync(path.join(root,"assets/eletro/esfera-fase-"+id+".svg")));
  assert.equal(html.split(asset).length-1,1,"HTML deve referenciar "+asset);
 }
 const original10="design-previews/electric-kingdom/destructible/orbe-eletrico-fase-10-branco-original.png";
 assert.ok(fs.existsSync(path.join(root,original10)));assert.ok(html.includes(original10));
});
test("o renderizador usa 60 quadros em grade 10x6 a 24 FPS e mantém a fase 10 estática",()=>{
 assert.match(html,/const frame=Math.floor\(gameClock\*24\)%60/);
 assert.match(html,/const isAnimatedSheet=stage<9/);
 assert.match(html,/,sx=\(frame%10\)\*256,sy=Math.floor\(frame\/10\)\*256/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256/);
 assert.match(html,/orbLayer\.drawImage\(image,0,0,image\.naturalWidth,image\.naturalHeight/);
});
test("o workflow recria e empacota nove spritesheets 60 quadros das artes SVG",()=>{
 assert.ok(workflow.includes("tools/render_electric_svg_sheets.js"));
 assert.ok(workflow.includes("npx playwright install --with-deps chromium"));
 assert.ok(workflow.includes("assets/eletro/generated/orbe-eletrico-fase-$phase-animado.png"));
 assert.ok(workflow.includes("2560x1536"));
 assert.ok(!workflow.includes("12frames.png"));
});
