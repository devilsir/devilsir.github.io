import assert from 'node:assert/strict'
import {equilibrio,avancar} from '../js/modelo.mjs'
for(const [v,d,c,conc] of [[20,1,0,.05],[10,1,0,.10],[5,.5,.5,.1],[0,0,1,null]]){
  const e=equilibrio(v)
  assert.deepEqual([e.dissolvido,e.cristalizado,e.concentracao],[d,c,conc])
}
assert(equilibrio(10).saturado)
assert(!equilibrio(10.1).saturado)
assert(equilibrio(9.9).cristalizado>0)
let v=20
for(const sentido of [-1,1]){
  for(let i=0;i<=200;i++){
    const teste=equilibrio(v),controle=equilibrio(v,0)
    assert.equal(controle.cristalizado,0)
    assert.equal(controle.dissolvido,0)
    assert.equal(teste.cristalizado+teste.dissolvido,1)
    assert(teste.concentracao===null||teste.concentracao<=.1+1e-12)
    v=avancar(v,sentido)
  }
  assert.equal(v,sentido===-1?0:20)
}
assert.equal(equilibrio(v).cristalizado,0)
assert.deepEqual(equilibrio(avancar(20,-1,150)),equilibrio(avancar(10,-1,50)))
console.log('OK · 402 estados no ciclo completo, saturação, redissolução e controle')
