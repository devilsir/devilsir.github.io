/* Poderes comprados com moedas. O estoque acompanha o perfil entre as fases. */
const Arsenal=(()=>{
 const catalog={
  flare:{name:'Erupção solar',icon:'flare',price:35,desc:'Dano solar em todos os inimigos.',tier:1},
  freeze:{name:'Congelamento',icon:'freeze',price:40,desc:'Segura o avanço inimigo por 6 segundos.',tier:1},
  shift:{name:'Manobra de órbita',icon:'shift',price:30,desc:'Muda uma construção de lugar.',tier:1},
  slingshot:{name:'Estilingue',icon:'slingshot',price:45,desc:'Lança um inimigo para longe do Sol.',tier:2},
  eclipse:{name:'Eclipse',icon:'eclipse',price:55,desc:'Segura todos os inimigos por 4 segundos.',tier:2},
  meteor:{name:'Chuva de meteoros',icon:'meteor',price:70,desc:'Três impactos em cada inimigo.',tier:2},
  repair:{name:'Restauro',icon:'repair',price:60,desc:'Recupera 40% da vida das construções.',tier:1},
  surge:{name:'Reserva estelar',icon:'surge',price:55,desc:'+185 de energia na hora.',tier:1},
  storm:{name:'Tempestade elétrica',icon:'storm',price:85,desc:'Raios em todos; fortes contra escudos.',tier:2},
  guard:{name:'Escudo do núcleo',icon:'guard',price:95,desc:'Recupera até 2 pontos do Sol.',tier:3},
  supernova:{name:'Supernova',icon:'supernova',price:140,desc:'Explosão que atravessa qualquer armadura.',tier:3}
 }
 const whole=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)))
 let checked=null
 // Valida o que veio do save uma vez por objeto, e não a cada leitura.
 function data(){
  const p=Progress.data,a=p.arsenal&&typeof p.arsenal==='object'?p.arsenal:p.arsenal={coins:0,inventory:{},ledger:[],claims:[]}
  if(a===checked)return a
  a.coins=whole(a.coins,999999);if(!a.inventory||typeof a.inventory!=='object')a.inventory={}
  for(const id of Object.keys(a.inventory))if(catalog[id])a.inventory[id]=whole(a.inventory[id],99);else delete a.inventory[id]
  if(!Array.isArray(a.ledger))a.ledger=[];if(!Array.isArray(a.claims))a.claims=[]
  return checked=a
 }
 const stock=id=>data().inventory[id]||0
 function log(kind,detail,delta=0){const a=data();a.ledger.push({date:new Date().toISOString(),kind,chapter:waveIndex+1,delta,coins:a.coins,...detail});if(a.ledger.length>500)a.ledger.splice(0,a.ledger.length-500)}
 function spend(id){if(!stock(id))return false;data().inventory[id]--;log('Usou poder',{item:id,quantity:-1});Progress.persist();return true}
 function claim(key){const a=data();if(a.claims.includes(key))return false;a.claims.push(key);if(a.claims.length>2000)a.claims.splice(0,a.claims.length-2000);return true}
 function add(id,source){data().inventory[id]=Math.min(99,stock(id)+1);log(source,{item:id,quantity:1})}
 function purchase(id){
  const item=catalog[id],a=data();if(!item||a.coins<item.price||stock(id)>=99)return false
  a.coins-=item.price;a.inventory[id]=stock(id)+1;log('Compra',{item:id,quantity:1},-item.price);Progress.persist();AudioSystem.play('perk');return true
 }
 function randomDrop(stage,boss){
  const tier=boss?(stage>=3?3:2):stage>=4?3:stage>=1?2:1,ids=Object.keys(catalog).filter(id=>catalog[id].tier<=tier),weight=id=>({supernova:1,guard:2,storm:2})[id]||4
  let n=Math.random()*ids.reduce((s,id)=>s+weight(id),0);return ids.find(id=>(n-=weight(id))<=0)||ids[0]
 }
 const note=(stats,source,id,stage)=>(stats.drops||=[]).push({source,item:id,name:catalog[id].name,chapter:stage+1})
 function bossDrop(enemy,runKey,stage,stats){
  if(!claim(`boss:${runKey}:${enemy.id}`))return null
  const id=randomDrop(stage,true);add(id,'Drop de boss');note(stats,enemy.name,id,stage);Progress.persist();showToast(`${enemy.name} derrotado · você ganhou ${catalog[id].name}`);return id
 }
 function phaseRewards(stage,mode,perfect,healthRatio,first,runKey,stats){
  if(!claim(`phase:${runKey}`))return {coins:0,item:null}
  const coins=Math.max(18,Math.round((55+stage*14+Math.max(0,healthRatio)*22+Number(stats.correct||0)*7+(perfect?18:0))*(mode==='campaign'&&!first?.45:1))),a=data(),id=randomDrop(stage,false)
  a.coins=Math.min(999999,a.coins+coins);log('Vitória na fase',{stage:stage+1,mode,first:!!first},coins);stats.coinsEarned=coins;add(id,'Recompensa de fase');note(stats,'Fase concluída',id,stage);Progress.persist();return {coins,item:id}
 }
 return {catalog,data,stock,spend,purchase,bossDrop,phaseRewards}
})()
