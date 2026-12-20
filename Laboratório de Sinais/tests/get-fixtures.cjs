// Optional developer tool. Never loaded by the app. Only downloads public test media.
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path')
const base='https://upload.wikimedia.org/wikipedia/commons/'
const files=[
 ['typing.webm','a/a3/Speed_typing_with_dvorak.webm','BBC9FE9DB38E455523893F29D0DF74272C1AE70ECCAFCD60996FEA3D906313F0'],
 ['ibm.ogg','1/16/IBM_M2_sound.ogg','E620684E9B03B62319FB48DA6149392CFD4042615E17A891554F8A9F6AC8515E'],
 ['motor.ogg','7/71/M70.ogg','F65EF3EDCA7905674EB1B50FF9FD8D3AF658673E92DD0472FED27A1CFE1FAB72'],
 ['vertical.webm','e/ed/Stirling_engine.webm','9AF388F4E3595D47BC469AC1F7E1F5F1816A072C72781CE5BFCE7AA82E02B6A7'],
 ['br.webm','6/66/Depoimentos_WikiConecta_-_Felipe_Lima.webm','F3C90857C8D09908D03A30BCD40F431BFAF2A2250B87A83498EC7FED1E499747'],
 ['talk.webm','transcoded/0/0e/James_Alexander_-_2025_Board_Candidate.webm/James_Alexander_-_2025_Board_Candidate.webm.360p.vp9.webm','15B43802B68E853C771382A83C24D60FD50E33CA315791B927096BEB0F76ECB1'],
 ['writer.webm','transcoded/9/9e/Typewriter_Wiki.webm/Typewriter_Wiki.webm.480p.vp9.webm','F07A5249EEE2885412A371078C1289B9311219D60BF690FCC5553555FFED17E9']
]
async function run(){
 if(!process.env.REAL)throw Error('Defina REAL para uma pasta temporária de testes.')
 fs.mkdirSync(process.env.REAL,{recursive:true})
 for(const [name,location,hash] of files){
 const target=path.join(process.env.REAL,name)
 let buf
 if(fs.existsSync(target))buf=fs.readFileSync(target)
 else {
 const res=await fetch(base+location,{redirect:'error',signal:AbortSignal.timeout(90000)})
 if(!res.ok)throw Error(name+' HTTP '+res.status)
 buf=Buffer.from(await res.arrayBuffer())
 }
 if(createHash('sha256').update(buf).digest('hex').toUpperCase()!==hash)throw Error(name+' difere da amostra testada. Confira a origem antes de prosseguir.')
 if(!fs.existsSync(target))fs.writeFileSync(target,buf,{flag:'wx'})
 console.log(name,buf.length)
 }
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
