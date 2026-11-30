const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const html=fs.readFileSync(path.resolve(__dirname,"../bombardeirojogo.html"),"utf8");
const start=html.indexOf("function addForestPhaseOneIndestructibles(){");
const end=html.indexOf("\nfunction createForestPuddles(){",start);
assert.ok(start>=0&&end>start,"função de pedras da Floresta fase 1 deve existir");
const fn=html.slice(start,end);
function makeMap(){
 const rows=13,cols=19;
 return Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>{
  if(x===0||y===0||x===cols-1||y===rows-1)return 1;
  if((x>=1&&x<=2&&y>=1&&y<=2)||(x===3&&y===1)||(x===1&&y===3))return 0;
  if(x%2===0&&y%2===0)return 1;
  return (x*7+y*11)%5<3?2:0;
 }));
}
function invoke(world,level,map){
 const sandbox={currentWorld:world,level,map,ROWS:13,COLS:19,
  isStartSafeCell:(x,y)=>(x>=1&&x<=2&&y>=1&&y<=2)||(x===3&&y===1)||(x===1&&y===3),
  distance:(x,y,a,b)=>Math.hypot(x-a,y-b),console:{info(){}},Math};
 vm.runInNewContext(fn+"\naddForestPhaseOneIndestructibles();",sandbox);
 return sandbox;
}
test("Floresta fase 1 converte 18 a 24 blocos sem ocupar nenhum piso livre",()=>{
 const map=makeMap(),before=map.map(row=>row.slice());
 const zeroBefore=before.flat().filter(v=>v===0).length;
 const oneBefore=before.flat().filter(v=>v===1).length;
 const twoBefore=before.flat().filter(v=>v===2).length;
 invoke("forest",1,map);
 const zeroAfter=map.flat().filter(v=>v===0).length;
 const oneAfter=map.flat().filter(v=>v===1).length;
 const twoAfter=map.flat().filter(v=>v===2).length;
 const converted=oneAfter-oneBefore;
 assert.ok(converted>=18&&converted<=24,"quantidade convertida: "+converted);
 assert.equal(zeroAfter,zeroBefore,"nenhuma casa livre pode virar obstáculo");
 assert.equal(twoBefore-twoAfter,converted,"cada pedra nova substitui exatamente um bloco destrutível");
 for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)if(invoke("forest",1,makeMap()).isStartSafeCell?.(x,y))assert.equal(map[y][x],0);
});
test("outras fases e mundos não sofrem alteração",()=>{
 for(const [world,level] of [["forest",2],["desert",1],["ice",1]]){
  const map=makeMap(),before=map.map(row=>row.slice());
  invoke(world,level,map);
  assert.deepEqual(map,before,world+" fase "+level+" deve permanecer intacta");
 }
});
test("o teste permite agrupamentos e só é chamado na geração da fase",()=>{
 assert.match(fn,/nearPlaced|clustered/);
 assert.match(fn,/Math\.random\(\)<\.68/);
 assert.match(html,/makeMap\(\);addForestPhaseOneIndestructibles\(\);createForestPuddles\(\);/);
});
