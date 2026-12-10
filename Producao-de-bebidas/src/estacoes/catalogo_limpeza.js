import {grupo,aoAtualizar} from '../render/kit.js';
import {RESIDUOS_HIGIENE_VARIADOS} from './higiene_residuos_visuais.js';
import {criarUtensilioHigiene,montarCarrinhoHigiene,montarLixeiraHigiene,criarResiduoVisual} from './higiene_utensilios.js';
import {montarBaiaLavagem,montarLavadoraHigiene} from './higiene_animacoes.js';

const meta=(id,nome,descricao,criar,extras={})=>({
  id:'jogo-limpeza-'+id,nome,descricao,categoria:'limpeza',tags:['limpeza','higiene','resíduos',id],
  criar,distanciaCamera:1.6,...extras,
});
const acao=(label)=>({padrao:{acao:false},controles:[{id:'acao',tipo:'toggle',label}]});
const retirar=(index)=>{
  const raiz=grupo('Base temporária');const {visual}=montarCarrinhoHigiene(raiz);
  const o=visual.children.filter(x=>x.isGroup&&(
    x.name.startsWith('Balde oco')||x.name.startsWith('Frasco de')))[index];
  o.position.set(0,0,0);o.removeFromParent();return o;
};
export const MODELOS_LIMPEZA=[
  ...[['esfregao','Esfregão',3.15],['vassoura','Vassoura de cerdas',3.15],['escova','Escova de bancada',.76],['pano','Pano de limpeza',.72]]
    .map(([id,nome,distanciaCamera])=>meta(id,nome,'Utensílio que a equipe usa na rotina de limpeza.',()=>criarUtensilioHigiene(id),{distanciaCamera})),
  ...[['balde','Balde da equipe'],['sabao','Frasco de sabão'],['detergente','Frasco de detergente'],['limpador','Frasco de limpador']]
    .map(([id,nome],i)=>meta(id,nome,'Modelo original do carrinho de limpeza do jogo.',()=>retirar(i),{distanciaCamera:.82})),
  meta('carrinho','Carrinho equipado de limpeza','Carrinho da equipe, com balde, utensílios e frascos.',st=>{
    const g=grupo('Carrinho');const o=montarCarrinhoHigiene(g);
    aoAtualizar(g,a=>o.atualizar({t:a.t,velocidade:st.acao?.45:0}));return g;
  },{...acao('Girar os rodízios'),distanciaCamera:2.68}),
  ...[['cesto','Cesto compacto'],['seletiva','Coletor seletivo'],['pedal','Lixeira de pedal']]
    .map(([id,nome])=>meta('lixeira-'+id,nome,'Modelo que os visitantes usam no jogo.',st=>{
      const g=grupo(nome),o=montarLixeiraHigiene(g,'loja',{},id);
      aoAtualizar(g,a=>o.atualizar(!!st.acao,a.dt??.016));return g;
    },{...acao(id==='cesto'?'Abrir tampa do cesto':'Abrir lixeira'),distanciaCamera:2.48})),
  ...[['garrafa_vinho','Garrafa de vinho vazia','loja'],['garrafa','Garrafa de bebida vazia','loja'],['caixa_remedio','Caixa externa de remédio vazia','farmacia'],['prato_restos','Prato com restos','praca'],['embalagem','Embalagem dobrada','loja'],['casca','Casca de fruta','praca'],...RESIDUOS_HIGIENE_VARIADOS]
    .map(([id,nome,setor])=>meta('residuo-'+id,nome,'Resíduo que fica visível até ser coletado.',()=>criarResiduoVisual(id,setor),{distanciaCamera:.70})),
  meta('baia','Baia protegida de lavagem','Cuba e mangueira da cantina, separadas da bancada de produção.',()=>{
    const g=grupo('Baia');montarBaiaLavagem(g);return g;
  },{distanciaCamera:3.2}),
  meta('lavadora','Lavadora de câmara fechada','Mostra água e vapor contidos atrás da vigia.',st=>{
    const g=grupo('Lavadora'),o=montarLavadoraHigiene(g);
    aoAtualizar(g,a=>o.atualizar({t:a.t,dt:a.dt,ativo:!!st.acao,fase:st.acao?'lavagem':'espera',efeitos:a.efeitos!=='baixo'}));return g;
  },{...acao('Demonstrar ciclo fechado'),distanciaCamera:2.15}),
];
