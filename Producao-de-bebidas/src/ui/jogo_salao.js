import {custoOperacionalSetor} from '../sim/verba_setores.js';
import {h,limpar,toast} from './dom.js';
import {anfitriaoSalao,FESTAS_SALAO,opcoesSalaoFestas,reservarSalaoFestas} from '../sim/salao_festas.js';
import {BEBIDAS} from '../sim/catalogo_jogo.js';
import {PRODUTOS_FERMENTADOS} from '../sim/fermentados.js';
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const bot=(nome,onclick,key,disabled=false)=>h('button',{type:'button',class:'bt',onclick,'data-jogo-foco':key,disabled},nome);
export function painelSalao(jogo,s){
 const noLocal=jogo.app.local==='mercado'&&jogo.app.estacao?.mercado?.setor()==='salao';
 const estado=s.salaoFestas, ativa=estado?.ativo, feita=estado?.ultima;
 const audio=jogo.app.estacao?.mercado?.audioSalao;
 const p=h('section',{class:'jogo-card lote-card'},h('h3',{},'Salão de festas'),h('p',{class:'jogo-texto'},'Alugue o salão com piscina e churrasqueira. O serviço usa garrafas da loja e porções da oficina. Você recebe o pagamento ao fim da festa.'),
    !noLocal&&bot('Visitar o salão 3D',()=>jogo.visitar('salao'),'ir-salao'));
 if(audio){
   let emCurso=false;
   const musica=bot('',async()=>{
     if(emCurso)return;
     emCurso=true;
     try {
       if(audio.ativo())audio.desligar();
       else if(!await audio.ligar())toast('O navegador não liberou o som. Você ainda pode ver os efeitos do palco.');
     } finally {emCurso=false;rotulo();}
   },'musica-salao');
   function rotulo(){const ligada=audio.ativo();musica.textContent=ligada?'Desligar música do salão':'Ativar música do salão';musica.setAttribute('aria-pressed',String(ligada));}
   rotulo();p.append(musica,h('p',{class:'jogo-texto'},'A música toca durante a festa, quando você está perto do palco.'));
 }
 if(ativa){
   p.append(h('div',{class:'agro-nota'},h('strong',{},FESTAS_SALAO[ativa.id].nome+' em andamento'),
     ativa.anfitriao&&h('span',{},'Anfitrião: '+ativa.anfitriao),
     h('span',{},BEBIDAS[ativa.bebida].nome+' · '+PRODUTOS_FERMENTADOS[ativa.comida].nome),
     h('progress',{value:ativa.duracao-ativa.restante,max:ativa.duracao,'aria-label':'Duração da festa'}),
     h('span',{},'Feche este painel para acompanhar. O relógio da fazenda fica pausado durante a festa.')));
   return p;
 }
 if(feita)p.append(h('div',{class:'agro-nota'},h('strong',{},'Última festa · '+FESTAS_SALAO[feita.id].nome),
   h('span',{},'Recebido: '+brl.format(feita.pagamento)+' · Reputação '+(feita.pontos>=0?'+':'')+feita.pontos)));
 if(estado?.ultimoDia===s.dia){p.append(h('p',{class:'jogo-texto'},'O salão já recebeu uma reserva hoje. Volte no próximo expediente.'));return p;}
 if(s.fiscal?.suspenso){p.append(h('p',{class:'jogo-texto'},'Reabra as operações antes de atender um evento.'));return p;}
 const evento=h('select',{id:'salao-evento',name:'salao-evento'},
    ...Object.entries(FESTAS_SALAO).map(([id,d])=>h('option',{value:id},d.nome)));
 const menu=h('div',{class:'lote-card'});
 function mostrar(){
   const d=FESTAS_SALAO[evento.value],o=opcoesSalaoFestas(s,evento.value),host=anfitriaoSalao(s);
   const custo=custoOperacionalSetor(s,'salao',d.custo)+(host?.diaria??0);
   const escolher=(id,nome,lista,min)=>{
     const sel=h('select',{id,name:id},h('option',{value:''},'Selecione'),
       ...lista.map(x=>h('option',{value:x.id,disabled:x.estoque<min},x.nome+' · '+x.estoque+' disponíveis')));
     return [h('label',{for:id},nome,sel),sel];
   };
   const [bl,b]=escolher('salao-bebida',d.garrafas+' garrafas',o.bebidas,d.garrafas);
   const [cl,c]=escolher('salao-comida',d.porcoes+' porções',o.comidas,d.porcoes);
   const acao=bot('Confirmar reserva · '+brl.format(custo),()=>{
      let ok=false;
      jogo.acao(()=>{ok=reservarSalaoFestas(s,evento.value,b.value,c.value);return ok;},'Confira saldo, estoque e se há outro evento em andamento.');
      if(ok){toast('Festa iniciada. O expediente fica pausado até terminar.');jogo.ui.fecharModal(true);jogo.renderVisita();}
   },'confirmar-salao',true);
   const atualizar=()=>acao.disabled=!noLocal||!b.value||!c.value||s.caixa<custo||!!s.concursos?.ativo;
   b.addEventListener('change',atualizar);c.addEventListener('change',atualizar);
   limpar(menu).append(h('p',{class:'jogo-texto'},d.descricao+' O cachê inicial pelo salão é de '+brl.format(d.aluguel)+', além do serviço do menu. '+(host?.diaria?'O custo inclui a diária do anfitrião.':'')),h('div',{class:'jogo-form'},bl,cl),acao);
 }
 evento.addEventListener('change',mostrar);mostrar();
 p.append(h('div',{class:'jogo-form'},h('label',{for:'salao-evento'},'Ocasião',evento)),menu);
 return p;
}
