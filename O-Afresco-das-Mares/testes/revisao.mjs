import assert from 'node:assert/strict'
import {ajustarAgua,reiniciar,proximaParada} from '../js/modelo.mjs'
import {recuperar,novo} from '../js/progresso.mjs'
import {etapas,contagem} from '../js/guia.mjs'

globalThis.matchMedia=()=>({matches:false})
const p=novo()
ajustarAgua(p,5)
reiniciar(p)
ajustarAgua(p,19)
assert.equal(p.voltou,false)
assert.equal(p.menor,5)
ajustarAgua(p,10)
ajustarAgua(p,11)
assert.equal(p.voltou,false)
ajustarAgua(p,0)
ajustarAgua(p,5)
assert(p.voltou && p.cicloMolhou)
reiniciar(p)
assert(p.voltou && !p.cicloMolhou)
const antigo={ato:'lab',vistos:[3,3,3],previsao:'0',volume:9,menor:5,hipotese:'Veio',notas:['Teste','Anotação']}
const atual=recuperar(antigo)
for(const k in antigo)assert.deepEqual(atual[k],antigo[k])
assert.equal(atual.cicloMolhou,false)
const corrompido=recuperar({ato:'erro',vistos:[null,2,5],volume:-42,notas:['Mantida',23],zona:4,ritmo:'rápido',evidencias:['n',3,15]})
assert.equal(corrompido.ato,'sala')
assert.equal(corrompido.volume,0)
assert.deepEqual(corrompido.vistos,[0,2,0])
assert.deepEqual(corrompido.evidencias,[3])
assert.deepEqual(corrompido.notas,['Mantida',''])
assert.equal(corrompido.zona,0)
assert.equal(atual.dividida,false)
assert.equal(recuperar({...antigo,dividida:true}).dividida,true)
const roteiro=novo()
assert.deepEqual(etapas(roteiro).map(e=>e.aberta),[true,false,false])
Object.assign(roteiro,{vistos:[3,3,3],hipotese:'Pistas',confianca:'Média',previsao:'0'})
assert.equal(contagem(roteiro),6)
assert.deepEqual(etapas(roteiro).map(e=>e.aberta),[true,true,false])
for(const alvo of [10,5,0,10,20]){
  assert.equal(proximaParada(roteiro),alvo)
  ajustarAgua(roteiro,alvo)
  assert.equal(etapas(roteiro)[2].aberta,roteiro.menor<10)
}
assert.equal(roteiro.voltou,true)
for(const [volume,sentido,alvo] of [[0,-1,10],[10.1,-1,10],[4.9,-1,0],[5,1,10],[19.9,1,20],[20,1,10]]){
  assert.equal(proximaParada({volume,sentido}),alvo)
}
assert.equal(corrompido.ritmo,1)
console.log('OK · retomada anterior, dados inválidos, reinício e reumidificação')
