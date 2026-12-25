import assert from 'node:assert/strict'
import {equilibrio,limiteDe,proximaParada,ajustarAgua,reiniciar} from '../js/modelo.mjs'
import {sais,cores,zonas} from '../js/conteudo.mjs'
import {recuperar,novo} from '../js/progresso.mjs'

globalThis.matchMedia=()=>({matches:false})

// O limite de cada sal é o menor volume, em décimos, que dissolve 1 g.
assert.deepEqual(sais.map(s=>limiteDe(s.s)),[10,2.8,3.2,384.7])
for(const sal of sais){
  const limite=limiteDe(sal.s)
  for(let i=0;i<=200;i++){
    const b=equilibrio(i/10,1,sal.s)
    assert(Math.abs(b.dissolvido+b.cristalizado-1)<1e-12)
    assert(b.dissolvido>=0&&b.cristalizado>=0)
    assert.equal(b.cristalizado===0,i/10>=limite)
  }
  assert(sal.reacao[0].endsWith('(s)')&&sal.reacao[1].includes('(aq)'))
}
// Quanto mais solúvel, menos água resta no início da cristalização.
const ordem=[...sais].sort((a,b)=>b.s-a.s).map(s=>limiteDe(s.s))
assert.deepEqual(ordem,[...ordem].sort((a,b)=>a-b))

// O percurso guiado para no limite próprio de cada sal.
assert.equal(proximaParada({volume:20,sentido:-1},2.8),2.8)
assert.equal(proximaParada({volume:2.8,sentido:-1},2.8),0)
assert.equal(proximaParada({volume:0,sentido:1},3.2),3.2)
assert.equal(proximaParada({volume:3.2,sentido:1},3.2),20)
assert.equal(proximaParada({volume:20,sentido:-1},384.7),0)
assert.equal(proximaParada({volume:0,sentido:1},384.7),20)

// Ensaiar um sal real não altera o que o caderno registra do sal-modelo.
const p=novo()
ajustarAgua(p,8)
reiniciar(p);p.sal=1
ajustarAgua(p,0,2.8);ajustarAgua(p,2,2.8)
assert.equal(p.menor,8)
assert.equal(p.voltou,false)
assert.equal(p.cicloMolhou,true)

// A contagem dos íons segue o modelo: 4 moléculas por mL e 2 por íon na saturação.
assert.equal(10*4,2*2*Math.round(equilibrio(10).dissolvido*10))
assert.equal(5*4,2*2*Math.round(equilibrio(5).dissolvido*10))

// Cadernos anteriores continuam abrindo.
assert.equal(recuperar({face:true}).vista,'face')
assert.equal(recuperar({}).vista,'corte')
const salvo=recuperar({sal:2,sais:[2,9,'x',1],volume:0,menor:6,vista:'ions'})
assert.deepEqual([salvo.sal,salvo.sais,salvo.menor,salvo.vista],[2,[1,2],6,'ions'])
assert.deepEqual(recuperar({sal:7,sais:'todos',vista:'raio x'}).sais,[])
assert.equal(recuperar({sal:7}).sal,0)

for(const [x,y,k,,formula,cor,texto] of cores){
  assert(x>0&&x<1&&y>0&&y<1&&k>1)
  assert(formula&&/^#[0-9a-f]{6}$/.test(cor)&&texto.length<190)
}
assert(zonas.every(z=>z.girar))
console.log('OK · sais reais, caderno preservado, contagem dos íons e pigmentos')
