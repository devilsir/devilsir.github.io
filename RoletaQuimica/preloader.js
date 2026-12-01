(function(){
  'use strict';

  const CACHE_NAME = 'roleta-quimica-cafe-v32-modal-cinematic';
  const WORKERS = 5;
  const REQUEST_TIMEOUT = 30000;
  const MEDIA_TIMEOUT = 120000;
  let started = false;

  function assetType(url){
    if(/\.(mp4|webm|mov)(?:[?#]|$)/i.test(url))return 'vídeos';
    if(/\.(mp3|wav|ogg|m4a)(?:[?#]|$)/i.test(url))return 'sons';
    return 'imagens';
  }

  function timeoutFor(resource){
    return resource.type==='imagens'?REQUEST_TIMEOUT:MEDIA_TIMEOUT;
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

  // Preserve offline execution from file://, where fetch is restricted.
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
      const timer=setTimeout(()=>finish(new Error('Tempo limite: '+resource.url)),timeoutFor(resource));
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

  async function cachedResponse(resource,cache){
    // Cache access is optional; a storage error is not a failed asset download.
    try{
      if(cache){
        const response=await cache.match(resource.url);
        if(response?.ok&&response.status===200)return response;
      }
    }catch(error){console.warn('Falha na leitura do cache:',resource.url,error)}
    try{
      if('caches' in window){
        const response=await caches.match(resource.url);
        if(response?.ok&&response.status===200)return response;
      }
    }catch(error){console.warn('Cache indisponível:',error)}
    return null;
  }

  async function readBlob(response){
    if(!response.ok || response.status!==200)throw new Error('HTTP '+response.status);
    const blob=await response.blob();
    if(!blob.size)throw new Error('Arquivo vazio');
    if(/^text\/html(?:;|$)/i.test(blob.type))throw new Error('HTML recebido no lugar do recurso');
    return blob;
  }

  async function preloadOne(resource,assets,cache,retry=false){
    if(location.protocol==='file:')return preloadLocal(resource);
    let blob=null;
    if(!retry){
      const response=await cachedResponse(resource,cache);
      if(response){
        try{blob=await readBlob(response)}catch(error){
          console.warn('Recurso em cache inválido; buscando novamente:',resource.url,error);
        }
      }
    }
    if(!blob){
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),timeoutFor(resource));
      let response;
      try{
        response=await fetch(resource.url,{cache:retry?'reload':'force-cache',signal:controller.signal});
        blob=await readBlob(response);
      }finally{clearTimeout(timeout)}
      if(cache){
        try{
          await cache.put(resource.url,new Response(blob,{status:200,headers:{'Content-Type':blob.type||response.headers.get('Content-Type')||'application/octet-stream'}}));
        }catch(error){
          console.warn('Não foi possível guardar um recurso no cache:',resource.url,error);
        }
      }
    }
    if(resource.names.length){
      const runtimeURL=URL.createObjectURL(blob);
      for(const name of resource.names)assets[name]=runtimeURL;
    }
    return blob.size;
  }

  function loadScreenImages(assets){
    const keys=['introdução cartoon.jpg','telainicial.png','xicara de cima.png','fundo generico.jpg','fundo generico2.jpg'];
    // Decoding is a warm-up, not another gate that can hold the loader forever.
    let timer;
    const warming=Promise.allSettled(keys.map(async key=>{
      const src=assets[key];
      if(!src)return;
      const image=new Image();
      image.src=src;
      if(image.decode)await image.decode();
    }));
    return Promise.race([warming,new Promise(resolve=>{timer=setTimeout(resolve,5000)})]).finally(()=>clearTimeout(timer));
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
    const continueButton=document.getElementById('startupContinue'); // Old cached HTML compatibility.
    const retryButton=document.getElementById('startupRetry');
    const assets=options?.assets||{};
    const resources=gatherResources(assets,options?.db,options?.presets);
    const total=resources.length;
    const loaded=new Set();
    let failed=[];
    let running=false;
    let finished=false;
    let finishRequested=false;
    let cache=null;
    const update=(message)=>{
      const count=loaded.size;
      // Never round up to 100% while even one resource is missing.
      const value=count===total?100:Math.floor(count*100/total);
      if(fill)fill.style.width=value+'%';
      if(loader)loader.style.setProperty('--p',String(value));
      if(percent)percent.textContent=value+'%';
      if(detail)detail.textContent=count+' / '+total+' arquivos carregados';
      if(progress)progress.setAttribute('aria-valuenow',String(value));
      if(status&&message)status.textContent=message;
    };
    const hideActions=()=>{
      if(continueButton){continueButton.hidden=true;continueButton.disabled=true;continueButton.onclick=null}
      if(retryButton){retryButton.hidden=true;retryButton.disabled=true}
    };
    hideActions();
    const finish=()=>{
      if(finished||finishRequested)return;
      finishRequested=true;
      hideActions();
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

    async function loadBatch(items,retry){
      let cursor=0;
      const errors=[];
      const worker=async()=>{
        while(true){
          const item=items[cursor++];
          if(!item)return;
          if(loaded.has(item.url))continue;
          update((retry?'Tentando novamente: ':'Preparando ')+item.type+'...');
          try{
            await preloadOne(item,assets,cache,retry);
            loaded.add(item.url);
          }catch(error){errors.push({item,error})}
          update();
        }
      };
      await Promise.all(Array.from({length:Math.min(WORKERS,items.length)},worker));
      return errors;
    }

    async function run(items,isRetry){
      if(running||finished||finishRequested)return;
      running=true;
      hideActions();
      try{
        let errors=await loadBatch(items,isRetry);
        // Automatically recover transient network/cache failures once before
        // requiring any action. Keep successfully loaded resources intact.
        if(errors.length&&!isRetry){
          update('Verificando '+errors.length+' arquivo(s) novamente...');
          errors=await loadBatch(errors.map(entry=>entry.item),true);
        }
        failed=errors.map(entry=>entry.item);
        if(failed.length){
          for(const {item,error} of errors)console.warn('Falha no pré-carregamento:',item.url,error);
          update(failed.length+' arquivo(s) não carregado(s). Verifique a conexão.');
          if(retryButton){retryButton.disabled=false;retryButton.hidden=false}
          return;
        }
        update('Preparando as telas...');
        await loadScreenImages(assets);
        update('Tudo pronto! Iniciando a roleta...');
        finish();
      }finally{running=false}
    }
    if(retryButton){
      retryButton.onclick=()=>{
        if(running||finished||finishRequested||!failed.length)return;
        run(failed.slice(),true).catch(error=>{
          console.warn('Falha ao tentar novamente:',error);
          update('Falha no carregamento. Tente novamente.');
          retryButton.disabled=false;
          retryButton.hidden=false;
        });
      };
    }
    update('Preparando '+questionTotal(options?.db)+' perguntas e recursos do jogo...');
    try{
      if(location.protocol!=='file:'&&'caches' in window)cache=await caches.open(CACHE_NAME);
    }catch(error){console.warn('Cache local indisponível:',error)}
    await run(resources,false);
  }

  window.ROULETTE_PRELOADER={start};
})();
