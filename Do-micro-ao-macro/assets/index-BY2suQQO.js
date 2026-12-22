(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Lo="175",gh=0,nc=1,vh=2,yl=1,_h=2,Hn=3,$n=0,Ze=1,_e=2,qn=0,ns=1,Ut=2,ic=3,sc=4,xh=5,wi=100,Mh=101,yh=102,wh=103,Sh=104,bh=200,Th=201,Eh=202,Ah=203,Fa=204,Ba=205,Ch=206,Ph=207,Rh=208,Dh=209,Ih=210,Lh=211,Uh=212,Nh=213,Oh=214,za=0,Va=1,ka=2,as=3,Ga=4,Ha=5,Wa=6,Xa=7,wl=0,Fh=1,Bh=2,ci=0,zh=1,Vh=2,kh=3,Sl=4,Gh=5,Hh=6,Wh=7,bl=300,os=301,cs=302,qa=303,Ya=304,qr=306,tn=1e3,bi=1001,Za=1002,dn=1003,Xh=1004,Js=1005,Dn=1006,na=1007,Ti=1008,Jn=1009,Tl=1010,El=1011,Gs=1012,Uo=1013,Ai=1014,In=1015,Yn=1016,No=1017,Oo=1018,Hs=1020,Al=35902,Cl=1021,Pl=1022,En=1023,Rl=1024,Dl=1025,Ws=1026,Xs=1027,Fo=1028,Bo=1029,Il=1030,zo=1031,Vo=1033,Rr=33776,Dr=33777,Ir=33778,Lr=33779,ja=35840,$a=35841,Ja=35842,Ka=35843,Qa=36196,to=37492,eo=37496,no=37808,io=37809,so=37810,ro=37811,ao=37812,oo=37813,co=37814,lo=37815,ho=37816,uo=37817,fo=37818,po=37819,mo=37820,go=37821,Ur=36492,vo=36494,_o=36495,Ll=36283,xo=36284,Mo=36285,yo=36286,qh=3200,Yh=3201,Ul=0,Zh=1,ai="",Le="srgb",ls="srgb-linear",Br="linear",ye="srgb",Ni=7680,rc=519,jh=512,$h=513,Jh=514,Nl=515,Kh=516,Qh=517,tu=518,eu=519,wo=35044,ac="300 es",Wn=2e3,zr=2001;class gs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let oc=1234567;const Os=Math.PI/180,qs=180/Math.PI;function Ln(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Xe[i&255]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]+"-"+Xe[t&255]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[e&63|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[n&255]+Xe[n>>8&255]+Xe[n>>16&255]+Xe[n>>24&255]).toLowerCase()}function se(i,t,e){return Math.max(t,Math.min(e,i))}function ko(i,t){return(i%t+t)%t}function nu(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function iu(i,t,e){return i!==t?(e-i)/(t-i):0}function Fs(i,t,e){return(1-e)*i+e*t}function su(i,t,e,n){return Fs(i,t,1-Math.exp(-e*n))}function ru(i,t=1){return t-Math.abs(ko(i,t*2)-t)}function au(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function ou(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function cu(i,t){return i+Math.floor(Math.random()*(t-i+1))}function lu(i,t){return i+Math.random()*(t-i)}function hu(i){return i*(.5-Math.random())}function uu(i){i!==void 0&&(oc=i);let t=oc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function du(i){return i*Os}function fu(i){return i*qs}function pu(i){return(i&i-1)===0&&i!==0}function mu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function gu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function vu(i,t,e,n,s){const r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),p=a((t-n)/2),f=r((n-t)/2),g=a((n-t)/2);switch(s){case"XYX":i.set(o*h,c*u,c*p,o*l);break;case"YZY":i.set(c*p,o*h,c*u,o*l);break;case"ZXZ":i.set(c*u,c*p,o*h,o*l);break;case"XZX":i.set(o*h,c*g,c*f,o*l);break;case"YXY":i.set(c*f,o*h,c*g,o*l);break;case"ZYZ":i.set(c*g,c*f,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Tn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function xe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Ol={DEG2RAD:Os,RAD2DEG:qs,generateUUID:Ln,clamp:se,euclideanModulo:ko,mapLinear:nu,inverseLerp:iu,lerp:Fs,damp:su,pingpong:ru,smoothstep:au,smootherstep:ou,randInt:cu,randFloat:lu,randFloatSpread:hu,seededRandom:uu,degToRad:du,radToDeg:fu,isPowerOfTwo:pu,ceilPowerOfTwo:mu,floorPowerOfTwo:gu,setQuaternionFromProperEuler:vu,normalize:xe,denormalize:Tn};class rt{constructor(t=0,e=0){rt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class te{constructor(t,e,n,s,r,a,o,c,l){te.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],p=n[2],f=n[5],g=n[8],v=s[0],m=s[3],d=s[6],x=s[1],M=s[4],_=s[7],C=s[2],E=s[5],w=s[8];return r[0]=a*v+o*x+c*C,r[3]=a*m+o*M+c*E,r[6]=a*d+o*_+c*w,r[1]=l*v+h*x+u*C,r[4]=l*m+h*M+u*E,r[7]=l*d+h*_+u*w,r[2]=p*v+f*x+g*C,r[5]=p*m+f*M+g*E,r[8]=p*d+f*_+g*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,p=o*c-h*r,f=l*r-a*c,g=e*u+n*p+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=u*v,t[1]=(s*l-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=p*v,t[4]=(h*e-s*c)*v,t[5]=(s*r-o*e)*v,t[6]=f*v,t[7]=(n*c-l*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ia.makeScale(t,e)),this}rotate(t){return this.premultiply(ia.makeRotation(-t)),this}translate(t,e){return this.premultiply(ia.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const ia=new te;function Fl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Vr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function _u(){const i=Vr("canvas");return i.style.display="block",i}const cc={};function Nr(i){i in cc||(cc[i]=!0,console.warn(i))}function xu(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Mu(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function yu(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const lc=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hc=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function wu(){const i={enabled:!0,workingColorSpace:ls,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ye&&(s.r=Zn(s.r),s.g=Zn(s.g),s.b=Zn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ye&&(s.r=is(s.r),s.g=is(s.g),s.b=is(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ai?Br:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ls]:{primaries:t,whitePoint:n,transfer:Br,toXYZ:lc,fromXYZ:hc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:t,whitePoint:n,transfer:ye,toXYZ:lc,fromXYZ:hc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}}),i}const ue=wu();function Zn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function is(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Oi;class Su{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Oi===void 0&&(Oi=Vr("canvas")),Oi.width=t.width,Oi.height=t.height;const s=Oi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Oi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Vr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Zn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Zn(e[n]/255)*255):e[n]=Zn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let bu=0;class Go{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:bu++}),this.uuid=Ln(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(sa(s[a].image)):r.push(sa(s[a]))}else r=sa(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function sa(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Su.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Tu=0;class je extends gs{constructor(t=je.DEFAULT_IMAGE,e=je.DEFAULT_MAPPING,n=bi,s=bi,r=Dn,a=Ti,o=En,c=Jn,l=je.DEFAULT_ANISOTROPY,h=ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tu++}),this.uuid=Ln(),this.name="",this.source=new Go(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case tn:t.x=t.x-Math.floor(t.x);break;case bi:t.x=t.x<0?0:1;break;case Za:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case tn:t.y=t.y-Math.floor(t.y);break;case bi:t.y=t.y<0?0:1;break;case Za:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}je.DEFAULT_IMAGE=null;je.DEFAULT_MAPPING=bl;je.DEFAULT_ANISOTROPY=1;class we{constructor(t=0,e=0,n=0,s=1){we.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const c=t.elements,l=c[0],h=c[4],u=c[8],p=c[1],f=c[5],g=c[9],v=c[2],m=c[6],d=c[10];if(Math.abs(h-p)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(l+1)/2,_=(f+1)/2,C=(d+1)/2,E=(h+p)/4,w=(u+v)/4,A=(g+m)/4;return M>_&&M>C?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=E/n,r=w/n):_>C?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=E/s,r=A/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=w/r,s=A/r),this.set(n,s,r,e),this}let x=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(p-h)*(p-h));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(u-v)/x,this.z=(p-h)/x,this.w=Math.acos((l+f+d-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this.w=se(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this.w=se(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Eu extends gs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new we(0,0,t,e),this.scissorTest=!1,this.viewport=new we(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Dn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new je(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Go(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class An extends Eu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Bl extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=dn,this.minFilter=dn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Au extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=dn,this.minFilter=dn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vs{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const p=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=p,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(u!==v||c!==p||l!==f||h!==g){let m=1-o;const d=c*p+l*f+h*g+u*v,x=d>=0?1:-1,M=1-d*d;if(M>Number.EPSILON){const C=Math.sqrt(M),E=Math.atan2(C,d*x);m=Math.sin(m*E)/C,o=Math.sin(o*E)/C}const _=o*x;if(c=c*m+p*_,l=l*m+f*_,h=h*m+g*_,u=u*m+v*_,m===1-o){const C=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=C,l*=C,h*=C,u*=C}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],p=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+c*f-l*p,t[e+1]=c*g+h*p+l*u-o*f,t[e+2]=l*g+h*f+o*p-c*u,t[e+3]=h*g-o*u-c*p-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),p=c(n/2),f=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=p*h*u+l*f*g,this._y=l*f*u-p*h*g,this._z=l*h*g+p*f*u,this._w=l*h*u-p*f*g;break;case"YXZ":this._x=p*h*u+l*f*g,this._y=l*f*u-p*h*g,this._z=l*h*g-p*f*u,this._w=l*h*u+p*f*g;break;case"ZXY":this._x=p*h*u-l*f*g,this._y=l*f*u+p*h*g,this._z=l*h*g+p*f*u,this._w=l*h*u-p*f*g;break;case"ZYX":this._x=p*h*u-l*f*g,this._y=l*f*u+p*h*g,this._z=l*h*g-p*f*u,this._w=l*h*u+p*f*g;break;case"YZX":this._x=p*h*u+l*f*g,this._y=l*f*u+p*h*g,this._z=l*h*g-p*f*u,this._w=l*h*u-p*f*g;break;case"XZY":this._x=p*h*u-l*f*g,this._y=l*f*u-p*h*g,this._z=l*h*g+p*f*u,this._w=l*h*u+p*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],p=n+o+u;if(p>0){const f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(se(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const c=1-o*o;if(c<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-e)*h)/l,p=Math.sin(e*h)/l;return this._w=a*u+this._w*p,this._x=n*u+this._x*p,this._y=s*u+this._y*p,this._z=r*u+this._z*p,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class S{constructor(t=0,e=0,n=0){S.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(uc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(uc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ra.copy(this).projectOnVector(t),this.sub(ra)}reflect(t){return this.sub(ra.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ra=new S,uc=new vs;class Ri{constructor(t=new S(1/0,1/0,1/0),e=new S(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,wn):wn.fromBufferAttribute(r,a),wn.applyMatrix4(t.matrixWorld),this.expandByPoint(wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ks.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ks.copy(n.boundingBox)),Ks.applyMatrix4(t.matrixWorld),this.union(Ks)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,wn),wn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ys),Qs.subVectors(this.max,ys),Fi.subVectors(t.a,ys),Bi.subVectors(t.b,ys),zi.subVectors(t.c,ys),Qn.subVectors(Bi,Fi),ti.subVectors(zi,Bi),fi.subVectors(Fi,zi);let e=[0,-Qn.z,Qn.y,0,-ti.z,ti.y,0,-fi.z,fi.y,Qn.z,0,-Qn.x,ti.z,0,-ti.x,fi.z,0,-fi.x,-Qn.y,Qn.x,0,-ti.y,ti.x,0,-fi.y,fi.x,0];return!aa(e,Fi,Bi,zi,Qs)||(e=[1,0,0,0,1,0,0,0,1],!aa(e,Fi,Bi,zi,Qs))?!1:(tr.crossVectors(Qn,ti),e=[tr.x,tr.y,tr.z],aa(e,Fi,Bi,zi,Qs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Bn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Bn=[new S,new S,new S,new S,new S,new S,new S,new S],wn=new S,Ks=new Ri,Fi=new S,Bi=new S,zi=new S,Qn=new S,ti=new S,fi=new S,ys=new S,Qs=new S,tr=new S,pi=new S;function aa(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){pi.fromArray(i,r);const o=s.x*Math.abs(pi.x)+s.y*Math.abs(pi.y)+s.z*Math.abs(pi.z),c=t.dot(pi),l=e.dot(pi),h=n.dot(pi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const Cu=new Ri,ws=new S,oa=new S;class Di{constructor(t=new S,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Cu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ws.subVectors(t,this.center);const e=ws.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ws,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oa.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ws.copy(t.center).add(oa)),this.expandByPoint(ws.copy(t.center).sub(oa))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const zn=new S,ca=new S,er=new S,ei=new S,la=new S,nr=new S,ha=new S;class Yr{constructor(t=new S,e=new S(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(zn.copy(this.origin).addScaledVector(this.direction,e),zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ca.copy(t).add(e).multiplyScalar(.5),er.copy(e).sub(t).normalize(),ei.copy(this.origin).sub(ca);const r=t.distanceTo(e)*.5,a=-this.direction.dot(er),o=ei.dot(this.direction),c=-ei.dot(er),l=ei.lengthSq(),h=Math.abs(1-a*a);let u,p,f,g;if(h>0)if(u=a*c-o,p=a*o-c,g=r*h,u>=0)if(p>=-g)if(p<=g){const v=1/h;u*=v,p*=v,f=u*(u+a*p+2*o)+p*(a*u+p+2*c)+l}else p=r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*c)+l;else p=-r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*c)+l;else p<=-g?(u=Math.max(0,-(-a*r+o)),p=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+p*(p+2*c)+l):p<=g?(u=0,p=Math.min(Math.max(-r,-c),r),f=p*(p+2*c)+l):(u=Math.max(0,-(a*r+o)),p=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+p*(p+2*c)+l);else p=a>0?-r:r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ca).addScaledVector(er,p),f}intersectSphere(t,e){zn.subVectors(t.center,this.origin);const n=zn.dot(this.direction),s=zn.dot(zn)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return l>=0?(n=(t.min.x-p.x)*l,s=(t.max.x-p.x)*l):(n=(t.max.x-p.x)*l,s=(t.min.x-p.x)*l),h>=0?(r=(t.min.y-p.y)*h,a=(t.max.y-p.y)*h):(r=(t.max.y-p.y)*h,a=(t.min.y-p.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-p.z)*u,c=(t.max.z-p.z)*u):(o=(t.max.z-p.z)*u,c=(t.min.z-p.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,zn)!==null}intersectTriangle(t,e,n,s,r){la.subVectors(e,t),nr.subVectors(n,t),ha.crossVectors(la,nr);let a=this.direction.dot(ha),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ei.subVectors(this.origin,t);const c=o*this.direction.dot(nr.crossVectors(ei,nr));if(c<0)return null;const l=o*this.direction.dot(la.cross(ei));if(l<0||c+l>a)return null;const h=-o*ei.dot(ha);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class pe{constructor(t,e,n,s,r,a,o,c,l,h,u,p,f,g,v,m){pe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,u,p,f,g,v,m)}set(t,e,n,s,r,a,o,c,l,h,u,p,f,g,v,m){const d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=h,d[10]=u,d[14]=p,d[3]=f,d[7]=g,d[11]=v,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new pe().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Vi.setFromMatrixColumn(t,0).length(),r=1/Vi.setFromMatrixColumn(t,1).length(),a=1/Vi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const p=a*h,f=a*u,g=o*h,v=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+g*l,e[5]=p-v*l,e[9]=-o*c,e[2]=v-p*l,e[6]=g+f*l,e[10]=a*c}else if(t.order==="YXZ"){const p=c*h,f=c*u,g=l*h,v=l*u;e[0]=p+v*o,e[4]=g*o-f,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=v+p*o,e[10]=a*c}else if(t.order==="ZXY"){const p=c*h,f=c*u,g=l*h,v=l*u;e[0]=p-v*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=v-p*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const p=a*h,f=a*u,g=o*h,v=o*u;e[0]=c*h,e[4]=g*l-f,e[8]=p*l+v,e[1]=c*u,e[5]=v*l+p,e[9]=f*l-g,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const p=a*c,f=a*l,g=o*c,v=o*l;e[0]=c*h,e[4]=v-p*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=f*u+g,e[10]=p-v*u}else if(t.order==="XZY"){const p=a*c,f=a*l,g=o*c,v=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=p*u+v,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=v*u+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Pu,t,Ru)}lookAt(t,e,n){const s=this.elements;return cn.subVectors(t,e),cn.lengthSq()===0&&(cn.z=1),cn.normalize(),ni.crossVectors(n,cn),ni.lengthSq()===0&&(Math.abs(n.z)===1?cn.x+=1e-4:cn.z+=1e-4,cn.normalize(),ni.crossVectors(n,cn)),ni.normalize(),ir.crossVectors(cn,ni),s[0]=ni.x,s[4]=ir.x,s[8]=cn.x,s[1]=ni.y,s[5]=ir.y,s[9]=cn.y,s[2]=ni.z,s[6]=ir.z,s[10]=cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],p=n[9],f=n[13],g=n[2],v=n[6],m=n[10],d=n[14],x=n[3],M=n[7],_=n[11],C=n[15],E=s[0],w=s[4],A=s[8],b=s[12],y=s[1],P=s[5],I=s[9],U=s[13],V=s[2],X=s[6],O=s[10],Z=s[14],B=s[3],J=s[7],$=s[11],ot=s[15];return r[0]=a*E+o*y+c*V+l*B,r[4]=a*w+o*P+c*X+l*J,r[8]=a*A+o*I+c*O+l*$,r[12]=a*b+o*U+c*Z+l*ot,r[1]=h*E+u*y+p*V+f*B,r[5]=h*w+u*P+p*X+f*J,r[9]=h*A+u*I+p*O+f*$,r[13]=h*b+u*U+p*Z+f*ot,r[2]=g*E+v*y+m*V+d*B,r[6]=g*w+v*P+m*X+d*J,r[10]=g*A+v*I+m*O+d*$,r[14]=g*b+v*U+m*Z+d*ot,r[3]=x*E+M*y+_*V+C*B,r[7]=x*w+M*P+_*X+C*J,r[11]=x*A+M*I+_*O+C*$,r[15]=x*b+M*U+_*Z+C*ot,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],p=t[10],f=t[14],g=t[3],v=t[7],m=t[11],d=t[15];return g*(+r*c*u-s*l*u-r*o*p+n*l*p+s*o*f-n*c*f)+v*(+e*c*f-e*l*p+r*a*p-s*a*f+s*l*h-r*c*h)+m*(+e*l*u-e*o*f-r*a*u+n*a*f+r*o*h-n*l*h)+d*(-s*o*h-e*c*u+e*o*p+s*a*u-n*a*p+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],p=t[10],f=t[11],g=t[12],v=t[13],m=t[14],d=t[15],x=u*m*l-v*p*l+v*c*f-o*m*f-u*c*d+o*p*d,M=g*p*l-h*m*l-g*c*f+a*m*f+h*c*d-a*p*d,_=h*v*l-g*u*l+g*o*f-a*v*f-h*o*d+a*u*d,C=g*u*c-h*v*c-g*o*p+a*v*p+h*o*m-a*u*m,E=e*x+n*M+s*_+r*C;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/E;return t[0]=x*w,t[1]=(v*p*r-u*m*r-v*s*f+n*m*f+u*s*d-n*p*d)*w,t[2]=(o*m*r-v*c*r+v*s*l-n*m*l-o*s*d+n*c*d)*w,t[3]=(u*c*r-o*p*r-u*s*l+n*p*l+o*s*f-n*c*f)*w,t[4]=M*w,t[5]=(h*m*r-g*p*r+g*s*f-e*m*f-h*s*d+e*p*d)*w,t[6]=(g*c*r-a*m*r-g*s*l+e*m*l+a*s*d-e*c*d)*w,t[7]=(a*p*r-h*c*r+h*s*l-e*p*l-a*s*f+e*c*f)*w,t[8]=_*w,t[9]=(g*u*r-h*v*r-g*n*f+e*v*f+h*n*d-e*u*d)*w,t[10]=(a*v*r-g*o*r+g*n*l-e*v*l-a*n*d+e*o*d)*w,t[11]=(h*o*r-a*u*r-h*n*l+e*u*l+a*n*f-e*o*f)*w,t[12]=C*w,t[13]=(h*v*s-g*u*s+g*n*p-e*v*p-h*n*m+e*u*m)*w,t[14]=(g*o*s-a*v*s-g*n*c+e*v*c+a*n*m-e*o*m)*w,t[15]=(a*u*s-h*o*s+h*n*c-e*u*c-a*n*p+e*o*p)*w,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,u=o+o,p=r*l,f=r*h,g=r*u,v=a*h,m=a*u,d=o*u,x=c*l,M=c*h,_=c*u,C=n.x,E=n.y,w=n.z;return s[0]=(1-(v+d))*C,s[1]=(f+_)*C,s[2]=(g-M)*C,s[3]=0,s[4]=(f-_)*E,s[5]=(1-(p+d))*E,s[6]=(m+x)*E,s[7]=0,s[8]=(g+M)*w,s[9]=(m-x)*w,s[10]=(1-(p+v))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=Vi.set(s[0],s[1],s[2]).length();const a=Vi.set(s[4],s[5],s[6]).length(),o=Vi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Sn.copy(this);const l=1/r,h=1/a,u=1/o;return Sn.elements[0]*=l,Sn.elements[1]*=l,Sn.elements[2]*=l,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=u,Sn.elements[9]*=u,Sn.elements[10]*=u,e.setFromRotationMatrix(Sn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Wn){const c=this.elements,l=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),p=(n+s)/(n-s);let f,g;if(o===Wn)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===zr)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Wn){const c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(a-r),p=(e+t)*l,f=(n+s)*h;let g,v;if(o===Wn)g=(a+r)*u,v=-2*u;else if(o===zr)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-p,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Vi=new S,Sn=new pe,Pu=new S(0,0,0),Ru=new S(1,1,1),ni=new S,ir=new S,cn=new S,dc=new pe,fc=new vs;class Nn{constructor(t=0,e=0,n=0,s=Nn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],p=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-se(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(se(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-se(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(se(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return dc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fc.setFromEuler(this),this.setFromQuaternion(fc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Nn.DEFAULT_ORDER="XYZ";class Ho{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Du=0;const pc=new S,ki=new vs,Vn=new pe,sr=new S,Ss=new S,Iu=new S,Lu=new vs,mc=new S(1,0,0),gc=new S(0,1,0),vc=new S(0,0,1),_c={type:"added"},Uu={type:"removed"},Gi={type:"childadded",child:null},ua={type:"childremoved",child:null};class Ce extends gs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=Ln(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ce.DEFAULT_UP.clone();const t=new S,e=new Nn,n=new vs,s=new S(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new pe},normalMatrix:{value:new te}}),this.matrix=new pe,this.matrixWorld=new pe,this.matrixAutoUpdate=Ce.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ce.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ho,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ki.setFromAxisAngle(t,e),this.quaternion.multiply(ki),this}rotateOnWorldAxis(t,e){return ki.setFromAxisAngle(t,e),this.quaternion.premultiply(ki),this}rotateX(t){return this.rotateOnAxis(mc,t)}rotateY(t){return this.rotateOnAxis(gc,t)}rotateZ(t){return this.rotateOnAxis(vc,t)}translateOnAxis(t,e){return pc.copy(t).applyQuaternion(this.quaternion),this.position.add(pc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(mc,t)}translateY(t){return this.translateOnAxis(gc,t)}translateZ(t){return this.translateOnAxis(vc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?sr.copy(t):sr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ss.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Ss,sr,this.up):Vn.lookAt(sr,Ss,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),ki.setFromRotationMatrix(Vn),this.quaternion.premultiply(ki.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(_c),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Uu),ua.child=t,this.dispatchEvent(ua),ua.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(_c),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,t,Iu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,Lu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),p=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),p.length>0&&(n.skeletons=p),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}Ce.DEFAULT_UP=new S(0,1,0);Ce.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ce.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const bn=new S,kn=new S,da=new S,Gn=new S,Hi=new S,Wi=new S,xc=new S,fa=new S,pa=new S,ma=new S,ga=new we,va=new we,_a=new we;class xn{constructor(t=new S,e=new S,n=new S){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),bn.subVectors(t,e),s.cross(bn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){bn.subVectors(s,e),kn.subVectors(n,e),da.subVectors(t,e);const a=bn.dot(bn),o=bn.dot(kn),c=bn.dot(da),l=kn.dot(kn),h=kn.dot(da),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;const p=1/u,f=(l*c-o*h)*p,g=(a*h-o*c)*p;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,Gn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Gn.x),c.addScaledVector(a,Gn.y),c.addScaledVector(o,Gn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return ga.setScalar(0),va.setScalar(0),_a.setScalar(0),ga.fromBufferAttribute(t,e),va.fromBufferAttribute(t,n),_a.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(ga,r.x),a.addScaledVector(va,r.y),a.addScaledVector(_a,r.z),a}static isFrontFacing(t,e,n,s){return bn.subVectors(n,e),kn.subVectors(t,e),bn.cross(kn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return bn.subVectors(this.c,this.b),kn.subVectors(this.a,this.b),bn.cross(kn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return xn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return xn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return xn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return xn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return xn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;Hi.subVectors(s,n),Wi.subVectors(r,n),fa.subVectors(t,n);const c=Hi.dot(fa),l=Wi.dot(fa);if(c<=0&&l<=0)return e.copy(n);pa.subVectors(t,s);const h=Hi.dot(pa),u=Wi.dot(pa);if(h>=0&&u<=h)return e.copy(s);const p=c*u-h*l;if(p<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(n).addScaledVector(Hi,a);ma.subVectors(t,r);const f=Hi.dot(ma),g=Wi.dot(ma);if(g>=0&&f<=g)return e.copy(r);const v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return o=l/(l-g),e.copy(n).addScaledVector(Wi,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return xc.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(xc,o);const d=1/(m+v+p);return a=v*d,o=p*d,e.copy(n).addScaledVector(Hi,a).addScaledVector(Wi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const zl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},rr={h:0,s:0,l:0};function xa(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class pt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ue.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ue.workingColorSpace){return this.r=t,this.g=e,this.b=n,ue.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ue.workingColorSpace){if(t=ko(t,1),e=se(e,0,1),n=se(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=xa(a,r,t+1/3),this.g=xa(a,r,t),this.b=xa(a,r,t-1/3)}return ue.toWorkingColorSpace(this,s),this}setStyle(t,e=Le){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){const n=zl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Zn(t.r),this.g=Zn(t.g),this.b=Zn(t.b),this}copyLinearToSRGB(t){return this.r=is(t.r),this.g=is(t.g),this.b=is(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return ue.fromWorkingColorSpace(qe.copy(this),t),Math.round(se(qe.r*255,0,255))*65536+Math.round(se(qe.g*255,0,255))*256+Math.round(se(qe.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ue.workingColorSpace){ue.fromWorkingColorSpace(qe.copy(this),e);const n=qe.r,s=qe.g,r=qe.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ue.workingColorSpace){return ue.fromWorkingColorSpace(qe.copy(this),e),t.r=qe.r,t.g=qe.g,t.b=qe.b,t}getStyle(t=Le){ue.fromWorkingColorSpace(qe.copy(this),t);const e=qe.r,n=qe.g,s=qe.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ii),this.setHSL(ii.h+t,ii.s+e,ii.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ii),t.getHSL(rr);const n=Fs(ii.h,rr.h,e),s=Fs(ii.s,rr.s,e),r=Fs(ii.l,rr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const qe=new pt;pt.NAMES=zl;let Nu=0;class li extends gs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nu++}),this.uuid=Ln(),this.name="",this.type="Material",this.blending=ns,this.side=$n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Fa,this.blendDst=Ba,this.blendEquation=wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pt(0,0,0),this.blendAlpha=0,this.depthFunc=as,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=rc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ni,this.stencilZFail=Ni,this.stencilZPass=Ni,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ns&&(n.blending=this.blending),this.side!==$n&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Fa&&(n.blendSrc=this.blendSrc),this.blendDst!==Ba&&(n.blendDst=this.blendDst),this.blendEquation!==wi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==as&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==rc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ni&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ni&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ni&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class le extends li{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=wl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Fe=new S,ar=new rt;let Ou=0;class Wt{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ou++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wo,this.updateRanges=[],this.gpuType=In,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ar.fromBufferAttribute(this,e),ar.applyMatrix3(t),this.setXY(e,ar.x,ar.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix3(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix4(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyNormalMatrix(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.transformDirection(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=xe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Tn(e,this.array)),e}setX(t,e){return this.normalized&&(e=xe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Tn(e,this.array)),e}setY(t,e){return this.normalized&&(e=xe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Tn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=xe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Tn(e,this.array)),e}setW(t,e){return this.normalized&&(e=xe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array),s=xe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array),s=xe(s,this.array),r=xe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==wo&&(t.usage=this.usage),t}}class Vl extends Wt{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class kl extends Wt{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ee extends Wt{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Fu=0;const _n=new pe,Ma=new Ce,Xi=new S,ln=new Ri,bs=new Ri,Ge=new S;class ne extends gs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fu++}),this.uuid=Ln(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Fl(t)?kl:Vl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new te().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return _n.makeRotationFromQuaternion(t),this.applyMatrix4(_n),this}rotateX(t){return _n.makeRotationX(t),this.applyMatrix4(_n),this}rotateY(t){return _n.makeRotationY(t),this.applyMatrix4(_n),this}rotateZ(t){return _n.makeRotationZ(t),this.applyMatrix4(_n),this}translate(t,e,n){return _n.makeTranslation(t,e,n),this.applyMatrix4(_n),this}scale(t,e,n){return _n.makeScale(t,e,n),this.applyMatrix4(_n),this}lookAt(t){return Ma.lookAt(t),Ma.updateMatrix(),this.applyMatrix4(Ma.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xi).negate(),this.translate(Xi.x,Xi.y,Xi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ee(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ri);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new S(-1/0,-1/0,-1/0),new S(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Ge.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Ge),Ge.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Ge)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Di);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new S,1/0);return}if(t){const n=this.boundingSphere.center;if(ln.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];bs.setFromBufferAttribute(o),this.morphTargetsRelative?(Ge.addVectors(ln.min,bs.min),ln.expandByPoint(Ge),Ge.addVectors(ln.max,bs.max),ln.expandByPoint(Ge)):(ln.expandByPoint(bs.min),ln.expandByPoint(bs.max))}ln.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ge.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ge));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Ge.fromBufferAttribute(o,l),c&&(Xi.fromBufferAttribute(t,l),Ge.add(Xi)),s=Math.max(s,n.distanceToSquared(Ge))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Wt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let A=0;A<n.count;A++)o[A]=new S,c[A]=new S;const l=new S,h=new S,u=new S,p=new rt,f=new rt,g=new rt,v=new S,m=new S;function d(A,b,y){l.fromBufferAttribute(n,A),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,y),p.fromBufferAttribute(r,A),f.fromBufferAttribute(r,b),g.fromBufferAttribute(r,y),h.sub(l),u.sub(l),f.sub(p),g.sub(p);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(P),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(P),o[A].add(v),o[b].add(v),o[y].add(v),c[A].add(m),c[b].add(m),c[y].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let A=0,b=x.length;A<b;++A){const y=x[A],P=y.start,I=y.count;for(let U=P,V=P+I;U<V;U+=3)d(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const M=new S,_=new S,C=new S,E=new S;function w(A){C.fromBufferAttribute(s,A),E.copy(C);const b=o[A];M.copy(b),M.sub(C.multiplyScalar(C.dot(b))).normalize(),_.crossVectors(E,b);const P=_.dot(c[A])<0?-1:1;a.setXYZW(A,M.x,M.y,M.z,P)}for(let A=0,b=x.length;A<b;++A){const y=x[A],P=y.start,I=y.count;for(let U=P,V=P+I;U<V;U+=3)w(t.getX(U+0)),w(t.getX(U+1)),w(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Wt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let p=0,f=n.count;p<f;p++)n.setXYZ(p,0,0,0);const s=new S,r=new S,a=new S,o=new S,c=new S,l=new S,h=new S,u=new S;if(t)for(let p=0,f=t.count;p<f;p+=3){const g=t.getX(p+0),v=t.getX(p+1),m=t.getX(p+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let p=0,f=e.count;p<f;p+=3)s.fromBufferAttribute(e,p+0),r.fromBufferAttribute(e,p+1),a.fromBufferAttribute(e,p+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(p+0,h.x,h.y,h.z),n.setXYZ(p+1,h.x,h.y,h.z),n.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ge.fromBufferAttribute(t,e),Ge.normalize(),t.setXYZ(e,Ge.x,Ge.y,Ge.z)}toNonIndexed(){function t(o,c){const l=o.array,h=o.itemSize,u=o.normalized,p=new l.constructor(c.length*h);let f=0,g=0;for(let v=0,m=c.length;v<m;v++){o.isInterleavedBufferAttribute?f=c[v]*o.data.stride+o.offset:f=c[v]*h;for(let d=0;d<h;d++)p[g++]=l[f++]}return new Wt(p,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ne,n=this.index.array,s=this.attributes;for(const o in s){const c=s[o],l=t(c,n);e.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){const p=l[h],f=t(p,n);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,p=l.length;u<p;u++){const f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],u=r[l];for(let p=0,f=u.length;p<f;p++)h.push(u[p].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,h=a.length;l<h;l++){const u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Mc=new pe,mi=new Yr,or=new Di,yc=new S,cr=new S,lr=new S,hr=new S,ya=new S,ur=new S,wc=new S,dr=new S;class N extends Ce{constructor(t=new ne,e=new le){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){ur.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=o[c],u=r[c];h!==0&&(ya.fromBufferAttribute(u,t),a?ur.addScaledVector(ya,h):ur.addScaledVector(ya.sub(e),h))}e.add(ur)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),or.copy(n.boundingSphere),or.applyMatrix4(r),mi.copy(t.ray).recast(t.near),!(or.containsPoint(mi.origin)===!1&&(mi.intersectSphere(or,yc)===null||mi.origin.distanceToSquared(yc)>(t.far-t.near)**2))&&(Mc.copy(r).invert(),mi.copy(t.ray).applyMatrix4(Mc),!(n.boundingBox!==null&&mi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,p=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=p.length;g<v;g++){const m=p[g],d=a[m.materialIndex],x=Math.max(m.start,f.start),M=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let _=x,C=M;_<C;_+=3){const E=o.getX(_),w=o.getX(_+1),A=o.getX(_+2);s=fr(this,d,t,n,l,h,u,E,w,A),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,d=v;m<d;m+=3){const x=o.getX(m),M=o.getX(m+1),_=o.getX(m+2);s=fr(this,a,t,n,l,h,u,x,M,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,v=p.length;g<v;g++){const m=p[g],d=a[m.materialIndex],x=Math.max(m.start,f.start),M=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let _=x,C=M;_<C;_+=3){const E=_,w=_+1,A=_+2;s=fr(this,d,t,n,l,h,u,E,w,A),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=g,d=v;m<d;m+=3){const x=m,M=m+1,_=m+2;s=fr(this,a,t,n,l,h,u,x,M,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Bu(i,t,e,n,s,r,a,o){let c;if(t.side===Ze?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===$n,o),c===null)return null;dr.copy(o),dr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(dr);return l<e.near||l>e.far?null:{distance:l,point:dr.clone(),object:i}}function fr(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,cr),i.getVertexPosition(c,lr),i.getVertexPosition(l,hr);const h=Bu(i,t,e,n,cr,lr,hr,wc);if(h){const u=new S;xn.getBarycoord(wc,cr,lr,hr,u),s&&(h.uv=xn.getInterpolatedAttribute(s,o,c,l,u,new rt)),r&&(h.uv1=xn.getInterpolatedAttribute(r,o,c,l,u,new rt)),a&&(h.normal=xn.getInterpolatedAttribute(a,o,c,l,u,new S),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const p={a:o,b:c,c:l,normal:new S,materialIndex:0};xn.getNormal(cr,lr,hr,p.normal),h.face=p,h.barycoord=u}return h}class Mn extends ne{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],h=[],u=[];let p=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ee(l,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(u,2));function g(v,m,d,x,M,_,C,E,w,A,b){const y=_/w,P=C/A,I=_/2,U=C/2,V=E/2,X=w+1,O=A+1;let Z=0,B=0;const J=new S;for(let $=0;$<O;$++){const ot=$*P-U;for(let yt=0;yt<X;yt++){const Ot=yt*y-I;J[v]=Ot*x,J[m]=ot*M,J[d]=V,l.push(J.x,J.y,J.z),J[v]=0,J[m]=0,J[d]=E>0?1:-1,h.push(J.x,J.y,J.z),u.push(yt/w),u.push(1-$/A),Z+=1}}for(let $=0;$<A;$++)for(let ot=0;ot<w;ot++){const yt=p+ot+X*$,Ot=p+ot+X*($+1),z=p+(ot+1)+X*($+1),F=p+(ot+1)+X*$;c.push(yt,Ot,F),c.push(Ot,z,F),B+=6}o.addGroup(f,B,b),f+=B,p+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function hs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Qe(i){const t={};for(let e=0;e<i.length;e++){const n=hs(i[e]);for(const s in n)t[s]=n[s]}return t}function zu(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Gl(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ue.workingColorSpace}const kr={clone:hs,merge:Qe};var Vu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ku=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Se extends li{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vu,this.fragmentShader=ku,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=hs(t.uniforms),this.uniformsGroups=zu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Hl extends Ce{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new pe,this.projectionMatrix=new pe,this.projectionMatrixInverse=new pe,this.coordinateSystem=Wn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const si=new S,Sc=new rt,bc=new rt;class un extends Hl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=qs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Os*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return qs*2*Math.atan(Math.tan(Os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(si.x,si.y).multiplyScalar(-t/si.z),si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(si.x,si.y).multiplyScalar(-t/si.z)}getViewSize(t,e){return this.getViewBounds(t,Sc,bc),e.subVectors(bc,Sc)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Os*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const qi=-90,Yi=1;class Gu extends Ce{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new un(qi,Yi,t,e);s.layers=this.layers,this.add(s);const r=new un(qi,Yi,t,e);r.layers=this.layers,this.add(r);const a=new un(qi,Yi,t,e);a.layers=this.layers,this.add(a);const o=new un(qi,Yi,t,e);o.layers=this.layers,this.add(o);const c=new un(qi,Yi,t,e);c.layers=this.layers,this.add(c);const l=new un(qi,Yi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(const l of e)this.remove(l);if(t===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===zr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,h]=this.children,u=t.getRenderTarget(),p=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,p,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Wl extends je{constructor(t=[],e=os,n,s,r,a,o,c,l,h){super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Hu extends An{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Wl(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Dn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Mn(5,5,5),r=new Se({name:"CubemapFromEquirect",uniforms:hs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ze,blending:qn});r.uniforms.tEquirect.value=e;const a=new N(s,r),o=e.minFilter;return e.minFilter===Ti&&(e.minFilter=Dn),new Gu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}class At extends Ce{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Wu={type:"move"};class wa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new At,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new At,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new S,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new S),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new At,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new S,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new S),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),d=this._getHandJoint(l,v);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],p=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&p>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&p<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Wu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new At;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Wo{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new pt(t),this.density=e}clone(){return new Wo(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Tc extends Ce{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nn,this.environmentIntensity=1,this.environmentRotation=new Nn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Xu{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=wo,this.updateRanges=[],this.version=0,this.uuid=Ln()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ke=new S;class Gr{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix4(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyNormalMatrix(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.transformDirection(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=xe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=xe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=xe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=xe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=xe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Tn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Tn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Tn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Tn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array),s=xe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=xe(e,this.array),n=xe(n,this.array),s=xe(s,this.array),r=xe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Wt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Gr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class de extends li{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new pt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Zi;const Ts=new S,ji=new S,$i=new S,Ji=new rt,Es=new rt,Xl=new pe,pr=new S,As=new S,mr=new S,Ec=new rt,Sa=new rt,Ac=new rt;class me extends Ce{constructor(t=new de){if(super(),this.isSprite=!0,this.type="Sprite",Zi===void 0){Zi=new ne;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Xu(e,5);Zi.setIndex([0,1,2,0,2,3]),Zi.setAttribute("position",new Gr(n,3,0,!1)),Zi.setAttribute("uv",new Gr(n,2,3,!1))}this.geometry=Zi,this.material=t,this.center=new rt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ji.setFromMatrixScale(this.matrixWorld),Xl.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),$i.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ji.multiplyScalar(-$i.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const a=this.center;gr(pr.set(-.5,-.5,0),$i,a,ji,s,r),gr(As.set(.5,-.5,0),$i,a,ji,s,r),gr(mr.set(.5,.5,0),$i,a,ji,s,r),Ec.set(0,0),Sa.set(1,0),Ac.set(1,1);let o=t.ray.intersectTriangle(pr,As,mr,!1,Ts);if(o===null&&(gr(As.set(-.5,.5,0),$i,a,ji,s,r),Sa.set(0,1),o=t.ray.intersectTriangle(pr,mr,As,!1,Ts),o===null))return;const c=t.ray.origin.distanceTo(Ts);c<t.near||c>t.far||e.push({distance:c,point:Ts.clone(),uv:xn.getInterpolation(Ts,pr,As,mr,Ec,Sa,Ac,new rt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function gr(i,t,e,n,s,r){Ji.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Es.x=r*Ji.x-s*Ji.y,Es.y=s*Ji.x+r*Ji.y):Es.copy(Ji),i.copy(t),i.x+=Es.x,i.y+=Es.y,i.applyMatrix4(Xl)}class qu extends je{constructor(t=null,e=1,n=1,s,r,a,o,c,l=dn,h=dn,u,p){super(null,a,o,c,l,h,s,r,u,p),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Cc extends Wt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ki=new pe,Pc=new pe,vr=[],Rc=new Ri,Yu=new pe,Cs=new N,Ps=new Di;class oi extends N{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Cc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Yu)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ri),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ki),Rc.copy(t.boundingBox).applyMatrix4(Ki),this.boundingBox.union(Rc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Di),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ki),Ps.copy(t.boundingSphere).applyMatrix4(Ki),this.boundingSphere.union(Ps)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Cs.geometry=this.geometry,Cs.material=this.material,Cs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ps.copy(this.boundingSphere),Ps.applyMatrix4(n),t.ray.intersectsSphere(Ps)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ki),Pc.multiplyMatrices(n,Ki),Cs.matrixWorld=Pc,Cs.raycast(t,vr);for(let a=0,o=vr.length;a<o;a++){const c=vr[a];c.instanceId=r,c.object=this,e.push(c)}vr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Cc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new qu(new Float32Array(s*this.count),s,this.count,Fo,In));const r=this.morphTexture.source.data.data;let a=0;for(let l=0;l<n.length;l++)a+=n[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=s*t;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const ba=new S,Zu=new S,ju=new te;class Mi{constructor(t=new S(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=ba.subVectors(n,e).cross(Zu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(ba),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ju.getNormalMatrix(t),s=this.coplanarPoint(ba).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const gi=new Di,_r=new S;class Xo{constructor(t=new Mi,e=new Mi,n=new Mi,s=new Mi,r=new Mi,a=new Mi){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn){const n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],c=s[3],l=s[4],h=s[5],u=s[6],p=s[7],f=s[8],g=s[9],v=s[10],m=s[11],d=s[12],x=s[13],M=s[14],_=s[15];if(n[0].setComponents(c-r,p-l,m-f,_-d).normalize(),n[1].setComponents(c+r,p+l,m+f,_+d).normalize(),n[2].setComponents(c+a,p+h,m+g,_+x).normalize(),n[3].setComponents(c-a,p-h,m-g,_-x).normalize(),n[4].setComponents(c-o,p-u,m-v,_-M).normalize(),e===Wn)n[5].setComponents(c+o,p+u,m+v,_+M).normalize();else if(e===zr)n[5].setComponents(o,u,v,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(t){return gi.center.set(0,0,0),gi.radius=.7071067811865476,gi.applyMatrix4(t.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(_r.x=s.normal.x>0?t.max.x:t.min.x,_r.y=s.normal.y>0?t.max.y:t.min.y,_r.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(_r)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class us extends li{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Hr=new S,Wr=new S,Dc=new pe,Rs=new Yr,xr=new Di,Ta=new S,Ic=new S;class qo extends Ce{constructor(t=new ne,e=new us){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Hr.fromBufferAttribute(e,s-1),Wr.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Hr.distanceTo(Wr);t.setAttribute("lineDistance",new ee(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xr.copy(n.boundingSphere),xr.applyMatrix4(s),xr.radius+=r,t.ray.intersectsSphere(xr)===!1)return;Dc.copy(s).invert(),Rs.copy(t.ray).applyMatrix4(Dc);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,p=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let v=f,m=g-1;v<m;v+=l){const d=h.getX(v),x=h.getX(v+1),M=Mr(this,t,Rs,c,d,x,v);M&&e.push(M)}if(this.isLineLoop){const v=h.getX(g-1),m=h.getX(f),d=Mr(this,t,Rs,c,v,m,g-1);d&&e.push(d)}}else{const f=Math.max(0,a.start),g=Math.min(p.count,a.start+a.count);for(let v=f,m=g-1;v<m;v+=l){const d=Mr(this,t,Rs,c,v,v+1,v);d&&e.push(d)}if(this.isLineLoop){const v=Mr(this,t,Rs,c,g-1,f,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Mr(i,t,e,n,s,r,a){const o=i.geometry.attributes.position;if(Hr.fromBufferAttribute(o,s),Wr.fromBufferAttribute(o,r),e.distanceSqToSegment(Hr,Wr,Ta,Ic)>n)return;Ta.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Ta);if(!(l<t.near||l>t.far))return{distance:l,point:Ic.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}const Lc=new S,Uc=new S;class So extends qo{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Lc.fromBufferAttribute(e,s),Uc.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Lc.distanceTo(Uc);t.setAttribute("lineDistance",new ee(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class fn extends li{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Nc=new pe,bo=new Yr,yr=new Di,wr=new S;class $e extends Ce{constructor(t=new ne,e=new fn){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yr.copy(n.boundingSphere),yr.applyMatrix4(s),yr.radius+=r,t.ray.intersectsSphere(yr)===!1)return;Nc.copy(s).invert(),bo.copy(t.ray).applyMatrix4(Nc);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,u=n.attributes.position;if(l!==null){const p=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let g=p,v=f;g<v;g++){const m=l.getX(g);wr.fromBufferAttribute(u,m),Oc(wr,m,c,s,t,e,this)}}else{const p=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=p,v=f;g<v;g++)wr.fromBufferAttribute(u,g),Oc(wr,g,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Oc(i,t,e,n,s,r,a){const o=bo.distanceSqToPoint(i);if(o<e){const c=new S;bo.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class en extends je{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ql extends je{constructor(t,e,n=Ai,s,r,a,o=dn,c=dn,l,h=Ws){if(h!==Ws&&h!==Xs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Go(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Fn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);const h=n[s],p=n[s+1]-h,f=(a-h)/p;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new rt:new S);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new S,s=[],r=[],a=[],o=new S,c=new pe;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new S)}r[0]=new S,a[0]=new S;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),p=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),p<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(se(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(se(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Yo extends Fn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new rt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),p=c-this.aX,f=l-this.aY;c=p*h-f*u+this.aX,l=p*u+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $u extends Yo{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Zo(){let i=0,t=0,e=0,n=0;function s(r,a,o,c){i=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let p=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;p*=h,f*=h,s(a,o,p,f)},calc:function(r){const a=r*r,o=a*r;return i+t*r+e*a+n*o}}}const Sr=new S,Ea=new Zo,Aa=new Zo,Ca=new Zo;class fe extends Fn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new S){const n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(Sr.subVectors(s[0],s[1]).add(s[0]),l=Sr);const u=s[o%r],p=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Sr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Sr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(p),f),m=Math.pow(p.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Ea.initNonuniformCatmullRom(l.x,u.x,p.x,h.x,g,v,m),Aa.initNonuniformCatmullRom(l.y,u.y,p.y,h.y,g,v,m),Ca.initNonuniformCatmullRom(l.z,u.z,p.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Ea.initCatmullRom(l.x,u.x,p.x,h.x,this.tension),Aa.initCatmullRom(l.y,u.y,p.y,h.y,this.tension),Ca.initCatmullRom(l.z,u.z,p.z,h.z,this.tension));return n.set(Ea.calc(c),Aa.calc(c),Ca.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new S().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Fc(i,t,e,n,s){const r=(n-t)*.5,a=(s-e)*.5,o=i*i,c=i*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*i+e}function Ju(i,t){const e=1-i;return e*e*t}function Ku(i,t){return 2*(1-i)*i*t}function Qu(i,t){return i*i*t}function Bs(i,t,e,n){return Ju(i,t)+Ku(i,e)+Qu(i,n)}function td(i,t){const e=1-i;return e*e*e*t}function ed(i,t){const e=1-i;return 3*e*e*i*t}function nd(i,t){return 3*(1-i)*i*i*t}function id(i,t){return i*i*i*t}function zs(i,t,e,n,s){return td(i,t)+ed(i,e)+nd(i,n)+id(i,s)}class Yl extends Fn{constructor(t=new rt,e=new rt,n=new rt,s=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new rt){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(zs(t,s.x,r.x,a.x,o.x),zs(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class sd extends Fn{constructor(t=new S,e=new S,n=new S,s=new S){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new S){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(zs(t,s.x,r.x,a.x,o.x),zs(t,s.y,r.y,a.y,o.y),zs(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Zl extends Fn{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Zr extends Fn{constructor(t=new S,e=new S){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new S){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new S){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class jl extends Fn{constructor(t=new rt,e=new rt,n=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new rt){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Bs(t,s.x,r.x,a.x),Bs(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class $l extends Fn{constructor(t=new S,e=new S,n=new S){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new S){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Bs(t,s.x,r.x,a.x),Bs(t,s.y,r.y,a.y),Bs(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Jl extends Fn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){const n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Fc(o,c.x,l.x,h.x,u.x),Fc(o,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new rt().fromArray(s))}return this}}var Xr=Object.freeze({__proto__:null,ArcCurve:$u,CatmullRomCurve3:fe,CubicBezierCurve:Yl,CubicBezierCurve3:sd,EllipseCurve:Yo,LineCurve:Zl,LineCurve3:Zr,QuadraticBezierCurve:jl,QuadraticBezierCurve3:$l,SplineCurve:Jl});class rd extends Fn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Xr[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Xr[s.type]().fromJSON(s))}return this}}class To extends rd{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Zl(this.currentPoint.clone(),new rt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new jl(this.currentPoint.clone(),new rt(t,e),new rt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){const o=new Yl(this.currentPoint.clone(),new rt(t,e),new rt(n,s),new rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Jl(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){const o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,a,o,c),this}absellipse(t,e,n,s,r,a,o,c){const l=new Yo(t,e,n,s,r,a,o,c);if(this.curves.length>0){const u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Rn extends ne{constructor(t=[new rt(0,-.5),new rt(.5,0),new rt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=se(s,0,Math.PI*2);const r=[],a=[],o=[],c=[],l=[],h=1/e,u=new S,p=new rt,f=new S,g=new S,v=new S;let m=0,d=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:m=t[x+1].x-t[x].x,d=t[x+1].y-t[x].y,f.x=d*1,f.y=-m,f.z=d*0,v.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(v.x,v.y,v.z);break;default:m=t[x+1].x-t[x].x,d=t[x+1].y-t[x].y,f.x=d*1,f.y=-m,f.z=d*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),c.push(f.x,f.y,f.z),v.copy(g)}for(let x=0;x<=e;x++){const M=n+x*h*s,_=Math.sin(M),C=Math.cos(M);for(let E=0;E<=t.length-1;E++){u.x=t[E].x*_,u.y=t[E].y,u.z=t[E].x*C,a.push(u.x,u.y,u.z),p.x=x/e,p.y=E/(t.length-1),o.push(p.x,p.y);const w=c[3*E+0]*_,A=c[3*E+1],b=c[3*E+0]*C;l.push(w,A,b)}}for(let x=0;x<e;x++)for(let M=0;M<t.length-1;M++){const _=M+x*t.length,C=_,E=_+t.length,w=_+t.length+1,A=_+1;r.push(C,E,A),r.push(w,A,E)}this.setIndex(r),this.setAttribute("position",new ee(a,3)),this.setAttribute("uv",new ee(o,2)),this.setAttribute("normal",new ee(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rn(t.points,t.segments,t.phiStart,t.phiLength)}}class jn extends Rn{constructor(t=1,e=1,n=4,s=8){const r=new To;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:s}}static fromJSON(t){return new jn(t.radius,t.length,t.capSegments,t.radialSegments)}}class ds extends ne{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],a=[],o=[],c=[],l=new S,h=new rt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,p=3;u<=e;u++,p+=3){const f=n+u/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[p]/t+1)/2,h.y=(a[p+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ee(a,3)),this.setAttribute("normal",new ee(o,3)),this.setAttribute("uv",new ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ds(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Kt extends ne{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],p=[],f=[];let g=0;const v=[],m=n/2;let d=0;x(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(p,3)),this.setAttribute("uv",new ee(f,2));function x(){const _=new S,C=new S;let E=0;const w=(e-t)/n;for(let A=0;A<=r;A++){const b=[],y=A/r,P=y*(e-t)+t;for(let I=0;I<=s;I++){const U=I/s,V=U*c+o,X=Math.sin(V),O=Math.cos(V);C.x=P*X,C.y=-y*n+m,C.z=P*O,u.push(C.x,C.y,C.z),_.set(X,w,O).normalize(),p.push(_.x,_.y,_.z),f.push(U,1-y),b.push(g++)}v.push(b)}for(let A=0;A<s;A++)for(let b=0;b<r;b++){const y=v[b][A],P=v[b+1][A],I=v[b+1][A+1],U=v[b][A+1];(t>0||b!==0)&&(h.push(y,P,U),E+=3),(e>0||b!==r-1)&&(h.push(P,I,U),E+=3)}l.addGroup(d,E,0),d+=E}function M(_){const C=g,E=new rt,w=new S;let A=0;const b=_===!0?t:e,y=_===!0?1:-1;for(let I=1;I<=s;I++)u.push(0,m*y,0),p.push(0,y,0),f.push(.5,.5),g++;const P=g;for(let I=0;I<=s;I++){const V=I/s*c+o,X=Math.cos(V),O=Math.sin(V);w.x=b*O,w.y=m*y,w.z=b*X,u.push(w.x,w.y,w.z),p.push(0,y,0),E.x=X*.5+.5,E.y=O*.5*y+.5,f.push(E.x,E.y),g++}for(let I=0;I<s;I++){const U=C+I,V=P+I;_===!0?h.push(V,V+1,U):h.push(V+1,V,U),A+=3}l.addGroup(d,A,_===!0?1:2),d+=A}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Kt(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Xn extends Kt{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Xn(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class jr extends ne{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new ee(r,3)),this.setAttribute("normal",new ee(r.slice(),3)),this.setAttribute("uv",new ee(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){const M=new S,_=new S,C=new S;for(let E=0;E<e.length;E+=3)f(e[E+0],M),f(e[E+1],_),f(e[E+2],C),c(M,_,C,x)}function c(x,M,_,C){const E=C+1,w=[];for(let A=0;A<=E;A++){w[A]=[];const b=x.clone().lerp(_,A/E),y=M.clone().lerp(_,A/E),P=E-A;for(let I=0;I<=P;I++)I===0&&A===E?w[A][I]=b:w[A][I]=b.clone().lerp(y,I/P)}for(let A=0;A<E;A++)for(let b=0;b<2*(E-A)-1;b++){const y=Math.floor(b/2);b%2===0?(p(w[A][y+1]),p(w[A+1][y]),p(w[A][y])):(p(w[A][y+1]),p(w[A+1][y+1]),p(w[A+1][y]))}}function l(x){const M=new S;for(let _=0;_<r.length;_+=3)M.x=r[_+0],M.y=r[_+1],M.z=r[_+2],M.normalize().multiplyScalar(x),r[_+0]=M.x,r[_+1]=M.y,r[_+2]=M.z}function h(){const x=new S;for(let M=0;M<r.length;M+=3){x.x=r[M+0],x.y=r[M+1],x.z=r[M+2];const _=m(x)/2/Math.PI+.5,C=d(x)/Math.PI+.5;a.push(_,1-C)}g(),u()}function u(){for(let x=0;x<a.length;x+=6){const M=a[x+0],_=a[x+2],C=a[x+4],E=Math.max(M,_,C),w=Math.min(M,_,C);E>.9&&w<.1&&(M<.2&&(a[x+0]+=1),_<.2&&(a[x+2]+=1),C<.2&&(a[x+4]+=1))}}function p(x){r.push(x.x,x.y,x.z)}function f(x,M){const _=x*3;M.x=t[_+0],M.y=t[_+1],M.z=t[_+2]}function g(){const x=new S,M=new S,_=new S,C=new S,E=new rt,w=new rt,A=new rt;for(let b=0,y=0;b<r.length;b+=9,y+=6){x.set(r[b+0],r[b+1],r[b+2]),M.set(r[b+3],r[b+4],r[b+5]),_.set(r[b+6],r[b+7],r[b+8]),E.set(a[y+0],a[y+1]),w.set(a[y+2],a[y+3]),A.set(a[y+4],a[y+5]),C.copy(x).add(M).add(_).divideScalar(3);const P=m(C);v(E,y+0,x,P),v(w,y+2,M,P),v(A,y+4,_,P)}}function v(x,M,_,C){C<0&&x.x===1&&(a[M]=x.x-1),_.x===0&&_.z===0&&(a[M]=C/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function d(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jr(t.vertices,t.indices,t.radius,t.details)}}class ss extends jr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ss(t.radius,t.detail)}}class jo extends To{constructor(t){super(t),this.uuid=Ln(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new To().fromJSON(s))}return this}}function ad(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=Kl(i,0,s,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=ud(i,t,r,e)),i.length>80*e){o=1/0,c=1/0;let h=-1/0,u=-1/0;for(let p=e;p<s;p+=e){const f=i[p],g=i[p+1];f<o&&(o=f),g<c&&(c=g),f>h&&(h=f),g>u&&(u=g)}l=Math.max(h-o,u-c),l=l!==0?32767/l:0}return Ys(r,a,e,o,c,l,0),a}function Kl(i,t,e,n,s){let r;if(s===wd(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Bc(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Bc(a/n|0,i[a],i[a+1],r);return r&&fs(r,r.next)&&(js(r),r=r.next),r}function Ci(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(fs(e,e.next)||Pe(e.prev,e,e.next)===0)){if(js(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ys(i,t,e,n,s,r,a){if(!i)return;!a&&r&&gd(i,n,s,r);let o=i;for(;i.prev!==i.next;){const c=i.prev,l=i.next;if(r?cd(i,n,s,r):od(i)){t.push(c.i,i.i,l.i),js(i),i=l.next,o=l.next;continue}if(i=l,i===o){a?a===1?(i=ld(Ci(i),t),Ys(i,t,e,n,s,r,2)):a===2&&hd(i,t,e,n,s,r):Ys(Ci(i),t,e,n,s,r,1);break}}}function od(i){const t=i.prev,e=i,n=i.next;if(Pe(t,e,n)>=0)return!1;const s=t.x,r=e.x,a=n.x,o=t.y,c=e.y,l=n.y,h=Math.min(s,r,a),u=Math.min(o,c,l),p=Math.max(s,r,a),f=Math.max(o,c,l);let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=p&&g.y>=u&&g.y<=f&&Us(s,o,r,c,a,l,g.x,g.y)&&Pe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function cd(i,t,e,n){const s=i.prev,r=i,a=i.next;if(Pe(s,r,a)>=0)return!1;const o=s.x,c=r.x,l=a.x,h=s.y,u=r.y,p=a.y,f=Math.min(o,c,l),g=Math.min(h,u,p),v=Math.max(o,c,l),m=Math.max(h,u,p),d=Eo(f,g,t,e,n),x=Eo(v,m,t,e,n);let M=i.prevZ,_=i.nextZ;for(;M&&M.z>=d&&_&&_.z<=x;){if(M.x>=f&&M.x<=v&&M.y>=g&&M.y<=m&&M!==s&&M!==a&&Us(o,h,c,u,l,p,M.x,M.y)&&Pe(M.prev,M,M.next)>=0||(M=M.prevZ,_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Us(o,h,c,u,l,p,_.x,_.y)&&Pe(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;M&&M.z>=d;){if(M.x>=f&&M.x<=v&&M.y>=g&&M.y<=m&&M!==s&&M!==a&&Us(o,h,c,u,l,p,M.x,M.y)&&Pe(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;_&&_.z<=x;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Us(o,h,c,u,l,p,_.x,_.y)&&Pe(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function ld(i,t){let e=i;do{const n=e.prev,s=e.next.next;!fs(n,s)&&th(n,e,e.next,s)&&Zs(n,s)&&Zs(s,n)&&(t.push(n.i,e.i,s.i),js(e),js(e.next),e=i=s),e=e.next}while(e!==i);return Ci(e)}function hd(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&xd(a,o)){let c=eh(a,o);a=Ci(a,a.next),c=Ci(c,c.next),Ys(a,t,e,n,s,r,0),Ys(c,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function ud(i,t,e,n){const s=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*n,c=r<a-1?t[r+1]*n:i.length,l=Kl(i,o,c,n,!1);l===l.next&&(l.steiner=!0),s.push(_d(l))}s.sort(dd);for(let r=0;r<s.length;r++)e=fd(s[r],e);return e}function dd(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function fd(i,t){const e=pd(i,t);if(!e)return t;const n=eh(e,i);return Ci(n,n.next),Ci(e,e.next)}function pd(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,a;if(fs(i,e))return e;do{if(fs(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,c=a.x,l=a.y;let h=1/0;e=a;do{if(n>=e.x&&e.x>=c&&n!==e.x&&Ql(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){const u=Math.abs(s-e.y)/(n-e.x);Zs(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&md(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function md(i,t){return Pe(i.prev,i,t.prev)<0&&Pe(t.next,i,i.next)<0}function gd(i,t,e,n){let s=i;do s.z===0&&(s.z=Eo(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,vd(s)}function vd(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Eo(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function _d(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Ql(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Us(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&Ql(i,t,e,n,s,r,a,o)}function xd(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Md(i,t)&&(Zs(i,t)&&Zs(t,i)&&yd(i,t)&&(Pe(i.prev,i,t.prev)||Pe(i,t.prev,t))||fs(i,t)&&Pe(i.prev,i,i.next)>0&&Pe(t.prev,t,t.next)>0)}function Pe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function fs(i,t){return i.x===t.x&&i.y===t.y}function th(i,t,e,n){const s=Tr(Pe(i,t,e)),r=Tr(Pe(i,t,n)),a=Tr(Pe(e,n,i)),o=Tr(Pe(e,n,t));return!!(s!==r&&a!==o||s===0&&br(i,e,t)||r===0&&br(i,n,t)||a===0&&br(e,i,n)||o===0&&br(e,t,n))}function br(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Tr(i){return i>0?1:i<0?-1:0}function Md(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&th(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Zs(i,t){return Pe(i.prev,i,i.next)<0?Pe(i,t,i.next)>=0&&Pe(i,i.prev,t)>=0:Pe(i,t,i.prev)<0||Pe(i,i.next,t)<0}function yd(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function eh(i,t){const e=Ao(i.i,i.x,i.y),n=Ao(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Bc(i,t,e,n){const s=Ao(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function js(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ao(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function wd(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}class Sd{static triangulate(t,e,n=2){return ad(t,e,n)}}class Vs{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Vs.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];zc(t),Vc(n,t);let a=t.length;e.forEach(zc);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,Vc(n,e[c]);const o=Sd.triangulate(n,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}}function zc(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Vc(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class $r extends ne{constructor(t=new jo([new rt(.5,.5),new rt(-.5,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let o=0,c=t.length;o<c;o++){const l=t[o];a(l)}this.setAttribute("position",new ee(s,3)),this.setAttribute("uv",new ee(r,2)),this.computeVertexNormals();function a(o){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let p=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const d=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:bd;let M,_=!1,C,E,w,A;d&&(M=d.getSpacedPoints(h),_=!0,p=!1,C=d.computeFrenetFrames(h,!1),E=new S,w=new S,A=new S),p||(m=0,f=0,g=0,v=0);const b=o.extractPoints(l);let y=b.shape;const P=b.holes;if(!Vs.isClockWise(y)){y=y.reverse();for(let j=0,ct=P.length;j<ct;j++){const et=P[j];Vs.isClockWise(et)&&(P[j]=et.reverse())}}function U(j){const et=10000000000000001e-36;let vt=j[0];for(let lt=1;lt<=j.length;lt++){const D=lt%j.length,T=j[D],H=T.x-vt.x,Q=T.y-vt.y,at=H*H+Q*Q,st=Math.max(Math.abs(T.x),Math.abs(T.y),Math.abs(vt.x),Math.abs(vt.y)),_t=et*st*st;if(at<=_t){j.splice(D,1),lt--;continue}vt=T}}U(y),P.forEach(U);const V=P.length,X=y;for(let j=0;j<V;j++){const ct=P[j];y=y.concat(ct)}function O(j,ct,et){return ct||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(ct,et)}const Z=y.length;function B(j,ct,et){let vt,lt,D;const T=j.x-ct.x,H=j.y-ct.y,Q=et.x-j.x,at=et.y-j.y,st=T*T+H*H,_t=T*at-H*Q;if(Math.abs(_t)>Number.EPSILON){const ht=Math.sqrt(st),xt=Math.sqrt(Q*Q+at*at),Vt=ct.x-H/ht,gt=ct.y+T/ht,St=et.x-at/xt,Bt=et.y+Q/xt,zt=((St-Vt)*at-(Bt-gt)*Q)/(T*at-H*Q);vt=Vt+T*zt-j.x,lt=gt+H*zt-j.y;const Ct=vt*vt+lt*lt;if(Ct<=2)return new rt(vt,lt);D=Math.sqrt(Ct/2)}else{let ht=!1;T>Number.EPSILON?Q>Number.EPSILON&&(ht=!0):T<-Number.EPSILON?Q<-Number.EPSILON&&(ht=!0):Math.sign(H)===Math.sign(at)&&(ht=!0),ht?(vt=-H,lt=T,D=Math.sqrt(st)):(vt=T,lt=H,D=Math.sqrt(st/2))}return new rt(vt/D,lt/D)}const J=[];for(let j=0,ct=X.length,et=ct-1,vt=j+1;j<ct;j++,et++,vt++)et===ct&&(et=0),vt===ct&&(vt=0),J[j]=B(X[j],X[et],X[vt]);const $=[];let ot,yt=J.concat();for(let j=0,ct=V;j<ct;j++){const et=P[j];ot=[];for(let vt=0,lt=et.length,D=lt-1,T=vt+1;vt<lt;vt++,D++,T++)D===lt&&(D=0),T===lt&&(T=0),ot[vt]=B(et[vt],et[D],et[T]);$.push(ot),yt=yt.concat(ot)}const Ot=[],z=[];for(let j=0;j<m;j++){const ct=j/m,et=f*Math.cos(ct*Math.PI/2),vt=g*Math.sin(ct*Math.PI/2)+v;for(let lt=0,D=X.length;lt<D;lt++){const T=O(X[lt],J[lt],vt);mt(T.x,T.y,-et),ct==0&&Ot.push(T)}for(let lt=0,D=V;lt<D;lt++){const T=P[lt];ot=$[lt];const H=[];for(let Q=0,at=T.length;Q<at;Q++){const st=O(T[Q],ot[Q],vt);mt(st.x,st.y,-et),ct==0&&H.push(st)}ct==0&&z.push(H)}}const F=Vs.triangulateShape(Ot,z),G=F.length,W=g+v;for(let j=0;j<Z;j++){const ct=p?O(y[j],yt[j],W):y[j];_?(w.copy(C.normals[0]).multiplyScalar(ct.x),E.copy(C.binormals[0]).multiplyScalar(ct.y),A.copy(M[0]).add(w).add(E),mt(A.x,A.y,A.z)):mt(ct.x,ct.y,0)}for(let j=1;j<=h;j++)for(let ct=0;ct<Z;ct++){const et=p?O(y[ct],yt[ct],W):y[ct];_?(w.copy(C.normals[j]).multiplyScalar(et.x),E.copy(C.binormals[j]).multiplyScalar(et.y),A.copy(M[j]).add(w).add(E),mt(A.x,A.y,A.z)):mt(et.x,et.y,u/h*j)}for(let j=m-1;j>=0;j--){const ct=j/m,et=f*Math.cos(ct*Math.PI/2),vt=g*Math.sin(ct*Math.PI/2)+v;for(let lt=0,D=X.length;lt<D;lt++){const T=O(X[lt],J[lt],vt);mt(T.x,T.y,u+et)}for(let lt=0,D=P.length;lt<D;lt++){const T=P[lt];ot=$[lt];for(let H=0,Q=T.length;H<Q;H++){const at=O(T[H],ot[H],vt);_?mt(at.x,at.y+M[h-1].y,M[h-1].x+et):mt(at.x,at.y,u+et)}}}K(),ft();function K(){const j=s.length/3;if(p){let ct=0,et=Z*ct;for(let vt=0;vt<G;vt++){const lt=F[vt];wt(lt[2]+et,lt[1]+et,lt[0]+et)}ct=h+m*2,et=Z*ct;for(let vt=0;vt<G;vt++){const lt=F[vt];wt(lt[0]+et,lt[1]+et,lt[2]+et)}}else{for(let ct=0;ct<G;ct++){const et=F[ct];wt(et[2],et[1],et[0])}for(let ct=0;ct<G;ct++){const et=F[ct];wt(et[0]+Z*h,et[1]+Z*h,et[2]+Z*h)}}n.addGroup(j,s.length/3-j,0)}function ft(){const j=s.length/3;let ct=0;ut(X,ct),ct+=X.length;for(let et=0,vt=P.length;et<vt;et++){const lt=P[et];ut(lt,ct),ct+=lt.length}n.addGroup(j,s.length/3-j,1)}function ut(j,ct){let et=j.length;for(;--et>=0;){const vt=et;let lt=et-1;lt<0&&(lt=j.length-1);for(let D=0,T=h+m*2;D<T;D++){const H=Z*D,Q=Z*(D+1),at=ct+vt+H,st=ct+lt+H,_t=ct+lt+Q,ht=ct+vt+Q;Dt(at,st,_t,ht)}}}function mt(j,ct,et){c.push(j),c.push(ct),c.push(et)}function wt(j,ct,et){L(j),L(ct),L(et);const vt=s.length/3,lt=x.generateTopUV(n,s,vt-3,vt-2,vt-1);kt(lt[0]),kt(lt[1]),kt(lt[2])}function Dt(j,ct,et,vt){L(j),L(ct),L(vt),L(ct),L(et),L(vt);const lt=s.length/3,D=x.generateSideWallUV(n,s,lt-6,lt-3,lt-2,lt-1);kt(D[0]),kt(D[1]),kt(D[3]),kt(D[1]),kt(D[2]),kt(D[3])}function L(j){s.push(c[j*3+0]),s.push(c[j*3+1]),s.push(c[j*3+2])}function kt(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Td(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Xr[s.type]().fromJSON(s)),new $r(n,t.options)}}const bd={generateTopUV:function(i,t,e,n,s){const r=t[e*3],a=t[e*3+1],o=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new rt(r,a),new rt(o,c),new rt(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){const a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],p=t[s*3],f=t[s*3+1],g=t[s*3+2],v=t[r*3],m=t[r*3+1],d=t[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new rt(a,1-c),new rt(l,1-u),new rt(p,1-g),new rt(v,1-d)]:[new rt(o,1-c),new rt(h,1-u),new rt(f,1-g),new rt(m,1-d)]}};function Td(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class Jr extends jr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Jr(t.radius,t.detail)}}class Ye extends ne{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=t/o,p=e/c,f=[],g=[],v=[],m=[];for(let d=0;d<h;d++){const x=d*p-a;for(let M=0;M<l;M++){const _=M*u-r;g.push(_,-x,0),v.push(0,0,1),m.push(M/o),m.push(1-d/c)}}for(let d=0;d<c;d++)for(let x=0;x<o;x++){const M=x+l*d,_=x+l*(d+1),C=x+1+l*(d+1),E=x+1+l*d;f.push(M,_,E),f.push(_,C,E)}this.setIndex(f),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(v,3)),this.setAttribute("uv",new ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ye(t.width,t.height,t.widthSegments,t.heightSegments)}}class Un extends ne{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],c=[],l=[],h=[];let u=t;const p=(e-t)/s,f=new S,g=new rt;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){const d=r+m/n*a;f.x=u*Math.cos(d),f.y=u*Math.sin(d),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=p}for(let v=0;v<s;v++){const m=v*(n+1);for(let d=0;d<n;d++){const x=d+m,M=x,_=x+n+1,C=x+n+2,E=x+1;o.push(M,_,E),o.push(_,C,E)}}this.setIndex(o),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(l,3)),this.setAttribute("uv",new ee(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Un(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class It extends ne{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const h=[],u=new S,p=new S,f=[],g=[],v=[],m=[];for(let d=0;d<=n;d++){const x=[],M=d/n;let _=0;d===0&&a===0?_=.5/e:d===n&&c===Math.PI&&(_=-.5/e);for(let C=0;C<=e;C++){const E=C/e;u.x=-t*Math.cos(s+E*r)*Math.sin(a+M*o),u.y=t*Math.cos(a+M*o),u.z=t*Math.sin(s+E*r)*Math.sin(a+M*o),g.push(u.x,u.y,u.z),p.copy(u).normalize(),v.push(p.x,p.y,p.z),m.push(E+_,1-M),x.push(l++)}h.push(x)}for(let d=0;d<n;d++)for(let x=0;x<e;x++){const M=h[d][x+1],_=h[d][x],C=h[d+1][x],E=h[d+1][x+1];(d!==0||a>0)&&f.push(M,_,E),(d!==n-1||c<Math.PI)&&f.push(_,C,E)}this.setIndex(f),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(v,3)),this.setAttribute("uv",new ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new It(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class We extends ne{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],c=[],l=[],h=new S,u=new S,p=new S;for(let f=0;f<=n;f++)for(let g=0;g<=s;g++){const v=g/s*r,m=f/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(v),u.y=(t+e*Math.cos(m))*Math.sin(v),u.z=e*Math.sin(m),o.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),p.subVectors(u,h).normalize(),c.push(p.x,p.y,p.z),l.push(g/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=s;g++){const v=(s+1)*f+g-1,m=(s+1)*(f-1)+g-1,d=(s+1)*(f-1)+g,x=(s+1)*f+g;a.push(v,m,x),a.push(m,d,x)}this.setIndex(a),this.setAttribute("position",new ee(o,3)),this.setAttribute("normal",new ee(c,3)),this.setAttribute("uv",new ee(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new We(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Me extends ne{constructor(t=new $l(new S(-1,-1,0),new S(-1,1,0),new S(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new S,c=new S,l=new rt;let h=new S;const u=[],p=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(p,3)),this.setAttribute("uv",new ee(f,2));function v(){for(let M=0;M<e;M++)m(M);m(r===!1?e:0),x(),d()}function m(M){h=t.getPointAt(M/e,h);const _=a.normals[M],C=a.binormals[M];for(let E=0;E<=s;E++){const w=E/s*Math.PI*2,A=Math.sin(w),b=-Math.cos(w);c.x=b*_.x+A*C.x,c.y=b*_.y+A*C.y,c.z=b*_.z+A*C.z,c.normalize(),p.push(c.x,c.y,c.z),o.x=h.x+n*c.x,o.y=h.y+n*c.y,o.z=h.z+n*c.z,u.push(o.x,o.y,o.z)}}function d(){for(let M=1;M<=e;M++)for(let _=1;_<=s;_++){const C=(s+1)*(M-1)+(_-1),E=(s+1)*M+(_-1),w=(s+1)*M+_,A=(s+1)*(M-1)+_;g.push(C,E,A),g.push(E,w,A)}}function x(){for(let M=0;M<=e;M++)for(let _=0;_<=s;_++)l.x=M/e,l.y=_/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Me(new Xr[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class Ae extends li{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new pt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ul,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class $t extends Ae{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new rt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return se(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new pt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new pt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new pt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Ed extends li{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=qh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Ad extends li{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class $o extends Ce{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new pt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Cd extends $o{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.groundColor=new pt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Pa=new pe,kc=new S,Gc=new S;class nh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.map=null,this.mapPass=null,this.matrix=new pe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Xo,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new we(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;kc.setFromMatrixPosition(t.matrixWorld),e.position.copy(kc),Gc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Gc),e.updateMatrixWorld(),Pa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Pa),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Pa)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Hc=new pe,Ds=new S,Ra=new S;class Pd extends nh{constructor(){super(new un(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new rt(4,2),this._viewportCount=6,this._viewports=[new we(2,1,1,1),new we(0,1,1,1),new we(3,1,1,1),new we(1,1,1,1),new we(3,0,1,1),new we(1,0,1,1)],this._cubeDirections=[new S(1,0,0),new S(-1,0,0),new S(0,0,1),new S(0,0,-1),new S(0,1,0),new S(0,-1,0)],this._cubeUps=[new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,0,1),new S(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ds.setFromMatrixPosition(t.matrixWorld),n.position.copy(Ds),Ra.copy(n.position),Ra.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Ra),n.updateMatrixWorld(),s.makeTranslation(-Ds.x,-Ds.y,-Ds.z),Hc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Hc)}}class rs extends $o{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Pd}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Jo extends Hl{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Rd extends nh{constructor(){super(new Jo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Wc extends $o{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.target=new Ce,this.shadow=new Rd}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Dd extends un{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class ih{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Xc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Xc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Xc(){return performance.now()}const qc=new pe;class Id{constructor(t,e,n=0,s=1/0){this.ray=new Yr(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ho,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return qc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(qc),this}intersectObject(t,e=!0,n=[]){return Co(t,this,n,e),n.sort(Yc),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Co(t[s],this,n,e);return n.sort(Yc),n}}function Yc(i,t){return i.distance-t.distance}function Co(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)Co(r[a],t,e,!0)}}function Zc(i,t,e,n){const s=Ld(n);switch(e){case Cl:return i*t;case Rl:return i*t;case Dl:return i*t*2;case Fo:return i*t/s.components*s.byteLength;case Bo:return i*t/s.components*s.byteLength;case Il:return i*t*2/s.components*s.byteLength;case zo:return i*t*2/s.components*s.byteLength;case Pl:return i*t*3/s.components*s.byteLength;case En:return i*t*4/s.components*s.byteLength;case Vo:return i*t*4/s.components*s.byteLength;case Rr:case Dr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ir:case Lr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $a:case Ka:return Math.max(i,16)*Math.max(t,8)/4;case ja:case Ja:return Math.max(i,8)*Math.max(t,8)/2;case Qa:case to:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case eo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case no:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case io:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case so:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ro:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case ao:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case oo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case co:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case lo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ho:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case uo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case fo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case po:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case mo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case go:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ur:case vo:case _o:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Ll:case xo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Mo:case yo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ld(i){switch(i){case Jn:case Tl:return{byteLength:1,components:1};case Gs:case El:case Yn:return{byteLength:2,components:1};case No:case Oo:return{byteLength:2,components:4};case Ai:case Uo:case In:return{byteLength:4,components:1};case Al:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Lo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Lo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function sh(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Ud(i){const t=new WeakMap;function e(o,c){const l=o.array,h=o.usage,u=l.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:p,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,g)=>f.start-g.start);let p=0;for(let f=1;f<u.length;f++){const g=u[p],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++p,u[p]=v)}u.length=p+1;for(let f=0,g=u.length;f<g;f++){const v=u[f];i.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Nd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Od=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Fd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,kd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Gd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Wd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Yd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Zd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,jd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,$d=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Jd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,tf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ef=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,nf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,sf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,rf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,af=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,of=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,cf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,lf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,uf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,df="gl_FragColor = linearToOutputTexel( gl_FragColor );",ff=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,mf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,gf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,vf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_f=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,bf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ef=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Af=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Cf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Pf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Rf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Df=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,If=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Lf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Uf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Nf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Of=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ff=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,zf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Xf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Yf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$f=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Kf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,tp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ep=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,np=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ip=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,sp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ap=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,op=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,up=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_p=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,xp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Mp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Sp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Tp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ep=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ap=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Rp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Dp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Up=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Np=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Op=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Hp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Wp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Xp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,$p=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,t0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,n0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,i0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,a0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,h0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,u0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,d0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,f0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,p0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ie={alphahash_fragment:Nd,alphahash_pars_fragment:Od,alphamap_fragment:Fd,alphamap_pars_fragment:Bd,alphatest_fragment:zd,alphatest_pars_fragment:Vd,aomap_fragment:kd,aomap_pars_fragment:Gd,batching_pars_vertex:Hd,batching_vertex:Wd,begin_vertex:Xd,beginnormal_vertex:qd,bsdfs:Yd,iridescence_fragment:Zd,bumpmap_pars_fragment:jd,clipping_planes_fragment:$d,clipping_planes_pars_fragment:Jd,clipping_planes_pars_vertex:Kd,clipping_planes_vertex:Qd,color_fragment:tf,color_pars_fragment:ef,color_pars_vertex:nf,color_vertex:sf,common:rf,cube_uv_reflection_fragment:af,defaultnormal_vertex:of,displacementmap_pars_vertex:cf,displacementmap_vertex:lf,emissivemap_fragment:hf,emissivemap_pars_fragment:uf,colorspace_fragment:df,colorspace_pars_fragment:ff,envmap_fragment:pf,envmap_common_pars_fragment:mf,envmap_pars_fragment:gf,envmap_pars_vertex:vf,envmap_physical_pars_fragment:Cf,envmap_vertex:_f,fog_vertex:xf,fog_pars_vertex:Mf,fog_fragment:yf,fog_pars_fragment:wf,gradientmap_pars_fragment:Sf,lightmap_pars_fragment:bf,lights_lambert_fragment:Tf,lights_lambert_pars_fragment:Ef,lights_pars_begin:Af,lights_toon_fragment:Pf,lights_toon_pars_fragment:Rf,lights_phong_fragment:Df,lights_phong_pars_fragment:If,lights_physical_fragment:Lf,lights_physical_pars_fragment:Uf,lights_fragment_begin:Nf,lights_fragment_maps:Of,lights_fragment_end:Ff,logdepthbuf_fragment:Bf,logdepthbuf_pars_fragment:zf,logdepthbuf_pars_vertex:Vf,logdepthbuf_vertex:kf,map_fragment:Gf,map_pars_fragment:Hf,map_particle_fragment:Wf,map_particle_pars_fragment:Xf,metalnessmap_fragment:qf,metalnessmap_pars_fragment:Yf,morphinstance_vertex:Zf,morphcolor_vertex:jf,morphnormal_vertex:$f,morphtarget_pars_vertex:Jf,morphtarget_vertex:Kf,normal_fragment_begin:Qf,normal_fragment_maps:tp,normal_pars_fragment:ep,normal_pars_vertex:np,normal_vertex:ip,normalmap_pars_fragment:sp,clearcoat_normal_fragment_begin:rp,clearcoat_normal_fragment_maps:ap,clearcoat_pars_fragment:op,iridescence_pars_fragment:cp,opaque_fragment:lp,packing:hp,premultiplied_alpha_fragment:up,project_vertex:dp,dithering_fragment:fp,dithering_pars_fragment:pp,roughnessmap_fragment:mp,roughnessmap_pars_fragment:gp,shadowmap_pars_fragment:vp,shadowmap_pars_vertex:_p,shadowmap_vertex:xp,shadowmask_pars_fragment:Mp,skinbase_vertex:yp,skinning_pars_vertex:wp,skinning_vertex:Sp,skinnormal_vertex:bp,specularmap_fragment:Tp,specularmap_pars_fragment:Ep,tonemapping_fragment:Ap,tonemapping_pars_fragment:Cp,transmission_fragment:Pp,transmission_pars_fragment:Rp,uv_pars_fragment:Dp,uv_pars_vertex:Ip,uv_vertex:Lp,worldpos_vertex:Up,background_vert:Np,background_frag:Op,backgroundCube_vert:Fp,backgroundCube_frag:Bp,cube_vert:zp,cube_frag:Vp,depth_vert:kp,depth_frag:Gp,distanceRGBA_vert:Hp,distanceRGBA_frag:Wp,equirect_vert:Xp,equirect_frag:qp,linedashed_vert:Yp,linedashed_frag:Zp,meshbasic_vert:jp,meshbasic_frag:$p,meshlambert_vert:Jp,meshlambert_frag:Kp,meshmatcap_vert:Qp,meshmatcap_frag:t0,meshnormal_vert:e0,meshnormal_frag:n0,meshphong_vert:i0,meshphong_frag:s0,meshphysical_vert:r0,meshphysical_frag:a0,meshtoon_vert:o0,meshtoon_frag:c0,points_vert:l0,points_frag:h0,shadow_vert:u0,shadow_frag:d0,sprite_vert:f0,sprite_frag:p0},Pt={common:{diffuse:{value:new pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new pt(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},Pn={basic:{uniforms:Qe([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.fog]),vertexShader:ie.meshbasic_vert,fragmentShader:ie.meshbasic_frag},lambert:{uniforms:Qe([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new pt(0)}}]),vertexShader:ie.meshlambert_vert,fragmentShader:ie.meshlambert_frag},phong:{uniforms:Qe([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new pt(0)},specular:{value:new pt(1118481)},shininess:{value:30}}]),vertexShader:ie.meshphong_vert,fragmentShader:ie.meshphong_frag},standard:{uniforms:Qe([Pt.common,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.roughnessmap,Pt.metalnessmap,Pt.fog,Pt.lights,{emissive:{value:new pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag},toon:{uniforms:Qe([Pt.common,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.gradientmap,Pt.fog,Pt.lights,{emissive:{value:new pt(0)}}]),vertexShader:ie.meshtoon_vert,fragmentShader:ie.meshtoon_frag},matcap:{uniforms:Qe([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,{matcap:{value:null}}]),vertexShader:ie.meshmatcap_vert,fragmentShader:ie.meshmatcap_frag},points:{uniforms:Qe([Pt.points,Pt.fog]),vertexShader:ie.points_vert,fragmentShader:ie.points_frag},dashed:{uniforms:Qe([Pt.common,Pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ie.linedashed_vert,fragmentShader:ie.linedashed_frag},depth:{uniforms:Qe([Pt.common,Pt.displacementmap]),vertexShader:ie.depth_vert,fragmentShader:ie.depth_frag},normal:{uniforms:Qe([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,{opacity:{value:1}}]),vertexShader:ie.meshnormal_vert,fragmentShader:ie.meshnormal_frag},sprite:{uniforms:Qe([Pt.sprite,Pt.fog]),vertexShader:ie.sprite_vert,fragmentShader:ie.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ie.background_vert,fragmentShader:ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:ie.backgroundCube_vert,fragmentShader:ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ie.cube_vert,fragmentShader:ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ie.equirect_vert,fragmentShader:ie.equirect_frag},distanceRGBA:{uniforms:Qe([Pt.common,Pt.displacementmap,{referencePosition:{value:new S},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ie.distanceRGBA_vert,fragmentShader:ie.distanceRGBA_frag},shadow:{uniforms:Qe([Pt.lights,Pt.fog,{color:{value:new pt(0)},opacity:{value:1}}]),vertexShader:ie.shadow_vert,fragmentShader:ie.shadow_frag}};Pn.physical={uniforms:Qe([Pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new pt(0)},specularColor:{value:new pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag};const Er={r:0,b:0,g:0},vi=new Nn,m0=new pe;function g0(i,t,e,n,s,r,a){const o=new pt(0);let c=r===!0?0:1,l,h,u=null,p=0,f=null;function g(M){let _=M.isScene===!0?M.background:null;return _&&_.isTexture&&(_=(M.backgroundBlurriness>0?e:t).get(_)),_}function v(M){let _=!1;const C=g(M);C===null?d(o,c):C&&C.isColor&&(d(C,1),_=!0);const E=i.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,a):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(M,_){const C=g(_);C&&(C.isCubeTexture||C.mapping===qr)?(h===void 0&&(h=new N(new Mn(1,1,1),new Se({name:"BackgroundCubeMaterial",uniforms:hs(Pn.backgroundCube.uniforms),vertexShader:Pn.backgroundCube.vertexShader,fragmentShader:Pn.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,w,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),vi.copy(_.backgroundRotation),vi.x*=-1,vi.y*=-1,vi.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),h.material.uniforms.envMap.value=C,h.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(m0.makeRotationFromEuler(vi)),h.material.toneMapped=ue.getTransfer(C.colorSpace)!==ye,(u!==C||p!==C.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=C,p=C.version,f=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):C&&C.isTexture&&(l===void 0&&(l=new N(new Ye(2,2),new Se({name:"BackgroundMaterial",uniforms:hs(Pn.background.uniforms),vertexShader:Pn.background.vertexShader,fragmentShader:Pn.background.fragmentShader,side:$n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=C,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=ue.getTransfer(C.colorSpace)!==ye,C.matrixAutoUpdate===!0&&C.updateMatrix(),l.material.uniforms.uvTransform.value.copy(C.matrix),(u!==C||p!==C.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=C,p=C.version,f=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function d(M,_){M.getRGB(Er,Gl(i)),n.buffers.color.setClear(Er.r,Er.g,Er.b,_,a)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,_=1){o.set(M),c=_,d(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,d(o,c)},render:v,addToRenderList:m,dispose:x}}function v0(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null);let r=s,a=!1;function o(y,P,I,U,V){let X=!1;const O=u(U,I,P);r!==O&&(r=O,l(r.object)),X=f(y,U,I,V),X&&g(y,U,I,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(X||a)&&(a=!1,_(y,P,I,U),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function c(){return i.createVertexArray()}function l(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function u(y,P,I){const U=I.wireframe===!0;let V=n[y.id];V===void 0&&(V={},n[y.id]=V);let X=V[P.id];X===void 0&&(X={},V[P.id]=X);let O=X[U];return O===void 0&&(O=p(c()),X[U]=O),O}function p(y){const P=[],I=[],U=[];for(let V=0;V<e;V++)P[V]=0,I[V]=0,U[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:I,attributeDivisors:U,object:y,attributes:{},index:null}}function f(y,P,I,U){const V=r.attributes,X=P.attributes;let O=0;const Z=I.getAttributes();for(const B in Z)if(Z[B].location>=0){const $=V[B];let ot=X[B];if(ot===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(ot=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(ot=y.instanceColor)),$===void 0||$.attribute!==ot||ot&&$.data!==ot.data)return!0;O++}return r.attributesNum!==O||r.index!==U}function g(y,P,I,U){const V={},X=P.attributes;let O=0;const Z=I.getAttributes();for(const B in Z)if(Z[B].location>=0){let $=X[B];$===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&($=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&($=y.instanceColor));const ot={};ot.attribute=$,$&&$.data&&(ot.data=$.data),V[B]=ot,O++}r.attributes=V,r.attributesNum=O,r.index=U}function v(){const y=r.newAttributes;for(let P=0,I=y.length;P<I;P++)y[P]=0}function m(y){d(y,0)}function d(y,P){const I=r.newAttributes,U=r.enabledAttributes,V=r.attributeDivisors;I[y]=1,U[y]===0&&(i.enableVertexAttribArray(y),U[y]=1),V[y]!==P&&(i.vertexAttribDivisor(y,P),V[y]=P)}function x(){const y=r.newAttributes,P=r.enabledAttributes;for(let I=0,U=P.length;I<U;I++)P[I]!==y[I]&&(i.disableVertexAttribArray(I),P[I]=0)}function M(y,P,I,U,V,X,O){O===!0?i.vertexAttribIPointer(y,P,I,V,X):i.vertexAttribPointer(y,P,I,U,V,X)}function _(y,P,I,U){v();const V=U.attributes,X=I.getAttributes(),O=P.defaultAttributeValues;for(const Z in X){const B=X[Z];if(B.location>=0){let J=V[Z];if(J===void 0&&(Z==="instanceMatrix"&&y.instanceMatrix&&(J=y.instanceMatrix),Z==="instanceColor"&&y.instanceColor&&(J=y.instanceColor)),J!==void 0){const $=J.normalized,ot=J.itemSize,yt=t.get(J);if(yt===void 0)continue;const Ot=yt.buffer,z=yt.type,F=yt.bytesPerElement,G=z===i.INT||z===i.UNSIGNED_INT||J.gpuType===Uo;if(J.isInterleavedBufferAttribute){const W=J.data,K=W.stride,ft=J.offset;if(W.isInstancedInterleavedBuffer){for(let ut=0;ut<B.locationSize;ut++)d(B.location+ut,W.meshPerAttribute);y.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let ut=0;ut<B.locationSize;ut++)m(B.location+ut);i.bindBuffer(i.ARRAY_BUFFER,Ot);for(let ut=0;ut<B.locationSize;ut++)M(B.location+ut,ot/B.locationSize,z,$,K*F,(ft+ot/B.locationSize*ut)*F,G)}else{if(J.isInstancedBufferAttribute){for(let W=0;W<B.locationSize;W++)d(B.location+W,J.meshPerAttribute);y.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let W=0;W<B.locationSize;W++)m(B.location+W);i.bindBuffer(i.ARRAY_BUFFER,Ot);for(let W=0;W<B.locationSize;W++)M(B.location+W,ot/B.locationSize,z,$,ot*F,ot/B.locationSize*W*F,G)}}else if(O!==void 0){const $=O[Z];if($!==void 0)switch($.length){case 2:i.vertexAttrib2fv(B.location,$);break;case 3:i.vertexAttrib3fv(B.location,$);break;case 4:i.vertexAttrib4fv(B.location,$);break;default:i.vertexAttrib1fv(B.location,$)}}}}x()}function C(){A();for(const y in n){const P=n[y];for(const I in P){const U=P[I];for(const V in U)h(U[V].object),delete U[V];delete P[I]}delete n[y]}}function E(y){if(n[y.id]===void 0)return;const P=n[y.id];for(const I in P){const U=P[I];for(const V in U)h(U[V].object),delete U[V];delete P[I]}delete n[y.id]}function w(y){for(const P in n){const I=n[P];if(I[y.id]===void 0)continue;const U=I[y.id];for(const V in U)h(U[V].object),delete U[V];delete I[y.id]}}function A(){b(),a=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:A,resetDefaultState:b,dispose:C,releaseStatesOfGeometry:E,releaseStatesOfProgram:w,initAttributes:v,enableAttribute:m,disableUnusedAttributes:x}}function _0(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function a(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function o(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function c(l,h,u,p){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)a(l[g],h[g],p[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,p,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*p[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function x0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(w){return!(w!==En&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){const A=w===Yn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Jn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==In&&!A)}function c(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,p=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:p,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:x,maxVaryings:M,maxFragmentUniforms:_,vertexTextures:C,maxSamples:E}}function M0(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new Mi,o=new te,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){const f=u.length!==0||p||n!==0||s;return s=p,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,p){e=h(u,p,0)},this.setState=function(u,p,f){const g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,d=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{const x=r?0:n,M=x*4;let _=d.clippingState||null;c.value=_,_=h(g,p,M,f);for(let C=0;C!==M;++C)_[C]=e[C];d.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,p,f,g){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=c.value,g!==!0||m===null){const d=f+v*4,x=p.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<d)&&(m=new Float32Array(d));for(let M=0,_=f;M!==v;++M,_+=4)a.copy(u[M]).applyMatrix4(x,o),a.normal.toArray(m,_),m[_+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function y0(i){let t=new WeakMap;function e(a,o){return o===qa?a.mapping=os:o===Ya&&(a.mapping=cs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===qa||o===Ya)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Hu(c.height);return l.fromEquirectangularTexture(i,a),t.set(a,l),a.addEventListener("dispose",s),e(l.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const es=4,jc=[.125,.215,.35,.446,.526,.582],Si=20,Da=new Jo,$c=new pt;let Ia=null,La=0,Ua=0,Na=!1;const yi=(1+Math.sqrt(5))/2,Qi=1/yi,Jc=[new S(-yi,Qi,0),new S(yi,Qi,0),new S(-Qi,0,yi),new S(Qi,0,yi),new S(0,yi,-Qi),new S(0,yi,Qi),new S(-1,1,-1),new S(1,1,-1),new S(-1,1,1),new S(1,1,1)],w0=new S;class Po{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){const{size:a=256,position:o=w0}=r;Ia=this._renderer.getRenderTarget(),La=this._renderer.getActiveCubeFace(),Ua=this._renderer.getActiveMipmapLevel(),Na=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,o),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ia,La,Ua),this._renderer.xr.enabled=Na,t.scissorTest=!1,Ar(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===os||t.mapping===cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ia=this._renderer.getRenderTarget(),La=this._renderer.getActiveCubeFace(),Ua=this._renderer.getActiveMipmapLevel(),Na=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Dn,minFilter:Dn,generateMipmaps:!1,type:Yn,format:En,colorSpace:ls,depthBuffer:!1},s=Kc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Kc(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=S0(r)),this._blurMaterial=b0(r,t,e)}return s}_compileMaterial(t){const e=new N(this._lodPlanes[0],t);this._renderer.compile(e,Da)}_sceneToCubeUV(t,e,n,s,r){const c=new un(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,p=u.autoClear,f=u.toneMapping;u.getClearColor($c),u.toneMapping=ci,u.autoClear=!1;const g=new le({name:"PMREM.Background",side:Ze,depthWrite:!1,depthTest:!1}),v=new N(new Mn,g);let m=!1;const d=t.background;d?d.isColor&&(g.color.copy(d),t.background=null,m=!0):(g.color.copy($c),m=!0);for(let x=0;x<6;x++){const M=x%3;M===0?(c.up.set(0,l[x],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[x],r.y,r.z)):M===1?(c.up.set(0,0,l[x]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[x],r.z)):(c.up.set(0,l[x],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[x]));const _=this._cubeSize;Ar(s,M*_,x>2?_:0,_,_),u.setRenderTarget(s),m&&u.render(v,c),u.render(t,c)}v.geometry.dispose(),v.material.dispose(),u.toneMapping=f,u.autoClear=p,t.background=d}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===os||t.mapping===cs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=tl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Qc());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new N(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const c=this._cubeSize;Ar(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,Da)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Jc[(s-r-1)%Jc.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new N(this._lodPlanes[s],l),p=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Si-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):Si;m>Si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Si}`);const d=[];let x=0;for(let w=0;w<Si;++w){const A=w/v,b=Math.exp(-A*A/2);d.push(b),w===0?x+=b:w<m&&(x+=2*b)}for(let w=0;w<d.length;w++)d[w]=d[w]/x;p.envMap.value=t.texture,p.samples.value=m,p.weights.value=d,p.latitudinal.value=a==="latitudinal",o&&(p.poleAxis.value=o);const{_lodMax:M}=this;p.dTheta.value=g,p.mipInt.value=M-n;const _=this._sizeLods[s],C=3*_*(s>M-es?s-M+es:0),E=4*(this._cubeSize-_);Ar(e,C,E,3*_,2*_),c.setRenderTarget(e),c.render(u,Da)}}function S0(i){const t=[],e=[],n=[];let s=i;const r=i-es+1+jc.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let c=1/o;a>i-es?c=jc[a-i+es-1]:a===0&&(c=0),n.push(c);const l=1/(o-2),h=-l,u=1+l,p=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,d=1,x=new Float32Array(v*g*f),M=new Float32Array(m*g*f),_=new Float32Array(d*g*f);for(let E=0;E<f;E++){const w=E%3*2/3-1,A=E>2?0:-1,b=[w,A,0,w+2/3,A,0,w+2/3,A+1,0,w,A,0,w+2/3,A+1,0,w,A+1,0];x.set(b,v*g*E),M.set(p,m*g*E);const y=[E,E,E,E,E,E];_.set(y,d*g*E)}const C=new ne;C.setAttribute("position",new Wt(x,v)),C.setAttribute("uv",new Wt(M,m)),C.setAttribute("faceIndex",new Wt(_,d)),t.push(C),s>es&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Kc(i,t,e){const n=new An(i,t,e);return n.texture.mapping=qr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ar(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function b0(i,t,e){const n=new Float32Array(Si),s=new S(0,1,0);return new Se({name:"SphericalGaussianBlur",defines:{n:Si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ko(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function Qc(){return new Se({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ko(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function tl(){return new Se({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ko(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function Ko(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function T0(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===qa||c===Ya,h=c===os||c===cs;if(l||h){let u=t.get(o);const p=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==p)return e===null&&(e=new Po(i)),u=l?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return l&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new Po(i)),u=l?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){const c=o.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function E0(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Nr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function A0(i,t,e,n){const s={},r=new WeakMap;function a(u){const p=u.target;p.index!==null&&t.remove(p.index);for(const g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",a),delete s[p.id];const f=r.get(p);f&&(t.remove(f),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function o(u,p){return s[p.id]===!0||(p.addEventListener("dispose",a),s[p.id]=!0,e.memory.geometries++),p}function c(u){const p=u.attributes;for(const f in p)t.update(p[f],i.ARRAY_BUFFER)}function l(u){const p=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const x=f.array;v=f.version;for(let M=0,_=x.length;M<_;M+=3){const C=x[M+0],E=x[M+1],w=x[M+2];p.push(C,E,E,w,w,C)}}else if(g!==void 0){const x=g.array;v=g.version;for(let M=0,_=x.length/3-1;M<_;M+=3){const C=M+0,E=M+1,w=M+2;p.push(C,E,E,w,w,C)}}else return;const m=new(Fl(p)?kl:Vl)(p,1);m.version=v;const d=r.get(u);d&&t.remove(d),r.set(u,m)}function h(u){const p=r.get(u);if(p){const f=u.index;f!==null&&p.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function C0(i,t,e){let n;function s(p){n=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function c(p,f){i.drawElements(n,f,r,p*a),e.update(f,n,1)}function l(p,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,p*a,g),e.update(f,n,g))}function h(p,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,p,0,g);let m=0;for(let d=0;d<g;d++)m+=f[d];e.update(m,n,1)}function u(p,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<p.length;d++)l(p[d]/a,f[d],v[d]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,p,0,v,0,g);let d=0;for(let x=0;x<g;x++)d+=f[x]*v[x];e.update(d,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function P0(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function R0(i,t,e){const n=new WeakMap,s=new we;function r(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let p=n.get(o);if(p===void 0||p.count!==u){let y=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var f=y;p!==void 0&&p.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let _=0;g===!0&&(_=1),v===!0&&(_=2),m===!0&&(_=3);let C=o.attributes.position.count*_,E=1;C>t.maxTextureSize&&(E=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const w=new Float32Array(C*E*4*u),A=new Bl(w,C,E,u);A.type=In,A.needsUpdate=!0;const b=_*4;for(let P=0;P<u;P++){const I=d[P],U=x[P],V=M[P],X=C*E*4*P;for(let O=0;O<I.count;O++){const Z=O*b;g===!0&&(s.fromBufferAttribute(I,O),w[X+Z+0]=s.x,w[X+Z+1]=s.y,w[X+Z+2]=s.z,w[X+Z+3]=0),v===!0&&(s.fromBufferAttribute(U,O),w[X+Z+4]=s.x,w[X+Z+5]=s.y,w[X+Z+6]=s.z,w[X+Z+7]=0),m===!0&&(s.fromBufferAttribute(V,O),w[X+Z+8]=s.x,w[X+Z+9]=s.y,w[X+Z+10]=s.z,w[X+Z+11]=V.itemSize===4?s.w:1)}}p={count:u,texture:A,size:new rt(C,E)},n.set(o,p),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const v=o.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",p.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:r}}function D0(i,t,e,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const p=c.skeleton;s.get(p)!==l&&(p.update(),s.set(p,l))}return u}function a(){s=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:a}}const rh=new je,el=new ql(1,1),ah=new Bl,oh=new Au,ch=new Wl,nl=[],il=[],sl=new Float32Array(16),rl=new Float32Array(9),al=new Float32Array(4);function _s(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=nl[s];if(r===void 0&&(r=new Float32Array(s),nl[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ze(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ve(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Kr(i,t){let e=il[t];e===void 0&&(e=new Int32Array(t),il[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function I0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function L0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2fv(this.addr,t),Ve(e,t)}}function U0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ze(e,t))return;i.uniform3fv(this.addr,t),Ve(e,t)}}function N0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4fv(this.addr,t),Ve(e,t)}}function O0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;al.set(n),i.uniformMatrix2fv(this.addr,!1,al),Ve(e,n)}}function F0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;rl.set(n),i.uniformMatrix3fv(this.addr,!1,rl),Ve(e,n)}}function B0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;sl.set(n),i.uniformMatrix4fv(this.addr,!1,sl),Ve(e,n)}}function z0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function V0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2iv(this.addr,t),Ve(e,t)}}function k0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;i.uniform3iv(this.addr,t),Ve(e,t)}}function G0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4iv(this.addr,t),Ve(e,t)}}function H0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function W0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2uiv(this.addr,t),Ve(e,t)}}function X0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;i.uniform3uiv(this.addr,t),Ve(e,t)}}function q0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4uiv(this.addr,t),Ve(e,t)}}function Y0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(el.compareFunction=Nl,r=el):r=rh,e.setTexture2D(t||r,s)}function Z0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||oh,s)}function j0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||ch,s)}function $0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ah,s)}function J0(i){switch(i){case 5126:return I0;case 35664:return L0;case 35665:return U0;case 35666:return N0;case 35674:return O0;case 35675:return F0;case 35676:return B0;case 5124:case 35670:return z0;case 35667:case 35671:return V0;case 35668:case 35672:return k0;case 35669:case 35673:return G0;case 5125:return H0;case 36294:return W0;case 36295:return X0;case 36296:return q0;case 35678:case 36198:case 36298:case 36306:case 35682:return Y0;case 35679:case 36299:case 36307:return Z0;case 35680:case 36300:case 36308:case 36293:return j0;case 36289:case 36303:case 36311:case 36292:return $0}}function K0(i,t){i.uniform1fv(this.addr,t)}function Q0(i,t){const e=_s(t,this.size,2);i.uniform2fv(this.addr,e)}function tm(i,t){const e=_s(t,this.size,3);i.uniform3fv(this.addr,e)}function em(i,t){const e=_s(t,this.size,4);i.uniform4fv(this.addr,e)}function nm(i,t){const e=_s(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function im(i,t){const e=_s(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function sm(i,t){const e=_s(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function rm(i,t){i.uniform1iv(this.addr,t)}function am(i,t){i.uniform2iv(this.addr,t)}function om(i,t){i.uniform3iv(this.addr,t)}function cm(i,t){i.uniform4iv(this.addr,t)}function lm(i,t){i.uniform1uiv(this.addr,t)}function hm(i,t){i.uniform2uiv(this.addr,t)}function um(i,t){i.uniform3uiv(this.addr,t)}function dm(i,t){i.uniform4uiv(this.addr,t)}function fm(i,t,e){const n=this.cache,s=t.length,r=Kr(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||rh,r[a])}function pm(i,t,e){const n=this.cache,s=t.length,r=Kr(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||oh,r[a])}function mm(i,t,e){const n=this.cache,s=t.length,r=Kr(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||ch,r[a])}function gm(i,t,e){const n=this.cache,s=t.length,r=Kr(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||ah,r[a])}function vm(i){switch(i){case 5126:return K0;case 35664:return Q0;case 35665:return tm;case 35666:return em;case 35674:return nm;case 35675:return im;case 35676:return sm;case 5124:case 35670:return rm;case 35667:case 35671:return am;case 35668:case 35672:return om;case 35669:case 35673:return cm;case 5125:return lm;case 36294:return hm;case 36295:return um;case 36296:return dm;case 35678:case 36198:case 36298:case 36306:case 35682:return fm;case 35679:case 36299:case 36307:return pm;case 35680:case 36300:case 36308:case 36293:return mm;case 36289:case 36303:case 36311:case 36292:return gm}}class _m{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=J0(e.type)}}class xm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=vm(e.type)}}class Mm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const Oa=/(\w+)(\])?(\[|\.)?/g;function ol(i,t){i.seq.push(t),i.map[t.id]=t}function ym(i,t,e){const n=i.name,s=n.length;for(Oa.lastIndex=0;;){const r=Oa.exec(n),a=Oa.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){ol(e,l===void 0?new _m(o,i,t):new xm(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new Mm(o),ol(e,u)),e=u}}}class Or{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);ym(r,a,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function cl(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const wm=37297;let Sm=0;function bm(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const ll=new te;function Tm(i){ue._getMatrix(ll,ue.workingColorSpace,i);const t=`mat3( ${ll.elements.map(e=>e.toFixed(4))} )`;switch(ue.getTransfer(i)){case Br:return[t,"LinearTransferOETF"];case ye:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function hl(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+bm(i.getShaderSource(t),a)}else return s}function Em(i,t){const e=Tm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Am(i,t){let e;switch(t){case zh:e="Linear";break;case Vh:e="Reinhard";break;case kh:e="Cineon";break;case Sl:e="ACESFilmic";break;case Hh:e="AgX";break;case Wh:e="Neutral";break;case Gh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Cr=new S;function Cm(){ue.getLuminanceCoefficients(Cr);const i=Cr.x.toFixed(4),t=Cr.y.toFixed(4),e=Cr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Pm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ns).join(`
`)}function Rm(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Dm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Ns(i){return i!==""}function ul(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function dl(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Im=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ro(i){return i.replace(Im,Um)}const Lm=new Map;function Um(i,t){let e=ie[t];if(e===void 0){const n=Lm.get(t);if(n!==void 0)e=ie[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ro(e)}const Nm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fl(i){return i.replace(Nm,Om)}function Om(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function pl(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Fm(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===yl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===_h?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Hn&&(t="SHADOWMAP_TYPE_VSM"),t}function Bm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case os:case cs:t="ENVMAP_TYPE_CUBE";break;case qr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function zm(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case cs:t="ENVMAP_MODE_REFRACTION";break}return t}function Vm(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case wl:t="ENVMAP_BLENDING_MULTIPLY";break;case Fh:t="ENVMAP_BLENDING_MIX";break;case Bh:t="ENVMAP_BLENDING_ADD";break}return t}function km(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Gm(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=Fm(e),l=Bm(e),h=zm(e),u=Vm(e),p=km(e),f=Pm(e),g=Rm(r),v=s.createProgram();let m,d,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ns).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ns).join(`
`),d.length>0&&(d+=`
`)):(m=[pl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ns).join(`
`),d=[pl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ci?"#define TONE_MAPPING":"",e.toneMapping!==ci?ie.tonemapping_pars_fragment:"",e.toneMapping!==ci?Am("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ie.colorspace_pars_fragment,Em("linearToOutputTexel",e.outputColorSpace),Cm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ns).join(`
`)),a=Ro(a),a=ul(a,e),a=dl(a,e),o=Ro(o),o=ul(o,e),o=dl(o,e),a=fl(a),o=fl(o),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",e.glslVersion===ac?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ac?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const M=x+m+a,_=x+d+o,C=cl(s,s.VERTEX_SHADER,M),E=cl(s,s.FRAGMENT_SHADER,_);s.attachShader(v,C),s.attachShader(v,E),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function w(P){if(i.debug.checkShaderErrors){const I=s.getProgramInfoLog(v).trim(),U=s.getShaderInfoLog(C).trim(),V=s.getShaderInfoLog(E).trim();let X=!0,O=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,C,E);else{const Z=hl(s,C,"vertex"),B=hl(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+I+`
`+Z+`
`+B)}else I!==""?console.warn("THREE.WebGLProgram: Program Info Log:",I):(U===""||V==="")&&(O=!1);O&&(P.diagnostics={runnable:X,programLog:I,vertexShader:{log:U,prefix:m},fragmentShader:{log:V,prefix:d}})}s.deleteShader(C),s.deleteShader(E),A=new Or(s,v),b=Dm(s,v)}let A;this.getUniforms=function(){return A===void 0&&w(this),A};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(v,wm)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Sm++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=C,this.fragmentShader=E,this}let Hm=0;class Wm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Xm(t),e.set(t,n)),n}}class Xm{constructor(t){this.id=Hm++,this.code=t,this.usedTimes=0}}function qm(i,t,e,n,s,r,a){const o=new Ho,c=new Wm,l=new Set,h=[],u=s.logarithmicDepthBuffer,p=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return l.add(b),b===0?"uv":`uv${b}`}function m(b,y,P,I,U){const V=I.fog,X=U.geometry,O=b.isMeshStandardMaterial?I.environment:null,Z=(b.isMeshStandardMaterial?e:t).get(b.envMap||O),B=Z&&Z.mapping===qr?Z.image.height:null,J=g[b.type];b.precision!==null&&(f=s.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));const $=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,ot=$!==void 0?$.length:0;let yt=0;X.morphAttributes.position!==void 0&&(yt=1),X.morphAttributes.normal!==void 0&&(yt=2),X.morphAttributes.color!==void 0&&(yt=3);let Ot,z,F,G;if(J){const oe=Pn[J];Ot=oe.vertexShader,z=oe.fragmentShader}else Ot=b.vertexShader,z=b.fragmentShader,c.update(b),F=c.getVertexShaderID(b),G=c.getFragmentShaderID(b);const W=i.getRenderTarget(),K=i.state.buffers.depth.getReversed(),ft=U.isInstancedMesh===!0,ut=U.isBatchedMesh===!0,mt=!!b.map,wt=!!b.matcap,Dt=!!Z,L=!!b.aoMap,kt=!!b.lightMap,j=!!b.bumpMap,ct=!!b.normalMap,et=!!b.displacementMap,vt=!!b.emissiveMap,lt=!!b.metalnessMap,D=!!b.roughnessMap,T=b.anisotropy>0,H=b.clearcoat>0,Q=b.dispersion>0,at=b.iridescence>0,st=b.sheen>0,_t=b.transmission>0,ht=T&&!!b.anisotropyMap,xt=H&&!!b.clearcoatMap,Vt=H&&!!b.clearcoatNormalMap,gt=H&&!!b.clearcoatRoughnessMap,St=at&&!!b.iridescenceMap,Bt=at&&!!b.iridescenceThicknessMap,zt=st&&!!b.sheenColorMap,Ct=st&&!!b.sheenRoughnessMap,Jt=!!b.specularMap,Xt=!!b.specularColorMap,Qt=!!b.specularIntensityMap,k=_t&&!!b.transmissionMap,bt=_t&&!!b.thicknessMap,it=!!b.gradientMap,dt=!!b.alphaMap,Et=b.alphaTest>0,Tt=!!b.alphaHash,Zt=!!b.extensions;let be=ci;b.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(be=i.toneMapping);const Re={shaderID:J,shaderType:b.type,shaderName:b.name,vertexShader:Ot,fragmentShader:z,defines:b.defines,customVertexShaderID:F,customFragmentShaderID:G,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:ut,batchingColor:ut&&U._colorsTexture!==null,instancing:ft,instancingColor:ft&&U.instanceColor!==null,instancingMorph:ft&&U.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:W===null?i.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:ls,alphaToCoverage:!!b.alphaToCoverage,map:mt,matcap:wt,envMap:Dt,envMapMode:Dt&&Z.mapping,envMapCubeUVHeight:B,aoMap:L,lightMap:kt,bumpMap:j,normalMap:ct,displacementMap:p&&et,emissiveMap:vt,normalMapObjectSpace:ct&&b.normalMapType===Zh,normalMapTangentSpace:ct&&b.normalMapType===Ul,metalnessMap:lt,roughnessMap:D,anisotropy:T,anisotropyMap:ht,clearcoat:H,clearcoatMap:xt,clearcoatNormalMap:Vt,clearcoatRoughnessMap:gt,dispersion:Q,iridescence:at,iridescenceMap:St,iridescenceThicknessMap:Bt,sheen:st,sheenColorMap:zt,sheenRoughnessMap:Ct,specularMap:Jt,specularColorMap:Xt,specularIntensityMap:Qt,transmission:_t,transmissionMap:k,thicknessMap:bt,gradientMap:it,opaque:b.transparent===!1&&b.blending===ns&&b.alphaToCoverage===!1,alphaMap:dt,alphaTest:Et,alphaHash:Tt,combine:b.combine,mapUv:mt&&v(b.map.channel),aoMapUv:L&&v(b.aoMap.channel),lightMapUv:kt&&v(b.lightMap.channel),bumpMapUv:j&&v(b.bumpMap.channel),normalMapUv:ct&&v(b.normalMap.channel),displacementMapUv:et&&v(b.displacementMap.channel),emissiveMapUv:vt&&v(b.emissiveMap.channel),metalnessMapUv:lt&&v(b.metalnessMap.channel),roughnessMapUv:D&&v(b.roughnessMap.channel),anisotropyMapUv:ht&&v(b.anisotropyMap.channel),clearcoatMapUv:xt&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Vt&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:gt&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:St&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Bt&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:Ct&&v(b.sheenRoughnessMap.channel),specularMapUv:Jt&&v(b.specularMap.channel),specularColorMapUv:Xt&&v(b.specularColorMap.channel),specularIntensityMapUv:Qt&&v(b.specularIntensityMap.channel),transmissionMapUv:k&&v(b.transmissionMap.channel),thicknessMapUv:bt&&v(b.thicknessMap.channel),alphaMapUv:dt&&v(b.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(ct||T),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!X.attributes.uv&&(mt||dt),fog:!!V,useFog:b.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:K,skinning:U.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:yt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:be,decodeVideoTexture:mt&&b.map.isVideoTexture===!0&&ue.getTransfer(b.map.colorSpace)===ye,decodeVideoTextureEmissive:vt&&b.emissiveMap.isVideoTexture===!0&&ue.getTransfer(b.emissiveMap.colorSpace)===ye,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===_e,flipSided:b.side===Ze,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Zt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&b.extensions.multiDraw===!0||ut)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Re.vertexUv1s=l.has(1),Re.vertexUv2s=l.has(2),Re.vertexUv3s=l.has(3),l.clear(),Re}function d(b){const y=[];if(b.shaderID?y.push(b.shaderID):(y.push(b.customVertexShaderID),y.push(b.customFragmentShaderID)),b.defines!==void 0)for(const P in b.defines)y.push(P),y.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(x(y,b),M(y,b),y.push(i.outputColorSpace)),y.push(b.customProgramCacheKey),y.join()}function x(b,y){b.push(y.precision),b.push(y.outputColorSpace),b.push(y.envMapMode),b.push(y.envMapCubeUVHeight),b.push(y.mapUv),b.push(y.alphaMapUv),b.push(y.lightMapUv),b.push(y.aoMapUv),b.push(y.bumpMapUv),b.push(y.normalMapUv),b.push(y.displacementMapUv),b.push(y.emissiveMapUv),b.push(y.metalnessMapUv),b.push(y.roughnessMapUv),b.push(y.anisotropyMapUv),b.push(y.clearcoatMapUv),b.push(y.clearcoatNormalMapUv),b.push(y.clearcoatRoughnessMapUv),b.push(y.iridescenceMapUv),b.push(y.iridescenceThicknessMapUv),b.push(y.sheenColorMapUv),b.push(y.sheenRoughnessMapUv),b.push(y.specularMapUv),b.push(y.specularColorMapUv),b.push(y.specularIntensityMapUv),b.push(y.transmissionMapUv),b.push(y.thicknessMapUv),b.push(y.combine),b.push(y.fogExp2),b.push(y.sizeAttenuation),b.push(y.morphTargetsCount),b.push(y.morphAttributeCount),b.push(y.numDirLights),b.push(y.numPointLights),b.push(y.numSpotLights),b.push(y.numSpotLightMaps),b.push(y.numHemiLights),b.push(y.numRectAreaLights),b.push(y.numDirLightShadows),b.push(y.numPointLightShadows),b.push(y.numSpotLightShadows),b.push(y.numSpotLightShadowsWithMaps),b.push(y.numLightProbes),b.push(y.shadowMapType),b.push(y.toneMapping),b.push(y.numClippingPlanes),b.push(y.numClipIntersection),b.push(y.depthPacking)}function M(b,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),b.push(o.mask)}function _(b){const y=g[b.type];let P;if(y){const I=Pn[y];P=kr.clone(I.uniforms)}else P=b.uniforms;return P}function C(b,y){let P;for(let I=0,U=h.length;I<U;I++){const V=h[I];if(V.cacheKey===y){P=V,++P.usedTimes;break}}return P===void 0&&(P=new Gm(i,y,b,r),h.push(P)),P}function E(b){if(--b.usedTimes===0){const y=h.indexOf(b);h[y]=h[h.length-1],h.pop(),b.destroy()}}function w(b){c.remove(b)}function A(){c.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:_,acquireProgram:C,releaseProgram:E,releaseShaderCache:w,programs:h,dispose:A}}function Ym(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Zm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function ml(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function gl(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,p,f,g,v,m){let d=i[t];return d===void 0?(d={id:u.id,object:u,geometry:p,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[t]=d):(d.id=u.id,d.object=u,d.geometry=p,d.material=f,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=v,d.group=m),t++,d}function o(u,p,f,g,v,m){const d=a(u,p,f,g,v,m);f.transmission>0?n.push(d):f.transparent===!0?s.push(d):e.push(d)}function c(u,p,f,g,v,m){const d=a(u,p,f,g,v,m);f.transmission>0?n.unshift(d):f.transparent===!0?s.unshift(d):e.unshift(d)}function l(u,p){e.length>1&&e.sort(u||Zm),n.length>1&&n.sort(p||ml),s.length>1&&s.sort(p||ml)}function h(){for(let u=t,p=i.length;u<p;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function jm(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new gl,i.set(n,[a])):s>=r.length?(a=new gl,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function $m(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new S,color:new pt};break;case"SpotLight":e={position:new S,direction:new S,color:new pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new S,color:new pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new S,skyColor:new pt,groundColor:new pt};break;case"RectAreaLight":e={color:new pt,position:new S,halfWidth:new S,halfHeight:new S};break}return i[t.id]=e,e}}}function Jm(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Km=0;function Qm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function tg(i){const t=new $m,e=Jm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new S);const s=new S,r=new pe,a=new pe;function o(l){let h=0,u=0,p=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,g=0,v=0,m=0,d=0,x=0,M=0,_=0,C=0,E=0,w=0;l.sort(Qm);for(let b=0,y=l.length;b<y;b++){const P=l[b],I=P.color,U=P.intensity,V=P.distance,X=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=I.r*U,u+=I.g*U,p+=I.b*U;else if(P.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(P.sh.coefficients[O],U);w++}else if(P.isDirectionalLight){const O=t.get(P);if(O.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Z=P.shadow,B=e.get(P);B.shadowIntensity=Z.intensity,B.shadowBias=Z.bias,B.shadowNormalBias=Z.normalBias,B.shadowRadius=Z.radius,B.shadowMapSize=Z.mapSize,n.directionalShadow[f]=B,n.directionalShadowMap[f]=X,n.directionalShadowMatrix[f]=P.shadow.matrix,x++}n.directional[f]=O,f++}else if(P.isSpotLight){const O=t.get(P);O.position.setFromMatrixPosition(P.matrixWorld),O.color.copy(I).multiplyScalar(U),O.distance=V,O.coneCos=Math.cos(P.angle),O.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),O.decay=P.decay,n.spot[v]=O;const Z=P.shadow;if(P.map&&(n.spotLightMap[C]=P.map,C++,Z.updateMatrices(P),P.castShadow&&E++),n.spotLightMatrix[v]=Z.matrix,P.castShadow){const B=e.get(P);B.shadowIntensity=Z.intensity,B.shadowBias=Z.bias,B.shadowNormalBias=Z.normalBias,B.shadowRadius=Z.radius,B.shadowMapSize=Z.mapSize,n.spotShadow[v]=B,n.spotShadowMap[v]=X,_++}v++}else if(P.isRectAreaLight){const O=t.get(P);O.color.copy(I).multiplyScalar(U),O.halfWidth.set(P.width*.5,0,0),O.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=O,m++}else if(P.isPointLight){const O=t.get(P);if(O.color.copy(P.color).multiplyScalar(P.intensity),O.distance=P.distance,O.decay=P.decay,P.castShadow){const Z=P.shadow,B=e.get(P);B.shadowIntensity=Z.intensity,B.shadowBias=Z.bias,B.shadowNormalBias=Z.normalBias,B.shadowRadius=Z.radius,B.shadowMapSize=Z.mapSize,B.shadowCameraNear=Z.camera.near,B.shadowCameraFar=Z.camera.far,n.pointShadow[g]=B,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=P.shadow.matrix,M++}n.point[g]=O,g++}else if(P.isHemisphereLight){const O=t.get(P);O.skyColor.copy(P.color).multiplyScalar(U),O.groundColor.copy(P.groundColor).multiplyScalar(U),n.hemi[d]=O,d++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Pt.LTC_FLOAT_1,n.rectAreaLTC2=Pt.LTC_FLOAT_2):(n.rectAreaLTC1=Pt.LTC_HALF_1,n.rectAreaLTC2=Pt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=p;const A=n.hash;(A.directionalLength!==f||A.pointLength!==g||A.spotLength!==v||A.rectAreaLength!==m||A.hemiLength!==d||A.numDirectionalShadows!==x||A.numPointShadows!==M||A.numSpotShadows!==_||A.numSpotMaps!==C||A.numLightProbes!==w)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=_+C-E,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=w,A.directionalLength=f,A.pointLength=g,A.spotLength=v,A.rectAreaLength=m,A.hemiLength=d,A.numDirectionalShadows=x,A.numPointShadows=M,A.numSpotShadows=_,A.numSpotMaps=C,A.numLightProbes=w,n.version=Km++)}function c(l,h){let u=0,p=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let d=0,x=l.length;d<x;d++){const M=l[d];if(M.isDirectionalLight){const _=n.directional[u];_.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),u++}else if(M.isSpotLight){const _=n.spot[f];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),f++}else if(M.isRectAreaLight){const _=n.rectArea[g];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),_.halfWidth.set(M.width*.5,0,0),_.halfHeight.set(0,M.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){const _=n.point[p];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),p++}else if(M.isHemisphereLight){const _=n.hemi[v];_.direction.setFromMatrixPosition(M.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:o,setupView:c,state:n}}function vl(i){const t=new tg(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function eg(i){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new vl(i),t.set(s,[o])):r>=a.length?(o=new vl(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const ng=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ig=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function sg(i,t,e){let n=new Xo;const s=new rt,r=new rt,a=new we,o=new Ed({depthPacking:Yh}),c=new Ad,l={},h=e.maxTextureSize,u={[$n]:Ze,[Ze]:$n,[_e]:_e},p=new Se({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:ng,fragmentShader:ig}),f=p.clone();f.defines.HORIZONTAL_PASS=1;const g=new ne;g.setAttribute("position",new Wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new N(g,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=yl;let d=this.type;this.render=function(E,w,A){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const b=i.getRenderTarget(),y=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),I=i.state;I.setBlending(qn),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const U=d!==Hn&&this.type===Hn,V=d===Hn&&this.type!==Hn;for(let X=0,O=E.length;X<O;X++){const Z=E[X],B=Z.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const J=B.getFrameExtents();if(s.multiply(J),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,B.mapSize.y=r.y)),B.map===null||U===!0||V===!0){const ot=this.type!==Hn?{minFilter:dn,magFilter:dn}:{};B.map!==null&&B.map.dispose(),B.map=new An(s.x,s.y,ot),B.map.texture.name=Z.name+".shadowMap",B.camera.updateProjectionMatrix()}i.setRenderTarget(B.map),i.clear();const $=B.getViewportCount();for(let ot=0;ot<$;ot++){const yt=B.getViewport(ot);a.set(r.x*yt.x,r.y*yt.y,r.x*yt.z,r.y*yt.w),I.viewport(a),B.updateMatrices(Z,ot),n=B.getFrustum(),_(w,A,B.camera,Z,this.type)}B.isPointLightShadow!==!0&&this.type===Hn&&x(B,A),B.needsUpdate=!1}d=this.type,m.needsUpdate=!1,i.setRenderTarget(b,y,P)};function x(E,w){const A=t.update(v);p.defines.VSM_SAMPLES!==E.blurSamples&&(p.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new An(s.x,s.y)),p.uniforms.shadow_pass.value=E.map.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(w,null,A,p,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(w,null,A,f,v,null)}function M(E,w,A,b){let y=null;const P=A.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)y=P;else if(y=A.isPointLight===!0?c:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const I=y.uuid,U=w.uuid;let V=l[I];V===void 0&&(V={},l[I]=V);let X=V[U];X===void 0&&(X=y.clone(),V[U]=X,w.addEventListener("dispose",C)),y=X}if(y.visible=w.visible,y.wireframe=w.wireframe,b===Hn?y.side=w.shadowSide!==null?w.shadowSide:w.side:y.side=w.shadowSide!==null?w.shadowSide:u[w.side],y.alphaMap=w.alphaMap,y.alphaTest=w.alphaTest,y.map=w.map,y.clipShadows=w.clipShadows,y.clippingPlanes=w.clippingPlanes,y.clipIntersection=w.clipIntersection,y.displacementMap=w.displacementMap,y.displacementScale=w.displacementScale,y.displacementBias=w.displacementBias,y.wireframeLinewidth=w.wireframeLinewidth,y.linewidth=w.linewidth,A.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const I=i.properties.get(y);I.light=A}return y}function _(E,w,A,b,y){if(E.visible===!1)return;if(E.layers.test(w.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===Hn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,E.matrixWorld);const U=t.update(E),V=E.material;if(Array.isArray(V)){const X=U.groups;for(let O=0,Z=X.length;O<Z;O++){const B=X[O],J=V[B.materialIndex];if(J&&J.visible){const $=M(E,J,b,y);E.onBeforeShadow(i,E,w,A,U,$,B),i.renderBufferDirect(A,null,U,$,E,B),E.onAfterShadow(i,E,w,A,U,$,B)}}}else if(V.visible){const X=M(E,V,b,y);E.onBeforeShadow(i,E,w,A,U,X,null),i.renderBufferDirect(A,null,U,X,E,null),E.onAfterShadow(i,E,w,A,U,X,null)}}const I=E.children;for(let U=0,V=I.length;U<V;U++)_(I[U],w,A,b,y)}function C(E){E.target.removeEventListener("dispose",C);for(const A in l){const b=l[A],y=E.target.uuid;y in b&&(b[y].dispose(),delete b[y])}}}const rg={[za]:Va,[ka]:Wa,[Ga]:Xa,[as]:Ha,[Va]:za,[Wa]:ka,[Xa]:Ga,[Ha]:as};function ag(i,t){function e(){let k=!1;const bt=new we;let it=null;const dt=new we(0,0,0,0);return{setMask:function(Et){it!==Et&&!k&&(i.colorMask(Et,Et,Et,Et),it=Et)},setLocked:function(Et){k=Et},setClear:function(Et,Tt,Zt,be,Re){Re===!0&&(Et*=be,Tt*=be,Zt*=be),bt.set(Et,Tt,Zt,be),dt.equals(bt)===!1&&(i.clearColor(Et,Tt,Zt,be),dt.copy(bt))},reset:function(){k=!1,it=null,dt.set(-1,0,0,0)}}}function n(){let k=!1,bt=!1,it=null,dt=null,Et=null;return{setReversed:function(Tt){if(bt!==Tt){const Zt=t.get("EXT_clip_control");Tt?Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.ZERO_TO_ONE_EXT):Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.NEGATIVE_ONE_TO_ONE_EXT),bt=Tt;const be=Et;Et=null,this.setClear(be)}},getReversed:function(){return bt},setTest:function(Tt){Tt?W(i.DEPTH_TEST):K(i.DEPTH_TEST)},setMask:function(Tt){it!==Tt&&!k&&(i.depthMask(Tt),it=Tt)},setFunc:function(Tt){if(bt&&(Tt=rg[Tt]),dt!==Tt){switch(Tt){case za:i.depthFunc(i.NEVER);break;case Va:i.depthFunc(i.ALWAYS);break;case ka:i.depthFunc(i.LESS);break;case as:i.depthFunc(i.LEQUAL);break;case Ga:i.depthFunc(i.EQUAL);break;case Ha:i.depthFunc(i.GEQUAL);break;case Wa:i.depthFunc(i.GREATER);break;case Xa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}dt=Tt}},setLocked:function(Tt){k=Tt},setClear:function(Tt){Et!==Tt&&(bt&&(Tt=1-Tt),i.clearDepth(Tt),Et=Tt)},reset:function(){k=!1,it=null,dt=null,Et=null,bt=!1}}}function s(){let k=!1,bt=null,it=null,dt=null,Et=null,Tt=null,Zt=null,be=null,Re=null;return{setTest:function(oe){k||(oe?W(i.STENCIL_TEST):K(i.STENCIL_TEST))},setMask:function(oe){bt!==oe&&!k&&(i.stencilMask(oe),bt=oe)},setFunc:function(oe,rn,pn){(it!==oe||dt!==rn||Et!==pn)&&(i.stencilFunc(oe,rn,pn),it=oe,dt=rn,Et=pn)},setOp:function(oe,rn,pn){(Tt!==oe||Zt!==rn||be!==pn)&&(i.stencilOp(oe,rn,pn),Tt=oe,Zt=rn,be=pn)},setLocked:function(oe){k=oe},setClear:function(oe){Re!==oe&&(i.clearStencil(oe),Re=oe)},reset:function(){k=!1,bt=null,it=null,dt=null,Et=null,Tt=null,Zt=null,be=null,Re=null}}}const r=new e,a=new n,o=new s,c=new WeakMap,l=new WeakMap;let h={},u={},p=new WeakMap,f=[],g=null,v=!1,m=null,d=null,x=null,M=null,_=null,C=null,E=null,w=new pt(0,0,0),A=0,b=!1,y=null,P=null,I=null,U=null,V=null;const X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,Z=0;const B=i.getParameter(i.VERSION);B.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(B)[1]),O=Z>=1):B.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),O=Z>=2);let J=null,$={};const ot=i.getParameter(i.SCISSOR_BOX),yt=i.getParameter(i.VIEWPORT),Ot=new we().fromArray(ot),z=new we().fromArray(yt);function F(k,bt,it,dt){const Et=new Uint8Array(4),Tt=i.createTexture();i.bindTexture(k,Tt),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Zt=0;Zt<it;Zt++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(bt,0,i.RGBA,1,1,dt,0,i.RGBA,i.UNSIGNED_BYTE,Et):i.texImage2D(bt+Zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Et);return Tt}const G={};G[i.TEXTURE_2D]=F(i.TEXTURE_2D,i.TEXTURE_2D,1),G[i.TEXTURE_CUBE_MAP]=F(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),G[i.TEXTURE_2D_ARRAY]=F(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),G[i.TEXTURE_3D]=F(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),W(i.DEPTH_TEST),a.setFunc(as),j(!1),ct(nc),W(i.CULL_FACE),L(qn);function W(k){h[k]!==!0&&(i.enable(k),h[k]=!0)}function K(k){h[k]!==!1&&(i.disable(k),h[k]=!1)}function ft(k,bt){return u[k]!==bt?(i.bindFramebuffer(k,bt),u[k]=bt,k===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=bt),k===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=bt),!0):!1}function ut(k,bt){let it=f,dt=!1;if(k){it=p.get(bt),it===void 0&&(it=[],p.set(bt,it));const Et=k.textures;if(it.length!==Et.length||it[0]!==i.COLOR_ATTACHMENT0){for(let Tt=0,Zt=Et.length;Tt<Zt;Tt++)it[Tt]=i.COLOR_ATTACHMENT0+Tt;it.length=Et.length,dt=!0}}else it[0]!==i.BACK&&(it[0]=i.BACK,dt=!0);dt&&i.drawBuffers(it)}function mt(k){return g!==k?(i.useProgram(k),g=k,!0):!1}const wt={[wi]:i.FUNC_ADD,[Mh]:i.FUNC_SUBTRACT,[yh]:i.FUNC_REVERSE_SUBTRACT};wt[wh]=i.MIN,wt[Sh]=i.MAX;const Dt={[bh]:i.ZERO,[Th]:i.ONE,[Eh]:i.SRC_COLOR,[Fa]:i.SRC_ALPHA,[Ih]:i.SRC_ALPHA_SATURATE,[Rh]:i.DST_COLOR,[Ch]:i.DST_ALPHA,[Ah]:i.ONE_MINUS_SRC_COLOR,[Ba]:i.ONE_MINUS_SRC_ALPHA,[Dh]:i.ONE_MINUS_DST_COLOR,[Ph]:i.ONE_MINUS_DST_ALPHA,[Lh]:i.CONSTANT_COLOR,[Uh]:i.ONE_MINUS_CONSTANT_COLOR,[Nh]:i.CONSTANT_ALPHA,[Oh]:i.ONE_MINUS_CONSTANT_ALPHA};function L(k,bt,it,dt,Et,Tt,Zt,be,Re,oe){if(k===qn){v===!0&&(K(i.BLEND),v=!1);return}if(v===!1&&(W(i.BLEND),v=!0),k!==xh){if(k!==m||oe!==b){if((d!==wi||_!==wi)&&(i.blendEquation(i.FUNC_ADD),d=wi,_=wi),oe)switch(k){case ns:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFunc(i.ONE,i.ONE);break;case ic:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case ns:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ic:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}x=null,M=null,C=null,E=null,w.set(0,0,0),A=0,m=k,b=oe}return}Et=Et||bt,Tt=Tt||it,Zt=Zt||dt,(bt!==d||Et!==_)&&(i.blendEquationSeparate(wt[bt],wt[Et]),d=bt,_=Et),(it!==x||dt!==M||Tt!==C||Zt!==E)&&(i.blendFuncSeparate(Dt[it],Dt[dt],Dt[Tt],Dt[Zt]),x=it,M=dt,C=Tt,E=Zt),(be.equals(w)===!1||Re!==A)&&(i.blendColor(be.r,be.g,be.b,Re),w.copy(be),A=Re),m=k,b=!1}function kt(k,bt){k.side===_e?K(i.CULL_FACE):W(i.CULL_FACE);let it=k.side===Ze;bt&&(it=!it),j(it),k.blending===ns&&k.transparent===!1?L(qn):L(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);const dt=k.stencilWrite;o.setTest(dt),dt&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),vt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?W(i.SAMPLE_ALPHA_TO_COVERAGE):K(i.SAMPLE_ALPHA_TO_COVERAGE)}function j(k){y!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),y=k)}function ct(k){k!==gh?(W(i.CULL_FACE),k!==P&&(k===nc?i.cullFace(i.BACK):k===vh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):K(i.CULL_FACE),P=k}function et(k){k!==I&&(O&&i.lineWidth(k),I=k)}function vt(k,bt,it){k?(W(i.POLYGON_OFFSET_FILL),(U!==bt||V!==it)&&(i.polygonOffset(bt,it),U=bt,V=it)):K(i.POLYGON_OFFSET_FILL)}function lt(k){k?W(i.SCISSOR_TEST):K(i.SCISSOR_TEST)}function D(k){k===void 0&&(k=i.TEXTURE0+X-1),J!==k&&(i.activeTexture(k),J=k)}function T(k,bt,it){it===void 0&&(J===null?it=i.TEXTURE0+X-1:it=J);let dt=$[it];dt===void 0&&(dt={type:void 0,texture:void 0},$[it]=dt),(dt.type!==k||dt.texture!==bt)&&(J!==it&&(i.activeTexture(it),J=it),i.bindTexture(k,bt||G[k]),dt.type=k,dt.texture=bt)}function H(){const k=$[J];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function Q(){try{i.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function at(){try{i.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function st(){try{i.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function _t(){try{i.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ht(){try{i.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function xt(){try{i.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Vt(){try{i.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function gt(){try{i.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function St(){try{i.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Bt(){try{i.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function zt(k){Ot.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),Ot.copy(k))}function Ct(k){z.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),z.copy(k))}function Jt(k,bt){let it=l.get(bt);it===void 0&&(it=new WeakMap,l.set(bt,it));let dt=it.get(k);dt===void 0&&(dt=i.getUniformBlockIndex(bt,k.name),it.set(k,dt))}function Xt(k,bt){const dt=l.get(bt).get(k);c.get(bt)!==dt&&(i.uniformBlockBinding(bt,dt,k.__bindingPointIndex),c.set(bt,dt))}function Qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},J=null,$={},u={},p=new WeakMap,f=[],g=null,v=!1,m=null,d=null,x=null,M=null,_=null,C=null,E=null,w=new pt(0,0,0),A=0,b=!1,y=null,P=null,I=null,U=null,V=null,Ot.set(0,0,i.canvas.width,i.canvas.height),z.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:W,disable:K,bindFramebuffer:ft,drawBuffers:ut,useProgram:mt,setBlending:L,setMaterial:kt,setFlipSided:j,setCullFace:ct,setLineWidth:et,setPolygonOffset:vt,setScissorTest:lt,activeTexture:D,bindTexture:T,unbindTexture:H,compressedTexImage2D:Q,compressedTexImage3D:at,texImage2D:St,texImage3D:Bt,updateUBOMapping:Jt,uniformBlockBinding:Xt,texStorage2D:Vt,texStorage3D:gt,texSubImage2D:st,texSubImage3D:_t,compressedTexSubImage2D:ht,compressedTexSubImage3D:xt,scissor:zt,viewport:Ct,reset:Qt}}function og(i,t,e,n,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new rt,h=new WeakMap;let u;const p=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(D,T){return f?new OffscreenCanvas(D,T):Vr("canvas")}function v(D,T,H){let Q=1;const at=lt(D);if((at.width>H||at.height>H)&&(Q=H/Math.max(at.width,at.height)),Q<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){const st=Math.floor(Q*at.width),_t=Math.floor(Q*at.height);u===void 0&&(u=g(st,_t));const ht=T?g(st,_t):u;return ht.width=st,ht.height=_t,ht.getContext("2d").drawImage(D,0,0,st,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+st+"x"+_t+")."),ht}else return"data"in D&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),D;return D}function m(D){return D.generateMipmaps}function d(D){i.generateMipmap(D)}function x(D){return D.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?i.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(D,T,H,Q,at=!1){if(D!==null){if(i[D]!==void 0)return i[D];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let st=T;if(T===i.RED&&(H===i.FLOAT&&(st=i.R32F),H===i.HALF_FLOAT&&(st=i.R16F),H===i.UNSIGNED_BYTE&&(st=i.R8)),T===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(st=i.R8UI),H===i.UNSIGNED_SHORT&&(st=i.R16UI),H===i.UNSIGNED_INT&&(st=i.R32UI),H===i.BYTE&&(st=i.R8I),H===i.SHORT&&(st=i.R16I),H===i.INT&&(st=i.R32I)),T===i.RG&&(H===i.FLOAT&&(st=i.RG32F),H===i.HALF_FLOAT&&(st=i.RG16F),H===i.UNSIGNED_BYTE&&(st=i.RG8)),T===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(st=i.RG8UI),H===i.UNSIGNED_SHORT&&(st=i.RG16UI),H===i.UNSIGNED_INT&&(st=i.RG32UI),H===i.BYTE&&(st=i.RG8I),H===i.SHORT&&(st=i.RG16I),H===i.INT&&(st=i.RG32I)),T===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(st=i.RGB8UI),H===i.UNSIGNED_SHORT&&(st=i.RGB16UI),H===i.UNSIGNED_INT&&(st=i.RGB32UI),H===i.BYTE&&(st=i.RGB8I),H===i.SHORT&&(st=i.RGB16I),H===i.INT&&(st=i.RGB32I)),T===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(st=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(st=i.RGBA16UI),H===i.UNSIGNED_INT&&(st=i.RGBA32UI),H===i.BYTE&&(st=i.RGBA8I),H===i.SHORT&&(st=i.RGBA16I),H===i.INT&&(st=i.RGBA32I)),T===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&(st=i.RGB9_E5),T===i.RGBA){const _t=at?Br:ue.getTransfer(Q);H===i.FLOAT&&(st=i.RGBA32F),H===i.HALF_FLOAT&&(st=i.RGBA16F),H===i.UNSIGNED_BYTE&&(st=_t===ye?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(st=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(st=i.RGB5_A1)}return(st===i.R16F||st===i.R32F||st===i.RG16F||st===i.RG32F||st===i.RGBA16F||st===i.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function _(D,T){let H;return D?T===null||T===Ai||T===Hs?H=i.DEPTH24_STENCIL8:T===In?H=i.DEPTH32F_STENCIL8:T===Gs&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Ai||T===Hs?H=i.DEPTH_COMPONENT24:T===In?H=i.DEPTH_COMPONENT32F:T===Gs&&(H=i.DEPTH_COMPONENT16),H}function C(D,T){return m(D)===!0||D.isFramebufferTexture&&D.minFilter!==dn&&D.minFilter!==Dn?Math.log2(Math.max(T.width,T.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?T.mipmaps.length:1}function E(D){const T=D.target;T.removeEventListener("dispose",E),A(T),T.isVideoTexture&&h.delete(T)}function w(D){const T=D.target;T.removeEventListener("dispose",w),y(T)}function A(D){const T=n.get(D);if(T.__webglInit===void 0)return;const H=D.source,Q=p.get(H);if(Q){const at=Q[T.__cacheKey];at.usedTimes--,at.usedTimes===0&&b(D),Object.keys(Q).length===0&&p.delete(H)}n.remove(D)}function b(D){const T=n.get(D);i.deleteTexture(T.__webglTexture);const H=D.source,Q=p.get(H);delete Q[T.__cacheKey],a.memory.textures--}function y(D){const T=n.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),n.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(T.__webglFramebuffer[Q]))for(let at=0;at<T.__webglFramebuffer[Q].length;at++)i.deleteFramebuffer(T.__webglFramebuffer[Q][at]);else i.deleteFramebuffer(T.__webglFramebuffer[Q]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[Q])}else{if(Array.isArray(T.__webglFramebuffer))for(let Q=0;Q<T.__webglFramebuffer.length;Q++)i.deleteFramebuffer(T.__webglFramebuffer[Q]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Q=0;Q<T.__webglColorRenderbuffer.length;Q++)T.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[Q]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const H=D.textures;for(let Q=0,at=H.length;Q<at;Q++){const st=n.get(H[Q]);st.__webglTexture&&(i.deleteTexture(st.__webglTexture),a.memory.textures--),n.remove(H[Q])}n.remove(D)}let P=0;function I(){P=0}function U(){const D=P;return D>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+s.maxTextures),P+=1,D}function V(D){const T=[];return T.push(D.wrapS),T.push(D.wrapT),T.push(D.wrapR||0),T.push(D.magFilter),T.push(D.minFilter),T.push(D.anisotropy),T.push(D.internalFormat),T.push(D.format),T.push(D.type),T.push(D.generateMipmaps),T.push(D.premultiplyAlpha),T.push(D.flipY),T.push(D.unpackAlignment),T.push(D.colorSpace),T.join()}function X(D,T){const H=n.get(D);if(D.isVideoTexture&&et(D),D.isRenderTargetTexture===!1&&D.version>0&&H.__version!==D.version){const Q=D.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{z(H,D,T);return}}e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+T)}function O(D,T){const H=n.get(D);if(D.version>0&&H.__version!==D.version){z(H,D,T);return}e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+T)}function Z(D,T){const H=n.get(D);if(D.version>0&&H.__version!==D.version){z(H,D,T);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+T)}function B(D,T){const H=n.get(D);if(D.version>0&&H.__version!==D.version){F(H,D,T);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+T)}const J={[tn]:i.REPEAT,[bi]:i.CLAMP_TO_EDGE,[Za]:i.MIRRORED_REPEAT},$={[dn]:i.NEAREST,[Xh]:i.NEAREST_MIPMAP_NEAREST,[Js]:i.NEAREST_MIPMAP_LINEAR,[Dn]:i.LINEAR,[na]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},ot={[jh]:i.NEVER,[eu]:i.ALWAYS,[$h]:i.LESS,[Nl]:i.LEQUAL,[Jh]:i.EQUAL,[tu]:i.GEQUAL,[Kh]:i.GREATER,[Qh]:i.NOTEQUAL};function yt(D,T){if(T.type===In&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===Dn||T.magFilter===na||T.magFilter===Js||T.magFilter===Ti||T.minFilter===Dn||T.minFilter===na||T.minFilter===Js||T.minFilter===Ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(D,i.TEXTURE_WRAP_S,J[T.wrapS]),i.texParameteri(D,i.TEXTURE_WRAP_T,J[T.wrapT]),(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)&&i.texParameteri(D,i.TEXTURE_WRAP_R,J[T.wrapR]),i.texParameteri(D,i.TEXTURE_MAG_FILTER,$[T.magFilter]),i.texParameteri(D,i.TEXTURE_MIN_FILTER,$[T.minFilter]),T.compareFunction&&(i.texParameteri(D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(D,i.TEXTURE_COMPARE_FUNC,ot[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===dn||T.minFilter!==Js&&T.minFilter!==Ti||T.type===In&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){const H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(D,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Ot(D,T){let H=!1;D.__webglInit===void 0&&(D.__webglInit=!0,T.addEventListener("dispose",E));const Q=T.source;let at=p.get(Q);at===void 0&&(at={},p.set(Q,at));const st=V(T);if(st!==D.__cacheKey){at[st]===void 0&&(at[st]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,H=!0),at[st].usedTimes++;const _t=at[D.__cacheKey];_t!==void 0&&(at[D.__cacheKey].usedTimes--,_t.usedTimes===0&&b(T)),D.__cacheKey=st,D.__webglTexture=at[st].texture}return H}function z(D,T,H){let Q=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(Q=i.TEXTURE_3D);const at=Ot(D,T),st=T.source;e.bindTexture(Q,D.__webglTexture,i.TEXTURE0+H);const _t=n.get(st);if(st.version!==_t.__version||at===!0){e.activeTexture(i.TEXTURE0+H);const ht=ue.getPrimaries(ue.workingColorSpace),xt=T.colorSpace===ai?null:ue.getPrimaries(T.colorSpace),Vt=T.colorSpace===ai||ht===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Vt);let gt=v(T.image,!1,s.maxTextureSize);gt=vt(T,gt);const St=r.convert(T.format,T.colorSpace),Bt=r.convert(T.type);let zt=M(T.internalFormat,St,Bt,T.colorSpace,T.isVideoTexture);yt(Q,T);let Ct;const Jt=T.mipmaps,Xt=T.isVideoTexture!==!0,Qt=_t.__version===void 0||at===!0,k=st.dataReady,bt=C(T,gt);if(T.isDepthTexture)zt=_(T.format===Xs,T.type),Qt&&(Xt?e.texStorage2D(i.TEXTURE_2D,1,zt,gt.width,gt.height):e.texImage2D(i.TEXTURE_2D,0,zt,gt.width,gt.height,0,St,Bt,null));else if(T.isDataTexture)if(Jt.length>0){Xt&&Qt&&e.texStorage2D(i.TEXTURE_2D,bt,zt,Jt[0].width,Jt[0].height);for(let it=0,dt=Jt.length;it<dt;it++)Ct=Jt[it],Xt?k&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,Ct.width,Ct.height,St,Bt,Ct.data):e.texImage2D(i.TEXTURE_2D,it,zt,Ct.width,Ct.height,0,St,Bt,Ct.data);T.generateMipmaps=!1}else Xt?(Qt&&e.texStorage2D(i.TEXTURE_2D,bt,zt,gt.width,gt.height),k&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,gt.width,gt.height,St,Bt,gt.data)):e.texImage2D(i.TEXTURE_2D,0,zt,gt.width,gt.height,0,St,Bt,gt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Xt&&Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,zt,Jt[0].width,Jt[0].height,gt.depth);for(let it=0,dt=Jt.length;it<dt;it++)if(Ct=Jt[it],T.format!==En)if(St!==null)if(Xt){if(k)if(T.layerUpdates.size>0){const Et=Zc(Ct.width,Ct.height,T.format,T.type);for(const Tt of T.layerUpdates){const Zt=Ct.data.subarray(Tt*Et/Ct.data.BYTES_PER_ELEMENT,(Tt+1)*Et/Ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,Tt,Ct.width,Ct.height,1,St,Zt)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,Ct.width,Ct.height,gt.depth,St,Ct.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,it,zt,Ct.width,Ct.height,gt.depth,0,Ct.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?k&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,Ct.width,Ct.height,gt.depth,St,Bt,Ct.data):e.texImage3D(i.TEXTURE_2D_ARRAY,it,zt,Ct.width,Ct.height,gt.depth,0,St,Bt,Ct.data)}else{Xt&&Qt&&e.texStorage2D(i.TEXTURE_2D,bt,zt,Jt[0].width,Jt[0].height);for(let it=0,dt=Jt.length;it<dt;it++)Ct=Jt[it],T.format!==En?St!==null?Xt?k&&e.compressedTexSubImage2D(i.TEXTURE_2D,it,0,0,Ct.width,Ct.height,St,Ct.data):e.compressedTexImage2D(i.TEXTURE_2D,it,zt,Ct.width,Ct.height,0,Ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?k&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,Ct.width,Ct.height,St,Bt,Ct.data):e.texImage2D(i.TEXTURE_2D,it,zt,Ct.width,Ct.height,0,St,Bt,Ct.data)}else if(T.isDataArrayTexture)if(Xt){if(Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,zt,gt.width,gt.height,gt.depth),k)if(T.layerUpdates.size>0){const it=Zc(gt.width,gt.height,T.format,T.type);for(const dt of T.layerUpdates){const Et=gt.data.subarray(dt*it/gt.data.BYTES_PER_ELEMENT,(dt+1)*it/gt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,dt,gt.width,gt.height,1,St,Bt,Et)}T.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,gt.width,gt.height,gt.depth,St,Bt,gt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,zt,gt.width,gt.height,gt.depth,0,St,Bt,gt.data);else if(T.isData3DTexture)Xt?(Qt&&e.texStorage3D(i.TEXTURE_3D,bt,zt,gt.width,gt.height,gt.depth),k&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,gt.width,gt.height,gt.depth,St,Bt,gt.data)):e.texImage3D(i.TEXTURE_3D,0,zt,gt.width,gt.height,gt.depth,0,St,Bt,gt.data);else if(T.isFramebufferTexture){if(Qt)if(Xt)e.texStorage2D(i.TEXTURE_2D,bt,zt,gt.width,gt.height);else{let it=gt.width,dt=gt.height;for(let Et=0;Et<bt;Et++)e.texImage2D(i.TEXTURE_2D,Et,zt,it,dt,0,St,Bt,null),it>>=1,dt>>=1}}else if(Jt.length>0){if(Xt&&Qt){const it=lt(Jt[0]);e.texStorage2D(i.TEXTURE_2D,bt,zt,it.width,it.height)}for(let it=0,dt=Jt.length;it<dt;it++)Ct=Jt[it],Xt?k&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,St,Bt,Ct):e.texImage2D(i.TEXTURE_2D,it,zt,St,Bt,Ct);T.generateMipmaps=!1}else if(Xt){if(Qt){const it=lt(gt);e.texStorage2D(i.TEXTURE_2D,bt,zt,it.width,it.height)}k&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,St,Bt,gt)}else e.texImage2D(i.TEXTURE_2D,0,zt,St,Bt,gt);m(T)&&d(Q),_t.__version=st.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function F(D,T,H){if(T.image.length!==6)return;const Q=Ot(D,T),at=T.source;e.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+H);const st=n.get(at);if(at.version!==st.__version||Q===!0){e.activeTexture(i.TEXTURE0+H);const _t=ue.getPrimaries(ue.workingColorSpace),ht=T.colorSpace===ai?null:ue.getPrimaries(T.colorSpace),xt=T.colorSpace===ai||_t===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);const Vt=T.isCompressedTexture||T.image[0].isCompressedTexture,gt=T.image[0]&&T.image[0].isDataTexture,St=[];for(let dt=0;dt<6;dt++)!Vt&&!gt?St[dt]=v(T.image[dt],!0,s.maxCubemapSize):St[dt]=gt?T.image[dt].image:T.image[dt],St[dt]=vt(T,St[dt]);const Bt=St[0],zt=r.convert(T.format,T.colorSpace),Ct=r.convert(T.type),Jt=M(T.internalFormat,zt,Ct,T.colorSpace),Xt=T.isVideoTexture!==!0,Qt=st.__version===void 0||Q===!0,k=at.dataReady;let bt=C(T,Bt);yt(i.TEXTURE_CUBE_MAP,T);let it;if(Vt){Xt&&Qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Jt,Bt.width,Bt.height);for(let dt=0;dt<6;dt++){it=St[dt].mipmaps;for(let Et=0;Et<it.length;Et++){const Tt=it[Et];T.format!==En?zt!==null?Xt?k&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et,0,0,Tt.width,Tt.height,zt,Tt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et,Jt,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?k&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et,0,0,Tt.width,Tt.height,zt,Ct,Tt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et,Jt,Tt.width,Tt.height,0,zt,Ct,Tt.data)}}}else{if(it=T.mipmaps,Xt&&Qt){it.length>0&&bt++;const dt=lt(St[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Jt,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(gt){Xt?k&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,St[dt].width,St[dt].height,zt,Ct,St[dt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,Jt,St[dt].width,St[dt].height,0,zt,Ct,St[dt].data);for(let Et=0;Et<it.length;Et++){const Zt=it[Et].image[dt].image;Xt?k&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et+1,0,0,Zt.width,Zt.height,zt,Ct,Zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et+1,Jt,Zt.width,Zt.height,0,zt,Ct,Zt.data)}}else{Xt?k&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,zt,Ct,St[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,Jt,zt,Ct,St[dt]);for(let Et=0;Et<it.length;Et++){const Tt=it[Et];Xt?k&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et+1,0,0,zt,Ct,Tt.image[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Et+1,Jt,zt,Ct,Tt.image[dt])}}}m(T)&&d(i.TEXTURE_CUBE_MAP),st.__version=at.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function G(D,T,H,Q,at,st){const _t=r.convert(H.format,H.colorSpace),ht=r.convert(H.type),xt=M(H.internalFormat,_t,ht,H.colorSpace),Vt=n.get(T),gt=n.get(H);if(gt.__renderTarget=T,!Vt.__hasExternalTextures){const St=Math.max(1,T.width>>st),Bt=Math.max(1,T.height>>st);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,st,xt,St,Bt,T.depth,0,_t,ht,null):e.texImage2D(at,st,xt,St,Bt,0,_t,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,D),ct(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,at,gt.__webglTexture,0,j(T)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,at,gt.__webglTexture,st),e.bindFramebuffer(i.FRAMEBUFFER,null)}function W(D,T,H){if(i.bindRenderbuffer(i.RENDERBUFFER,D),T.depthBuffer){const Q=T.depthTexture,at=Q&&Q.isDepthTexture?Q.type:null,st=_(T.stencilBuffer,at),_t=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=j(T);ct(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ht,st,T.width,T.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,st,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,st,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,D)}else{const Q=T.textures;for(let at=0;at<Q.length;at++){const st=Q[at],_t=r.convert(st.format,st.colorSpace),ht=r.convert(st.type),xt=M(st.internalFormat,_t,ht,st.colorSpace),Vt=j(T);H&&ct(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Vt,xt,T.width,T.height):ct(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Vt,xt,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,xt,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function K(D,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,D),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=n.get(T.depthTexture);Q.__renderTarget=T,(!Q.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),X(T.depthTexture,0);const at=Q.__webglTexture,st=j(T);if(T.depthTexture.format===Ws)ct(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0);else if(T.depthTexture.format===Xs)ct(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0);else throw new Error("Unknown depthTexture format")}function ft(D){const T=n.get(D),H=D.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==D.depthTexture){const Q=D.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),Q){const at=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,Q.removeEventListener("dispose",at)};Q.addEventListener("dispose",at),T.__depthDisposeCallback=at}T.__boundDepthTexture=Q}if(D.depthTexture&&!T.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");K(T.__webglFramebuffer,D)}else if(H){T.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[Q]),T.__webglDepthbuffer[Q]===void 0)T.__webglDepthbuffer[Q]=i.createRenderbuffer(),W(T.__webglDepthbuffer[Q],D,!1);else{const at=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=T.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,st),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,st)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),W(T.__webglDepthbuffer,D,!1);else{const Q=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,at)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(D,T,H){const Q=n.get(D);T!==void 0&&G(Q.__webglFramebuffer,D,D.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&ft(D)}function mt(D){const T=D.texture,H=n.get(D),Q=n.get(T);D.addEventListener("dispose",w);const at=D.textures,st=D.isWebGLCubeRenderTarget===!0,_t=at.length>1;if(_t||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=T.version,a.memory.textures++),st){H.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0){H.__webglFramebuffer[ht]=[];for(let xt=0;xt<T.mipmaps.length;xt++)H.__webglFramebuffer[ht][xt]=i.createFramebuffer()}else H.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){H.__webglFramebuffer=[];for(let ht=0;ht<T.mipmaps.length;ht++)H.__webglFramebuffer[ht]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(_t)for(let ht=0,xt=at.length;ht<xt;ht++){const Vt=n.get(at[ht]);Vt.__webglTexture===void 0&&(Vt.__webglTexture=i.createTexture(),a.memory.textures++)}if(D.samples>0&&ct(D)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let ht=0;ht<at.length;ht++){const xt=at[ht];H.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[ht]);const Vt=r.convert(xt.format,xt.colorSpace),gt=r.convert(xt.type),St=M(xt.internalFormat,Vt,gt,xt.colorSpace,D.isXRRenderTarget===!0),Bt=j(D);i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt,St,D.width,D.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,H.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),D.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),W(H.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(st){e.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),yt(i.TEXTURE_CUBE_MAP,T);for(let ht=0;ht<6;ht++)if(T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)G(H.__webglFramebuffer[ht][xt],D,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,xt);else G(H.__webglFramebuffer[ht],D,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);m(T)&&d(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let ht=0,xt=at.length;ht<xt;ht++){const Vt=at[ht],gt=n.get(Vt);e.bindTexture(i.TEXTURE_2D,gt.__webglTexture),yt(i.TEXTURE_2D,Vt),G(H.__webglFramebuffer,D,Vt,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,0),m(Vt)&&d(i.TEXTURE_2D)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(ht=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,Q.__webglTexture),yt(ht,T),T.mipmaps&&T.mipmaps.length>0)for(let xt=0;xt<T.mipmaps.length;xt++)G(H.__webglFramebuffer[xt],D,T,i.COLOR_ATTACHMENT0,ht,xt);else G(H.__webglFramebuffer,D,T,i.COLOR_ATTACHMENT0,ht,0);m(T)&&d(ht),e.unbindTexture()}D.depthBuffer&&ft(D)}function wt(D){const T=D.textures;for(let H=0,Q=T.length;H<Q;H++){const at=T[H];if(m(at)){const st=x(D),_t=n.get(at).__webglTexture;e.bindTexture(st,_t),d(st),e.unbindTexture()}}}const Dt=[],L=[];function kt(D){if(D.samples>0){if(ct(D)===!1){const T=D.textures,H=D.width,Q=D.height;let at=i.COLOR_BUFFER_BIT;const st=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(D),ht=T.length>1;if(ht)for(let xt=0;xt<T.length;xt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let xt=0;xt<T.length;xt++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[xt]);const Vt=n.get(T[xt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Vt,0)}i.blitFramebuffer(0,0,H,Q,0,0,H,Q,at,i.NEAREST),c===!0&&(Dt.length=0,L.length=0,Dt.push(i.COLOR_ATTACHMENT0+xt),D.depthBuffer&&D.resolveDepthBuffer===!1&&(Dt.push(st),L.push(st),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Dt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let xt=0;xt<T.length;xt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[xt]);const Vt=n.get(T[xt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,Vt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.resolveDepthBuffer===!1&&c){const T=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function j(D){return Math.min(s.maxSamples,D.samples)}function ct(D){const T=n.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function et(D){const T=a.render.frame;h.get(D)!==T&&(h.set(D,T),D.update())}function vt(D,T){const H=D.colorSpace,Q=D.format,at=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||H!==ls&&H!==ai&&(ue.getTransfer(H)===ye?(Q!==En||at!==Jn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),T}function lt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(l.width=D.naturalWidth||D.width,l.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(l.width=D.displayWidth,l.height=D.displayHeight):(l.width=D.width,l.height=D.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=I,this.setTexture2D=X,this.setTexture2DArray=O,this.setTexture3D=Z,this.setTextureCube=B,this.rebindTextures=ut,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=wt,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=ft,this.setupFrameBufferTexture=G,this.useMultisampledRTT=ct}function cg(i,t){function e(n,s=ai){let r;const a=ue.getTransfer(s);if(n===Jn)return i.UNSIGNED_BYTE;if(n===No)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Oo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Al)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Tl)return i.BYTE;if(n===El)return i.SHORT;if(n===Gs)return i.UNSIGNED_SHORT;if(n===Uo)return i.INT;if(n===Ai)return i.UNSIGNED_INT;if(n===In)return i.FLOAT;if(n===Yn)return i.HALF_FLOAT;if(n===Cl)return i.ALPHA;if(n===Pl)return i.RGB;if(n===En)return i.RGBA;if(n===Rl)return i.LUMINANCE;if(n===Dl)return i.LUMINANCE_ALPHA;if(n===Ws)return i.DEPTH_COMPONENT;if(n===Xs)return i.DEPTH_STENCIL;if(n===Fo)return i.RED;if(n===Bo)return i.RED_INTEGER;if(n===Il)return i.RG;if(n===zo)return i.RG_INTEGER;if(n===Vo)return i.RGBA_INTEGER;if(n===Rr||n===Dr||n===Ir||n===Lr)if(a===ye)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Rr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Rr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ja||n===$a||n===Ja||n===Ka)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ja)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$a)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ja)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ka)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Qa||n===to||n===eo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Qa||n===to)return a===ye?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===eo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===no||n===io||n===so||n===ro||n===ao||n===oo||n===co||n===lo||n===ho||n===uo||n===fo||n===po||n===mo||n===go)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===no)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===io)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===so)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ro)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ao)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===oo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===co)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===lo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ho)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===uo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===po)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===mo)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===go)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ur||n===vo||n===_o)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ur)return a===ye?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===vo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===_o)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ll||n===xo||n===Mo||n===yo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ur)return r.COMPRESSED_RED_RGTC1_EXT;if(n===xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Mo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Hs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const lg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ug{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new je,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Se({vertexShader:lg,fragmentShader:hg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new N(new Ye(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class dg extends gs{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,p=null,f=null,g=null;const v=new ug,m=e.getContextAttributes();let d=null,x=null;const M=[],_=[],C=new rt;let E=null;const w=new un;w.viewport=new we;const A=new un;A.viewport=new we;const b=[w,A],y=new Dd;let P=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(z){let F=M[z];return F===void 0&&(F=new wa,M[z]=F),F.getTargetRaySpace()},this.getControllerGrip=function(z){let F=M[z];return F===void 0&&(F=new wa,M[z]=F),F.getGripSpace()},this.getHand=function(z){let F=M[z];return F===void 0&&(F=new wa,M[z]=F),F.getHandSpace()};function U(z){const F=_.indexOf(z.inputSource);if(F===-1)return;const G=M[F];G!==void 0&&(G.update(z.inputSource,z.frame,l||a),G.dispatchEvent({type:z.type,data:z.inputSource}))}function V(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",X);for(let z=0;z<M.length;z++){const F=_[z];F!==null&&(_[z]=null,M[z].disconnect(F))}P=null,I=null,v.reset(),t.setRenderTarget(d),f=null,p=null,u=null,s=null,x=null,Ot.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(z){r=z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(z){o=z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(z){l=z},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(z){if(s=z,s!==null){if(d=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",V),s.addEventListener("inputsourceschange",X),m.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(C),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let G=null,W=null,K=null;m.depth&&(K=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,G=m.stencil?Xs:Ws,W=m.stencil?Hs:Ai);const ft={colorFormat:e.RGBA8,depthFormat:K,scaleFactor:r};u=new XRWebGLBinding(s,e),p=u.createProjectionLayer(ft),s.updateRenderState({layers:[p]}),t.setPixelRatio(1),t.setSize(p.textureWidth,p.textureHeight,!1),x=new An(p.textureWidth,p.textureHeight,{format:En,type:Jn,depthTexture:new ql(p.textureWidth,p.textureHeight,W,void 0,void 0,void 0,void 0,void 0,void 0,G),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{const G={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,G),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new An(f.framebufferWidth,f.framebufferHeight,{format:En,type:Jn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ot.setContext(s),Ot.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function X(z){for(let F=0;F<z.removed.length;F++){const G=z.removed[F],W=_.indexOf(G);W>=0&&(_[W]=null,M[W].disconnect(G))}for(let F=0;F<z.added.length;F++){const G=z.added[F];let W=_.indexOf(G);if(W===-1){for(let ft=0;ft<M.length;ft++)if(ft>=_.length){_.push(G),W=ft;break}else if(_[ft]===null){_[ft]=G,W=ft;break}if(W===-1)break}const K=M[W];K&&K.connect(G)}}const O=new S,Z=new S;function B(z,F,G){O.setFromMatrixPosition(F.matrixWorld),Z.setFromMatrixPosition(G.matrixWorld);const W=O.distanceTo(Z),K=F.projectionMatrix.elements,ft=G.projectionMatrix.elements,ut=K[14]/(K[10]-1),mt=K[14]/(K[10]+1),wt=(K[9]+1)/K[5],Dt=(K[9]-1)/K[5],L=(K[8]-1)/K[0],kt=(ft[8]+1)/ft[0],j=ut*L,ct=ut*kt,et=W/(-L+kt),vt=et*-L;if(F.matrixWorld.decompose(z.position,z.quaternion,z.scale),z.translateX(vt),z.translateZ(et),z.matrixWorld.compose(z.position,z.quaternion,z.scale),z.matrixWorldInverse.copy(z.matrixWorld).invert(),K[10]===-1)z.projectionMatrix.copy(F.projectionMatrix),z.projectionMatrixInverse.copy(F.projectionMatrixInverse);else{const lt=ut+et,D=mt+et,T=j-vt,H=ct+(W-vt),Q=wt*mt/D*lt,at=Dt*mt/D*lt;z.projectionMatrix.makePerspective(T,H,Q,at,lt,D),z.projectionMatrixInverse.copy(z.projectionMatrix).invert()}}function J(z,F){F===null?z.matrixWorld.copy(z.matrix):z.matrixWorld.multiplyMatrices(F.matrixWorld,z.matrix),z.matrixWorldInverse.copy(z.matrixWorld).invert()}this.updateCamera=function(z){if(s===null)return;let F=z.near,G=z.far;v.texture!==null&&(v.depthNear>0&&(F=v.depthNear),v.depthFar>0&&(G=v.depthFar)),y.near=A.near=w.near=F,y.far=A.far=w.far=G,(P!==y.near||I!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),P=y.near,I=y.far),w.layers.mask=z.layers.mask|2,A.layers.mask=z.layers.mask|4,y.layers.mask=w.layers.mask|A.layers.mask;const W=z.parent,K=y.cameras;J(y,W);for(let ft=0;ft<K.length;ft++)J(K[ft],W);K.length===2?B(y,w,A):y.projectionMatrix.copy(w.projectionMatrix),$(z,y,W)};function $(z,F,G){G===null?z.matrix.copy(F.matrixWorld):(z.matrix.copy(G.matrixWorld),z.matrix.invert(),z.matrix.multiply(F.matrixWorld)),z.matrix.decompose(z.position,z.quaternion,z.scale),z.updateMatrixWorld(!0),z.projectionMatrix.copy(F.projectionMatrix),z.projectionMatrixInverse.copy(F.projectionMatrixInverse),z.isPerspectiveCamera&&(z.fov=qs*2*Math.atan(1/z.projectionMatrix.elements[5]),z.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(p===null&&f===null))return c},this.setFoveation=function(z){c=z,p!==null&&(p.fixedFoveation=z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=z)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(y)};let ot=null;function yt(z,F){if(h=F.getViewerPose(l||a),g=F,h!==null){const G=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let W=!1;G.length!==y.cameras.length&&(y.cameras.length=0,W=!0);for(let ut=0;ut<G.length;ut++){const mt=G[ut];let wt=null;if(f!==null)wt=f.getViewport(mt);else{const L=u.getViewSubImage(p,mt);wt=L.viewport,ut===0&&(t.setRenderTargetTextures(x,L.colorTexture,L.depthStencilTexture),t.setRenderTarget(x))}let Dt=b[ut];Dt===void 0&&(Dt=new un,Dt.layers.enable(ut),Dt.viewport=new we,b[ut]=Dt),Dt.matrix.fromArray(mt.transform.matrix),Dt.matrix.decompose(Dt.position,Dt.quaternion,Dt.scale),Dt.projectionMatrix.fromArray(mt.projectionMatrix),Dt.projectionMatrixInverse.copy(Dt.projectionMatrix).invert(),Dt.viewport.set(wt.x,wt.y,wt.width,wt.height),ut===0&&(y.matrix.copy(Dt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),W===!0&&y.cameras.push(Dt)}const K=s.enabledFeatures;if(K&&K.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){const ut=u.getDepthInformation(G[0]);ut&&ut.isValid&&ut.texture&&v.init(t,ut,s.renderState)}}for(let G=0;G<M.length;G++){const W=_[G],K=M[G];W!==null&&K!==void 0&&K.update(W,F,l||a)}ot&&ot(z,F),F.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:F}),g=null}const Ot=new sh;Ot.setAnimationLoop(yt),this.setAnimationLoop=function(z){ot=z},this.dispose=function(){}}}const _i=new Nn,fg=new pe;function pg(i,t){function e(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,Gl(i)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,x,M,_){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),p(m,d),d.isMeshPhysicalMaterial&&f(m,d,_)):d.isMeshMatcapMaterial?(r(m,d),g(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),v(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?c(m,d,x,M):d.isSpriteMaterial?l(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,e(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Ze&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,e(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Ze&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,e(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,e(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const x=t.get(d),M=x.envMap,_=x.envMapRotation;M&&(m.envMap.value=M,_i.copy(_),_i.x*=-1,_i.y*=-1,_i.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(_i.y*=-1,_i.z*=-1),m.envMapRotation.value.setFromMatrix4(fg.makeRotationFromEuler(_i)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function c(m,d,x,M){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*x,m.scale.value=M*.5,d.map&&(m.map.value=d.map,e(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function l(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function p(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function f(m,d,x){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Ze&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function v(m,d){const x=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function mg(i,t,e,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,M){const _=M.program;n.uniformBlockBinding(x,_)}function l(x,M){let _=s[x.id];_===void 0&&(g(x),_=h(x),s[x.id]=_,x.addEventListener("dispose",m));const C=M.program;n.updateUBOMapping(x,C);const E=t.render.frame;r[x.id]!==E&&(p(x),r[x.id]=E)}function h(x){const M=u();x.__bindingPointIndex=M;const _=i.createBuffer(),C=x.__size,E=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,C,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,_),_}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(x){const M=s[x.id],_=x.uniforms,C=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let E=0,w=_.length;E<w;E++){const A=Array.isArray(_[E])?_[E]:[_[E]];for(let b=0,y=A.length;b<y;b++){const P=A[b];if(f(P,E,b,C)===!0){const I=P.__offset,U=Array.isArray(P.value)?P.value:[P.value];let V=0;for(let X=0;X<U.length;X++){const O=U[X],Z=v(O);typeof O=="number"||typeof O=="boolean"?(P.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,I+V,P.__data)):O.isMatrix3?(P.__data[0]=O.elements[0],P.__data[1]=O.elements[1],P.__data[2]=O.elements[2],P.__data[3]=0,P.__data[4]=O.elements[3],P.__data[5]=O.elements[4],P.__data[6]=O.elements[5],P.__data[7]=0,P.__data[8]=O.elements[6],P.__data[9]=O.elements[7],P.__data[10]=O.elements[8],P.__data[11]=0):(O.toArray(P.__data,V),V+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,I,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,M,_,C){const E=x.value,w=M+"_"+_;if(C[w]===void 0)return typeof E=="number"||typeof E=="boolean"?C[w]=E:C[w]=E.clone(),!0;{const A=C[w];if(typeof E=="number"||typeof E=="boolean"){if(A!==E)return C[w]=E,!0}else if(A.equals(E)===!1)return A.copy(E),!0}return!1}function g(x){const M=x.uniforms;let _=0;const C=16;for(let w=0,A=M.length;w<A;w++){const b=Array.isArray(M[w])?M[w]:[M[w]];for(let y=0,P=b.length;y<P;y++){const I=b[y],U=Array.isArray(I.value)?I.value:[I.value];for(let V=0,X=U.length;V<X;V++){const O=U[V],Z=v(O),B=_%C,J=B%Z.boundary,$=B+J;_+=J,$!==0&&C-$<Z.storage&&(_+=C-$),I.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=_,_+=Z.storage}}}const E=_%C;return E>0&&(_+=C-E),x.__size=_,x.__cache={},this}function v(x){const M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=48,M.storage=48):x.isMatrix4?(M.boundary=64,M.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),M}function m(x){const M=x.target;M.removeEventListener("dispose",m);const _=a.indexOf(M.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function d(){for(const x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:c,update:l,dispose:d}}class gg{constructor(t={}){const{canvas:e=_u(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:p=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,d=null;const x=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const _=this;let C=!1;this._outputColorSpace=Le;let E=0,w=0,A=null,b=-1,y=null;const P=new we,I=new we;let U=null;const V=new pt(0);let X=0,O=e.width,Z=e.height,B=1,J=null,$=null;const ot=new we(0,0,O,Z),yt=new we(0,0,O,Z);let Ot=!1;const z=new Xo;let F=!1,G=!1;const W=new pe,K=new pe,ft=new S,ut=new we,mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let wt=!1;function Dt(){return A===null?B:1}let L=n;function kt(R,q){return e.getContext(R,q)}try{const R={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Lo}`),e.addEventListener("webglcontextlost",dt,!1),e.addEventListener("webglcontextrestored",Et,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),L===null){const q="webgl2";if(L=kt(q,R),L===null)throw kt(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let j,ct,et,vt,lt,D,T,H,Q,at,st,_t,ht,xt,Vt,gt,St,Bt,zt,Ct,Jt,Xt,Qt,k;function bt(){j=new E0(L),j.init(),Xt=new cg(L,j),ct=new x0(L,j,t,Xt),et=new ag(L,j),ct.reverseDepthBuffer&&p&&et.buffers.depth.setReversed(!0),vt=new P0(L),lt=new Ym,D=new og(L,j,et,lt,ct,Xt,vt),T=new y0(_),H=new T0(_),Q=new Ud(L),Qt=new v0(L,Q),at=new A0(L,Q,vt,Qt),st=new D0(L,at,Q,vt),zt=new R0(L,ct,D),gt=new M0(lt),_t=new qm(_,T,H,j,ct,Qt,gt),ht=new pg(_,lt),xt=new jm,Vt=new eg(j),Bt=new g0(_,T,H,et,st,f,c),St=new sg(_,st,ct),k=new mg(L,vt,ct,et),Ct=new _0(L,j,vt),Jt=new C0(L,j,vt),vt.programs=_t.programs,_.capabilities=ct,_.extensions=j,_.properties=lt,_.renderLists=xt,_.shadowMap=St,_.state=et,_.info=vt}bt();const it=new dg(_,L);this.xr=it,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const R=j.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=j.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(R){R!==void 0&&(B=R,this.setSize(O,Z,!1))},this.getSize=function(R){return R.set(O,Z)},this.setSize=function(R,q,tt=!0){if(it.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=R,Z=q,e.width=Math.floor(R*B),e.height=Math.floor(q*B),tt===!0&&(e.style.width=R+"px",e.style.height=q+"px"),this.setViewport(0,0,R,q)},this.getDrawingBufferSize=function(R){return R.set(O*B,Z*B).floor()},this.setDrawingBufferSize=function(R,q,tt){O=R,Z=q,B=tt,e.width=Math.floor(R*tt),e.height=Math.floor(q*tt),this.setViewport(0,0,R,q)},this.getCurrentViewport=function(R){return R.copy(P)},this.getViewport=function(R){return R.copy(ot)},this.setViewport=function(R,q,tt,nt){R.isVector4?ot.set(R.x,R.y,R.z,R.w):ot.set(R,q,tt,nt),et.viewport(P.copy(ot).multiplyScalar(B).round())},this.getScissor=function(R){return R.copy(yt)},this.setScissor=function(R,q,tt,nt){R.isVector4?yt.set(R.x,R.y,R.z,R.w):yt.set(R,q,tt,nt),et.scissor(I.copy(yt).multiplyScalar(B).round())},this.getScissorTest=function(){return Ot},this.setScissorTest=function(R){et.setScissorTest(Ot=R)},this.setOpaqueSort=function(R){J=R},this.setTransparentSort=function(R){$=R},this.getClearColor=function(R){return R.copy(Bt.getClearColor())},this.setClearColor=function(){Bt.setClearColor(...arguments)},this.getClearAlpha=function(){return Bt.getClearAlpha()},this.setClearAlpha=function(){Bt.setClearAlpha(...arguments)},this.clear=function(R=!0,q=!0,tt=!0){let nt=0;if(R){let Y=!1;if(A!==null){const Mt=A.texture.format;Y=Mt===Vo||Mt===zo||Mt===Bo}if(Y){const Mt=A.texture.type,Rt=Mt===Jn||Mt===Ai||Mt===Gs||Mt===Hs||Mt===No||Mt===Oo,Nt=Bt.getClearColor(),Ft=Bt.getClearAlpha(),jt=Nt.r,Yt=Nt.g,Gt=Nt.b;Rt?(g[0]=jt,g[1]=Yt,g[2]=Gt,g[3]=Ft,L.clearBufferuiv(L.COLOR,0,g)):(v[0]=jt,v[1]=Yt,v[2]=Gt,v[3]=Ft,L.clearBufferiv(L.COLOR,0,v))}else nt|=L.COLOR_BUFFER_BIT}q&&(nt|=L.DEPTH_BUFFER_BIT),tt&&(nt|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",dt,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),Bt.dispose(),xt.dispose(),Vt.dispose(),lt.dispose(),T.dispose(),H.dispose(),st.dispose(),Qt.dispose(),k.dispose(),_t.dispose(),it.dispose(),it.removeEventListener("sessionstart",hi),it.removeEventListener("sessionend",xs),Cn.stop()};function dt(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Et(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const R=vt.autoReset,q=St.enabled,tt=St.autoUpdate,nt=St.needsUpdate,Y=St.type;bt(),vt.autoReset=R,St.enabled=q,St.autoUpdate=tt,St.needsUpdate=nt,St.type=Y}function Tt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Zt(R){const q=R.target;q.removeEventListener("dispose",Zt),be(q)}function be(R){Re(R),lt.remove(R)}function Re(R){const q=lt.get(R).programs;q!==void 0&&(q.forEach(function(tt){_t.releaseProgram(tt)}),R.isShaderMaterial&&_t.releaseShaderCache(R))}this.renderBufferDirect=function(R,q,tt,nt,Y,Mt){q===null&&(q=mt);const Rt=Y.isMesh&&Y.matrixWorld.determinant()<0,Nt=mn(R,q,tt,nt,Y);et.setMaterial(nt,Rt);let Ft=tt.index,jt=1;if(nt.wireframe===!0){if(Ft=at.getWireframeAttribute(tt),Ft===void 0)return;jt=2}const Yt=tt.drawRange,Gt=tt.attributes.position;let ce=Yt.start*jt,ge=(Yt.start+Yt.count)*jt;Mt!==null&&(ce=Math.max(ce,Mt.start*jt),ge=Math.min(ge,(Mt.start+Mt.count)*jt)),Ft!==null?(ce=Math.max(ce,0),ge=Math.min(ge,Ft.count)):Gt!=null&&(ce=Math.max(ce,0),ge=Math.min(ge,Gt.count));const Oe=ge-ce;if(Oe<0||Oe===1/0)return;Qt.setup(Y,nt,Nt,tt,Ft);let De,he=Ct;if(Ft!==null&&(De=Q.get(Ft),he=Jt,he.setIndex(De)),Y.isMesh)nt.wireframe===!0?(et.setLineWidth(nt.wireframeLinewidth*Dt()),he.setMode(L.LINES)):he.setMode(L.TRIANGLES);else if(Y.isLine){let Ht=nt.linewidth;Ht===void 0&&(Ht=1),et.setLineWidth(Ht*Dt()),Y.isLineSegments?he.setMode(L.LINES):Y.isLineLoop?he.setMode(L.LINE_LOOP):he.setMode(L.LINE_STRIP)}else Y.isPoints?he.setMode(L.POINTS):Y.isSprite&&he.setMode(L.TRIANGLES);if(Y.isBatchedMesh)if(Y._multiDrawInstances!==null)Nr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),he.renderMultiDrawInstances(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount,Y._multiDrawInstances);else if(j.get("WEBGL_multi_draw"))he.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const Ht=Y._multiDrawStarts,He=Y._multiDrawCounts,ve=Y._multiDrawCount,yn=Ft?Q.get(Ft).bytesPerElement:1,Ui=lt.get(nt).currentProgram.getUniforms();for(let on=0;on<ve;on++)Ui.setValue(L,"_gl_DrawID",on),he.render(Ht[on]/yn,He[on])}else if(Y.isInstancedMesh)he.renderInstances(ce,Oe,Y.count);else if(tt.isInstancedBufferGeometry){const Ht=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,He=Math.min(tt.instanceCount,Ht);he.renderInstances(ce,Oe,He)}else he.render(ce,Oe)};function oe(R,q,tt){R.transparent===!0&&R.side===_e&&R.forceSinglePass===!1?(R.side=Ze,R.needsUpdate=!0,re(R,q,tt),R.side=$n,R.needsUpdate=!0,re(R,q,tt),R.side=_e):re(R,q,tt)}this.compile=function(R,q,tt=null){tt===null&&(tt=R),d=Vt.get(tt),d.init(q),M.push(d),tt.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(d.pushLight(Y),Y.castShadow&&d.pushShadow(Y))}),R!==tt&&R.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(d.pushLight(Y),Y.castShadow&&d.pushShadow(Y))}),d.setupLights();const nt=new Set;return R.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const Mt=Y.material;if(Mt)if(Array.isArray(Mt))for(let Rt=0;Rt<Mt.length;Rt++){const Nt=Mt[Rt];oe(Nt,tt,Y),nt.add(Nt)}else oe(Mt,tt,Y),nt.add(Mt)}),d=M.pop(),nt},this.compileAsync=function(R,q,tt=null){const nt=this.compile(R,q,tt);return new Promise(Y=>{function Mt(){if(nt.forEach(function(Rt){lt.get(Rt).currentProgram.isReady()&&nt.delete(Rt)}),nt.size===0){Y(R);return}setTimeout(Mt,10)}j.get("KHR_parallel_shader_compile")!==null?Mt():setTimeout(Mt,10)})};let rn=null;function pn(R){rn&&rn(R)}function hi(){Cn.stop()}function xs(){Cn.start()}const Cn=new sh;Cn.setAnimationLoop(pn),typeof self<"u"&&Cn.setContext(self),this.setAnimationLoop=function(R){rn=R,it.setAnimationLoop(R),R===null?Cn.stop():Cn.start()},it.addEventListener("sessionstart",hi),it.addEventListener("sessionend",xs),this.render=function(R,q){if(q!==void 0&&q.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(it.cameraAutoUpdate===!0&&it.updateCamera(q),q=it.getCamera()),R.isScene===!0&&R.onBeforeRender(_,R,q,A),d=Vt.get(R,M.length),d.init(q),M.push(d),K.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),z.setFromProjectionMatrix(K),G=this.localClippingEnabled,F=gt.init(this.clippingPlanes,G),m=xt.get(R,x.length),m.init(),x.push(m),it.enabled===!0&&it.isPresenting===!0){const Mt=_.xr.getDepthSensingMesh();Mt!==null&&ui(Mt,q,-1/0,_.sortObjects)}ui(R,q,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(J,$),wt=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,wt&&Bt.addToRenderList(m,R),this.info.render.frame++,F===!0&&gt.beginShadows();const tt=d.state.shadowsArray;St.render(tt,R,q),F===!0&&gt.endShadows(),this.info.autoReset===!0&&this.info.reset();const nt=m.opaque,Y=m.transmissive;if(d.setupLights(),q.isArrayCamera){const Mt=q.cameras;if(Y.length>0)for(let Rt=0,Nt=Mt.length;Rt<Nt;Rt++){const Ft=Mt[Rt];Lt(nt,Y,R,Ft)}wt&&Bt.render(R);for(let Rt=0,Nt=Mt.length;Rt<Nt;Rt++){const Ft=Mt[Rt];Ii(m,R,Ft,Ft.viewport)}}else Y.length>0&&Lt(nt,Y,R,q),wt&&Bt.render(R),Ii(m,R,q);A!==null&&w===0&&(D.updateMultisampleRenderTarget(A),D.updateRenderTargetMipmap(A)),R.isScene===!0&&R.onAfterRender(_,R,q),Qt.resetDefaultState(),b=-1,y=null,M.pop(),M.length>0?(d=M[M.length-1],F===!0&&gt.setGlobalState(_.clippingPlanes,d.state.camera)):d=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function ui(R,q,tt,nt){if(R.visible===!1)return;if(R.layers.test(q.layers)){if(R.isGroup)tt=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(q);else if(R.isLight)d.pushLight(R),R.castShadow&&d.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||z.intersectsSprite(R)){nt&&ut.setFromMatrixPosition(R.matrixWorld).applyMatrix4(K);const Rt=st.update(R),Nt=R.material;Nt.visible&&m.push(R,Rt,Nt,tt,ut.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||z.intersectsObject(R))){const Rt=st.update(R),Nt=R.material;if(nt&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ut.copy(R.boundingSphere.center)):(Rt.boundingSphere===null&&Rt.computeBoundingSphere(),ut.copy(Rt.boundingSphere.center)),ut.applyMatrix4(R.matrixWorld).applyMatrix4(K)),Array.isArray(Nt)){const Ft=Rt.groups;for(let jt=0,Yt=Ft.length;jt<Yt;jt++){const Gt=Ft[jt],ce=Nt[Gt.materialIndex];ce&&ce.visible&&m.push(R,Rt,ce,tt,ut.z,Gt)}}else Nt.visible&&m.push(R,Rt,Nt,tt,ut.z,null)}}const Mt=R.children;for(let Rt=0,Nt=Mt.length;Rt<Nt;Rt++)ui(Mt[Rt],q,tt,nt)}function Ii(R,q,tt,nt){const Y=R.opaque,Mt=R.transmissive,Rt=R.transparent;d.setupLightsView(tt),F===!0&&gt.setGlobalState(_.clippingPlanes,tt),nt&&et.viewport(P.copy(nt)),Y.length>0&&qt(Y,q,tt),Mt.length>0&&qt(Mt,q,tt),Rt.length>0&&qt(Rt,q,tt),et.buffers.depth.setTest(!0),et.buffers.depth.setMask(!0),et.buffers.color.setMask(!0),et.setPolygonOffset(!1)}function Lt(R,q,tt,nt){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[nt.id]===void 0&&(d.state.transmissionRenderTarget[nt.id]=new An(1,1,{generateMipmaps:!0,type:j.has("EXT_color_buffer_half_float")||j.has("EXT_color_buffer_float")?Yn:Jn,minFilter:Ti,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ue.workingColorSpace}));const Mt=d.state.transmissionRenderTarget[nt.id],Rt=nt.viewport||P;Mt.setSize(Rt.z*_.transmissionResolutionScale,Rt.w*_.transmissionResolutionScale);const Nt=_.getRenderTarget();_.setRenderTarget(Mt),_.getClearColor(V),X=_.getClearAlpha(),X<1&&_.setClearColor(16777215,.5),_.clear(),wt&&Bt.render(tt);const Ft=_.toneMapping;_.toneMapping=ci;const jt=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),d.setupLightsView(nt),F===!0&&gt.setGlobalState(_.clippingPlanes,nt),qt(R,tt,nt),D.updateMultisampleRenderTarget(Mt),D.updateRenderTargetMipmap(Mt),j.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let Gt=0,ce=q.length;Gt<ce;Gt++){const ge=q[Gt],Oe=ge.object,De=ge.geometry,he=ge.material,Ht=ge.group;if(he.side===_e&&Oe.layers.test(nt.layers)){const He=he.side;he.side=Ze,he.needsUpdate=!0,ae(Oe,tt,nt,De,he,Ht),he.side=He,he.needsUpdate=!0,Yt=!0}}Yt===!0&&(D.updateMultisampleRenderTarget(Mt),D.updateRenderTargetMipmap(Mt))}_.setRenderTarget(Nt),_.setClearColor(V,X),jt!==void 0&&(nt.viewport=jt),_.toneMapping=Ft}function qt(R,q,tt){const nt=q.isScene===!0?q.overrideMaterial:null;for(let Y=0,Mt=R.length;Y<Mt;Y++){const Rt=R[Y],Nt=Rt.object,Ft=Rt.geometry,jt=Rt.group;let Yt=Rt.material;Yt.allowOverride===!0&&nt!==null&&(Yt=nt),Nt.layers.test(tt.layers)&&ae(Nt,q,tt,Ft,Yt,jt)}}function ae(R,q,tt,nt,Y,Mt){R.onBeforeRender(_,q,tt,nt,Y,Mt),R.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Y.onBeforeRender(_,q,tt,nt,R,Mt),Y.transparent===!0&&Y.side===_e&&Y.forceSinglePass===!1?(Y.side=Ze,Y.needsUpdate=!0,_.renderBufferDirect(tt,q,nt,Y,R,Mt),Y.side=$n,Y.needsUpdate=!0,_.renderBufferDirect(tt,q,nt,Y,R,Mt),Y.side=_e):_.renderBufferDirect(tt,q,nt,Y,R,Mt),R.onAfterRender(_,q,tt,nt,Y,Mt)}function re(R,q,tt){q.isScene!==!0&&(q=mt);const nt=lt.get(R),Y=d.state.lights,Mt=d.state.shadowsArray,Rt=Y.state.version,Nt=_t.getParameters(R,Y.state,Mt,q,tt),Ft=_t.getProgramCacheKey(Nt);let jt=nt.programs;nt.environment=R.isMeshStandardMaterial?q.environment:null,nt.fog=q.fog,nt.envMap=(R.isMeshStandardMaterial?H:T).get(R.envMap||nt.environment),nt.envMapRotation=nt.environment!==null&&R.envMap===null?q.environmentRotation:R.envMapRotation,jt===void 0&&(R.addEventListener("dispose",Zt),jt=new Map,nt.programs=jt);let Yt=jt.get(Ft);if(Yt!==void 0){if(nt.currentProgram===Yt&&nt.lightsStateVersion===Rt)return ke(R,Nt),Yt}else Nt.uniforms=_t.getUniforms(R),R.onBeforeCompile(Nt,_),Yt=_t.acquireProgram(Nt,Ft),jt.set(Ft,Yt),nt.uniforms=Nt.uniforms;const Gt=nt.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Gt.clippingPlanes=gt.uniform),ke(R,Nt),nt.needsLights=Kn(R),nt.lightsStateVersion=Rt,nt.needsLights&&(Gt.ambientLightColor.value=Y.state.ambient,Gt.lightProbe.value=Y.state.probe,Gt.directionalLights.value=Y.state.directional,Gt.directionalLightShadows.value=Y.state.directionalShadow,Gt.spotLights.value=Y.state.spot,Gt.spotLightShadows.value=Y.state.spotShadow,Gt.rectAreaLights.value=Y.state.rectArea,Gt.ltc_1.value=Y.state.rectAreaLTC1,Gt.ltc_2.value=Y.state.rectAreaLTC2,Gt.pointLights.value=Y.state.point,Gt.pointLightShadows.value=Y.state.pointShadow,Gt.hemisphereLights.value=Y.state.hemi,Gt.directionalShadowMap.value=Y.state.directionalShadowMap,Gt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Gt.spotShadowMap.value=Y.state.spotShadowMap,Gt.spotLightMatrix.value=Y.state.spotLightMatrix,Gt.spotLightMap.value=Y.state.spotLightMap,Gt.pointShadowMap.value=Y.state.pointShadowMap,Gt.pointShadowMatrix.value=Y.state.pointShadowMatrix),nt.currentProgram=Yt,nt.uniformsList=null,Yt}function Ne(R){if(R.uniformsList===null){const q=R.currentProgram.getUniforms();R.uniformsList=Or.seqWithValue(q.seq,R.uniforms)}return R.uniformsList}function ke(R,q){const tt=lt.get(R);tt.outputColorSpace=q.outputColorSpace,tt.batching=q.batching,tt.batchingColor=q.batchingColor,tt.instancing=q.instancing,tt.instancingColor=q.instancingColor,tt.instancingMorph=q.instancingMorph,tt.skinning=q.skinning,tt.morphTargets=q.morphTargets,tt.morphNormals=q.morphNormals,tt.morphColors=q.morphColors,tt.morphTargetsCount=q.morphTargetsCount,tt.numClippingPlanes=q.numClippingPlanes,tt.numIntersection=q.numClipIntersection,tt.vertexAlphas=q.vertexAlphas,tt.vertexTangents=q.vertexTangents,tt.toneMapping=q.toneMapping}function mn(R,q,tt,nt,Y){q.isScene!==!0&&(q=mt),D.resetTextureUnits();const Mt=q.fog,Rt=nt.isMeshStandardMaterial?q.environment:null,Nt=A===null?_.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:ls,Ft=(nt.isMeshStandardMaterial?H:T).get(nt.envMap||Rt),jt=nt.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,Yt=!!tt.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),Gt=!!tt.morphAttributes.position,ce=!!tt.morphAttributes.normal,ge=!!tt.morphAttributes.color;let Oe=ci;nt.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Oe=_.toneMapping);const De=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,he=De!==void 0?De.length:0,Ht=lt.get(nt),He=d.state.lights;if(F===!0&&(G===!0||R!==y)){const Je=R===y&&nt.id===b;gt.setState(nt,R,Je)}let ve=!1;nt.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==He.state.version||Ht.outputColorSpace!==Nt||Y.isBatchedMesh&&Ht.batching===!1||!Y.isBatchedMesh&&Ht.batching===!0||Y.isBatchedMesh&&Ht.batchingColor===!0&&Y.colorTexture===null||Y.isBatchedMesh&&Ht.batchingColor===!1&&Y.colorTexture!==null||Y.isInstancedMesh&&Ht.instancing===!1||!Y.isInstancedMesh&&Ht.instancing===!0||Y.isSkinnedMesh&&Ht.skinning===!1||!Y.isSkinnedMesh&&Ht.skinning===!0||Y.isInstancedMesh&&Ht.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ht.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ht.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ht.instancingMorph===!1&&Y.morphTexture!==null||Ht.envMap!==Ft||nt.fog===!0&&Ht.fog!==Mt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==gt.numPlanes||Ht.numIntersection!==gt.numIntersection)||Ht.vertexAlphas!==jt||Ht.vertexTangents!==Yt||Ht.morphTargets!==Gt||Ht.morphNormals!==ce||Ht.morphColors!==ge||Ht.toneMapping!==Oe||Ht.morphTargetsCount!==he)&&(ve=!0):(ve=!0,Ht.__version=nt.version);let yn=Ht.currentProgram;ve===!0&&(yn=re(nt,q,Y));let Ui=!1,on=!1,Ms=!1;const Ee=yn.getUniforms(),gn=Ht.uniforms;if(et.useProgram(yn.program)&&(Ui=!0,on=!0,Ms=!0),nt.id!==b&&(b=nt.id,on=!0),Ui||y!==R){et.buffers.depth.getReversed()?(W.copy(R.projectionMatrix),Mu(W),yu(W),Ee.setValue(L,"projectionMatrix",W)):Ee.setValue(L,"projectionMatrix",R.projectionMatrix),Ee.setValue(L,"viewMatrix",R.matrixWorldInverse);const nn=Ee.map.cameraPosition;nn!==void 0&&nn.setValue(L,ft.setFromMatrixPosition(R.matrixWorld)),ct.logarithmicDepthBuffer&&Ee.setValue(L,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&Ee.setValue(L,"isOrthographic",R.isOrthographicCamera===!0),y!==R&&(y=R,on=!0,Ms=!0)}if(Y.isSkinnedMesh){Ee.setOptional(L,Y,"bindMatrix"),Ee.setOptional(L,Y,"bindMatrixInverse");const Je=Y.skeleton;Je&&(Je.boneTexture===null&&Je.computeBoneTexture(),Ee.setValue(L,"boneTexture",Je.boneTexture,D))}Y.isBatchedMesh&&(Ee.setOptional(L,Y,"batchingTexture"),Ee.setValue(L,"batchingTexture",Y._matricesTexture,D),Ee.setOptional(L,Y,"batchingIdTexture"),Ee.setValue(L,"batchingIdTexture",Y._indirectTexture,D),Ee.setOptional(L,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Ee.setValue(L,"batchingColorTexture",Y._colorsTexture,D));const vn=tt.morphAttributes;if((vn.position!==void 0||vn.normal!==void 0||vn.color!==void 0)&&zt.update(Y,tt,yn),(on||Ht.receiveShadow!==Y.receiveShadow)&&(Ht.receiveShadow=Y.receiveShadow,Ee.setValue(L,"receiveShadow",Y.receiveShadow)),nt.isMeshGouraudMaterial&&nt.envMap!==null&&(gn.envMap.value=Ft,gn.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),nt.isMeshStandardMaterial&&nt.envMap===null&&q.environment!==null&&(gn.envMapIntensity.value=q.environmentIntensity),on&&(Ee.setValue(L,"toneMappingExposure",_.toneMappingExposure),Ht.needsLights&&an(gn,Ms),Mt&&nt.fog===!0&&ht.refreshFogUniforms(gn,Mt),ht.refreshMaterialUniforms(gn,nt,B,Z,d.state.transmissionRenderTarget[R.id]),Or.upload(L,Ne(Ht),gn,D)),nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(Or.upload(L,Ne(Ht),gn,D),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&Ee.setValue(L,"center",Y.center),Ee.setValue(L,"modelViewMatrix",Y.modelViewMatrix),Ee.setValue(L,"normalMatrix",Y.normalMatrix),Ee.setValue(L,"modelMatrix",Y.matrixWorld),nt.isShaderMaterial||nt.isRawShaderMaterial){const Je=nt.uniformsGroups;for(let nn=0,ea=Je.length;nn<ea;nn++){const di=Je[nn];k.update(di,yn),k.bind(di,yn)}}return yn}function an(R,q){R.ambientLightColor.needsUpdate=q,R.lightProbe.needsUpdate=q,R.directionalLights.needsUpdate=q,R.directionalLightShadows.needsUpdate=q,R.pointLights.needsUpdate=q,R.pointLightShadows.needsUpdate=q,R.spotLights.needsUpdate=q,R.spotLightShadows.needsUpdate=q,R.rectAreaLights.needsUpdate=q,R.hemisphereLights.needsUpdate=q}function Kn(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(R,q,tt){const nt=lt.get(R);nt.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),lt.get(R.texture).__webglTexture=q,lt.get(R.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:tt,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,q){const tt=lt.get(R);tt.__webglFramebuffer=q,tt.__useDefaultFramebuffer=q===void 0};const ta=L.createFramebuffer();this.setRenderTarget=function(R,q=0,tt=0){A=R,E=q,w=tt;let nt=!0,Y=null,Mt=!1,Rt=!1;if(R){const Ft=lt.get(R);if(Ft.__useDefaultFramebuffer!==void 0)et.bindFramebuffer(L.FRAMEBUFFER,null),nt=!1;else if(Ft.__webglFramebuffer===void 0)D.setupRenderTarget(R);else if(Ft.__hasExternalTextures)D.rebindTextures(R,lt.get(R.texture).__webglTexture,lt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Gt=R.depthTexture;if(Ft.__boundDepthTexture!==Gt){if(Gt!==null&&lt.has(Gt)&&(R.width!==Gt.image.width||R.height!==Gt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");D.setupDepthRenderbuffer(R)}}const jt=R.texture;(jt.isData3DTexture||jt.isDataArrayTexture||jt.isCompressedArrayTexture)&&(Rt=!0);const Yt=lt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Yt[q])?Y=Yt[q][tt]:Y=Yt[q],Mt=!0):R.samples>0&&D.useMultisampledRTT(R)===!1?Y=lt.get(R).__webglMultisampledFramebuffer:Array.isArray(Yt)?Y=Yt[tt]:Y=Yt,P.copy(R.viewport),I.copy(R.scissor),U=R.scissorTest}else P.copy(ot).multiplyScalar(B).floor(),I.copy(yt).multiplyScalar(B).floor(),U=Ot;if(tt!==0&&(Y=ta),et.bindFramebuffer(L.FRAMEBUFFER,Y)&&nt&&et.drawBuffers(R,Y),et.viewport(P),et.scissor(I),et.setScissorTest(U),Mt){const Ft=lt.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+q,Ft.__webglTexture,tt)}else if(Rt){const Ft=lt.get(R.texture),jt=q;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ft.__webglTexture,tt,jt)}else if(R!==null&&tt!==0){const Ft=lt.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ft.__webglTexture,tt)}b=-1},this.readRenderTargetPixels=function(R,q,tt,nt,Y,Mt,Rt){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Nt=lt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Rt!==void 0&&(Nt=Nt[Rt]),Nt){et.bindFramebuffer(L.FRAMEBUFFER,Nt);try{const Ft=R.texture,jt=Ft.format,Yt=Ft.type;if(!ct.textureFormatReadable(jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ct.textureTypeReadable(Yt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=R.width-nt&&tt>=0&&tt<=R.height-Y&&L.readPixels(q,tt,nt,Y,Xt.convert(jt),Xt.convert(Yt),Mt)}finally{const Ft=A!==null?lt.get(A).__webglFramebuffer:null;et.bindFramebuffer(L.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(R,q,tt,nt,Y,Mt,Rt){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Nt=lt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Rt!==void 0&&(Nt=Nt[Rt]),Nt)if(q>=0&&q<=R.width-nt&&tt>=0&&tt<=R.height-Y){et.bindFramebuffer(L.FRAMEBUFFER,Nt);const Ft=R.texture,jt=Ft.format,Yt=Ft.type;if(!ct.textureFormatReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ct.textureTypeReadable(Yt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Gt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Gt),L.bufferData(L.PIXEL_PACK_BUFFER,Mt.byteLength,L.STREAM_READ),L.readPixels(q,tt,nt,Y,Xt.convert(jt),Xt.convert(Yt),0);const ce=A!==null?lt.get(A).__webglFramebuffer:null;et.bindFramebuffer(L.FRAMEBUFFER,ce);const ge=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await xu(L,ge,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Gt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,Mt),L.deleteBuffer(Gt),L.deleteSync(ge),Mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,q=null,tt=0){const nt=Math.pow(2,-tt),Y=Math.floor(R.image.width*nt),Mt=Math.floor(R.image.height*nt),Rt=q!==null?q.x:0,Nt=q!==null?q.y:0;D.setTexture2D(R,0),L.copyTexSubImage2D(L.TEXTURE_2D,tt,0,0,Rt,Nt,Y,Mt),et.unbindTexture()};const Li=L.createFramebuffer(),mh=L.createFramebuffer();this.copyTextureToTexture=function(R,q,tt=null,nt=null,Y=0,Mt=null){Mt===null&&(Y!==0?(Nr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Mt=Y,Y=0):Mt=0);let Rt,Nt,Ft,jt,Yt,Gt,ce,ge,Oe;const De=R.isCompressedTexture?R.mipmaps[Mt]:R.image;if(tt!==null)Rt=tt.max.x-tt.min.x,Nt=tt.max.y-tt.min.y,Ft=tt.isBox3?tt.max.z-tt.min.z:1,jt=tt.min.x,Yt=tt.min.y,Gt=tt.isBox3?tt.min.z:0;else{const vn=Math.pow(2,-Y);Rt=Math.floor(De.width*vn),Nt=Math.floor(De.height*vn),R.isDataArrayTexture?Ft=De.depth:R.isData3DTexture?Ft=Math.floor(De.depth*vn):Ft=1,jt=0,Yt=0,Gt=0}nt!==null?(ce=nt.x,ge=nt.y,Oe=nt.z):(ce=0,ge=0,Oe=0);const he=Xt.convert(q.format),Ht=Xt.convert(q.type);let He;q.isData3DTexture?(D.setTexture3D(q,0),He=L.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(D.setTexture2DArray(q,0),He=L.TEXTURE_2D_ARRAY):(D.setTexture2D(q,0),He=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,q.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,q.unpackAlignment);const ve=L.getParameter(L.UNPACK_ROW_LENGTH),yn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Ui=L.getParameter(L.UNPACK_SKIP_PIXELS),on=L.getParameter(L.UNPACK_SKIP_ROWS),Ms=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,De.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,De.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,jt),L.pixelStorei(L.UNPACK_SKIP_ROWS,Yt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Gt);const Ee=R.isDataArrayTexture||R.isData3DTexture,gn=q.isDataArrayTexture||q.isData3DTexture;if(R.isDepthTexture){const vn=lt.get(R),Je=lt.get(q),nn=lt.get(vn.__renderTarget),ea=lt.get(Je.__renderTarget);et.bindFramebuffer(L.READ_FRAMEBUFFER,nn.__webglFramebuffer),et.bindFramebuffer(L.DRAW_FRAMEBUFFER,ea.__webglFramebuffer);for(let di=0;di<Ft;di++)Ee&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,lt.get(R).__webglTexture,Y,Gt+di),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,lt.get(q).__webglTexture,Mt,Oe+di)),L.blitFramebuffer(jt,Yt,Rt,Nt,ce,ge,Rt,Nt,L.DEPTH_BUFFER_BIT,L.NEAREST);et.bindFramebuffer(L.READ_FRAMEBUFFER,null),et.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(Y!==0||R.isRenderTargetTexture||lt.has(R)){const vn=lt.get(R),Je=lt.get(q);et.bindFramebuffer(L.READ_FRAMEBUFFER,Li),et.bindFramebuffer(L.DRAW_FRAMEBUFFER,mh);for(let nn=0;nn<Ft;nn++)Ee?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,vn.__webglTexture,Y,Gt+nn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,vn.__webglTexture,Y),gn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Je.__webglTexture,Mt,Oe+nn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Je.__webglTexture,Mt),Y!==0?L.blitFramebuffer(jt,Yt,Rt,Nt,ce,ge,Rt,Nt,L.COLOR_BUFFER_BIT,L.NEAREST):gn?L.copyTexSubImage3D(He,Mt,ce,ge,Oe+nn,jt,Yt,Rt,Nt):L.copyTexSubImage2D(He,Mt,ce,ge,jt,Yt,Rt,Nt);et.bindFramebuffer(L.READ_FRAMEBUFFER,null),et.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else gn?R.isDataTexture||R.isData3DTexture?L.texSubImage3D(He,Mt,ce,ge,Oe,Rt,Nt,Ft,he,Ht,De.data):q.isCompressedArrayTexture?L.compressedTexSubImage3D(He,Mt,ce,ge,Oe,Rt,Nt,Ft,he,De.data):L.texSubImage3D(He,Mt,ce,ge,Oe,Rt,Nt,Ft,he,Ht,De):R.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,Mt,ce,ge,Rt,Nt,he,Ht,De.data):R.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,Mt,ce,ge,De.width,De.height,he,De.data):L.texSubImage2D(L.TEXTURE_2D,Mt,ce,ge,Rt,Nt,he,Ht,De);L.pixelStorei(L.UNPACK_ROW_LENGTH,ve),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,yn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ui),L.pixelStorei(L.UNPACK_SKIP_ROWS,on),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Ms),Mt===0&&q.generateMipmaps&&L.generateMipmap(He),et.unbindTexture()},this.copyTextureToTexture3D=function(R,q,tt=null,nt=null,Y=0){return Nr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,q,tt,nt,Y)},this.initRenderTarget=function(R){lt.get(R).__webglFramebuffer===void 0&&D.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?D.setTextureCube(R,0):R.isData3DTexture?D.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?D.setTexture2DArray(R,0):D.setTexture2D(R,0),et.unbindTexture()},this.resetState=function(){E=0,w=0,A=null,et.reset(),Qt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ue._getDrawingBufferColorSpace(t),e.unpackColorSpace=ue._getUnpackColorSpace()}}const Fr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class $s{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const vg=new Jo(-1,1,1,-1,0,1);class _g extends ne{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}}const xg=new _g;class lh{constructor(t){this._mesh=new N(xg,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,vg)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class hh extends $s{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Se?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=kr.clone(t.uniforms),this.material=new Se({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new lh(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class _l extends $s{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}}class Mg extends $s{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class yg{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new rt);this._width=n.width,this._height=n.height,e=new An(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Yn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new hh(Fr),this.copyPass.material.blending=qn,this.clock=new ih}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let s=0,r=this.passes.length;s<r;s++){const a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}_l!==void 0&&(a instanceof _l?n=!0:a instanceof Mg&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new rt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class wg extends $s{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new pt}render(t,e,n){const s=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=s}}const Sg={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new pt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class ps extends $s{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new rt(t.x,t.y):new rt(256,256),this.clearColor=new pt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new An(r,a,{type:Yn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const u=new An(r,a,{type:Yn});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const p=new An(r,a,{type:Yn});p.texture.name="UnrealBloomPass.v"+h,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),r=Math.round(r/2),a=Math.round(a/2)}const o=Sg;this.highPassUniforms=kr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Se({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const c=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new rt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new S(1,1,1),new S(1,1,1),new S(1,1,1),new S(1,1,1),new S(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=kr.clone(Fr.uniforms),this.blendMaterial=new Se({uniforms:this.copyUniforms,vertexShader:Fr.vertexShader,fragmentShader:Fr.fragmentShader,blending:Ut,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new pt,this._oldClearAlpha=1,this._basic=new le,this._fsQuad=new lh(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new rt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=ps.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[c]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=ps.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[c]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Se({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new rt(.5,.5)},direction:{value:new rt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(t){return new Se({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}ps.BlurDirectionX=new rt(1,0);ps.BlurDirectionY=new rt(0,1);const hn=110,Te=[{id:"quark",time:0,exponent:-18,scaleLabel:"10⁻¹⁸ m",unitName:"attômetro",subject:"Quark Elementar",detail:"A menor partícula elementar já detectada vibra na espuma quântica do vácuo.",science:"Quarks são partículas fundamentais no Modelo Padrão, com limite superior de raio abaixo de 10⁻¹⁸ m medido em colisões de altíssima energia no LHC (CERN).",actions:["pulse"],camPos:[0,.35,7.2],camTarget:[0,0,0],fov:44,bloom:.76,bg:"#05060b",starOpacity:.06,accentColor:"#ff9654"},{id:"proton",time:5,exponent:-15,scaleLabel:"10⁻¹⁵ m",unitName:"femtômetro",subject:"Interior de um Próton",detail:"Dois quarks up e um quark down confinados por filamentos pulsantes de glúons.",science:"Mais de 98% da massa de um próton vem da energia cinética dos quarks e da tensão dos campos de glúons da cromodinâmica quântica.",actions:["pulse"],camPos:[.3,.45,8.2],camTarget:[0,0,0],fov:44,bloom:.74,bg:"#06070d",starOpacity:.08,accentColor:"#ff7b47"},{id:"nucleus",time:10,exponent:-14,scaleLabel:"10⁻¹⁴ m",unitName:"10 femtômetros",subject:"Núcleo de Carbono-12",detail:"Seis prótons e seis nêutrons unidos pela força nuclear forte. Clique em um núcleon para inspecionar.",science:"O núcleo de Carbono-12 concentra 99,97% da massa do átomo em um volume cem mil vezes menor em diâmetro que a nuvem eletrônica.",actions:["pulse"],inspectNucleons:!0,camPos:[.5,.65,8.8],camTarget:[0,0,0],fov:44,bloom:.66,bg:"#060810",starOpacity:.1,accentColor:"#7cb8ff"},{id:"atom",time:15,exponent:-10,scaleLabel:"10⁻¹⁰ m",unitName:"angstrom",subject:"Átomo de Carbono",detail:"Lobos quânticos traçam a probabilidade de encontrar os seis elétrons ao redor do núcleo.",science:"Os elétrons comportam-se como ondas estacionárias distribuídas em orbitais 1s e 2p, formando a espinha dorsal química das moléculas orgânicas.",actions:["pulse"],camPos:[1.1,1,10.2],camTarget:[0,0,0],fov:45,bloom:.7,bg:"#050912",starOpacity:.12,accentColor:"#66d9ff"},{id:"nucleotide",time:20,exponent:-9.3,scaleLabel:"5×10⁻¹⁰ m",unitName:"0,5 nanômetro",subject:"Par de Bases & Pontes de Hidrogênio",detail:"Átomos de carbono, nitrogênio e oxigênio formam anéis moleculares de Adenina e Timina unidos por pontes de hidrogênio.",science:"Cada degrau do DNA é um par complementar (Adenina–Timina ou Citosina–Guanina) mantido unido por pontes de hidrogênio eletrostáticas precisas.",actions:["pulse"],camPos:[.4,.8,9.6],camTarget:[0,0,0],fov:44,bloom:.62,bg:"#050a13",starOpacity:.1,accentColor:"#58e8c8"},{id:"dna",time:25,exponent:-8.7,scaleLabel:"2×10⁻⁹ m",unitName:"2 nanômetros",subject:"Dupla Hélice de DNA",detail:"Milhões de pares de bases empilham-se em duas fitas helicoidais que codificam a arquitetura da vida.",science:"A dupla hélice tem ~2 nm de diâmetro com sulcos maior e menor assimétricos; todo o DNA de uma célula humana desenrolado mede cerca de 2 metros.",actions:["pulse"],camPos:[0,.5,10.8],camTarget:[0,0,0],fov:44,bloom:.6,bg:"#050b12",starOpacity:.1,accentColor:"#58e8c8"},{id:"chromatin",time:30,exponent:-7.5,scaleLabel:"3×10⁻⁸ m",unitName:"30 nanômetros",subject:"Cromatina & Nucleossomos",detail:"A fita de DNA enrola-se em torno de núcleos proteicos de histonas para caber dentro do núcleo celular.",science:"Em cada nucleossomo, 147 pares de bases dão 1,65 volta em torno de um octâmero de proteínas histonas, compactando o genoma milhares de vezes.",actions:["pulse"],camPos:[.9,1.1,10.6],camTarget:[0,0,0],fov:44,bloom:.58,bg:"#070914",starOpacity:.08,accentColor:"#d9a4ff"},{id:"cell",time:35,exponent:-5,scaleLabel:"10⁻⁵ m",unitName:"10 micrômetros",subject:"Célula Humana",detail:"O núcleo guarda a cromatina, cercado por mitocôndrias, complexo de Golgi e fibras do citoesqueleto.",science:"O corpo humano contém cerca de 30 trilhões de células eucariontes, cada uma operando como uma usina bioquímica autônoma.",actions:[],camPos:[.9,1.1,11],camTarget:[0,0,0],fov:44,bloom:.54,bg:"#060a11",starOpacity:.06,accentColor:"#67c8f7"},{id:"bloodstream",time:40,exponent:-4,scaleLabel:"10⁻⁴ m",unitName:"100 micrômetros",subject:"Capilar & Hemácias",detail:"Células de defesa e glóbulos vermelhos bicôncavos deslizam juntos pelo plasma dentro de um microcapilar.",science:"Cada hemácia (~7,5 µm) possui formato bicôncavo flexível para maximizar a troca de oxigênio ao atravessar capilares microscópicos.",actions:[],camPos:[.3,.3,10.2],camTarget:[0,0,0],fov:45,bloom:.48,bg:"#100508",starOpacity:.04,accentColor:"#ff6b6b"},{id:"vascular_hand",time:45,exponent:-1.3,scaleLabel:"5×10⁻² m",unitName:"centímetros",subject:"Rede Vascular & Mão Humana",detail:"Milhares de capilares ramificam-se em artérias e veias pulsantes irrigando cada dedo da mão humana.",science:"O sistema circulatório humano reúne quase 100.000 km de vasos sanguíneos — o suficiente para dar mais de duas voltas ao redor da Terra.",actions:["pulse"],camPos:[.6,.6,10.4],camTarget:[0,.2,0],fov:44,bloom:.56,bg:"#09060c",starOpacity:.08,accentColor:"#ff7a70"},{id:"human",time:50,exponent:0,scaleLabel:"10⁰ m",unitName:"metro",subject:"Escala Humana",detail:"Um observador sobre um pico rochoso sob a Via Láctea — o ponto médio entre o quark e o cosmos.",science:"Em escala logarítmica, um ser humano (~1,7 m) situa-se quase exatamente no centro entre o diâmetro de um núcleo atômico e o diâmetro do Sistema Solar.",actions:[],camPos:[.65,1.52,4.95],camTarget:[-.08,1.08,.05],fov:43,bloom:.48,bg:"#060a14",starOpacity:.65,accentColor:"#ffd29c"},{id:"mountain_valley",time:55,exponent:3,scaleLabel:"10³ m",unitName:"quilômetro",subject:"Vale & Cordilheira Alpina",detail:"O pico rochoso dá lugar a um anfiteatro de montanhas nevadas, florestas de coníferas e um lago espelhado.",science:"Forças tectônicas e erosão glacial esculpem cordilheiras de vários quilômetros de altura, visíveis diretamente da órbita terrestre.",actions:[],camPos:[1.4,7.8,13.8],camTarget:[0,-.45,-.6],fov:45,bloom:.34,bg:"#070e1c",starOpacity:.4,accentColor:"#a6d2ff"},{id:"low_orbit",time:60,exponent:5.6,scaleLabel:"4×10⁵ m",unitName:"400 km · órbita baixa",subject:"Órbita Baixa & Estação Espacial",detail:"A 400 km acima das cordilheiras, a Estação Espacial desliza sobre a curvatura da Terra e auroras boreais.",science:"Em órbita baixa terrestre, astronautas completam 16 voltas por dia a 27.600 km/h enquanto partículas solares criam cortinas de aurora na termosfera.",actions:[],camPos:[1.5,2.8,10.2],camTarget:[0,.55,.2],fov:44,bloom:.54,bg:"#040710",starOpacity:.82,accentColor:"#56f5b0"},{id:"earth",time:65,exponent:7.1,scaleLabel:"10⁷ m",unitName:"12.742 km",subject:"Planeta Terra",detail:"O horizonte curvo fecha-se no globo inteiro: oceanos, sombras de nuvens, relevo e cidades noturnas.",science:"A fina atmosfera que sustenta a vida até a Linha de Kármán (100 km) equivale a menos de 1% do diâmetro total do planeta.",actions:[],camPos:[1,1.1,9.4],camTarget:[0,0,0],fov:42,bloom:.48,bg:"#03050b",starOpacity:.88,accentColor:"#69b8ff"},{id:"earth_moon",time:70,exponent:8.6,scaleLabel:"4×10⁸ m",unitName:"384.400 km",subject:"Sistema Terra-Lua",detail:"Um salto de 1,28 segundo-luz separa nosso planeta de seu satélite natural em órbita.",science:"A distância média Terra-Lua equivale a 30 diâmetros terrestres — espaço suficiente para alinhar todos os outros planetas do Sistema Solar entre eles.",actions:[],camPos:[.7,2.2,12.2],camTarget:[0,0,0],fov:44,bloom:.46,bg:"#03050a",starOpacity:.92,accentColor:"#c9d7ef"},{id:"solar_system",time:75,exponent:12.5,scaleLabel:"10¹² m",unitName:"bilhões de km",subject:"Sistema Solar",detail:"Oito planetas, anéis de Saturno, cinturão de asteroides e cometas em órbita ao redor do Sol.",science:"A luz solar leva 8 minutos e 20 segundos para alcançar a Terra e mais de 4 horas para cruzar a órbita de Netuno.",actions:[],camPos:[2.2,5.2,14.5],camTarget:[0,-.3,0],fov:46,bloom:.65,bg:"#03040a",starOpacity:.95,accentColor:"#ffbe6b"},{id:"interstellar",time:80,exponent:16.5,scaleLabel:"10¹⁶ m",unitName:"anos-luz",subject:"Vizinhança Interestelar",detail:"O Sol torna-se apenas uma estrela entre Alfa Centauri, Sírius e Vega em meio à nuvem interestelar local.",science:"Próxima Centauri fica a 4,24 anos-luz (~40 trilhões de km) — mais de 268 mil vezes a distância entre a Terra e o Sol.",actions:["pulse"],camPos:[1.3,1.8,12.4],camTarget:[0,0,0],fov:46,bloom:.66,bg:"#04040c",starOpacity:.98,accentColor:"#c49eff"},{id:"nebula",time:85,exponent:17.8,scaleLabel:"10¹⁸ m",unitName:"dezenas de anos-luz",subject:"Nebulosa Estelar",detail:"As estrelas vizinhas revelam-se imersas em nuvens gigantes de gás ionizado e poeira onde nascem novos sóis.",science:"Berçários estelares como as Nebulosas de Órion e Carina estendem-se por dezenas de anos-luz, brilhando nas emissões de hidrogênio e oxigênio.",actions:["pulse"],camPos:[.5,.9,12],camTarget:[0,0,0],fov:46,bloom:.7,bg:"#05040c",starOpacity:.94,accentColor:"#e879c5"},{id:"milky_way",time:90,exponent:21,scaleLabel:"10²¹ m",unitName:"100.000 anos-luz",subject:"Via Láctea",detail:"Mais de 100 bilhões de estrelas giram em braços espirais ao redor do núcleo galáctico.",science:"O Sistema Solar orbita no Braço de Órion a ~26.000 anos-luz de Sagitário A*, levando cerca de 230 milhões de anos para completar uma volta.",actions:["fly"],camPos:[.8,5.2,12.6],camTarget:[0,0,0],fov:46,bloom:.6,bg:"#03040a",starOpacity:.82,accentColor:"#ffd9a8"},{id:"local_group",time:95,exponent:22.5,scaleLabel:"10²² m",unitName:"10 milhões de anos-luz",subject:"Grupo Local de Galáxias",detail:"Via Láctea, Andrômeda (M31), Triângulo (M33) e dezenas de galáxias satélites unidas pela gravidade.",science:"Andrômeda aproxima-se da Via Láctea a ~110 km/s; em cerca de 4,5 bilhões de anos as duas galáxias espirais irão se fundir.",actions:["fly"],camPos:[2,4.2,14.8],camTarget:[0,0,0],fov:47,bloom:.62,bg:"#030409",starOpacity:.68,accentColor:"#a6c8ff"},{id:"laniakea",time:100,exponent:23.7,scaleLabel:"5×10²³ m",unitName:"520 milhões de anos-luz",subject:"Superaglomerado Laniakea",detail:"Cem mil galáxias fluem em rios gravitacionais convergindo em direção ao Grande Atrator.",science:'Mapeado em 2014 por Tully e colaboradores, Laniakea ("céu incomensurável" em havaiano) reúne cerca de 100.000 galáxias em uma bacia gravitacional comum.',actions:["fly"],camPos:[.4,3.6,14.8],camTarget:[0,0,0],fov:47,bloom:.66,bg:"#020309",starOpacity:.56,accentColor:"#ffb580"},{id:"cosmic_web",time:105,exponent:26,scaleLabel:"10²⁶ m",unitName:"93 bilhões de anos-luz",subject:"Teia Cósmica & Universo Observável",detail:"Bilhões de galáxias entrelaçadas em filamentos luminosos dentro do horizonte do universo observável.",science:"Na maior escala conhecida, filamentos de matéria escura e galáxias cercam vastos vazios cósmicos, delimitados pelo horizonte da Radiação Cósmica de Fundo.",actions:["fly"],camPos:[0,2.2,15.8],camTarget:[0,0,0],fov:48,bloom:.68,bg:"#020308",starOpacity:.45,accentColor:"#c9a6ff"}],Do={proton:{id:"legenda-proton",subject:"Próton",detail:"Dois quarks up e um quark down · Carga elétrica +1 · Parte do núcleo de Carbono-12"},neutron:{id:"legenda-neutron",subject:"Nêutron",detail:"Um quark up e dois quarks down · Carga elétrica 0 · Estabiliza a repulsão entre prótons"},flight:{id:"legenda-voo",subject:"Voo Livre pelo Cosmos",detail:"Arraste para olhar ao redor. Use WASD, setas ou o direcional para voar entre as galáxias."}};function Qo(i){for(let t=Te.length-1;t>=0;t--)if(i>=Te[t].time)return t;return 0}function bg(i){const t=Math.max(0,Math.min(hn,i)),e=Qo(t);if(e>=Te.length-1)return Te[Te.length-1].exponent;const n=Te[e],s=Te[e+1],r=Math.max(.001,s.time-n.time),a=(t-n.time)/r,o=a*a*a*(a*(a*6-15)+10);return n.exponent+(s.exponent-n.exponent)*o}function Tg(i){const t=Math.round(i),e={"-":"⁻",0:"⁰",1:"¹",2:"²",3:"³",4:"⁴",5:"⁵",6:"⁶",7:"⁷",8:"⁸",9:"⁹"};return`10${String(t).split("").map(s=>e[s]||s).join("")} m`}function Pr(i){const t=Math.max(0,Math.floor(i)),e=Math.floor(t/60),n=t%60;return`${e}:${n<10?"0":""}${n}`}function Be(i){let t=i>>>0;return function(){t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function ri(i,t,e){const n=Math.sin(i*127.1+t*311.7+e*74.7)*43758.5453123;return n-Math.floor(n)}function uh(i,t,e){const n=Math.floor(i),s=Math.floor(t),r=Math.floor(e),a=i-n,o=t-s,c=e-r,l=a*a*(3-2*a),h=o*o*(3-2*o),u=c*c*(3-2*c),p=ri(n,s,r),f=ri(n+1,s,r),g=ri(n,s+1,r),v=ri(n+1,s+1,r),m=ri(n,s,r+1),d=ri(n+1,s,r+1),x=ri(n,s+1,r+1),M=ri(n+1,s+1,r+1),_=p+(f-p)*l,C=g+(v-g)*l,E=m+(d-m)*l,w=x+(M-x)*l,A=_+(C-_)*h,b=E+(w-E)*h;return A+(b-A)*u}function Ie(i,t,e,n=5){let s=0,r=.5,a=1;for(let o=0;o<n;o++)s+=r*uh(i*a,t*a,e*a),a*=2.04,r*=.5;return s}function Eg(i=128,t=2.6,e=1){const n=document.createElement("canvas");n.width=i,n.height=i;const s=n.getContext("2d"),r=s.createImageData(i,i),a=i/2;for(let c=0;c<i;c++)for(let l=0;l<i;l++){const h=(l-a+.5)/a,u=(c-a+.5)/a,p=Math.sqrt(h*h+u*u),f=Math.max(0,1-p),g=Math.pow(f,t),v=Math.pow(Math.max(0,1-p*2.4),3)*e,m=Math.min(1,g+v),d=(c*i+l)*4;r.data[d]=255,r.data[d+1]=255,r.data[d+2]=255,r.data[d+3]=Math.round(m*255)}s.putImageData(r,0,0);const o=new en(n);return o.needsUpdate=!0,o}function Ag(i=128){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createImageData(i,i),s=i/2;for(let a=0;a<i;a++)for(let o=0;o<i;o++){const c=(o-s+.5)/s,l=(a-s+.5)/s,h=Math.sqrt(c*c+l*l),u=Math.exp(-h*h*28),p=Math.exp(-h*4.5)*.45,f=Math.exp(-Math.abs(l)*28)*Math.exp(-Math.abs(c)*3)*.72,g=Math.exp(-Math.abs(c)*28)*Math.exp(-Math.abs(l)*3)*.72,v=Math.exp(-Math.abs(c-l)*26)*Math.exp(-h*4.2)*.25,m=Math.exp(-Math.abs(c+l)*26)*Math.exp(-h*4.2)*.25,d=Math.min(1,(u+p+f+g+v+m)*Math.max(0,1-h)),x=(a*i+o)*4;n.data[x]=255,n.data[x+1]=255,n.data[x+2]=255,n.data[x+3]=Math.round(d*255)}e.putImageData(n,0,0);const r=new en(t);return r.needsUpdate=!0,r}function Cg(i=256){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d");e.fillStyle="#332212",e.fillRect(0,0,i,i);const n=8,s=16,r=i/n,a=i/s;for(let c=0;c<s;c++)for(let l=0;l<n;l++){const h=e.createLinearGradient(l*r,c*a,(l+1)*r,(c+1)*a);h.addColorStop(0,"#a66b2b"),h.addColorStop(.5,"#d99848"),h.addColorStop(1,"#7c4c1b"),e.fillStyle=h,e.fillRect(l*r+1.5,c*a+1.5,r-3,a-3)}e.strokeStyle="rgba(255, 226, 178, 0.35)",e.lineWidth=1;for(let c=0;c<=n;c++)e.beginPath(),e.moveTo(c*r,0),e.lineTo(c*r,i),e.stroke();const o=new en(t);return o.colorSpace=Le,o.wrapS=tn,o.wrapT=tn,o}function Pg(i=512){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createLinearGradient(0,0,i,0);n.addColorStop(0,"#cfd8e6"),n.addColorStop(.5,"#eef3fa"),n.addColorStop(1,"#c7d1e0"),e.fillStyle=n,e.fillRect(0,0,i,i);const s=8,r=8,a=i/s,o=i/r;for(let h=0;h<r;h++)for(let u=0;u<s;u++){const p=(h*7+u*13)%5*6;e.fillStyle=`rgb(${216+p}, ${224+p}, ${235+p})`,e.fillRect(u*a+2,h*o+2,a-4,o-4),e.strokeStyle="rgba(72, 86, 108, 0.42)",e.lineWidth=1.5,e.strokeRect(u*a+2,h*o+2,a-4,o-4),e.fillStyle="rgba(60, 72, 92, 0.55)",e.fillRect(u*a+5,h*o+5,2.5,2.5),e.fillRect((u+1)*a-7.5,h*o+5,2.5,2.5),e.fillRect(u*a+5,(h+1)*o-7.5,2.5,2.5),e.fillRect((u+1)*a-7.5,(h+1)*o-7.5,2.5,2.5)}e.fillStyle="rgba(54, 65, 84, 0.65)",e.fillRect(0,i*.24,i,8),e.fillRect(0,i*.74,i,8);const c=e.createLinearGradient(0,i*.46,0,i*.54);c.addColorStop(0,"#9c6b1c"),c.addColorStop(.5,"#e8b64c"),c.addColorStop(1,"#8c5d14"),e.fillStyle=c,e.fillRect(0,i*.47,i,i*.06);for(let h=0;h<4;h++){const u=(h+.5)*(i/4),p=i*.36;e.beginPath(),e.arc(u,p,9,0,Math.PI*2),e.fillStyle="#2d3748",e.fill(),e.beginPath(),e.arc(u,p,5.5,0,Math.PI*2),e.fillStyle="#ffe5a3",e.fill()}const l=new en(t);return l.colorSpace=Le,l.wrapS=tn,l.wrapT=tn,l}function Ei(i=42,t=256){const e=document.createElement("canvas");e.width=t,e.height=t;const n=e.getContext("2d"),s=n.createImageData(t,t),r=t/2,a=i*3.17,o=i*7.41;for(let l=0;l<t;l++)for(let h=0;h<t;h++){const u=(h-r)/r,p=(l-r)/r,f=Math.sqrt(u*u+p*p),g=Math.max(0,1-f),v=g*g*(3-2*g),m=Ie(u*2.5+a,p*2.5+o,i*.37,4),d=Math.max(0,(m-.22)*1.48),x=Math.min(1,v*d),M=(l*t+h)*4;s.data[M]=255,s.data[M+1]=255,s.data[M+2]=255,s.data[M+3]=Math.round(x*255)}n.putImageData(s,0,0);const c=new en(e);return c.needsUpdate=!0,c}function Rg(i=256){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createImageData(i,i);for(let r=0;r<i;r++){const a=r/i*Math.PI*2;for(let o=0;o<i;o++){const c=o/i*Math.PI*2,l=Math.cos(c)*2.2,h=Math.sin(c)*2.2,u=Math.cos(a)*2.2+Math.sin(a)*1.4,p=Ie(l*1.8,h*1.8,u*1.8,4),f=Math.abs(Ie(l*4.2+3.1,h*4.2,u*4.2-1.7,3)-.5)*2,g=Math.max(0,Math.min(255,Math.round((p*.65+(1-f)*.35)*255))),v=(r*i+o)*4;n.data[v]=g,n.data[v+1]=g,n.data[v+2]=g,n.data[v+3]=255}}e.putImageData(n,0,0);const s=new en(t);return s.wrapS=tn,s.wrapT=tn,s}function Dg(i=1024,t=512){const e=document.createElement("canvas");e.width=i,e.height=t;const n=e.getContext("2d"),s=n.createImageData(i,t),r=document.createElement("canvas");r.width=i,r.height=t;const a=r.getContext("2d"),o=a.createImageData(i,t),c=document.createElement("canvas");c.width=i,c.height=t;const l=c.getContext("2d"),h=l.createImageData(i,t),u=document.createElement("canvas");u.width=i,u.height=t;const p=u.getContext("2d"),f=p.createImageData(i,t);for(let x=0;x<t;x++){const _=(x/(t-1)-.5)*Math.PI,C=Math.cos(_),E=Math.sin(_),w=Math.abs(_)/(Math.PI*.5);for(let A=0;A<i;A++){const y=A/i*Math.PI*2,P=C*Math.cos(y),I=E,U=C*Math.sin(y),V=Ie(P*1.9+5.2,I*1.9-1.3,U*1.9+2.8,3)*.58,X=Ie(P*2.25+V,I*2.25-V*.55,U*2.25+V,5),O=Ie(P*9.5+1.4,I*9.5-3.2,U*9.5+4.1,3),Z=Ie(P*3.4-4.1,I*3.4+2.2,U*3.4+6.7,4),B=(x*i+A)*4,J=.51,$=w+(X-.5)*.24>.84;let ot=0,yt=0,Ot=0,z=0,F=0,G=0,W=0,K=0;if($)ot=228,yt=238,Ot=248,z=45,F=80;else if(X<J){const wt=Math.min(1,(J-X)/.24),Dt=Math.pow(1-wt,3.2);ot=Math.round(7+Dt*24),yt=Math.round(28+Dt*84),Ot=Math.round(76+Dt*96),z=240,F=0}else{const wt=(X-J)/(1-J),Dt=Math.max(0,1-Math.abs(O-.5)*3.4),L=wt*.72+Dt*wt*.48;if(F=Math.min(255,Math.round(L*290)),wt>.42){const vt=Math.min(1,(wt-.42)*3.1);ot=Math.round(112+vt*122),yt=Math.round(106+vt*130),Ot=Math.round(98+vt*142)}else if(Z<.45&&w<.54)ot=Math.round(186-wt*36+(O-.5)*20),yt=Math.round(156-wt*38+(O-.5)*16),Ot=Math.round(106-wt*28);else{const vt=Math.max(0,Math.min(1,(Z-.34)*2.2));ot=Math.round(42+(1-vt)*58-wt*18),yt=Math.round(94+vt*28-wt*22),Ot=Math.round(42+(1-vt)*16)}z=22;const kt=Math.max(0,1-wt*6.5),j=Ie(P*18+1.1,I*18-2.3,U*18+3.7,3),ct=uh(P*55,I*55,U*55),et=kt*(1-w*.92)*Math.max(0,j-.53)*(.4+ct*1.4)*5.6;if(et>.08){const vt=Math.min(1,et);G=Math.round(255*vt),W=Math.round(196*vt),K=Math.round(104*vt)}}if(w>.68&&w<.84){const wt=Math.exp(-Math.pow((w-.76)*24,2)),Dt=Ie(P*7.5+2,I*3,U*7.5-1.5,3),L=wt*Math.max(0,Dt-.44)*2.4;L>.05&&(G=Math.min(255,G+Math.round(52*L)),W=Math.min(255,W+Math.round(235*L)),K=Math.min(255,K+Math.round(165*L)))}s.data[B]=ot,s.data[B+1]=yt,s.data[B+2]=Ot,s.data[B+3]=z,o.data[B]=G,o.data[B+1]=W,o.data[B+2]=K,o.data[B+3]=255,h.data[B]=F,h.data[B+1]=F,h.data[B+2]=F,h.data[B+3]=255;const ft=Ie(P*2.6+8.3,I*3.8,U*2.6-5.1,3)*.72,ut=Ie(P*3.6+ft,I*4.6,U*3.6-ft,5),mt=Math.max(0,Math.min(1,(ut-.49)*3.5));f.data[B]=244,f.data[B+1]=248,f.data[B+2]=255,f.data[B+3]=Math.round(mt*218)}}n.putImageData(s,0,0),a.putImageData(o,0,0),l.putImageData(h,0,0),p.putImageData(f,0,0);const g=new en(e);g.colorSpace=Le,g.wrapS=tn;const v=new en(r);v.colorSpace=Le,v.wrapS=tn;const m=new en(c);m.wrapS=tn;const d=new en(u);return d.colorSpace=Le,d.wrapS=tn,{dayTex:g,nightTex:v,bumpTex:m,cloudTex:d}}function Ig(i=384,t=192){const e=document.createElement("canvas");e.width=i,e.height=t;const n=e.getContext("2d"),s=n.createImageData(i,t),r=Be(9001),a=[];for(let c=0;c<64;c++){const l=r()*Math.PI*2,h=Math.acos(2*r()-1);a.push({x:Math.sin(h)*Math.cos(l),y:Math.cos(h),z:Math.sin(h)*Math.sin(l),r:.06+r()*.22})}for(let c=0;c<t;c++){const l=(c/(t-1)-.5)*Math.PI,h=Math.cos(l),u=Math.sin(l);for(let p=0;p<i;p++){const f=p/i*Math.PI*2,g=h*Math.cos(f),v=u,m=h*Math.sin(f),d=Ie(g*2.2+1.5,v*2.2,m*2.2-3.1,4),x=Ie(g*12,v*12,m*12,3);let M=.52+(d-.45)*.44+(x-.5)*.16;for(let E=0;E<a.length;E++){const w=a[E],A=g-w.x,b=v-w.y,y=m-w.z,P=Math.sqrt(A*A+b*b+y*y);if(P<w.r){const I=P/w.r;I>.78?M+=(1-Math.abs(I-.89)/.11)*.14:M-=(1-I/.78)*.2}}const _=Math.max(32,Math.min(225,Math.round(M*255))),C=(c*i+p)*4;s.data[C]=_,s.data[C+1]=Math.round(_*.99),s.data[C+2]=Math.round(_*.96),s.data[C+3]=255}}n.putImageData(s,0,0);const o=new en(e);return o.colorSpace=Le,o.wrapS=tn,o}function xi(i,t=!0,e=1,n=256,s=128,r=!1){const a=document.createElement("canvas");a.width=n,a.height=s;const o=a.getContext("2d"),c=o.createImageData(n,s),l=i.map(u=>new pt(u));for(let u=0;u<s;u++){const p=u/(s-1),f=(p-.5)*Math.PI,g=Math.cos(f),v=Math.sin(f);for(let m=0;m<n;m++){const d=m/n,x=d*Math.PI*2,M=g*Math.cos(x),_=v,C=g*Math.sin(x);let E=0;if(t){const X=Ie(M*3+e,_*6,C*3-e,4)*.18,O=Math.sin((p+X)*Math.PI*7.5+e)*.5+.5;E=Math.max(0,Math.min(.999,O*.72+Ie(M*4.5,_*9,C*4.5,3)*.28))}else E=Math.max(0,Math.min(.999,Ie(M*3.5+e*2,_*3.5,C*3.5-e,4)));const w=E*(l.length-1),A=Math.floor(w),b=Math.min(l.length-1,A+1),y=w-A;let P=l[A].r+(l[b].r-l[A].r)*y,I=l[A].g+(l[b].g-l[A].g)*y,U=l[A].b+(l[b].b-l[A].b)*y;if(r){const X=(d-.36)/.085,O=(p-.62)/.055,Z=X*X+O*O;if(Z<1){const B=Math.pow(1-Z,1.4);P=P*(1-B)+.84*B,I=I*(1-B)+.32*B,U=U*(1-B)+.18*B}}const V=(u*n+m)*4;c.data[V]=Math.round(P*255),c.data[V+1]=Math.round(I*255),c.data[V+2]=Math.round(U*255),c.data[V+3]=255}}o.putImageData(c,0,0);const h=new en(a);return h.colorSpace=Le,h.wrapS=tn,h}function Lg(i=256){const t=document.createElement("canvas");t.width=i,t.height=8;const e=t.getContext("2d"),n=e.createImageData(i,8);for(let r=0;r<i;r++){const a=r/(i-1);let o=0;if(a>.06&&a<.96)if(a>.61&&a<.68)o=.05;else{const p=Math.sin(a*95)*.16+Math.sin(a*210)*.08,f=Math.sin(a*Math.PI)*.85;o=Math.max(.08,Math.min(.92,f+p))}const c=Math.round(218-a*28),l=Math.round(196-a*32),h=Math.round(156-a*26),u=Math.round(o*235);for(let p=0;p<8;p++){const f=(p*i+r)*4;n.data[f]=c,n.data[f+1]=l,n.data[f+2]=h,n.data[f+3]=u}}e.putImageData(n,0,0);const s=new en(t);return s.colorSpace=Le,s}const Pi=`
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.05 + vec3(1.7, 9.2, 3.4);
    a *= 0.5;
  }
  return v;
}
`;function ms(i,t,e,n=0){const s=new Se({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uSeed:{value:n},uCore:{value:new pt(i)},uRim:{value:new pt(t)},uVein:{value:new pt(e)}},vertexShader:`
      uniform float uTime;
      uniform float uSeed;
      uniform float uPulse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${Pi}
      void main() {
        vPos = position;
        float n = fbm(position * 2.4 + vec3(uTime * 0.55 + uSeed, -uTime * 0.4, uSeed));
        float disp = (n - 0.5) * 0.065 + uPulse * 0.06 * sin(uTime * 12.0 + length(position) * 4.0);
        vec3 displaced = position + normal * disp;
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uSeed;
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uRim;
      uniform vec3 uVein;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${Pi}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

        vec3 p = vPos * 2.6 + vec3(uTime * 0.45 + uSeed, uTime * 0.25, -uTime * 0.35);
        float n1 = fbm(p);
        float n2 = fbm(p * 1.9 + vec3(n1 * 2.1));
        float veins = smoothstep(0.46, 0.72, abs(n2 - 0.5) * 2.2);

        vec3 col = mix(uCore, uVein, veins * 0.85);
        col += uRim * fresnel * 1.55;
        col += vec3(1.0, 0.92, 0.82) * uPulse * (0.45 + fresnel * 0.85);
        gl_FragColor = vec4(col, uOpacity);
      }
    `,transparent:!1,depthWrite:!0});return s.userData.solidShader=!0,s}function Ug(i="#ff8c42",t=3.2,e=.9){return new Se({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColor:{value:new pt(i)},uPower:{value:t},uIntensity:{value:e}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        // BackSide normal faces away from viewer -> dot(N, V) is negative at center, 0 at silhouette rim
        float centerFactor = clamp(-dot(N, V), 0.0, 1.0);
        float glow = pow(centerFactor, uPower) * (uIntensity + uPulse * 0.6);
        gl_FragColor = vec4(uColor * (1.2 + uPulse * 0.5), glow * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,side:Ze})}function xl(i="#140b1f",t="#ffae5c",e="#54d8ff"){return new Se({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uDark:{value:new pt(i)},uRimA:{value:new pt(t)},uRimB:{value:new pt(e)}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uDark;
      uniform vec3 uRimA;
      uniform vec3 uRimB;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${Pi}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float ndv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndv, 2.0);
        float n1 = fbm(vPos * 1.85 + vec3(0.0, uTime * 0.05, 0.0));
        float n2 = fbm(vPos * 3.6 - vec3(uTime * 0.03, 0.0, n1 * 1.4));
        float wisp = smoothstep(0.24, 0.84, n1 * 0.65 + n2 * 0.35);

        // Soft gaseous JWST ionization rim without harsh white blowout or hard rock edges!
        vec3 rimCol = mix(uRimA, uRimB, smoothstep(-1.4, 1.6, vPos.y) * 0.6 + n1 * 0.4);
        vec3 col = mix(uDark, uDark * 1.6 + uRimA * 0.22, wisp * 0.65);
        col += rimCol * fresnel * (0.62 + wisp * 0.45 + uPulse * 0.38);

        // Feather outer silhouette softly into surrounding nebula gas so it feels 100% volumetric & cloudy!
        float edgeFeather = smoothstep(0.02, 0.42, ndv);
        float alpha = clamp((0.35 + wisp * 0.48) * edgeFeather + fresnel * 0.24 * edgeFeather, 0.0, 0.84) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0})}function On(i,t){return new Se({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColorA:{value:new pt(i)},uColorB:{value:new pt(t)}},vertexShader:`
      uniform float uTime;
      uniform float uPulse;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        float endPin = sin(uv.x * 3.14159265);
        vec3 p = position;
        p.x += sin(uv.x * 10.0 - uTime * 3.6) * 0.085 * endPin * (1.0 + uPulse);
        p.y += cos(uv.x * 12.0 + uTime * 3.1) * 0.085 * endPin * (1.0 + uPulse);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float core = pow(max(dot(N, V), 0.0), 1.4);
        float flow1 = sin(vUv.x * 26.0 - uTime * 6.0) * 0.5 + 0.5;
        float flow2 = sin(vUv.x * 13.0 + uTime * 3.8) * 0.5 + 0.5;
        float energy = 0.45 + 0.55 * (flow1 * 0.65 + flow2 * 0.35);
        float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        vec3 col = mix(uColorA, uColorB, flow2) * (1.15 + uPulse * 1.3);
        float alpha = (0.35 + core * 0.65) * energy * edgeFade * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut})}function sn(i,t,e=2.6,n=.14){return new Se({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColor:{value:new pt(i)},uRim:{value:new pt(t)},uPower:{value:e},uBaseAlpha:{value:n}},vertexShader:`
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      void main() {
        vPos = position;
        float ripple = sin(position.x * 3.0 + uTime * 1.4) * cos(position.y * 3.0 - uTime * 1.1) * 0.03;
        vec3 p = position + normal * ripple;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform vec3 uRim;
      uniform float uPower;
      uniform float uBaseAlpha;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(N, V)), uPower);
        vec3 col = mix(uColor, uRim, fresnel) + vec3(0.4, 0.85, 1.0) * uPulse * 0.55;
        float alpha = clamp(uBaseAlpha + fresnel * 0.72, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,side:_e})}function tc(i,t,e,n,s=new S(1,.3,.7)){const r=new Se({uniforms:{uDayMap:{value:i},uNightMap:{value:t},uBumpMap:{value:e},uCloudMap:{value:n},uCloudOffset:{value:0},uLightDir:{value:s.clone().normalize()},uOpacity:{value:1}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform sampler2D uDayMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uBumpMap;
      uniform sampler2D uCloudMap;
      uniform float uCloudOffset;
      uniform vec3 uLightDir;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(vViewDir);

        vec2 texel = vec2(1.0 / 1024.0, 1.0 / 512.0);
        float hL = texture2D(uBumpMap, vUv - vec2(texel.x, 0.0)).r;
        float hR = texture2D(uBumpMap, vUv + vec2(texel.x, 0.0)).r;
        float hD = texture2D(uBumpMap, vUv - vec2(0.0, texel.y)).r;
        float hU = texture2D(uBumpMap, vUv + vec2(0.0, texel.y)).r;
        float bumpSlope = (hL - hR) * 1.65 + (hD - hU) * 1.05;

        vec4 daySample = texture2D(uDayMap, vUv);
        vec3 nightSample = texture2D(uNightMap, vUv).rgb;
        float oceanSpec = daySample.a;

        // Projected subtle cloud shadow on Earth's surface!
        vec2 shadowUv = vec2(fract(vUv.x + uCloudOffset - 0.0045), clamp(vUv.y - 0.0025, 0.0, 1.0));
        float cloudShadow = 1.0 - texture2D(uCloudMap, shadowUv).a * 0.42;

        float ndl = dot(N, L);
        float dayFactor = smoothstep(-0.14, 0.22, ndl);
        float diffuse = max(ndl + bumpSlope * 0.34 * (1.0 - oceanSpec), 0.0) * cloudShadow;

        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 54.0) * oceanSpec * 0.82 * dayFactor * cloudShadow;

        float terminator = exp(-pow((ndl + 0.02) * 8.5, 2.0));
        vec3 sunsetGlow = vec3(0.92, 0.38, 0.14) * terminator * 0.34;

        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 scatter = vec3(0.28, 0.65, 1.0) * rim * (0.24 + 0.76 * dayFactor);

        vec3 dayCol = daySample.rgb * (0.065 + diffuse * 1.18) + vec3(1.0, 0.96, 0.9) * spec;
        vec3 nightCol = daySample.rgb * 0.03 + nightSample * (1.0 - dayFactor) * 1.85;

        vec3 finalCol = mix(nightCol, dayCol, dayFactor) + sunsetGlow + scatter;
        gl_FragColor = vec4(finalCol, uOpacity);
      }
    `,transparent:!1,depthWrite:!0});return r.userData.solidShader=!0,r}function Ng(){return new Se({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      ${Pi}
      void main() {
        vec2 p = vWorldPos.xz * 0.85;
        float w1 = vnoise(vec3(p * 2.2, uTime * 0.45));
        float w2 = vnoise(vec3(p * 4.5 + vec2(3.1, -1.7), -uTime * 0.62));
        vec3 N = normalize(vec3((w1 - 0.5) * 0.22 + (w2 - 0.5) * 0.14, 1.0, (w2 - 0.5) * 0.22));
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(0.6, 0.45, -0.65));

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float distCenter = length(vUv - 0.5) * 2.0;

        vec3 deepCol = vec3(0.04, 0.14, 0.26);
        vec3 shallowCol = vec3(0.08, 0.34, 0.44);
        vec3 skyRefl = vec3(0.36, 0.54, 0.78);
        vec3 base = mix(deepCol, shallowCol, smoothstep(0.45, 0.96, distCenter));
        vec3 col = mix(base, skyRefl, fresnel * 0.78);

        vec3 H = normalize(L + V);
        float glint = pow(max(dot(N, H), 0.0), 90.0);
        col += vec3(1.0, 0.88, 0.68) * glint * 1.15;

        gl_FragColor = vec4(col, 0.92 * uOpacity);
      }
    `,transparent:!0})}function ec(i="#4ba6ff"){return new Se({uniforms:{uColor:{value:new pt(i)},uOpacity:{value:1}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float intensity = pow(clamp(0.68 - dot(N, V), 0.0, 1.0), 3.2);
        gl_FragColor = vec4(uColor * 1.35, intensity * 0.85 * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,side:Ze})}function Og(i=0){return new Se({uniforms:{uTime:{value:0},uOpacity:{value:1},uPhase:{value:i}},vertexShader:`
      uniform float uTime;
      uniform float uPhase;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uv.x * 11.0 + uTime * 0.65 + uPhase) * 0.42
                   + cos(uv.x * 21.0 - uTime * 0.45 + uPhase * 1.7) * 0.2;
        float heightFactor = smoothstep(0.0, 0.85, uv.y);
        p.z += sway * (0.45 + heightFactor * 0.75);
        p.x += cos(uv.x * 7.0 + uTime * 0.35 + uPhase) * 0.18 * heightFactor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPhase;
      varying vec2 vUv;
      ${Pi}
      void main() {
        // High-frequency vertical magnetic-field rays shimmering laterally along the curtain!
        float xCoord = vUv.x * 26.0 + uPhase * 3.1;
        float fineRays = fbm(vec3(xCoord + uTime * 0.18, vUv.y * 0.8, uTime * 0.24));
        float sharpStreaks = pow(smoothstep(0.28, 0.86, fbm(vec3(xCoord * 2.4 - uTime * 0.32, vUv.y * 0.45, uTime * 0.18))), 1.75);
        float driftWaves = 0.55 + 0.45 * sin(vUv.x * 38.0 + uTime * 1.35 + fineRays * 6.0);

        // Iconic sharp glowing lower ionization edge fading upward into tall flame rays!
        float bottomEdge = smoothstep(0.0, 0.14, vUv.y);
        float topFade = pow(max(0.0, 1.0 - vUv.y), 1.45);
        float rayReach = smoothstep(0.98, 0.18, vUv.y - sharpStreaks * 0.35);
        float hMask = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

        // Authentic atmospheric emission altitude spectrum:
        // Intense neon emerald green (557.7nm O) at bottom -> electric cyan -> royal violet -> magenta tips (630nm O/N2)
        vec3 colBottom = vec3(0.14, 1.0, 0.52);
        vec3 colMid = vec3(0.12, 0.86, 0.96);
        vec3 colUpper = vec3(0.58, 0.28, 1.0);
        vec3 colTop = vec3(0.95, 0.22, 0.62);

        vec3 col = mix(colBottom, colMid, smoothstep(0.14, 0.45, vUv.y));
        col = mix(col, colUpper, smoothstep(0.42, 0.74, vUv.y));
        col = mix(col, colTop, smoothstep(0.7, 0.96, vUv.y));

        // Brighten the crisp lower ribbon lip
        float lowerLip = exp(-pow((vUv.y - 0.15) * 11.0, 2.0)) * 0.85;
        float intensity = (0.35 * fineRays + 0.85 * sharpStreaks) * driftWaves + lowerLip;

        float alpha = clamp(intensity * bottomEdge * topFade * rayReach * hMask * 0.88, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col * (1.25 + lowerLip * 0.7), alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,side:_e})}function Fg(){const i=new Se({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      ${Pi}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.0);
        vec3 p = normalize(vPos) * 4.5 + vec3(uTime * 0.16, -uTime * 0.12, uTime * 0.1);
        float n = fbm(p + fbm(p * 1.8) * 1.2);
        vec3 hot = vec3(1.0, 0.96, 0.78);
        vec3 mid = vec3(1.0, 0.56, 0.14);
        vec3 dark = vec3(0.76, 0.18, 0.04);
        vec3 col = mix(dark, mid, smoothstep(0.25, 0.6, n));
        col = mix(col, hot, smoothstep(0.55, 0.88, n));
        col += vec3(1.0, 0.74, 0.32) * fresnel * 0.95;
        gl_FragColor = vec4(col * 1.3, uOpacity);
      }
    `,transparent:!1,depthWrite:!0});return i.userData.solidShader=!0,i}function Qr(i,t=1){return new Se({uniforms:{uTime:{value:0},uOpacity:{value:1},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)},uSizeScale:{value:t},uSprite:{value:i}},vertexShader:`
      attribute float aSize;
      attribute float aSpeed;
      attribute float aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSizeScale;
      void main() {
        vColor = color;
        float angle = uTime * aSpeed;
        float c = cos(angle);
        float s = sin(angle);
        vec3 pos = position;
        pos.x = position.x * c - position.z * s;
        pos.z = position.x * s + position.z * c;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vTwinkle = 0.82 + 0.18 * sin(uTime * 2.2 + aPhase);
        float dist = max(1.2, -mvPosition.z);
        gl_PointSize = clamp((aSize * uSizeScale * uPixelRatio * 95.0) / dist, 1.2, 46.0);
      }
    `,fragmentShader:`
      uniform sampler2D uSprite;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec4 tex = texture2D(uSprite, gl_PointCoord);
        float alpha = tex.a * uOpacity * vTwinkle * 0.44;
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(vColor * (0.95 + tex.a * 0.25), alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,vertexColors:!0})}function Bg(){return new Se({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${Pi}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(1.0 - abs(dot(N, V)), 2.5);
        float n = fbm(vPos * 6.5 + vec3(uTime * 0.02));
        vec3 cold = vec3(0.18, 0.36, 0.85);
        vec3 warm = vec3(0.95, 0.56, 0.28);
        vec3 col = mix(cold, warm, smoothstep(0.32, 0.68, n));
        float alpha = (0.07 + rim * 0.44) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,side:_e})}function zg(){return new Se({uniforms:{uColor:{value:new pt("#ffd29c")},uOpacity:{value:0}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(1.0 - abs(dot(N, V)), 2.4);
        gl_FragColor = vec4(uColor * 1.5, rim * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Ut,side:_e})}const Vg={uniforms:{tDiffuse:{value:null},uTime:{value:0},uTransition:{value:0},uAberration:{value:.0012},uVignette:{value:.36},uGrain:{value:.018}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uTransition;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle optical radial zoom blur during transitions (stronger toward edges, crisp at focal center!)
      float zoomBlur = uTransition * 0.022 * smoothstep(0.08, 0.72, dist);
      vec3 accum = vec3(0.0);
      if (zoomBlur > 0.0004) {
        vec2 dir = centered * zoomBlur;
        for (int i = 0; i < 6; i++) {
          float fi = (float(i) / 5.0 - 0.5);
          vec2 sampleUv = vUv + dir * fi;
          accum += texture2D(tDiffuse, sampleUv).rgb;
        }
        accum /= 6.0;
      } else {
        accum = texture2D(tDiffuse, vUv).rgb;
      }

      // Micro chromatic aberration subtly boosted at transition peaks
      float ab = uAberration * (1.0 + uTransition * 2.2);
      vec2 offset = centered * dist * ab * 2.2;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = mix(vec3(r, accum.g, b), accum, 0.45);

      // Gentle optical exposure breath during scale transitions
      col *= (1.0 + uTransition * 0.06);

      // Subtle cinema vignette
      float vig = smoothstep(0.96, 0.24, dist * (1.0 + uVignette));
      col *= mix(1.0 - uVignette, 1.0, vig);

      float grain = (rand(vUv + fract(uTime * 0.17)) - 0.5) * uGrain;
      col += grain;

      gl_FragColor = vec4(col, 1.0);
    }
  `};function Ue(i,t,e=0,n=0){i.traverse(s=>{const r=Array.isArray(s.material)?s.material:s.material?[s.material]:[];for(let a=0;a<r.length;a++){const o=r[a];if(o)if(o.uniforms){if(o.uniforms.uOpacity!==void 0){const c=o.userData.baseOpacity!==void 0?o.userData.baseOpacity:1;o.uniforms.uOpacity.value=c*t}if(o.uniforms.uTime!==void 0&&(o.uniforms.uTime.value=n),o.uniforms.uPulse!==void 0&&(o.uniforms.uPulse.value=e),o.userData.solidShader){const c=t<.94;o.transparent!==c&&(o.transparent=c,o.needsUpdate=!0),o.depthWrite=t>.48}}else{o.userData._opacityInit||(o.userData._opacityInit=!0,o.userData.baseOpacity===void 0&&(o.userData.baseOpacity=o.opacity!==void 0?o.opacity:1),o.userData.origTransparent=!!o.transparent,o.userData.origDepthWrite=o.depthWrite!==!1);const c=o.userData.baseOpacity*t,l=o.userData.origTransparent||t<.94;o.transparent!==l&&(o.transparent=l,o.needsUpdate=!0),o.depthWrite=o.userData.origDepthWrite&&t>.48,o.opacity=c}}})}function kg(i){const t=new At,e=Be(101),n=ms("#ff5c1c","#ffd49c","#fff2c2",1.1);n.depthWrite=!0;const s=new N(new It(1.32,64,64),n);s.renderOrder=1,t.add(s);const r=sn("#521808","#ffbd80",2.8,.07);r.side=$n;const a=new N(new Jr(1.54,4),r);a.renderOrder=2,t.add(a);const o=new N(new It(2.35,48,48),Ug("#ff8c42",2.8,.72));o.renderOrder=0,t.add(o);const c=[];[{r:2.15,tiltX:.9,tiltZ:.25,col:"#ffaa66",speed:.55},{r:2.72,tiltX:-.65,tiltZ:.85,col:"#69c9ff",speed:-.38},{r:3.3,tiltX:1.25,tiltZ:-.5,col:"#d18aff",speed:.26},{r:3.85,tiltX:-1.1,tiltZ:-.9,col:"#ffd29c",speed:-.18}].forEach(d=>{const x=new le({color:d.col,transparent:!0,opacity:.34,blending:Ut,depthWrite:!1});x.userData.baseOpacity=.34;const M=new N(new We(d.r,.014,12,128),x);M.rotation.set(d.tiltX,0,d.tiltZ),M.userData.speed=d.speed,c.push(M),t.add(M)});const l=1400,h=new Float32Array(l*3),u=new Float32Array(l*3),p=[new pt("#ff9a5c"),new pt("#5ec8ff"),new pt("#c882ff"),new pt("#ffe2b8")];for(let d=0;d<l;d++){const x=2+Math.pow(e(),.7)*7.2,M=e()*Math.PI*2,_=Math.acos(2*e()-1);h[d*3]=x*Math.sin(_)*Math.cos(M),h[d*3+1]=x*Math.cos(_),h[d*3+2]=x*Math.sin(_)*Math.sin(M);const C=p[Math.floor(e()*p.length)];u[d*3]=C.r,u[d*3+1]=C.g,u[d*3+2]=C.b}const f=new ne;f.setAttribute("position",new Wt(h,3)),f.setAttribute("color",new Wt(u,3));const g=new fn({size:.14,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.68,blending:Ut,depthWrite:!1});g.userData.baseOpacity=.68;const v=new $e(f,g);t.add(v);const m=new At;for(let d=0;d<10;d++){const x=[],M=e()*Math.PI*2,_=(e()-.5)*2.4;for(let C=0;C<=12;C++){const E=C/12,w=1.64+Math.sin(E*Math.PI)*(1.1+e()*1.4),A=M+E*1.5;x.push(new S(Math.cos(A)*w,_*Math.sin(E*Math.PI),Math.sin(A)*w))}m.add(new N(new Me(new fe(x),28,.022,8,!1),On(d%2===0?"#ff934f":"#63c5ff","#d68fff")))}return t.add(m),{group:t,anchorToNext:new S(-1.62,.88,.28),scaleRatioToNext:.46/1.32,update(d,x,M,_){s.rotation.y=d*.42,a.rotation.y=-d*.28,a.rotation.z=d*.16,s.scale.setScalar(1+_*.2+Math.sin(d*3.2)*.02),o.scale.setScalar(1+_*.35+Math.sin(d*4)*.04),c.forEach(C=>{C.rotation.y+=.008*C.userData.speed,C.rotation.x+=.003*C.userData.speed}),v.rotation.y=d*.08,m.rotation.y=-d*.22,Ue(t,M,_,d)}}}function Gg(i){const t=new At,e=Be(202),n=new N(new It(3.25,48,48),sn("#192848","#ff995e",3,.055));t.add(n);const s=[{pos:new S(-1.62,.88,.28),core:"#ff5c1c",rim:"#ffd49c",vein:"#fff2c2",seed:1.1},{pos:new S(1.66,.62,-.35),core:"#1e88ff",rim:"#8ce3ff",vein:"#d8f6ff",seed:4.3},{pos:new S(0,-1.65,.2),core:"#b332ff",rim:"#ff9ce8",vein:"#ffe0f8",seed:7.7}],r=s.map(f=>{const g=new N(new It(.46,48,48),ms(f.core,f.rim,f.vein,f.seed));g.position.copy(f.pos),g.userData.basePos=f.pos.clone(),t.add(g);const v=new me(new de({map:i.glowTex,color:f.rim,transparent:!0,blending:Ut,depthWrite:!1,opacity:.42}));return v.material.userData.baseOpacity=.42,v.scale.set(2,2,1),g.add(v),g}),a=new S(.02,-.05,.04),o=new me(new de({map:i.glowTex,color:"#ffe0b8",transparent:!0,blending:Ut,depthWrite:!1,opacity:.45}));o.material.userData.baseOpacity=.45,o.position.copy(a),o.scale.set(1.8,1.8,1),t.add(o),s.forEach((f,g)=>{const v=f.pos.clone().lerp(a,.5).add(new S(0,.14,.18*(g-1))),m=new fe([f.pos,v,a]);t.add(new N(new Me(m,28,.082,10,!1),On(f.rim,"#ffe6c4")))}),[[0,1],[1,2],[2,0]].forEach(([f,g],v)=>{const m=s[f].pos,d=s[g].pos;for(let x=0;x<3;x++){const M=m.clone().add(d).multiplyScalar(.5),_=x/3*Math.PI*2+v;M.add(new S(Math.cos(_)*.58,Math.sin(_)*.58,Math.sin(_*1.7)*.52));const C=new fe([m,M,d]);t.add(new N(new Me(C,36,.044-x*.008,8,!1),On(x%2===0?"#ff9d5c":"#63d2ff",x===1?"#e285ff":"#ffdca8")))}});const c=560,l=new Float32Array(c*3);for(let f=0;f<c;f++){const g=Math.cbrt(e())*2.95,v=e()*Math.PI*2,m=Math.acos(2*e()-1);l[f*3]=g*Math.sin(m)*Math.cos(v),l[f*3+1]=g*Math.cos(m),l[f*3+2]=g*Math.sin(m)*Math.sin(v)}const h=new ne;h.setAttribute("position",new Wt(l,3));const u=new fn({size:.11,map:i.glowTex,color:"#ffc99e",transparent:!0,opacity:.54,blending:Ut,depthWrite:!1});u.userData.baseOpacity=.54;const p=new $e(h,u);return t.add(p),{group:t,anchorToNext:new S(-.72,1.17,0),scaleRatioToNext:.24,getIncomingAnchor(f){f.copy(r[0].position)},update(f,g,v,m){t.rotation.y=f*.16,t.rotation.z=Math.sin(f*.3)*.08,r.forEach((d,x)=>{const M=d.userData.basePos;d.position.set(M.x+Math.sin(f*3.1+x*2.1)*.055,M.y+Math.cos(f*2.7+x*1.7)*.055,M.z+Math.sin(f*2.3+x*2.9)*.055),d.scale.setScalar(1+m*.16)}),p.rotation.y=-f*.35,Ue(t,v,m,f)}}}function Hg(i){const t=new At,e=new At;t.add(e);const n=(1+Math.sqrt(5))/2,s=[[-1,n,0],[1,n,0],[-1,-n,0],[1,-n,0],[0,-1,n],[0,1,n],[0,-1,-n],[0,1,-n],[n,0,-1],[n,0,1],[-n,0,-1],[-n,0,1]],r=[],a=[];s.forEach((l,h)=>{const u=h%2===0,p=new S(l[0],l[1],l[2]).normalize().multiplyScalar(1.38),f=u?ms("#d9381e","#ffb573","#ffe5b8",h*1.3):ms("#1e52a8","#8ad2ff","#d6f0ff",h*1.7+10),g=new N(new It(.76,44,44),f);g.position.copy(p),g.userData.basePos=p.clone(),g.userData.nucleon={id:h,isProton:u,caption:u?Do.proton:Do.neutron},e.add(g),a.push(g),r.push(g)});const o=new At;for(let l=0;l<a.length;l++)for(let h=l+1;h<a.length;h++)if(a[l].position.distanceTo(a[h].position)<1.65){const p=new Zr(a[l].position,a[h].position);o.add(new N(new Me(p,8,.04,6,!1),On("#ff9a62","#6bc8ff")))}e.add(o);const c=new me(new de({map:i.glowTex,color:"#7ab8ff",transparent:!0,blending:Ut,depthWrite:!1,opacity:.22}));return c.material.userData.baseOpacity=.22,c.scale.set(6.8,6.8,1),t.add(c),{group:t,interactiveObjects:r,anchorToNext:new S(0,0,0),scaleRatioToNext:.14,getIncomingAnchor(l){l.copy(a[0].position).applyQuaternion(e.quaternion)},update(l,h,u,p){t.rotation.y=l*.14,e.rotation.x=Math.sin(l*.22)*.14,a.forEach((f,g)=>{const v=f.userData.basePos,m=.04;f.position.set(v.x+Math.sin(l*3.4+g)*m,v.y+Math.cos(l*2.9+g*1.4)*m,v.z+Math.sin(l*2.5+g*2.2)*m),f.scale.setScalar(1+p*.12)}),Ue(t,u,p,l)}}}function Wg(i){const t=new At,e=Be(303);t.add(new N(new It(.18,24,24),new le({color:"#ffe5c4"})));const n=new me(new de({map:i.glowTex,color:"#ffba7a",transparent:!0,blending:Ut,depthWrite:!1,opacity:.85}));n.material.userData.baseOpacity=.85,n.scale.set(1.4,1.4,1),t.add(n),t.add(new N(new It(1.35,36,36),sn("#19588f","#72e0ff",2.4,.07)));const s=new At,r=new It(1,32,32);r.scale(.66,1.4,.66);const a=sn("#1478b8","#6be8ff",2.5,.055),o=sn("#6332b8","#d49cff",2.5,.055);[[0,0,0],[0,0,Math.PI/2],[Math.PI/2,0,0]].forEach(x=>{const M=new At,_=new N(r,a);_.position.y=1.65;const C=new N(r,o);C.position.y=-1.65,M.add(_,C),M.rotation.set(x[0],x[1],x[2]),s.add(M)}),t.add(s);const c=5400,l=new Float32Array(c*3),h=new Float32Array(c*3),u=new pt("#66e0ff"),p=new pt("#c88aff"),f=new pt("#ffe0b5");for(let x=0;x<c;x++){let M=0,_=0,C=0,E=u;if(x<1200){const w=Math.pow(e(),.65)*1.45,A=e()*Math.PI*2,b=Math.acos(2*e()-1);M=w*Math.sin(b)*Math.cos(A),_=w*Math.cos(b),C=w*Math.sin(b)*Math.sin(A),E=e()<.35?f:u}else{const w=x%3,A=e()<.5?1:-1,b=Math.pow(e(),.6),y=A*(.45+b*3.15),P=Math.sin(b*Math.PI)*1.15*Math.sqrt(e()),I=e()*Math.PI*2,U=Math.cos(I)*P,V=Math.sin(I)*P;w===0?(M=y,_=U,C=V):w===1?(_=y,M=U,C=V):(C=y,M=U,_=V),E=A>0?u:p}l[x*3]=M,l[x*3+1]=_,l[x*3+2]=C,h[x*3]=E.r,h[x*3+1]=E.g,h[x*3+2]=E.b}const g=new ne;g.setAttribute("position",new Wt(l,3)),g.setAttribute("color",new Wt(h,3));const v=new fn({size:.1,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.66,blending:Ut,depthWrite:!1});v.userData.baseOpacity=.66;const m=new $e(g,v);t.add(m);const d=[];for(let x=0;x<6;x++){const M=new me(new de({map:i.glowTex,color:"#c9f4ff",transparent:!0,blending:Ut,depthWrite:!1,opacity:.92}));M.material.userData.baseOpacity=.92,M.scale.set(.42,.42,1),M.userData={radius:x<2?1.25:2.6+x%2*.5,speed:(x<2?1.7:.95)*(x%2===0?1:-1),tilt:x/6*Math.PI,phase:x*1.15},d.push(M),t.add(M)}return{group:t,anchorToNext:new S(-1.45,.48,0),scaleRatioToNext:.15,update(x,M,_,C){s.rotation.y=x*.16,s.rotation.x=Math.sin(x*.18)*.22,m.rotation.y=x*.16,m.rotation.x=s.rotation.x,m.scale.setScalar(1+C*.15),d.forEach(E=>{const w=E.userData,A=x*w.speed+w.phase;E.position.set(Math.cos(A)*w.radius,Math.sin(A)*w.radius*Math.sin(w.tilt),Math.sin(A)*w.radius*Math.cos(w.tilt))}),Ue(t,_,C,x)}}}function Xg(i){const t=new At,e=new $t({color:"#58d4e6",emissive:"#0c3a4a",emissiveIntensity:.4,roughness:.18,metalness:.35,clearcoat:1}),n=new $t({color:"#4578ff",emissive:"#0d2266",emissiveIntensity:.42,roughness:.2,metalness:.3,clearcoat:.95}),s=new $t({color:"#ff5252",emissive:"#590d0d",emissiveIntensity:.42,roughness:.2,metalness:.25,clearcoat:.95}),r=new $t({color:"#f0f7ff",emissive:"#4d6680",emissiveIntensity:.32,roughness:.15,clearcoat:1}),a=new $t({color:"#ffae42",emissive:"#663406",emissiveIntensity:.45,roughness:.2,metalness:.35,clearcoat:.95}),o=new $t({color:"#bddcf0",emissive:"#1d3c52",emissiveIntensity:.28,roughness:.25,metalness:.55,clearcoat:.6}),c=sn("#164d6e","#7ae6ff",3,.03),l=new S(0,1,0);function h(F,G,W,K=0){const ft={C:{r:.32,m:e},N:{r:.3,m:n},O:{r:.29,m:s},H:{r:.19,m:r},P:{r:.38,m:a}}[F],ut=new N(new It(ft.r,28,28),ft.m);if(ut.position.set(G,W,K),t.add(ut),F!=="H"){const mt=new N(new It(ft.r*1.48,16,16),c);mt.position.copy(ut.position),t.add(mt)}return ut.position}function u(F,G,W=!1){const K=G.clone().sub(F),ft=K.length(),ut=F.clone().add(G).multiplyScalar(.5),mt=new vs().setFromUnitVectors(l,K.clone().normalize());if(W){const wt=new S(-K.y,K.x,0).normalize().multiplyScalar(.072);[-1,1].forEach(Dt=>{const L=new N(new Kt(.042,.042,ft,10),o);L.position.copy(ut).addScaledVector(wt,Dt),L.quaternion.copy(mt),t.add(L)})}else{const wt=new N(new Kt(.062,.062,ft,12),o);wt.position.copy(ut),wt.quaternion.copy(mt),t.add(wt)}}function p(F,G){const W=F.x+G*.72,K=F.y-.82,ft=G*.22,ut=h("C",W,K,ft),mt=h("O",W+G*.45,K+.35,ft+.16),wt=h("C",W+G*.92,K-.12,ft+.08),Dt=h("C",W+G*.65,K-.76,ft-.12),L=h("C",W-G*.04,K-.68,ft-.08);u(F,ut),u(ut,mt),u(mt,wt),u(wt,Dt),u(Dt,L),u(L,ut);const kt=h("C",wt.x+G*.56,wt.y+.36,wt.z+.1),j=h("P",kt.x+G*.66,kt.y+.58,kt.z+.14),ct=h("O",j.x,j.y+.52,j.z+.15),et=h("O",j.x+G*.48,j.y-.22,j.z+.24),vt=h("O",j.x-G*.18,j.y-.32,j.z-.38);u(wt,kt),u(kt,j),u(j,ct,!0),u(j,et),u(j,vt)}const f=h("N",-.78,0,0),g=h("C",-1.45,.48,0),v=h("C",-2.35,.02,0),m=h("C",-2.35,-.96,0),d=h("N",-1.48,-1.44,0),x=h("C",-.76,-.94,0),M=h("N",-3.28,.34,.05),_=h("C",-3.84,-.48,.08),C=h("N",-3.28,-1.26,.04),E=h("N",-1.32,1.44,0),w=h("H",-.58,1.72,0),A=h("H",-2.02,1.92,0);u(f,g,!0),u(g,v),u(v,m,!0),u(m,d),u(d,x,!0),u(x,f),u(v,M),u(M,_,!0),u(_,C),u(C,m),u(g,E),u(E,w),u(E,A),p(C,-1);const b=h("N",1.18,0,0),y=h("H",.46,0,0),P=h("C",1.85,.88,0),I=h("O",1.24,1.68,0),U=h("C",2.86,.72,0),V=h("C",3.66,1.54,.08),X=h("C",3.12,-.24,0),O=h("N",2.48,-1.04,0),Z=h("C",1.48,-.92,0),B=h("O",.82,-1.66,0);u(b,y),u(b,P),u(P,I,!0),u(P,U),u(U,V),u(U,X,!0),u(X,O),u(O,Z),u(Z,b),u(Z,B,!0),p(O,1);const J=new le({color:"#5ae6d8",transparent:!0,opacity:.14,side:_e,blending:Ut,depthWrite:!1});J.userData.baseOpacity=.14;const $=new N(new ds(.75,6),J);$.position.set(-1.55,-.46,0);const ot=new N(new ds(.78,6),J);ot.position.set(2.15,-.08,0),t.add($,ot);const yt=[],Ot=new It(.085,14,14),z=new le({color:"#ffd996",transparent:!0,opacity:.94});return z.userData.baseOpacity=.94,[[w,I],[f,y]].forEach(([F,G])=>{t.add(new N(new Me(new Zr(F,G),16,.036,8,!1),On("#5ce8c8","#ffd996")));for(let W=1;W<=4;W++){const K=new N(Ot,z);K.position.lerpVectors(F,G,W/5),K.userData.phase=W*.9,yt.push(K),t.add(K)}}),{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.24,update(F,G,W,K){t.rotation.y=Math.sin(F*.35)*.26,t.rotation.x=Math.cos(F*.28)*.12,yt.forEach(ft=>{ft.scale.setScalar(.85+Math.sin(F*5+ft.userData.phase)*.25+K*.45)}),Ue(t,W,K,F)}}}function qg(i){const t=new At,e=new At;e.rotation.z=-.32,t.add(e);const n=2.6,s=10.8,r=1.5,a=Ol.degToRad(142),o=150,c=[],l=[];for(let A=0;A<=o;A++){const b=A/o,y=(b-.5)*s,P=b*Math.PI*2*n;c.push(new S(Math.cos(P)*r,y,Math.sin(P)*r)),l.push(new S(Math.cos(P+a)*r,y,Math.sin(P+a)*r))}const h=new $t({color:"#5cd8d2",roughness:.18,metalness:.42,clearcoat:1,emissive:"#0c3f47",emissiveIntensity:.5});e.add(new N(new Me(new fe(c),160,.12,14,!1),h)),e.add(new N(new Me(new fe(l),160,.12,14,!1),h));const u=new Kt(.24,.24,.065,6),p=new Kt(.18,.18,.065,5),f=new Kt(.045,.045,.55,8);f.rotateZ(Math.PI/2);const g=new It(.18,18,18),v=new It(.048,10,10),m=new $t({color:"#ff8552",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#692008",emissiveIntensity:.42}),d=new $t({color:"#ffd366",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#634608",emissiveIntensity:.42}),x=new $t({color:"#4ad6ff",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#0a4463",emissiveIntensity:.42}),M=new $t({color:"#58f0a8",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#0a5232",emissiveIntensity:.42}),_=new $t({color:"#ffbe66",roughness:.18,metalness:.45,clearcoat:1,emissive:"#59330a",emissiveIntensity:.35}),C=new le({color:"#fff3cf",transparent:!0,opacity:.85});C.userData.baseOpacity=.85;const E=Be(404),w=new S(1,0,0);for(let A=0;A<28;A++){const b=(A+.5)/28,y=(b-.5)*s,P=b*Math.PI*2*n,I=new S(Math.cos(P)*r,y,Math.sin(P)*r),U=new S(Math.cos(P+a)*r,y,Math.sin(P+a)*r),V=new N(g,_);V.position.copy(I);const X=new N(g,_);X.position.copy(U),e.add(V,X);const O=U.clone().sub(I),Z=O.length();O.normalize();const B=new At;B.position.copy(I).addScaledVector(O,Z*.5),B.quaternion.setFromUnitVectors(w,O);const J=E()<.5,$=E()<.5,ot=J?$?m:d:$?M:x,yt=J?$?d:m:$?x:M,Ot=(G,W)=>{const K=new At,ft=new N(u,G);ft.position.x=W*.34;const ut=new N(p,G);ut.position.x=W*.72;const mt=new N(f,G);return mt.position.x=W*1.02,K.add(ft,ut,mt),K},z=(G,W)=>{const K=new At,ft=new N(u,G);ft.position.x=W*.42;const ut=new N(f,G);return ut.position.x=W*.92,K.add(ft,ut),K};B.add($?Ot(ot,-1):z(ot,-1)),B.add($?z(yt,1):Ot(yt,1));const F=J?2:3;for(let G=0;G<F;G++){const W=new N(v,C);W.position.set(0,0,(G-(F-1)/2)*.16),B.add(W)}e.add(B)}return{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.2,update(A,b,y,P){e.rotation.y=A*.26,e.scale.setScalar(1+P*.08),Ue(t,y,P,A)}}}function Yg(i){const t=new At,e=new At;t.add(e);const s=["#e8a654","#d98842","#f0be73","#c77238"].map(u=>new $t({color:u,emissive:"#3d1d06",emissiveIntensity:.35,bumpMap:i.organicBumpTex,bumpScale:.04,roughness:.32,metalness:.18,clearcoat:.72})),r=new $t({color:"#58e8dc",emissive:"#0e4c52",emissiveIntensity:.55,roughness:.2,metalness:.35,clearcoat:.9}),a=new $t({color:"#8ab8ff",emissive:"#14306b",emissiveIntensity:.55,roughness:.2,metalness:.35,clearcoat:.9}),o=8,c=new jn(.24,.34,8,14),l=[],h=[];for(let u=0;u<o;u++){const p=(u/(o-1)-.5)*2,f=u*1.15,g=1.65,v=new S(Math.cos(f)*g,p*3.8,Math.sin(f)*g),m=new At;m.position.copy(v),m.rotation.set(.35,f,.5);for(let M=0;M<8;M++){const _=M/8*Math.PI*2,C=M<4?.16:-.16,E=new N(c,s[M%4]);E.position.set(Math.cos(_)*.44,C,Math.sin(_)*.44),E.rotation.set(.4*Math.sin(_),_,.4*Math.cos(_)),m.add(E)}e.add(m);const d=m.quaternion,x=26;for(let M=0;M<=x;M++){const _=M/x,C=_*Math.PI*3.3,E=new S(Math.cos(C)*.88,(_-.5)*.56,Math.sin(C)*.88),w=_*Math.PI*10,A=new S(Math.cos(w)*.08,Math.sin(w)*.08,0);l.push(E.clone().add(A).applyQuaternion(d).add(v)),h.push(E.clone().sub(A).applyQuaternion(d).add(v))}}return e.add(new N(new Me(new fe(l),340,.055,8,!1),r)),e.add(new N(new Me(new fe(h),340,.055,8,!1),a)),{group:t,anchorToNext:new S(-.38,.15,0),scaleRatioToNext:.22,update(u,p,f,g){e.rotation.y=u*.18,e.rotation.z=Math.sin(u*.24)*.12,e.scale.setScalar(1+g*.07),Ue(t,f,g,u)}}}function Zg(i){const t=new At,e=Be(606),n=new It(3.7,68,68),s=n.attributes.position;for(let F=0;F<s.count;F++){const G=s.getX(F),W=s.getY(F),K=s.getZ(F),ft=Ie(G*.9+1.2,W*.9-.8,K*.9+2.4,3),ut=Math.pow(Math.max(0,Math.sin(G*3.4)*Math.cos(W*3.4)*Math.sin(K*3.4)),3)*.16,mt=.96+ft*.09+ut;s.setXYZ(F,G*mt*1.05,W*mt*.95,K*mt*1.02)}n.computeVertexNormals();const r=new N(n,sn("#0c3b66","#69dcff",2.3,.085));t.add(r);const a=new At;a.position.set(-.38,.15,0),t.add(a),a.add(new N(new It(1.32,48,48),sn("#2d1c72","#b094ff",2,.24)));const o=On("#8c70ff","#62e6ff");for(let F=0;F<6;F++){const G=[];let W=new S((e()-.5)*1.2,(e()-.5)*1.2,(e()-.5)*1.2);for(let K=0;K<12;K++)G.push(W.clone()),W.add(new S((e()-.5)*.7,(e()-.5)*.7,(e()-.5)*.7)),W.length()>1.05&&W.setLength(1.05);a.add(new N(new Me(new fe(G),42,.028,6,!1),o))}const c=new N(new It(.42,28,28),ms("#662e8f","#ffd8b0","#fff0d6",2.2));c.position.set(.18,.12,.12),a.add(c);const l=new We(.075,.022,8,12),h=new $t({color:"#d5c2ff",emissive:"#4d3299",emissiveIntensity:.45,roughness:.25,clearcoat:.8}),u=new oi(l,h,42),p=new Ce,f=Math.PI*(3-Math.sqrt(5));for(let F=0;F<42;F++){const G=1-F/41*2,W=Math.sqrt(Math.max(0,1-G*G)),K=f*F,ft=new S(Math.cos(K)*W,G,Math.sin(K)*W).normalize();p.position.copy(ft).multiplyScalar(1.33),p.lookAt(ft.clone().multiplyScalar(3)),p.updateMatrix(),u.setMatrixAt(F,p.matrix)}a.add(u);const g=new $t({color:"#3884c2",emissive:"#0c2a4d",emissiveIntensity:.42,bumpMap:i.organicBumpTex,bumpScale:.03,roughness:.28,clearcoat:.7,transparent:!0,opacity:.76});g.userData.baseOpacity=.76;const v=[];for(let F=0;F<6;F++){const G=1.56+F*.18,W=[],K=F*.45-.8,ft=Math.PI*(1.05+F%2*.2);for(let mt=0;mt<=24;mt++){const wt=mt/24,Dt=K+wt*ft,L=Math.sin(wt*Math.PI*5+F)*.14,kt=new S(Math.cos(Dt)*(G+L),(F-2.5)*.22+Math.cos(wt*Math.PI*3)*.12,Math.sin(Dt)*(G+L));if(W.push(kt),mt>1&&mt<23&&v.length<320)for(let j=0;j<2;j++)v.push(kt.clone().add(new S((e()-.5)*.16,(e()-.5)*.16,(e()-.5)*.16)))}const ut=new N(new Me(new fe(W),40,.085,10,!1),g);ut.position.copy(a.position),t.add(ut)}const m=new It(.036,8,8),d=new $t({color:"#ffd98c",emissive:"#6e440a",emissiveIntensity:.45,roughness:.25}),x=new oi(m,d,v.length);v.forEach((F,G)=>{p.position.copy(F).add(a.position),p.rotation.set(0,0,0),p.scale.setScalar(.85+e()*.4),p.updateMatrix(),x.setMatrixAt(G,p.matrix)}),t.add(x);const M=new $t({color:"#eb6e34",emissive:"#591c06",emissiveIntensity:.35,bumpMap:i.organicBumpTex,bumpScale:.025,roughness:.2,clearcoat:.9,transparent:!0,opacity:.62});M.userData.baseOpacity=.62;const _=new $t({color:"#ffdf9e",emissive:"#a85a14",emissiveIntensity:.65,roughness:.25}),C=[];for(let F=0;F<=16;F++){const G=F/16,W=(G-.5)*.68,K=(F%2===0?1:-1)*.14;C.push(new S(K,W,Math.sin(G*Math.PI*3)*.06))}const E=new Me(new fe(C),48,.028,6,!1),w=new jn(.24,.6,12,20),A=[];for(let F=0;F<14;F++){const G=F/14*Math.PI*2+e()*.35,W=.48+e()*2.15,K=2.05+e()*1.15,ft=new At;ft.add(new N(w,M)),ft.add(new N(E,_)),ft.position.set(K*Math.sin(W)*Math.cos(G),K*Math.cos(W)*.82,K*Math.sin(W)*Math.sin(G)),ft.rotation.set(e()*3,e()*3,e()*3),ft.userData.basePos=ft.position.clone(),ft.userData.phase=e()*6.28,A.push(ft),t.add(ft)}const b=new At;b.position.set(1.65,-.82,.72),b.rotation.set(.48,-.58,.38);const y=new $t({color:"#3ad4a8",emissive:"#0c4738",emissiveIntensity:.45,bumpMap:i.organicBumpTex,bumpScale:.02,roughness:.24,clearcoat:.85,transparent:!0,opacity:.86});y.userData.baseOpacity=.86;const P=new It(.095,12,12);for(let F=0;F<6;F++){const G=.48+F*.13,W=Math.PI*.72,K=new N(new We(G,.052,12,32,W),y);K.position.z=(F-2.5)*.085;const ft=new N(P,y);ft.position.set(G,0,K.position.z);const ut=new N(P,y);ut.position.set(Math.cos(W)*G,Math.sin(W)*G,K.position.z),b.add(K,ft,ut)}for(let F=0;F<18;F++){const G=new N(new It(.05+e()*.05,10,10),y);G.position.set((e()-.5)*1.4,.5+e()*.9,(e()-.5)*.9),b.add(G)}t.add(b);const I=new At;I.position.set(1.18,.92,.55);const U=new $t({color:"#ffd978",emissive:"#6e4e0a",emissiveIntensity:.55,roughness:.25,clearcoat:.8}),V=new Kt(.018,.018,.36,6),X=()=>{const F=new At;for(let G=0;G<9;G++){const W=G/9*Math.PI*2,K=new N(V,U);K.position.set(Math.cos(W)*.11,0,Math.sin(W)*.11),F.add(K)}return F},O=X(),Z=X();Z.rotation.z=Math.PI/2,Z.position.set(.24,-.06,.08),I.add(O,Z),t.add(I);const B=[],J=new le({color:"#63d6ff",transparent:!0,opacity:.24,blending:Ut,depthWrite:!1});J.userData.baseOpacity=.24;for(let F=0;F<24;F++){const G=new S(e()-.5,e()-.5,e()-.5).normalize(),W=I.position.clone().lerp(G.clone().multiplyScalar(3.45),.5).add(new S((e()-.5)*.9,(e()-.5)*.9,(e()-.5)*.9)),K=new fe([I.position.clone(),W,G.clone().multiplyScalar(3.48)]);B.push(K),t.add(new N(new Me(K,18,.012,5,!1),J))}const $=new It(.068,12,12),ot=new $t({color:"#ffea9e",emissive:"#c47e18",emissiveIntensity:.8,roughness:.2}),yt=[];for(let F=0;F<16;F++){const G=new N($,ot);G.userData={curve:B[F%B.length],phase:e(),speed:.14+e()*.12},yt.push(G),t.add(G)}const Ot=sn("#195c38","#78f5ad",2,.28),z=new le({color:"#b5ffd4",transparent:!0,opacity:.8});z.userData.baseOpacity=.8;for(let F=0;F<8;F++){const G=new At,W=.2+e()*.12;G.add(new N(new It(W,16,16),Ot));for(let mt=0;mt<4;mt++){const wt=new N(new It(W*.22,8,8),z);wt.position.set((e()-.5)*W*.8,(e()-.5)*W*.8,(e()-.5)*W*.8),G.add(wt)}const K=1.9+e()*1.2,ft=e()*Math.PI*2,ut=Math.acos(2*e()-1);G.position.set(K*Math.sin(ut)*Math.cos(ft),K*Math.cos(ut)*.85,K*Math.sin(ut)*Math.sin(ft)),t.add(G)}return{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.68/3.7,update(F,G,W,K){t.rotation.y=F*.1,A.forEach(ft=>{const ut=ft.userData.phase;ft.position.y=ft.userData.basePos.y+Math.sin(F*.9+ut)*.11,ft.rotation.z+=.003}),yt.forEach(ft=>{const ut=(ft.userData.phase+F*ft.userData.speed)%1;ft.position.copy(ft.userData.curve.getPoint(ut))}),Ue(t,W,K,F)}}}function jg(i){const t=new At,e=Be(801),n=new fe([new S(-12,-1.1,-2.2),new S(-4,.25,.3),new S(4,-.2,-.25),new S(12,.9,2)]),s=new Me(n,64,3.65,36,!1),r=s.attributes.position;for(let w=0;w<r.count;w++){const A=r.getX(w),b=r.getY(w),y=r.getZ(w),P=Ie(A*.6,b*.6,y*.6,3)*.22;r.setXYZ(w,A,b*(1+P*.25),y*(1+P*.25))}s.computeVertexNormals();const a=new N(s,sn("#470b14","#e34f68",2.2,.17));t.add(a);const o=new At,c=new It(.68,48,48),l=c.attributes.position;for(let w=0;w<l.count;w++){const A=l.getX(w),b=l.getY(w),y=l.getZ(w),P=1+Math.pow(Math.abs(Math.sin(A*14)*Math.cos(b*14)*Math.sin(y*14)),1.5)*.14;l.setXYZ(w,A*P,b*P,y*P)}c.computeVertexNormals(),o.add(new N(c,sn("#124a78","#75e0ff",2.1,.2)));const h=ms("#362880","#b89eff","#eee0ff",3.1);[[-.18,.14,.05],[.2,.06,-.1],[-.04,-.2,.12]].forEach(([w,A,b])=>{const y=new N(new It(.17,18,18),h);y.position.set(w,A,b),o.add(y)}),t.add(o);const u=[];for(let w=0;w<=32;w++){const A=w/32,b=A*Math.PI,y=Math.sin(b),I=(A<=.5?1:-1)*.5*Math.sqrt(Math.max(0,1-y*y))*(.21+2*y*y-1.12*y*y*y*y);u.push(new rt(y*.72,I*.72))}const p=new Rn(u,44),f=new $t({color:"#c41626",emissive:"#4a050b",emissiveIntensity:.45,bumpMap:i.organicBumpTex,bumpScale:.015,roughness:.18,metalness:.04,clearcoat:1,clearcoatRoughness:.12}),g=[];for(let w=0;w<42;w++){const A=new N(p,f),b=e(),y=.88+Math.sqrt(e())*1.6,P=e()*Math.PI*2,I=1-Math.pow(y/2.8,2)*.55;A.userData={u:b,speed:(.04+e()*.025)*I,offY:Math.cos(P)*y,offZ:Math.sin(P)*y,rotSpeed:new S((e()-.5)*.75,(e()-.5)*.75,(e()-.5)*.75)},A.rotation.set(e()*3,e()*3,e()*3),A.scale.setScalar(.8+e()*.34),g.push(A),t.add(A)}const v=new $t({color:"#ffd99e",emissive:"#6e4c18",emissiveIntensity:.4,roughness:.3,clearcoat:.7}),m=new Jr(.14,1),d=new Xn(.032,.22,5),x=[];for(let w=0;w<18;w++){const A=new At;A.add(new N(m,v));for(let P=0;P<6;P++){const I=new N(d,v),U=new S(e()-.5,e()-.5,e()-.5).normalize();I.position.copy(U).multiplyScalar(.16),I.quaternion.setFromUnitVectors(new S(0,1,0),U),A.add(I)}const b=.9+e()*1.5,y=e()*Math.PI*2;A.userData={u:e(),speed:.055+e()*.03,offY:Math.cos(y)*b,offZ:Math.sin(y)*b},x.push(A),t.add(A)}const M=520,_=new Float32Array(M*3);for(let w=0;w<M;w++){const A=n.getPoint(e());_[w*3]=A.x+(e()-.5)*4.5,_[w*3+1]=A.y+(e()-.5)*4.5,_[w*3+2]=A.z+(e()-.5)*4.5}const C=new ne;C.setAttribute("position",new Wt(_,3));const E=new fn({size:.11,map:i.glowTex,color:"#ffc6b8",transparent:!0,opacity:.4,blending:Ut,depthWrite:!1});return E.userData.baseOpacity=.4,t.add(new $e(C,E)),{group:t,anchorToNext:new S(.05,.35,.12),scaleRatioToNext:.15,update(w,A,b,y){o.rotation.y=w*.24,o.position.y=Math.sin(w*1.2)*.07,g.forEach(P=>{const I=P.userData,U=(I.u+w*I.speed)%1,V=n.getPoint(U);P.position.set(V.x,V.y+I.offY,V.z+I.offZ),P.rotation.x+=I.rotSpeed.x*.015,P.rotation.y+=I.rotSpeed.y*.015,P.rotation.z+=I.rotSpeed.z*.015}),x.forEach(P=>{const I=P.userData,U=(I.u+w*I.speed)%1,V=n.getPoint(U);P.position.set(V.x,V.y+I.offY,V.z+I.offZ),P.rotation.y+=.02}),a.scale.setScalar(1+Math.sin(w*2.4)*.025),Ue(t,b,y,w)}}}function $g(i){const t=new At,e=new At;e.position.y=-.3,e.rotation.set(.08,.14,.06),t.add(e);const n=sn("#161428","#7ac4ff",2.25,.085),s=new $t({color:"#c8d6eb",emissive:"#1e2c44",emissiveIntensity:.25,roughness:.45,transparent:!0,opacity:.16,depthWrite:!1});s.userData.baseOpacity=.16;const r=sn("#2d4066","#b8e0ff",1.8,.22),a=[new rt(.96,-4.1),new rt(.92,-3.4),new rt(.84,-2.6),new rt(.75,-1.95),new rt(.72,-1.55),new rt(.88,-1.18)],o=new N(new Rn(a,32),n);o.scale.set(1.08,1,.64),e.add(o);const c=new jo;c.moveTo(-.78,-1.25),c.bezierCurveTo(-1.32,-.82,-1.42,-.1,-1.18,.72),c.bezierCurveTo(-.72,1.12,.68,1.14,1.15,.68),c.bezierCurveTo(1.36,.12,1.24,-.78,.76,-1.25),c.quadraticCurveTo(0,-1.36,-.78,-1.25);const l=new $r(c,{depth:.44,bevelEnabled:!0,bevelThickness:.22,bevelSize:.18,bevelSegments:10,curveSegments:24});l.translate(0,0,-.22),e.add(new N(l,n));const h=new N(new It(.68,24,20),n);h.position.set(-.76,-.52,.18),h.scale.set(.85,1.12,.56);const u=new N(new It(.56,20,18),n);u.position.set(.76,-.58,.14),u.scale.set(.68,1.25,.48),e.add(h,u);const p=On("#ff3348","#ff9e78"),f=On("#2572e8","#75c8ff");function g(C,E,w=!0){e.add(new N(new Me(new fe(C),28,E,8,!1),w?p:f))}function v({basePos:C,rotZ:E,rotY:w=0,segments:A,curls:b}){const y=new At;y.position.copy(C),y.rotation.set(0,w,E),e.add(y);const P=new N(new jn(.09,1.25,6,10),s);P.position.set(0,-.72,-.02),y.add(P);let I=y;const U=[];return y.updateMatrixWorld(!0),U.push(C.clone()),A.forEach((V,X)=>{const O=new At;X>0&&(O.position.y=A[X-1].len),O.rotation.x=b[X],I.add(O);const Z=new N(new Kt(V.rTop,V.rBot,V.len,18),n);Z.position.y=V.len*.5,O.add(Z),O.add(new N(new It(V.rBot*1.01,16,14),n));const B=new N(new jn(V.rTop*.42,V.len*.62,6,8),s);if(B.position.y=V.len*.5,O.add(B),X===A.length-1){const $=new N(new It(V.rTop*.98,16,14),n);$.position.y=V.len,$.scale.set(1,1.15,.86),O.add($);const ot=new N(new Kt(V.rTop*.72,V.rTop*.78,V.len*.52,12,1,!0,-.7,1.4),r);ot.position.set(0,V.len*.76,-V.rTop*.28),ot.rotation.y=Math.PI,O.add(ot)}O.updateMatrixWorld(!0);const J=new S(0,V.len,0);O.localToWorld(J),e.worldToLocal(J),U.push(J),I=O}),U}const m=[{basePos:new S(-1.18,-.35,.16),rotZ:.74,rotY:.42,segments:[{len:.88,rBot:.28,rTop:.24},{len:.72,rBot:.23,rTop:.19}],curls:[.16,.22]},{basePos:new S(-.84,.96,.02),rotZ:.12,segments:[{len:.95,rBot:.235,rTop:.21},{len:.66,rBot:.205,rTop:.18},{len:.52,rBot:.175,rTop:.145}],curls:[.15,.24,.18]},{basePos:new S(-.26,1.08,.02),rotZ:.02,segments:[{len:1.06,rBot:.245,rTop:.22},{len:.74,rBot:.215,rTop:.185},{len:.56,rBot:.18,rTop:.15}],curls:[.14,.22,.18]},{basePos:new S(.32,1,.01),rotZ:-.06,segments:[{len:.96,rBot:.23,rTop:.205},{len:.68,rBot:.2,rTop:.175},{len:.52,rBot:.17,rTop:.14}],curls:[.18,.26,.2]},{basePos:new S(.84,.78,-.02),rotZ:-.18,segments:[{len:.74,rBot:.2,rTop:.18},{len:.52,rBot:.175,rTop:.155},{len:.44,rBot:.15,rTop:.125}],curls:[.22,.28,.22]}];g([new S(-.46,-4,.12),new S(-.48,-2.4,.12),new S(-.56,-1.15,.14),new S(-.32,-.15,.16),new S(.18,.08,.16),new S(.64,-.28,.14),new S(.56,-1.35,.12),new S(.46,-2.5,.1),new S(.44,-4,.08)],.082,!0),g([new S(-.5,-1.35,-.06),new S(-.15,-.58,-.05),new S(.32,-.54,-.05),new S(.58,-1.18,-.06)],.056,!0),g([new S(-.24,-4,-.18),new S(-.34,-2.1,-.18),new S(-.45,-.65,-.22),new S(.05,.12,-.22),new S(.54,-.55,-.2),new S(.32,-2.1,-.18),new S(.26,-4,-.16)],.068,!1),m.forEach(C=>{const E=v(C),w=new S(C.basePos.x*.42,-.15,.14);[-.075,.075].forEach(P=>{const I=[w.clone()];E.forEach((U,V)=>{const X=1-V/E.length*.6;I.push(U.clone().add(new S(P*X,0,.03)))}),g(I,.036,!0)});const A=[new S(C.basePos.x*.45,-.2,-.18)];E.forEach(P=>A.push(P.clone().add(new S(0,0,-.08)))),g(A,.028,!1);const b=E[E.length-1],y=new me(new de({map:i.glowTex,color:"#ff6e70",transparent:!0,blending:Ut,depthWrite:!1,opacity:.48}));y.material.userData.baseOpacity=.48,y.position.copy(b),y.scale.set(.45,.45,1),e.add(y)});const d=Be(919),x=new Float32Array(720);for(let C=0;C<240;C++)x[C*3]=(d()-.5)*6.5,x[C*3+1]=(d()-.5)*7.5,x[C*3+2]=(d()-.5)*4;const M=new ne;M.setAttribute("position",new Wt(x,3));const _=new fn({size:.1,map:i.glowTex,color:"#ff968a",transparent:!0,opacity:.3,blending:Ut,depthWrite:!1});return _.userData.baseOpacity=.3,t.add(new $e(M,_)),{group:t,anchorToNext:new S(-.62,1.38,.46),scaleRatioToNext:.068,update(C,E,w,A){e.rotation.y=.14+Math.sin(C*.35)*.14;const b=1+Math.pow(Math.max(0,Math.sin(C*3.8)),4)*.02+A*.06;e.scale.setScalar(b),Ue(t,w,A,C)}}}function Jg(i){const t=new At,e=Be(808),n=new Ye(22,22,88,88);n.rotateX(-Math.PI/2);const s=n.attributes.position,r=new Float32Array(s.count*3),a=new pt("#111826"),o=new pt("#3d2f2b"),c=new pt;for(let Lt=0;Lt<s.count;Lt++){const qt=s.getX(Lt),ae=s.getZ(Lt),re=Math.sqrt(qt*qt+ae*ae),Ne=Math.exp(-re*re*.1)*1.9-1.9,ke=Math.sin(Ne*8.5)*.05,mn=(Ie(qt*.58+3.1,0,ae*.58-1.4,4)-.5)*.88*Math.min(1,re*.36);s.setY(Lt,Ne+ke+mn);const an=Math.exp(-re*re*.24);c.copy(a).lerp(o,an*.78),r[Lt*3]=c.r,r[Lt*3+1]=c.g,r[Lt*3+2]=c.b}n.setAttribute("color",new Wt(r,3)),n.computeVertexNormals(),t.add(new N(n,new Ae({vertexColors:!0,bumpMap:i.organicBumpTex,bumpScale:.08,roughness:.9,metalness:.06})));const l=new N(new ss(.32,2),new Ae({color:"#222836",bumpMap:i.organicBumpTex,bumpScale:.05,roughness:.88}));l.position.set(-.22,-.02,.24),l.scale.set(1.25,.42,1.05),t.add(l);const h=new At;h.position.set(-.34,-.04,.06),h.rotation.y=.28,t.add(h);const u=new $t({color:"#2c3d59",emissive:"#1e1614",emissiveIntensity:.22,bumpMap:i.organicBumpTex,bumpScale:.018,roughness:.62,metalness:.08,clearcoat:.15}),p=new Ae({color:"#9c4534",emissive:"#2e100a",emissiveIntensity:.25,bumpMap:i.organicBumpTex,bumpScale:.025,roughness:.86}),f=new Ae({color:"#1b2333",roughness:.78}),g=new $t({color:"#3d281c",roughness:.44,metalness:.14,clearcoat:.35}),v=new $t({color:"#d4a68c",emissive:"#382218",emissiveIntensity:.26,roughness:.46,clearcoat:.12}),m=new Ae({color:"#1d161b",roughness:.68}),d=new $t({color:"#e6b263",roughness:.18,metalness:.94,clearcoat:.85}),x=[new rt(.195,.72),new rt(.188,.86),new rt(.172,1.04),new rt(.218,1.28),new rt(.242,1.44),new rt(.12,1.52),new rt(.098,1.59)],M=new Rn(x,36),_=M.attributes.position;for(let Lt=0;Lt<_.count;Lt++){const qt=_.getX(Lt),ae=_.getY(Lt),re=_.getZ(Lt),Ne=Math.atan2(re,qt),ke=1+Math.sin(Ne*6)*.022*Math.max(0,(1.15-ae)/.45);_.setXYZ(Lt,qt*1.06*ke,ae,re*.66*ke)}M.computeVertexNormals(),h.add(new N(M,u));const C=new N(new Mn(.016,.76,.012),d);C.position.set(0,1.12,.145),h.add(C),[-.12,.12].forEach(Lt=>{const qt=new fe([new S(Lt,1.45,-.14),new S(Lt*1.05,1.47,.04),new S(Lt*1.02,1.22,.14),new S(Lt*.96,1.02,.12)]);h.add(new N(new Me(qt,16,.018,6,!1),g))});const E=new N(new We(.176,.02,8,28),g);E.rotation.x=Math.PI/2,E.scale.set(1.06,.66,1),E.position.y=1.02;const w=new N(new Mn(.052,.042,.02),d);w.position.set(0,1.02,.128),h.add(E,w);const A=new N(new We(.102,.042,12,24),p);A.rotation.x=Math.PI/2+.14,A.position.set(0,1.52,.01),h.add(A);const b=new fe([new S(-.08,1.5,-.06),new S(-.18,1.34,-.18),new S(-.28,1.15,-.34),new S(-.36,1.04,-.48)]),y=new N(new Me(b,20,.036,8,!1),p);y.scale.set(1.4,.65,1),h.add(y);const P=new jo;P.moveTo(-.13,-.2),P.quadraticCurveTo(-.16,0,-.12,.18),P.quadraticCurveTo(0,.24,.12,.18),P.quadraticCurveTo(.16,0,.13,-.2),P.quadraticCurveTo(0,-.24,-.13,-.2);const I=new $r(P,{depth:.12,bevelEnabled:!0,bevelThickness:.04,bevelSize:.035,bevelSegments:6});I.translate(0,0,-.06);const U=new N(I,g);U.position.set(0,1.24,-.21);const V=new N(new jn(.048,.24,8,14),p);V.rotation.z=Math.PI/2,V.position.set(0,1.49,-.21),h.add(U,V);const X=new N(new Kt(.048,.058,.12,16),v);X.position.set(0,1.58,.01),h.add(X);const O=new At;O.position.set(0,1.72,.02),O.rotation.set(-.14,-.06,0);const Z=new N(new It(.116,32,28),v);Z.scale.set(.86,1.09,.96);const B=new N(new It(.074,24,18),v);B.position.set(0,-.068,.036),B.scale.set(.78,.88,.92);const J=new Ae({color:"#1b1418",roughness:.72}),$=new $t({color:"#f8fafc",emissive:"#38404d",emissiveIntensity:.22,roughness:.12,clearcoat:1}),ot=new $t({color:"#3b6b94",emissive:"#102438",emissiveIntensity:.25,roughness:.1,clearcoat:1}),yt=new le({color:"#090b10"}),Ot=new le({color:"#ffffff"}),z=new Ae({color:"#a85f52",emissive:"#361612",emissiveIntensity:.2,roughness:.42}),F=new $t({color:"#c49276",emissive:"#301c13",emissiveIntensity:.24,roughness:.48});[-1,1].forEach(Lt=>{const qt=Lt*.037,ae=.012,re=.095,Ne=new N(new It(.017,16,14),$);Ne.position.set(qt,ae,re),Ne.scale.set(1.05,.86,.72),O.add(Ne);const ke=new N(new It(.011,14,12),ot);ke.position.set(qt,ae,re+.0085),ke.scale.set(1,1,.5),O.add(ke);const mn=new N(new It(.0062,12,10),yt);mn.position.set(qt,ae,re+.012),mn.scale.set(1,1,.45),O.add(mn);const an=new N(new It(.0028,8,8),Ot);an.position.set(qt+.004,ae+.004,re+.0145),O.add(an);const Kn=new fe([new S(qt-.018,ae+.004,re+.006),new S(qt,ae+.014,re+.012),new S(qt+.018,ae+.004,re+.006)]);O.add(new N(new Me(Kn,10,.0032,6,!1),J));const ta=new fe([new S(qt-Lt*.02,ae+.028,re+.008),new S(qt+Lt*.002,ae+.036,re+.011),new S(qt+Lt*.024,ae+.025,re+.002)]);O.add(new N(new Me(ta,10,.0048,6,!1),J));const Li=new N(new We(.018,.0065,8,14),F);Li.position.set(Lt*.098,-.005,-.005),Li.rotation.y=Lt*1.25,Li.scale.set(.75,1.35,.8),O.add(Li)});const G=new N(new Kt(.0085,.0145,.044,12),F);G.position.set(0,-.006,.112),G.rotation.x=-.34;const W=new N(new It(.0145,14,12),v);W.position.set(0,-.025,.123),W.scale.set(1.05,.85,.95),[-1,1].forEach(Lt=>{const qt=new N(new It(.0085,10,10),F);qt.position.set(Lt*.011,-.029,.114),O.add(qt)}),O.add(G,W);const K=new fe([new S(-.026,-.056,.094),new S(-.01,-.052,.106),new S(0,-.054,.107),new S(.01,-.052,.106),new S(.026,-.056,.094)]),ft=new fe([new S(-.024,-.058,.094),new S(0,-.065,.106),new S(.024,-.058,.094)]);O.add(new N(new Me(K,14,.0052,6,!1),z)),O.add(new N(new Me(ft,14,.0062,6,!1),z));const ut=new N(new It(.121,24,18,0,Math.PI*2,0,Math.PI*.56),m);ut.position.set(0,.022,-.018),ut.rotation.x=-.32;for(let Lt=-2;Lt<=2;Lt++){const qt=new fe([new S(Lt*.032,.1,.04),new S(Lt*.046,.085,-.065),new S(Lt*.04,.008,-.128)]);O.add(new N(new Me(qt,12,.024,6,!1),m))}O.add(Z,B,ut),h.add(O);const mt=new Rn([new rt(.064,-.42),new rt(.076,-.22),new rt(.092,-.04),new rt(.084,0)],18),wt=new Rn([new rt(.046,-.4),new rt(.056,-.24),new rt(.068,-.12),new rt(.062,0)],18);function Dt(Lt,qt,ae){const re=new At;re.position.set(Lt*.105,.84,0),re.rotation.x=qt,re.add(new N(mt,f));const Ne=new At;Ne.position.y=-.42,Ne.rotation.x=ae,Ne.add(new N(new It(.064,14,12),f)),Ne.add(new N(wt,f));const ke=new At;ke.position.set(0,-.41,.02),ke.rotation.x=-(qt+ae);const mn=new N(new Kt(.054,.06,.11,16),g),an=new N(new It(.054,14,12),g);an.position.set(0,-.04,-.01);const Kn=new N(new jn(.048,.11,8,14),g);Kn.rotation.x=Math.PI/2,Kn.scale.set(1.05,1,.78),Kn.position.set(0,-.052,.065),ke.add(mn,an,Kn),Ne.add(ke),re.add(Ne),h.add(re)}Dt(-1,.06,.04),Dt(1,-.28,.42);const L=new Rn([new rt(.054,-.32),new rt(.064,-.16),new rt(.072,0)],16),kt=new Rn([new rt(.042,-.27),new rt(.054,-.1),new rt(.056,0)],16);function j(){const Lt=new At,qt=new N(new It(.045,14,12),v);return qt.scale.set(.95,1.12,.42),Lt.add(qt),[[-.042,.01,.65,.048],[-.028,.052,.14,.062],[-.008,.058,.03,.068],[.014,.054,-.06,.062],[.032,.044,-.18,.05]].forEach(([re,Ne,ke,mn])=>{const an=new N(new jn(.009,mn,4,8),v);an.position.set(re,Ne+mn*.35,.004),an.rotation.set(.18,0,ke),Lt.add(an)}),Lt}const ct=new At;ct.position.set(-.245,1.43,0),ct.rotation.set(-.52,.25,.44),ct.add(new N(new It(.075,16,14),u)),ct.add(new N(L,u));const et=new At;et.position.y=-.32,et.rotation.set(-.98,0,-.18),et.add(new N(new It(.056,14,12),u)),et.add(new N(kt,u));const vt=new At;vt.position.set(0,-.31,.01),vt.rotation.set(1.48,-.18,-.22),vt.add(j());const lt=new me(new de({map:i.glowTex,color:"#ffbe8a",transparent:!0,blending:Ut,depthWrite:!1,opacity:.24}));lt.material.userData.baseOpacity=.24,lt.scale.set(.32,.32,1),vt.add(lt),et.add(vt),ct.add(et),h.add(ct);const D=new At;D.position.set(.235,1.43,0),D.rotation.set(-.56,0,-.2),D.add(new N(new It(.074,16,14),u)),D.add(new N(L,u));const T=new At;T.position.y=-.32,T.rotation.x=-.68,T.add(new N(new It(.056,14,12),u)),T.add(new N(kt,u));const H=j();H.position.y=-.3,H.rotation.x=Math.PI*.6,T.add(H),D.add(T),h.add(D);const Q=new At;Q.position.set(.44,-.02,.24),t.add(Q);const at=new $t({color:"#262f3d",roughness:.32,metalness:.85,clearcoat:.5}),st=new $t({color:"#eff4fc",roughness:.16,metalness:.28,clearcoat:1}),_t=new $t({color:"#45b8ff",emissive:"#0c3a66",emissiveIntensity:.45,roughness:.04,metalness:.2,clearcoat:1});for(let Lt=0;Lt<3;Lt++){const qt=Lt/3*Math.PI*2+.4,ae=new N(new Kt(.02,.013,1.38,10),at);ae.position.set(Math.cos(qt)*.24,.62,Math.sin(qt)*.24),ae.rotation.set(Math.sin(qt)*.34,0,-Math.cos(qt)*.34),Q.add(ae)}const ht=new N(new Kt(.18,.16,.02,16),at);ht.position.y=.56,Q.add(ht);const xt=new N(new Kt(.065,.08,.16,16),at);xt.position.y=1.24,Q.add(xt);const Vt=new N(new Kt(.012,.012,.42,8),at);Vt.position.set(.12,1.12,-.08),Vt.rotation.z=-.65;const gt=new N(new Kt(.055,.055,.05,16),d);gt.position.set(.2,1.04,-.08),gt.rotation.z=-.65,Q.add(Vt,gt);const St=new At;St.position.y=1.32,St.rotation.set(-.62,-.35,0);const Bt=new N(new Kt(.072,.058,1.12,24),st);Bt.rotation.x=Math.PI/2;const zt=new N(new Kt(.086,.076,.28,24),st);zt.rotation.x=Math.PI/2,zt.position.z=-.64;const Ct=new N(new ds(.076,24),_t);Ct.position.z=-.76,Ct.rotation.y=Math.PI;const Jt=new N(new We(.075,.012,8,24),d);Jt.position.z=-.48;const Xt=new N(new We(.068,.012,8,24),d);Xt.position.z=.25;const Qt=new N(new Kt(.022,.018,.36,12),at);Qt.rotation.x=Math.PI/2,Qt.position.set(.085,.075,.1);const k=new N(new Kt(.034,.042,.18,14),d);k.rotation.x=Math.PI/2,k.position.z=.62;const bt=new N(new Kt(.02,.024,.14,14),at);bt.position.set(0,.07,.68),bt.rotation.x=.35,St.add(Bt,zt,Ct,Jt,Xt,Qt,k,bt),Q.add(St);const it=new At;it.position.set(-1.05,.02,.48),it.add(new N(new Kt(.085,.095,.06,16),d));const dt=new N(new Kt(.065,.068,.16,16),new le({color:"#ffe2a6"}));dt.position.y=.11;const Et=new N(new Xn(.095,.07,16),d);Et.position.y=.22,it.add(dt,Et),t.add(it);const Tt=new rs("#ffaa58",5.8,9.5,1.4);Tt.position.set(-1.02,.42,.65),t.add(Tt);const Zt=new rs("#6eb8ff",4.2,10,1.4);Zt.position.set(1.6,2.4,-1.5),t.add(Zt);const be=new rs("#ffe0c2",2.4,5.5,1.5);be.position.set(-.25,1.85,1.35),t.add(be);const Re=new me(new de({map:i.glowTex,color:"#ffae5c",transparent:!0,blending:Ut,depthWrite:!1,opacity:.78}));Re.material.userData.baseOpacity=.78,Re.position.set(-1.05,.16,.48),Re.scale.set(1.85,1.85,1),t.add(Re);const oe=new N(new Un(1.26,1.29,64),new le({color:"#ffd29c",transparent:!0,opacity:.22,side:_e,depthWrite:!1}));oe.material.userData.baseOpacity=.22,oe.rotation.x=-Math.PI/2,oe.position.y=.02,t.add(oe);const rn=Ei(73,256);for(let Lt=0;Lt<14;Lt++){const qt=(Lt/13-.5)*2,ae=new de({map:rn,color:Lt%2===0?"#7aaeff":"#d6a4ff",transparent:!0,opacity:.13*(1-Math.abs(qt)*.45),blending:Ut,depthWrite:!1,rotation:.45});ae.userData.baseOpacity=ae.opacity;const re=new me(ae);re.position.set(qt*10.5,4.9+(1-qt*qt)*2.5,-10.5),re.scale.set(4.6,2.2,1),t.add(re)}const pn=120,hi=new Float32Array(pn*3);for(let Lt=0;Lt<pn;Lt++)hi[Lt*3]=(e()-.5)*10,hi[Lt*3+1]=e()*4.4,hi[Lt*3+2]=(e()-.5)*10;const xs=new ne;xs.setAttribute("position",new Wt(hi,3));const Cn=new fn({size:.1,map:i.glowTex,color:"#ffd89e",transparent:!0,opacity:.62,blending:Ut,depthWrite:!1});Cn.userData.baseOpacity=.62;const ui=new $e(xs,Cn);t.add(ui);const Ii=new S;return t.updateMatrixWorld(!0),vt.getWorldPosition(Ii),t.worldToLocal(Ii),{group:t,anchorToNext:new S(0,.15,-2.2),scaleRatioToNext:.14,getIncomingAnchor(Lt){Lt.copy(Ii)},update(Lt,qt,ae,re){ui.rotation.y=Lt*.05,ui.position.y=Math.sin(Lt*.8)*.14,y.rotation.y=Math.sin(Lt*2.4)*.08,y.rotation.z=Math.cos(Lt*1.9)*.05,Re.scale.setScalar(1.8+Math.sin(Lt*5.6)*.12),Tt.intensity=(5.4+Math.sin(Lt*6.2)*.45)*ae,Zt.intensity=4.2*ae,be.intensity=2.4*ae,Ue(t,ae,re,Lt)}}}function Kg(i){const t=new At,e=Be(1103),n=21,s=112,r=new Ye(n,n,s,s);r.rotateX(-Math.PI/2);const a=r.attributes.position,o=new Float32Array(a.count*3),c=new pt("#091b2e"),l=new pt("#1d4b34"),h=new pt("#3b4454"),u=new pt("#c2d2e4"),p=new pt,f=[],g=[];for(let J=0;J<a.count;J++){const $=a.getX(J),ot=a.getZ(J),yt=Math.hypot($,ot),Ot=Math.sqrt($*$*.72+ot*ot*1.05),z=ot>.4?Math.max(.14,1-Math.min(1,(ot-.4)/4.2)):1,F=Math.min(1,Math.pow(Ot/4.4,1.75))*z,G=Ie($*.22+4.2,.5,ot*.22-2.1,5),W=Ie($*.52-1.7,1.1,ot*.52+3.3,3),K=Math.pow(1-Math.abs(G*2-1),1.8),ft=Math.pow(1-Math.abs(W*2-1),1.6),ut=Math.max(0,1-Math.pow(yt/10.2,4.2)),mt=(-1.15+F*(1.85+K*3.6+ft*1.35))*ut-(1-ut)*1.4;a.setY(J,mt),mt<-.58?p.copy(c):mt<.72?(p.copy(l).lerp(h,Math.max(0,(mt+.2)*.58)),mt>-.46&&mt<.56&&ut>.45&&e()<.11&&f.length<340&&f.push(new S($,mt,ot)),mt>-.52&&mt<-.18&&ot>-.6&&ot<3&&Math.abs($)<3.4&&e()<.035&&g.length<10&&g.push(new S($,mt,ot))):mt<1.75?p.copy(h).lerp(u,Math.max(0,(mt-1.05)/.7)):p.copy(u),o[J*3]=p.r,o[J*3+1]=p.g,o[J*3+2]=p.b}r.setAttribute("color",new Wt(o,3)),r.computeVertexNormals(),t.add(new N(r,new Ae({vertexColors:!0,bumpMap:i.organicBumpTex,bumpScale:.06,roughness:.84,metalness:.06})));const v=new N(new ds(3.4,64),Ng());v.rotation.x=-Math.PI/2,v.position.y=-.6,t.add(v);const m=new fe([new S(-1.8,1.35,-5.2),new S(-1.1,.45,-3.8),new S(-.6,-.25,-2.5),new S(-.2,-.56,-1.4)]),d=new $t({color:"#2b78a8",emissive:"#0c2f4a",emissiveIntensity:.35,roughness:.1,metalness:.25,clearcoat:1});t.add(new N(new Me(m,24,.11,6,!1),d));const x=new Kt(.025,.038,.2,5);x.translate(0,.1,0);const M=new Xn(.15,.28,7);M.translate(0,.25,0);const _=new Xn(.115,.24,7);_.translate(0,.39,0);const C=new Xn(.075,.18,7);C.translate(0,.51,0);const E=new Ae({color:"#3b291e",roughness:.95}),w=new Ae({color:"#1b4f36",roughness:.85,flatShading:!0}),A=new Ae({color:"#276646",roughness:.85,flatShading:!0}),b=new oi(x,E,f.length),y=new oi(M,w,f.length),P=new oi(_,w,f.length),I=new oi(C,A,f.length),U=new Ce;f.forEach((J,$)=>{U.position.copy(J);const ot=.62+e()*.65;U.scale.set(ot,ot*(.9+e()*.35),ot),U.rotation.y=e()*Math.PI*2,U.updateMatrix(),b.setMatrixAt($,U.matrix),y.setMatrixAt($,U.matrix),P.setMatrixAt($,U.matrix),I.setMatrixAt($,U.matrix)}),t.add(b,y,P,I);const V=new Ae({color:"#452e20",roughness:.88}),X=new Ae({color:"#cbd8e8",roughness:.8}),O=new le({color:"#ffd485"});g.forEach(J=>{const $=new At;$.position.set(J.x,J.y+.04,J.z),$.rotation.y=e()*Math.PI*2;const ot=new N(new Mn(.16,.1,.2),V);ot.position.y=.05;const yt=new N(new Xn(.16,.14,4),X);yt.rotation.y=Math.PI/4,yt.position.y=.16;const Ot=new N(new Ye(.06,.05),O);Ot.position.set(0,.055,.105);const z=new me(new de({map:i.glowTex,color:"#ffbe66",transparent:!0,blending:Ut,depthWrite:!1,opacity:.72}));z.material.userData.baseOpacity=.72,z.position.set(0,.08,.12),z.scale.set(.42,.42,1),$.add(ot,yt,Ot,z),t.add($)});const Z=Ei(88,256),B=new At;for(let J=0;J<14;J++){const $=new de({map:Z,color:"#cfe2f7",transparent:!0,opacity:.13,depthWrite:!1});$.userData.baseOpacity=.13;const ot=new me($);ot.position.set((e()-.5)*12,1.8+e()*1.8,(e()-.5)*12);const yt=3.6+e()*3.8;ot.scale.set(yt,yt*.34,1),B.add(ot)}return t.add(B),{group:t,anchorToNext:new S(0,-1.98,0),scaleRatioToNext:.16,update(J,$,ot,yt){t.rotation.y=Math.sin(J*.14)*.26,B.rotation.y=J*.025,Ue(t,ot,yt,J)}}}function Qg(i){const t=new At,e=new At;e.position.set(0,-14.2,0),t.add(e);const n=new S(1.1,.35,.72).normalize(),s=tc(i.earthTex.dayTex,i.earthTex.nightTex,i.earthTex.bumpTex,i.earthTex.cloudTex,n),r=new N(new It(12.12,72,72),s);r.renderOrder=1,e.add(r);const a=new N(new It(12.28,56,56),new Ae({map:i.earthTex.cloudTex,transparent:!0,opacity:.78,depthWrite:!1}));a.material.userData.baseOpacity=.78,a.renderOrder=2,e.add(a);const o=new N(new It(12.68,56,56),ec("#4bb2ff"));o.renderOrder=3,e.add(o);function c(_t,ht,xt){const Vt=new fe(_t),gt=96,St=14,Bt=[],zt=[],Ct=[];for(let Qt=0;Qt<=gt;Qt++){const k=Qt/gt,bt=Vt.getPoint(k),it=bt.clone().sub(new S(0,-14.2,0)).normalize();for(let dt=0;dt<=St;dt++){const Et=dt/St,Tt=bt.clone().addScaledVector(it,Et*ht);Bt.push(Tt.x,Tt.y,Tt.z),zt.push(k,Et)}}for(let Qt=0;Qt<gt;Qt++)for(let k=0;k<St;k++){const bt=Qt*(St+1)+k,it=(Qt+1)*(St+1)+k,dt=(Qt+1)*(St+1)+(k+1),Et=Qt*(St+1)+(k+1);Ct.push(bt,it,Et,it,dt,Et)}const Jt=new ne;Jt.setAttribute("position",new ee(Bt,3)),Jt.setAttribute("uv",new ee(zt,2)),Jt.setIndex(Ct),Jt.computeVertexNormals();const Xt=new N(Jt,Og(xt));return Xt.renderOrder=4,Xt}t.add(c([new S(-7.4,-3.2,-1.6),new S(-4.2,-2.05,-.6),new S(-1.2,-1.55,-1.5),new S(2.2,-1.68,-.7),new S(5.6,-2.4,-1.9),new S(8,-3.6,-2.8)],2.55,0)),t.add(c([new S(-6.8,-3.1,-2.6),new S(-3,-1.95,-1.9),new S(.4,-1.52,-2.8),new S(3.6,-1.95,-1.8),new S(7,-3.25,-3.2)],2.9,2.1)),t.add(c([new S(-5.8,-2.75,-3.8),new S(-1.8,-1.75,-3.2),new S(1.8,-1.78,-4.1),new S(5.8,-2.9,-3.9)],3.1,4.3)),t.add(c([new S(-4.5,-2.15,-1.1),new S(-.6,-1.55,-.35),new S(3.2,-1.85,-1.25)],2.05,5.7));const l=new rs("#52b4ff",3.8,9,1.4);l.position.set(0,-1.4,1.8),t.add(l);const h=new rs("#fff4de",4.6,12,1.2);h.position.set(4.5,4.2,4.8),t.add(h);const u=new At;u.position.set(.05,1.15,1.8),u.rotation.set(.28,-.46,-.12),t.add(u);const p=Pg(512),f=new $t({map:p,bumpMap:p,bumpScale:.015,color:"#f2f6fc",roughness:.28,metalness:.56,clearcoat:.58}),g=new $t({map:p,color:"#d4ddeb",roughness:.34,metalness:.72,clearcoat:.42}),v=new $t({color:"#e6aa3e",roughness:.2,metalness:.96,clearcoat:.85}),m=new Ae({color:"#272f3d",roughness:.4,metalness:.84}),d=new $t({color:"#bcc8db",roughness:.28,metalness:.9,clearcoat:.38}),x=Cg(512),M=new $t({map:x,emissive:"#4d2d08",emissiveIntensity:.44,roughness:.14,metalness:.74,clearcoat:1,side:_e}),_=6.6,C=new Kt(.018,.018,_,6);C.rotateZ(Math.PI/2),[[-.11,-.11],[-.11,.11],[.11,-.11],[.11,.11]].forEach(([_t,ht])=>{const xt=new N(C,d);xt.position.set(0,_t,ht),u.add(xt)});const E=22,w=_/E,A=new Kt(.01,.01,1,5),b=new oi(A,d,E*4),y=new Ce,P=new S(0,1,0),I=new S,U=new S,V=new S;let X=0;for(let _t=0;_t<E;_t++){const ht=-_/2+_t*w,xt=ht+w,Vt=_t%2===0?1:-1;[[[ht,-.11*Vt,.11],[xt,.11*Vt,.11]],[[ht,.11*Vt,-.11],[xt,-.11*Vt,-.11]],[[ht,.11,-.11*Vt],[xt,.11,.11*Vt]],[[ht,-.11,.11*Vt],[xt,-.11,-.11*Vt]]].forEach(([St,Bt])=>{I.set(St[0],St[1],St[2]),U.set(Bt[0],Bt[1],Bt[2]),V.copy(U).sub(I);const zt=V.length();y.position.copy(I).add(U).multiplyScalar(.5),y.quaternion.setFromUnitVectors(P,V.normalize()),y.scale.set(1,zt,1),y.updateMatrix(),b.setMatrixAt(X++,y.matrix)})}u.add(b);const O=new N(new Mn(.9,.28,.34),g);u.add(O),[-1.55,1.55].forEach(_t=>{const ht=new N(new We(.2,.042,12,24),v);ht.rotation.y=Math.PI/2,ht.position.x=_t;const xt=new N(new Kt(.16,.16,.24,16),m);xt.rotation.z=Math.PI/2,xt.position.x=_t,u.add(ht,xt)});const Z=new N(new Kt(.24,.24,1.35,24),f);Z.rotation.x=Math.PI/2,Z.position.z=.45,u.add(Z);const B=new N(new It(.27,22,18),g);B.position.z=-.28;const J=new N(new Kt(.22,.24,.92,22),f);J.rotation.x=Math.PI/2,J.position.z=-.88;const $=new N(new Kt(.21,.16,.82,22),g);$.rotation.x=Math.PI/2,$.position.z=-1.68,u.add(B,J,$),[-.78,.78].forEach(_t=>{const ht=new N(new Ye(1.15,.3),M);ht.position.set(_t,.08,-1.62),ht.rotation.x=Math.PI/2-.32,u.add(ht)}),[-1.25,-.45,.05,.65,1.05].forEach(_t=>{const ht=new N(new We(.252,.028,10,24),_t<0?v:m);ht.position.z=_t,u.add(ht)});const ot=new N(new Kt(.2,.2,.98,22),f);ot.rotation.z=Math.PI/2,ot.position.set(.68,0,.82);const yt=new N(new Kt(.21,.21,1.18,22),f);yt.rotation.z=Math.PI/2,yt.position.set(-.76,0,.82);const Ot=new N(new Kt(.15,.15,.42,18),g);Ot.position.set(-.62,.32,.82);const z=new N(new Mn(.68,.08,.34),d);z.position.set(-1.58,-.02,.82),u.add(ot,yt,Ot,z);const F=new N(new Kt(.15,.16,.32,20),f);F.rotation.x=Math.PI/2,F.position.z=1.38;const G=new N(new Xn(.15,.34,20),f);G.rotation.x=Math.PI/2,G.position.z=1.71;const W=new N(new It(.045,12,12),m);W.position.z=1.88;const K=new N(new We(.155,.012,8,24),new le({color:"#69e4ff"}));K.position.z=1.22,u.add(F,G,W,K);const ft=new N(new Kt(.11,.14,.48,16),m);ft.rotation.x=Math.PI/2,ft.position.z=-2.28,u.add(ft);const ut=new At;ut.position.set(0,-.25,-.28);const mt=new N(new It(.15,18,12,0,Math.PI*2,0,Math.PI/2),new $t({color:"#ffe5a8",emissive:"#ffaa44",emissiveIntensity:.78,roughness:.04,metalness:.2,clearcoat:1}));mt.rotation.x=Math.PI;const wt=new N(new We(.155,.022,8,18),m);wt.rotation.x=Math.PI/2,ut.add(mt,wt);for(let _t=0;_t<6;_t++){const ht=new N(new We(.154,.008,6,12,Math.PI*.5),m);ht.rotation.y=_t/6*Math.PI*2,ht.rotation.z=Math.PI,ut.add(ht)}u.add(ut);const Dt=new N(new Kt(.16,.19,.52,18),g);Dt.rotation.z=Math.PI/2,Dt.position.set(.46,-.02,-.28),u.add(Dt),[[-.08,.18],[.08,.18],[-.08,-.18],[.08,-.18]].forEach(([_t,ht])=>{const xt=new N(new It(.068,12,12),v);xt.position.set(.42,ht,-.28+_t),u.add(xt)}),[-1.18,1.18].forEach(_t=>{const ht=new N(new Mn(.32,.22,.36),m);ht.position.set(_t,.24,.08),u.add(ht)});const L=new N(new Kt(.15,.15,.24,16),v);L.position.set(1.18,.42,.08),u.add(L);const kt=new fe([new S(.22,.16,.25),new S(.52,.48,.45),new S(.74,.62,.64)]),j=new fe([new S(.74,.62,.64),new S(.95,.44,.88),new S(1.08,.24,1.05)]);u.add(new N(new Me(kt,14,.026,8,!1),f)),u.add(new N(new Me(j,14,.024,8,!1),f));const ct=new N(new It(.045,12,12),v);ct.position.set(.74,.62,.64),u.add(ct);const et=new N(new It(.16,18,12,0,Math.PI*2,0,Math.PI*.42),f);et.position.set(.32,.34,-.05),et.rotation.set(.6,.4,.4),u.add(et);const vt=new Ye(.26,2.48),lt=new Kt(.018,.018,2.68,8),D=new Mn(.62,.028,.028),T=new Kt(.07,.07,.34,12);[-2.92,-2.14,2.14,2.92].forEach(_t=>{const ht=new N(T,v);ht.position.set(_t,0,0),u.add(ht),[-1,1].forEach(xt=>{const Vt=new At;Vt.position.set(_t,xt*1.4,0),Vt.rotation.y=.28;const gt=new N(vt,M);gt.position.x=-.17;const St=new N(vt,M);St.position.x=.17;const Bt=new N(lt,d),zt=new N(D,d);zt.position.y=xt*1.26;const Ct=new N(D,d);Ct.position.y=-xt*1.24,Vt.add(gt,St,Bt,zt,Ct),u.add(Vt)})});const H=new $t({color:"#f2f6ff",roughness:.22,metalness:.28,clearcoat:.7,side:_e});[-1.08,-.82,.82,1.08].forEach(_t=>{const ht=new N(new Ye(.22,1.32),H);ht.position.set(_t,.04,-.82),ht.rotation.x=Math.PI/2,u.add(ht)});const Q=new me(new de({map:i.glowTex,color:"#ff5244",transparent:!0,blending:Ut,depthWrite:!1,opacity:.9}));Q.material.userData.baseOpacity=.9,Q.position.set(-3.32,.16,0),Q.scale.set(.42,.42,1);const at=new me(new de({map:i.glowTex,color:"#4cff94",transparent:!0,blending:Ut,depthWrite:!1,opacity:.9}));at.material.userData.baseOpacity=.9,at.position.set(3.32,.16,0),at.scale.set(.42,.42,1),u.add(Q,at);const st=2.75/12.2;return{group:t,anchorToNext:new S(0,14.2*st,0),scaleRatioToNext:st,update(_t,ht,xt,Vt){r.rotation.y=_t*.085,a.rotation.y=_t*.11,s.uniforms.uCloudOffset.value=-(_t*(.11-.085))/(Math.PI*2),u.position.y=1.15+Math.sin(_t*.85)*.09,u.rotation.y=-.46+Math.sin(_t*.28)*.08;const gt=Math.sin(_t*4.8)>.35?.95:.12;Q.material.userData.baseOpacity=gt,at.material.userData.baseOpacity=gt,l.intensity=3.8*xt,h.intensity=4.6*xt,Ue(t,xt,Vt,_t)}}}function tv(i){const t=new At,e=new At;e.rotation.z=Ol.degToRad(23.4),t.add(e);const n=new S(1.1,.35,.72).normalize(),s=tc(i.earthTex.dayTex,i.earthTex.nightTex,i.earthTex.bumpTex,i.earthTex.cloudTex,n),r=new N(new It(2.75,80,80),s);r.renderOrder=1,e.add(r);const a=new Ae({map:i.earthTex.cloudTex,transparent:!0,opacity:.84,depthWrite:!1,roughness:.9});a.userData.baseOpacity=.84;const o=new N(new It(2.81,64,64),a);o.renderOrder=2,e.add(o);const c=new N(new It(2.98,56,56),ec("#4faaff"));c.renderOrder=3,t.add(c);const l=new N(new We(3.32,.009,8,128),new le({color:"#a8d8ff",transparent:!0,opacity:.22,blending:Ut,depthWrite:!1}));l.material.userData.baseOpacity=.22,l.rotation.set(Math.PI*.36,.25,.15),t.add(l);const h=new me(new de({map:i.glowTex,color:"#fff4d6",transparent:!0,blending:Ut,depthWrite:!1,opacity:.95}));return h.material.userData.baseOpacity=.95,h.scale.set(.32,.32,1),l.add(h),{group:t,anchorToNext:new S(-2.6,0,0),scaleRatioToNext:1.08/2.75,update(u,p,f,g){r.rotation.y=u*.085,o.rotation.y=u*.11,s.uniforms.uCloudOffset.value=-(u*(.11-.085))/(Math.PI*2);const v=u*.65;h.position.set(Math.cos(v)*3.32,Math.sin(v)*3.32,0),Ue(t,f,g,u)}}}function ev(i){const t=new At,e=new S(1,.22,.55).normalize(),n=new At;n.position.set(-2.6,0,0),t.add(n);const s=tc(i.earthTex.dayTex,i.earthTex.nightTex,i.earthTex.bumpTex,i.earthTex.cloudTex,e),r=new N(new It(1.08,64,64),s);r.renderOrder=1,n.add(r);const a=new N(new It(1.12,48,48),new Ae({map:i.earthTex.cloudTex,transparent:!0,opacity:.78,depthWrite:!1}));a.material.userData.baseOpacity=.78,a.renderOrder=2,n.add(a);const o=new N(new It(1.22,40,40),ec("#52adff"));o.renderOrder=3,n.add(o);const c=6.2,l=new We(c,.015,8,160);l.rotateX(Math.PI/2);const h=new le({color:"#9db8e0",transparent:!0,opacity:.26,blending:Ut,depthWrite:!1});h.userData.baseOpacity=.26;const u=new N(l,h);u.position.copy(n.position),u.rotation.z=.09,t.add(u);const p=new At;p.position.copy(n.position),p.rotation.z=.09,t.add(p);const f=new N(new It(.33,44,44),new Ae({map:i.moonTex,bumpMap:i.moonTex,bumpScale:.018,roughness:.92,metalness:.02}));f.position.set(c,0,0),p.add(f);const g=new ne().setFromPoints([new S(1.1,0,0),new S(c-.35,0,0)]),v=new us({color:"#ffd29c",transparent:!0,opacity:.18,blending:Ut});v.userData.baseOpacity=.18,p.add(new qo(g,v));const m=new me(new de({map:i.glowTex,color:"#ffe0a8",transparent:!0,blending:Ut,depthWrite:!1,opacity:.95}));return m.material.userData.baseOpacity=.95,m.scale.set(.42,.42,1),p.add(m),{group:t,anchorToNext:new S(3.15,0,.95),scaleRatioToNext:.16,update(d,x,M,_){r.rotation.y=d*.14,a.rotation.y=d*.17,s.uniforms.uCloudOffset.value=-(d*.03)/(Math.PI*2),p.rotation.y=-.35+d*.12,f.rotation.y=-p.rotation.y;const C=d/1.28%1;m.position.set(1.1+C*(c-1.45),0,0),Ue(t,M,_,d)}}}function Io(i,t,e="#cfe4ff"){const n=document.createElement("canvas");n.width=320,n.height=84;const s=n.getContext("2d");s.clearRect(0,0,n.width,n.height),s.font="500 26px Inter, system-ui, sans-serif",s.fillStyle="#f5f8ff",s.textAlign="center",s.shadowColor="rgba(0,0,0,0.85)",s.shadowBlur=8,s.fillText(i,160,34),t&&(s.font='400 18px "JetBrains Mono", monospace',s.fillStyle=e,s.fillText(t,160,62));const r=new en(n);r.colorSpace=Le;const a=new de({map:r,transparent:!0,opacity:.86,depthWrite:!1});a.userData.baseOpacity=.86;const o=new me(a);return o.scale.set(2.2,.58,1),o}function dh({count:i=16e3,radius:t=6.2,arms:e=4,spin:n=2.9,randomness:s=.38,bulgeRatio:r=.16,thickness:a=.44,coreColor:o="#fff1d0",armColor:c="#6fb8ff",hiiColor:l="#ff7eb6",seed:h=1e3}){const u=Be(h),p=new Float32Array(i*3),f=new Float32Array(i*3),g=new Float32Array(i),v=new Float32Array(i),m=new Float32Array(i),d=new pt(o),x=new pt("#ffd096"),M=new pt(c),_=new pt(l),C=new pt;for(let w=0;w<i;w++){const A=w<i*r;let b=0,y=0,P=0,I=0;if(A){const U=Math.pow(u(),1.8)*t*.25,V=u()*Math.PI*2,X=Math.acos(2*u()-1);b=U*Math.sin(X)*Math.cos(V)*1.32,y=U*Math.cos(X)*.45,P=U*Math.sin(X)*Math.sin(V)*.85,I=U/t,C.copy(d).lerp(x,u()*.55),g[w]=.13+u()*.22,v[w]=.08+(1-I)*.06}else{const U=(.1+Math.pow(u(),.72)*.9)*t;I=U/t;const X=w%e/e*Math.PI*2,O=Math.pow(I,.76)*n*Math.PI,Z=(.14+I*s)*t*.24,B=(u()+u()-1)*Z,J=(u()+u()-1)*Z,$=(u()+u()-1)*a*(1-I*.72),ot=X+O;b=Math.cos(ot)*U+B,y=$,P=Math.sin(ot)*U+J,u()<.12&&I>.2&&I<.88?(C.copy(_).lerp(d,u()*.2),g[w]=.24+u()*.34):(C.copy(x).lerp(M,Math.min(1,Math.pow(I,.55)*1.25)),u()<.16&&C.lerp(d,.4),g[w]=.12+Math.pow(u(),2)*.28),v[w]=.035+(1-I)*.075}p[w*3]=b,p[w*3+1]=y,p[w*3+2]=P,f[w*3]=C.r,f[w*3+1]=C.g,f[w*3+2]=C.b,m[w]=u()*Math.PI*2}const E=new ne;return E.setAttribute("position",new Wt(p,3)),E.setAttribute("color",new Wt(f,3)),E.setAttribute("aSize",new Wt(g,1)),E.setAttribute("aSpeed",new Wt(v,1)),E.setAttribute("aPhase",new Wt(m,1)),E}function ks(i=128,t="spiral2"){const e=document.createElement("canvas");e.width=i,e.height=i;const n=e.getContext("2d"),s=n.createImageData(i,i),r=i/2;for(let o=0;o<i;o++)for(let c=0;c<i;c++){const l=(c-r)/r,h=(o-r)/r,u=Math.sqrt(l*l+h*h);if(u>1)continue;const p=Math.atan2(h,l);let f=0;const g=Math.exp(-u*u*14);if(t==="elliptical"){const m=Math.sqrt(l*l*.85+h*h*1.75);f=Math.exp(-m*3.4)*Math.max(0,1-u)}else{const m=t==="spiral4"?4:2,d=t==="spiral4"?Math.exp(-h*h*28)*Math.exp(-l*l*5)*.65:0,x=Math.pow(.5+.5*Math.cos(p*m-u*8.2),2.4),M=Math.exp(-u*2.4)*(.22+.78*x);f=Math.min(1,g*1.1+d+M*.88)*Math.max(0,1-u)}const v=(o*i+c)*4;s.data[v]=Math.round(Math.min(255,(.76+g*.24)*255)),s.data[v+1]=Math.round(Math.min(255,(.8+g*.2)*255)),s.data[v+2]=255,s.data[v+3]=Math.round(f*255)}n.putImageData(s,0,0);const a=new en(e);return a.needsUpdate=!0,a}function nv(i){const t=new At,e=Be(1111),n=new N(new It(1.15,48,48),Fg());t.add(n);for(let z=0;z<4;z++){const F=z/4*Math.PI*2+.4,G=new fe([new S(Math.cos(F)*1.1,-.2,Math.sin(F)*1.1),new S(Math.cos(F+.16)*1.68,.35*(z%2===0?1:-1),Math.sin(F+.16)*1.68),new S(Math.cos(F+.34)*1.1,.18,Math.sin(F+.34)*1.1)]);n.add(new N(new Me(G,20,.032,6,!1),On("#ff7b29","#ffe194")))}const s=new me(new de({map:i.glowTex,color:"#ff9b3d",transparent:!0,blending:Ut,depthWrite:!1,opacity:.65}));s.material.userData.baseOpacity=.65,s.scale.set(5.4,5.4,1),t.add(s);const r=[{dist:1.9,r:.11,speed:.72,phase:.6,tex:xi(["#75706b","#a8a29c","#57524e"],!1,1)},{dist:2.55,r:.17,speed:.52,phase:2.1,tex:xi(["#d4a66a","#ebd09e","#b57b3f"],!0,2),glow:"#f2c98a"},{dist:3.3,r:.19,speed:.38,phase:.3,isEarth:!0,glow:"#58b4ff"},{dist:4.1,r:.14,speed:.3,phase:4.4,tex:xi(["#a84628","#d97145","#6e2816"],!1,4)},{dist:5.85,r:.48,speed:.17,phase:1.4,tex:xi(["#c4956a","#ebd5b8","#9c623d","#d9b58d"],!0,5,256,128,!0),hasMoons:!0,glow:"#e0b07e"},{dist:7.45,r:.4,speed:.125,phase:3.7,tex:xi(["#d9c598","#f2e4c2","#b89f6e"],!0,6),hasRings:!0},{dist:8.95,r:.26,speed:.09,phase:5.1,tex:xi(["#7cd9e6","#a8eef5","#5eb6c7"],!0,7),hasThinRing:!0,glow:"#8ae8f2"},{dist:10.3,r:.25,speed:.068,phase:2.8,tex:xi(["#2b5ad9","#4f86f7","#1a3899"],!0,8),glow:"#4f86ff"}],a=Lg(256),o=[],c=[];let l=null;r.forEach(z=>{const F=new Un(z.dist-.012,z.dist+.012,128);F.rotateX(-Math.PI/2);const G=new le({color:z.isEarth?"#6ec4ff":"#8598b8",transparent:!0,opacity:z.isEarth?.42:.18,side:_e,blending:Ut,depthWrite:!1});G.userData.baseOpacity=G.opacity,t.add(new N(F,G));const W=new At;W.rotation.y=z.phase,W.userData.speed=z.speed,t.add(W);const K=z.isEarth?new Ae({map:i.earthTex.dayTex,roughness:.6}):new Ae({map:z.tex,roughness:.72,metalness:.05}),ft=new N(new It(z.r,28,28),K);if(ft.position.x=z.dist,W.add(ft),z.isEarth&&(l={pivot:W,dist:z.dist}),z.glow){const ut=new me(new de({map:i.glowTex,color:z.glow,transparent:!0,blending:Ut,depthWrite:!1,opacity:.34}));ut.material.userData.baseOpacity=.34,ut.scale.setScalar(z.r*3.4),ft.add(ut)}if(z.hasMoons)for(let ut=0;ut<4;ut++){const mt=new At,wt=new N(new It(.042,10,10),new Ae({color:ut===0?"#ffd27d":"#c8d0dc",roughness:.85}));wt.position.x=z.r+.25+ut*.16,mt.rotation.y=ut*1.6,mt.userData.speed=1.8-ut*.3,mt.add(wt),ft.add(mt),c.push(mt)}if(z.hasRings){const ut=new Un(z.r*1.38,z.r*2.48,72),mt=ut.attributes.position,wt=ut.attributes.uv;for(let kt=0;kt<mt.count;kt++){const j=mt.getX(kt),ct=mt.getY(kt),et=Math.sqrt(j*j+ct*ct);wt.setXY(kt,(et-z.r*1.38)/(z.r*(2.48-1.38)),.5)}const Dt=new le({map:a,transparent:!0,opacity:.9,side:_e,depthWrite:!1});Dt.userData.baseOpacity=.9;const L=new N(ut,Dt);L.rotation.x=Math.PI/2-.46,ft.add(L)}if(z.hasThinRing){const ut=new N(new Un(z.r*1.5,z.r*1.72,48),new le({color:"#9ee8f5",transparent:!0,opacity:.32,side:_e,depthWrite:!1}));ut.material.userData.baseOpacity=.32,ut.rotation.y=.2,ft.add(ut)}o.push({pivot:W,mesh:ft})});const h=1500,u=new ss(.032,0),p=new Ae({color:"#8f877d",roughness:.9,flatShading:!0}),f=new oi(u,p,h),g=new Ce;for(let z=0;z<h;z++){const F=4.65+e()*.72,G=e()*Math.PI*2,W=(e()-.5)*.34;g.position.set(Math.cos(G)*F,W,Math.sin(G)*F),g.rotation.set(e()*3,e()*3,e()*3);const K=.4+e()*1.45;g.scale.set(K,K*(.6+e()*.6),K),g.updateMatrix(),f.setMatrixAt(z,g.matrix)}t.add(f);const v=[];for(let z=0;z<=96;z++){const F=z/96*Math.PI*2;v.push(new S(Math.cos(F)*8.2-3.2,Math.sin(F)*1.6,Math.sin(F)*4.5))}const m=new us({color:"#6ecfff",transparent:!0,opacity:.14,blending:Ut});m.userData.baseOpacity=.14,t.add(new qo(new ne().setFromPoints(v),m));const d=new At;t.add(d);const x=new Ae({color:"#6b7280",roughness:.92,flatShading:!0}),M=new N(new ss(.085,1),x);M.position.x=-.04;const _=new N(new ss(.065,1),x);_.position.set(.055,.02,.01),d.add(M,_);const C=new me(new de({map:i.glowTex,color:"#ccf6ff",transparent:!0,blending:Ut,depthWrite:!1,opacity:.95}));C.material.userData.baseOpacity=.95,C.scale.set(.92,.92,1),d.add(C);const E=920,w=new Float32Array(E*3),A=new Float32Array(E*3),b=[],y=new pt("#c8f4ff"),P=new pt("#2284e8"),I=new pt("#fff0c8"),U=new pt("#c97a32"),V=new pt;for(let z=0;z<E;z++){const F=z<460,G=e(),W=e(),K=e()*Math.PI*2;b.push({isIon:F,phase:G,spreadRad:W,spreadAng:K,speed:F?.85:.45})}const X=new ne;X.setAttribute("position",new Wt(w,3)),X.setAttribute("color",new Wt(A,3));const O=new fn({size:.22,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.72,blending:Ut,depthWrite:!1});O.userData.baseOpacity=.72;const Z=new $e(X,O);t.add(Z);const B=new S,J=new S,$=new S,ot=new S,yt=new S,Ot=new S;return{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.16,getIncomingAnchor(z){if(l){const F=l.pivot.rotation.y;z.set(Math.cos(F)*l.dist+2.6*.16,0,-Math.sin(F)*l.dist)}else z.set(3.3+2.6*.16,0,0)},update(z,F,G,W){n.rotation.y=z*.1,f.rotation.y=z*.045,o.forEach(({pivot:mt,mesh:wt})=>{mt.rotation.y+=.008*mt.userData.speed,wt.rotation.y=z*.45}),c.forEach(mt=>{mt.rotation.y+=.015*mt.userData.speed});const K=z*.24+1.05;B.set(Math.cos(K)*8.2-3.2,Math.sin(K)*1.6,Math.sin(K)*4.5),J.set(Math.cos(K-.04)*8.2-3.2,Math.sin(K-.04)*1.6,Math.sin(K-.04)*4.5),d.position.copy(B),M.rotation.y=z*1.2,$.copy(B).normalize(),ot.copy(J).sub(B).normalize(),yt.set(0,1,0).cross($).normalize(),Ot.copy($).cross(yt).normalize();const ft=X.attributes.position.array,ut=X.attributes.color.array;for(let mt=0;mt<E;mt++){const wt=b[mt],Dt=(wt.phase+z*wt.speed)%1,L=Math.pow(1-Dt,1.35);if(wt.isIon){const kt=Dt*3.8,j=(.04+Dt*.28)*Math.sqrt(wt.spreadRad),ct=Math.cos(wt.spreadAng)*j,et=Math.sin(wt.spreadAng)*j;ft[mt*3]=B.x+$.x*kt+yt.x*ct+Ot.x*et,ft[mt*3+1]=B.y+$.y*kt+yt.y*ct+Ot.y*et,ft[mt*3+2]=B.z+$.z*kt+yt.z*ct+Ot.z*et,V.copy(y).lerp(P,Dt).multiplyScalar(L)}else{const kt=Dt*2.85,j=Math.min(.68,Dt*.72),ct=$.x*(1-j)+ot.x*j,et=$.y*(1-j)+ot.y*j,vt=$.z*(1-j)+ot.z*j,lt=(.06+Dt*.56)*Math.sqrt(wt.spreadRad),D=Math.cos(wt.spreadAng)*lt,T=Math.sin(wt.spreadAng)*lt;ft[mt*3]=B.x+ct*kt+yt.x*D+Ot.x*T,ft[mt*3+1]=B.y+et*kt+yt.y*D+Ot.y*T,ft[mt*3+2]=B.z+vt*kt+yt.z*D+Ot.z*T,V.copy(I).lerp(U,Dt).multiplyScalar(L*.85)}ut[mt*3]=V.r,ut[mt*3+1]=V.g,ut[mt*3+2]=V.b}X.attributes.position.needsUpdate=!0,X.attributes.color.needsUpdate=!0,Ue(t,G,W,z)}}}function iv(i){const t=new At,e=Be(1616);[2.5,5,7.5].forEach((x,M)=>{const _=new Un(x-.014,x+.014,128);_.rotateX(-Math.PI/2);const C=new le({color:"#6ea4eb",transparent:!0,opacity:.22-M*.04,blending:Ut,depthWrite:!1,side:_e});C.userData.baseOpacity=C.opacity,t.add(new N(_,C))});const n=[];for(let x=0;x<8;x++){const M=x/8*Math.PI*2;n.push(new S(Math.cos(M)*.6,0,Math.sin(M)*.6)),n.push(new S(Math.cos(M)*7.8,0,Math.sin(M)*7.8))}const s=new us({color:"#5685c7",transparent:!0,opacity:.12,blending:Ut});s.userData.baseOpacity=.12,t.add(new So(new ne().setFromPoints(n),s));const r=[{name:"Sol",dist:"0 al · G2V",pos:[0,0,0],col:"#fff1b8",r:.16,halo:1.55,label:!0},{name:"Alfa Centauri",dist:"4,3 al · G2V+K1V",pos:[1.75,-.45,1.45],col:"#ffe099",r:.15,halo:1.45,label:!0,binary:!0},{name:"Estrela de Barnard",dist:"6,0 al · M4V",pos:[-2.15,.95,1.95],col:"#ff734a",r:.09,halo:.95,label:!0},{name:"Sírius A/B",dist:"8,6 al · A1V",pos:[3.3,-1.25,-2.9],col:"#bce6ff",r:.22,halo:2.25,label:!0},{name:"Epsilon Eridani",dist:"10,5 al · K2V",pos:[-4,-.82,-2.55],col:"#ffc67a",r:.12,halo:1.2,label:!1},{name:"Tau Ceti",dist:"11,9 al · G8V",pos:[-4.65,1.55,1.85],col:"#ffe6ad",r:.13,halo:1.25,label:!0},{name:"Procyon",dist:"11,5 al · F5IV",pos:[4.45,.65,-2.85],col:"#f2f7ff",r:.17,halo:1.55,label:!0},{name:"Altair",dist:"16,7 al · A7V",pos:[2.25,2.75,5.1],col:"#d4ecff",r:.18,halo:1.7,label:!0},{name:"Vega",dist:"25,0 al · A0V",pos:[-3.25,3.45,-5.4],col:"#a8d8ff",r:.21,halo:2,label:!0},{name:"Fomalhaut",dist:"25,1 al · A3V",pos:[5.5,-2.1,3.6],col:"#d9eeff",r:.17,halo:1.6,label:!1},{name:"Wolf 359",dist:"7,9 al · M6V",pos:[-1.45,-2.15,2.8],col:"#ff5d3d",r:.075,halo:.85,label:!1},{name:"61 Cygni",dist:"11,4 al · K5V",pos:[.85,2.85,-4.1],col:"#ffae66",r:.11,halo:1.15,label:!1}],a=[],o=new Un(.06,.11,20);o.rotateX(-Math.PI/2);const c=new le({color:"#7ab4ff",transparent:!0,opacity:.45,side:_e,blending:Ut,depthWrite:!1});c.userData.baseOpacity=.45,r.forEach((x,M)=>{const _=new At;if(_.position.set(x.pos[0],x.pos[1],x.pos[2]),_.add(new N(new It(x.r,20,20),new le({color:x.col}))),x.binary){const E=new N(new It(x.r*.75,16,16),new le({color:"#ffbe78"}));E.position.set(.28,.08,-.14),_.add(E)}const C=new me(new de({map:i.diffractionTex,color:x.col,transparent:!0,blending:Ut,depthWrite:!1,opacity:.94}));if(C.material.userData.baseOpacity=.94,C.scale.set(x.halo,x.halo,1),_.add(C),x.label){const E=Io(x.name,x.dist,x.col);E.position.set(0,x.r+.56,0),_.add(E)}if(t.add(_),M>0){a.push(new S(x.pos[0],x.pos[1],x.pos[2])),a.push(new S(x.pos[0],0,x.pos[2]));const E=new N(o,c);E.position.set(x.pos[0],0,x.pos[2]),t.add(E)}});const l=new us({color:"#7da8e6",transparent:!0,opacity:.28,blending:Ut});l.userData.baseOpacity=.28,t.add(new So(new ne().setFromPoints(a),l));const h=2e3,u=new Float32Array(h*3),p=new Float32Array(h*3),f=[new pt("#ffffff"),new pt("#b5daff"),new pt("#ffe0b5"),new pt("#ffb58a")];for(let x=0;x<h;x++){const M=2.2+Math.pow(e(),.7)*10.2,_=e()*Math.PI*2,C=Math.acos(2*e()-1);u[x*3]=M*Math.sin(C)*Math.cos(_),u[x*3+1]=M*Math.cos(C)*.72,u[x*3+2]=M*Math.sin(C)*Math.sin(_);const E=f[Math.floor(e()*f.length)];p[x*3]=E.r,p[x*3+1]=E.g,p[x*3+2]=E.b}const g=new ne;g.setAttribute("position",new Wt(u,3)),g.setAttribute("color",new Wt(p,3));const v=new fn({size:.12,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.72,blending:Ut,depthWrite:!1});v.userData.baseOpacity=.72,t.add(new $e(g,v));const m=Ei(11,256),d=["#5494e8","#b854c9","#4cc9e8","#8a5cf0"];for(let x=0;x<16;x++){const M=x/16*Math.PI*2,_=6.4+e()*3.8,C=new de({map:m,color:d[x%d.length],transparent:!0,opacity:.09,blending:Ut,depthWrite:!1,rotation:e()*Math.PI*2});C.userData.baseOpacity=.09;const E=new me(C);E.position.set(Math.cos(M)*_,(e()-.5)*4.5,Math.sin(M)*_);const w=4.6+e()*3.6;E.scale.set(w,w*.8,1),t.add(E)}return{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.22,update(x,M,_,C){t.rotation.y=x*.036,t.scale.setScalar(1+C*.06),Ue(t,_,C,x)}}}function sv(i){const t=new At,e=Be(1212),n=xl("#160b21","#ffb05c","#5ce2ff"),s=xl("#1b0d1f","#ff6eb8","#ffd285");function r(v,m){const d=new At;return v.forEach(([x,M,_,C,E,w,A])=>{const b=new It(1,44,32),y=b.attributes.position;for(let I=0;I<y.count;I++){const U=y.getX(I),V=y.getY(I),X=y.getZ(I),Z=.72+Ie(U*1.7+A,V*1.7-A,X*1.7+A*.5,4)*.56;y.setXYZ(I,U*C*Z,V*E*Z,X*w*Z)}b.computeVertexNormals();const P=new N(b,m);P.position.set(x,M,_),d.add(P)}),d}t.add(r([[-2.5,-2.5,.3,1.3,1.1,1.1,1.2],[-2.2,-1.1,.5,1,1.2,.95,2.7],[-1.95,.25,.65,.85,1,.8,4.1],[-1.75,1.35,.7,.6,.72,.6,5.8]],n)),t.add(r([[1.8,-2.6,-.2,1.6,1,1.2,7.1],[1.3,-1.5,.2,1.15,.95,1,8.4],[.85,-.55,.45,.78,.82,.75,9.6],[2.8,-1.7,-.5,1.35,1.15,1.1,11.2]],s)),[{origin:new S(-1.72,1.68,.72),dir:new S(.55,.72,.25).normalize(),len:2.2},{origin:new S(.82,-.12,.52),dir:new S(-.62,.68,.3).normalize(),len:1.8}].forEach(v=>{const m=v.origin.clone().addScaledVector(v.dir,-v.len),d=v.origin.clone().addScaledVector(v.dir,v.len);t.add(new N(new Me(new Zr(m,d),20,.028,6,!1),On("#63e8ff","#ffe09e")));const x=new me(new de({map:i.diffractionTex,color:"#fff2cc",transparent:!0,blending:Ut,depthWrite:!1,opacity:.96}));x.material.userData.baseOpacity=.96,x.position.copy(v.origin),x.scale.set(1.1,1.1,1),t.add(x)});const a=[Ei(11,256),Ei(29,256),Ei(57,256)],o=["#e84a9b","#2ec4f5","#ff9b4a","#7c4dff","#ff5ea8","#3ce0c8"],c=[];for(let v=0;v<60;v++){const m=a[v%a.length],d=o[v%o.length],x=.16+e()*.18,M=new de({map:m,color:d,transparent:!0,opacity:x,blending:Ut,depthWrite:!1,rotation:e()*Math.PI*2});M.userData.baseOpacity=x;const _=new me(M),C=Math.pow(e(),.72)*6.4,E=e()*Math.PI*2,w=Math.acos(2*e()-1);_.position.set(C*Math.sin(w)*Math.cos(E)*1.4,C*Math.cos(w)*.85,C*Math.sin(w)*Math.sin(E)-.6);const A=3.4+e()*5.4;_.scale.set(A,A*(.72+e()*.45),1),_.userData.rotSpeed=(e()-.5)*.05,c.push(_),t.add(_)}const l=4e3,h=new Float32Array(l*3),u=new Float32Array(l*3),p=[new pt("#ffffff"),new pt("#9cd8ff"),new pt("#ffd9a8"),new pt("#ffb0de")];for(let v=0;v<l;v++){const m=Math.pow(e(),1.25)*9,d=e()*Math.PI*2,x=Math.acos(2*e()-1);h[v*3]=m*Math.sin(x)*Math.cos(d)*1.35,h[v*3+1]=m*Math.cos(x)*.88,h[v*3+2]=m*Math.sin(x)*Math.sin(d);const M=p[Math.floor(e()*p.length)];u[v*3]=M.r,u[v*3+1]=M.g,u[v*3+2]=M.b}const f=new ne;f.setAttribute("position",new Wt(h,3)),f.setAttribute("color",new Wt(u,3));const g=new fn({size:.13,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.85,blending:Ut,depthWrite:!1});g.userData.baseOpacity=.85,t.add(new $e(f,g));for(let v=0;v<18;v++){const m=new me(new de({map:i.diffractionTex,color:v%3===0?"#b8e8ff":v%3===1?"#ffe4be":"#ffd0ee",transparent:!0,blending:Ut,depthWrite:!1,opacity:.92}));m.material.userData.baseOpacity=.92,m.position.set((e()-.5)*6.8,(e()-.35)*3.8,(e()-.5)*4.4);const d=.85+e()*1.35;m.scale.set(d,d,1),t.add(m)}return{group:t,anchorToNext:new S(2.8,.08,1.4),scaleRatioToNext:.16,update(v,m,d,x){t.rotation.y=v*.032,c.forEach(M=>{M.material.rotation+=M.userData.rotSpeed*.01}),t.scale.setScalar(1+x*.07),Ue(t,d,x,v)}}}function rv(i){const t=new At,e=dh({count:48e3,radius:6.9,arms:4,spin:2.9,randomness:.4,bulgeRatio:.17,thickness:.38,coreColor:"#fff3d6",armColor:"#69b4ff",hiiColor:"#ff70b8",seed:1313});t.add(new $e(e,Qr(i.glowTex,1.02)));const n=new me(new de({map:i.glowTex,color:"#ffcf8a",transparent:!0,blending:Ut,depthWrite:!1,opacity:.34}));n.material.userData.baseOpacity=.34,n.scale.set(4.2,2.8,1),t.add(n);const s=Be(1818);for(let a=0;a<18;a++){const o=new me(new de({map:i.glowTex,color:"#ffe4b8",transparent:!0,blending:Ut,depthWrite:!1,opacity:.45}));o.material.userData.baseOpacity=.45;const c=2+s()*5,l=s()*Math.PI*2,h=(s()-.5)*4.5;o.position.set(Math.cos(l)*c,h,Math.sin(l)*c);const u=.28+s()*.25;o.scale.set(u,u,1),t.add(o)}const r=new N(new Un(.18,.24,32),new le({color:"#ffd29c",transparent:!0,opacity:.78,side:_e,blending:Ut,depthWrite:!1}));return r.material.userData.baseOpacity=.78,r.rotation.x=-Math.PI/2,r.position.set(2.8,.08,1.4),t.add(r),{group:t,anchorToNext:new S(-2.8,-.4,1.2),scaleRatioToNext:2.35/6.9,update(a,o,c,l){r.scale.setScalar(1+Math.sin(a*3)*.16),Ue(t,c,l,a)}}}function av(i){const t=new At,e=Be(1414);function n({pos:c,rot:l,count:h,radius:u,arms:p,spin:f,coreColor:g,armColor:v,hiiColor:m,seed:d,coreScale:x}){const M=new At;M.position.set(c[0],c[1],c[2]),M.rotation.set(l[0],l[1],l[2]);const _=dh({count:h,radius:u,arms:p,spin:f,randomness:.36,bulgeRatio:.15,thickness:u*.075,coreColor:g,armColor:v,hiiColor:m,seed:d});M.add(new $e(_,Qr(i.glowTex,1.05)));const C=new me(new de({map:i.glowTex,color:g,transparent:!0,blending:Ut,depthWrite:!1,opacity:.3}));return C.material.userData.baseOpacity=.3,C.scale.set(x*.85,x*.58,1),M.add(C),t.add(M),M}n({pos:[-2.8,-.4,1.2],rot:[.35,.2,-.25],count:7500,radius:2.35,arms:4,spin:2.6,coreColor:"#ffe7be",armColor:"#6cb8ff",hiiColor:"#ff78b8",seed:1401,coreScale:2.1}),n({pos:[3.2,1.15,-1.6],rot:[.95,-.4,.52],count:10500,radius:3.4,arms:2,spin:3.4,coreColor:"#fff0cc",armColor:"#86c5ff",hiiColor:"#d98cff",seed:1402,coreScale:3}),n({pos:[4.8,-1.8,1.4],rot:[-.45,.6,.3],count:3800,radius:1.55,arms:3,spin:2.2,coreColor:"#e8f4ff",armColor:"#68b2ff",hiiColor:"#ff6eb4",seed:1403,coreScale:1.35}),[[-4.3,-1.5,2.2,.65,"#9ed4ff"],[-1.7,-1.65,2.5,.45,"#b6dcff"],[2.1,2.2,-2.2,.55,"#ffe0b3"],[4.4,2.1,-.9,.48,"#ffd4a3"],[-.4,2.5,-3.2,.72,"#a3beff"],[-5.2,1.9,-2.5,.62,"#d1b5ff"],[.5,-2.9,-2.6,.58,"#8ec9ff"],[6.1,.4,-3.5,.78,"#ffdba8"]].forEach(([c,l,h,u,p],f)=>{n({pos:[c,l,h],rot:[e()*2,e()*2,e()*2],count:680,radius:u,arms:2,spin:1.4,coreColor:p,armColor:p,hiiColor:"#ffffff",seed:1450+f,coreScale:u*1.6})});const s=new fe([new S(-2.8,-.4,1.2),new S(.1,.8,.2),new S(3.2,1.15,-1.6)]),r=new Float32Array(340*3);for(let c=0;c<340;c++){const l=e(),h=s.getPoint(l),u=.35+Math.sin(l*Math.PI)*.45;r[c*3]=h.x+(e()-.5)*u,r[c*3+1]=h.y+(e()-.5)*u,r[c*3+2]=h.z+(e()-.5)*u}const a=new ne;a.setAttribute("position",new Wt(r,3));const o=new fn({size:.085,map:i.glowTex,color:"#9bc4ff",transparent:!0,opacity:.32,blending:Ut,depthWrite:!1});return o.userData.baseOpacity=.32,t.add(new $e(a,o)),{group:t,anchorToNext:new S(-3.8,1.2,1.6),scaleRatioToNext:.18,update(c,l,h,u){t.rotation.y=c*.032,Ue(t,h,u,c)}}}function ov(i){const t=new At,e=Be(2020),n=new S(.45,-.15,0),s=140,r=[],a=[],o=[],c=new pt("#ffe0a3"),l=new pt("#ff7b6b"),h=new pt("#66b5ff"),u=new pt("#b68cff"),p=new pt;for(let O=0;O<s;O++){const Z=O%4,B=Z/4*Math.PI*2+(e()-.5)*1.15,J=(e()-.5)*1.15,$=5.4+e()*5.6,ot=new S(Math.cos(B)*Math.cos(J)*$,Math.sin(J)*$*.68,Math.sin(B)*Math.cos(J)*$),yt=ot.clone().lerp(n,.36).add(new S((e()-.5)*2.2,(e()-.5)*1.5,(e()-.5)*2.2)),Ot=ot.clone().lerp(n,.72).add(new S((e()-.5)*1,(e()-.5)*.8,(e()-.5)*1)),z=n.clone().add(new S((e()-.5)*.45,(e()-.5)*.45,(e()-.5)*.45)),F=new fe([ot,yt,Ot,z]);r.push(F);const G=F.getPoints(24);for(let W=0;W<G.length-1;W++){const K=W/(G.length-1);a.push(G[W].x,G[W].y,G[W].z,G[W+1].x,G[W+1].y,G[W+1].z),p.copy(Z%2===0?h:u).lerp(l,Math.min(1,K*1.35)).lerp(c,Math.max(0,(K-.55)*2.1)),o.push(p.r,p.g,p.b,p.r,p.g,p.b)}}const f=new ne;f.setAttribute("position",new ee(a,3)),f.setAttribute("color",new ee(o,3));const g=new us({vertexColors:!0,transparent:!0,opacity:.44,blending:Ut});g.userData.baseOpacity=.44,t.add(new So(f,g));const v=32e3,m=new Float32Array(v*3),d=new Float32Array(v*3),x=new Float32Array(v),M=new Float32Array(v),_=new Float32Array(v);for(let O=0;O<v;O++){const Z=r[O%r.length],B=Math.pow(e(),.88),J=Z.getPoint(B),$=(1-B*.6)*.54;m[O*3]=J.x+(e()-.5)*$,m[O*3+1]=J.y+(e()-.5)*$,m[O*3+2]=J.z+(e()-.5)*$,p.copy(O%3===0?u:h).lerp(l,Math.min(1,B*1.4)).lerp(c,Math.max(0,(B-.55)*2.2)),d[O*3]=p.r,d[O*3+1]=p.g,d[O*3+2]=p.b,x[O]=.1+Math.pow(e(),1.9)*.24,M[O]=.01,_[O]=e()*Math.PI*2}const C=new ne;C.setAttribute("position",new Wt(m,3)),C.setAttribute("color",new Wt(d,3)),C.setAttribute("aSize",new Wt(x,1)),C.setAttribute("aSpeed",new Wt(M,1)),C.setAttribute("aPhase",new Wt(_,1)),t.add(new $e(C,Qr(i.glowTex,1.32)));const E=ks(128,"spiral2"),w=ks(128,"elliptical"),A=new Ye(1,1),b=["#ffe3b5","#9ed4ff","#d4b2ff","#ffbedc"];for(let O=0;O<110;O++){const B=r[O%r.length].getPoint(.12+e()*.78),J=new le({map:O%3===0?w:E,color:b[O%b.length],transparent:!0,opacity:.78,blending:Ut,depthWrite:!1,side:_e});J.userData.baseOpacity=.78;const $=new N(A,J);$.position.copy(B).add(new S((e()-.5)*.4,(e()-.5)*.4,(e()-.5)*.4)),$.rotation.set(e()*Math.PI,e()*Math.PI,e()*Math.PI);const ot=.28+e()*.48;$.scale.set(ot,ot*.75,1),t.add($)}const y=new N(new It(10.8,36,36),sn("#161b42","#709eff",3.4,.025));y.scale.set(1.15,.78,1.05),t.add(y);const P=new me(new de({map:i.glowTex,color:"#ffc27a",transparent:!0,blending:Ut,depthWrite:!1,opacity:.48}));P.material.userData.baseOpacity=.48,P.position.copy(n),P.scale.set(4.2,4.2,1),t.add(P);const I=new N(new Un(.24,.31,32),new le({color:"#8ce0ff",transparent:!0,opacity:.82,side:_e,blending:Ut,depthWrite:!1}));I.material.userData.baseOpacity=.82,I.position.set(-3.8,1.2,1.6),t.add(I);const U=Io("Grupo Local","Via Láctea · Andrômeda","#8ce0ff");U.position.set(-3.8,1.85,1.6),U.scale.set(2.8,.74,1),t.add(U);const V=Io("Grande Atrator","Núcleo de Laniakea","#ffd29c");V.position.set(.45,.95,.4),V.scale.set(2.8,.74,1),t.add(V);const X=[];for(let O=0;O<64;O++){const Z=new me(new de({map:i.glowTex,color:O%2===0?"#ffe0a8":"#a8d8ff",transparent:!0,blending:Ut,depthWrite:!1,opacity:.78}));Z.material.userData.baseOpacity=.78,Z.scale.set(.36,.36,1),Z.userData={curve:r[O%r.length],phase:e(),speed:.085+e()*.065},X.push(Z),t.add(Z)}return{group:t,anchorToNext:new S(0,0,0),scaleRatioToNext:.22,update(O,Z,B,J){t.rotation.y=O*.026,I.lookAt(0,3.6,14.8),X.forEach($=>{const ot=($.userData.phase+O*$.userData.speed)%1;$.position.copy($.userData.curve.getPoint(ot))}),Ue(t,B,J,O)}}}function cv(i){const t=new At,e=Be(1515),n=[new S(0,0,0)],s=Math.PI*(3-Math.sqrt(5));for(let w=1;w<56;w++){const A=1-w/55*2,b=Math.sqrt(Math.max(0,1-A*A)),y=s*w+(e()-.5)*.45,P=3.4+Math.pow(e(),.72)*9.6;n.push(new S(P*Math.cos(y)*b*1.12,P*A*.94,P*Math.sin(y)*b*1.12))}const r=[];for(let w=0;w<n.length;w++)for(let A=w+1;A<n.length;A++)if(n[w].distanceTo(n[A])<5.6&&r.length<165){const y=n[w].clone().add(n[A]).multiplyScalar(.5);y.add(new S((e()-.5)*1.5,(e()-.5)*1.5,(e()-.5)*1.5)),r.push({curve:new fe([n[w],y,n[A]])})}const a=Ei(91,128),o=["#634ee6","#3d76e8","#9c54e0","#d16eb8","#d99a5c"];for(let w=0;w<Math.min(r.length,95);w++){const A=r[w].curve;for(let b=1;b<=3;b++){const y=A.getPoint(b/4),P=new de({map:a,color:o[(w+b)%o.length],transparent:!0,opacity:.1,blending:Ut,depthWrite:!1,rotation:e()*Math.PI*2});P.userData.baseOpacity=.1;const I=new me(P);I.position.copy(y);const U=2.1+e()*1.9;I.scale.set(U,U,1),t.add(I)}}const c=38e3,l=new Float32Array(c*3),h=new Float32Array(c*3),u=new Float32Array(c),p=new Float32Array(c),f=new Float32Array(c),g=new pt("#ffe2ad"),v=new pt("#bc99ff"),m=new pt("#5cb0ff"),d=new pt("#f278ca"),x=new pt;for(let w=0;w<c;w++){const A=new S;if(w<c*.25){const b=n[w%n.length],y=Math.pow(e(),1.65)*1.6,P=e()*Math.PI*2,I=Math.acos(2*e()-1);A.set(b.x+y*Math.sin(I)*Math.cos(P),b.y+y*Math.cos(I),b.z+y*Math.sin(I)*Math.sin(P)),x.copy(g).lerp(v,e()*.48),u[w]=.14+e()*.26}else if(r.length>0){const b=r[w%r.length],y=e(),P=b.curve.getPoint(y),I=.22+Math.sin(y*Math.PI)*.62,U=Math.pow(e(),1.3)*I,V=e()*Math.PI*2,X=Math.acos(2*e()-1);A.set(P.x+U*Math.sin(X)*Math.cos(V),P.y+U*Math.cos(X),P.z+U*Math.sin(X)*Math.sin(V)),e()<.14?x.copy(d):x.copy(v).lerp(m,e()),u[w]=.09+Math.pow(e(),1.9)*.22}l[w*3]=A.x,l[w*3+1]=A.y,l[w*3+2]=A.z,h[w*3]=x.r,h[w*3+1]=x.g,h[w*3+2]=x.b,p[w]=.007,f[w]=e()*Math.PI*2}const M=new ne;M.setAttribute("position",new Wt(l,3)),M.setAttribute("color",new Wt(h,3)),M.setAttribute("aSize",new Wt(u,1)),M.setAttribute("aSpeed",new Wt(p,1)),M.setAttribute("aPhase",new Wt(f,1)),t.add(new $e(M,Qr(i.glowTex,1.08)));const _=[ks(128,"spiral2"),ks(128,"spiral4"),ks(128,"elliptical")],C=new Ye(1,1),E=["#ffe3b8","#a8d4ff","#d5b3ff","#ffd0e8","#ffffff"];for(let w=0;w<320;w++){let A;w<n.length?A=n[w].clone().add(new S((e()-.5)*.6,(e()-.5)*.6,(e()-.5)*.6)):A=r[w%r.length].curve.getPoint(.12+e()*.76).add(new S((e()-.5)*1.15,(e()-.5)*1.15,(e()-.5)*1.15));const b=new le({map:_[w%_.length],color:E[w%E.length],transparent:!0,opacity:.84,blending:Ut,depthWrite:!1,side:_e});b.userData.baseOpacity=.84;const y=new N(C,b);y.position.copy(A),y.rotation.set(e()*Math.PI,e()*Math.PI,e()*Math.PI);const P=.34+Math.pow(e(),1.4)*.88;y.scale.set(P,P*(.62+e()*.38),1),t.add(y)}return n.slice(0,18).forEach((w,A)=>{const b=new me(new de({map:i.glowTex,color:A===0?"#ffd89e":A%2===0?"#9c8aff":"#72b8ff",transparent:!0,blending:Ut,depthWrite:!1,opacity:A===0?.38:.22}));b.material.userData.baseOpacity=b.material.opacity,b.position.copy(w);const y=A===0?3.6:2.2+e()*1.5;b.scale.set(y,y,1),t.add(b)}),t.add(new N(new It(14.8,56,56),Bg())),{group:t,anchorToNext:new S(0,0,0),update(w,A,b,y){t.rotation.y=w*.02,t.rotation.x=Math.sin(w*.07)*.05,Ue(t,b,y,w)}}}function Is(i,t,e){const n=Math.max(0,Math.min(1,(e-i)/(t-i)));return n*n*n*(n*(n*6-15)+10)}const lv=new S(0,0,0);class hv{constructor(t,e={}){this.canvas=t,this.callbacks=e,this.time=0,this.targetTime=0,this.prevTime=0,this.timeVelocity=0,this.playing=!1,this.playRate=1,this.elapsed=0,this.orbitYaw=0,this.orbitPitch=0,this.targetOrbitYaw=0,this.targetOrbitPitch=0,this.magnified=!1,this.zoomScale=1,this.targetZoomScale=1,this.inspectedNucleon=null,this.inspectedTarget=new S,this.flying=!1,this.flyPos=new S,this.flyYaw=0,this.flyPitch=0,this.keys={},this.stickInput={x:0,y:0},this.pulseLevel=0,this.pulseWaveAge=99,this.isDragging=!1,this.pointerDownPos={x:0,y:0},this.lastPointer={x:0,y:0},this.lastClickTime=0,this._initRenderer(),this._initLightingAndBackdrop(),this._initCameraSplines(),this._initWarpDust(),this._initScenes(),this._initPulseWave(),this._initEvents(),this.clock=new ih,this._bgColorA=new pt,this._bgColorB=new pt,this._accentA=new pt,this._accentB=new pt,this._camPosCur=new S(0,.35,7.2),this._camTargetCur=new S(0,0,0),this._tmpAnchor=new S,this.activeChapterIndex=0,this._animate()}_initRenderer(){const t=window.innerWidth,e=window.innerHeight;this.scene=new Tc,this.scene.background=new pt("#05060b"),this.scene.fog=new Wo("#05060b",.008),this.camera=new un(44,t/e,.12,360),this.camera.position.set(0,.35,7.2),this.renderer=new gg({canvas:this.canvas,antialias:!0,logarithmicDepthBuffer:!0,powerPreference:"high-performance"}),this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.toneMapping=Sl,this.renderer.toneMappingExposure=1.08,this.renderer.outputColorSpace=Le,this._initEnvironmentIBL(),this.composer=new yg(this.renderer),this.composer.addPass(new wg(this.scene,this.camera)),this.bloomPass=new ps(new rt(t,e),.62,.42,.56),this.composer.addPass(this.bloomPass),this.cinematicPass=new hh(Vg),this.composer.addPass(this.cinematicPass)}_initEnvironmentIBL(){const t=new Po(this.renderer);t.compileEquirectangularShader();const e=new Tc;e.background=new pt("#070b14");const n=new N(new Ye(18,12),new le({color:new pt("#ffe8cc").multiplyScalar(2.4),side:_e}));n.position.set(14,10,12),n.lookAt(0,0,0),e.add(n);const s=new N(new Ye(20,10),new le({color:new pt("#66bfff").multiplyScalar(1.8),side:_e}));s.position.set(-15,4,-12),s.lookAt(0,0,0),e.add(s);const r=new N(new Ye(16,6),new le({color:new pt("#a696ff").multiplyScalar(1.2),side:_e}));r.position.set(0,18,-4),r.lookAt(0,0,0),e.add(r);const a=new N(new Ye(22,22),new le({color:new pt("#382624").multiplyScalar(.9),side:_e}));a.position.set(0,-16,0),a.lookAt(0,0,0),e.add(a),this.envRenderTarget=t.fromScene(e,.04),this.scene.environment=this.envRenderTarget.texture,t.dispose()}_initLightingAndBackdrop(){this.hemiLight=new Cd("#b5d6ff","#1c1824",.85),this.scene.add(this.hemiLight),this.keyLight=new Wc("#fff4e3",2.2),this.keyLight.position.set(12,8,10),this.scene.add(this.keyLight),this.rimLight=new Wc("#6cb8ff",1.2),this.rimLight.position.set(-10,-4,-12),this.scene.add(this.rimLight);const t=new rs("#ffaa66",.85,45);t.position.set(-6,5,8),this.scene.add(t),this.shared={glowTex:Eg(128,2.5,.9),diffractionTex:Ag(128),organicBumpTex:Rg(256),earthTex:Dg(1024,512),moonTex:Ig(384,192)};const e=Be(4242),n=3400,s=new Float32Array(n*3),r=new Float32Array(n*3),a=[new pt("#ffffff"),new pt("#cfe4ff"),new pt("#ffe5c4"),new pt("#b8ccff")];for(let c=0;c<n;c++){const l=72+e()*90,h=e()*Math.PI*2,u=Math.acos(2*e()-1);s[c*3]=l*Math.sin(u)*Math.cos(h),s[c*3+1]=l*Math.cos(u),s[c*3+2]=l*Math.sin(u)*Math.sin(h);const p=a[Math.floor(e()*a.length)];r[c*3]=p.r,r[c*3+1]=p.g,r[c*3+2]=p.b}const o=new ne;o.setAttribute("position",new Wt(s,3)),o.setAttribute("color",new Wt(r,3)),this.bgStarMat=new fn({size:.72,map:this.shared.glowTex,vertexColors:!0,transparent:!0,opacity:.1,blending:Ut,depthWrite:!1}),this.bgStars=new $e(o,this.bgStarMat),this.scene.add(this.bgStars)}_initCameraSplines(){const t=Te.map(n=>new S(...n.camPos)),e=Te.map(n=>new S(...n.camTarget));this.camPosSpline=new fe(t,!1,"centripetal",.5),this.camTgtSpline=new fe(e,!1,"centripetal",.5)}_initWarpDust(){const t=Be(7777),e=380,n=new Float32Array(e*3);for(let s=0;s<e;s++){const r=2.6+t()*14,a=t()*Math.PI*2;n[s*3]=Math.cos(a)*r,n[s*3+1]=Math.sin(a)*r*.75,n[s*3+2]=(t()-.5)*30}this.warpGeo=new ne,this.warpGeo.setAttribute("position",new Wt(n,3)),this.warpMat=new fn({size:.13,map:this.shared.glowTex,color:"#ffdcb0",transparent:!0,opacity:0,blending:Ut,depthWrite:!1}),this.warpDust=new $e(this.warpGeo,this.warpMat),this.scene.add(this.warpDust)}_initScenes(){const t=[kg,Gg,Hg,Wg,Xg,qg,Yg,Zg,jg,$g,Jg,Kg,Qg,tv,ev,nv,iv,sv,rv,av,ov,cv];this.scaleScenes=t.map(e=>{const n=e(this.shared);return n.group.visible=!1,this.scene.add(n.group),n})}_initPulseWave(){this.pulseMat=zg(),this.pulseSphere=new N(new It(1,36,36),this.pulseMat),this.pulseSphere.visible=!1,this.scene.add(this.pulseSphere)}_initEvents(){this.raycaster=new Id,this.pointerNdc=new rt,window.addEventListener("resize",()=>this.onResize()),this.canvas.addEventListener("pointerdown",n=>{this.isDragging=!0,this.pointerDownPos.x=n.clientX,this.pointerDownPos.y=n.clientY,this.lastPointer.x=n.clientX,this.lastPointer.y=n.clientY,this.canvas.setPointerCapture(n.pointerId)}),this.canvas.addEventListener("pointermove",n=>{if(!this.isDragging)return;const s=n.clientX-this.lastPointer.x,r=n.clientY-this.lastPointer.y;this.lastPointer.x=n.clientX,this.lastPointer.y=n.clientY,this.flying?(this.flyYaw-=s*.0042,this.flyPitch=Math.max(-1.35,Math.min(1.35,this.flyPitch-r*.0042))):(this.targetOrbitYaw-=s*.0055,this.targetOrbitPitch=Math.max(-1.15,Math.min(1.15,this.targetOrbitPitch+r*.0055)),(Math.abs(this.targetOrbitYaw)>.08||Math.abs(this.targetOrbitPitch)>.08)&&this._notifyViewModified())});const t=n=>{if(!this.isDragging)return;this.isDragging=!1;try{this.canvas.releasePointerCapture(n.pointerId)}catch{}if(Math.hypot(n.clientX-this.pointerDownPos.x,n.clientY-this.pointerDownPos.y)<7&&!this.flying){const r=performance.now(),a=r-this.lastClickTime<320;this.lastClickTime=r,a?this.toggleMagnify():this._tryRaycastNucleon(n.clientX,n.clientY)}};this.canvas.addEventListener("pointerup",t),this.canvas.addEventListener("pointercancel",t),window.addEventListener("wheel",n=>{if(this.flying||n.target.closest(".modal-card, #chapters"))return;n.preventDefault(),this.playing=!1,this.clearInspection();const s=n.deltaY*.0072;this.targetTime=Math.max(0,Math.min(hn,this.targetTime+s)),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)},{passive:!1});let e=null;this.canvas.addEventListener("touchmove",n=>{if(n.touches.length===2&&!this.flying){n.preventDefault();const s=n.touches[0].clientX-n.touches[1].clientX,r=n.touches[0].clientY-n.touches[1].clientY,a=Math.hypot(s,r);if(e!==null){const o=(e-a)*.025;this.playing=!1,this.targetTime=Math.max(0,Math.min(hn,this.targetTime+o)),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)}e=a}},{passive:!1}),this.canvas.addEventListener("touchend",()=>{e=null}),window.addEventListener("keydown",n=>{this.keys[n.code]=!0}),window.addEventListener("keyup",n=>{this.keys[n.code]=!1})}_tryRaycastNucleon(t,e){const n=Te[this.activeChapterIndex];if(!n||!n.inspectNucleons)return;const s=this.scaleScenes[this.activeChapterIndex];if(!s||!s.interactiveObjects)return;const r=this.canvas.getBoundingClientRect();this.pointerNdc.x=(t-r.left)/r.width*2-1,this.pointerNdc.y=-((e-r.top)/r.height)*2+1,this.raycaster.setFromCamera(this.pointerNdc,this.camera);const a=this.raycaster.intersectObjects(s.interactiveObjects,!1);if(a.length>0){const o=a[0].object;this.inspectedNucleon=o,this.magnified=!0,this.targetZoomScale=.44,this.playing=!1,this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1),this.callbacks.onNucleonInspect&&this.callbacks.onNucleonInspect(o.userData.nucleon),this._notifyViewModified()}}_notifyViewModified(){if(this.callbacks.onViewModified){const t=this.magnified||this.inspectedNucleon!==null||Math.abs(this.targetOrbitYaw)>.08||Math.abs(this.targetOrbitPitch)>.08;this.callbacks.onViewModified(t)}}toggleMagnify(){this.magnified=!this.magnified,this.targetZoomScale=this.magnified?.56:1,this.magnified||this.clearInspection(),this._notifyViewModified()}clearInspection(){this.inspectedNucleon&&(this.inspectedNucleon=null,this.callbacks.onNucleonInspect&&this.callbacks.onNucleonInspect(null))}resetView(){this.targetOrbitYaw=0,this.targetOrbitPitch=0,this.magnified=!1,this.targetZoomScale=1,this.clearInspection(),this._notifyViewModified()}setPlaying(t){t&&this.time>=hn-.05&&(this.time=0,this.targetTime=0),this.playing=t,t&&this.clearInspection()}setTime(t,e=!1){const n=Math.max(0,Math.min(hn,t));this.targetTime=n,e&&(this.time=n),this.clearInspection()}triggerPulse(){this.pulseLevel=1,this.pulseWaveAge=0;const t=Te[this.activeChapterIndex];this.pulseMat.uniforms.uColor.value.set(t?t.accentColor:"#ffd29c"),this.pulseSphere.visible=!0,this.pulseSphere.scale.setScalar(.35)}enterFlightMode(){this.playing=!1,this.flying=!0,this.flyPos.copy(this.camera.position);const t=new S;this.camera.getWorldDirection(t),this.flyYaw=Math.atan2(-t.x,-t.z),this.flyPitch=Math.asin(Math.max(-.98,Math.min(.98,t.y))),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)}exitFlightMode(){this.flying=!1,this.stickInput.x=0,this.stickInput.y=0,this.resetView()}setStickInput(t,e){this.stickInput.x=t,this.stickInput.y=e}onResize(){const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e),this.composer.setSize(t,e)}_updateWarpDust(t,e,n){const s=Math.abs(this.timeVelocity),r=this.flying?0:Math.min(.36,s*.12+e*.09);if(this.warpMat.opacity+=(r-this.warpMat.opacity)*Math.min(1,t*6),this.warpMat.color.copy(n),this.warpMat.opacity>.005){const a=this.warpGeo.attributes.position,o=(this.timeVelocity*3.4+(this.playing?1.2:0))*t;for(let c=0;c<a.count;c++){let l=a.getZ(c)-o;l<-15?l+=30:l>15&&(l-=30),a.setZ(c,l)}a.needsUpdate=!0}}_narratedRate(t){const e=this.callbacks.getNarrationRemaining?.()||0,n=Te[this.activeChapterIndex].time;let s=1;return e>0&&this.targetTime>=n&&(s=Math.max(0,Math.min(1,(n+1.6-this.targetTime)/e))),this.playRate+=(s-this.playRate)*Math.min(1,t*5),this.playRate}_updateTimelineScenes(t){this.playing&&!this.flying&&(this.targetTime+=t*this._narratedRate(t),this.targetTime>=hn&&(this.targetTime=hn,this.playing=!1,this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1))),this.prevTime=this.time,this.time+=(this.targetTime-this.time)*Math.min(1,t*7.2);const e=t>1e-4?(this.time-this.prevTime)/t:0;this.timeVelocity+=(e-this.timeVelocity)*Math.min(1,t*8);const n=Qo(this.time),s=n<Te.length-1,r=Te[n],a=s?Te[n+1]:r,o=s?a.time-r.time:Math.max(.1,hn-r.time),c=Math.max(0,Math.min(1,(this.time-r.time)/o)),l=.28,h=s?Is(l,1,c):0,u=Math.sin(h*Math.PI),p=Math.min(.55,Math.abs(this.timeVelocity)*.14),f=this.flying?0:Math.min(.9,u*.48+p*.45),g=this.cinematicPass.uniforms.uTransition.value;this.cinematicPass.uniforms.uTransition.value=g+(f-g)*Math.min(1,t*8);const v=h>.52&&s?n+1:n;v!==this.activeChapterIndex&&(this.activeChapterIndex=v,this.clearInspection(),this.callbacks.onChapterChange&&this.callbacks.onChapterChange(v));const m=this.scaleScenes[n],d=s?this.scaleScenes[n+1]:null,x=1.05-.05*Is(0,l,c),M=m.scaleRatioToNext||.2,_=s?x*Math.pow(1/M,1-h):1,C=s?_*M:x;if(s&&h>5e-4&&d){d.group.visible=!0,d.group.scale.setScalar(_);const E=Is(.1,.52,h);d.update(this.elapsed,0,E,this.pulseLevel)}for(let E=0;E<this.scaleScenes.length;E++){if(s&&E===n+1&&h>5e-4)continue;const w=this.scaleScenes[E];if(E===n){if(w.group.visible=!0,w.group.scale.setScalar(C),s&&h>5e-4&&d){typeof d.getIncomingAnchor=="function"?d.getIncomingAnchor(this._tmpAnchor):this._tmpAnchor.copy(w.anchorToNext||lv),this._tmpAnchor.applyQuaternion(d.group.quaternion).multiplyScalar(_);const b=Is(.05,.95,h);d.group.position.copy(this._tmpAnchor).multiplyScalar(-(1-b)),w.group.position.copy(this._tmpAnchor).multiplyScalar(b)}else w.group.position.set(0,0,0);const A=1-Is(.44,.86,h);w.update(this.elapsed,c,A,this.pulseLevel)}else w.group.visible=!1}if(this._bgColorA.set(r.bg),this._bgColorB.set(a.bg),this.scene.background.copy(this._bgColorA).lerp(this._bgColorB,h),this.scene.fog.color.copy(this.scene.background),this.scene.fog.density=.006+u*.011,this._accentA.set(r.accentColor),this._accentB.set(a.accentColor),this._accentA.lerp(this._accentB,h),this.rimLight.color.lerp(this._accentA,Math.min(1,t*3)),this.bgStarMat.opacity=r.starOpacity+(a.starOpacity-r.starOpacity)*h,this.bloomPass.strength=r.bloom+(a.bloom-r.bloom)*h,this._updateWarpDust(t,u,this._accentA),this.flying){const E=5.4*t,w=new S(-Math.sin(this.flyYaw)*Math.cos(this.flyPitch),Math.sin(this.flyPitch),-Math.cos(this.flyYaw)*Math.cos(this.flyPitch)).normalize(),A=new S().crossVectors(w,new S(0,1,0)).normalize();let b=-this.stickInput.y,y=this.stickInput.x;(this.keys.KeyW||this.keys.ArrowUp)&&(b+=1),(this.keys.KeyS||this.keys.ArrowDown)&&(b-=1),(this.keys.KeyD||this.keys.ArrowRight)&&(y+=1),(this.keys.KeyA||this.keys.ArrowLeft)&&(y-=1),this.flyPos.addScaledVector(w,b*E),this.flyPos.addScaledVector(A,y*E),(this.keys.KeyE||this.keys.Space)&&(this.flyPos.y+=E*.7),(this.keys.KeyQ||this.keys.ShiftLeft)&&(this.flyPos.y-=E*.7),this.flyPos.length()>26&&this.flyPos.setLength(26),this.camera.position.lerp(this.flyPos,Math.min(1,t*9)),this.camera.lookAt(this.camera.position.clone().add(w))}else{this.orbitYaw+=(this.targetOrbitYaw-this.orbitYaw)*Math.min(1,t*7),this.orbitPitch+=(this.targetOrbitPitch-this.orbitPitch)*Math.min(1,t*7),this.zoomScale+=(this.targetZoomScale-this.zoomScale)*Math.min(1,t*6);const E=Math.max(0,Math.min(1,(n+h)/(Te.length-1))),w=this.camPosSpline.getPoint(E),A=this.camTgtSpline.getPoint(E),b=Math.sin(this.elapsed*.18)*.06,y=w.length()*this.zoomScale,P=Math.atan2(w.x,w.z)+b+this.orbitYaw,I=Math.asin(Math.max(-.92,Math.min(.92,w.y/w.length()))),U=Math.max(-1.25,Math.min(1.25,I+this.orbitPitch)),V=new S(y*Math.cos(U)*Math.sin(P),y*Math.sin(U),y*Math.cos(U)*Math.cos(P));this.inspectedNucleon&&(this.inspectedNucleon.getWorldPosition(this.inspectedTarget),A.copy(this.inspectedTarget),V.add(this.inspectedTarget)),this._camPosCur.lerp(V,Math.min(1,t*6.5)),this._camTargetCur.lerp(A,Math.min(1,t*6.5)),this.camera.position.copy(this._camPosCur),this.camera.lookAt(this._camTargetCur);const X=u*2.8+Math.min(2.4,Math.abs(this.timeVelocity)*.45),O=r.fov+(a.fov-r.fov)*h+X;Math.abs(this.camera.fov-O)>.02&&(this.camera.fov+=(O-this.camera.fov)*Math.min(1,t*5),this.camera.updateProjectionMatrix())}this.callbacks.onTimeUpdate&&this.callbacks.onTimeUpdate(this.time)}_updatePulse(t){if(this.pulseLevel>.001&&(this.pulseLevel=Math.max(0,this.pulseLevel-t*1.15)),this.pulseWaveAge<1.6){this.pulseWaveAge+=t;const e=this.pulseWaveAge/1.6,n=.4+Math.pow(e,.75)*9.5;this.pulseSphere.scale.setScalar(n),this.pulseMat.uniforms.uOpacity.value=Math.sin(e*Math.PI)*(1-e)*.85}else this.pulseSphere.visible&&(this.pulseSphere.visible=!1)}_animate(){requestAnimationFrame(()=>this._animate());const t=Math.min(this.clock.getDelta(),.05);this.elapsed+=t,this.bgStars.rotation.y=this.elapsed*.006,this.cinematicPass.uniforms.uTime.value=this.elapsed,this._updatePulse(t),this._updateTimelineScenes(t),this.composer.render()}}class uv{constructor(){this.ctx=null,this.masterGain=null,this.filter=null,this.oscLow=null,this.oscMid=null,this.oscHigh=null,this.shimmerGain=null,this.enabled=!1,this.ducked=!1,this.initialized=!1}init(){if(this.initialized)return;const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=0,this.filter=this.ctx.createBiquadFilter(),this.filter.type="lowpass",this.filter.frequency.value=600,this.filter.Q.value=1.4,this.oscLow=this.ctx.createOscillator(),this.oscLow.type="sine",this.oscLow.frequency.value=55;const e=this.ctx.createGain();e.gain.value=.24,this.oscMid=this.ctx.createOscillator(),this.oscMid.type="triangle",this.oscMid.frequency.value=110;const n=this.ctx.createGain();n.gain.value=.1,this.oscHigh=this.ctx.createOscillator(),this.oscHigh.type="sine",this.oscHigh.frequency.value=330,this.shimmerGain=this.ctx.createGain(),this.shimmerGain.gain.value=.05;const s=this.ctx.createOscillator();s.type="sine",s.frequency.value=.14;const r=this.ctx.createGain();r.gain.value=110,s.connect(r),r.connect(this.filter.frequency),this.oscLow.connect(e),this.oscMid.connect(n),this.oscHigh.connect(this.shimmerGain),e.connect(this.filter),n.connect(this.filter),this.shimmerGain.connect(this.filter),this.filter.connect(this.masterGain),this.masterGain.connect(this.ctx.destination),this.oscLow.start(),this.oscMid.start(),this.oscHigh.start(),s.start(),this.initialized=!0}toggle(){return this.initialized||this.init(),this.ctx?(this.ctx.state==="suspended"&&this.ctx.resume(),this.enabled=!this.enabled,this._mix(),this.enabled):!1}setDucked(t){this.ducked=t,this._mix()}_mix(){if(!this.ctx)return;const t=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(t),this.masterGain.gain.setTargetAtTime(this.enabled?this.ducked?.19:.45:0,t,.35)}updateScale(t){if(!this.initialized||!this.enabled||!this.ctx)return;const e=Math.max(0,Math.min(1,(t+18)/44)),n=this.ctx.currentTime,s=73.42*(1-e*.45);this.oscLow.frequency.setTargetAtTime(s,n,.3),this.oscMid.frequency.setTargetAtTime(s*1.498,n,.3),this.oscHigh.frequency.setTargetAtTime(s*(4+(1-e)*2),n,.3);const r=320+(1-e)*950;this.filter.frequency.setTargetAtTime(r,n,.3),this.shimmerGain.gain.setTargetAtTime(.02+(1-e)*.055,n,.3)}playPulse(t=1){if(!this.initialized||!this.enabled||!this.ctx)return;const e=this.ctx.currentTime,n=this.ctx.createOscillator(),s=this.ctx.createGain();n.type="sine",n.frequency.setValueAtTime(520*t,e),n.frequency.exponentialRampToValueAtTime(140*t,e+.9),s.gain.setValueAtTime(.18,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.95),n.connect(s),s.connect(this.masterGain),n.start(e),n.stop(e+1)}}const dv=1797860677,fv={quark:[7.17,[.11,.5,2.17,2.31,2.74,3.39,4.08,4.24,4.99,5.37,5.51,5.98,6.55,6.7]],proton:[8.2,[.11,.9,1.02,1.17,2.75,3.2,3.66,4.03,4.09,4.27,4.69,4.96,5.79,5.97,6.65,7.43,7.56]],nucleus:[10.39,[.11,.66,.78,2.96,3.42,3.88,4.03,4.36,4.73,5.31,5.58,6.04,6.58,8.2,8.59,8.71,8.84,9.39,9.6]],atom:[7.98,[.11,.66,.79,2.54,3.07,3.69,4.18,4.24,5.12,5.21,5.77,5.91,6.12,6.71,6.89,7.32,7.49]],nucleotide:[11.68,[.11,.39,.54,1.03,1.23,1.75,1.85,3.65,4.17,4.27,5.25,6.04,6.12,6.88,7.37,7.68,8.51,8.59,9.11,9.18,9.6,10.12,10.33,10.86,10.97]],dna:[9.54,[.11,.69,1.2,1.34,3.08,3.69,3.82,4.17,4.27,4.7,5.49,5.61,6.06,6.4,7.25,7.41,8.14,8.18,8.93,9.11]],chromatin:[9.69,[.11,.93,1,3.08,3.27,3.74,3.88,4.33,5.01,5.12,5.51,5.64,6.09,6.71,6.82,7.38,7.62,8.04,8.51,8.63,9.06]],cell:[9.66,[.11,.87,2.46,2.6,3.14,3.54,3.6,4.66,5.33,5.51,6.65,7.44,7.56,8.02,8.08,8.56,8.69]],bloodstream:[9.75,[.11,.78,.87,2.69,3.38,3.48,4.02,4.08,4.76,5.39,6.21,6.85,7.32,7.57,8.1,8.56,8.74,8.88]],vascular_hand:[9.4,[.11,.51,1.17,1.24,1.54,3.11,3.72,3.82,4.52,5.33,5.43,5.95,6.13,6.53,7.23,7.83,8.15,8.47,8.62,8.88]],human:[8.9,[.11,.76,2.34,2.53,3.41,3.71,3.82,4.12,4.75,5.03,5.12,5.36,6.24,6.24,6.37,6.8,7.22,7.43,7.49,7.98,8.05,8.12]],mountain_valley:[10.1,[.11,.57,.63,1.31,2.95,3.14,3.51,4.11,4.21,4.63,4.69,4.87,5.67,5.76,6.35,7.37,8.04,8.15,8.81,8.96,9.12,9.43]],low_orbit:[12.02,[.11,.66,1.17,1.21,1.73,3.53,3.68,4.57,5.21,5.76,5.97,7.1,7.19,7.72,8.33,8.9,9.23,9.29,10.01,10.18,10.62,10.71,11.24]],earth:[10.12,[.11,.72,2.28,2.38,3.11,3.51,4.06,4.2,4.6,5.49,6.59,7.13,7.25,8.1,8.62,8.68,9.27]],earth_moon:[9.32,[.11,.82,2.71,2.93,3.42,3.6,4.9,5.71,6.09,6.46,7.01,7.14,7.35,8.04,8.62,8.76]],solar_system:[9.33,[.11,.84,2.38,2.8,3.87,4.29,4.42,5.37,5.98,6.09,6.73,6.88,7.44,7.69,8.21,8.33,8.76,8.93]],interstellar:[9.82,[.11,.97,2.77,2.93,3.29,3.82,4.27,4.51,5.06,5.34,5.68,6.68,7.07,7.22,7.56,7.66,7.99,8.07,8.53,9.32]],nebula:[9.87,[.11,.94,2.49,2.66,3.36,3.93,4.57,5.06,5.25,5.7,6.31,6.44,6.76,7.49,7.54,8.07,8.39,8.84,9.32]],milky_way:[7.69,[.11,.44,2.1,2.51,2.68,3.02,3.56,3.65,4.21,4.54,4.64,5.09,5.77,5.94,6.38,6.53,6.99]],local_group:[12.25,[.11,.54,1.02,1.12,3.07,3.41,4.26,5.28,6.5,7.5,8.54,8.68,9.23,9.33,9.99,10.64,11.22,11.47]],laniakea:[8.96,[.11,1.37,3.21,3.6,3.84,4.58,5,5.07,5.42,6.35,7.14,7.23,7.86,8.01,8.41]],cosmic_web:[10.64,[.11,.45,1.12,1.23,1.88,3.75,4.39,4.48,5.1,6.07,6.24,6.99,7.75,8.15,8.24,8.96,9.06,9.73]],"legenda-proton":[9.96,[.11,1.74,2.19,2.62,2.99,3.08,3.26,3.71,5.1,5.1,5.52,6.15,7.72,7.72,8.14,8.26,8.69,8.79]],"legenda-neutron":[10.24,[.11,1.82,2.05,2.51,2.71,2.78,3.21,3.74,5.12,5.12,5.51,6.19,7.66,7.66,8.5,8.54,9.27,9.49]],"legenda-voo":[10.42,[.11,.53,1,1.27,3.11,3.75,3.97,4.3,4.43,5.95,6.37,7.08,7.54,7.78,7.84,8.53,8.76,9.21,9.49,9.6]]},Ls={versao:dv,falas:fv},Ml="escala-narracao",pv=.35;class mv{constructor(t){this.audio=t,this.enabled=!0;try{this.enabled=localStorage.getItem(Ml)!=="0"}catch{}this.unlocked=!1,this.cache=new Map,this.cur=null,this.lastDone=null,this.out=null;const e=()=>{this.enabled&&(this.unlocked=!0,this._ensureOutput())};["pointerup","click","keydown"].forEach(n=>window.addEventListener(n,e,{capture:!0})),document.addEventListener("visibilitychange",()=>{const n=this.audio.ctx;n&&(document.hidden?n.suspend():n.resume())})}_ensureOutput(){this.audio.init();const t=this.audio.ctx;if(!t)return!1;if(t.state==="suspended"&&!document.hidden&&t.resume(),this.out)return!0;const e=t.createGain();e.gain.value=1.15;const n=t.createBiquadFilter();n.type="lowshelf",n.frequency.value=190,n.gain.value=3.5;const s=Math.floor(t.sampleRate*3.6),r=t.createBuffer(2,s,t.sampleRate);for(let c=0;c<2;c++){const l=r.getChannelData(c);for(let h=0;h<s;h++)l[h]=(Math.random()*2-1)*(1-h/s)**2.6}const a=t.createConvolver();a.buffer=r;const o=t.createGain();return o.gain.value=.2,e.connect(n),n.connect(t.destination),n.connect(a),a.connect(o),o.connect(t.destination),this.out=e,!0}_load(t){if(!this.cache.has(t)){const e=fetch(`./narracao/${t}.mp3?v=${Ls.versao}`).then(n=>{if(!n.ok)throw new Error(`HTTP ${n.status}`);return n.arrayBuffer()}).then(n=>this.audio.ctx.decodeAudioData(n));e.catch(()=>this.cache.delete(t)),this.cache.set(t,e)}return this.cache.get(t)}async say(t,e){if(this.stop(),!this.enabled||!this.unlocked||!Ls.falas[t]||!this._ensureOutput())return;const n={key:t,words:Ls.falas[t][1],end:Ls.falas[t][0],offset:0,startedAt:0,src:null,buf:null,paused:!1};if(this.cur=n,await new Promise(s=>setTimeout(s,pv*1e3)),this.cur===n)try{const s=await this._load(t);if(this.cur!==n)return;n.buf=s,n.paused||this._start(n),e&&Ls.falas[e]&&this._load(e).catch(()=>{})}catch(s){console.warn("Narração indisponível.",s),this.cur===n&&this.stop()}}_start(t){const e=this.audio.ctx,n=e.createBufferSource(),s=e.createGain();n.buffer=t.buf,n.connect(s),s.connect(this.out),n.start(0,t.offset),t.src=n,t.gain=s,t.startedAt=e.currentTime,this.audio.setDucked(!0)}_silence(t){if(!t.src)return;const e=this.audio.ctx.currentTime;t.gain.gain.setTargetAtTime(0,e,.05),t.src.stop(e+.3),t.src=null,this.audio.setDucked(!1)}stop(){this.cur&&(this._silence(this.cur),this.cur=null)}pause(){const t=this.cur;!t||t.paused||(t.offset=this.position,t.paused=!0,this._silence(t))}resume(){const t=this.cur;!t||!t.paused||(t.paused=!1,t.buf&&this._start(t))}setEnabled(t){this.enabled=t;try{localStorage.setItem(Ml,t?"1":"0")}catch{}t?(this.unlocked=!0,this._ensureOutput()):this.stop()}get position(){const t=this.cur;return t?t.offset+(t.src?this.audio.ctx.currentTime-t.startedAt:0):0}get remaining(){const t=this.cur;return t?Math.max(.01,t.end+.4-this.position):0}update(){const t=this.cur;if(!t)return null;const e=this.position;if(t.src&&e>=t.end+.4)return this.lastDone=t.key,t.src=null,this.cur=null,this.audio.setDucked(!1),null;let n=0;for(;n<t.words.length&&t.words[n]<=e;)n++;return n}}class gv{constructor(t,e,n){this.sm=t,this.audio=e,this.narrator=n,this.elCaption=document.getElementById("caption"),this.elVoiceBtn=document.getElementById("voice"),this.elSubject=document.getElementById("subject"),this.elDetail=document.getElementById("detail"),this.elScaleReadout=document.getElementById("scale-readout"),this.elScaleUnit=document.getElementById("scale-unit"),this.elActions=document.getElementById("actions"),this.elPlay=document.getElementById("play"),this.elPlayIcon=document.getElementById("play-icon"),this.elCurTime=document.getElementById("cur-time"),this.elTotTime=document.getElementById("tot-time"),this.elRail=document.getElementById("rail"),this.elElapsed=document.getElementById("elapsed"),this.elHandle=document.getElementById("handle"),this.elMarkers=document.getElementById("markers"),this.elBubble=document.getElementById("bubble"),this.elIndexBtn=document.getElementById("index"),this.elChaptersDrawer=document.getElementById("chapters"),this.elChaptersList=document.getElementById("chapters-list"),this.elMuteBtn=document.getElementById("mute"),this.elHelpBtn=document.getElementById("help-btn"),this.elScienceBtn=document.getElementById("science-btn"),this.elFullBtn=document.getElementById("full-btn"),this.elHelpModal=document.getElementById("help-modal"),this.elScienceModal=document.getElementById("science-modal"),this.elScienceList=document.getElementById("science-list"),this.elStick=document.getElementById("stick"),this.elStickKnob=document.getElementById("stick-knob"),this.elLeaveFly=document.getElementById("leave-fly"),this.currentChapterIdx=0,this.viewModified=!1,this.inspectedNucleon=null,this.isScrubbing=!1,this.elTotTime.textContent=Pr(hn),this._buildMarkersAndMenus(),this._bindEvents(),this.updateChapterUI(0)}_buildMarkersAndMenus(){this.elMarkers.innerHTML="",this.elChaptersList.innerHTML="",this.elScienceList.innerHTML="",Te.forEach((t,e)=>{if(e>0){const r=t.time/hn*100,a=document.createElement("i");a.style.left=`${r}%`,this.elMarkers.appendChild(a)}const n=document.createElement("button");n.type="button",n.className="chapter-item",n.dataset.index=String(e),n.innerHTML=`
        <span class="ch-scale">${t.scaleLabel}</span>
        <span class="ch-name">${t.subject}</span>
        <span class="ch-time">${Pr(t.time)}</span>
      `,n.addEventListener("click",()=>{this.sm.setTime(t.time,!1),this.toggleChaptersDrawer(!1)}),this.elChaptersList.appendChild(n);const s=document.createElement("div");s.className="science-item",s.innerHTML=`
        <div class="science-head">
          <strong>${t.subject}</strong>
          <span>${t.scaleLabel} · ${t.unitName}</span>
        </div>
        <p>${t.science}</p>
      `,this.elScienceList.appendChild(s)})}_bindEvents(){this.elPlay.addEventListener("click",()=>this.togglePlay());const t=a=>{const o=this.elRail.getBoundingClientRect();return Math.max(0,Math.min(1,(a-o.left)/o.width))*hn};this.elRail.addEventListener("pointerdown",a=>{this.isScrubbing=!0,this.elRail.setPointerCapture(a.pointerId),this.sm.setPlaying(!1),this.setPlayButtonState(!1),this.sm.setTime(t(a.clientX),!1)}),this.elRail.addEventListener("pointermove",a=>{const o=this.elRail.getBoundingClientRect(),c=Math.max(0,Math.min(1,(a.clientX-o.left)/o.width)),l=c*hn,h=Te[Qo(l)];this.elBubble.style.left=`${c*100}%`,this.elBubble.textContent=`${h.subject} · ${h.scaleLabel} · ${Pr(l)}`,this.elBubble.classList.add("visible"),this.isScrubbing&&this.sm.setTime(l,!1)});const e=()=>{this.isScrubbing=!1};this.elRail.addEventListener("pointerup",e),this.elRail.addEventListener("pointercancel",e),this.elRail.addEventListener("pointerleave",()=>{this.isScrubbing||this.elBubble.classList.remove("visible")}),this.elIndexBtn.addEventListener("click",a=>{a.stopPropagation(),this.toggleChaptersDrawer()}),document.addEventListener("click",a=>{this.elChaptersDrawer.classList.contains("open")&&!a.target.closest("#chapters, #index")&&this.toggleChaptersDrawer(!1)}),this.elMuteBtn.addEventListener("click",()=>{const a=this.audio.toggle();this.elMuteBtn.setAttribute("aria-pressed",String(a)),this.elMuteBtn.classList.toggle("active",a),this.elMuteBtn.title=a?"Silenciar som (M)":"Ativar trilha cósmica (M)"}),this._renderVoiceButton(),this.elVoiceBtn.addEventListener("click",()=>{this.narrator.setEnabled(!this.narrator.enabled),this._renderVoiceButton(),this.narrator.enabled&&this._sayCurrent()}),this.elHelpBtn.addEventListener("click",()=>this.openModal(this.elHelpModal)),this.elScienceBtn.addEventListener("click",()=>this.openModal(this.elScienceModal)),document.querySelectorAll("[data-close-modal]").forEach(a=>{a.addEventListener("click",()=>this.closeModals())}),document.querySelectorAll(".modal-backdrop").forEach(a=>{a.addEventListener("click",o=>{o.target===a&&this.closeModals()})}),this.elFullBtn.addEventListener("click",()=>this.toggleFullscreen()),this.elLeaveFly.addEventListener("click",()=>this.exitFlightUI());let n=!1;const s=(a,o)=>{const c=this.elStick.getBoundingClientRect(),l=c.left+c.width/2,h=c.top+c.height/2,u=c.width*.36;let p=a-l,f=o-h;const g=Math.hypot(p,f);g>u&&(p=p/g*u,f=f/g*u),this.elStickKnob.style.transform=`translate(${p}px, ${f}px)`,this.sm.setStickInput(p/u,f/u)};this.elStick.addEventListener("pointerdown",a=>{n=!0,this.elStick.setPointerCapture(a.pointerId),s(a.clientX,a.clientY)}),this.elStick.addEventListener("pointermove",a=>{n&&s(a.clientX,a.clientY)});const r=()=>{n=!1,this.elStickKnob.style.transform="translate(0px, 0px)",this.sm.setStickInput(0,0)};this.elStick.addEventListener("pointerup",r),this.elStick.addEventListener("pointercancel",r),window.addEventListener("keydown",a=>{if(!(a.target.tagName==="INPUT"||a.target.tagName==="TEXTAREA")){if(a.code==="Escape"){this.sm.flying?this.exitFlightUI():(this.closeModals(),this.toggleChaptersDrawer(!1),document.body.classList.contains("clear")&&document.body.classList.remove("clear"));return}if(!this.sm.flying){if(a.code==="Space")a.preventDefault(),this.togglePlay();else if(a.key==="n"||a.key==="N")this.elVoiceBtn.click();else if(a.key==="m"||a.key==="M")this.elMuteBtn.click();else if(a.key==="h"||a.key==="H")document.body.classList.toggle("clear");else if(a.key==="f"||a.key==="F")this.toggleFullscreen();else if(a.key==="?")this.openModal(this.elHelpModal);else if(a.code==="ArrowRight"){const o=Math.min(Te.length-1,this.currentChapterIdx+1);this.sm.setTime(Te[o].time,!1)}else if(a.code==="ArrowLeft"){const o=Math.max(0,this.currentChapterIdx-1);this.sm.setTime(Te[o].time,!1)}}}})}toggleChaptersDrawer(t){const e=t!==void 0?t:!this.elChaptersDrawer.classList.contains("open");this.elChaptersDrawer.classList.toggle("open",e),this.elIndexBtn.classList.toggle("active",e)}openModal(t){this.closeModals(),t.classList.add("open")}closeModals(){this.elHelpModal.classList.remove("open"),this.elScienceModal.classList.remove("open")}toggleFullscreen(){document.fullscreenElement?document.exitFullscreen?.().catch(()=>{}):document.documentElement.requestFullscreen?.().catch(()=>{})}togglePlay(){this.sm.setPlaying(!this.sm.playing),this.setPlayButtonState(this.sm.playing),this.sm.playing?this.narrator.cur?this.narrator.resume():this.narrator.lastDone!==Te[this.currentChapterIdx].id&&this._sayCurrent():this.narrator.pause()}_renderVoiceButton(){const t=this.narrator.enabled;this.elVoiceBtn.setAttribute("aria-pressed",String(t)),this.elVoiceBtn.classList.toggle("active",t),this.elVoiceBtn.title=t?"Desligar narração (N)":"Ligar narração (N)",this.elVoiceBtn.setAttribute("aria-label",t?"Desligar narração":"Ligar narração")}_sayCurrent(){this.narrator.say(this.captionId,Te[this.currentChapterIdx+1]?.id)}_showCaption(t){this.captionId=t.id,this.captionWords=[],[[this.elSubject,t.subject],[this.elDetail,t.detail]].forEach(([e,n])=>{e.replaceChildren(...n.split(/\s+/).flatMap((s,r)=>{const a=document.createElement("span");return a.className="w",a.textContent=s,this.captionWords.push(a),r?[" ",a]:[a]}))})}_updateSpokenWords(){const t=this.narrator.update(),e=t!==null&&this.narrator.cur.key===this.captionId;this.elCaption.classList.toggle("narrando",e),e&&this.captionWords.forEach((n,s)=>n.classList.toggle("dita",s<t))}setPlayButtonState(t){this.elPlay.setAttribute("aria-label",t?"Pausar viagem":"Iniciar viagem"),this.elPlayIcon.setAttribute("href",t?"#ico-pause":"#ico-play")}onTimeUpdate(t){const e=t/hn*100;this.elElapsed.style.width=`${e}%`,this.elHandle.style.left=`${e}%`,this.elCurTime.textContent=Pr(t);const n=bg(t);this.elScaleReadout.textContent=Tg(n),this.audio.updateScale(n),this._updateSpokenWords()}updateChapterUI(t,e=!0){this.currentChapterIdx=t;const n=Te[t];n&&(!this.sm.flying&&!this.inspectedNucleon&&(this._showCaption(n),Math.abs(this.sm.targetTime-this.sm.time)>5.05?this.narrator.stop():e&&this._sayCurrent()),this.elScaleUnit.textContent=n.unitName,this.elChaptersList.querySelectorAll(".chapter-item").forEach((s,r)=>{s.classList.toggle("here",r===t)}),this._renderActions())}onNucleonInspect(t){this.inspectedNucleon=t,t?(this._showCaption(t.caption),this._sayCurrent()):(this.narrator.stop(),this._showCaption(Te[this.currentChapterIdx])),this._renderActions()}onViewModified(t){this.viewModified=t,this._renderActions()}enterFlightUI(){this.sm.enterFlightMode(),document.body.classList.add("flying"),this._showCaption(Do.flight),this._sayCurrent(),this._renderActions()}exitFlightUI(){this.sm.exitFlightMode(),document.body.classList.remove("flying"),this.narrator.stop(),this.updateChapterUI(this.currentChapterIdx,!1)}_renderActions(){if(this.elActions.innerHTML="",this.sm.flying)return;const t=Te[this.currentChapterIdx];if(t){if(t.actions.includes("pulse")){const e=document.createElement("button");e.type="button",e.className="pill",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-pulse"></use></svg><span>Enviar pulso</span>',e.addEventListener("click",()=>{this.sm.triggerPulse(),this.audio.playPulse(t.exponent<0?1.25:.72)}),this.elActions.appendChild(e)}if(t.actions.includes("fly")){const e=document.createElement("button");e.type="button",e.className="pill accent",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-fly"></use></svg><span>Voar livre</span>',e.addEventListener("click",()=>this.enterFlightUI()),this.elActions.appendChild(e)}if(this.viewModified){const e=document.createElement("button");e.type="button",e.className="pill",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-reset"></use></svg><span>Resetar visão</span>',e.addEventListener("click",()=>this.sm.resetView()),this.elActions.appendChild(e)}}}}const vv=document.getElementById("world"),_v=document.getElementById("loader"),fh=new uv,ph=new mv(fh);let ts=null;const xv=new hv(vv,{getNarrationRemaining:()=>ph.remaining,onTimeUpdate:i=>ts?.onTimeUpdate(i),onChapterChange:i=>ts?.updateChapterUI(i),onPlayStateChange:i=>ts?.setPlayButtonState(i),onViewModified:i=>ts?.onViewModified(i),onNucleonInspect:i=>ts?.onNucleonInspect(i)});ts=new gv(xv,fh,ph);requestAnimationFrame(()=>{requestAnimationFrame(()=>{_v?.classList.add("hidden")})});
