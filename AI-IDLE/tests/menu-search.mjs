import assert from 'node:assert/strict';
class El {
  constructor(tag,text='') { this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.dataset={};this.style={};this.events={};this.hidden=false;this.open=false;this.value='';this.parent=null; }
  setAttribute(k,v) { this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(v); }
  appendChild(c) { c.parent=this;this.children.push(c);return c; }
  append(...nodes) { nodes.forEach(n=>this.appendChild(n)); }
  replaceChildren(...nodes) { this.children=[];this.append(...nodes); }
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  addEventListener(k,f) { this.events[k]=f; }
  get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
  set textContent(t){this.txt=String(t);this.children=[];}
  matches(s){return s[0]==='.'?this.className.split(' ').includes(s.slice(1)):s[0]==='['?Object.hasOwn(this.attrs,s.slice(1,-1)):this.tagName===s.toUpperCase();}
  querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  contains(el){return this===el||this.children.some(c=>c.contains(el));}
  click(){this.events.click?.({target:this});}
  focus(){document.activeElement=this;this.events.focus?.({target:this});}
}
globalThis.Node=El;
globalThis.document={activeElement:null,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {HUBS,painelHub}=await import('../src/ui/nav.js');
const {catalogoMenu,localizarNoMenu}=await import('../src/ui/menu-search-index.js');
const {montarBuscaMenu}=await import('../src/ui/menu-search.js');
const {newGame}=await import('../src/sim/state0.js');
const queries={
  'contratar alguém':'pessoas:Contratar',
  'contratar funconário':'pessoas:Contratar',
  'contratar agente':'trabalho:Agentes',
  'ativar agente programador':'agent:programador',
  'comprar gpu':'part:gpu',
  'comprar placa de vídeo':'part:gpu',
  'comprar ram':'part:ram',
  'minha encomenda chegou':'hardware:Entregas',
  'onde está minha encomenda':'hardware:Entregas',
  'recolher peças':'hardware:Entregas',
  'caixa de correio':'hardware:Entregas',
  'criar minha ia':'laboratorio:Treinar',
  'contratar api':'modelos:Contratos',
  'treinar modelo':'laboratorio:Treinar',
  'comprar dados':'laboratorio:Dados',
  'publicar modelo':'laboratorio:Modelos',
  'ampliar escritório':'construir:Ampliar',
  'criar subsolo':'construir:Ampliar',
  'fazer um andar':'construir:Ampliar',
  'area externa':'construir:Ampliar',
  'dinheiro infinito':'financas:Resultado',
  'melhorar desempenho':'ajustes:Som e imagem',
  'jogo travando':'ajustes:Som e imagem',
  'desligar som':'ajustes:Som e imagem',
  'salvar jogo':'ajustes:Jogo',
  'notificacao':'notificacoes',
  'construir mesa':'module:mesa',
  'construir barreira metálica em U':'module:barreira_u',
  'construir barreira metálica de quina':'module:barreira_l',
  'comprar rack':'module:rack',
  'criar chatbot':'product:chatbot',
  'abrir datacenter':'mundo:Regiões',
  'ver datacenter':'mundo:Instalações',
  'calcular custo tokens':'modelos:Calculadora',
  'calcular vram':'hardware:Cabe?',
  'falta água':'construir:Água',
  'gerenciar protestos':'sociedade:Regiões',
  'como vejo as encomendas':'hardware:Entregas'
};
for(const [q,key] of Object.entries(queries)) assert.equal(localizarNoMenu(HUBS,q)[0]?.key,key,q);
assert.equal(localizarNoMenu(HUBS,'zebra banana 123').length,0);
const index=catalogoMenu(HUBS),routes=HUBS.flatMap(g=>[...g.p,...g.mais]).map(([p,t])=>p+':'+t);
assert.equal(new Set(index.map(r=>r.key)).size,index.length);
for(const key of routes)assert.ok(index.some(r=>r.key===key&&r.description),key);
for(const item of index)if(item.panel)assert.ok(routes.includes(item.panel+':'+item.tab),item.key);
const G={S:newGame({seed:23}),form:{},go:(panel,tab)=>{G.destination=[panel,tab];},openNotifications:()=>{G.bell=true;}};
const form=montarBuscaMenu(HUBS,G),input=form.querySelector('input');
input.focus();assert.ok(form.querySelector('ul').children.length);
input.value='comprar gpu';input.events.input();let first=form.querySelector('.menu-search-result');first.click();
assert.deepEqual(G.destination,['hardware','Comprar']);assert.equal(G.form['hw.t'],'gpu');assert.equal(G.form['menu.query'],'');
input.value='notificacoes';input.events.input();form.querySelector('.menu-search-result').click();assert.ok(G.bell);
const ia=HUBS.find(q=>q.id==='ia'),P=painelHub(ia,()=>false);
const root=P.render(G),details=root.querySelector('details'),rows=root.querySelectorAll('[data-nav-key]');details.open=true;const row=rows.find(r=>r.dataset.navKey==='modelos:Planos');
assert.equal(row.querySelector('small').textContent,'nenhuma ainda');
G.S.subs.push({v:'openai'});for(let i=0;i<30;i++){assert.ok(P.refresh(G,root));assert.equal(root.querySelector('details'),details);assert.ok(details.open);assert.equal(root.querySelectorAll('[data-nav-key]').find(r=>r.dataset.navKey==='modelos:Planos'),row);}
assert.equal(row.querySelector('small').textContent,'1 ativa');
const empresa=HUBS.find(q=>q.id==='empresa'),PE=painelHub(empresa,()=>false,g=>g.S.decisions.map(d=>{const el=document.createElement('div');el.textContent=d.t;return el;}));
const E=PE.render(G),other=E.querySelector('details');other.open=true;G.S.decisions.push({t:'Teste decisão'});PE.refresh(G,E);
assert.ok(E.querySelector('.hub-urgent').textContent.includes('Teste decisão'));assert.equal(E.querySelector('details'),other);assert.ok(other.open);
console.log(`${Object.keys(queries).length} consultas, ${routes.length} rotas, ${index.length} entradas, navegação/forma e 30 atualizações sem remontagem: OK.`);
const {deliveries}=await import('../src/ui/panelsB.js');
const {buyPart,inv}=await import('../src/sim/infra.js');
const {step}=await import('../src/sim/game.js');
const L=newGame({seed:42,mode:'sandbox',cash:1000000,startDate:'2025-06-01'});
assert.ok(buyPart(L,'g12',2,'global',L.company.region,'s0').ok);
L.orders[0].eta=1;step(L,1);
let locked=true;
const GD={S:L,form:{},world:{site:'s0',deliveryLocked:()=>locked},rerender(){}};
const buttonsOf=v=>v.querySelectorAll('button');
let panel=deliveries(GD), collect=buttonsOf(panel).find(b=>b.textContent==='Recolher todas');
assert.ok(collect.attrs.disabled!==undefined);collect.click();assert.equal(inv(L,'g12'),0);
locked=false; panel=deliveries(GD);collect=buttonsOf(panel).find(b=>b.textContent==='Recolher todas');
assert.equal(collect.attrs.disabled,undefined);collect.click();assert.equal(inv(L,'g12'),2);assert.equal(L.sites[0].mailbox.length,0);
console.log('Coleta bloqueada durante a descarga e liberada após conclusão: OK.');

const {liveReadout,refreshReadouts,meter}=await import('../src/ui/dom.js');
let users=10;const readout=liveReadout(()=>meter('Usuários',String(users),users/100));const liveForm=document.createElement('div'), liveInput=document.createElement('input');
liveForm.append(readout,liveInput);liveInput.focus();users=41;refreshReadouts(liveForm);assert.equal(document.activeElement,liveInput);assert.equal(liveForm.children[0],readout);assert.ok(readout.textContent.includes('41'));assert.equal(readout.querySelector('.bar').children[0].style.width,'41%');
console.log('Indicadores atualizados sem remontar controle focado: OK.');

const {produtos,mercado}=await import('../src/ui/panelsC.js');
const {hardware,laboratorio,construir}=await import('../src/ui/panelsB.js');
const Market=await import('../src/sim/market.js');
const sLive=newGame({seed:10,mode:'sandbox',cash:2000000,startDate:'2025-06-01'});
const created=Market.createProduct(sLive,'chatbot','mkt:gpt4o','Teste');assert.ok(created.ok);
const product=created.product;product.state='ativo';product.users.free=10;
const gl={S:sLive,form:{},world:{site:'s0'},rerender(){},go(){}};
let rendered=produtos.render(gl,'Seus produtos');assert.ok(rendered.textContent.includes('Total de usuários dos produtos ativos'));assert.ok(rendered.textContent.includes('Limites extras (opcionais)'));
const select=rendered.querySelector('select');select.focus();product.users.free=45;product.sat=80;refreshReadouts(rendered);
assert.equal(document.activeElement,select);assert.ok(rendered.textContent.includes('45 usuários'));assert.ok(rendered.textContent.includes('80%'));
assert.ok(hardware.render(gl,'Comprar').textContent.includes('Modalidade de entrega'));
assert.ok(laboratorio.render(gl,'Dados').textContent.includes('Categoria de dados'));
assert.ok(mercado.render(gl,'Benchmarks').textContent.includes('Avaliação interna'));
console.log('Painéis reais (DOM simulado): produtos, frete, dados e benchmarks renderizam; valores atualizam com foco preservado: OK.');

const helpGame={S:sLive,form:{},rerender(){},go(...args){this.destination=args;}};
let training=laboratorio.render(helpGame,'Treinar');
assert.ok(training.textContent.includes('Comprar GPU'));assert.ok(training.textContent.includes('Eficiência de comunicação'));
const question=training.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Ajuda: Parâmetros totais (bilhões)');assert.ok(question);question.click();assert.equal(helpGame.form['help.parametros'],true);
const cart=training.querySelectorAll('button').find(b=>b.textContent.includes('Comprar GPU'));cart.click();assert.deepEqual(helpGame.destination,['hardware','Comprar']);assert.equal(helpGame.form['hw.t'],'gpu');
console.log('Ajuda interativa de treinamento e atalho de compra: OK.');

const wrap=document.createElement('div');wrap.append(rendered);
const limit=rendered.querySelectorAll('details').find(d=>d.textContent.includes('Limites extras'));limit.open=true;
const initialInput=rendered.querySelector('.quota-input'), beforeQuota=product.plans.free.quota;
const plus=rendered.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Aumentar Quantidade liberada');plus.click();
assert.ok(product.plans.free.quota>beforeQuota);
const firstRow=rendered.querySelectorAll('.meter').find(e=>e.textContent.includes('Cota principal'));
for(let i=0;i<30;i++){sLive.hour++;product.users.free++;assert.ok(produtos.refresh(gl,wrap,'Seus produtos'));assert.ok(limit.open);assert.equal(rendered.querySelector('.quota-input'),initialInput);assert.equal(rendered.querySelectorAll('.meter').find(e=>e.textContent.includes('Cota principal')),firstRow);}
assert.equal(localizarNoMenu(HUBS,'auditar modelo')[0]?.key,'laboratorio:Experimentos');
assert.equal(localizarNoMenu(HUBS,'segurança da instalação')[0]?.key,'construir:Segurança');
assert.ok(laboratorio.render(gl,'Experimentos').textContent.includes('Auditorias especializadas'));
assert.ok(construir.render(gl,'Segurança').textContent.includes('Proteção da instalação'));
console.log('Limites editáveis em tokens, painel e medidores mantidos, menus de laboratório e segurança: OK.');

const globalQueries={'contratar alguém':'pessoas:Contratar','comprar gpu':'part:gpu','auditar modelo':'laboratorio:Experimentos','clima':'mundo:Clima','salvar jogo':'ajustes:Jogo','limite semanal':'produtos:Seus produtos'};
for(const group of HUBS){
 const g={S:newGame({seed:8}),form:{},panel:'h.'+group.id,go:(panel,tab)=>{g.target=panel+':'+tab;}};
 const search=montarBuscaMenu(HUBS,g), input=search.querySelector('input');
 assert.ok(search.textContent.includes('Busca global'));
 for(const [query,destination] of Object.entries(globalQueries)){
   input.value=query;input.events.input();
   const found=search.querySelectorAll('.menu-search-result')[0];
   assert.equal(found.dataset.menuDestination,destination,group.id+': '+query);
   found.click();assert.equal(g.target,destination==='part:gpu'?'hardware:Comprar':destination);
 }
 input.value='comprar';input.events.input();
 const matches=localizarNoMenu(HUBS,'comprar',null);
 assert.ok(matches.length>7);
 const more=search.querySelector('.menu-search-more');assert.ok(!more.hidden);more.click();
 assert.equal(search.querySelectorAll('.menu-search-result').length,matches.length);
 more.click();assert.equal(search.querySelectorAll('.menu-search-result').length,7);
}
console.log('Busca global confirmada nos seis menus, destinos cruzados e acesso a todos os resultados.');

const {trabalho}=await import('../src/ui/panelsA.js');
const Work=await import('../src/sim/work.js');
const ga={S:newGame({mode:'sandbox',seed:51,startDate:'2024-06-01',cash:1e6}),form:{},go(...args){this.destination=args;},rerender(){this.root=trabalho.render(this,'Agentes');}};
Work.signApi(ga.S,'openai','t1');
const a1=Work.hireAgent(ga.S,'programador','mkt:gpt4','Primeiro').agent,a2=Work.hireAgent(ga.S,'programador','mkt:gpt4','Segundo').agent,a3=Work.hireAgent(ga.S,'qa','mkt:gpt4','Revisor').agent;
ga.rerender();assert.ok(ga.root.textContent.includes('Gerenciar agentes'));
const filter=()=>ga.root.querySelectorAll('select').find(x=>x.attrs['aria-label']==='Filtrar por função');
filter().events.change({target:{value:'programador'}});assert.equal(ga.root.querySelectorAll('.agent-row').length,2);
const press=text=>ga.root.querySelectorAll('button').find(b=>b.textContent===text).click();
press('Selecionar grupo');assert.deepEqual(new Set(ga.form.agBulkIds),new Set([a1.id,a2.id]));
const model=ga.root.querySelectorAll('select').find(q=>q.attrs['aria-label']==='Novo modelo dos agentes selecionados');
model.events.change({target:{value:'mkt:gpt4o'}});press('Trocar modelo (2)');assert.equal(a1.ref,'mkt:gpt4o');assert.equal(a2.ref,'mkt:gpt4o');assert.equal(a3.ref,'mkt:gpt4');
const controls=ga.root.querySelector('.agent-bulk-controls'),parent=document.createElement('div');parent.append(ga.root);a1.ok++;
for(let i=0;i<30;i++){assert.ok(trabalho.refresh(ga,parent,'Agentes'));assert.equal(ga.root.querySelector('.agent-bulk-controls'),controls);}
press('Desativar selecionados');assert.equal(ga.S.agents.length,3);press('Cancelar');assert.equal(ga.S.agents.length,3);
press('Desativar selecionados');press('Confirmar desativação');assert.equal(ga.S.agents.length,1);assert.equal(ga.S.agents[0].id,a3.id);
assert.equal(localizarNoMenu(HUBS,'trocar modelo dos agentes')[0]?.key,'trabalho:Agentes');
console.log('Gestão em lote: filtros, seleção de grupo, troca preservando agente, confirmação e desativação sem afetar demais funções.');

const {pesquisa}=await import('../src/ui/panelsC.js');
const gr={S:newGame({mode:'sandbox',cash:1e6,seed:12}),form:{'tr.purpose':'imagem'},go(...args){this.destination=args;},rerender(){}};
let tr= laboratorio.render(gr,'Treinar');
const tech=tr.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Pesquisar Geração de mídia');assert.ok(tech);tech.click();assert.deepEqual(gr.destination,['pesquisa','Árvore']);assert.equal(gr.form.tech,'video');
let tree=pesquisa.render(gr,'Árvore');assert.ok(tree.textContent.includes('Geração de mídia'));const prereq=tree.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Pesquisar Codificador de visão');assert.ok(prereq);prereq.click();assert.equal(gr.form.tech,'visao');
gr.form['np.k']='imagem';const prod=produtos.render(gr,'Novo produto');assert.ok(prod.querySelectorAll('button').some(b=>b.attrs['aria-label']==='Pesquisar Geração de mídia'));
globalThis.requestAnimationFrame=()=>0;
const mi={id:'m1',n:'Modelo',ver:'v1',p:1,a:1,s:{fac:55,ling:70},stage:['pré-treino'],vers:[],evals:[],published:false,access:[]};
gr.S.models.push(mi);gr.form.labM=mi.id;
const modelpanel=laboratorio.render(gr,'Modelos');
for(const label of ['Avaliar (US$ 900)','Comparar modelos →','Auditorias →','Ir para pós-treino →','Renomear versão'])assert.ok(modelpanel.querySelectorAll('button').some(b=>b.textContent===label),label);
const versionInput=modelpanel.querySelectorAll('input').find(b=>b.attrs['aria-label']==='Nome da versão');versionInput.events.input({target:{value:'Beta'}});
modelpanel.querySelectorAll('button').find(b=>b.textContent==='Renomear versão').click();assert.equal(mi.ver,'Beta');
modelpanel.querySelectorAll('button').find(b=>b.textContent==='Comparar modelos →').click();assert.deepEqual(gr.destination,['mercado','Benchmarks']);
modelpanel.querySelectorAll('button').find(b=>b.textContent==='Auditorias →').click();assert.deepEqual(gr.destination,['laboratorio','Experimentos']);assert.equal(gr.form['audit.model'],'m1');
console.log('Requisitos com navegação direta, atalhos estratégicos de modelo e renomeação: OK.');

assert.equal(localizarNoMenu(HUBS,'aumentar eficiência de comunicação')[0]?.key,'laboratorio:Treinar');
assert.equal(localizarNoMenu(HUBS,'construir Switch de estações (25 Gb/s)')[0]?.key,'module:switchdesk');
const gn={S:newGame({seed:6}),form:{},go(...args){this.destination=args;},rerender(){}};
const network=laboratorio.render(gn,'Treinar');
assert.ok(network.textContent.includes('Melhorar a comunicação'));
network.querySelectorAll('button').find(b=>b.textContent==='Construir switches →').click();
assert.deepEqual(gn.destination,['construir','Módulos']);assert.equal(gn.form['b.g'],'Computação');
network.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Pesquisar Rede local otimizada').click();
assert.equal(gn.form.tech,'rede_local');assert.deepEqual(gn.destination,['pesquisa','Árvore']);
console.log('Comunicação: pesquisa e construção acessíveis diretamente do treino.');

const {modelos,modelOpts}=await import('../src/ui/panelsA.js');
assert.ok(!modelOpts(sLive).some(([id])=>id==='mkt:gpt35'));
const archive=modelos.render({S:sLive,form:{'mk.f':'arquivo'},rerender(){},go(){}},'Mercado');assert.ok(archive.textContent.includes('GPT-3.5'));
const Lab=await import('../src/sim/lab.js'),Infra=await import('../src/sim/infra.js');
const st=newGame({mode:'sandbox',cash:1e6,seed:77,startDate:'2024-03-01'});Lab.buyData(st,'documentos',1);Infra.rent(st,'a80',2);
const data=st.datasets[0].id;Lab.startTraining(st,{n:'Dois A',p:.1,data:[data]});Lab.startTraining(st,{n:'Dois B',p:.1,data:[data]});
const g2={S:st,form:{},rerender(){},go(){}},p2=laboratorio.render(g2,'Treinar');
assert.ok(p2.textContent.includes('Dois A')&&p2.textContent.includes('Dois B'));
assert.equal(p2.querySelectorAll('button').filter(b=>b.textContent==='Pausar').length,2);
assert.equal(localizarNoMenu(HUBS,'treinamento contínuo')[0]?.key,'laboratorio:Modelos');
assert.equal(localizarNoMenu(HUBS,'treinar dois modelos')[0]?.key,'laboratorio:Treinar');
assert.ok(modelpanel.textContent.includes('Ativar treinamento contínuo'));
console.log('Mercado arquivado, dois cartões de treino com controles individuais e atalho contínuo: OK.');

const {modelos:futureModelos}=await import('../src/ui/panelsA.js');
const {hardware:futureHardware}=await import('../src/ui/panelsB.js');
const futureGame={S:newGame({mode:'sandbox',startDate:'2026-12-31',seed:42,allTech:true,cash:1e8}),form:{'mk.f':'futuro',mk:'scenario_gpt_2027'},rerender:()=>{},go:()=>{}};
let forecastView=futureModelos.render(futureGame,'Mercado');
assert.match(forecastView.textContent,/Cenário hipotético/);
assert.match(forecastView.textContent,/Sem fonte factual/);
assert.match(forecastView.textContent,/Ainda não disponível/);
assert.ok(!forecastView.querySelectorAll('button').some(b=>b.textContent.includes('Contratar API')));
futureGame.form['mk.f']='anunciados';futureGame.form.mk='nemotron4super';
forecastView=futureModelos.render(futureGame,'Mercado');
assert.match(forecastView.textContent,/Anúncio oficial/);assert.match(forecastView.textContent,/Fonte:/);
assert.ok(!forecastView.textContent.includes('Contratar API NVIDIA'));
futureGame.form['mk.f']='todos';futureGame.form['mk.vendor']='adobe';futureGame.form.mk='firefly4';
let activeView=futureModelos.render(futureGame,'Mercado');
assert.match(activeView.textContent,/Firefly Image Model 4/);
assert.match(activeView.textContent,/Contratar API Adobe/);
assert.ok(!activeView.textContent.includes('Kimi K3.2 Flash'));
futureGame.form['hw.t']='gpu';
const hView=futureHardware.render(futureGame,'Comprar');
assert.match(hView.textContent,/NVIDIA GeForce RTX 5090/);assert.match(hView.textContent,/AMD Instinct MI500 \(projeção\)/);assert.match(hView.textContent,/Fonte oficial/);
console.log('Roadmap e hardware: fontes, filtros, estados futuros bloqueados e catálogo real ativo no DOM.');
