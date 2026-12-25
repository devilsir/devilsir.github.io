import {OPCOES_MOVIMENTO,definirMovimento,escolhaMovimento} from '../render/movimento.js';
import {h,limpar} from './dom.js';
import {QUALIDADE} from '../render/motor.js';

const n=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const graf=h3=>h('h3',{},h3);
const p=texto=>h('p',{class:'jogo-texto'},texto);
const item=(titulo,valor)=>h('div',{class:'jogo-dado'},h('span',{},titulo),h('strong',{},valor));
const PERFIS={baixa:'Reduz a carga em PCs que travam. No automático, limita a cena a 30 FPS e tira sombras.',media:'Mantém as sombras principais com mapa mais leve. É o melhor ponto de partida.',alta:'Prioriza nitidez e sombras detalhadas. Custa mais em cenas cheias.'};
const CAMPOS=[
 ['fps','Limite de quadros','Reduz quantas vezes a cena 3D é desenhada. O ritmo do dia e os tempos de produção não mudam.',[
   ['automatico','Pelo perfil'],['30','30 FPS'],['45','45 FPS'],['60','60 FPS'],['tela','Sem limite extra (tela)']]],
 ['resolucao','Resolução da cena','Diminui o número de pixels do 3D, não o tamanho nem a nitidez dos textos.',[
   ['perfil','Pelo perfil e pela tela'],['60','60%'],['75','75%'],['90','90%'],['100','100%'],['125','125%'],['150','150%'],['200','200%']]],
 ['adaptavel','Resolução adaptativa','Reduz temporariamente a resolução se o 3D não acompanha a meta; depois tenta recuperar nitidez.',[
   ['off','Desativada'],['on','Ativada']]],
 ['sombras','Sombras','Leves usam mapa menor e atualizam menos vezes. Desligar também evita o passe extra de sombra.',[
   ['perfil','Pelo perfil'],['off','Sem sombras'],['leve','Leves'],['detalhe','Detalhadas']]],
 ['vidro','Detalhe através do vidro','Reduz a resolução do que aparece por trás de vidros refrativos, sem esconder objetos.',[
   ['perfil','Pelo perfil'],['leve','Leve'],['cheio','Resolução cheia']]],
 ['efeitos','Efeitos visuais','Ajusta neve, chuva e efeitos de calor, ar e fluxo nos equipamentos da farmácia. Portas, visores e movimentos principais continuam funcionando.',[
   ['perfil','Pelo perfil'],['baixo','Reduzidos'],['normal','Completos'],['alto','Mais alcance']]],
 ['reflexos','Reflexos do ambiente','Pode dispensar a textura usada pelos reflexos metálicos e vítreos no tema realista.',[
   ['perfil','Pelo tema'],['off','Desativados']]],
];
export function painelGraficos(motor){
  const resumo=h('div',{class:'jogo-dados'});
  const dicas=p(PERFIS[motor.qualidade]);
  const zona=h('div',{'aria-live':'polite',class:'jogo-pilha'});
  function refletir(){
    const d=motor.visualEfetivo(),amostra=motor.diagnostico3D();
    limpar(resumo).append(item('Limite da cena',d.fps?d.fps+' FPS':'Da tela'),
      item('Resolução interna',n.format(d.resolucao*100)+'%'),
      item('Sombras',({off:'Desligadas',leve:'Leves',detalhe:'Detalhadas'})[d.sombras]));
    limpar(zona);
    if(!amostra){zona.append(p('Volte ao jogo por alguns segundos e reabra este painel para medir. O cenário fica pausado com o menu aberto.'));return;}
    zona.append(h('div',{class:'jogo-dados'},
      item('Últimos FPS',n.format(amostra.fps)),
      item('Desenhos no último quadro',n.format(amostra.desenhos)),
      item('Triângulos',n.format(amostra.triangulos)),
      item('Resolução medida',amostra.largura+' × '+amostra.altura),
      item('Texturas na GPU',n.format(amostra.texturas)),
      item('CPU no envio do quadro',n.format(amostra.submissaoMs)+' ms')),
      p('Os números são uma amostra da cena que você estava vendo. Texturas são uma contagem, não a memória total da placa de vídeo.'));
  }
  const seletores=new Map();
  const qualidade=h('select',{id:'jogo-qualidade',name:'qualidade-grafica',onchange:e=>{
    motor.definirQualidade(e.target.value);
    dicas.textContent=PERFIS[motor.qualidade];
    refletir();
  }},...Object.entries(QUALIDADE).map(([id,q])=>h('option',{value:id,selected:id===motor.qualidade},q.nome)));
  const raioOut=h('output',{for:'jogo-raio-npc'},motor.raioDetalheNPC+' m');
  const raio=h('input',{id:'jogo-raio-npc',name:'alcance-npc',type:'range',min:0,max:45,step:1,value:motor.raioDetalheNPC,oninput:e=>{
    motor.definirRaioDetalheNPC(e.target.value);raioOut.value=motor.raioDetalheNPC+' m';
  }});
  const campos=CAMPOS.map(([k,t,desc,opcoes])=>{
    const id='jogo-graf-'+k,descricao=id+'-descricao';
    const c=h('select',{id,name:id,'aria-describedby':descricao,onchange:e=>{motor.definirDesempenho({[k]:e.target.value});refletir();}},
      ...opcoes.map(([id,nome])=>h('option',{value:id,selected:id===motor.desempenho[k]},nome)));
    seletores.set(k,c);
    return h('div',{},h('label',{for:id},t,c),h('small',{id:descricao,class:'jogo-texto'},desc));
  });
  const aplicarDecoracao=()=>{
    motor.estacao?.mercado?.atualizarCeu();
  };
  const decoracao=h('select',{id:'jogo-decoracoes-sazonais',name:'decoracoes-sazonais',
    'aria-describedby':'jogo-decoracoes-sazonais-descricao','data-jogo-foco':'decoracoes-sazonais',onchange:ev=>{
      motor.definirDesempenho({decoracoesSazonais:ev.target.value});aplicarDecoracao();
    }},
    h('option',{value:'on',selected:motor.desempenho.decoracoesSazonais!=='off'},'Ativadas'),
    h('option',{value:'off',selected:motor.desempenho.decoracoesSazonais==='off'},'Desativadas'));
  const restaurar=h('button',{type:'button',class:'bt mini','data-jogo-foco':'graf-restaurar',onclick:()=>{
    motor.definirQualidade('media');motor.definirDesempenho(null);motor.definirRaioDetalheNPC(8);
    decoracao.value=motor.desempenho.decoracoesSazonais;aplicarDecoracao();
    qualidade.value=motor.qualidade;raio.value=motor.raioDetalheNPC;raioOut.value=motor.raioDetalheNPC+' m';
    for(const [k,c] of seletores)c.value=motor.desempenho[k];
    dicas.textContent=PERFIS[motor.qualidade];refletir();
  }},'Restaurar padrão');
  const iniciarLeve=h('button',{type:'button',class:'bt mini','data-jogo-foco':'graf-leve',onclick:()=>{
    motor.definirQualidade('baixa');
    motor.definirDesempenho({fps:'30',resolucao:'75',sombras:'off',vidro:'leve',efeitos:'baixo',reflexos:'off',adaptavel:'off'});
    qualidade.value=motor.qualidade;
    for(const [k,c] of seletores)c.value=motor.desempenho[k];
    dicas.textContent='Modo leve aplicado. Se quiser, ajuste cada opção abaixo.';refletir();
  }},'Aplicar modo leve');
  refletir();
  return h('div',{class:'jogo-pilha desempenho-painel'},
    h('section',{class:'jogo-card'},graf('Desempenho e gráficos'),
      p('Ajuste a cena sem mudar as regras do jogo. As escolhas ficam salvas neste navegador.'),
      h('div',{class:'jogo-form jogo-config-grafica'},h('label',{for:'jogo-qualidade'},'Perfil gráfico',qualidade),
        h('label',{for:'jogo-raio-npc'},'Distância de detalhe dos NPCs',raio,raioOut)),dicas,resumo,
      h('div',{class:'jogo-acoes'},iniciarLeve,restaurar)),
    h('section',{class:'jogo-card'},graf('Ambientação'),
      h('div',{class:'jogo-form jogo-config-grafica'},
        h('label',{for:'jogo-movimento'},'Animações da interface e da câmera',h('select',{id:'jogo-movimento',name:'movimento',onchange:e=>definirMovimento(e.target.value)},
          ...Object.entries(OPCOES_MOVIMENTO).map(([id,o])=>h('option',{value:id,selected:id===escolhaMovimento()},o.nome)))),
        h('label',{for:'jogo-decoracoes-sazonais'},'Decorações de datas especiais',decoracao)),
      h('p',{id:'jogo-decoracoes-sazonais-descricao',class:'jogo-texto'},'Desliga enfeites, luzes festivas e a neve de Natal. Não muda o clima normal nem os eventos da partida.')),
    h('details',{class:'jogo-card'},h('summary',{},'Ajustes avançados'),h('div',{class:'jogo-form jogo-config-grafica'},...campos)),
    h('details',{class:'jogo-card'},h('summary',{},'Diagnóstico da última visita'),zona,
      h('button',{type:'button',class:'bt mini',onclick:refletir},'Atualizar leitura')));
}
