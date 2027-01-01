export const HISTORY_END = '2026-12-31';
export const FORECAST_END = '2030-12-31';
export const EXTRA_VENDORS = {
  moonshot:{n:'Moonshot AI · Kimi',c:'#e4e5ec'}, zai:{n:'Z.ai',c:'#b4abe8'}, minimax:{n:'MiniMax',c:'#ef88ad'},
  cohere:{n:'Cohere',c:'#f0be7b'}, nvidia:{n:'NVIDIA',c:'#8ec557'}, adobe:{n:'Adobe · Firefly',c:'#ff777a'},
};
export const ANNOUNCEMENTS = {
  nemotron4:'https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries',
  mi500:'https://ir.amd.com/news-events/press-releases/detail/1294/aai-2026-amd-delivers-full-stack-compute-for-the-agentic-ai-era',
  rubinUltra:'https://blogs.nvidia.com/blog/nvidia-keynote-at-gtc-2025-ai-news-live-updates/',
  feynman:'https://images.nvidia.com/nvimages/gtc/pdf/GTC26_SanJose_Highlights_Final.pdf#page=66',
};
export function additionalModels(s) {
  return [
    {id:'commandR',family:'cohere-command',n:'Command R',v:'cohere',date:'2024-03-24',lic:'servico',ctx:128,s:s(58,{tra:7,fac:5}),pin:.7,pout:2,tps:70,rel:.965,src:'https://docs.cohere.com/changelog/command-r-retrieval-augmented-generation-at-production-scale',chk:'busca',note:'Acesso por API representado no jogo. Modelo voltado a recuperação de conhecimento, contexto longo e ferramentas.'},
    {id:'commandA',family:'cohere-command',n:'Command A',v:'cohere',date:'2025-03-13',lic:'servico',ctx:256,s:s(73,{tra:8,fac:5,rob:4}),pin:2.5,pout:10,tps:110,rel:.97,src:'https://docs.cohere.com/changelog/command-a',chk:'busca',note:'O fornecedor divulga 111B parâmetros; o catálogo desta versão representa o serviço hospedado, não uma licença de pesos comerciais.'},
    {id:'firefly4',family:'firefly-image',n:'Firefly Image Model 4',v:'adobe',date:'2025-04-29',lic:'prop',ctx:4,s:s(0,{vis:80}),mediaPurpose:'imagem',pin:.8,pout:8,tps:50,rel:.965,src:'https://developer.adobe.com/firefly-services/docs/firefly-api/getting-started/changelog/',chk:'busca',note:'Modelo visual, não conversacional. A API recebeu Image Model 4 em 29/04/2025. Contexto e tarifas por token equivalente são abstrações do jogo.'},
    {id:'firefly5',family:'firefly-image',n:'Firefly Image Model 5 (beta)',v:'adobe',date:'2025-10-28',lic:'prop',ctx:4,s:s(0,{vis:87}),mediaPurpose:'imagem',pin:1,pout:10,tps:50,rel:.96,src:'https://news.adobe.com/news/2025/10/adobe-max-2025-firefly',chk:'pagina',note:'Beta público apresentado em 28/10/2025; acesso a produtos via contrato e custos equivalentes à API são simplificações do jogo.'},
    {id:'fireflyVideo',family:'firefly-video',n:'Firefly Video Model',v:'adobe',date:'2025-04-24',lic:'prop',ctx:4,s:s(0,{vis:72,vid:82}),mediaPurpose:'video',pin:1.2,pout:16,tps:20,rel:.96,src:'https://news.adobe.com/news/2025/04/adobe-revolutionizes-ai-assisted-creativity-firefly',chk:'busca',note:'Geração de vídeo, não compreensão de texto em geral. Contratos e custos são abstrações do jogo.'},
    {id:'nemotron3',family:'nemotron',n:'Nemotron 3 Nano (MoE)',v:'nvidia',date:'2025-12-15',lic:'nemotron',p:30,a:3,ctx:1000,s:s(74,{cod:5,mat:5}),pin:.4,pout:1.4,tps:115,rel:.97,src:'https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16',chk:'busca',note:'30B totais, 3B ativos; lançamento confirmado em 15/12/2025 pela NVIDIA.'},
    {id:'glm5',family:'glm',n:'GLM-5 (MoE)',v:'zai',date:'2026-02-12',lic:'mit',p:744,a:40,ctx:200,s:s(84,{cod:6,mat:5}),pin:1,pout:3.2,tps:82,rel:.96,src:'https://z.ai/blog/glm-5',chk:'busca',note:'Pesos MIT, 744B totais e 40B ativos; janela de contexto simulada.'},
    {id:'commandAplus',family:'cohere-command',n:'Command A+ (MoE)',v:'cohere',date:'2026-05-20',lic:'apache',p:218,a:25,ctx:128,s:s(83,{tra:8,fac:5,vis:81}),pin:1.5,pout:6,tps:120,rel:.975,src:'https://cohere.com/blog/command-a-plus',chk:'pagina',note:'218B totais e 25B ativos; Apache 2.0. Data confirmada no changelog oficial de 20/05/2026.'},
    {id:'kimiK3',family:'kimi',n:'Kimi K3',v:'moonshot',date:'2026-07-16',lic:'servico',ctx:1000,s:s(87,{cod:5,mat:4,vis:85}),pin:1.2,pout:5,tps:82,rel:.965,src:'https://www.moonshot.ai/en',chk:'pagina',note:'A fonte lista K3 em 16/07/2026 e divulga 2,8T de parâmetros; esta entrada representa somente o serviço, sem presumir licença de pesos.'},
    {id:'glm53flash',family:'glm',n:'GLM-5.3-Flash',v:'zai',date:'2026-08-26',lic:'servico',ctx:200,s:s(87,{cod:5,mat:4,vis:82}),pin:.5,pout:1.7,tps:140,rel:.97,src:'https://z.ai/blog/glm-5.3-flash',chk:'busca',note:'Entrada representa o serviço de inferência; especificações não divulgadas aqui não são tratadas como fatos.'},
    {id:'minimax31flash',family:'minimax',n:'MiniMax M3.1 Flash',v:'minimax',date:'2026-10-19',lic:'servico',ctx:1000,s:s(88,{cod:6,rob:4}),pin:.15,pout:.6,tps:170,rel:.965,src:'https://www.minimax.io/blog/minimax-m31f',chk:'pagina',note:'O anúncio de lançamento informa API e pesos previstos posteriormente, sem presumir que se tornaram disponíveis. Contexto e notas são simulados.'},
    {id:'kimiK31',family:'kimi',n:'Kimi K3.1 Pro',v:'moonshot',date:'2026-10-24',lic:'servico',ctx:1000,s:s(91,{cod:5,mat:4,vis:87}),pin:1.7,pout:7,tps:95,rel:.97,src:'https://www.moonshot.ai/en',chk:'pagina',note:'Linha de 3 trilhões de parâmetros e janela de 1 milhão, segundo o fabricante; neste catálogo, serviço de API.'},
    {id:'kimiK32',family:'kimi',n:'Kimi K3.2 Flash',v:'moonshot',date:'2026-12-22',lic:'servico',ctx:1000,s:s(90,{cod:5,mat:3,vis:85}),pin:.4,pout:1.5,tps:135,rel:.97,src:'https://www.moonshot.ai/en',chk:'pagina',note:'Data indicada no site oficial; demais características numéricas, custos e notas são modelagem de jogo.'},
    {id:'nemotron4super',family:'nemotron',n:'Nemotron 4 Super (proj.)',v:'nvidia',date:'2027-03-01',lic:'sim_aberta',p:120,a:12,ctx:1000,s:s(91,{cod:5,mat:4,vis:89}),pin:.6,pout:2.2,tps:140,rel:.97,src:ANNOUNCEMENTS.nemotron4,chk:'pagina',status:'announced',note:'NVIDIA anunciou a família em 01/12/2026 e previu Super para o começo de 2027. Dia de lançamento, licença, parâmetros, capacidades e preço neste jogo são hipóteses, não especificações confirmadas.'},
  ];
}
export function simulatedModels(s) {
  const families=[
    ['openai','gpt','GPT',1,92,'prop',0,0,1000,5,18,120,{vis:92,aud:88,vid:88}],
    ['anthropic','sonnet','Claude Sonnet',2,91,'prop',0,0,1000,2,10,135,{vis:90}],
    ['anthropic','opus','Claude Opus',9,94,'prop',0,0,1000,5,24,95,{vis:91}],
    ['google','gemini','Gemini',3,93,'prop',0,0,1500,4,18,140,{vis:94,aud:90,vid:92}],
    ['alibaba','qwen','Qwen',4,87,'sim_aberta',80,6,1000,.45,1.5,130,{vis:85,vid:75}],
    ['deepseek','deepseekV','DeepSeek',5,88,'sim_aberta',480,22,1000,.35,1.4,125,{vis:79}],
    ['meta','llama','Llama',6,85,'sim_aberta',160,16,1000,0,0,0,{vis:84}],
    ['xai','grok','Grok',7,89,'prop',0,0,1000,3,12,120,{vis:85}],
    ['mistral','mistral','Mistral',8,84,'sim_aberta',55,8,512,.7,2.4,125,{}],
    ['moonshot','kimi','Kimi',10,90,'prop',0,0,1000,.6,2.5,135,{vis:86}],
    ['zai','glm','GLM',11,89,'sim_aberta',360,22,512,.45,1.8,145,{vis:85}],
    ['minimax','minimax','MiniMax',12,89,'prop',0,0,1000,.3,1.3,165,{}],
    ['cohere','cohere-command','Command',5,86,'sim_aberta',180,20,512,1.3,5,130,{vis:85}],
    ['nvidia','nemotron','Nemotron',8,90,'sim_aberta',110,10,1000,.5,2,150,{vis:88}],
    ['adobe','firefly-image','Firefly Imagem',6,88,'prop',0,0,4,.8,8,60,{vis:88},'imagem'],
    ['adobe','firefly-video','Firefly Vídeo',11,87,'prop',0,0,4,1,14,25,{vis:81,vid:87},'video'],
  ];
  const res=[];
  for(let year=2027;year<=2030;year++) for(const [v,family,label,month,b,lic,p,a,ctx,pin,pout,tps,domains,mediaPurpose] of families){
    const y=year-2027, date=year+'-'+String(month).padStart(2,'0')+'-'+String(9+(y*3)%12).padStart(2,'0'), score=Math.min(98,b+y*2.5);
    const special=Object.fromEntries(Object.entries(domains).map(([k,val])=>[k,Math.min(99,val+y*2)]));
    const notes=mediaPurpose?s(0,special):s(score,{cod:2,mat:1,seg:-2,...special});
    for(const k in notes)notes[k]=Math.max(0,Math.min(99,Math.round(notes[k])));
    const open=p?{p:Math.round(p*(1+y*.2)),a:Math.round(a*(1+y*.1))}:{};
    const api=pin?{pin:+(pin*Math.pow(.92,y)).toFixed(2),pout:+(pout*Math.pow(.92,y)).toFixed(2),tps:Math.round(tps*(1+y*.15)),rel:.975}:{};
    res.push({id:'scenario_'+family+'_'+year,family,n:label+' · geração '+year+' (sim.)',v,date,lic,ctx:Math.round(ctx*(mediaPurpose?1:1+y*.25)),s:notes,status:'scenario',...(mediaPurpose?{mediaPurpose}:{}),...open,...api,note:'Cenário ilustrativo do jogo. Nome, data, licença, capacidade e preço são inventados; não indicam anúncio nem previsão oficial do fornecedor.'});
  }
  return res;
}
