const test=require("node:test");const assert=require("node:assert/strict");const fs=require("node:fs");const path=require("node:path");const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
const svgNames=Array.from({length:9},(_,i)=>"esfera-fase-"+String(i+1).padStart(2,"0")+".svg");
test("as nove fases elétricas usam os SVGs animados gerados hoje",()=>{
 for(const name of svgNames){
  const file=path.join(root,"assets/eletro",name);
  assert.ok(fs.existsSync(file),"SVG ausente: "+name);
  assert.ok(fs.statSync(file).size>5000,"SVG incompleto: "+name);
  assert.ok(html.includes("assets/eletro/"+name),"HTML não usa "+name);
 }
 const original10="design-previews/electric-kingdom/destructible/orbe-eletrico-fase-10-branco-original.png";
 assert.ok(fs.existsSync(path.join(root,original10)));
 assert.ok(html.includes(original10));
 assert.doesNotMatch(html,/orbe-eletrico-fase-0[1-9].*12frames\\.png/);
});
test("o renderizador atualiza a camada SVG animada e mantém a fase 10 em spritesheet",()=>{
 assert.match(html,/const isSvgPhase=stage<9/);
 assert.match(html,/electricOrbFrameCtx\\.drawImage\\(image,0,0,112,112\\)/);
 assert.match(html,/Math\\.floor\\(gameClock\\*24\\)%12/);
 assert.match(html,/orbLayer\\.drawImage\\(electricOrbFrameCanvas,px-4,py-5,TILE\\+8,TILE\\+8\\)/);
 assert.match(html,/orbLayer\\.drawImage\\(image,sx,sy,256,256/);
});
test("o workflow copia os nove SVGs e a textura original da fase 10 para o APK",()=>{
 assert.match(workflow,/cp "\\$ELECTRIC_ORBS"\\/esfera-fase-\\*\\.svg "\\$GAME_ASSETS"\\/assets\\/eletro\\//);
 assert.match(workflow,/orbe-eletrico-fase-10-branco-original\\.png/);
 assert.match(workflow,/name 'esfera-fase-\\*\\.svg'/);
});
