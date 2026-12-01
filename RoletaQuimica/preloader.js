(function(){
  'use strict';

  const CACHE_NAME = 'roleta-quimica-cafe-v32-modal-cinematic';
  const WORKERS = 5;
  const REQUEST_TIMEOUT = 30000;
  // Wait for every resource, unless an actual loading error occurs.
  let started = false;

  function assetType(url){
    if(/\.(mp4|webm|mov)(?:[?#]|$)/i.test(url))return 'vídeos';
    if(/\.(mp3|wav|ogg|m4a)(?:[?#]|$)/i.test(url))return 'sons';
    return 'imagens';
  }

  function localURL(value){
    const source = String(value||'').trim();
    if(!source || /^(?:data:|blob:|javascript:)/i.test(source))return '';
    try{
      const url = new URL(source, document.baseURI);
      const base = new URL('./', document.baseURI);
      if(url.origin!==location.origin || !url.pathname.startsWith(base.pathname))return '';
      return url.href;
    }catch(error){
      return '';
    }
  }

  function gatherResources(assets,db,presets){
    const resources = new Map();
    const include = (url,name)=>{
      const absolute = localURL(url);
      if(!absolute)return;
      if(!resources.has(absolute))resources.set(absolute,{url:absolute,names:[],type:assetType(absolute)});
      if(name)resources.get(absolute).names.push(name);
    };
    Object.entries(assets||{}).forEach(([name,url])=>include(url,name));
    const collectQuestions = questions=>{
      if(!Array.isArray(questions))return;
      questions.forEach(q=>{
        [q?.imagem_pergunta,q?.question_image,q?.dica_imagem].forEach(url=>include((url&&Object.prototype.hasOwnProperty.call(assets||{},url))?assets[url]:url));
      });
    };
    Object.values(db||{}).forEach(mode=>collectQuestions(mode?.perguntas));
    Object.values(presets||{}).forEach(preset=>collectQuestions(preset?.perguntas));
    const priority = item=>{
      const path=item.url.toLowerCase();
      if(path.includes('introducao-') || path.includes('introducao-cartoon-'))return 0;
      if(path.includes('transicao-roleta-') || path.includes('musicadefundo-'))return 1;
      if(path.includes('telainicial-') || path.includes('xicara-de-cima-'))return 2;
      if(item.type==='sons' || item.type==='vídeos')return 3;
      return 4;
    };
    return [...resources.values()].sort((a,b)=>priority(a)-priority(b));
  }

  function questionTotal(db){
    return Object.values(db||{}).reduce((sum,mode)=>sum+(Array.isArray(mode?.perguntas)?mode.perguntas.length:0),0);
  }

  // DS_ROULETTE_SEQUENCE_V1: file:// cannot reliably use fetch in Chromium.
  function preloadLocal(resource){
    return new Promise((resolve,reject)=>{
      const isImage=resource.type==='imagens';
      const element=isImage?new Image():document.createElement(resource.type==='v\u00eddeos'?'video':'audio');
      let settled=false;
      const finish=(error)=>{
        if(settled)return;
        settled=true;
        clearTimeout(timer);
        element.onload=element.onerror=element.onloadeddata=element.oncanplay=null;
        if(!isImage){
          try{element.pause();element.removeAttribute('src');element.load()}catch(_){}
        }
        if(error)reject(error);else resolve(1);
      };
      const timer=setTimeout(()=>finish(new Error('Tempo limite: '+resource.url)),REQUEST_TIMEOUT);
      element.onerror=()=>finish(new Error('Recurso local indisponivel: '+resource.url));
      if(isImage){
        element.onload=()=>finish();
        element.src=resource.url;
        if(element.complete&&element.naturalWidth>0)finish();
      }else{
        element.preload='auto';
        element.muted=true;
        element.onloadeddata=element.oncanplay=()=>finish();
        element.src=resource.url;
        element.load();
      }
    });
  }

  async function preloadOne(resource,assets,cache){
    if(location.protocol==='file:')return preloadLocal(resource);
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),REQUEST_TIMEOUT);
    try{
      let response = null;
      if(cache)response = await cache.match(resource.url);
      if(!response && 'caches' in window)response = await caches.match(resource.url);
      const fromCache = !!response;
      if(!response)response = await fetch(resource.url,{cache:'force-cache',signal:controller.signal});
      if(!response.ok || response.status!==200)throw new Error('HTTP '+response.status);
      const blob = await response.blob();
      if(!blob.size)throw new Error('Arquivo vazio');
      if(!fromCache && cache){
        try{
          await cache.put(resource.url,new Response(blob,{status:200,headers:{'Content-Type':blob.type||response.headers.get('Content-Type')||'application/octet-stream'}}));
        }catch(error){
          console.warn('Não foi possível guardar um recurso no cache:',resource.url,error);
        }
      }
      if(resource.names.length){
        const runtimeURL = URL.createObjectURL(blob);
        for(const name of resource.names)assets[name] = runtimeURL;
      }
      return blob.size;
    }finally{
      clearTimeout(timeout);
    }
  }

  function loadScreenImages(assets){
    const keys=['introdução cartoon.jpg','telainicial.png','xicara de cima.png','fundo generico.jpg','fundo generico2.jpg'];
    return Promise.allSettled(keys.map(async key=>{
      const src=assets[key];
      if(!src)return;
      const image=new Image();
      image.src=src;
      if(image.decode)await image.decode();
    }));
  }

  function assignAudio(bindings,assets){
    (bindings||[]).forEach(binding=>{
      const src=assets[binding?.key];
      const audio=binding?.audio;
      if(!audio||!src)return;
      audio.preload='auto';
      audio.src=src;
      audio.load();
    });
  }

  function afterProjectInfo(callback){
    let called=false;
    const proceed=()=>{
      if(called)return;
      called=true;
      const dialog=document.getElementById('ds-project-info-modal');
      if(dialog&&dialog.open){
        dialog.addEventListener('close',callback,{once:true});
      }else{
        callback();
      }
    };
    const dialog=document.getElementById('ds-project-info-modal');
    if(document.readyState==='complete'||(document.readyState!=='loading'&&dialog?.dataset.dsModalReady)){
      proceed();
    }else{
      document.addEventListener('DOMContentLoaded',proceed,{once:true});
      window.addEventListener('load',proceed,{once:true});
    }
  }

  async function start(options){
    if(started)return;
    started=true;
    const loader=document.getElementById('startupLoader');
    const fill=document.getElementById('startupProgressFill');
    const percent=document.getElementById('startupPercent');
    const detail=document.getElementById('startupDetails');
    const status=document.getElementById('startupStatus');
    const progress=document.getElementById('startupProgress');
    const continueButton=document.getElementById('startupContinue');
    const retryButton=document.getElementById('startupRetry');
    const assets=options?.assets||{};
    const resources=gatherResources(assets,options?.db,options?.presets);
    const total=resources.length;
    let completed=0;
    let cursor=0;
    let skipped=false;
    let finished=false;
    const failed=[];
    const update=(message)=>{
      const value=total?Math.round(completed*100/total):100;
      if(fill)fill.style.width=value+'%';
      if(percent)percent.textContent=value+'%';
      if(detail)detail.textContent=completed+' / '+total+' arquivos';
      if(progress)progress.setAttribute('aria-valuenow',String(value));
      if(status&&message)status.textContent=message;
    };
    let finishRequested=false;
    const finish=()=>{
      if(finished||finishRequested)return;
      finishRequested=true;
      if(continueButton){continueButton.hidden=true;continueButton.disabled=true}
      if(retryButton){retryButton.hidden=true;retryButton.disabled=true}
      const dialog=document.getElementById('ds-project-info-modal');
      if(dialog?.open)update('Tudo pronto! Feche Sobre o projeto para iniciar.');
      afterProjectInfo(()=>{
        if(finished)return;
        finished=true;
        assignAudio(options?.audioBindings,assets);
        const reveal=()=>{
          if(loader)loader.remove();
          document.body.classList.remove('startupLoading');
          if(typeof options?.onReady==='function')options.onReady();
        };
        if(loader){
          loader.classList.add('startupFinished');
          setTimeout(reveal,350);
        }else{reveal()}
      });
    };
    if(continueButton){
      continueButton.hidden=true;
      continueButton.disabled=true;
      continueButton.onclick=()=>{
        if(!failed.length||completed<total||finished||finishRequested)return;
        skipped=true;
        finish();
      };
    }
    if(retryButton){
      retryButton.hidden=true;
      retryButton.disabled=true;
      retryButton.onclick=()=>location.reload();
    }
    update('Preparando '+questionTotal(options?.db)+' perguntas e recursos do jogo...');
    let cache=null;
    try{
      if(location.protocol!=='file:'&&'caches' in window)cache=await caches.open(CACHE_NAME);
    }catch(error){
      console.warn('Cache local indisponível:',error);
    }
    const worker=async()=>{
      while(!skipped){
        const index=cursor++;
        if(index>=total)return;
        const item=resources[index];
        update('Preparando '+item.type+'...');
        try{
          await preloadOne(item,assets,cache);
        }catch(error){
          failed.push(item);
          console.warn('Falha no pré-carregamento:',item.url,error);
        }
        completed++;
        update('Preparando '+item.type+'...');
      }
    };
    await Promise.all(Array.from({length:Math.min(WORKERS,total)},worker));
    // No early-continue timeout: recovery is offered only after actual failures.
    if(finished)return;
    if(failed.length){
      update(failed.length+' arquivo(s) não carregado(s). Verifique a conexão.');
      if(continueButton){
        continueButton.disabled=false;
        continueButton.hidden=false;
        continueButton.textContent='Continuar com recursos disponíveis';
      }
      if(retryButton){retryButton.disabled=false;retryButton.hidden=false;}
      return;
    }
    update('Preparando as telas...');
    await loadScreenImages(assets);
    if(finished)return;
    update('Tudo pronto! Iniciando a roleta...');
    finish();
  }

  window.ROULETTE_PRELOADER={start};
})();
