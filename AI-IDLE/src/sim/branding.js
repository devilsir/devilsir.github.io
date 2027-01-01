import {cleanBrand,validBrandColor,validBrandLogo} from '../data/branding.js';
import {no,yes} from './core.js';

export function setBrand(S,kind,id,brand){
 const target=kind==='company'?S.company:kind==='model'?S.models.find(m=>m.id===id):null;
 if(!target)return no('Identidade inexistente.');
 if(!validBrandLogo(brand?.logo)||!validBrandColor(brand?.color))return no('Símbolo ou cor inválida.');
 if(kind==='company')Object.assign(target,cleanBrand(brand));else target.brand=cleanBrand(brand);
 return yes('Identidade visual atualizada.');
}
export function migrateBrands(S){
 Object.assign(S.company,cleanBrand(S.company));
 for(const m of S.models||[])if(m.brand)m.brand=cleanBrand(m.brand,S.company);
 for(const t of S.trainings||[])if(t.brand)t.brand=cleanBrand(t.brand,S.company);
}
export const modelBrand=(S,m)=>cleanBrand(m?.brand,S?.company);
