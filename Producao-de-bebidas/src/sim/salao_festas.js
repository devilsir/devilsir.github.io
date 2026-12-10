import {BEBIDAS} from './catalogo_jogo.js';
import {PRODUTOS_FERMENTADOS} from './fermentados.js';
import {registrarDespesa,registrarProducao} from './relatorios_vinicola.js';
import {valorDiarioNaJornada} from './tempo_vinicola.js';
import {retirarQualidade} from './agro_vinicola.js';
import {sujarSetor} from './higiene_setores.js';
import {custoOperacionalSetor,percentualOperacional} from './verba_setores.js';

export const FESTAS_SALAO={
  aniversario:{nome:'Aniversário à beira da piscina',descricao:'Grupo familiar, música e lanche. Sirva bebida sem álcool.',custo:140,aluguel:228,garrafas:6,porcoes:8,duracao:26,semAlcool:true},
  confraternizacao:{nome:'Confraternização com churrasqueira',descricao:'O grupo pede comida da oficina e bebida para acompanhar.',custo:210,aluguel:318,garrafas:8,porcoes:12,duracao:33},
  encontro:{nome:'Recepção de produtores',descricao:'Uma recepção mais calma para apresentar bebidas e comidas da casa.',custo:180,aluguel:274,garrafas:7,porcoes:10,duracao:29},
};
const semAlcool=new Set(['refrigerante','cafe']);
const licor=id=>id.startsWith('licor_');
const moeda=n=>Math.round(n*100)/100;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function marca(s,msg){
 if(!Array.isArray(s.diario))return;
 s.diario.unshift(`Dia ${s.dia} · ${msg}`);s.diario.splice(24);
}
function validar(x,dia){
 if(!x||!Object.hasOwn(FESTAS_SALAO,x.id)||!Object.hasOwn(BEBIDAS,x.bebida)||!Object.hasOwn(PRODUTOS_FERMENTADOS,x.comida)||PRODUTOS_FERMENTADOS[x.comida].revenda)return null;
 const d=FESTAS_SALAO[x.id];if(d.semAlcool&&(!semAlcool.has(x.bebida)||licor(x.comida)))return null;
 return {id:x.id,bebida:x.bebida,comida:x.comida,dia:Math.max(1,Math.min(dia,Number.isInteger(x.dia)?x.dia:dia)),
   restante:clamp(Number.isFinite(x.restante)?x.restante:0,0,d.duracao),
   duracao:d.duracao,pagamento:clamp(Number(x.pagamento)||0,0,1300),
   pontos:clamp(Number(x.pontos)||0,-4,7),anfitriao:typeof x.anfitriao==='string'?x.anfitriao.slice(0,54):null};
}
export function normalizarSalaoFestas(s,salvo=s.salaoFestas){
 s.salaoFestas={ultimoDia:Math.max(0,Math.min(s.dia,Number.isInteger(salvo?.ultimoDia)?salvo.ultimoDia:0)),
   ativo:validar(salvo?.ativo,s.dia),ultima:validar(salvo?.ultima,s.dia)};
 if(s.salaoFestas.ativo)s.salaoFestas.ultimoDia=Math.max(s.salaoFestas.ultimoDia,s.salaoFestas.ativo.dia);
 return s.salaoFestas;
}
export function opcoesSalaoFestas(s,id) {
 const d=FESTAS_SALAO[id];if(!d)return {bebidas:[],comidas:[]};
 return {
   bebidas:Object.entries(BEBIDAS).filter(([b])=>!d.semAlcool||semAlcool.has(b)).map(([id,x])=>({
     id,nome:x.nome,estoque:(s.garrafas??[]).filter(g=>g.bebida===id).reduce((q,g)=>q+g.qtd,0)})),
   comidas:Object.entries(PRODUTOS_FERMENTADOS).filter(([p,item])=>!item.revenda&&(!d.semAlcool||!licor(p))).map(([id,x])=>({
     id,nome:x.nome,estoque:s.fermentados?.estoque?.[id]??0})),
 };
}
export function anfitriaoSalao(s) {
 const pessoa=s.funcionarios?.salao?.[0];
 return pessoa?{pessoa,diaria:pessoa.pago===s.dia?0:valorDiarioNaJornada(s,46)}:null;
}
export function reservarSalaoFestas(s,id,bebida,comida) {
 const d=Object.hasOwn(FESTAS_SALAO,id)?FESTAS_SALAO[id]:null, p=s.salaoFestas??normalizarSalaoFestas(s);
 const host=anfitriaoSalao(s);
 const extra=host?.diaria??0, custo=d?custoOperacionalSetor(s,'salao',d.custo):0;
 if(!d||p.ativo||p.ultimoDia===s.dia||s.concursos?.ativo||s.fiscal?.suspenso||s.caixa<custo+extra)return false;
 const o=opcoesSalaoFestas(s,id);
 if(!o.bebidas.some(x=>x.id===bebida&&x.estoque>=d.garrafas)||!o.comidas.some(x=>x.id===comida&&x.estoque>=d.porcoes))return false;
 let faltam=d.garrafas, soma=0;
 for(const g of s.garrafas){
   if(g.bebida!==bebida||faltam<=0)continue;
   const tiradas=Math.min(faltam,g.qtd);
   g.qtd-=tiradas; faltam-=tiradas;soma+=tiradas*(Number(g.qualidade)||72);
 }
 s.garrafas=s.garrafas.filter(g=>g.qtd>0);
 const f=s.fermentados, tq=f.estoque[comida];
 const qualidadeComida=retirarQualidade(f.qualidadeEstoque,comida,tq,d.porcoes);
 f.estoque[comida]-=d.porcoes;
 const nota=.7*soma/d.garrafas+.3*(76+qualidadeComida);
 const pontos=(nota<65?-2:nota>84?4:2)+(host?1:0)+Math.round((percentualOperacional(s,'salao')-100)/50);
 const bebidasServico=BEBIDAS[bebida].preco*d.garrafas*.58;
 const comidasServico=PRODUTOS_FERMENTADOS[comida].preco*d.porcoes*.59;
 const pagamento=moeda(d.aluguel+(bebidasServico+comidasServico)*(nota<65?.83:nota>84?1.08:1));
 p.ultimoDia=s.dia;
 p.ativo={id,bebida,comida,dia:s.dia,restante:d.duracao,duracao:d.duracao,pagamento,pontos,
   anfitriao:host?.pessoa?.nome??null};
 s.caixa=moeda(s.caixa-custo-extra);s.despesa=moeda(s.despesa+custo+extra);
 if(host){host.pessoa.pago=s.dia; if(extra)registrarDespesa(s,'Equipe','Diária · anfitrião do salão',extra);}
 registrarDespesa(s,'Salão de festas','Montagem e limpeza · '+d.nome,custo);
 registrarProducao(s,'garrafas','Bebidas para o salão',d.garrafas);
 registrarProducao(s,'porções','Comida para o salão',d.porcoes);
 marca(s,'Salão reservado: '+d.nome+'. O menu saiu do estoque.');
 return true;
}
export function atualizarSalaoFestas(s,segundos=0){
 const p=s.salaoFestas,a=p?.ativo;
 if(!a||!Number.isFinite(segundos)||segundos<=0)return false;
 a.restante=Math.max(0,a.restante-Math.min(segundos,2));
 if(a.restante>0)return false;
 p.ativo=null;p.ultima=a;
 sujarSetor(s,'festas',.095);
 s.caixa=moeda(s.caixa+a.pagamento);s.receita=moeda(s.receita+a.pagamento);
 if(s.movimentoDia)s.movimentoDia.entradas=moeda(s.movimentoDia.entradas+a.pagamento);
 s.reputacao=clamp(s.reputacao+a.pontos,0,100);
 marca(s,FESTAS_SALAO[a.id].nome+' concluída. Pagamento recebido.');
 return true;
}
