const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
const names=Array.from({length:9},(_,i)=>"orbe-eletrico-fase-"+String(i+1).padStart(2,"0")+"-animado.png");
test("as nove fases elétricas são geradas a partir das nove artes SVG originais",()=>{
 for(let i=1;i<=9;i++){
  const svg=path.join(root,"assets/eletro","esfera-fase-"+String(i).padStart(2,"0")+".svg");
  assert.ok(fs.existsSync(svg),"arte SVG original ausente: "+svg);
  const source=fs.readFileSync(svg,"utf8");
  assert.match(source,/<animate(?:Transform)?\\b/,"animação SMIL ausente na fase "+i);
  const generated=path.join(root,"android/app/src/main/assets/game/assets/eletro/generated",names[i-1]);
  assert.ok(fs.existsSync(generated),"spritesheet gerada ausente: "+generated);
  assert.ok(fs.statSync(generated).size>100000,"spritesheet incompleta: "+generated);
  assert.equal(html.split("assets/eletro/generated/"+names[i-1]).length-1,1);
 }
 const original10="design-previews/electric-kingdom/destructible/orbe-eletrico-fase-10-branco-original.png";
 assert.ok(fs.existsSync(path.join(root,original10)));
 assert.ok(html.includes(original10));
});
test("o renderizador usa 60 quadros a 24 FPS e mantém a fase 10 estática",()=>{
 assert.match(html,/const frame=Math\\.floor\\(gameClock\\*24\\)%60/);
 assert.match(html,/const isAnimatedSheet=stage<9/);
 assert.match(html,/,sx=\\(frame%10\\)\\*256,sy=Math\\.floor\\(frame\\/10\\)\\*256/);
 assert.match(html,/orbLayer\\.drawImage\\(image,sx,sy,256,256/);
 assert.match(html,/orbLayer\\.drawImage\\(image,0,0,image\\.naturalWidth,image\\.naturalHeight/);
 assert.doesNotMatch(html,/electricOrbFrameCtx\\.drawImage\\(image,0,0,112,112\\)/);
});
test("o workflow renderiza as artes SMIL e copia as novas spritesheets para o APK",()=>{
 assert.ok(workflow.includes("tools/render_electric_svg_sheets.js"));
 assert.ok(workflow.includes("npx playwright install --with-deps chromium"));
 for(const name of names)assert.ok(workflow.includes(name),"workflow não valida "+name);
 assert.ok(workflow.includes("esfera-fase-09.svg"));
 assert.ok(workflow.includes("orbe-eletrico-fase-10-branco-original.png"));
 assert.ok(!workflow.includes("orbe-eletrico-fase-01-azul-12frames.png"));
});
