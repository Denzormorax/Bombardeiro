const test=require("node:test");const assert=require("node:assert/strict");const fs=require("node:fs");const path=require("node:path");const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
const names=["orbe-eletrico-fase-01-azul-12frames.png","orbe-eletrico-fase-02-ciano-12frames.png","orbe-eletrico-fase-03-violeta-12frames.png","orbe-eletrico-fase-04-roxo-12frames.png","orbe-eletrico-fase-05-verde-12frames.png","orbe-eletrico-fase-06-amarelo-12frames.png","orbe-eletrico-fase-07-laranja-12frames.png","orbe-eletrico-fase-08-vermelho-12frames.png","orbe-eletrico-fase-09-magenta-12frames.png"];
test("as nove fases elétricas usam spritesheets PNG animadas de 12 quadros",()=>{
 for(const name of names){
  const file=path.join(root,"design-previews/electric-kingdom/destructible",name);
  assert.ok(fs.existsSync(file),"spritesheet ausente: "+name);
  assert.ok(fs.statSync(file).size>100000,"spritesheet incompleta: "+name);
  assert.equal(html.split(name).length-1,1,"HTML deve referenciar "+name+" exatamente uma vez");
 }
 const original10="design-previews/electric-kingdom/destructible/orbe-eletrico-fase-10-branco-original.png";
 assert.ok(fs.existsSync(path.join(root,original10)));
 assert.ok(html.includes(original10));
});
test("o renderizador anima as nove spritesheets a 24 FPS e mantém a fase 10 original",()=>{
 assert.match(html,/const frame=Math\.floor\(gameClock\*24\)%12/);
 assert.match(html,/const isAnimatedSheet=stage<9/);
 assert.match(html,/const sx=\(frame%4\)\*256,sy=Math\.floor\(frame\/4\)\*256/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256/);
 assert.match(html,/orbLayer\.drawImage\(image,0,0,image\.naturalWidth,image\.naturalHeight/);
 assert.doesNotMatch(html,/electricOrbFrameCtx\.drawImage\(image,0,0,112,112\)/);
});
test("o workflow copia e valida as nove spritesheets animadas no APK",()=>{
 for(const name of names)assert.ok(workflow.includes(name),"workflow não valida "+name);
 assert.ok(workflow.includes('name \'orbe-eletrico-fase-*-12frames.png\''));
 assert.ok(workflow.includes("Math.floor(gameClock*24)%12"));
});
