const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
require("./launch.cjs")(async (p,b)=>{
  p.setDefaultTimeout(120000);
  const requests=[],errors=[];
  p.on("request",r=>{if(r.url().startsWith("http")) requests.push([r.method(),r.url()])});
  p.on("pageerror",e=>errors.push(e.message));
  const ready=()=>p.waitForFunction(()=>document.querySelector("#loading").hidden && !document.querySelector("#analyze").disabled);
  const run=async()=>{await p.click("#analyze");await ready()};
  const model=()=>requests.filter(([,url])=>url.includes("/vad/")).length;
  for(const width of [1440,390]){
    await p.setViewportSize({width,height:960});
    await p.goto("http://127.0.0.1:4186/");
    await ready();
    await p.locator("nav button").nth(4).click();
    await ready();
    await p.selectOption("#mod","audio");
    await ready();
    const count=model();
    const buffer=Buffer.alloc(44+96000);
    buffer.write("RIFF");buffer.writeUInt32LE(buffer.length-8,4);buffer.write("WAVEfmt ",8);
    buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
    buffer.writeUInt32LE(16000,24);buffer.writeUInt32LE(32000,28);buffer.writeUInt16LE(2,32);
    buffer.writeUInt16LE(16,34);buffer.write("data",36);buffer.writeUInt32LE(96000,40);
    await p.setInputFiles("#file",{name:"z.wav",mimeType:"audio/wav",buffer});
    await ready();
    await p.selectOption("#mod","audio");await ready();
    await run();
    assert.match(await p.innerText("#audioCheck"),/Sinal insuficiente/);
    assert.equal(await p.inputValue("#hypaudio"),"");
    assert.equal(model(),count);
    await p.locator("#results").screenshot({path:"capturas/silencio-"+width+".png"});
    if(process.env.VAL){
      await p.setInputFiles("#file",path.join(process.env.VAL,"en2.webm"));
      await ready();
      await p.selectOption("#mod","visual");await ready();
      await run();assert.equal(model(),count);
      assert.equal(await p.locator("#audioCheck").count(),0);
      await p.selectOption("#mod","both");await ready();
      await p.fill("#start","0");await p.fill("#end","5.32");await p.dispatchEvent("#end","change");
      await p.fill("#hypaudio","anotação humana");
      await run();
      const msg=await p.innerText("#audioCheck");
      console.log(width,msg);
      assert.match(msg,/Possível atividade vocal/);
      assert.equal(await p.inputValue("#hypaudio"),"anotação humana");
      assert.equal(await p.inputValue("#hypvisual"),"");
      await p.locator("#audioCheck button").first().click();
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await p.locator("#results").screenshot({path:"capturas/atividade-"+width+".png"});
      await p.click("#clear");
    }
    console.log(width,b.version(),"OK");
  }
  assert.deepEqual(errors,[]);
  assert(requests.every(([m,url])=>m==="GET"&&url.startsWith("http://127.0.0.1:4186/")));
}).catch(e=>{console.error(e);process.exitCode=1})
