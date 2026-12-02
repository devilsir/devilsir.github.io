'use strict';

window.CAMPUS_SAVES = (() => {
  const prefix = 'rpg_quimica_partida_v1:';
  const preferencesKey = 'rpg_quimica_partidas_v1';
  const validId = id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id);

  function readObject(storage,key){
    try{
      const value = JSON.parse(storage.getItem(key));
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }catch{
      return null;
    }
  }

  function readRun(storage,id){
    if(!validId(id)) return null;
    const entry = readObject(storage,prefix+id);
    if(entry?.format !== 1 || !Number.isInteger(entry.state?.version) ||
       !entry.state.player || !entry.state.missions) return null;
    return entry.state;
  }

  function createStore(getStorage){
    return {
      read(id){
        try{
          return readRun(getStorage(),id);
        }catch{
          return null;
        }
      },
      list(){
        try{
          const storage = getStorage();
          const runs = [];
          for(let index=0; index<storage.length; index++){
            const key = storage.key(index);
            if(!key?.startsWith(prefix)) continue;
            const id = key.slice(prefix.length);
            const state = readRun(storage,id);
            if(state) runs.push({id,state});
          }
          return runs;
        }catch{
          return [];
        }
      },
      write(id,state){
        if(!validId(id)) return false;
        try{
          getStorage().setItem(prefix+id,JSON.stringify({format:1,state}));
          return true;
        }catch{
          return false;
        }
      },
      preferences(){
        try{
          return readObject(getStorage(),preferencesKey) || {};
        }catch{
          return {};
        }
      },
      updatePreferences(patch){
        try{
          const storage = getStorage();
          const current = readObject(storage,preferencesKey);
          storage.setItem(preferencesKey,JSON.stringify({...current,...patch}));
          return true;
        }catch{
          return false;
        }
      }
    };
  }

  return {createStore};
})();
