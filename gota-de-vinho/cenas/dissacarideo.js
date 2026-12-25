import {T,mesh,V,S,mix} from './base.js';
// O açúcar que chega em par: sacarose na cana, lactose no leite, maltose na massa.
// Nos três casos a enzima rompe a ligação do lado do parceiro. O oxigênio da ponte
// fica com a glicose seguida pelo filme e o da água passa ao açúcar que se afasta.
const hexose=[
 [.49,.28,0],[0,.56,.09],[-.49,.28,0],[-.49,-.28,.08],[0,-.56,0],[.49,-.28,.08],
 [-.93,.56,.1],[-1.36,.29,.21],[-.91,-.52,-.13],[0,-1,.12],[.91,-.5,-.06]
];
const hexoseLinks=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[3,8],[4,9],[5,10]];
function sixRing(name,axial){
 const atoms=hexose.map(a=>[...a]);
 // Na galactose, o oxigênio do carbono 4 aponta para fora do plano do anel.
 if(axial)atoms[8]=[-.6,-.36,.6];
 return {name,atoms,oxygens:[1,7,8,9,10],links:hexoseLinks,joint:0,site:[.91,.51,.17],origin:[-1.82,-.56,-.1],bridge:[-.91,-.52,-.13],side:-1};
}
const fructose={name:'Frutose',
 // C2, O5, C5, C4, C3, C1, O1, O3, O4, C6, O6
 atoms:[[-.41,-.19,0],[-.31,.33,.08],[.22,.39,0],[.44,-.09,.08],[.05,-.45,0],[-.56,-.52,-.42],[-.28,-.94,-.55],[.12,-.95,.16],[.92,-.2,.02],[.5,.82,.1],[.98,.92,.2]],
 oxygens:[1,6,7,8,10],links:[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[5,6],[4,7],[3,8],[2,9],[9,10]],
 joint:0,site:[-.82,.07,.3],origin:[1.74,.47,.1],bridge:[.91,.51,.17],side:1};
const partners={cachaca:fructose,leite:sixRing('Galactose',true),queijo:sixRing('Galactose',true),pao:sixRing('Segunda glicose',false)};
export const paired=product=>product in partners;
export function partner(root,product,{sphere,stick,ivory,bond,mat}){
 const kind=partners[product],bronze=mat([.78,.46,.22]),pale=mat([.9,.95,1]);
 const frame=new T.Group(),sugar=new T.Group(),water=new T.Group();
 root.add(frame);frame.add(sugar,water);
 const up=V(0,1,0),delta=V();
 const tie=o=>(a,b,w=1)=>{
   delta.subVectors(b,a);const len=delta.length();
   o.visible=w>.01;o.position.lerpVectors(a,b,.5);o.scale.set(w,len,w);o.quaternion.setFromUnitVectors(up,delta.divideScalar(len));
 };
 const points=kind.atoms.map(a=>V(...a));
 const nodes=points.map((p,i)=>{const O=kind.oxygens.includes(i),o=mesh(sugar,sphere,O?ivory:bronze);o.position.copy(p);o.scale.setScalar(O?.15:.212);return o});
 for(const [a,b] of kind.links)tie(mesh(sugar,stick,bond))(points[a],points[b]);
 const newBond=tie(mesh(sugar,stick,bond)),bridge=tie(mesh(frame,stick,bond));
 const oxygen=mesh(water,sphere,ivory);oxygen.scale.setScalar(.15);
 const hydrogens=[[.17,.12,.06],[-.15,.15,.05]].map(p=>{const o=mesh(water,sphere,pale);o.position.set(...p);o.scale.setScalar(.082);return o});
 const origin=V(...kind.origin),joint=points[kind.joint].clone().add(origin),anchor=V(...kind.bridge);
 const middle=V(),site=V(...kind.site),from=origin.clone().add(site).add(V(kind.side*.35,1.75,.9)),to=V();
 return {
   // Desloca o par para o centro do quadro enquanto os dois açúcares estão unidos.
   shift:t=>middle.copy(origin).multiplyScalar(-.5*(1-S(34.3,36.3,t))),
   update(t,position,rotation,size){
     const cut=S(33.35,34.3,t),apart=S(34.05,36.5,t),arrive=S(32.3,33.95,t),scale=1-S(35.3,36.6,t);
     frame.visible=scale>.01;if(!frame.visible)return [];
     frame.position.copy(position);frame.rotation.copy(rotation);frame.scale.setScalar(size);
     sugar.position.copy(origin).add(delta.set(kind.side*1.75*apart,(kind.side>0?.85:-.45)*apart,-.7*apart));
     sugar.rotation.set(.5*apart,.35*apart*kind.side,.4*apart);sugar.scale.setScalar(scale);
     to.copy(site).applyEuler(sugar.rotation).multiplyScalar(scale).add(sugar.position);
     water.position.lerpVectors(from,to,arrive);water.position.z+=.5*Math.sin(Math.PI*arrive);
     water.rotation.set(.4*(1-arrive),0,1.6*(1-arrive));water.scale.setScalar(scale*S(31.6,32.5,t));
     for(const h of hydrogens)h.scale.setScalar(.082*(1-S(33.7,34.5,t)));
     bridge(anchor,joint,1-cut);newBond(points[kind.joint],site,S(33.8,34.4,t));
     return [[kind.name,sugar.getWorldPosition(V())],['Água',water.getWorldPosition(V())]];
   }
 };
}
