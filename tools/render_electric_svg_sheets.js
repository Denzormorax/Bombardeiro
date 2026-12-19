const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
(async()=>{
 const root=process.cwd(),out=path.join(root,"assets/eletro/generated");
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
  const page=await browser.newPage({viewport:{width:500,height:500},deviceScaleFactor:1});
  for(let phase=1;phase<=9;phase++){
   const name="esfera-fase-"+String(phase).padStart(2,"0")+".svg";
   const svg=fs.readFileSync(path.join(root,"assets/eletro",name),"utf8");
   await page.setContent("<!doctype html><html><head><style>html,body{margin:0;width:500px;height:500px;background:transparent;overflow:hidden}svg{display:block;width:500px;height:500px}</style></head><body>"+svg+"</body></html>");
   const valid=await page.evaluate(()=>{const s=document.querySelector("svg");return !!s&&typeof s.setCurrentTime==="function"});
   if(!valid)throw new Error("SVG SMIL indisponível na fase "+phase);
   const frames=[];
   for(let frame=0;frame<60;frame++){
    await page.evaluate(t=>{const s=document.querySelector("svg");s.pauseAnimations();s.setCurrentTime(t)},frame/24);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const file=path.join(out,"fase-"+String(phase).padStart(2,"0")+"-quadro-"+String(frame).padStart(2,"0")+".png");
    await page.locator("svg").screenshot({path:file,omitBackground:true});
    frames.push(file);
   }
   const target=path.join(out,"orbe-eletrico-fase-"+String(phase).padStart(2,"0")+"-animado.png");
   execFileSync("magick",["montage",...frames,"-tile","10x6","-geometry","256x256+0+0","-background","none",target]);
   for(const file of frames)fs.unlinkSync(file);
   const size=fs.statSync(target).size;
   if(size<100000)throw new Error("Spritesheet incompleta na fase "+phase+": "+size+" bytes");
   console.log("Fase "+phase+": 60 quadros SMIL renderizados ("+size+" bytes).");
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
