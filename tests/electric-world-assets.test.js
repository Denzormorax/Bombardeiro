const test=require("node:test");const assert=require("node:assert/strict");const fs=require("node:fs");const path=require("node:path");const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"bombardeirojogo.html"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/gerar-apk.yml"),"utf8");
const names=["orbe-eletrico-fase-01-azul-12frames.png","orbe-eletrico-fase-02-ciano-12frames.png","orbe-eletrico-fase-03-violeta-12frames.png","orbe-eletrico-fase-04-roxo-12frames.png","orbe-eletrico-fase-05-verde-12frames.png","orbe-eletrico-fase-06-amarelo-12frames.png","orbe-eletrico-fase-07-laranja-12frames.png","orbe-eletrico-fase-08-vermelho-12frames.png","orbe-eletrico-fase-09-magenta-12frames.png","orbe-eletrico-fase-10-branco-12frames.png"];
test("as dez fases elétricas apontam para as dez spritesheets PNG novas de 12 quadros",()=>{
 for(const name of names){
  const file=path.join(root,"design-previews/electric-kingdom/destructible",name);
  assert.ok(fs.existsSync(file),"spritesheet ausente: "+name);
  assert.ok(fs.statSync(file).size>10000,"spritesheet incompleta: "+name);
  assert.equal(html.split(name).length-1,1,"o HTML deve referenciar "+name+" exatamente uma vez");
 }
 assert.doesNotMatch(html,/assets\/eletro\/esfera-fase-\d\d\.svg/);
});
test("o renderizador trata todas as fases como spritesheet 4x3 e anima a 24 quadros por segundo",()=>{
 assert.match(html,/const isSpriteSheet=true/);
 assert.match(html,/const sx=\(frame%4\)\*256,sy=Math\.floor\(frame\/4\)\*256/);
 assert.match(html,/Math\.floor\(gameClock\*24\)%12/);
 assert.match(html,/orbLayer\.drawImage\(image,sx,sy,256,256/);
});
test("o workflow copia e valida as dez spritesheets dentro dos recursos do APK",()=>{
 assert.match(workflow,/cp "\$ELECTRIC_ORBS\/\$image" "\$GAME_ASSETS\/design-previews\/electric-kingdom\/destructible\//);
 assert.match(workflow,/name 'orbe-eletrico-fase-\*-12frames\.png'/);
 for(const name of names)assert.ok(workflow.includes(name),"workflow não valida "+name);
});
