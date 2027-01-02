import {SANDBOX_OPTIONS,normalizeSandbox} from './sandbox.js';
import {TECH} from '../data/research.js';
import {yes,no,setSandboxCash,emit} from './core.js';
import {finishSandboxConstruction} from './infra.js';
import {advanceDeliveries} from './deliveries.js';
export function setSandboxOptions(S,updates){
 if(S.mode!=='sandbox')return no('Somente no sandbox.');
 if(!updates||typeof updates!=='object')return no('Opções inválidas.');
 const previous=normalizeSandbox(S.sandbox),next=normalizeSandbox({...previous,...updates});
 S.sandbox=next;
 if(next.unlimited&&S.cash<0)setSandboxCash(S,0);
 if(next.allTech){S.research.done=[...new Set([...S.research.done,...TECH.map(t=>t.id)])];S.research.active=null;}
 if(next.instantConstruction)finishSandboxConstruction(S);
 if(next.instantDelivery)advanceDeliveries(S,true);
 if(previous.allModels!==next.allModels){delete S._retiredDay;S._host=null;}
 emit('sandbox',next);
 return yes('Opções do sandbox atualizadas.');
}
export const allSandboxOptions=value=>Object.fromEntries(SANDBOX_OPTIONS.map(([id])=>[id,value===true]));
