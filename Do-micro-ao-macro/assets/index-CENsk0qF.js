(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wa="175",Dh=0,yc=1,Lh=2,zl=1,Uh=2,Bn=3,In=0,Ve=1,de=2,si=0,Hn=1,Nt=2,wc=3,Sc=4,Xa=5,wi=100,Nh=101,Fh=102,Oh=103,Bh=104,qa=200,zs=201,zh=202,Vh=203,Gr=204,Hr=205,kh=206,Gh=207,Hh=208,Wh=209,Xh=210,qh=211,Yh=212,Zh=213,jh=214,Xo=0,qo=1,Yo=2,ss=3,Zo=4,jo=5,$o=6,Jo=7,Vl=0,$h=1,Jh=2,ri=0,Kh=1,Qh=2,tu=3,eu=4,nu=5,iu=6,su=7,kl=300,rs=301,os=302,Ko=303,Qo=304,Qr=306,un=1e3,bi=1001,ta=1002,cn=1003,ru=1004,nr=1005,bn=1006,oo=1007,ni=1008,Zn=1009,Gl=1010,Hl=1011,Vs=1012,Ya=1013,oi=1014,Cn=1015,Wn=1016,Za=1017,ja=1018,ks=1020,Wl=35902,Xl=1021,ql=1022,Tn=1023,Yl=1024,Zl=1025,Gs=1026,Hs=1027,$a=1028,Ja=1029,jl=1030,Ka=1031,Qa=1033,Nr=33776,Fr=33777,Or=33778,Br=33779,ea=35840,na=35841,ia=35842,sa=35843,ra=36196,oa=37492,aa=37496,ca=37808,la=37809,ha=37810,ua=37811,da=37812,fa=37813,pa=37814,ma=37815,ga=37816,va=37817,xa=37818,_a=37819,Ma=37820,ya=37821,zr=36492,wa=36494,Sa=36495,$l=36283,ba=36284,Ta=36285,Ea=36286,ou=3200,au=3201,Jl=0,cu=1,zn="",Re="srgb",as="srgb-linear",Wr="linear",me="srgb",Li=7680,bc=519,lu=512,hu=513,uu=514,Kl=515,du=516,fu=517,pu=518,mu=519,Aa=35044,gu=35048,Tc="300 es",Vn=2e3,Xr=2001;class fs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Ge=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ec=1234567;const Is=Math.PI/180,Ws=180/Math.PI;function Rn(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ge[i&255]+Ge[i>>8&255]+Ge[i>>16&255]+Ge[i>>24&255]+"-"+Ge[t&255]+Ge[t>>8&255]+"-"+Ge[t>>16&15|64]+Ge[t>>24&255]+"-"+Ge[e&63|128]+Ge[e>>8&255]+"-"+Ge[e>>16&255]+Ge[e>>24&255]+Ge[n&255]+Ge[n>>8&255]+Ge[n>>16&255]+Ge[n>>24&255]).toLowerCase()}function ie(i,t,e){return Math.max(t,Math.min(e,i))}function tc(i,t){return(i%t+t)%t}function vu(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function xu(i,t,e){return i!==t?(e-i)/(t-i):0}function Ds(i,t,e){return(1-e)*i+e*t}function _u(i,t,e,n){return Ds(i,t,1-Math.exp(-e*n))}function Mu(i,t=1){return t-Math.abs(tc(i,t*2)-t)}function yu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function wu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Su(i,t){return i+Math.floor(Math.random()*(t-i+1))}function bu(i,t){return i+Math.random()*(t-i)}function Tu(i){return i*(.5-Math.random())}function Eu(i){i!==void 0&&(Ec=i);let t=Ec+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Au(i){return i*Is}function Cu(i){return i*Ws}function Ru(i){return(i&i-1)===0&&i!==0}function Pu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Iu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Du(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*h,c*u,c*d,a*l);break;case"YZY":i.set(c*d,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*d,a*h,a*l);break;case"XZX":i.set(a*h,c*g,c*f,a*l);break;case"YXY":i.set(c*f,a*h,c*g,a*l);break;case"ZYZ":i.set(c*g,c*f,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Sn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Ql={DEG2RAD:Is,RAD2DEG:Ws,generateUUID:Rn,clamp:ie,euclideanModulo:tc,mapLinear:vu,inverseLerp:xu,lerp:Ds,damp:_u,pingpong:Mu,smoothstep:yu,smootherstep:wu,randInt:Su,randFloat:bu,randFloatSpread:Tu,seededRandom:Eu,degToRad:Au,radToDeg:Cu,isPowerOfTwo:Ru,ceilPowerOfTwo:Pu,floorPowerOfTwo:Iu,setQuaternionFromProperEuler:Du,normalize:fe,denormalize:Sn};class st{constructor(t=0,e=0){st.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ie(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Qt{constructor(t,e,n,s,r,o,a,c,l){Qt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],v=s[0],m=s[3],p=s[6],S=s[1],_=s[4],x=s[7],C=s[2],A=s[5],T=s[8];return r[0]=o*v+a*S+c*C,r[3]=o*m+a*_+c*A,r[6]=o*p+a*x+c*T,r[1]=l*v+h*S+u*C,r[4]=l*m+h*_+u*A,r[7]=l*p+h*x+u*T,r[2]=d*v+f*S+g*C,r[5]=d*m+f*_+g*A,r[8]=d*p+f*x+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,d=a*c-h*r,f=l*r-o*c,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=u*v,t[1]=(s*l-h*n)*v,t[2]=(a*n-s*o)*v,t[3]=d*v,t[4]=(h*e-s*c)*v,t[5]=(s*r-a*e)*v,t[6]=f*v,t[7]=(n*c-l*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ao.makeScale(t,e)),this}rotate(t){return this.premultiply(ao.makeRotation(-t)),this}translate(t,e){return this.premultiply(ao.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const ao=new Qt;function th(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Lu(){const i=qr("canvas");return i.style.display="block",i}const Ac={};function Vr(i){i in Ac||(Ac[i]=!0,console.warn(i))}function Uu(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Nu(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Fu(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Cc=new Qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Rc=new Qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ou(){const i={enabled:!0,workingColorSpace:as,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===me&&(s.r=Xn(s.r),s.g=Xn(s.g),s.b=Xn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===me&&(s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===zn?Wr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[as]:{primaries:t,whitePoint:n,transfer:Wr,toXYZ:Cc,fromXYZ:Rc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:t,whitePoint:n,transfer:me,toXYZ:Cc,fromXYZ:Rc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}}),i}const ce=Ou();function Xn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ns(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ui;class Bu{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ui===void 0&&(Ui=qr("canvas")),Ui.width=t.width,Ui.height=t.height;const s=Ui.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ui}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=qr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Xn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Xn(e[n]/255)*255):e[n]=Xn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let zu=0;class ec{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=Rn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(co(s[o].image)):r.push(co(s[o]))}else r=co(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function co(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Bu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Vu=0;class We extends fs{constructor(t=We.DEFAULT_IMAGE,e=We.DEFAULT_MAPPING,n=bi,s=bi,r=bn,o=ni,a=Tn,c=Zn,l=We.DEFAULT_ANISOTROPY,h=zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vu++}),this.uuid=Rn(),this.name="",this.source=new ec(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==kl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case un:t.x=t.x-Math.floor(t.x);break;case bi:t.x=t.x<0?0:1;break;case ta:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case un:t.y=t.y-Math.floor(t.y);break;case bi:t.y=t.y<0?0:1;break;case ta:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}We.DEFAULT_IMAGE=null;We.DEFAULT_MAPPING=kl;We.DEFAULT_ANISOTROPY=1;class ve{constructor(t=0,e=0,n=0,s=1){ve.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],g=c[9],v=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const _=(l+1)/2,x=(f+1)/2,C=(p+1)/2,A=(h+d)/4,T=(u+v)/4,b=(g+m)/4;return _>x&&_>C?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=A/n,r=T/n):x>C?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=A/s,r=b/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=T/r,s=b/r),this.set(n,s,r,e),this}let S=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(m-g)/S,this.y=(u-v)/S,this.z=(d-h)/S,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this.w=ie(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this.w=ie(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class ku extends fs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ve(0,0,t,e),this.scissorTest=!1,this.viewport=new ve(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new We(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new ec(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ln extends ku{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class eh extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Gu extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class qn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const d=r[o+0],f=r[o+1],g=r[o+2],v=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(u!==v||c!==d||l!==f||h!==g){let m=1-a;const p=c*d+l*f+h*g+u*v,S=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){const C=Math.sqrt(_),A=Math.atan2(C,p*S);m=Math.sin(m*A)/C,a=Math.sin(a*A)/C}const x=a*S;if(c=c*m+d*x,l=l*m+f*x,h=h*m+g*x,u=u*m+v*x,m===1-a){const C=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=C,l*=C,h*=C,u*=C}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return t[e]=a*g+h*u+c*f-l*d,t[e+1]=c*g+h*d+l*u-a*f,t[e+2]=l*g+h*f+a*d-c*u,t[e+3]=h*g-a*u-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),d=c(n/2),f=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"YZX":this._x=d*h*u+l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u-d*f*g;break;case"XZY":this._x=d*h*u-l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ie(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,d=Math.sin(e*h)/l;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class y{constructor(t=0,e=0,n=0){y.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Pc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Pc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return lo.copy(this).projectOnVector(t),this.sub(lo)}reflect(t){return this.sub(lo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ie(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const lo=new y,Pc=new qn;class Ai{constructor(t=new y(1/0,1/0,1/0),e=new y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Mn):Mn.fromBufferAttribute(r,o),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ir.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ir.copy(n.boundingBox)),ir.applyMatrix4(t.matrixWorld),this.union(ir)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(vs),sr.subVectors(this.max,vs),Ni.subVectors(t.a,vs),Fi.subVectors(t.b,vs),Oi.subVectors(t.c,vs),$n.subVectors(Fi,Ni),Jn.subVectors(Oi,Fi),fi.subVectors(Ni,Oi);let e=[0,-$n.z,$n.y,0,-Jn.z,Jn.y,0,-fi.z,fi.y,$n.z,0,-$n.x,Jn.z,0,-Jn.x,fi.z,0,-fi.x,-$n.y,$n.x,0,-Jn.y,Jn.x,0,-fi.y,fi.x,0];return!ho(e,Ni,Fi,Oi,sr)||(e=[1,0,0,0,1,0,0,0,1],!ho(e,Ni,Fi,Oi,sr))?!1:(rr.crossVectors($n,Jn),e=[rr.x,rr.y,rr.z],ho(e,Ni,Fi,Oi,sr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Ln=[new y,new y,new y,new y,new y,new y,new y,new y],Mn=new y,ir=new Ai,Ni=new y,Fi=new y,Oi=new y,$n=new y,Jn=new y,fi=new y,vs=new y,sr=new y,rr=new y,pi=new y;function ho(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){pi.fromArray(i,r);const a=s.x*Math.abs(pi.x)+s.y*Math.abs(pi.y)+s.z*Math.abs(pi.z),c=t.dot(pi),l=e.dot(pi),h=n.dot(pi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Hu=new Ai,xs=new y,uo=new y;class Ci{constructor(t=new y,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Hu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;xs.subVectors(t,this.center);const e=xs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(xs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(uo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(xs.copy(t.center).add(uo)),this.expandByPoint(xs.copy(t.center).sub(uo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Un=new y,fo=new y,or=new y,Kn=new y,po=new y,ar=new y,mo=new y;class to{constructor(t=new y,e=new y(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Un)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Un.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Un.copy(this.origin).addScaledVector(this.direction,e),Un.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){fo.copy(t).add(e).multiplyScalar(.5),or.copy(e).sub(t).normalize(),Kn.copy(this.origin).sub(fo);const r=t.distanceTo(e)*.5,o=-this.direction.dot(or),a=Kn.dot(this.direction),c=-Kn.dot(or),l=Kn.lengthSq(),h=Math.abs(1-o*o);let u,d,f,g;if(h>0)if(u=o*c-a,d=o*a-c,g=r*h,u>=0)if(d>=-g)if(d<=g){const v=1/h;u*=v,d*=v,f=u*(u+o*d+2*a)+d*(o*u+d+2*c)+l}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(fo).addScaledVector(or,d),f}intersectSphere(t,e){Un.subVectors(t.center,this.origin);const n=Un.dot(this.direction),s=Un.dot(Un)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Un)!==null}intersectTriangle(t,e,n,s,r){po.subVectors(e,t),ar.subVectors(n,t),mo.crossVectors(po,ar);let o=this.direction.dot(mo),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Kn.subVectors(this.origin,t);const c=a*this.direction.dot(ar.crossVectors(Kn,ar));if(c<0)return null;const l=a*this.direction.dot(po.cross(Kn));if(l<0||c+l>o)return null;const h=-a*Kn.dot(mo);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class he{constructor(t,e,n,s,r,o,a,c,l,h,u,d,f,g,v,m){he.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,d,f,g,v,m)}set(t,e,n,s,r,o,a,c,l,h,u,d,f,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new he().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Bi.setFromMatrixColumn(t,0).length(),r=1/Bi.setFromMatrixColumn(t,1).length(),o=1/Bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,f=o*u,g=a*h,v=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+g*l,e[5]=d-v*l,e[9]=-a*c,e[2]=v-d*l,e[6]=g+f*l,e[10]=o*c}else if(t.order==="YXZ"){const d=c*h,f=c*u,g=l*h,v=l*u;e[0]=d+v*a,e[4]=g*a-f,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-g,e[6]=v+d*a,e[10]=o*c}else if(t.order==="ZXY"){const d=c*h,f=c*u,g=l*h,v=l*u;e[0]=d-v*a,e[4]=-o*u,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*h,e[9]=v-d*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const d=o*h,f=o*u,g=a*h,v=a*u;e[0]=c*h,e[4]=g*l-f,e[8]=d*l+v,e[1]=c*u,e[5]=v*l+d,e[9]=f*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const d=o*c,f=o*l,g=a*c,v=a*l;e[0]=c*h,e[4]=v-d*u,e[8]=g*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*u+g,e[10]=d-v*u}else if(t.order==="XZY"){const d=o*c,f=o*l,g=a*c,v=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+v,e[5]=o*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=a*h,e[10]=v*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Wu,t,Xu)}lookAt(t,e,n){const s=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Qn.crossVectors(n,sn),Qn.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Qn.crossVectors(n,sn)),Qn.normalize(),cr.crossVectors(sn,Qn),s[0]=Qn.x,s[4]=cr.x,s[8]=sn.x,s[1]=Qn.y,s[5]=cr.y,s[9]=sn.y,s[2]=Qn.z,s[6]=cr.z,s[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],S=n[3],_=n[7],x=n[11],C=n[15],A=s[0],T=s[4],b=s[8],w=s[12],M=s[1],P=s[5],N=s[9],B=s[13],H=s[2],Z=s[6],Y=s[10],W=s[14],k=s[3],ct=s[7],lt=s[11],xt=s[15];return r[0]=o*A+a*M+c*H+l*k,r[4]=o*T+a*P+c*Z+l*ct,r[8]=o*b+a*N+c*Y+l*lt,r[12]=o*w+a*B+c*W+l*xt,r[1]=h*A+u*M+d*H+f*k,r[5]=h*T+u*P+d*Z+f*ct,r[9]=h*b+u*N+d*Y+f*lt,r[13]=h*w+u*B+d*W+f*xt,r[2]=g*A+v*M+m*H+p*k,r[6]=g*T+v*P+m*Z+p*ct,r[10]=g*b+v*N+m*Y+p*lt,r[14]=g*w+v*B+m*W+p*xt,r[3]=S*A+_*M+x*H+C*k,r[7]=S*T+_*P+x*Z+C*ct,r[11]=S*b+_*N+x*Y+C*lt,r[15]=S*w+_*B+x*W+C*xt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+r*c*u-s*l*u-r*a*d+n*l*d+s*a*f-n*c*f)+v*(+e*c*f-e*l*d+r*o*d-s*o*f+s*l*h-r*c*h)+m*(+e*l*u-e*a*f-r*o*u+n*o*f+r*a*h-n*l*h)+p*(-s*a*h-e*c*u+e*a*d+s*o*u-n*o*d+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],v=t[13],m=t[14],p=t[15],S=u*m*l-v*d*l+v*c*f-a*m*f-u*c*p+a*d*p,_=g*d*l-h*m*l-g*c*f+o*m*f+h*c*p-o*d*p,x=h*v*l-g*u*l+g*a*f-o*v*f-h*a*p+o*u*p,C=g*u*c-h*v*c-g*a*d+o*v*d+h*a*m-o*u*m,A=e*S+n*_+s*x+r*C;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/A;return t[0]=S*T,t[1]=(v*d*r-u*m*r-v*s*f+n*m*f+u*s*p-n*d*p)*T,t[2]=(a*m*r-v*c*r+v*s*l-n*m*l-a*s*p+n*c*p)*T,t[3]=(u*c*r-a*d*r-u*s*l+n*d*l+a*s*f-n*c*f)*T,t[4]=_*T,t[5]=(h*m*r-g*d*r+g*s*f-e*m*f-h*s*p+e*d*p)*T,t[6]=(g*c*r-o*m*r-g*s*l+e*m*l+o*s*p-e*c*p)*T,t[7]=(o*d*r-h*c*r+h*s*l-e*d*l-o*s*f+e*c*f)*T,t[8]=x*T,t[9]=(g*u*r-h*v*r-g*n*f+e*v*f+h*n*p-e*u*p)*T,t[10]=(o*v*r-g*a*r+g*n*l-e*v*l-o*n*p+e*a*p)*T,t[11]=(h*a*r-o*u*r-h*n*l+e*u*l+o*n*f-e*a*f)*T,t[12]=C*T,t[13]=(h*v*s-g*u*s+g*n*d-e*v*d-h*n*m+e*u*m)*T,t[14]=(g*a*s-o*v*s-g*n*c+e*v*c+o*n*m-e*a*m)*T,t[15]=(o*u*s-h*a*s+h*n*c-e*u*c-o*n*d+e*a*d)*T,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,d=r*l,f=r*h,g=r*u,v=o*h,m=o*u,p=a*u,S=c*l,_=c*h,x=c*u,C=n.x,A=n.y,T=n.z;return s[0]=(1-(v+p))*C,s[1]=(f+x)*C,s[2]=(g-_)*C,s[3]=0,s[4]=(f-x)*A,s[5]=(1-(d+p))*A,s[6]=(m+S)*A,s[7]=0,s[8]=(g+_)*T,s[9]=(m-S)*T,s[10]=(1-(d+v))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=Bi.set(s[0],s[1],s[2]).length();const o=Bi.set(s[4],s[5],s[6]).length(),a=Bi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],yn.copy(this);const l=1/r,h=1/o,u=1/a;return yn.elements[0]*=l,yn.elements[1]*=l,yn.elements[2]*=l,yn.elements[4]*=h,yn.elements[5]*=h,yn.elements[6]*=h,yn.elements[8]*=u,yn.elements[9]*=u,yn.elements[10]*=u,e.setFromRotationMatrix(yn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Vn){const c=this.elements,l=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let f,g;if(a===Vn)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Xr)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Vn){const c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(o-r),d=(e+t)*l,f=(n+s)*h;let g,v;if(a===Vn)g=(o+r)*u,v=-2*u;else if(a===Xr)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Bi=new y,yn=new he,Wu=new y(0,0,0),Xu=new y(1,1,1),Qn=new y,cr=new y,sn=new y,Ic=new he,Dc=new qn;class Qe{constructor(t=0,e=0,n=0,s=Qe.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(ie(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ie(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ie(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ie(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ie(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-ie(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ic.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ic,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Dc.setFromEuler(this),this.setFromQuaternion(Dc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Qe.DEFAULT_ORDER="XYZ";class nc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let qu=0;const Lc=new y,zi=new qn,Nn=new he,lr=new y,_s=new y,Yu=new y,Zu=new qn,Uc=new y(1,0,0),Nc=new y(0,1,0),Fc=new y(0,0,1),Oc={type:"added"},ju={type:"removed"},Vi={type:"childadded",child:null},go={type:"childremoved",child:null};class ye extends fs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qu++}),this.uuid=Rn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new y,e=new Qe,n=new qn,s=new y(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new he},normalMatrix:{value:new Qt}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new nc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.multiply(zi),this}rotateOnWorldAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.premultiply(zi),this}rotateX(t){return this.rotateOnAxis(Uc,t)}rotateY(t){return this.rotateOnAxis(Nc,t)}rotateZ(t){return this.rotateOnAxis(Fc,t)}translateOnAxis(t,e){return Lc.copy(t).applyQuaternion(this.quaternion),this.position.add(Lc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uc,t)}translateY(t){return this.translateOnAxis(Nc,t)}translateZ(t){return this.translateOnAxis(Fc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?lr.copy(t):lr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),_s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(_s,lr,this.up):Nn.lookAt(lr,_s,this.up),this.quaternion.setFromRotationMatrix(Nn),s&&(Nn.extractRotation(s.matrixWorld),zi.setFromRotationMatrix(Nn),this.quaternion.premultiply(zi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Oc),Vi.child=t,this.dispatchEvent(Vi),Vi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ju),go.child=t,this.dispatchEvent(go),go.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Nn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Oc),Vi.child=t,this.dispatchEvent(Vi),Vi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,t,Yu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,Zu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ye.DEFAULT_UP=new y(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const wn=new y,Fn=new y,vo=new y,On=new y,ki=new y,Gi=new y,Bc=new y,xo=new y,_o=new y,Mo=new y,yo=new ve,wo=new ve,So=new ve;class gn{constructor(t=new y,e=new y,n=new y){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),wn.subVectors(t,e),s.cross(wn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){wn.subVectors(s,e),Fn.subVectors(n,e),vo.subVectors(t,e);const o=wn.dot(wn),a=wn.dot(Fn),c=wn.dot(vo),l=Fn.dot(Fn),h=Fn.dot(vo),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(l*c-a*h)*d,g=(o*h-a*c)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,On)===null?!1:On.x>=0&&On.y>=0&&On.x+On.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,On)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,On.x),c.addScaledVector(o,On.y),c.addScaledVector(a,On.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return yo.setScalar(0),wo.setScalar(0),So.setScalar(0),yo.fromBufferAttribute(t,e),wo.fromBufferAttribute(t,n),So.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(yo,r.x),o.addScaledVector(wo,r.y),o.addScaledVector(So,r.z),o}static isFrontFacing(t,e,n,s){return wn.subVectors(n,e),Fn.subVectors(t,e),wn.cross(Fn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Fn.subVectors(this.a,this.b),wn.cross(Fn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return gn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return gn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return gn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return gn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return gn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;ki.subVectors(s,n),Gi.subVectors(r,n),xo.subVectors(t,n);const c=ki.dot(xo),l=Gi.dot(xo);if(c<=0&&l<=0)return e.copy(n);_o.subVectors(t,s);const h=ki.dot(_o),u=Gi.dot(_o);if(h>=0&&u<=h)return e.copy(s);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(ki,o);Mo.subVectors(t,r);const f=ki.dot(Mo),g=Gi.dot(Mo);if(g>=0&&f<=g)return e.copy(r);const v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(Gi,a);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Bc.subVectors(r,s),a=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(Bc,a);const p=1/(m+v+d);return o=v*p,a=d*p,e.copy(n).addScaledVector(ki,o).addScaledVector(Gi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const nh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ti={h:0,s:0,l:0},hr={h:0,s:0,l:0};function bo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class ht{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Re){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,ce.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ce.workingColorSpace){if(t=tc(t,1),e=ie(e,0,1),n=ie(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=bo(o,r,t+1/3),this.g=bo(o,r,t),this.b=bo(o,r,t-1/3)}return ce.toWorkingColorSpace(this,s),this}setStyle(t,e=Re){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Re){const n=nh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xn(t.r),this.g=Xn(t.g),this.b=Xn(t.b),this}copyLinearToSRGB(t){return this.r=ns(t.r),this.g=ns(t.g),this.b=ns(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Re){return ce.fromWorkingColorSpace(He.copy(this),t),Math.round(ie(He.r*255,0,255))*65536+Math.round(ie(He.g*255,0,255))*256+Math.round(ie(He.b*255,0,255))}getHexString(t=Re){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.fromWorkingColorSpace(He.copy(this),e);const n=He.r,s=He.g,r=He.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.fromWorkingColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=Re){ce.fromWorkingColorSpace(He.copy(this),t);const e=He.r,n=He.g,s=He.b;return t!==Re?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ti),this.setHSL(ti.h+t,ti.s+e,ti.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ti),t.getHSL(hr);const n=Ds(ti.h,hr.h,e),s=Ds(ti.s,hr.s,e),r=Ds(ti.l,hr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const He=new ht;ht.NAMES=nh;let $u=0;class ci extends fs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:$u++}),this.uuid=Rn(),this.name="",this.type="Material",this.blending=Hn,this.side=In,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Gr,this.blendDst=Hr,this.blendEquation=wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ht(0,0,0),this.blendAlpha=0,this.depthFunc=ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Li,this.stencilZFail=Li,this.stencilZPass=Li,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Hn&&(n.blending=this.blending),this.side!==In&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Gr&&(n.blendSrc=this.blendSrc),this.blendDst!==Hr&&(n.blendDst=this.blendDst),this.blendEquation!==wi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ss&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==bc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Li&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Li&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Li&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class re extends ci{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=Vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ce=new y,ur=new st;let Ju=0;class qt{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ju++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Aa,this.updateRanges=[],this.gpuType=Cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ur.fromBufferAttribute(this,e),ur.applyMatrix3(t),this.setXY(e,ur.x,ur.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix3(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix4(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyNormalMatrix(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.transformDirection(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Sn(e,this.array)),e}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Sn(e,this.array)),e}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Sn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Sn(e,this.array)),e}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Aa&&(t.usage=this.usage),t}}class ih extends qt{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class sh extends qt{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class jt extends qt{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Ku=0;const mn=new he,To=new ye,Hi=new y,rn=new Ai,Ms=new Ai,Fe=new y;class $t extends fs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=Rn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(th(t)?sh:ih)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return mn.makeRotationFromQuaternion(t),this.applyMatrix4(mn),this}rotateX(t){return mn.makeRotationX(t),this.applyMatrix4(mn),this}rotateY(t){return mn.makeRotationY(t),this.applyMatrix4(mn),this}rotateZ(t){return mn.makeRotationZ(t),this.applyMatrix4(mn),this}translate(t,e,n){return mn.makeTranslation(t,e,n),this.applyMatrix4(mn),this}scale(t,e,n){return mn.makeScale(t,e,n),this.applyMatrix4(mn),this}lookAt(t){return To.lookAt(t),To.updateMatrix(),this.applyMatrix4(To.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Hi).negate(),this.translate(Hi.x,Hi.y,Hi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new jt(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ai);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new y(-1/0,-1/0,-1/0),new y(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ci);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new y,1/0);return}if(t){const n=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Ms.setFromBufferAttribute(a),this.morphTargetsRelative?(Fe.addVectors(rn.min,Ms.min),rn.expandByPoint(Fe),Fe.addVectors(rn.max,Ms.max),rn.expandByPoint(Fe)):(rn.expandByPoint(Ms.min),rn.expandByPoint(Ms.max))}rn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Fe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Fe));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Fe.fromBufferAttribute(a,l),c&&(Hi.fromBufferAttribute(t,l),Fe.add(Hi)),s=Math.max(s,n.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new qt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let b=0;b<n.count;b++)a[b]=new y,c[b]=new y;const l=new y,h=new y,u=new y,d=new st,f=new st,g=new st,v=new y,m=new y;function p(b,w,M){l.fromBufferAttribute(n,b),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,M),d.fromBufferAttribute(r,b),f.fromBufferAttribute(r,w),g.fromBufferAttribute(r,M),h.sub(l),u.sub(l),f.sub(d),g.sub(d);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(P),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(P),a[b].add(v),a[w].add(v),a[M].add(v),c[b].add(m),c[w].add(m),c[M].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let b=0,w=S.length;b<w;++b){const M=S[b],P=M.start,N=M.count;for(let B=P,H=P+N;B<H;B+=3)p(t.getX(B+0),t.getX(B+1),t.getX(B+2))}const _=new y,x=new y,C=new y,A=new y;function T(b){C.fromBufferAttribute(s,b),A.copy(C);const w=a[b];_.copy(w),_.sub(C.multiplyScalar(C.dot(w))).normalize(),x.crossVectors(A,w);const P=x.dot(c[b])<0?-1:1;o.setXYZW(b,_.x,_.y,_.z,P)}for(let b=0,w=S.length;b<w;++b){const M=S[b],P=M.start,N=M.count;for(let B=P,H=P+N;B<H;B+=3)T(t.getX(B+0)),T(t.getX(B+1)),T(t.getX(B+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new qt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new y,r=new y,o=new y,a=new y,c=new y,l=new y,h=new y,u=new y;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),v=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Fe.fromBufferAttribute(t,e),Fe.normalize(),t.setXYZ(e,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h);let f=0,g=0;for(let v=0,m=c.length;v<m;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let p=0;p<h;p++)d[g++]=l[f++]}return new qt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new $t,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){const d=l[h],f=t(d,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,h=o.length;l<h;l++){const u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const zc=new he,mi=new to,dr=new Ci,Vc=new y,fr=new y,pr=new y,mr=new y,Eo=new y,gr=new y,kc=new y,vr=new y;class O extends ye{constructor(t=new $t,e=new re){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){gr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],u=r[c];h!==0&&(Eo.fromBufferAttribute(u,t),o?gr.addScaledVector(Eo,h):gr.addScaledVector(Eo.sub(e),h))}e.add(gr)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),dr.copy(n.boundingSphere),dr.applyMatrix4(r),mi.copy(t.ray).recast(t.near),!(dr.containsPoint(mi.origin)===!1&&(mi.intersectSphere(dr,Vc)===null||mi.origin.distanceToSquared(Vc)>(t.far-t.near)**2))&&(zc.copy(r).invert(),mi.copy(t.ray).applyMatrix4(zc),!(n.boundingBox!==null&&mi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const m=d[g],p=o[m.materialIndex],S=Math.max(m.start,f.start),_=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let x=S,C=_;x<C;x+=3){const A=a.getX(x),T=a.getX(x+1),b=a.getX(x+2);s=xr(this,p,t,n,l,h,u,A,T,b),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const S=a.getX(m),_=a.getX(m+1),x=a.getX(m+2);s=xr(this,o,t,n,l,h,u,S,_,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const m=d[g],p=o[m.materialIndex],S=Math.max(m.start,f.start),_=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let x=S,C=_;x<C;x+=3){const A=x,T=x+1,b=x+2;s=xr(this,p,t,n,l,h,u,A,T,b),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const S=m,_=m+1,x=m+2;s=xr(this,o,t,n,l,h,u,S,_,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Qu(i,t,e,n,s,r,o,a){let c;if(t.side===Ve?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===In,a),c===null)return null;vr.copy(a),vr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(vr);return l<e.near||l>e.far?null:{distance:l,point:vr.clone(),object:i}}function xr(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,fr),i.getVertexPosition(c,pr),i.getVertexPosition(l,mr);const h=Qu(i,t,e,n,fr,pr,mr,kc);if(h){const u=new y;gn.getBarycoord(kc,fr,pr,mr,u),s&&(h.uv=gn.getInterpolatedAttribute(s,a,c,l,u,new st)),r&&(h.uv1=gn.getInterpolatedAttribute(r,a,c,l,u,new st)),o&&(h.normal=gn.getInterpolatedAttribute(o,a,c,l,u,new y),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new y,materialIndex:0};gn.getNormal(fr,pr,mr,d.normal),h.face=d,h.barycoord=u}return h}class xn extends $t{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new jt(l,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(u,2));function g(v,m,p,S,_,x,C,A,T,b,w){const M=x/T,P=C/b,N=x/2,B=C/2,H=A/2,Z=T+1,Y=b+1;let W=0,k=0;const ct=new y;for(let lt=0;lt<Y;lt++){const xt=lt*P-B;for(let Rt=0;Rt<Z;Rt++){const kt=Rt*M-N;ct[v]=kt*S,ct[m]=xt*_,ct[p]=H,l.push(ct.x,ct.y,ct.z),ct[v]=0,ct[m]=0,ct[p]=A>0?1:-1,h.push(ct.x,ct.y,ct.z),u.push(Rt/T),u.push(1-lt/b),W+=1}}for(let lt=0;lt<b;lt++)for(let xt=0;xt<T;xt++){const Rt=d+xt+Z*lt,kt=d+xt+Z*(lt+1),F=d+(xt+1)+Z*(lt+1),U=d+(xt+1)+Z*lt;c.push(Rt,kt,U),c.push(kt,F,U),k+=6}a.addGroup(f,k,w),f+=k,d+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function cs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function je(i){const t={};for(let e=0;e<i.length;e++){const n=cs(i[e]);for(const s in n)t[s]=n[s]}return t}function td(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function rh(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}const Yr={clone:cs,merge:je};var ed=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class pe extends ci{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ed,this.fragmentShader=nd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cs(t.uniforms),this.uniformsGroups=td(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class ic extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=Vn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ei=new y,Gc=new st,Hc=new st;class an extends ic{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ws*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Is*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ws*2*Math.atan(Math.tan(Is*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ei.x,ei.y).multiplyScalar(-t/ei.z),ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ei.x,ei.y).multiplyScalar(-t/ei.z)}getViewSize(t,e){return this.getViewBounds(t,Gc,Hc),e.subVectors(Hc,Gc)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Is*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Wi=-90,Xi=1;class id extends ye{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new an(Wi,Xi,t,e);s.layers=this.layers,this.add(s);const r=new an(Wi,Xi,t,e);r.layers=this.layers,this.add(r);const o=new an(Wi,Xi,t,e);o.layers=this.layers,this.add(o);const a=new an(Wi,Xi,t,e);a.layers=this.layers,this.add(a);const c=new an(Wi,Xi,t,e);c.layers=this.layers,this.add(c);const l=new an(Wi,Xi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Xr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class oh extends We{constructor(t=[],e=rs,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class sd extends ln{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new oh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:bn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new xn(5,5,5),r=new pe({name:"CubemapFromEquirect",uniforms:cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:si});r.uniforms.tEquirect.value=e;const o=new O(s,r),a=e.minFilter;return e.minFilter===ni&&(e.minFilter=bn),new id(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}class At extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const rd={type:"move"};class Ao{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new At,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new At,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new At,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new y),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&d>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(rd)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new At;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class sc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ht(t),this.density=e}clone(){return new sc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Ca extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qe,this.environmentIntensity=1,this.environmentRotation=new Qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class od{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Aa,this.updateRanges=[],this.version=0,this.uuid=Rn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Rn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Rn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ze=new y;class Zr{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.applyMatrix4(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.applyNormalMatrix(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.transformDirection(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Sn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Sn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Sn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Sn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new qt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Zr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Se extends ci{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ht(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let qi;const ys=new y,Yi=new y,Zi=new y,ji=new st,ws=new st,ah=new he,_r=new y,Ss=new y,Mr=new y,Wc=new st,Co=new st,Xc=new st;class Te extends ye{constructor(t=new Se){if(super(),this.isSprite=!0,this.type="Sprite",qi===void 0){qi=new $t;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new od(e,5);qi.setIndex([0,1,2,0,2,3]),qi.setAttribute("position",new Zr(n,3,0,!1)),qi.setAttribute("uv",new Zr(n,2,3,!1))}this.geometry=qi,this.material=t,this.center=new st(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Yi.setFromMatrixScale(this.matrixWorld),ah.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Zi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Yi.multiplyScalar(-Zi.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const o=this.center;yr(_r.set(-.5,-.5,0),Zi,o,Yi,s,r),yr(Ss.set(.5,-.5,0),Zi,o,Yi,s,r),yr(Mr.set(.5,.5,0),Zi,o,Yi,s,r),Wc.set(0,0),Co.set(1,0),Xc.set(1,1);let a=t.ray.intersectTriangle(_r,Ss,Mr,!1,ys);if(a===null&&(yr(Ss.set(-.5,.5,0),Zi,o,Yi,s,r),Co.set(0,1),a=t.ray.intersectTriangle(_r,Mr,Ss,!1,ys),a===null))return;const c=t.ray.origin.distanceTo(ys);c<t.near||c>t.far||e.push({distance:c,point:ys.clone(),uv:gn.getInterpolation(ys,_r,Ss,Mr,Wc,Co,Xc,new st),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function yr(i,t,e,n,s,r){ji.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ws.x=r*ji.x-s*ji.y,ws.y=s*ji.x+r*ji.y):ws.copy(ji),i.copy(t),i.x+=ws.x,i.y+=ws.y,i.applyMatrix4(ah)}class ad extends We{constructor(t=null,e=1,n=1,s,r,o,a,c,l=cn,h=cn,u,d){super(null,o,a,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ls extends qt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const $i=new he,qc=new he,wr=[],Yc=new Ai,cd=new he,bs=new O,Ts=new Ci;class kn extends O{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ls(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,cd)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ai),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,$i),Yc.copy(t.boundingBox).applyMatrix4($i),this.boundingBox.union(Yc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ci),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,$i),Ts.copy(t.boundingSphere).applyMatrix4($i),this.boundingSphere.union(Ts)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(bs.geometry=this.geometry,bs.material=this.material,bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ts.copy(this.boundingSphere),Ts.applyMatrix4(n),t.ray.intersectsSphere(Ts)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,$i),qc.multiplyMatrices(n,$i),bs.matrixWorld=qc,bs.raycast(t,wr);for(let o=0,a=wr.length;o<a;o++){const c=wr[o];c.instanceId=r,c.object=this,e.push(c)}wr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ls(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ad(new Float32Array(s*this.count),s,this.count,$a,Cn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Ro=new y,ld=new y,hd=new Qt;class Mi{constructor(t=new y(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Ro.subVectors(n,e).cross(ld.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Ro),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||hd.getNormalMatrix(t),s=this.coplanarPoint(Ro).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const gi=new Ci,Sr=new y;class rc{constructor(t=new Mi,e=new Mi,n=new Mi,s=new Mi,r=new Mi,o=new Mi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Vn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],v=s[10],m=s[11],p=s[12],S=s[13],_=s[14],x=s[15];if(n[0].setComponents(c-r,d-l,m-f,x-p).normalize(),n[1].setComponents(c+r,d+l,m+f,x+p).normalize(),n[2].setComponents(c+o,d+h,m+g,x+S).normalize(),n[3].setComponents(c-o,d-h,m-g,x-S).normalize(),n[4].setComponents(c-a,d-u,m-v,x-_).normalize(),e===Vn)n[5].setComponents(c+a,d+u,m+v,x+_).normalize();else if(e===Xr)n[5].setComponents(a,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(t){return gi.center.set(0,0,0),gi.radius=.7071067811865476,gi.applyMatrix4(t.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Sr.x=s.normal.x>0?t.max.x:t.min.x,Sr.y=s.normal.y>0?t.max.y:t.min.y,Sr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Sr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class ls extends ci{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ht(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const jr=new y,$r=new y,Zc=new he,Es=new to,br=new Ci,Po=new y,jc=new y;class oc extends ye{constructor(t=new $t,e=new ls){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)jr.fromBufferAttribute(e,s-1),$r.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=jr.distanceTo($r);t.setAttribute("lineDistance",new jt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),br.copy(n.boundingSphere),br.applyMatrix4(s),br.radius+=r,t.ray.intersectsSphere(br)===!1)return;Zc.copy(s).invert(),Es.copy(t.ray).applyMatrix4(Zc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let v=f,m=g-1;v<m;v+=l){const p=h.getX(v),S=h.getX(v+1),_=Tr(this,t,Es,c,p,S,v);_&&e.push(_)}if(this.isLineLoop){const v=h.getX(g-1),m=h.getX(f),p=Tr(this,t,Es,c,v,m,g-1);p&&e.push(p)}}else{const f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let v=f,m=g-1;v<m;v+=l){const p=Tr(this,t,Es,c,v,v+1,v);p&&e.push(p)}if(this.isLineLoop){const v=Tr(this,t,Es,c,g-1,f,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Tr(i,t,e,n,s,r,o){const a=i.geometry.attributes.position;if(jr.fromBufferAttribute(a,s),$r.fromBufferAttribute(a,r),e.distanceSqToSegment(jr,$r,Po,jc)>n)return;Po.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Po);if(!(l<t.near||l>t.far))return{distance:l,point:jc.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const $c=new y,Jc=new y;class Ra extends oc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)$c.fromBufferAttribute(e,s),Jc.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+$c.distanceTo(Jc);t.setAttribute("lineDistance",new jt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class tn extends ci{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ht(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Kc=new he,Pa=new to,Er=new Ci,Ar=new y;class ke extends ye{constructor(t=new $t,e=new tn){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Er.copy(n.boundingSphere),Er.applyMatrix4(s),Er.radius+=r,t.ray.intersectsSphere(Er)===!1)return;Kc.copy(s).invert(),Pa.copy(t.ray).applyMatrix4(Kc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let g=d,v=f;g<v;g++){const m=l.getX(g);Ar.fromBufferAttribute(u,m),Qc(Ar,m,c,s,t,e,this)}}else{const d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let g=d,v=f;g<v;g++)Ar.fromBufferAttribute(u,g),Qc(Ar,g,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Qc(i,t,e,n,s,r,o){const a=Pa.distanceSqToPoint(i);if(a<e){const c=new y;Pa.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class dn extends We{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ac extends We{constructor(t,e,n=oi,s,r,o,a=cn,c=cn,l,h=Gs){if(h!==Gs&&h!==Hs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ec(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Dn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);const h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new st:new y);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new y,s=[],r=[],o=[],a=new y,c=new he;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new y)}r[0]=new y,o[0]=new y;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(ie(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(ie(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class cc extends Dn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new st){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class ud extends cc{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function lc(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let d=(o-r)/l-(a-r)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+u)+(c-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const Cr=new y,Io=new lc,Do=new lc,Lo=new lc;class le extends Dn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new y){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Cr.subVectors(s[0],s[1]).add(s[0]),l=Cr);const u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Cr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Cr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Io.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,g,v,m),Do.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,g,v,m),Lo.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Io.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Do.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Lo.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(Io.calc(c),Do.calc(c),Lo.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new y().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function tl(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function dd(i,t){const e=1-i;return e*e*t}function fd(i,t){return 2*(1-i)*i*t}function pd(i,t){return i*i*t}function Us(i,t,e,n){return dd(i,t)+fd(i,e)+pd(i,n)}function md(i,t){const e=1-i;return e*e*e*t}function gd(i,t){const e=1-i;return 3*e*e*i*t}function vd(i,t){return 3*(1-i)*i*i*t}function xd(i,t){return i*i*i*t}function Ns(i,t,e,n,s){return md(i,t)+gd(i,e)+vd(i,n)+xd(i,s)}class ch extends Dn{constructor(t=new st,e=new st,n=new st,s=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new st){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ns(t,s.x,r.x,o.x,a.x),Ns(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class _d extends Dn{constructor(t=new y,e=new y,n=new y,s=new y){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new y){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ns(t,s.x,r.x,o.x,a.x),Ns(t,s.y,r.y,o.y,a.y),Ns(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class lh extends Dn{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class hc extends Dn{constructor(t=new y,e=new y){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new y){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new y){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class hh extends Dn{constructor(t=new st,e=new st,n=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new st){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Us(t,s.x,r.x,o.x),Us(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class uh extends Dn{constructor(t=new y,e=new y,n=new y){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new y){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Us(t,s.x,r.x,o.x),Us(t,s.y,r.y,o.y),Us(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class dh extends Dn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(tl(a,c.x,l.x,h.x,u.x),tl(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new st().fromArray(s))}return this}}var Jr=Object.freeze({__proto__:null,ArcCurve:ud,CatmullRomCurve3:le,CubicBezierCurve:ch,CubicBezierCurve3:_d,EllipseCurve:cc,LineCurve:lh,LineCurve3:hc,QuadraticBezierCurve:hh,QuadraticBezierCurve3:uh,SplineCurve:dh});class Md extends Dn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Jr[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Jr[s.type]().fromJSON(s))}return this}}class Ia extends Md{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new lh(this.currentPoint.clone(),new st(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new hh(this.currentPoint.clone(),new st(t,e),new st(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new ch(this.currentPoint.clone(),new st(t,e),new st(n,s),new st(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new dh(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){const l=new cc(t,e,n,s,r,o,a,c);if(this.curves.length>0){const u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class An extends $t{constructor(t=[new st(0,-.5),new st(.5,0),new st(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=ie(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],h=1/e,u=new y,d=new st,f=new y,g=new y,v=new y;let m=0,p=0;for(let S=0;S<=t.length-1;S++)switch(S){case 0:m=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,f.x=p*1,f.y=-m,f.z=p*0,v.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(v.x,v.y,v.z);break;default:m=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),c.push(f.x,f.y,f.z),v.copy(g)}for(let S=0;S<=e;S++){const _=n+S*h*s,x=Math.sin(_),C=Math.cos(_);for(let A=0;A<=t.length-1;A++){u.x=t[A].x*x,u.y=t[A].y,u.z=t[A].x*C,o.push(u.x,u.y,u.z),d.x=S/e,d.y=A/(t.length-1),a.push(d.x,d.y);const T=c[3*A+0]*x,b=c[3*A+1],w=c[3*A+0]*C;l.push(T,b,w)}}for(let S=0;S<e;S++)for(let _=0;_<t.length-1;_++){const x=_+S*t.length,C=x,A=x+t.length,T=x+t.length+1,b=x+1;r.push(C,A,b),r.push(T,b,A)}this.setIndex(r),this.setAttribute("position",new jt(o,3)),this.setAttribute("uv",new jt(a,2)),this.setAttribute("normal",new jt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.points,t.segments,t.phiStart,t.phiLength)}}class Yn extends An{constructor(t=1,e=1,n=4,s=8){const r=new Ia;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:s}}static fromJSON(t){return new Yn(t.radius,t.length,t.capSegments,t.radialSegments)}}class Ti extends $t{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new y,h=new st;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new jt(o,3)),this.setAttribute("normal",new jt(a,3)),this.setAttribute("uv",new jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ti(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Kt extends $t{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const v=[],m=n/2;let p=0;S(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new jt(u,3)),this.setAttribute("normal",new jt(d,3)),this.setAttribute("uv",new jt(f,2));function S(){const x=new y,C=new y;let A=0;const T=(e-t)/n;for(let b=0;b<=r;b++){const w=[],M=b/r,P=M*(e-t)+t;for(let N=0;N<=s;N++){const B=N/s,H=B*c+a,Z=Math.sin(H),Y=Math.cos(H);C.x=P*Z,C.y=-M*n+m,C.z=P*Y,u.push(C.x,C.y,C.z),x.set(Z,T,Y).normalize(),d.push(x.x,x.y,x.z),f.push(B,1-M),w.push(g++)}v.push(w)}for(let b=0;b<s;b++)for(let w=0;w<r;w++){const M=v[w][b],P=v[w+1][b],N=v[w+1][b+1],B=v[w][b+1];(t>0||w!==0)&&(h.push(M,P,B),A+=3),(e>0||w!==r-1)&&(h.push(P,N,B),A+=3)}l.addGroup(p,A,0),p+=A}function _(x){const C=g,A=new st,T=new y;let b=0;const w=x===!0?t:e,M=x===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,m*M,0),d.push(0,M,0),f.push(.5,.5),g++;const P=g;for(let N=0;N<=s;N++){const H=N/s*c+a,Z=Math.cos(H),Y=Math.sin(H);T.x=w*Y,T.y=m*M,T.z=w*Z,u.push(T.x,T.y,T.z),d.push(0,M,0),A.x=Z*.5+.5,A.y=Y*.5*M+.5,f.push(A.x,A.y),g++}for(let N=0;N<s;N++){const B=C+N,H=P+N;x===!0?h.push(H,H+1,B):h.push(H+1,H,B),b+=3}l.addGroup(p,b,x===!0?1:2),p+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Kt(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Gn extends Kt{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new Gn(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class eo extends $t{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new jt(r,3)),this.setAttribute("normal",new jt(r.slice(),3)),this.setAttribute("uv",new jt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(S){const _=new y,x=new y,C=new y;for(let A=0;A<e.length;A+=3)f(e[A+0],_),f(e[A+1],x),f(e[A+2],C),c(_,x,C,S)}function c(S,_,x,C){const A=C+1,T=[];for(let b=0;b<=A;b++){T[b]=[];const w=S.clone().lerp(x,b/A),M=_.clone().lerp(x,b/A),P=A-b;for(let N=0;N<=P;N++)N===0&&b===A?T[b][N]=w:T[b][N]=w.clone().lerp(M,N/P)}for(let b=0;b<A;b++)for(let w=0;w<2*(A-b)-1;w++){const M=Math.floor(w/2);w%2===0?(d(T[b][M+1]),d(T[b+1][M]),d(T[b][M])):(d(T[b][M+1]),d(T[b+1][M+1]),d(T[b+1][M]))}}function l(S){const _=new y;for(let x=0;x<r.length;x+=3)_.x=r[x+0],_.y=r[x+1],_.z=r[x+2],_.normalize().multiplyScalar(S),r[x+0]=_.x,r[x+1]=_.y,r[x+2]=_.z}function h(){const S=new y;for(let _=0;_<r.length;_+=3){S.x=r[_+0],S.y=r[_+1],S.z=r[_+2];const x=m(S)/2/Math.PI+.5,C=p(S)/Math.PI+.5;o.push(x,1-C)}g(),u()}function u(){for(let S=0;S<o.length;S+=6){const _=o[S+0],x=o[S+2],C=o[S+4],A=Math.max(_,x,C),T=Math.min(_,x,C);A>.9&&T<.1&&(_<.2&&(o[S+0]+=1),x<.2&&(o[S+2]+=1),C<.2&&(o[S+4]+=1))}}function d(S){r.push(S.x,S.y,S.z)}function f(S,_){const x=S*3;_.x=t[x+0],_.y=t[x+1],_.z=t[x+2]}function g(){const S=new y,_=new y,x=new y,C=new y,A=new st,T=new st,b=new st;for(let w=0,M=0;w<r.length;w+=9,M+=6){S.set(r[w+0],r[w+1],r[w+2]),_.set(r[w+3],r[w+4],r[w+5]),x.set(r[w+6],r[w+7],r[w+8]),A.set(o[M+0],o[M+1]),T.set(o[M+2],o[M+3]),b.set(o[M+4],o[M+5]),C.copy(S).add(_).add(x).divideScalar(3);const P=m(C);v(A,M+0,S,P),v(T,M+2,_,P),v(b,M+4,x,P)}}function v(S,_,x,C){C<0&&S.x===1&&(o[_]=S.x-1),x.x===0&&x.z===0&&(o[_]=C/2/Math.PI+.5)}function m(S){return Math.atan2(S.z,-S.x)}function p(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new eo(t.vertices,t.indices,t.radius,t.details)}}class Fs extends eo{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Fs(t.radius,t.detail)}}class uc extends Ia{constructor(t){super(t),this.uuid=Rn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Ia().fromJSON(s))}return this}}function yd(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=fh(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Ed(i,t,r,e)),i.length>80*e){a=1/0,c=1/0;let h=-1/0,u=-1/0;for(let d=e;d<s;d+=e){const f=i[d],g=i[d+1];f<a&&(a=f),g<c&&(c=g),f>h&&(h=f),g>u&&(u=g)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Xs(r,o,e,a,c,l,0),o}function fh(i,t,e,n,s){let r;if(s===Od(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=el(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=el(o/n|0,i[o],i[o+1],r);return r&&hs(r,r.next)&&(Ys(r),r=r.next),r}function Ei(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(hs(e,e.next)||be(e.prev,e,e.next)===0)){if(Ys(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Xs(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Id(i,n,s,r);let a=i;for(;i.prev!==i.next;){const c=i.prev,l=i.next;if(r?Sd(i,n,s,r):wd(i)){t.push(c.i,i.i,l.i),Ys(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=bd(Ei(i),t),Xs(i,t,e,n,s,r,2)):o===2&&Td(i,t,e,n,s,r):Xs(Ei(i),t,e,n,s,r,1);break}}}function wd(i){const t=i.prev,e=i,n=i.next;if(be(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),d=Math.max(s,r,o),f=Math.max(a,c,l);let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Rs(s,a,r,c,o,l,g.x,g.y)&&be(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Sd(i,t,e,n){const s=i.prev,r=i,o=i.next;if(be(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,c,l),g=Math.min(h,u,d),v=Math.max(a,c,l),m=Math.max(h,u,d),p=Da(f,g,t,e,n),S=Da(v,m,t,e,n);let _=i.prevZ,x=i.nextZ;for(;_&&_.z>=p&&x&&x.z<=S;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Rs(a,h,c,u,l,d,_.x,_.y)&&be(_.prev,_,_.next)>=0||(_=_.prevZ,x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Rs(a,h,c,u,l,d,x.x,x.y)&&be(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;_&&_.z>=p;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Rs(a,h,c,u,l,d,_.x,_.y)&&be(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;x&&x.z<=S;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Rs(a,h,c,u,l,d,x.x,x.y)&&be(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function bd(i,t){let e=i;do{const n=e.prev,s=e.next.next;!hs(n,s)&&mh(n,e,e.next,s)&&qs(n,s)&&qs(s,n)&&(t.push(n.i,e.i,s.i),Ys(e),Ys(e.next),e=i=s),e=e.next}while(e!==i);return Ei(e)}function Td(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Ud(o,a)){let c=gh(o,a);o=Ei(o,o.next),c=Ei(c,c.next),Xs(o,t,e,n,s,r,0),Xs(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Ed(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=fh(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Ld(l))}s.sort(Ad);for(let r=0;r<s.length;r++)e=Cd(s[r],e);return e}function Ad(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Cd(i,t){const e=Rd(i,t);if(!e)return t;const n=gh(e,i);return Ei(n,n.next),Ei(e,e.next)}function Rd(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(hs(i,e))return e;do{if(hs(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,c=o.x,l=o.y;let h=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&ph(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){const u=Math.abs(s-e.y)/(n-e.x);qs(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&Pd(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function Pd(i,t){return be(i.prev,i,t.prev)<0&&be(t.next,i,i.next)<0}function Id(i,t,e,n){let s=i;do s.z===0&&(s.z=Da(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Dd(s)}function Dd(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Da(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Ld(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function ph(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Rs(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&ph(i,t,e,n,s,r,o,a)}function Ud(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Nd(i,t)&&(qs(i,t)&&qs(t,i)&&Fd(i,t)&&(be(i.prev,i,t.prev)||be(i,t.prev,t))||hs(i,t)&&be(i.prev,i,i.next)>0&&be(t.prev,t,t.next)>0)}function be(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function hs(i,t){return i.x===t.x&&i.y===t.y}function mh(i,t,e,n){const s=Pr(be(i,t,e)),r=Pr(be(i,t,n)),o=Pr(be(e,n,i)),a=Pr(be(e,n,t));return!!(s!==r&&o!==a||s===0&&Rr(i,e,t)||r===0&&Rr(i,n,t)||o===0&&Rr(e,i,n)||a===0&&Rr(e,t,n))}function Rr(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Pr(i){return i>0?1:i<0?-1:0}function Nd(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&mh(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function qs(i,t){return be(i.prev,i,i.next)<0?be(i,t,i.next)>=0&&be(i,i.prev,t)>=0:be(i,t,i.prev)<0||be(i,i.next,t)<0}function Fd(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function gh(i,t){const e=La(i.i,i.x,i.y),n=La(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function el(i,t,e,n){const s=La(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ys(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function La(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Od(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class Bd{static triangulate(t,e,n=2){return yd(t,e,n)}}class Os{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Os.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];nl(t),il(n,t);let o=t.length;e.forEach(nl);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,il(n,e[c]);const a=Bd.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function nl(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function il(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class no extends $t{constructor(t=new uc([new st(.5,.5),new st(-.5,.5),new st(-.5,-.5),new st(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new jt(s,3)),this.setAttribute("uv",new jt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,S=e.UVGenerator!==void 0?e.UVGenerator:zd;let _,x=!1,C,A,T,b;p&&(_=p.getSpacedPoints(h),x=!0,d=!1,C=p.computeFrenetFrames(h,!1),A=new y,T=new y,b=new y),d||(m=0,f=0,g=0,v=0);const w=a.extractPoints(l);let M=w.shape;const P=w.holes;if(!Os.isClockWise(M)){M=M.reverse();for(let $=0,ut=P.length;$<ut;$++){const tt=P[$];Os.isClockWise(tt)&&(P[$]=tt.reverse())}}function B($){const tt=10000000000000001e-36;let yt=$[0];for(let rt=1;rt<=$.length;rt++){const I=rt%$.length,E=$[I],X=E.x-yt.x,et=E.y-yt.y,ot=X*X+et*et,j=Math.max(Math.abs(E.x),Math.abs(E.y),Math.abs(yt.x),Math.abs(yt.y)),gt=tt*j*j;if(ot<=gt){$.splice(I,1),rt--;continue}yt=E}}B(M),P.forEach(B);const H=P.length,Z=M;for(let $=0;$<H;$++){const ut=P[$];M=M.concat(ut)}function Y($,ut,tt){return ut||console.error("THREE.ExtrudeGeometry: vec does not exist"),$.clone().addScaledVector(ut,tt)}const W=M.length;function k($,ut,tt){let yt,rt,I;const E=$.x-ut.x,X=$.y-ut.y,et=tt.x-$.x,ot=tt.y-$.y,j=E*E+X*X,gt=E*ot-X*et;if(Math.abs(gt)>Number.EPSILON){const pt=Math.sqrt(j),Mt=Math.sqrt(et*et+ot*ot),Xt=ut.x-X/pt,mt=ut.y+E/pt,Tt=tt.x-ot/Mt,Bt=tt.y+et/Mt,zt=((Tt-Xt)*ot-(Bt-mt)*et)/(E*ot-X*et);yt=Xt+E*zt-$.x,rt=mt+X*zt-$.y;const Ct=yt*yt+rt*rt;if(Ct<=2)return new st(yt,rt);I=Math.sqrt(Ct/2)}else{let pt=!1;E>Number.EPSILON?et>Number.EPSILON&&(pt=!0):E<-Number.EPSILON?et<-Number.EPSILON&&(pt=!0):Math.sign(X)===Math.sign(ot)&&(pt=!0),pt?(yt=-X,rt=E,I=Math.sqrt(j)):(yt=E,rt=X,I=Math.sqrt(j/2))}return new st(yt/I,rt/I)}const ct=[];for(let $=0,ut=Z.length,tt=ut-1,yt=$+1;$<ut;$++,tt++,yt++)tt===ut&&(tt=0),yt===ut&&(yt=0),ct[$]=k(Z[$],Z[tt],Z[yt]);const lt=[];let xt,Rt=ct.concat();for(let $=0,ut=H;$<ut;$++){const tt=P[$];xt=[];for(let yt=0,rt=tt.length,I=rt-1,E=yt+1;yt<rt;yt++,I++,E++)I===rt&&(I=0),E===rt&&(E=0),xt[yt]=k(tt[yt],tt[I],tt[E]);lt.push(xt),Rt=Rt.concat(xt)}const kt=[],F=[];for(let $=0;$<m;$++){const ut=$/m,tt=f*Math.cos(ut*Math.PI/2),yt=g*Math.sin(ut*Math.PI/2)+v;for(let rt=0,I=Z.length;rt<I;rt++){const E=Y(Z[rt],ct[rt],yt);wt(E.x,E.y,-tt),ut==0&&kt.push(E)}for(let rt=0,I=H;rt<I;rt++){const E=P[rt];xt=lt[rt];const X=[];for(let et=0,ot=E.length;et<ot;et++){const j=Y(E[et],xt[et],yt);wt(j.x,j.y,-tt),ut==0&&X.push(j)}ut==0&&F.push(X)}}const U=Os.triangulateShape(kt,F),z=U.length,V=g+v;for(let $=0;$<W;$++){const ut=d?Y(M[$],Rt[$],V):M[$];x?(T.copy(C.normals[0]).multiplyScalar(ut.x),A.copy(C.binormals[0]).multiplyScalar(ut.y),b.copy(_[0]).add(T).add(A),wt(b.x,b.y,b.z)):wt(ut.x,ut.y,0)}for(let $=1;$<=h;$++)for(let ut=0;ut<W;ut++){const tt=d?Y(M[ut],Rt[ut],V):M[ut];x?(T.copy(C.normals[$]).multiplyScalar(tt.x),A.copy(C.binormals[$]).multiplyScalar(tt.y),b.copy(_[$]).add(T).add(A),wt(b.x,b.y,b.z)):wt(tt.x,tt.y,u/h*$)}for(let $=m-1;$>=0;$--){const ut=$/m,tt=f*Math.cos(ut*Math.PI/2),yt=g*Math.sin(ut*Math.PI/2)+v;for(let rt=0,I=Z.length;rt<I;rt++){const E=Y(Z[rt],ct[rt],yt);wt(E.x,E.y,u+tt)}for(let rt=0,I=P.length;rt<I;rt++){const E=P[rt];xt=lt[rt];for(let X=0,et=E.length;X<et;X++){const ot=Y(E[X],xt[X],yt);x?wt(ot.x,ot.y+_[h-1].y,_[h-1].x+tt):wt(ot.x,ot.y,u+tt)}}}J(),at();function J(){const $=s.length/3;if(d){let ut=0,tt=W*ut;for(let yt=0;yt<z;yt++){const rt=U[yt];Lt(rt[2]+tt,rt[1]+tt,rt[0]+tt)}ut=h+m*2,tt=W*ut;for(let yt=0;yt<z;yt++){const rt=U[yt];Lt(rt[0]+tt,rt[1]+tt,rt[2]+tt)}}else{for(let ut=0;ut<z;ut++){const tt=U[ut];Lt(tt[2],tt[1],tt[0])}for(let ut=0;ut<z;ut++){const tt=U[ut];Lt(tt[0]+W*h,tt[1]+W*h,tt[2]+W*h)}}n.addGroup($,s.length/3-$,0)}function at(){const $=s.length/3;let ut=0;dt(Z,ut),ut+=Z.length;for(let tt=0,yt=P.length;tt<yt;tt++){const rt=P[tt];dt(rt,ut),ut+=rt.length}n.addGroup($,s.length/3-$,1)}function dt($,ut){let tt=$.length;for(;--tt>=0;){const yt=tt;let rt=tt-1;rt<0&&(rt=$.length-1);for(let I=0,E=h+m*2;I<E;I++){const X=W*I,et=W*(I+1),ot=ut+yt+X,j=ut+rt+X,gt=ut+rt+et,pt=ut+yt+et;Ft(ot,j,gt,pt)}}}function wt($,ut,tt){c.push($),c.push(ut),c.push(tt)}function Lt($,ut,tt){L($),L(ut),L(tt);const yt=s.length/3,rt=S.generateTopUV(n,s,yt-3,yt-2,yt-1);Ht(rt[0]),Ht(rt[1]),Ht(rt[2])}function Ft($,ut,tt,yt){L($),L(ut),L(yt),L(ut),L(tt),L(yt);const rt=s.length/3,I=S.generateSideWallUV(n,s,rt-6,rt-3,rt-2,rt-1);Ht(I[0]),Ht(I[1]),Ht(I[3]),Ht(I[1]),Ht(I[2]),Ht(I[3])}function L($){s.push(c[$*3+0]),s.push(c[$*3+1]),s.push(c[$*3+2])}function Ht($){r.push($.x),r.push($.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Vd(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Jr[s.type]().fromJSON(s)),new no(n,t.options)}}const zd={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new st(r,o),new st(a,c),new st(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],f=t[s*3+1],g=t[s*3+2],v=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new st(o,1-c),new st(l,1-u),new st(d,1-g),new st(v,1-p)]:[new st(a,1-c),new st(h,1-u),new st(f,1-g),new st(m,1-p)]}};function Vd(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class dc extends eo{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new dc(t.radius,t.detail)}}class ze extends $t{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,d=e/c,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const S=p*d-o;for(let _=0;_<l;_++){const x=_*u-r;g.push(x,-S,0),v.push(0,0,1),m.push(_/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let S=0;S<a;S++){const _=S+l*p,x=S+l*(p+1),C=S+1+l*(p+1),A=S+1+l*p;f.push(_,x,A),f.push(x,C,A)}this.setIndex(f),this.setAttribute("position",new jt(g,3)),this.setAttribute("normal",new jt(v,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.width,t.height,t.widthSegments,t.heightSegments)}}class Pn extends $t{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],c=[],l=[],h=[];let u=t;const d=(e-t)/s,f=new y,g=new st;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){const p=r+m/n*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let v=0;v<s;v++){const m=v*(n+1);for(let p=0;p<n;p++){const S=p+m,_=S,x=S+n+1,C=S+n+2,A=S+1;a.push(_,x,A),a.push(x,C,A)}}this.setIndex(a),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(l,3)),this.setAttribute("uv",new jt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Pn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Dt extends $t{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],u=new y,d=new y,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const S=[],_=p/n;let x=0;p===0&&o===0?x=.5/e:p===n&&c===Math.PI&&(x=-.5/e);for(let C=0;C<=e;C++){const A=C/e;u.x=-t*Math.cos(s+A*r)*Math.sin(o+_*a),u.y=t*Math.cos(o+_*a),u.z=t*Math.sin(s+A*r)*Math.sin(o+_*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),m.push(A+x,1-_),S.push(l++)}h.push(S)}for(let p=0;p<n;p++)for(let S=0;S<e;S++){const _=h[p][S+1],x=h[p][S],C=h[p+1][S],A=h[p+1][S+1];(p!==0||o>0)&&f.push(_,x,A),(p!==n-1||c<Math.PI)&&f.push(x,C,A)}this.setIndex(f),this.setAttribute("position",new jt(g,3)),this.setAttribute("normal",new jt(v,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Dt(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Be extends $t{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],c=[],l=[],h=new y,u=new y,d=new y;for(let f=0;f<=n;f++)for(let g=0;g<=s;g++){const v=g/s*r,m=f/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(v),u.y=(t+e*Math.cos(m))*Math.sin(v),u.z=e*Math.sin(m),a.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(g/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=s;g++){const v=(s+1)*f+g-1,m=(s+1)*(f-1)+g-1,p=(s+1)*(f-1)+g,S=(s+1)*f+g;o.push(v,m,S),o.push(m,p,S)}this.setIndex(o),this.setAttribute("position",new jt(a,3)),this.setAttribute("normal",new jt(c,3)),this.setAttribute("uv",new jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Be(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class ge extends $t{constructor(t=new uh(new y(-1,-1,0),new y(-1,1,0),new y(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new y,c=new y,l=new st;let h=new y;const u=[],d=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new jt(u,3)),this.setAttribute("normal",new jt(d,3)),this.setAttribute("uv",new jt(f,2));function v(){for(let _=0;_<e;_++)m(_);m(r===!1?e:0),S(),p()}function m(_){h=t.getPointAt(_/e,h);const x=o.normals[_],C=o.binormals[_];for(let A=0;A<=s;A++){const T=A/s*Math.PI*2,b=Math.sin(T),w=-Math.cos(T);c.x=w*x.x+b*C.x,c.y=w*x.y+b*C.y,c.z=w*x.z+b*C.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function p(){for(let _=1;_<=e;_++)for(let x=1;x<=s;x++){const C=(s+1)*(_-1)+(x-1),A=(s+1)*_+(x-1),T=(s+1)*_+x,b=(s+1)*(_-1)+x;g.push(C,A,b),g.push(A,T,b)}}function S(){for(let _=0;_<=e;_++)for(let x=0;x<=s;x++)l.x=_/e,l.y=x/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new ge(new Jr[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class Pe extends ci{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ht(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ht(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Jl,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Zt extends Pe{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new st(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ie(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ht(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ht(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ht(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class kd extends ci{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ou,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Gd extends ci{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class fc extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ht(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Hd extends fc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ht(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Uo=new he,sl=new y,rl=new y;class vh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new st(512,512),this.map=null,this.mapPass=null,this.matrix=new he,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rc,this._frameExtents=new st(1,1),this._viewportCount=1,this._viewports=[new ve(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;sl.setFromMatrixPosition(t.matrixWorld),e.position.copy(sl),rl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(rl),e.updateMatrixWorld(),Uo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Uo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Uo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const ol=new he,As=new y,No=new y;class Wd extends vh{constructor(){super(new an(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new st(4,2),this._viewportCount=6,this._viewports=[new ve(2,1,1,1),new ve(0,1,1,1),new ve(3,1,1,1),new ve(1,1,1,1),new ve(3,0,1,1),new ve(1,0,1,1)],this._cubeDirections=[new y(1,0,0),new y(-1,0,0),new y(0,0,1),new y(0,0,-1),new y(0,1,0),new y(0,-1,0)],this._cubeUps=[new y(0,1,0),new y(0,1,0),new y(0,1,0),new y(0,1,0),new y(0,0,1),new y(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),As.setFromMatrixPosition(t.matrixWorld),n.position.copy(As),No.copy(n.position),No.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(No),n.updateMatrixWorld(),s.makeTranslation(-As.x,-As.y,-As.z),ol.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ol)}}class is extends fc{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Wd}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class pc extends ic{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Xd extends vh{constructor(){super(new pc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class al extends fc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new Xd}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class qd extends $t{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}class Yd extends an{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class Zd{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=cl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=cl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function cl(){return performance.now()}const ll=new he;class jd{constructor(t,e,n=0,s=1/0){this.ray=new to(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new nc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ll.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ll),this}intersectObject(t,e=!0,n=[]){return Ua(t,this,n,e),n.sort(hl),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ua(t[s],this,n,e);return n.sort(hl),n}}function hl(i,t){return i.distance-t.distance}function Ua(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Ua(r[o],t,e,!0)}}function ul(i,t,e,n){const s=$d(n);switch(e){case Xl:return i*t;case Yl:return i*t;case Zl:return i*t*2;case $a:return i*t/s.components*s.byteLength;case Ja:return i*t/s.components*s.byteLength;case jl:return i*t*2/s.components*s.byteLength;case Ka:return i*t*2/s.components*s.byteLength;case ql:return i*t*3/s.components*s.byteLength;case Tn:return i*t*4/s.components*s.byteLength;case Qa:return i*t*4/s.components*s.byteLength;case Nr:case Fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Or:case Br:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case na:case sa:return Math.max(i,16)*Math.max(t,8)/4;case ea:case ia:return Math.max(i,8)*Math.max(t,8)/2;case ra:case oa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case aa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ca:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case la:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ha:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ua:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case da:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case fa:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case pa:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ma:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ga:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case va:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case xa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case _a:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ma:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ya:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case zr:case wa:case Sa:return Math.ceil(i/4)*Math.ceil(t/4)*16;case $l:case ba:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ta:case Ea:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $d(i){switch(i){case Zn:case Gl:return{byteLength:1,components:1};case Vs:case Hl:case Wn:return{byteLength:2,components:1};case Za:case ja:return{byteLength:2,components:4};case oi:case Ya:case Cn:return{byteLength:4,components:1};case Wl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wa);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function xh(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Jd(i){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const v=u[f];i.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Kd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qd=`#ifdef USE_ALPHAHASH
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
#endif`,tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ef=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rf=`#ifdef USE_AOMAP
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
#endif`,of=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,af=`#ifdef USE_BATCHING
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
#endif`,cf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,lf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,uf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,df=`#ifdef USE_IRIDESCENCE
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
#endif`,ff=`#ifdef USE_BUMPMAP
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
#endif`,pf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,mf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,_f=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Mf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,yf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,wf=`#define PI 3.141592653589793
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
} // validated`,Sf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,bf=`vec3 transformedNormal = objectNormal;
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
#endif`,Tf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ef=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Af=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Pf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,If=`#ifdef USE_ENVMAP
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
#endif`,Df=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lf=`#ifdef USE_ENVMAP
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
#endif`,Uf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nf=`#ifdef USE_ENVMAP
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
#endif`,Ff=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Of=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vf=`#ifdef USE_GRADIENTMAP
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
}`,kf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Gf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Wf=`uniform bool receiveShadow;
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
#endif`,Xf=`#ifdef USE_ENVMAP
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
#endif`,qf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Yf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$f=`PhysicalMaterial material;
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
#endif`,Jf=`struct PhysicalMaterial {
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
}`,Kf=`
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
#endif`,Qf=`#if defined( RE_IndirectDiffuse )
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
#endif`,tp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ep=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,np=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ip=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,op=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ap=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,cp=`#if defined( USE_POINTS_UV )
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
#endif`,lp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,up=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,fp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pp=`#ifdef USE_MORPHTARGETS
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
#endif`,mp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,vp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,xp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,yp=`#ifdef USE_NORMALMAP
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
#endif`,wp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ep=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ap=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ip=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Dp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Lp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Up=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Np=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Op=`float getShadowMask() {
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
}`,Bp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zp=`#ifdef USE_SKINNING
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
#endif`,Vp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kp=`#ifdef USE_SKINNING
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
#endif`,Gp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Hp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qp=`#ifdef USE_TRANSMISSION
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
#endif`,Yp=`#ifdef USE_TRANSMISSION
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
#endif`,Zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,jp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$p=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Kp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qp=`uniform sampler2D t2D;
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
}`,t0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s0=`#include <common>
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
}`,r0=`#if DEPTH_PACKING == 3200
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
}`,o0=`#define DISTANCE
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
}`,a0=`#define DISTANCE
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
}`,c0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,l0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h0=`uniform float scale;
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
}`,u0=`uniform vec3 diffuse;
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
}`,d0=`#include <common>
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
}`,f0=`uniform vec3 diffuse;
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
}`,p0=`#define LAMBERT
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
}`,m0=`#define LAMBERT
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
}`,g0=`#define MATCAP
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
}`,v0=`#define MATCAP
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
}`,x0=`#define NORMAL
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
}`,_0=`#define NORMAL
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
}`,M0=`#define PHONG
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
}`,y0=`#define PHONG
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
}`,w0=`#define STANDARD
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
}`,S0=`#define STANDARD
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
}`,b0=`#define TOON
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
}`,T0=`#define TOON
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
}`,E0=`uniform float size;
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
}`,A0=`uniform vec3 diffuse;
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
}`,C0=`#include <common>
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
}`,R0=`uniform vec3 color;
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
}`,P0=`uniform float rotation;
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
}`,I0=`uniform vec3 diffuse;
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
}`,ne={alphahash_fragment:Kd,alphahash_pars_fragment:Qd,alphamap_fragment:tf,alphamap_pars_fragment:ef,alphatest_fragment:nf,alphatest_pars_fragment:sf,aomap_fragment:rf,aomap_pars_fragment:of,batching_pars_vertex:af,batching_vertex:cf,begin_vertex:lf,beginnormal_vertex:hf,bsdfs:uf,iridescence_fragment:df,bumpmap_pars_fragment:ff,clipping_planes_fragment:pf,clipping_planes_pars_fragment:mf,clipping_planes_pars_vertex:gf,clipping_planes_vertex:vf,color_fragment:xf,color_pars_fragment:_f,color_pars_vertex:Mf,color_vertex:yf,common:wf,cube_uv_reflection_fragment:Sf,defaultnormal_vertex:bf,displacementmap_pars_vertex:Tf,displacementmap_vertex:Ef,emissivemap_fragment:Af,emissivemap_pars_fragment:Cf,colorspace_fragment:Rf,colorspace_pars_fragment:Pf,envmap_fragment:If,envmap_common_pars_fragment:Df,envmap_pars_fragment:Lf,envmap_pars_vertex:Uf,envmap_physical_pars_fragment:Xf,envmap_vertex:Nf,fog_vertex:Ff,fog_pars_vertex:Of,fog_fragment:Bf,fog_pars_fragment:zf,gradientmap_pars_fragment:Vf,lightmap_pars_fragment:kf,lights_lambert_fragment:Gf,lights_lambert_pars_fragment:Hf,lights_pars_begin:Wf,lights_toon_fragment:qf,lights_toon_pars_fragment:Yf,lights_phong_fragment:Zf,lights_phong_pars_fragment:jf,lights_physical_fragment:$f,lights_physical_pars_fragment:Jf,lights_fragment_begin:Kf,lights_fragment_maps:Qf,lights_fragment_end:tp,logdepthbuf_fragment:ep,logdepthbuf_pars_fragment:np,logdepthbuf_pars_vertex:ip,logdepthbuf_vertex:sp,map_fragment:rp,map_pars_fragment:op,map_particle_fragment:ap,map_particle_pars_fragment:cp,metalnessmap_fragment:lp,metalnessmap_pars_fragment:hp,morphinstance_vertex:up,morphcolor_vertex:dp,morphnormal_vertex:fp,morphtarget_pars_vertex:pp,morphtarget_vertex:mp,normal_fragment_begin:gp,normal_fragment_maps:vp,normal_pars_fragment:xp,normal_pars_vertex:_p,normal_vertex:Mp,normalmap_pars_fragment:yp,clearcoat_normal_fragment_begin:wp,clearcoat_normal_fragment_maps:Sp,clearcoat_pars_fragment:bp,iridescence_pars_fragment:Tp,opaque_fragment:Ep,packing:Ap,premultiplied_alpha_fragment:Cp,project_vertex:Rp,dithering_fragment:Pp,dithering_pars_fragment:Ip,roughnessmap_fragment:Dp,roughnessmap_pars_fragment:Lp,shadowmap_pars_fragment:Up,shadowmap_pars_vertex:Np,shadowmap_vertex:Fp,shadowmask_pars_fragment:Op,skinbase_vertex:Bp,skinning_pars_vertex:zp,skinning_vertex:Vp,skinnormal_vertex:kp,specularmap_fragment:Gp,specularmap_pars_fragment:Hp,tonemapping_fragment:Wp,tonemapping_pars_fragment:Xp,transmission_fragment:qp,transmission_pars_fragment:Yp,uv_pars_fragment:Zp,uv_pars_vertex:jp,uv_vertex:$p,worldpos_vertex:Jp,background_vert:Kp,background_frag:Qp,backgroundCube_vert:t0,backgroundCube_frag:e0,cube_vert:n0,cube_frag:i0,depth_vert:s0,depth_frag:r0,distanceRGBA_vert:o0,distanceRGBA_frag:a0,equirect_vert:c0,equirect_frag:l0,linedashed_vert:h0,linedashed_frag:u0,meshbasic_vert:d0,meshbasic_frag:f0,meshlambert_vert:p0,meshlambert_frag:m0,meshmatcap_vert:g0,meshmatcap_frag:v0,meshnormal_vert:x0,meshnormal_frag:_0,meshphong_vert:M0,meshphong_frag:y0,meshphysical_vert:w0,meshphysical_frag:S0,meshtoon_vert:b0,meshtoon_frag:T0,points_vert:E0,points_frag:A0,shadow_vert:C0,shadow_frag:R0,sprite_vert:P0,sprite_frag:I0},It={common:{diffuse:{value:new ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qt}},envmap:{envMap:{value:null},envMapRotation:{value:new Qt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qt},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ht(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0},uvTransform:{value:new Qt}},sprite:{diffuse:{value:new ht(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}}},En={basic:{uniforms:je([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:je([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new ht(0)}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:je([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new ht(0)},specular:{value:new ht(1118481)},shininess:{value:30}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:je([It.common,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.roughnessmap,It.metalnessmap,It.fog,It.lights,{emissive:{value:new ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:je([It.common,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.gradientmap,It.fog,It.lights,{emissive:{value:new ht(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:je([It.common,It.bumpmap,It.normalmap,It.displacementmap,It.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:je([It.points,It.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:je([It.common,It.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:je([It.common,It.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:je([It.common,It.bumpmap,It.normalmap,It.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:je([It.sprite,It.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qt}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distanceRGBA:{uniforms:je([It.common,It.displacementmap,{referencePosition:{value:new y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distanceRGBA_vert,fragmentShader:ne.distanceRGBA_frag},shadow:{uniforms:je([It.lights,It.fog,{color:{value:new ht(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};En.physical={uniforms:je([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qt},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qt},sheen:{value:0},sheenColor:{value:new ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qt},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qt},attenuationDistance:{value:0},attenuationColor:{value:new ht(0)},specularColor:{value:new ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qt},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qt}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};const Ir={r:0,b:0,g:0},vi=new Qe,D0=new he;function L0(i,t,e,n,s,r,o){const a=new ht(0);let c=r===!0?0:1,l,h,u=null,d=0,f=null;function g(_){let x=_.isScene===!0?_.background:null;return x&&x.isTexture&&(x=(_.backgroundBlurriness>0?e:t).get(x)),x}function v(_){let x=!1;const C=g(_);C===null?p(a,c):C&&C.isColor&&(p(C,1),x=!0);const A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,x){const C=g(x);C&&(C.isCubeTexture||C.mapping===Qr)?(h===void 0&&(h=new O(new xn(1,1,1),new pe({name:"BackgroundCubeMaterial",uniforms:cs(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,T,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),vi.copy(x.backgroundRotation),vi.x*=-1,vi.y*=-1,vi.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),h.material.uniforms.envMap.value=C,h.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(D0.makeRotationFromEuler(vi)),h.material.toneMapped=ce.getTransfer(C.colorSpace)!==me,(u!==C||d!==C.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=C,d=C.version,f=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):C&&C.isTexture&&(l===void 0&&(l=new O(new ze(2,2),new pe({name:"BackgroundMaterial",uniforms:cs(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=C,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=ce.getTransfer(C.colorSpace)!==me,C.matrixAutoUpdate===!0&&C.updateMatrix(),l.material.uniforms.uvTransform.value.copy(C.matrix),(u!==C||d!==C.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=C,d=C.version,f=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,x){_.getRGB(Ir,rh(i)),n.buffers.color.setClear(Ir.r,Ir.g,Ir.b,x,o)}function S(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,x=1){a.set(_),c=x,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(_){c=_,p(a,c)},render:v,addToRenderList:m,dispose:S}}function U0(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(M,P,N,B,H){let Z=!1;const Y=u(B,N,P);r!==Y&&(r=Y,l(r.object)),Z=f(M,B,N,H),Z&&g(M,B,N,H),H!==null&&t.update(H,i.ELEMENT_ARRAY_BUFFER),(Z||o)&&(o=!1,x(M,P,N,B),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,P,N){const B=N.wireframe===!0;let H=n[M.id];H===void 0&&(H={},n[M.id]=H);let Z=H[P.id];Z===void 0&&(Z={},H[P.id]=Z);let Y=Z[B];return Y===void 0&&(Y=d(c()),Z[B]=Y),Y}function d(M){const P=[],N=[],B=[];for(let H=0;H<e;H++)P[H]=0,N[H]=0,B[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:N,attributeDivisors:B,object:M,attributes:{},index:null}}function f(M,P,N,B){const H=r.attributes,Z=P.attributes;let Y=0;const W=N.getAttributes();for(const k in W)if(W[k].location>=0){const lt=H[k];let xt=Z[k];if(xt===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(xt=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(xt=M.instanceColor)),lt===void 0||lt.attribute!==xt||xt&&lt.data!==xt.data)return!0;Y++}return r.attributesNum!==Y||r.index!==B}function g(M,P,N,B){const H={},Z=P.attributes;let Y=0;const W=N.getAttributes();for(const k in W)if(W[k].location>=0){let lt=Z[k];lt===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(lt=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(lt=M.instanceColor));const xt={};xt.attribute=lt,lt&&lt.data&&(xt.data=lt.data),H[k]=xt,Y++}r.attributes=H,r.attributesNum=Y,r.index=B}function v(){const M=r.newAttributes;for(let P=0,N=M.length;P<N;P++)M[P]=0}function m(M){p(M,0)}function p(M,P){const N=r.newAttributes,B=r.enabledAttributes,H=r.attributeDivisors;N[M]=1,B[M]===0&&(i.enableVertexAttribArray(M),B[M]=1),H[M]!==P&&(i.vertexAttribDivisor(M,P),H[M]=P)}function S(){const M=r.newAttributes,P=r.enabledAttributes;for(let N=0,B=P.length;N<B;N++)P[N]!==M[N]&&(i.disableVertexAttribArray(N),P[N]=0)}function _(M,P,N,B,H,Z,Y){Y===!0?i.vertexAttribIPointer(M,P,N,H,Z):i.vertexAttribPointer(M,P,N,B,H,Z)}function x(M,P,N,B){v();const H=B.attributes,Z=N.getAttributes(),Y=P.defaultAttributeValues;for(const W in Z){const k=Z[W];if(k.location>=0){let ct=H[W];if(ct===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(ct=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(ct=M.instanceColor)),ct!==void 0){const lt=ct.normalized,xt=ct.itemSize,Rt=t.get(ct);if(Rt===void 0)continue;const kt=Rt.buffer,F=Rt.type,U=Rt.bytesPerElement,z=F===i.INT||F===i.UNSIGNED_INT||ct.gpuType===Ya;if(ct.isInterleavedBufferAttribute){const V=ct.data,J=V.stride,at=ct.offset;if(V.isInstancedInterleavedBuffer){for(let dt=0;dt<k.locationSize;dt++)p(k.location+dt,V.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let dt=0;dt<k.locationSize;dt++)m(k.location+dt);i.bindBuffer(i.ARRAY_BUFFER,kt);for(let dt=0;dt<k.locationSize;dt++)_(k.location+dt,xt/k.locationSize,F,lt,J*U,(at+xt/k.locationSize*dt)*U,z)}else{if(ct.isInstancedBufferAttribute){for(let V=0;V<k.locationSize;V++)p(k.location+V,ct.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let V=0;V<k.locationSize;V++)m(k.location+V);i.bindBuffer(i.ARRAY_BUFFER,kt);for(let V=0;V<k.locationSize;V++)_(k.location+V,xt/k.locationSize,F,lt,xt*U,xt/k.locationSize*V*U,z)}}else if(Y!==void 0){const lt=Y[W];if(lt!==void 0)switch(lt.length){case 2:i.vertexAttrib2fv(k.location,lt);break;case 3:i.vertexAttrib3fv(k.location,lt);break;case 4:i.vertexAttrib4fv(k.location,lt);break;default:i.vertexAttrib1fv(k.location,lt)}}}}S()}function C(){b();for(const M in n){const P=n[M];for(const N in P){const B=P[N];for(const H in B)h(B[H].object),delete B[H];delete P[N]}delete n[M]}}function A(M){if(n[M.id]===void 0)return;const P=n[M.id];for(const N in P){const B=P[N];for(const H in B)h(B[H].object),delete B[H];delete P[N]}delete n[M.id]}function T(M){for(const P in n){const N=n[P];if(N[M.id]===void 0)continue;const B=N[M.id];for(const H in B)h(B[H].object),delete B[H];delete N[M.id]}}function b(){w(),o=!0,r!==s&&(r=s,l(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:b,resetDefaultState:w,dispose:C,releaseStatesOfGeometry:A,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:m,disableUnusedAttributes:S}}function N0(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function c(l,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)o(l[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*d[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function F0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Tn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const b=T===Wn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Zn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Cn&&!b)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:S,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:C,maxSamples:A}}function O0(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new Mi,a=new Qt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{const S=r?0:n,_=S*4;let x=p.clippingState||null;c.value=x,x=h(g,d,_,f);for(let C=0;C!==_;++C)x[C]=e[C];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=c.value,g!==!0||m===null){const p=f+v*4,S=d.matrixWorldInverse;a.getNormalMatrix(S),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,x=f;_!==v;++_,x+=4)o.copy(u[_]).applyMatrix4(S,a),o.normal.toArray(m,x),m[x+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function B0(i){let t=new WeakMap;function e(o,a){return a===Ko?o.mapping=rs:a===Qo&&(o.mapping=os),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Ko||a===Qo)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new sd(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const es=4,dl=[.125,.215,.35,.446,.526,.582],Si=20,Fo=new pc,fl=new ht;let Oo=null,Bo=0,zo=0,Vo=!1;const yi=(1+Math.sqrt(5))/2,Ji=1/yi,pl=[new y(-yi,Ji,0),new y(yi,Ji,0),new y(-Ji,0,yi),new y(Ji,0,yi),new y(0,yi,-Ji),new y(0,yi,Ji),new y(-1,1,-1),new y(1,1,-1),new y(-1,1,1),new y(1,1,1)],z0=new y;class Na{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=z0}=r;Oo=this._renderer.getRenderTarget(),Bo=this._renderer.getActiveCubeFace(),zo=this._renderer.getActiveMipmapLevel(),Vo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Oo,Bo,zo),this._renderer.xr.enabled=Vo,t.scissorTest=!1,Dr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===rs||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Oo=this._renderer.getRenderTarget(),Bo=this._renderer.getActiveCubeFace(),zo=this._renderer.getActiveMipmapLevel(),Vo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:bn,minFilter:bn,generateMipmaps:!1,type:Wn,format:Tn,colorSpace:as,depthBuffer:!1},s=ml(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ml(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=V0(r)),this._blurMaterial=k0(r,t,e)}return s}_compileMaterial(t){const e=new O(this._lodPlanes[0],t);this._renderer.compile(e,Fo)}_sceneToCubeUV(t,e,n,s,r){const c=new an(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(fl),u.toneMapping=ri,u.autoClear=!1;const g=new re({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),v=new O(new xn,g);let m=!1;const p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(fl),m=!0);for(let S=0;S<6;S++){const _=S%3;_===0?(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[S],r.y,r.z)):_===1?(c.up.set(0,0,l[S]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[S],r.z)):(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[S]));const x=this._cubeSize;Dr(s,_*x,S>2?x:0,x,x),u.setRenderTarget(s),m&&u.render(v,c),u.render(t,c)}v.geometry.dispose(),v.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===rs||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=vl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gl());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new O(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Dr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Fo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=pl[(s-r-1)%pl.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new O(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Si-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):Si;m>Si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Si}`);const p=[];let S=0;for(let T=0;T<Si;++T){const b=T/v,w=Math.exp(-b*b/2);p.push(w),T===0?S+=w:T<m&&(S+=2*w)}for(let T=0;T<p.length;T++)p[T]=p[T]/S;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:_}=this;d.dTheta.value=g,d.mipInt.value=_-n;const x=this._sizeLods[s],C=3*x*(s>_-es?s-_+es:0),A=4*(this._cubeSize-x);Dr(e,C,A,3*x,2*x),c.setRenderTarget(e),c.render(u,Fo)}}function V0(i){const t=[],e=[],n=[];let s=i;const r=i-es+1+dl.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>i-es?c=dl[o-i+es-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,p=1,S=new Float32Array(v*g*f),_=new Float32Array(m*g*f),x=new Float32Array(p*g*f);for(let A=0;A<f;A++){const T=A%3*2/3-1,b=A>2?0:-1,w=[T,b,0,T+2/3,b,0,T+2/3,b+1,0,T,b,0,T+2/3,b+1,0,T,b+1,0];S.set(w,v*g*A),_.set(d,m*g*A);const M=[A,A,A,A,A,A];x.set(M,p*g*A)}const C=new $t;C.setAttribute("position",new qt(S,v)),C.setAttribute("uv",new qt(_,m)),C.setAttribute("faceIndex",new qt(x,p)),t.push(C),s>es&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function ml(i,t,e){const n=new ln(i,t,e);return n.texture.mapping=Qr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Dr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function k0(i,t,e){const n=new Float32Array(Si),s=new y(0,1,0);return new pe({name:"SphericalGaussianBlur",defines:{n:Si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:mc(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function gl(){return new pe({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:mc(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function vl(){return new pe({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:mc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function mc(){return`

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
	`}function G0(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Ko||c===Qo,h=c===rs||c===os;if(l||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Na(i)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return l&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new Na(i)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function H0(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Vr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function W0(i,t,e,n){const s={},r=new WeakMap;function o(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function c(u){const d=u.attributes;for(const f in d)t.update(d[f],i.ARRAY_BUFFER)}function l(u){const d=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const S=f.array;v=f.version;for(let _=0,x=S.length;_<x;_+=3){const C=S[_+0],A=S[_+1],T=S[_+2];d.push(C,A,A,T,T,C)}}else if(g!==void 0){const S=g.array;v=g.version;for(let _=0,x=S.length/3-1;_<x;_+=3){const C=_+0,A=_+1,T=_+2;d.push(C,A,A,T,T,C)}}else return;const m=new(th(d)?sh:ih)(d,1);m.version=v;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function X0(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*o),e.update(f,n,1)}function l(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/o,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,v,0,g);let p=0;for(let S=0;S<g;S++)p+=f[S]*v[S];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function q0(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Y0(i,t,e){const n=new WeakMap,s=new ve;function r(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let M=function(){b.dispose(),n.delete(a),a.removeEventListener("dispose",M)};var f=M;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],S=a.morphAttributes.normal||[],_=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),m===!0&&(x=3);let C=a.attributes.position.count*x,A=1;C>t.maxTextureSize&&(A=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const T=new Float32Array(C*A*4*u),b=new eh(T,C,A,u);b.type=Cn,b.needsUpdate=!0;const w=x*4;for(let P=0;P<u;P++){const N=p[P],B=S[P],H=_[P],Z=C*A*4*P;for(let Y=0;Y<N.count;Y++){const W=Y*w;g===!0&&(s.fromBufferAttribute(N,Y),T[Z+W+0]=s.x,T[Z+W+1]=s.y,T[Z+W+2]=s.z,T[Z+W+3]=0),v===!0&&(s.fromBufferAttribute(B,Y),T[Z+W+4]=s.x,T[Z+W+5]=s.y,T[Z+W+6]=s.z,T[Z+W+7]=0),m===!0&&(s.fromBufferAttribute(H,Y),T[Z+W+8]=s.x,T[Z+W+9]=s.y,T[Z+W+10]=s.z,T[Z+W+11]=H.itemSize===4?s.w:1)}}d={count:u,texture:b,size:new st(C,A)},n.set(a,d),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const v=a.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Z0(i,t,e,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}const _h=new We,xl=new ac(1,1),Mh=new eh,yh=new Gu,wh=new oh,_l=[],Ml=[],yl=new Float32Array(16),wl=new Float32Array(9),Sl=new Float32Array(4);function ps(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=_l[s];if(r===void 0&&(r=new Float32Array(s),_l[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Le(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ue(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function io(i,t){let e=Ml[t];e===void 0&&(e=new Int32Array(t),Ml[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function j0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function $0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;i.uniform2fv(this.addr,t),Ue(e,t)}}function J0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Le(e,t))return;i.uniform3fv(this.addr,t),Ue(e,t)}}function K0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;i.uniform4fv(this.addr,t),Ue(e,t)}}function Q0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ue(e,t)}else{if(Le(e,n))return;Sl.set(n),i.uniformMatrix2fv(this.addr,!1,Sl),Ue(e,n)}}function tm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ue(e,t)}else{if(Le(e,n))return;wl.set(n),i.uniformMatrix3fv(this.addr,!1,wl),Ue(e,n)}}function em(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ue(e,t)}else{if(Le(e,n))return;yl.set(n),i.uniformMatrix4fv(this.addr,!1,yl),Ue(e,n)}}function nm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function im(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;i.uniform2iv(this.addr,t),Ue(e,t)}}function sm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;i.uniform3iv(this.addr,t),Ue(e,t)}}function rm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;i.uniform4iv(this.addr,t),Ue(e,t)}}function om(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function am(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;i.uniform2uiv(this.addr,t),Ue(e,t)}}function cm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;i.uniform3uiv(this.addr,t),Ue(e,t)}}function lm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;i.uniform4uiv(this.addr,t),Ue(e,t)}}function hm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(xl.compareFunction=Kl,r=xl):r=_h,e.setTexture2D(t||r,s)}function um(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||yh,s)}function dm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||wh,s)}function fm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Mh,s)}function pm(i){switch(i){case 5126:return j0;case 35664:return $0;case 35665:return J0;case 35666:return K0;case 35674:return Q0;case 35675:return tm;case 35676:return em;case 5124:case 35670:return nm;case 35667:case 35671:return im;case 35668:case 35672:return sm;case 35669:case 35673:return rm;case 5125:return om;case 36294:return am;case 36295:return cm;case 36296:return lm;case 35678:case 36198:case 36298:case 36306:case 35682:return hm;case 35679:case 36299:case 36307:return um;case 35680:case 36300:case 36308:case 36293:return dm;case 36289:case 36303:case 36311:case 36292:return fm}}function mm(i,t){i.uniform1fv(this.addr,t)}function gm(i,t){const e=ps(t,this.size,2);i.uniform2fv(this.addr,e)}function vm(i,t){const e=ps(t,this.size,3);i.uniform3fv(this.addr,e)}function xm(i,t){const e=ps(t,this.size,4);i.uniform4fv(this.addr,e)}function _m(i,t){const e=ps(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Mm(i,t){const e=ps(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ym(i,t){const e=ps(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function wm(i,t){i.uniform1iv(this.addr,t)}function Sm(i,t){i.uniform2iv(this.addr,t)}function bm(i,t){i.uniform3iv(this.addr,t)}function Tm(i,t){i.uniform4iv(this.addr,t)}function Em(i,t){i.uniform1uiv(this.addr,t)}function Am(i,t){i.uniform2uiv(this.addr,t)}function Cm(i,t){i.uniform3uiv(this.addr,t)}function Rm(i,t){i.uniform4uiv(this.addr,t)}function Pm(i,t,e){const n=this.cache,s=t.length,r=io(e,s);Le(n,r)||(i.uniform1iv(this.addr,r),Ue(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||_h,r[o])}function Im(i,t,e){const n=this.cache,s=t.length,r=io(e,s);Le(n,r)||(i.uniform1iv(this.addr,r),Ue(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||yh,r[o])}function Dm(i,t,e){const n=this.cache,s=t.length,r=io(e,s);Le(n,r)||(i.uniform1iv(this.addr,r),Ue(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||wh,r[o])}function Lm(i,t,e){const n=this.cache,s=t.length,r=io(e,s);Le(n,r)||(i.uniform1iv(this.addr,r),Ue(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Mh,r[o])}function Um(i){switch(i){case 5126:return mm;case 35664:return gm;case 35665:return vm;case 35666:return xm;case 35674:return _m;case 35675:return Mm;case 35676:return ym;case 5124:case 35670:return wm;case 35667:case 35671:return Sm;case 35668:case 35672:return bm;case 35669:case 35673:return Tm;case 5125:return Em;case 36294:return Am;case 36295:return Cm;case 36296:return Rm;case 35678:case 36198:case 36298:case 36306:case 35682:return Pm;case 35679:case 36299:case 36307:return Im;case 35680:case 36300:case 36308:case 36293:return Dm;case 36289:case 36303:case 36311:case 36292:return Lm}}class Nm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=pm(e.type)}}class Fm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Um(e.type)}}class Om{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const ko=/(\w+)(\])?(\[|\.)?/g;function bl(i,t){i.seq.push(t),i.map[t.id]=t}function Bm(i,t,e){const n=i.name,s=n.length;for(ko.lastIndex=0;;){const r=ko.exec(n),o=ko.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){bl(e,l===void 0?new Nm(a,i,t):new Fm(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Om(a),bl(e,u)),e=u}}}class kr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Bm(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Tl(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const zm=37297;let Vm=0;function km(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const El=new Qt;function Gm(i){ce._getMatrix(El,ce.workingColorSpace,i);const t=`mat3( ${El.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(i)){case Wr:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Al(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+km(i.getShaderSource(t),o)}else return s}function Hm(i,t){const e=Gm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Wm(i,t){let e;switch(t){case Kh:e="Linear";break;case Qh:e="Reinhard";break;case tu:e="Cineon";break;case eu:e="ACESFilmic";break;case iu:e="AgX";break;case su:e="Neutral";break;case nu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Lr=new y;function Xm(){ce.getLuminanceCoefficients(Lr);const i=Lr.x.toFixed(4),t=Lr.y.toFixed(4),e=Lr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ps).join(`
`)}function Ym(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Zm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Ps(i){return i!==""}function Cl(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Rl(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const jm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fa(i){return i.replace(jm,Jm)}const $m=new Map;function Jm(i,t){let e=ne[t];if(e===void 0){const n=$m.get(t);if(n!==void 0)e=ne[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Fa(e)}const Km=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pl(i){return i.replace(Km,Qm)}function Qm(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Il(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function tg(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===zl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Uh?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Bn&&(t="SHADOWMAP_TYPE_VSM"),t}function eg(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case rs:case os:t="ENVMAP_TYPE_CUBE";break;case Qr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function ng(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case os:t="ENVMAP_MODE_REFRACTION";break}return t}function ig(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Vl:t="ENVMAP_BLENDING_MULTIPLY";break;case $h:t="ENVMAP_BLENDING_MIX";break;case Jh:t="ENVMAP_BLENDING_ADD";break}return t}function sg(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function rg(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=tg(e),l=eg(e),h=ng(e),u=ig(e),d=sg(e),f=qm(e),g=Ym(r),v=s.createProgram();let m,p,S=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ps).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ps).join(`
`),p.length>0&&(p+=`
`)):(m=[Il(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ps).join(`
`),p=[Il(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ri?"#define TONE_MAPPING":"",e.toneMapping!==ri?ne.tonemapping_pars_fragment:"",e.toneMapping!==ri?Wm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ne.colorspace_pars_fragment,Hm("linearToOutputTexel",e.outputColorSpace),Xm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ps).join(`
`)),o=Fa(o),o=Cl(o,e),o=Rl(o,e),a=Fa(a),a=Cl(a,e),a=Rl(a,e),o=Pl(o),a=Pl(a),e.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Tc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Tc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const _=S+m+o,x=S+p+a,C=Tl(s,s.VERTEX_SHADER,_),A=Tl(s,s.FRAGMENT_SHADER,x);s.attachShader(v,C),s.attachShader(v,A),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function T(P){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(v).trim(),B=s.getShaderInfoLog(C).trim(),H=s.getShaderInfoLog(A).trim();let Z=!0,Y=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,C,A);else{const W=Al(s,C,"vertex"),k=Al(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+W+`
`+k)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(B===""||H==="")&&(Y=!1);Y&&(P.diagnostics={runnable:Z,programLog:N,vertexShader:{log:B,prefix:m},fragmentShader:{log:H,prefix:p}})}s.deleteShader(C),s.deleteShader(A),b=new kr(s,v),w=Zm(s,v)}let b;this.getUniforms=function(){return b===void 0&&T(this),b};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(v,zm)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Vm++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=C,this.fragmentShader=A,this}let og=0;class ag{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new cg(t),e.set(t,n)),n}}class cg{constructor(t){this.id=og++,this.code=t,this.usedTimes=0}}function lg(i,t,e,n,s,r,o){const a=new nc,c=new ag,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(w){return l.add(w),w===0?"uv":`uv${w}`}function m(w,M,P,N,B){const H=N.fog,Z=B.geometry,Y=w.isMeshStandardMaterial?N.environment:null,W=(w.isMeshStandardMaterial?e:t).get(w.envMap||Y),k=W&&W.mapping===Qr?W.image.height:null,ct=g[w.type];w.precision!==null&&(f=s.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const lt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,xt=lt!==void 0?lt.length:0;let Rt=0;Z.morphAttributes.position!==void 0&&(Rt=1),Z.morphAttributes.normal!==void 0&&(Rt=2),Z.morphAttributes.color!==void 0&&(Rt=3);let kt,F,U,z;if(ct){const se=En[ct];kt=se.vertexShader,F=se.fragmentShader}else kt=w.vertexShader,F=w.fragmentShader,c.update(w),U=c.getVertexShaderID(w),z=c.getFragmentShaderID(w);const V=i.getRenderTarget(),J=i.state.buffers.depth.getReversed(),at=B.isInstancedMesh===!0,dt=B.isBatchedMesh===!0,wt=!!w.map,Lt=!!w.matcap,Ft=!!W,L=!!w.aoMap,Ht=!!w.lightMap,$=!!w.bumpMap,ut=!!w.normalMap,tt=!!w.displacementMap,yt=!!w.emissiveMap,rt=!!w.metalnessMap,I=!!w.roughnessMap,E=w.anisotropy>0,X=w.clearcoat>0,et=w.dispersion>0,ot=w.iridescence>0,j=w.sheen>0,gt=w.transmission>0,pt=E&&!!w.anisotropyMap,Mt=X&&!!w.clearcoatMap,Xt=X&&!!w.clearcoatNormalMap,mt=X&&!!w.clearcoatRoughnessMap,Tt=ot&&!!w.iridescenceMap,Bt=ot&&!!w.iridescenceThicknessMap,zt=j&&!!w.sheenColorMap,Ct=j&&!!w.sheenRoughnessMap,Jt=!!w.specularMap,Gt=!!w.specularColorMap,te=!!w.specularIntensityMap,G=gt&&!!w.transmissionMap,bt=gt&&!!w.thicknessMap,nt=!!w.gradientMap,ft=!!w.alphaMap,Et=w.alphaTest>0,Pt=!!w.alphaHash,Yt=!!w.extensions;let _e=ri;w.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(_e=i.toneMapping);const De={shaderID:ct,shaderType:w.type,shaderName:w.name,vertexShader:kt,fragmentShader:F,defines:w.defines,customVertexShaderID:U,customFragmentShaderID:z,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:dt,batchingColor:dt&&B._colorsTexture!==null,instancing:at,instancingColor:at&&B.instanceColor!==null,instancingMorph:at&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:V===null?i.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:as,alphaToCoverage:!!w.alphaToCoverage,map:wt,matcap:Lt,envMap:Ft,envMapMode:Ft&&W.mapping,envMapCubeUVHeight:k,aoMap:L,lightMap:Ht,bumpMap:$,normalMap:ut,displacementMap:d&&tt,emissiveMap:yt,normalMapObjectSpace:ut&&w.normalMapType===cu,normalMapTangentSpace:ut&&w.normalMapType===Jl,metalnessMap:rt,roughnessMap:I,anisotropy:E,anisotropyMap:pt,clearcoat:X,clearcoatMap:Mt,clearcoatNormalMap:Xt,clearcoatRoughnessMap:mt,dispersion:et,iridescence:ot,iridescenceMap:Tt,iridescenceThicknessMap:Bt,sheen:j,sheenColorMap:zt,sheenRoughnessMap:Ct,specularMap:Jt,specularColorMap:Gt,specularIntensityMap:te,transmission:gt,transmissionMap:G,thicknessMap:bt,gradientMap:nt,opaque:w.transparent===!1&&w.blending===Hn&&w.alphaToCoverage===!1,alphaMap:ft,alphaTest:Et,alphaHash:Pt,combine:w.combine,mapUv:wt&&v(w.map.channel),aoMapUv:L&&v(w.aoMap.channel),lightMapUv:Ht&&v(w.lightMap.channel),bumpMapUv:$&&v(w.bumpMap.channel),normalMapUv:ut&&v(w.normalMap.channel),displacementMapUv:tt&&v(w.displacementMap.channel),emissiveMapUv:yt&&v(w.emissiveMap.channel),metalnessMapUv:rt&&v(w.metalnessMap.channel),roughnessMapUv:I&&v(w.roughnessMap.channel),anisotropyMapUv:pt&&v(w.anisotropyMap.channel),clearcoatMapUv:Mt&&v(w.clearcoatMap.channel),clearcoatNormalMapUv:Xt&&v(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:mt&&v(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Tt&&v(w.iridescenceMap.channel),iridescenceThicknessMapUv:Bt&&v(w.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&v(w.sheenColorMap.channel),sheenRoughnessMapUv:Ct&&v(w.sheenRoughnessMap.channel),specularMapUv:Jt&&v(w.specularMap.channel),specularColorMapUv:Gt&&v(w.specularColorMap.channel),specularIntensityMapUv:te&&v(w.specularIntensityMap.channel),transmissionMapUv:G&&v(w.transmissionMap.channel),thicknessMapUv:bt&&v(w.thicknessMap.channel),alphaMapUv:ft&&v(w.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(ut||E),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!Z.attributes.uv&&(wt||ft),fog:!!H,useFog:w.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:J,skinning:B.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:xt,morphTextureStride:Rt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:_e,decodeVideoTexture:wt&&w.map.isVideoTexture===!0&&ce.getTransfer(w.map.colorSpace)===me,decodeVideoTextureEmissive:yt&&w.emissiveMap.isVideoTexture===!0&&ce.getTransfer(w.emissiveMap.colorSpace)===me,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===de,flipSided:w.side===Ve,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Yt&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Yt&&w.extensions.multiDraw===!0||dt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return De.vertexUv1s=l.has(1),De.vertexUv2s=l.has(2),De.vertexUv3s=l.has(3),l.clear(),De}function p(w){const M=[];if(w.shaderID?M.push(w.shaderID):(M.push(w.customVertexShaderID),M.push(w.customFragmentShaderID)),w.defines!==void 0)for(const P in w.defines)M.push(P),M.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(S(M,w),_(M,w),M.push(i.outputColorSpace)),M.push(w.customProgramCacheKey),M.join()}function S(w,M){w.push(M.precision),w.push(M.outputColorSpace),w.push(M.envMapMode),w.push(M.envMapCubeUVHeight),w.push(M.mapUv),w.push(M.alphaMapUv),w.push(M.lightMapUv),w.push(M.aoMapUv),w.push(M.bumpMapUv),w.push(M.normalMapUv),w.push(M.displacementMapUv),w.push(M.emissiveMapUv),w.push(M.metalnessMapUv),w.push(M.roughnessMapUv),w.push(M.anisotropyMapUv),w.push(M.clearcoatMapUv),w.push(M.clearcoatNormalMapUv),w.push(M.clearcoatRoughnessMapUv),w.push(M.iridescenceMapUv),w.push(M.iridescenceThicknessMapUv),w.push(M.sheenColorMapUv),w.push(M.sheenRoughnessMapUv),w.push(M.specularMapUv),w.push(M.specularColorMapUv),w.push(M.specularIntensityMapUv),w.push(M.transmissionMapUv),w.push(M.thicknessMapUv),w.push(M.combine),w.push(M.fogExp2),w.push(M.sizeAttenuation),w.push(M.morphTargetsCount),w.push(M.morphAttributeCount),w.push(M.numDirLights),w.push(M.numPointLights),w.push(M.numSpotLights),w.push(M.numSpotLightMaps),w.push(M.numHemiLights),w.push(M.numRectAreaLights),w.push(M.numDirLightShadows),w.push(M.numPointLightShadows),w.push(M.numSpotLightShadows),w.push(M.numSpotLightShadowsWithMaps),w.push(M.numLightProbes),w.push(M.shadowMapType),w.push(M.toneMapping),w.push(M.numClippingPlanes),w.push(M.numClipIntersection),w.push(M.depthPacking)}function _(w,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),w.push(a.mask)}function x(w){const M=g[w.type];let P;if(M){const N=En[M];P=Yr.clone(N.uniforms)}else P=w.uniforms;return P}function C(w,M){let P;for(let N=0,B=h.length;N<B;N++){const H=h[N];if(H.cacheKey===M){P=H,++P.usedTimes;break}}return P===void 0&&(P=new rg(i,M,w,r),h.push(P)),P}function A(w){if(--w.usedTimes===0){const M=h.indexOf(w);h[M]=h[h.length-1],h.pop(),w.destroy()}}function T(w){c.remove(w)}function b(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:C,releaseProgram:A,releaseShaderCache:T,programs:h,dispose:b}}function hg(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function ug(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Dl(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ll(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,d,f,g,v,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m),t++,p}function a(u,d,f,g,v,m){const p=o(u,d,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function c(u,d,f,g,v,m){const p=o(u,d,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function l(u,d){e.length>1&&e.sort(u||ug),n.length>1&&n.sort(d||Dl),s.length>1&&s.sort(d||Dl)}function h(){for(let u=t,d=i.length;u<d;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function dg(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Ll,i.set(n,[o])):s>=r.length?(o=new Ll,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function fg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new y,color:new ht};break;case"SpotLight":e={position:new y,direction:new y,color:new ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new y,color:new ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new y,skyColor:new ht,groundColor:new ht};break;case"RectAreaLight":e={color:new ht,position:new y,halfWidth:new y,halfHeight:new y};break}return i[t.id]=e,e}}}function pg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let mg=0;function gg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function vg(i){const t=new fg,e=pg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new y);const s=new y,r=new he,o=new he;function a(l){let h=0,u=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,S=0,_=0,x=0,C=0,A=0,T=0;l.sort(gg);for(let w=0,M=l.length;w<M;w++){const P=l[w],N=P.color,B=P.intensity,H=P.distance,Z=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=N.r*B,u+=N.g*B,d+=N.b*B;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(P.sh.coefficients[Y],B);T++}else if(P.isDirectionalLight){const Y=t.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,k=e.get(P);k.shadowIntensity=W.intensity,k.shadowBias=W.bias,k.shadowNormalBias=W.normalBias,k.shadowRadius=W.radius,k.shadowMapSize=W.mapSize,n.directionalShadow[f]=k,n.directionalShadowMap[f]=Z,n.directionalShadowMatrix[f]=P.shadow.matrix,S++}n.directional[f]=Y,f++}else if(P.isSpotLight){const Y=t.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(N).multiplyScalar(B),Y.distance=H,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,n.spot[v]=Y;const W=P.shadow;if(P.map&&(n.spotLightMap[C]=P.map,C++,W.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[v]=W.matrix,P.castShadow){const k=e.get(P);k.shadowIntensity=W.intensity,k.shadowBias=W.bias,k.shadowNormalBias=W.normalBias,k.shadowRadius=W.radius,k.shadowMapSize=W.mapSize,n.spotShadow[v]=k,n.spotShadowMap[v]=Z,x++}v++}else if(P.isRectAreaLight){const Y=t.get(P);Y.color.copy(N).multiplyScalar(B),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=Y,m++}else if(P.isPointLight){const Y=t.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){const W=P.shadow,k=e.get(P);k.shadowIntensity=W.intensity,k.shadowBias=W.bias,k.shadowNormalBias=W.normalBias,k.shadowRadius=W.radius,k.shadowMapSize=W.mapSize,k.shadowCameraNear=W.camera.near,k.shadowCameraFar=W.camera.far,n.pointShadow[g]=k,n.pointShadowMap[g]=Z,n.pointShadowMatrix[g]=P.shadow.matrix,_++}n.point[g]=Y,g++}else if(P.isHemisphereLight){const Y=t.get(P);Y.skyColor.copy(P.color).multiplyScalar(B),Y.groundColor.copy(P.groundColor).multiplyScalar(B),n.hemi[p]=Y,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=It.LTC_FLOAT_1,n.rectAreaLTC2=It.LTC_FLOAT_2):(n.rectAreaLTC1=It.LTC_HALF_1,n.rectAreaLTC2=It.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const b=n.hash;(b.directionalLength!==f||b.pointLength!==g||b.spotLength!==v||b.rectAreaLength!==m||b.hemiLength!==p||b.numDirectionalShadows!==S||b.numPointShadows!==_||b.numSpotShadows!==x||b.numSpotMaps!==C||b.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+C-A,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=T,b.directionalLength=f,b.pointLength=g,b.spotLength=v,b.rectAreaLength=m,b.hemiLength=p,b.numDirectionalShadows=S,b.numPointShadows=_,b.numSpotShadows=x,b.numSpotMaps=C,b.numLightProbes=T,n.version=mg++)}function c(l,h){let u=0,d=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,S=l.length;p<S;p++){const _=l[p];if(_.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),u++}else if(_.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),f++}else if(_.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:a,setupView:c,state:n}}function Ul(i){const t=new vg(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function xg(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Ul(i),t.set(s,[a])):r>=o.length?(a=new Ul(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const _g=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Mg=`uniform sampler2D shadow_pass;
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
}`;function yg(i,t,e){let n=new rc;const s=new st,r=new st,o=new ve,a=new kd({depthPacking:au}),c=new Gd,l={},h=e.maxTextureSize,u={[In]:Ve,[Ve]:In,[de]:de},d=new pe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:_g,fragmentShader:Mg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new $t;g.setAttribute("position",new qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new O(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zl;let p=this.type;this.render=function(A,T,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;const w=i.getRenderTarget(),M=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(si),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const B=p!==Bn&&this.type===Bn,H=p===Bn&&this.type!==Bn;for(let Z=0,Y=A.length;Z<Y;Z++){const W=A[Z],k=W.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const ct=k.getFrameExtents();if(s.multiply(ct),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ct.x),s.x=r.x*ct.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ct.y),s.y=r.y*ct.y,k.mapSize.y=r.y)),k.map===null||B===!0||H===!0){const xt=this.type!==Bn?{minFilter:cn,magFilter:cn}:{};k.map!==null&&k.map.dispose(),k.map=new ln(s.x,s.y,xt),k.map.texture.name=W.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();const lt=k.getViewportCount();for(let xt=0;xt<lt;xt++){const Rt=k.getViewport(xt);o.set(r.x*Rt.x,r.y*Rt.y,r.x*Rt.z,r.y*Rt.w),N.viewport(o),k.updateMatrices(W,xt),n=k.getFrustum(),x(T,b,k.camera,W,this.type)}k.isPointLightShadow!==!0&&this.type===Bn&&S(k,b),k.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(w,M,P)};function S(A,T){const b=t.update(v);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ln(s.x,s.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(T,null,b,d,v,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(T,null,b,f,v,null)}function _(A,T,b,w){let M=null;const P=b.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)M=P;else if(M=b.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const N=M.uuid,B=T.uuid;let H=l[N];H===void 0&&(H={},l[N]=H);let Z=H[B];Z===void 0&&(Z=M.clone(),H[B]=Z,T.addEventListener("dispose",C)),M=Z}if(M.visible=T.visible,M.wireframe=T.wireframe,w===Bn?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,b.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const N=i.properties.get(M);N.light=b}return M}function x(A,T,b,w,M){if(A.visible===!1)return;if(A.layers.test(T.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&M===Bn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,A.matrixWorld);const B=t.update(A),H=A.material;if(Array.isArray(H)){const Z=B.groups;for(let Y=0,W=Z.length;Y<W;Y++){const k=Z[Y],ct=H[k.materialIndex];if(ct&&ct.visible){const lt=_(A,ct,w,M);A.onBeforeShadow(i,A,T,b,B,lt,k),i.renderBufferDirect(b,null,B,lt,A,k),A.onAfterShadow(i,A,T,b,B,lt,k)}}}else if(H.visible){const Z=_(A,H,w,M);A.onBeforeShadow(i,A,T,b,B,Z,null),i.renderBufferDirect(b,null,B,Z,A,null),A.onAfterShadow(i,A,T,b,B,Z,null)}}const N=A.children;for(let B=0,H=N.length;B<H;B++)x(N[B],T,b,w,M)}function C(A){A.target.removeEventListener("dispose",C);for(const b in l){const w=l[b],M=A.target.uuid;M in w&&(w[M].dispose(),delete w[M])}}}const wg={[Xo]:qo,[Yo]:$o,[Zo]:Jo,[ss]:jo,[qo]:Xo,[$o]:Yo,[Jo]:Zo,[jo]:ss};function Sg(i,t){function e(){let G=!1;const bt=new ve;let nt=null;const ft=new ve(0,0,0,0);return{setMask:function(Et){nt!==Et&&!G&&(i.colorMask(Et,Et,Et,Et),nt=Et)},setLocked:function(Et){G=Et},setClear:function(Et,Pt,Yt,_e,De){De===!0&&(Et*=_e,Pt*=_e,Yt*=_e),bt.set(Et,Pt,Yt,_e),ft.equals(bt)===!1&&(i.clearColor(Et,Pt,Yt,_e),ft.copy(bt))},reset:function(){G=!1,nt=null,ft.set(-1,0,0,0)}}}function n(){let G=!1,bt=!1,nt=null,ft=null,Et=null;return{setReversed:function(Pt){if(bt!==Pt){const Yt=t.get("EXT_clip_control");Pt?Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.ZERO_TO_ONE_EXT):Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.NEGATIVE_ONE_TO_ONE_EXT),bt=Pt;const _e=Et;Et=null,this.setClear(_e)}},getReversed:function(){return bt},setTest:function(Pt){Pt?V(i.DEPTH_TEST):J(i.DEPTH_TEST)},setMask:function(Pt){nt!==Pt&&!G&&(i.depthMask(Pt),nt=Pt)},setFunc:function(Pt){if(bt&&(Pt=wg[Pt]),ft!==Pt){switch(Pt){case Xo:i.depthFunc(i.NEVER);break;case qo:i.depthFunc(i.ALWAYS);break;case Yo:i.depthFunc(i.LESS);break;case ss:i.depthFunc(i.LEQUAL);break;case Zo:i.depthFunc(i.EQUAL);break;case jo:i.depthFunc(i.GEQUAL);break;case $o:i.depthFunc(i.GREATER);break;case Jo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ft=Pt}},setLocked:function(Pt){G=Pt},setClear:function(Pt){Et!==Pt&&(bt&&(Pt=1-Pt),i.clearDepth(Pt),Et=Pt)},reset:function(){G=!1,nt=null,ft=null,Et=null,bt=!1}}}function s(){let G=!1,bt=null,nt=null,ft=null,Et=null,Pt=null,Yt=null,_e=null,De=null;return{setTest:function(se){G||(se?V(i.STENCIL_TEST):J(i.STENCIL_TEST))},setMask:function(se){bt!==se&&!G&&(i.stencilMask(se),bt=se)},setFunc:function(se,Xe,en){(nt!==se||ft!==Xe||Et!==en)&&(i.stencilFunc(se,Xe,en),nt=se,ft=Xe,Et=en)},setOp:function(se,Xe,en){(Pt!==se||Yt!==Xe||_e!==en)&&(i.stencilOp(se,Xe,en),Pt=se,Yt=Xe,_e=en)},setLocked:function(se){G=se},setClear:function(se){De!==se&&(i.clearStencil(se),De=se)},reset:function(){G=!1,bt=null,nt=null,ft=null,Et=null,Pt=null,Yt=null,_e=null,De=null}}}const r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,S=null,_=null,x=null,C=null,A=null,T=new ht(0,0,0),b=0,w=!1,M=null,P=null,N=null,B=null,H=null;const Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Y=!1,W=0;const k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(k)[1]),Y=W>=1):k.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),Y=W>=2);let ct=null,lt={};const xt=i.getParameter(i.SCISSOR_BOX),Rt=i.getParameter(i.VIEWPORT),kt=new ve().fromArray(xt),F=new ve().fromArray(Rt);function U(G,bt,nt,ft){const Et=new Uint8Array(4),Pt=i.createTexture();i.bindTexture(G,Pt),i.texParameteri(G,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(G,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Yt=0;Yt<nt;Yt++)G===i.TEXTURE_3D||G===i.TEXTURE_2D_ARRAY?i.texImage3D(bt,0,i.RGBA,1,1,ft,0,i.RGBA,i.UNSIGNED_BYTE,Et):i.texImage2D(bt+Yt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Et);return Pt}const z={};z[i.TEXTURE_2D]=U(i.TEXTURE_2D,i.TEXTURE_2D,1),z[i.TEXTURE_CUBE_MAP]=U(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),z[i.TEXTURE_2D_ARRAY]=U(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),z[i.TEXTURE_3D]=U(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),V(i.DEPTH_TEST),o.setFunc(ss),$(!1),ut(yc),V(i.CULL_FACE),L(si);function V(G){h[G]!==!0&&(i.enable(G),h[G]=!0)}function J(G){h[G]!==!1&&(i.disable(G),h[G]=!1)}function at(G,bt){return u[G]!==bt?(i.bindFramebuffer(G,bt),u[G]=bt,G===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=bt),G===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=bt),!0):!1}function dt(G,bt){let nt=f,ft=!1;if(G){nt=d.get(bt),nt===void 0&&(nt=[],d.set(bt,nt));const Et=G.textures;if(nt.length!==Et.length||nt[0]!==i.COLOR_ATTACHMENT0){for(let Pt=0,Yt=Et.length;Pt<Yt;Pt++)nt[Pt]=i.COLOR_ATTACHMENT0+Pt;nt.length=Et.length,ft=!0}}else nt[0]!==i.BACK&&(nt[0]=i.BACK,ft=!0);ft&&i.drawBuffers(nt)}function wt(G){return g!==G?(i.useProgram(G),g=G,!0):!1}const Lt={[wi]:i.FUNC_ADD,[Nh]:i.FUNC_SUBTRACT,[Fh]:i.FUNC_REVERSE_SUBTRACT};Lt[Oh]=i.MIN,Lt[Bh]=i.MAX;const Ft={[qa]:i.ZERO,[zs]:i.ONE,[zh]:i.SRC_COLOR,[Gr]:i.SRC_ALPHA,[Xh]:i.SRC_ALPHA_SATURATE,[Hh]:i.DST_COLOR,[kh]:i.DST_ALPHA,[Vh]:i.ONE_MINUS_SRC_COLOR,[Hr]:i.ONE_MINUS_SRC_ALPHA,[Wh]:i.ONE_MINUS_DST_COLOR,[Gh]:i.ONE_MINUS_DST_ALPHA,[qh]:i.CONSTANT_COLOR,[Yh]:i.ONE_MINUS_CONSTANT_COLOR,[Zh]:i.CONSTANT_ALPHA,[jh]:i.ONE_MINUS_CONSTANT_ALPHA};function L(G,bt,nt,ft,Et,Pt,Yt,_e,De,se){if(G===si){v===!0&&(J(i.BLEND),v=!1);return}if(v===!1&&(V(i.BLEND),v=!0),G!==Xa){if(G!==m||se!==w){if((p!==wi||x!==wi)&&(i.blendEquation(i.FUNC_ADD),p=wi,x=wi),se)switch(G){case Hn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nt:i.blendFunc(i.ONE,i.ONE);break;case wc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Sc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",G);break}else switch(G){case Hn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nt:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case wc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Sc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",G);break}S=null,_=null,C=null,A=null,T.set(0,0,0),b=0,m=G,w=se}return}Et=Et||bt,Pt=Pt||nt,Yt=Yt||ft,(bt!==p||Et!==x)&&(i.blendEquationSeparate(Lt[bt],Lt[Et]),p=bt,x=Et),(nt!==S||ft!==_||Pt!==C||Yt!==A)&&(i.blendFuncSeparate(Ft[nt],Ft[ft],Ft[Pt],Ft[Yt]),S=nt,_=ft,C=Pt,A=Yt),(_e.equals(T)===!1||De!==b)&&(i.blendColor(_e.r,_e.g,_e.b,De),T.copy(_e),b=De),m=G,w=!1}function Ht(G,bt){G.side===de?J(i.CULL_FACE):V(i.CULL_FACE);let nt=G.side===Ve;bt&&(nt=!nt),$(nt),G.blending===Hn&&G.transparent===!1?L(si):L(G.blending,G.blendEquation,G.blendSrc,G.blendDst,G.blendEquationAlpha,G.blendSrcAlpha,G.blendDstAlpha,G.blendColor,G.blendAlpha,G.premultipliedAlpha),o.setFunc(G.depthFunc),o.setTest(G.depthTest),o.setMask(G.depthWrite),r.setMask(G.colorWrite);const ft=G.stencilWrite;a.setTest(ft),ft&&(a.setMask(G.stencilWriteMask),a.setFunc(G.stencilFunc,G.stencilRef,G.stencilFuncMask),a.setOp(G.stencilFail,G.stencilZFail,G.stencilZPass)),yt(G.polygonOffset,G.polygonOffsetFactor,G.polygonOffsetUnits),G.alphaToCoverage===!0?V(i.SAMPLE_ALPHA_TO_COVERAGE):J(i.SAMPLE_ALPHA_TO_COVERAGE)}function $(G){M!==G&&(G?i.frontFace(i.CW):i.frontFace(i.CCW),M=G)}function ut(G){G!==Dh?(V(i.CULL_FACE),G!==P&&(G===yc?i.cullFace(i.BACK):G===Lh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):J(i.CULL_FACE),P=G}function tt(G){G!==N&&(Y&&i.lineWidth(G),N=G)}function yt(G,bt,nt){G?(V(i.POLYGON_OFFSET_FILL),(B!==bt||H!==nt)&&(i.polygonOffset(bt,nt),B=bt,H=nt)):J(i.POLYGON_OFFSET_FILL)}function rt(G){G?V(i.SCISSOR_TEST):J(i.SCISSOR_TEST)}function I(G){G===void 0&&(G=i.TEXTURE0+Z-1),ct!==G&&(i.activeTexture(G),ct=G)}function E(G,bt,nt){nt===void 0&&(ct===null?nt=i.TEXTURE0+Z-1:nt=ct);let ft=lt[nt];ft===void 0&&(ft={type:void 0,texture:void 0},lt[nt]=ft),(ft.type!==G||ft.texture!==bt)&&(ct!==nt&&(i.activeTexture(nt),ct=nt),i.bindTexture(G,bt||z[G]),ft.type=G,ft.texture=bt)}function X(){const G=lt[ct];G!==void 0&&G.type!==void 0&&(i.bindTexture(G.type,null),G.type=void 0,G.texture=void 0)}function et(){try{i.compressedTexImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function ot(){try{i.compressedTexImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function j(){try{i.texSubImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function gt(){try{i.texSubImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function pt(){try{i.compressedTexSubImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Mt(){try{i.compressedTexSubImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Xt(){try{i.texStorage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function mt(){try{i.texStorage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Tt(){try{i.texImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Bt(){try{i.texImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function zt(G){kt.equals(G)===!1&&(i.scissor(G.x,G.y,G.z,G.w),kt.copy(G))}function Ct(G){F.equals(G)===!1&&(i.viewport(G.x,G.y,G.z,G.w),F.copy(G))}function Jt(G,bt){let nt=l.get(bt);nt===void 0&&(nt=new WeakMap,l.set(bt,nt));let ft=nt.get(G);ft===void 0&&(ft=i.getUniformBlockIndex(bt,G.name),nt.set(G,ft))}function Gt(G,bt){const ft=l.get(bt).get(G);c.get(bt)!==ft&&(i.uniformBlockBinding(bt,ft,G.__bindingPointIndex),c.set(bt,ft))}function te(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ct=null,lt={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,S=null,_=null,x=null,C=null,A=null,T=new ht(0,0,0),b=0,w=!1,M=null,P=null,N=null,B=null,H=null,kt.set(0,0,i.canvas.width,i.canvas.height),F.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:V,disable:J,bindFramebuffer:at,drawBuffers:dt,useProgram:wt,setBlending:L,setMaterial:Ht,setFlipSided:$,setCullFace:ut,setLineWidth:tt,setPolygonOffset:yt,setScissorTest:rt,activeTexture:I,bindTexture:E,unbindTexture:X,compressedTexImage2D:et,compressedTexImage3D:ot,texImage2D:Tt,texImage3D:Bt,updateUBOMapping:Jt,uniformBlockBinding:Gt,texStorage2D:Xt,texStorage3D:mt,texSubImage2D:j,texSubImage3D:gt,compressedTexSubImage2D:pt,compressedTexSubImage3D:Mt,scissor:zt,viewport:Ct,reset:te}}function bg(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new st,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,E){return f?new OffscreenCanvas(I,E):qr("canvas")}function v(I,E,X){let et=1;const ot=rt(I);if((ot.width>X||ot.height>X)&&(et=X/Math.max(ot.width,ot.height)),et<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const j=Math.floor(et*ot.width),gt=Math.floor(et*ot.height);u===void 0&&(u=g(j,gt));const pt=E?g(j,gt):u;return pt.width=j,pt.height=gt,pt.getContext("2d").drawImage(I,0,0,j,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ot.width+"x"+ot.height+") to ("+j+"x"+gt+")."),pt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ot.width+"x"+ot.height+")."),I;return I}function m(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(I,E,X,et,ot=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let j=E;if(E===i.RED&&(X===i.FLOAT&&(j=i.R32F),X===i.HALF_FLOAT&&(j=i.R16F),X===i.UNSIGNED_BYTE&&(j=i.R8)),E===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(j=i.R8UI),X===i.UNSIGNED_SHORT&&(j=i.R16UI),X===i.UNSIGNED_INT&&(j=i.R32UI),X===i.BYTE&&(j=i.R8I),X===i.SHORT&&(j=i.R16I),X===i.INT&&(j=i.R32I)),E===i.RG&&(X===i.FLOAT&&(j=i.RG32F),X===i.HALF_FLOAT&&(j=i.RG16F),X===i.UNSIGNED_BYTE&&(j=i.RG8)),E===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(j=i.RG8UI),X===i.UNSIGNED_SHORT&&(j=i.RG16UI),X===i.UNSIGNED_INT&&(j=i.RG32UI),X===i.BYTE&&(j=i.RG8I),X===i.SHORT&&(j=i.RG16I),X===i.INT&&(j=i.RG32I)),E===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(j=i.RGB8UI),X===i.UNSIGNED_SHORT&&(j=i.RGB16UI),X===i.UNSIGNED_INT&&(j=i.RGB32UI),X===i.BYTE&&(j=i.RGB8I),X===i.SHORT&&(j=i.RGB16I),X===i.INT&&(j=i.RGB32I)),E===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),X===i.UNSIGNED_INT&&(j=i.RGBA32UI),X===i.BYTE&&(j=i.RGBA8I),X===i.SHORT&&(j=i.RGBA16I),X===i.INT&&(j=i.RGBA32I)),E===i.RGB&&X===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),E===i.RGBA){const gt=ot?Wr:ce.getTransfer(et);X===i.FLOAT&&(j=i.RGBA32F),X===i.HALF_FLOAT&&(j=i.RGBA16F),X===i.UNSIGNED_BYTE&&(j=gt===me?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function x(I,E){let X;return I?E===null||E===oi||E===ks?X=i.DEPTH24_STENCIL8:E===Cn?X=i.DEPTH32F_STENCIL8:E===Vs&&(X=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===oi||E===ks?X=i.DEPTH_COMPONENT24:E===Cn?X=i.DEPTH_COMPONENT32F:E===Vs&&(X=i.DEPTH_COMPONENT16),X}function C(I,E){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==cn&&I.minFilter!==bn?Math.log2(Math.max(E.width,E.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?E.mipmaps.length:1}function A(I){const E=I.target;E.removeEventListener("dispose",A),b(E),E.isVideoTexture&&h.delete(E)}function T(I){const E=I.target;E.removeEventListener("dispose",T),M(E)}function b(I){const E=n.get(I);if(E.__webglInit===void 0)return;const X=I.source,et=d.get(X);if(et){const ot=et[E.__cacheKey];ot.usedTimes--,ot.usedTimes===0&&w(I),Object.keys(et).length===0&&d.delete(X)}n.remove(I)}function w(I){const E=n.get(I);i.deleteTexture(E.__webglTexture);const X=I.source,et=d.get(X);delete et[E.__cacheKey],o.memory.textures--}function M(I){const E=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(E.__webglFramebuffer[et]))for(let ot=0;ot<E.__webglFramebuffer[et].length;ot++)i.deleteFramebuffer(E.__webglFramebuffer[et][ot]);else i.deleteFramebuffer(E.__webglFramebuffer[et]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[et])}else{if(Array.isArray(E.__webglFramebuffer))for(let et=0;et<E.__webglFramebuffer.length;et++)i.deleteFramebuffer(E.__webglFramebuffer[et]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let et=0;et<E.__webglColorRenderbuffer.length;et++)E.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[et]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const X=I.textures;for(let et=0,ot=X.length;et<ot;et++){const j=n.get(X[et]);j.__webglTexture&&(i.deleteTexture(j.__webglTexture),o.memory.textures--),n.remove(X[et])}n.remove(I)}let P=0;function N(){P=0}function B(){const I=P;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),P+=1,I}function H(I){const E=[];return E.push(I.wrapS),E.push(I.wrapT),E.push(I.wrapR||0),E.push(I.magFilter),E.push(I.minFilter),E.push(I.anisotropy),E.push(I.internalFormat),E.push(I.format),E.push(I.type),E.push(I.generateMipmaps),E.push(I.premultiplyAlpha),E.push(I.flipY),E.push(I.unpackAlignment),E.push(I.colorSpace),E.join()}function Z(I,E){const X=n.get(I);if(I.isVideoTexture&&tt(I),I.isRenderTargetTexture===!1&&I.version>0&&X.__version!==I.version){const et=I.image;if(et===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{F(X,I,E);return}}e.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+E)}function Y(I,E){const X=n.get(I);if(I.version>0&&X.__version!==I.version){F(X,I,E);return}e.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+E)}function W(I,E){const X=n.get(I);if(I.version>0&&X.__version!==I.version){F(X,I,E);return}e.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+E)}function k(I,E){const X=n.get(I);if(I.version>0&&X.__version!==I.version){U(X,I,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+E)}const ct={[un]:i.REPEAT,[bi]:i.CLAMP_TO_EDGE,[ta]:i.MIRRORED_REPEAT},lt={[cn]:i.NEAREST,[ru]:i.NEAREST_MIPMAP_NEAREST,[nr]:i.NEAREST_MIPMAP_LINEAR,[bn]:i.LINEAR,[oo]:i.LINEAR_MIPMAP_NEAREST,[ni]:i.LINEAR_MIPMAP_LINEAR},xt={[lu]:i.NEVER,[mu]:i.ALWAYS,[hu]:i.LESS,[Kl]:i.LEQUAL,[uu]:i.EQUAL,[pu]:i.GEQUAL,[du]:i.GREATER,[fu]:i.NOTEQUAL};function Rt(I,E){if(E.type===Cn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===bn||E.magFilter===oo||E.magFilter===nr||E.magFilter===ni||E.minFilter===bn||E.minFilter===oo||E.minFilter===nr||E.minFilter===ni)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,ct[E.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,ct[E.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,ct[E.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,lt[E.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,lt[E.minFilter]),E.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,xt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===cn||E.minFilter!==nr&&E.minFilter!==ni||E.type===Cn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function kt(I,E){let X=!1;I.__webglInit===void 0&&(I.__webglInit=!0,E.addEventListener("dispose",A));const et=E.source;let ot=d.get(et);ot===void 0&&(ot={},d.set(et,ot));const j=H(E);if(j!==I.__cacheKey){ot[j]===void 0&&(ot[j]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,X=!0),ot[j].usedTimes++;const gt=ot[I.__cacheKey];gt!==void 0&&(ot[I.__cacheKey].usedTimes--,gt.usedTimes===0&&w(E)),I.__cacheKey=j,I.__webglTexture=ot[j].texture}return X}function F(I,E,X){let et=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(et=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(et=i.TEXTURE_3D);const ot=kt(I,E),j=E.source;e.bindTexture(et,I.__webglTexture,i.TEXTURE0+X);const gt=n.get(j);if(j.version!==gt.__version||ot===!0){e.activeTexture(i.TEXTURE0+X);const pt=ce.getPrimaries(ce.workingColorSpace),Mt=E.colorSpace===zn?null:ce.getPrimaries(E.colorSpace),Xt=E.colorSpace===zn||pt===Mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xt);let mt=v(E.image,!1,s.maxTextureSize);mt=yt(E,mt);const Tt=r.convert(E.format,E.colorSpace),Bt=r.convert(E.type);let zt=_(E.internalFormat,Tt,Bt,E.colorSpace,E.isVideoTexture);Rt(et,E);let Ct;const Jt=E.mipmaps,Gt=E.isVideoTexture!==!0,te=gt.__version===void 0||ot===!0,G=j.dataReady,bt=C(E,mt);if(E.isDepthTexture)zt=x(E.format===Hs,E.type),te&&(Gt?e.texStorage2D(i.TEXTURE_2D,1,zt,mt.width,mt.height):e.texImage2D(i.TEXTURE_2D,0,zt,mt.width,mt.height,0,Tt,Bt,null));else if(E.isDataTexture)if(Jt.length>0){Gt&&te&&e.texStorage2D(i.TEXTURE_2D,bt,zt,Jt[0].width,Jt[0].height);for(let nt=0,ft=Jt.length;nt<ft;nt++)Ct=Jt[nt],Gt?G&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,Ct.width,Ct.height,Tt,Bt,Ct.data):e.texImage2D(i.TEXTURE_2D,nt,zt,Ct.width,Ct.height,0,Tt,Bt,Ct.data);E.generateMipmaps=!1}else Gt?(te&&e.texStorage2D(i.TEXTURE_2D,bt,zt,mt.width,mt.height),G&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt.width,mt.height,Tt,Bt,mt.data)):e.texImage2D(i.TEXTURE_2D,0,zt,mt.width,mt.height,0,Tt,Bt,mt.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){Gt&&te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,zt,Jt[0].width,Jt[0].height,mt.depth);for(let nt=0,ft=Jt.length;nt<ft;nt++)if(Ct=Jt[nt],E.format!==Tn)if(Tt!==null)if(Gt){if(G)if(E.layerUpdates.size>0){const Et=ul(Ct.width,Ct.height,E.format,E.type);for(const Pt of E.layerUpdates){const Yt=Ct.data.subarray(Pt*Et/Ct.data.BYTES_PER_ELEMENT,(Pt+1)*Et/Ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,Pt,Ct.width,Ct.height,1,Tt,Yt)}E.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,Ct.width,Ct.height,mt.depth,Tt,Ct.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,zt,Ct.width,Ct.height,mt.depth,0,Ct.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?G&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,Ct.width,Ct.height,mt.depth,Tt,Bt,Ct.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,zt,Ct.width,Ct.height,mt.depth,0,Tt,Bt,Ct.data)}else{Gt&&te&&e.texStorage2D(i.TEXTURE_2D,bt,zt,Jt[0].width,Jt[0].height);for(let nt=0,ft=Jt.length;nt<ft;nt++)Ct=Jt[nt],E.format!==Tn?Tt!==null?Gt?G&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,Ct.width,Ct.height,Tt,Ct.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,zt,Ct.width,Ct.height,0,Ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?G&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,Ct.width,Ct.height,Tt,Bt,Ct.data):e.texImage2D(i.TEXTURE_2D,nt,zt,Ct.width,Ct.height,0,Tt,Bt,Ct.data)}else if(E.isDataArrayTexture)if(Gt){if(te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,bt,zt,mt.width,mt.height,mt.depth),G)if(E.layerUpdates.size>0){const nt=ul(mt.width,mt.height,E.format,E.type);for(const ft of E.layerUpdates){const Et=mt.data.subarray(ft*nt/mt.data.BYTES_PER_ELEMENT,(ft+1)*nt/mt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ft,mt.width,mt.height,1,Tt,Bt,Et)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,mt.width,mt.height,mt.depth,Tt,Bt,mt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,zt,mt.width,mt.height,mt.depth,0,Tt,Bt,mt.data);else if(E.isData3DTexture)Gt?(te&&e.texStorage3D(i.TEXTURE_3D,bt,zt,mt.width,mt.height,mt.depth),G&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,mt.width,mt.height,mt.depth,Tt,Bt,mt.data)):e.texImage3D(i.TEXTURE_3D,0,zt,mt.width,mt.height,mt.depth,0,Tt,Bt,mt.data);else if(E.isFramebufferTexture){if(te)if(Gt)e.texStorage2D(i.TEXTURE_2D,bt,zt,mt.width,mt.height);else{let nt=mt.width,ft=mt.height;for(let Et=0;Et<bt;Et++)e.texImage2D(i.TEXTURE_2D,Et,zt,nt,ft,0,Tt,Bt,null),nt>>=1,ft>>=1}}else if(Jt.length>0){if(Gt&&te){const nt=rt(Jt[0]);e.texStorage2D(i.TEXTURE_2D,bt,zt,nt.width,nt.height)}for(let nt=0,ft=Jt.length;nt<ft;nt++)Ct=Jt[nt],Gt?G&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,Tt,Bt,Ct):e.texImage2D(i.TEXTURE_2D,nt,zt,Tt,Bt,Ct);E.generateMipmaps=!1}else if(Gt){if(te){const nt=rt(mt);e.texStorage2D(i.TEXTURE_2D,bt,zt,nt.width,nt.height)}G&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Tt,Bt,mt)}else e.texImage2D(i.TEXTURE_2D,0,zt,Tt,Bt,mt);m(E)&&p(et),gt.__version=j.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function U(I,E,X){if(E.image.length!==6)return;const et=kt(I,E),ot=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+X);const j=n.get(ot);if(ot.version!==j.__version||et===!0){e.activeTexture(i.TEXTURE0+X);const gt=ce.getPrimaries(ce.workingColorSpace),pt=E.colorSpace===zn?null:ce.getPrimaries(E.colorSpace),Mt=E.colorSpace===zn||gt===pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);const Xt=E.isCompressedTexture||E.image[0].isCompressedTexture,mt=E.image[0]&&E.image[0].isDataTexture,Tt=[];for(let ft=0;ft<6;ft++)!Xt&&!mt?Tt[ft]=v(E.image[ft],!0,s.maxCubemapSize):Tt[ft]=mt?E.image[ft].image:E.image[ft],Tt[ft]=yt(E,Tt[ft]);const Bt=Tt[0],zt=r.convert(E.format,E.colorSpace),Ct=r.convert(E.type),Jt=_(E.internalFormat,zt,Ct,E.colorSpace),Gt=E.isVideoTexture!==!0,te=j.__version===void 0||et===!0,G=ot.dataReady;let bt=C(E,Bt);Rt(i.TEXTURE_CUBE_MAP,E);let nt;if(Xt){Gt&&te&&e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Jt,Bt.width,Bt.height);for(let ft=0;ft<6;ft++){nt=Tt[ft].mipmaps;for(let Et=0;Et<nt.length;Et++){const Pt=nt[Et];E.format!==Tn?zt!==null?Gt?G&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et,0,0,Pt.width,Pt.height,zt,Pt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et,Jt,Pt.width,Pt.height,0,Pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?G&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et,0,0,Pt.width,Pt.height,zt,Ct,Pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et,Jt,Pt.width,Pt.height,0,zt,Ct,Pt.data)}}}else{if(nt=E.mipmaps,Gt&&te){nt.length>0&&bt++;const ft=rt(Tt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Jt,ft.width,ft.height)}for(let ft=0;ft<6;ft++)if(mt){Gt?G&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,Tt[ft].width,Tt[ft].height,zt,Ct,Tt[ft].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Jt,Tt[ft].width,Tt[ft].height,0,zt,Ct,Tt[ft].data);for(let Et=0;Et<nt.length;Et++){const Yt=nt[Et].image[ft].image;Gt?G&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et+1,0,0,Yt.width,Yt.height,zt,Ct,Yt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et+1,Jt,Yt.width,Yt.height,0,zt,Ct,Yt.data)}}else{Gt?G&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,zt,Ct,Tt[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Jt,zt,Ct,Tt[ft]);for(let Et=0;Et<nt.length;Et++){const Pt=nt[Et];Gt?G&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et+1,0,0,zt,Ct,Pt.image[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Et+1,Jt,zt,Ct,Pt.image[ft])}}}m(E)&&p(i.TEXTURE_CUBE_MAP),j.__version=ot.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function z(I,E,X,et,ot,j){const gt=r.convert(X.format,X.colorSpace),pt=r.convert(X.type),Mt=_(X.internalFormat,gt,pt,X.colorSpace),Xt=n.get(E),mt=n.get(X);if(mt.__renderTarget=E,!Xt.__hasExternalTextures){const Tt=Math.max(1,E.width>>j),Bt=Math.max(1,E.height>>j);ot===i.TEXTURE_3D||ot===i.TEXTURE_2D_ARRAY?e.texImage3D(ot,j,Mt,Tt,Bt,E.depth,0,gt,pt,null):e.texImage2D(ot,j,Mt,Tt,Bt,0,gt,pt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),ut(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,et,ot,mt.__webglTexture,0,$(E)):(ot===i.TEXTURE_2D||ot>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ot<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,et,ot,mt.__webglTexture,j),e.bindFramebuffer(i.FRAMEBUFFER,null)}function V(I,E,X){if(i.bindRenderbuffer(i.RENDERBUFFER,I),E.depthBuffer){const et=E.depthTexture,ot=et&&et.isDepthTexture?et.type:null,j=x(E.stencilBuffer,ot),gt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=$(E);ut(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pt,j,E.width,E.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,pt,j,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,j,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,gt,i.RENDERBUFFER,I)}else{const et=E.textures;for(let ot=0;ot<et.length;ot++){const j=et[ot],gt=r.convert(j.format,j.colorSpace),pt=r.convert(j.type),Mt=_(j.internalFormat,gt,pt,j.colorSpace),Xt=$(E);X&&ut(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Xt,Mt,E.width,E.height):ut(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Xt,Mt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Mt,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function J(I,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const et=n.get(E.depthTexture);et.__renderTarget=E,(!et.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),Z(E.depthTexture,0);const ot=et.__webglTexture,j=$(E);if(E.depthTexture.format===Gs)ut(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0);else if(E.depthTexture.format===Hs)ut(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0);else throw new Error("Unknown depthTexture format")}function at(I){const E=n.get(I),X=I.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==I.depthTexture){const et=I.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),et){const ot=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,et.removeEventListener("dispose",ot)};et.addEventListener("dispose",ot),E.__depthDisposeCallback=ot}E.__boundDepthTexture=et}if(I.depthTexture&&!E.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");J(E.__webglFramebuffer,I)}else if(X){E.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[et]),E.__webglDepthbuffer[et]===void 0)E.__webglDepthbuffer[et]=i.createRenderbuffer(),V(E.__webglDepthbuffer[et],I,!1);else{const ot=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=E.__webglDepthbuffer[et];i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,ot,i.RENDERBUFFER,j)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),V(E.__webglDepthbuffer,I,!1);else{const et=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ot),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,ot)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function dt(I,E,X){const et=n.get(I);E!==void 0&&z(et.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&at(I)}function wt(I){const E=I.texture,X=n.get(I),et=n.get(E);I.addEventListener("dispose",T);const ot=I.textures,j=I.isWebGLCubeRenderTarget===!0,gt=ot.length>1;if(gt||(et.__webglTexture===void 0&&(et.__webglTexture=i.createTexture()),et.__version=E.version,o.memory.textures++),j){X.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(E.mipmaps&&E.mipmaps.length>0){X.__webglFramebuffer[pt]=[];for(let Mt=0;Mt<E.mipmaps.length;Mt++)X.__webglFramebuffer[pt][Mt]=i.createFramebuffer()}else X.__webglFramebuffer[pt]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){X.__webglFramebuffer=[];for(let pt=0;pt<E.mipmaps.length;pt++)X.__webglFramebuffer[pt]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(gt)for(let pt=0,Mt=ot.length;pt<Mt;pt++){const Xt=n.get(ot[pt]);Xt.__webglTexture===void 0&&(Xt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&ut(I)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let pt=0;pt<ot.length;pt++){const Mt=ot[pt];X.__webglColorRenderbuffer[pt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[pt]);const Xt=r.convert(Mt.format,Mt.colorSpace),mt=r.convert(Mt.type),Tt=_(Mt.internalFormat,Xt,mt,Mt.colorSpace,I.isXRRenderTarget===!0),Bt=$(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt,Tt,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,X.__webglColorRenderbuffer[pt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),V(X.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(j){e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture),Rt(i.TEXTURE_CUBE_MAP,E);for(let pt=0;pt<6;pt++)if(E.mipmaps&&E.mipmaps.length>0)for(let Mt=0;Mt<E.mipmaps.length;Mt++)z(X.__webglFramebuffer[pt][Mt],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Mt);else z(X.__webglFramebuffer[pt],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);m(E)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(gt){for(let pt=0,Mt=ot.length;pt<Mt;pt++){const Xt=ot[pt],mt=n.get(Xt);e.bindTexture(i.TEXTURE_2D,mt.__webglTexture),Rt(i.TEXTURE_2D,Xt),z(X.__webglFramebuffer,I,Xt,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,0),m(Xt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let pt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,et.__webglTexture),Rt(pt,E),E.mipmaps&&E.mipmaps.length>0)for(let Mt=0;Mt<E.mipmaps.length;Mt++)z(X.__webglFramebuffer[Mt],I,E,i.COLOR_ATTACHMENT0,pt,Mt);else z(X.__webglFramebuffer,I,E,i.COLOR_ATTACHMENT0,pt,0);m(E)&&p(pt),e.unbindTexture()}I.depthBuffer&&at(I)}function Lt(I){const E=I.textures;for(let X=0,et=E.length;X<et;X++){const ot=E[X];if(m(ot)){const j=S(I),gt=n.get(ot).__webglTexture;e.bindTexture(j,gt),p(j),e.unbindTexture()}}}const Ft=[],L=[];function Ht(I){if(I.samples>0){if(ut(I)===!1){const E=I.textures,X=I.width,et=I.height;let ot=i.COLOR_BUFFER_BIT;const j=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(I),pt=E.length>1;if(pt)for(let Mt=0;Mt<E.length;Mt++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Mt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Mt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Mt=0;Mt<E.length;Mt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ot|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ot|=i.STENCIL_BUFFER_BIT)),pt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Mt]);const Xt=n.get(E[Mt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Xt,0)}i.blitFramebuffer(0,0,X,et,0,0,X,et,ot,i.NEAREST),c===!0&&(Ft.length=0,L.length=0,Ft.push(i.COLOR_ATTACHMENT0+Mt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Ft.push(j),L.push(j),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ft))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pt)for(let Mt=0;Mt<E.length;Mt++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Mt,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Mt]);const Xt=n.get(E[Mt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Mt,i.TEXTURE_2D,Xt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){const E=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function $(I){return Math.min(s.maxSamples,I.samples)}function ut(I){const E=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function tt(I){const E=o.render.frame;h.get(I)!==E&&(h.set(I,E),I.update())}function yt(I,E){const X=I.colorSpace,et=I.format,ot=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||X!==as&&X!==zn&&(ce.getTransfer(X)===me?(et!==Tn||ot!==Zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),E}function rt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=N,this.setTexture2D=Z,this.setTexture2DArray=Y,this.setTexture3D=W,this.setTextureCube=k,this.rebindTextures=dt,this.setupRenderTarget=wt,this.updateRenderTargetMipmap=Lt,this.updateMultisampleRenderTarget=Ht,this.setupDepthRenderbuffer=at,this.setupFrameBufferTexture=z,this.useMultisampledRTT=ut}function Tg(i,t){function e(n,s=zn){let r;const o=ce.getTransfer(s);if(n===Zn)return i.UNSIGNED_BYTE;if(n===Za)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ja)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Wl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Gl)return i.BYTE;if(n===Hl)return i.SHORT;if(n===Vs)return i.UNSIGNED_SHORT;if(n===Ya)return i.INT;if(n===oi)return i.UNSIGNED_INT;if(n===Cn)return i.FLOAT;if(n===Wn)return i.HALF_FLOAT;if(n===Xl)return i.ALPHA;if(n===ql)return i.RGB;if(n===Tn)return i.RGBA;if(n===Yl)return i.LUMINANCE;if(n===Zl)return i.LUMINANCE_ALPHA;if(n===Gs)return i.DEPTH_COMPONENT;if(n===Hs)return i.DEPTH_STENCIL;if(n===$a)return i.RED;if(n===Ja)return i.RED_INTEGER;if(n===jl)return i.RG;if(n===Ka)return i.RG_INTEGER;if(n===Qa)return i.RGBA_INTEGER;if(n===Nr||n===Fr||n===Or||n===Br)if(o===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Nr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Nr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Or)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Br)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ea||n===na||n===ia||n===sa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ea)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===na)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ia)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===sa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ra||n===oa||n===aa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ra||n===oa)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===aa)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ca||n===la||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===va||n===xa||n===_a||n===Ma||n===ya)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ca)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===la)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ha)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ua)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===da)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fa)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pa)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ma)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ga)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===va)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xa)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_a)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ma)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ya)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===zr||n===wa||n===Sa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===zr)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===wa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===$l||n===ba||n===Ta||n===Ea)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===zr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ba)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ta)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ea)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ks?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const Eg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ag=`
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

}`;class Cg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new We,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new pe({vertexShader:Eg,fragmentShader:Ag,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new O(new ze(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Rg extends fs{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,g=null;const v=new Cg,m=e.getContextAttributes();let p=null,S=null;const _=[],x=[],C=new st;let A=null;const T=new an;T.viewport=new ve;const b=new an;b.viewport=new ve;const w=[T,b],M=new Yd;let P=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(F){let U=_[F];return U===void 0&&(U=new Ao,_[F]=U),U.getTargetRaySpace()},this.getControllerGrip=function(F){let U=_[F];return U===void 0&&(U=new Ao,_[F]=U),U.getGripSpace()},this.getHand=function(F){let U=_[F];return U===void 0&&(U=new Ao,_[F]=U),U.getHandSpace()};function B(F){const U=x.indexOf(F.inputSource);if(U===-1)return;const z=_[U];z!==void 0&&(z.update(F.inputSource,F.frame,l||o),z.dispatchEvent({type:F.type,data:F.inputSource}))}function H(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",Z);for(let F=0;F<_.length;F++){const U=x[F];U!==null&&(x[F]=null,_[F].disconnect(U))}P=null,N=null,v.reset(),t.setRenderTarget(p),f=null,d=null,u=null,s=null,S=null,kt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(F){r=F,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(F){a=F,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(F){l=F},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(F){if(s=F,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",H),s.addEventListener("inputsourceschange",Z),m.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(C),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let z=null,V=null,J=null;m.depth&&(J=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,z=m.stencil?Hs:Gs,V=m.stencil?ks:oi);const at={colorFormat:e.RGBA8,depthFormat:J,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(at),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),S=new ln(d.textureWidth,d.textureHeight,{format:Tn,type:Zn,depthTexture:new ac(d.textureWidth,d.textureHeight,V,void 0,void 0,void 0,void 0,void 0,void 0,z),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const z={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,z),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new ln(f.framebufferWidth,f.framebufferHeight,{format:Tn,type:Zn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),kt.setContext(s),kt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Z(F){for(let U=0;U<F.removed.length;U++){const z=F.removed[U],V=x.indexOf(z);V>=0&&(x[V]=null,_[V].disconnect(z))}for(let U=0;U<F.added.length;U++){const z=F.added[U];let V=x.indexOf(z);if(V===-1){for(let at=0;at<_.length;at++)if(at>=x.length){x.push(z),V=at;break}else if(x[at]===null){x[at]=z,V=at;break}if(V===-1)break}const J=_[V];J&&J.connect(z)}}const Y=new y,W=new y;function k(F,U,z){Y.setFromMatrixPosition(U.matrixWorld),W.setFromMatrixPosition(z.matrixWorld);const V=Y.distanceTo(W),J=U.projectionMatrix.elements,at=z.projectionMatrix.elements,dt=J[14]/(J[10]-1),wt=J[14]/(J[10]+1),Lt=(J[9]+1)/J[5],Ft=(J[9]-1)/J[5],L=(J[8]-1)/J[0],Ht=(at[8]+1)/at[0],$=dt*L,ut=dt*Ht,tt=V/(-L+Ht),yt=tt*-L;if(U.matrixWorld.decompose(F.position,F.quaternion,F.scale),F.translateX(yt),F.translateZ(tt),F.matrixWorld.compose(F.position,F.quaternion,F.scale),F.matrixWorldInverse.copy(F.matrixWorld).invert(),J[10]===-1)F.projectionMatrix.copy(U.projectionMatrix),F.projectionMatrixInverse.copy(U.projectionMatrixInverse);else{const rt=dt+tt,I=wt+tt,E=$-yt,X=ut+(V-yt),et=Lt*wt/I*rt,ot=Ft*wt/I*rt;F.projectionMatrix.makePerspective(E,X,et,ot,rt,I),F.projectionMatrixInverse.copy(F.projectionMatrix).invert()}}function ct(F,U){U===null?F.matrixWorld.copy(F.matrix):F.matrixWorld.multiplyMatrices(U.matrixWorld,F.matrix),F.matrixWorldInverse.copy(F.matrixWorld).invert()}this.updateCamera=function(F){if(s===null)return;let U=F.near,z=F.far;v.texture!==null&&(v.depthNear>0&&(U=v.depthNear),v.depthFar>0&&(z=v.depthFar)),M.near=b.near=T.near=U,M.far=b.far=T.far=z,(P!==M.near||N!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),P=M.near,N=M.far),T.layers.mask=F.layers.mask|2,b.layers.mask=F.layers.mask|4,M.layers.mask=T.layers.mask|b.layers.mask;const V=F.parent,J=M.cameras;ct(M,V);for(let at=0;at<J.length;at++)ct(J[at],V);J.length===2?k(M,T,b):M.projectionMatrix.copy(T.projectionMatrix),lt(F,M,V)};function lt(F,U,z){z===null?F.matrix.copy(U.matrixWorld):(F.matrix.copy(z.matrixWorld),F.matrix.invert(),F.matrix.multiply(U.matrixWorld)),F.matrix.decompose(F.position,F.quaternion,F.scale),F.updateMatrixWorld(!0),F.projectionMatrix.copy(U.projectionMatrix),F.projectionMatrixInverse.copy(U.projectionMatrixInverse),F.isPerspectiveCamera&&(F.fov=Ws*2*Math.atan(1/F.projectionMatrix.elements[5]),F.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(F){c=F,d!==null&&(d.fixedFoveation=F),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=F)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let xt=null;function Rt(F,U){if(h=U.getViewerPose(l||o),g=U,h!==null){const z=h.views;f!==null&&(t.setRenderTargetFramebuffer(S,f.framebuffer),t.setRenderTarget(S));let V=!1;z.length!==M.cameras.length&&(M.cameras.length=0,V=!0);for(let dt=0;dt<z.length;dt++){const wt=z[dt];let Lt=null;if(f!==null)Lt=f.getViewport(wt);else{const L=u.getViewSubImage(d,wt);Lt=L.viewport,dt===0&&(t.setRenderTargetTextures(S,L.colorTexture,L.depthStencilTexture),t.setRenderTarget(S))}let Ft=w[dt];Ft===void 0&&(Ft=new an,Ft.layers.enable(dt),Ft.viewport=new ve,w[dt]=Ft),Ft.matrix.fromArray(wt.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(wt.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(Lt.x,Lt.y,Lt.width,Lt.height),dt===0&&(M.matrix.copy(Ft.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),V===!0&&M.cameras.push(Ft)}const J=s.enabledFeatures;if(J&&J.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){const dt=u.getDepthInformation(z[0]);dt&&dt.isValid&&dt.texture&&v.init(t,dt,s.renderState)}}for(let z=0;z<_.length;z++){const V=x[z],J=_[z];V!==null&&J!==void 0&&J.update(V,U,l||o)}xt&&xt(F,U),U.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:U}),g=null}const kt=new xh;kt.setAnimationLoop(Rt),this.setAnimationLoop=function(F){xt=F},this.dispose=function(){}}}const xi=new Qe,Pg=new he;function Ig(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,rh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,S,_,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,S,_):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ve&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ve&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const S=t.get(p),_=S.envMap,x=S.envMapRotation;_&&(m.envMap.value=_,xi.copy(x),xi.x*=-1,xi.y*=-1,xi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),m.envMapRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(xi)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,S,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*S,m.scale.value=_*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,S){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ve&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const S=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Dg(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(S,_){const x=_.program;n.uniformBlockBinding(S,x)}function l(S,_){let x=s[S.id];x===void 0&&(g(S),x=h(S),s[S.id]=x,S.addEventListener("dispose",m));const C=_.program;n.updateUBOMapping(S,C);const A=t.render.frame;r[S.id]!==A&&(d(S),r[S.id]=A)}function h(S){const _=u();S.__bindingPointIndex=_;const x=i.createBuffer(),C=S.__size,A=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,C,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,x),x}function u(){for(let S=0;S<a;S++)if(o.indexOf(S)===-1)return o.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){const _=s[S.id],x=S.uniforms,C=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let A=0,T=x.length;A<T;A++){const b=Array.isArray(x[A])?x[A]:[x[A]];for(let w=0,M=b.length;w<M;w++){const P=b[w];if(f(P,A,w,C)===!0){const N=P.__offset,B=Array.isArray(P.value)?P.value:[P.value];let H=0;for(let Z=0;Z<B.length;Z++){const Y=B[Z],W=v(Y);typeof Y=="number"||typeof Y=="boolean"?(P.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,N+H,P.__data)):Y.isMatrix3?(P.__data[0]=Y.elements[0],P.__data[1]=Y.elements[1],P.__data[2]=Y.elements[2],P.__data[3]=0,P.__data[4]=Y.elements[3],P.__data[5]=Y.elements[4],P.__data[6]=Y.elements[5],P.__data[7]=0,P.__data[8]=Y.elements[6],P.__data[9]=Y.elements[7],P.__data[10]=Y.elements[8],P.__data[11]=0):(Y.toArray(P.__data,H),H+=W.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(S,_,x,C){const A=S.value,T=_+"_"+x;if(C[T]===void 0)return typeof A=="number"||typeof A=="boolean"?C[T]=A:C[T]=A.clone(),!0;{const b=C[T];if(typeof A=="number"||typeof A=="boolean"){if(b!==A)return C[T]=A,!0}else if(b.equals(A)===!1)return b.copy(A),!0}return!1}function g(S){const _=S.uniforms;let x=0;const C=16;for(let T=0,b=_.length;T<b;T++){const w=Array.isArray(_[T])?_[T]:[_[T]];for(let M=0,P=w.length;M<P;M++){const N=w[M],B=Array.isArray(N.value)?N.value:[N.value];for(let H=0,Z=B.length;H<Z;H++){const Y=B[H],W=v(Y),k=x%C,ct=k%W.boundary,lt=k+ct;x+=ct,lt!==0&&C-lt<W.storage&&(x+=C-lt),N.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=x,x+=W.storage}}}const A=x%C;return A>0&&(x+=C-A),S.__size=x,S.__cache={},this}function v(S){const _={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(_.boundary=4,_.storage=4):S.isVector2?(_.boundary=8,_.storage=8):S.isVector3||S.isColor?(_.boundary=16,_.storage=12):S.isVector4?(_.boundary=16,_.storage=16):S.isMatrix3?(_.boundary=48,_.storage=48):S.isMatrix4?(_.boundary=64,_.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),_}function m(S){const _=S.target;_.removeEventListener("dispose",m);const x=o.indexOf(_.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(const S in s)i.deleteBuffer(s[S]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class Lg{constructor(t={}){const{canvas:e=Lu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const S=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ri,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let C=!1;this._outputColorSpace=Re;let A=0,T=0,b=null,w=-1,M=null;const P=new ve,N=new ve;let B=null;const H=new ht(0);let Z=0,Y=e.width,W=e.height,k=1,ct=null,lt=null;const xt=new ve(0,0,Y,W),Rt=new ve(0,0,Y,W);let kt=!1;const F=new rc;let U=!1,z=!1;const V=new he,J=new he,at=new y,dt=new ve,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Lt=!1;function Ft(){return b===null?k:1}let L=n;function Ht(R,q){return e.getContext(R,q)}try{const R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wa}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",Et,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),L===null){const q="webgl2";if(L=Ht(q,R),L===null)throw Ht(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let $,ut,tt,yt,rt,I,E,X,et,ot,j,gt,pt,Mt,Xt,mt,Tt,Bt,zt,Ct,Jt,Gt,te,G;function bt(){$=new H0(L),$.init(),Gt=new Tg(L,$),ut=new F0(L,$,t,Gt),tt=new Sg(L,$),ut.reverseDepthBuffer&&d&&tt.buffers.depth.setReversed(!0),yt=new q0(L),rt=new hg,I=new bg(L,$,tt,rt,ut,Gt,yt),E=new B0(x),X=new G0(x),et=new Jd(L),te=new U0(L,et),ot=new W0(L,et,yt,te),j=new Z0(L,ot,et,yt),zt=new Y0(L,ut,I),mt=new O0(rt),gt=new lg(x,E,X,$,ut,te,mt),pt=new Ig(x,rt),Mt=new dg,Xt=new xg($),Bt=new L0(x,E,X,tt,j,f,c),Tt=new yg(x,j,ut),G=new Dg(L,yt,ut,tt),Ct=new N0(L,$,yt),Jt=new X0(L,$,yt),yt.programs=gt.programs,x.capabilities=ut,x.extensions=$,x.properties=rt,x.renderLists=Mt,x.shadowMap=Tt,x.state=tt,x.info=yt}bt();const nt=new Rg(x,L);this.xr=nt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const R=$.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=$.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(R){R!==void 0&&(k=R,this.setSize(Y,W,!1))},this.getSize=function(R){return R.set(Y,W)},this.setSize=function(R,q,K=!0){if(nt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=R,W=q,e.width=Math.floor(R*k),e.height=Math.floor(q*k),K===!0&&(e.style.width=R+"px",e.style.height=q+"px"),this.setViewport(0,0,R,q)},this.getDrawingBufferSize=function(R){return R.set(Y*k,W*k).floor()},this.setDrawingBufferSize=function(R,q,K){Y=R,W=q,k=K,e.width=Math.floor(R*K),e.height=Math.floor(q*K),this.setViewport(0,0,R,q)},this.getCurrentViewport=function(R){return R.copy(P)},this.getViewport=function(R){return R.copy(xt)},this.setViewport=function(R,q,K,Q){R.isVector4?xt.set(R.x,R.y,R.z,R.w):xt.set(R,q,K,Q),tt.viewport(P.copy(xt).multiplyScalar(k).round())},this.getScissor=function(R){return R.copy(Rt)},this.setScissor=function(R,q,K,Q){R.isVector4?Rt.set(R.x,R.y,R.z,R.w):Rt.set(R,q,K,Q),tt.scissor(N.copy(Rt).multiplyScalar(k).round())},this.getScissorTest=function(){return kt},this.setScissorTest=function(R){tt.setScissorTest(kt=R)},this.setOpaqueSort=function(R){ct=R},this.setTransparentSort=function(R){lt=R},this.getClearColor=function(R){return R.copy(Bt.getClearColor())},this.setClearColor=function(){Bt.setClearColor(...arguments)},this.getClearAlpha=function(){return Bt.getClearAlpha()},this.setClearAlpha=function(){Bt.setClearAlpha(...arguments)},this.clear=function(R=!0,q=!0,K=!0){let Q=0;if(R){let D=!1;if(b!==null){const it=b.texture.format;D=it===Qa||it===Ka||it===Ja}if(D){const it=b.texture.type,vt=it===Zn||it===oi||it===Vs||it===ks||it===Za||it===ja,_t=Bt.getClearColor(),St=Bt.getClearAlpha(),Ot=_t.r,Vt=_t.g,Ut=_t.b;vt?(g[0]=Ot,g[1]=Vt,g[2]=Ut,g[3]=St,L.clearBufferuiv(L.COLOR,0,g)):(v[0]=Ot,v[1]=Vt,v[2]=Ut,v[3]=St,L.clearBufferiv(L.COLOR,0,v))}else Q|=L.COLOR_BUFFER_BIT}q&&(Q|=L.DEPTH_BUFFER_BIT),K&&(Q|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),Bt.dispose(),Mt.dispose(),Xt.dispose(),rt.dispose(),E.dispose(),X.dispose(),j.dispose(),te.dispose(),G.dispose(),gt.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",li),nt.removeEventListener("sessionend",Ri),qe.stop()};function ft(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Et(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const R=yt.autoReset,q=Tt.enabled,K=Tt.autoUpdate,Q=Tt.needsUpdate,D=Tt.type;bt(),yt.autoReset=R,Tt.enabled=q,Tt.autoUpdate=K,Tt.needsUpdate=Q,Tt.type=D}function Pt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Yt(R){const q=R.target;q.removeEventListener("dispose",Yt),_e(q)}function _e(R){De(R),rt.remove(R)}function De(R){const q=rt.get(R).programs;q!==void 0&&(q.forEach(function(K){gt.releaseProgram(K)}),R.isShaderMaterial&&gt.releaseShaderCache(R))}this.renderBufferDirect=function(R,q,K,Q,D,it){q===null&&(q=wt);const vt=D.isMesh&&D.matrixWorld.determinant()<0,_t=$s(R,q,K,Q,D);tt.setMaterial(Q,vt);let St=K.index,Ot=1;if(Q.wireframe===!0){if(St=ot.getWireframeAttribute(K),St===void 0)return;Ot=2}const Vt=K.drawRange,Ut=K.attributes.position;let ee=Vt.start*Ot,oe=(Vt.start+Vt.count)*Ot;it!==null&&(ee=Math.max(ee,it.start*Ot),oe=Math.min(oe,(it.start+it.count)*Ot)),St!==null?(ee=Math.max(ee,0),oe=Math.min(oe,St.count)):Ut!=null&&(ee=Math.max(ee,0),oe=Math.min(oe,Ut.count));const Me=oe-ee;if(Me<0||Me===1/0)return;te.setup(D,Q,_t,K,St);let Ee,ae=Ct;if(St!==null&&(Ee=et.get(St),ae=Jt,ae.setIndex(Ee)),D.isMesh)Q.wireframe===!0?(tt.setLineWidth(Q.wireframeLinewidth*Ft()),ae.setMode(L.LINES)):ae.setMode(L.TRIANGLES);else if(D.isLine){let Wt=Q.linewidth;Wt===void 0&&(Wt=1),tt.setLineWidth(Wt*Ft()),D.isLineSegments?ae.setMode(L.LINES):D.isLineLoop?ae.setMode(L.LINE_LOOP):ae.setMode(L.LINE_STRIP)}else D.isPoints?ae.setMode(L.POINTS):D.isSprite&&ae.setMode(L.TRIANGLES);if(D.isBatchedMesh)if(D._multiDrawInstances!==null)Vr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ae.renderMultiDrawInstances(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount,D._multiDrawInstances);else if($.get("WEBGL_multi_draw"))ae.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else{const Wt=D._multiDrawStarts,Oe=D._multiDrawCounts,ue=D._multiDrawCount,_n=St?et.get(St).bytesPerElement:1,Di=rt.get(Q).currentProgram.getUniforms();for(let nn=0;nn<ue;nn++)Di.setValue(L,"_gl_DrawID",nn),ae.render(Wt[nn]/_n,Oe[nn])}else if(D.isInstancedMesh)ae.renderInstances(ee,Me,D.count);else if(K.isInstancedBufferGeometry){const Wt=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Oe=Math.min(K.instanceCount,Wt);ae.renderInstances(ee,Me,Oe)}else ae.render(ee,Me)};function se(R,q,K){R.transparent===!0&&R.side===de&&R.forceSinglePass===!1?(R.side=Ve,R.needsUpdate=!0,ui(R,q,K),R.side=In,R.needsUpdate=!0,ui(R,q,K),R.side=de):ui(R,q,K)}this.compile=function(R,q,K=null){K===null&&(K=R),p=Xt.get(K),p.init(q),_.push(p),K.traverseVisible(function(D){D.isLight&&D.layers.test(q.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),R!==K&&R.traverseVisible(function(D){D.isLight&&D.layers.test(q.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),p.setupLights();const Q=new Set;return R.traverse(function(D){if(!(D.isMesh||D.isPoints||D.isLine||D.isSprite))return;const it=D.material;if(it)if(Array.isArray(it))for(let vt=0;vt<it.length;vt++){const _t=it[vt];se(_t,K,D),Q.add(_t)}else se(it,K,D),Q.add(it)}),p=_.pop(),Q},this.compileAsync=function(R,q,K=null){const Q=this.compile(R,q,K);return new Promise(D=>{function it(){if(Q.forEach(function(vt){rt.get(vt).currentProgram.isReady()&&Q.delete(vt)}),Q.size===0){D(R);return}setTimeout(it,10)}$.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let Xe=null;function en(R){Xe&&Xe(R)}function li(){qe.stop()}function Ri(){qe.start()}const qe=new xh;qe.setAnimationLoop(en),typeof self<"u"&&qe.setContext(self),this.setAnimationLoop=function(R){Xe=R,nt.setAnimationLoop(R),R===null?qe.stop():qe.start()},nt.addEventListener("sessionstart",li),nt.addEventListener("sessionend",Ri),this.render=function(R,q){if(q!==void 0&&q.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(q),q=nt.getCamera()),R.isScene===!0&&R.onBeforeRender(x,R,q,b),p=Xt.get(R,_.length),p.init(q),_.push(p),J.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),F.setFromProjectionMatrix(J),z=this.localClippingEnabled,U=mt.init(this.clippingPlanes,z),m=Mt.get(R,S.length),m.init(),S.push(m),nt.enabled===!0&&nt.isPresenting===!0){const it=x.xr.getDepthSensingMesh();it!==null&&hi(it,q,-1/0,x.sortObjects)}hi(R,q,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(ct,lt),Lt=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,Lt&&Bt.addToRenderList(m,R),this.info.render.frame++,U===!0&&mt.beginShadows();const K=p.state.shadowsArray;Tt.render(K,R,q),U===!0&&mt.endShadows(),this.info.autoReset===!0&&this.info.reset();const Q=m.opaque,D=m.transmissive;if(p.setupLights(),q.isArrayCamera){const it=q.cameras;if(D.length>0)for(let vt=0,_t=it.length;vt<_t;vt++){const St=it[vt];Zs(Q,D,R,St)}Lt&&Bt.render(R);for(let vt=0,_t=it.length;vt<_t;vt++){const St=it[vt];Pi(m,R,St,St.viewport)}}else D.length>0&&Zs(Q,D,R,q),Lt&&Bt.render(R),Pi(m,R,q);b!==null&&T===0&&(I.updateMultisampleRenderTarget(b),I.updateRenderTargetMipmap(b)),R.isScene===!0&&R.onAfterRender(x,R,q),te.resetDefaultState(),w=-1,M=null,_.pop(),_.length>0?(p=_[_.length-1],U===!0&&mt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,S.pop(),S.length>0?m=S[S.length-1]:m=null};function hi(R,q,K,Q){if(R.visible===!1)return;if(R.layers.test(q.layers)){if(R.isGroup)K=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(q);else if(R.isLight)p.pushLight(R),R.castShadow&&p.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||F.intersectsSprite(R)){Q&&dt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(J);const vt=j.update(R),_t=R.material;_t.visible&&m.push(R,vt,_t,K,dt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||F.intersectsObject(R))){const vt=j.update(R),_t=R.material;if(Q&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),dt.copy(R.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),dt.copy(vt.boundingSphere.center)),dt.applyMatrix4(R.matrixWorld).applyMatrix4(J)),Array.isArray(_t)){const St=vt.groups;for(let Ot=0,Vt=St.length;Ot<Vt;Ot++){const Ut=St[Ot],ee=_t[Ut.materialIndex];ee&&ee.visible&&m.push(R,vt,ee,K,dt.z,Ut)}}else _t.visible&&m.push(R,vt,_t,K,dt.z,null)}}const it=R.children;for(let vt=0,_t=it.length;vt<_t;vt++)hi(it[vt],q,K,Q)}function Pi(R,q,K,Q){const D=R.opaque,it=R.transmissive,vt=R.transparent;p.setupLightsView(K),U===!0&&mt.setGlobalState(x.clippingPlanes,K),Q&&tt.viewport(P.copy(Q)),D.length>0&&Ne(D,q,K),it.length>0&&Ne(it,q,K),vt.length>0&&Ne(vt,q,K),tt.buffers.depth.setTest(!0),tt.buffers.depth.setMask(!0),tt.buffers.color.setMask(!0),tt.setPolygonOffset(!1)}function Zs(R,q,K,Q){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Q.id]===void 0&&(p.state.transmissionRenderTarget[Q.id]=new ln(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")||$.has("EXT_color_buffer_float")?Wn:Zn,minFilter:ni,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ce.workingColorSpace}));const it=p.state.transmissionRenderTarget[Q.id],vt=Q.viewport||P;it.setSize(vt.z*x.transmissionResolutionScale,vt.w*x.transmissionResolutionScale);const _t=x.getRenderTarget();x.setRenderTarget(it),x.getClearColor(H),Z=x.getClearAlpha(),Z<1&&x.setClearColor(16777215,.5),x.clear(),Lt&&Bt.render(K);const St=x.toneMapping;x.toneMapping=ri;const Ot=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),p.setupLightsView(Q),U===!0&&mt.setGlobalState(x.clippingPlanes,Q),Ne(R,K,Q),I.updateMultisampleRenderTarget(it),I.updateRenderTargetMipmap(it),$.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let Ut=0,ee=q.length;Ut<ee;Ut++){const oe=q[Ut],Me=oe.object,Ee=oe.geometry,ae=oe.material,Wt=oe.group;if(ae.side===de&&Me.layers.test(Q.layers)){const Oe=ae.side;ae.side=Ve,ae.needsUpdate=!0,Ii(Me,K,Q,Ee,ae,Wt),ae.side=Oe,ae.needsUpdate=!0,Vt=!0}}Vt===!0&&(I.updateMultisampleRenderTarget(it),I.updateRenderTargetMipmap(it))}x.setRenderTarget(_t),x.setClearColor(H,Z),Ot!==void 0&&(Q.viewport=Ot),x.toneMapping=St}function Ne(R,q,K){const Q=q.isScene===!0?q.overrideMaterial:null;for(let D=0,it=R.length;D<it;D++){const vt=R[D],_t=vt.object,St=vt.geometry,Ot=vt.group;let Vt=vt.material;Vt.allowOverride===!0&&Q!==null&&(Vt=Q),_t.layers.test(K.layers)&&Ii(_t,q,K,St,Vt,Ot)}}function Ii(R,q,K,Q,D,it){R.onBeforeRender(x,q,K,Q,D,it),R.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),D.onBeforeRender(x,q,K,Q,R,it),D.transparent===!0&&D.side===de&&D.forceSinglePass===!1?(D.side=Ve,D.needsUpdate=!0,x.renderBufferDirect(K,q,Q,D,R,it),D.side=In,D.needsUpdate=!0,x.renderBufferDirect(K,q,Q,D,R,it),D.side=de):x.renderBufferDirect(K,q,Q,D,R,it),R.onAfterRender(x,q,K,Q,D,it)}function ui(R,q,K){q.isScene!==!0&&(q=wt);const Q=rt.get(R),D=p.state.lights,it=p.state.shadowsArray,vt=D.state.version,_t=gt.getParameters(R,D.state,it,q,K),St=gt.getProgramCacheKey(_t);let Ot=Q.programs;Q.environment=R.isMeshStandardMaterial?q.environment:null,Q.fog=q.fog,Q.envMap=(R.isMeshStandardMaterial?X:E).get(R.envMap||Q.environment),Q.envMapRotation=Q.environment!==null&&R.envMap===null?q.environmentRotation:R.envMapRotation,Ot===void 0&&(R.addEventListener("dispose",Yt),Ot=new Map,Q.programs=Ot);let Vt=Ot.get(St);if(Vt!==void 0){if(Q.currentProgram===Vt&&Q.lightsStateVersion===vt)return js(R,_t),Vt}else _t.uniforms=gt.getUniforms(R),R.onBeforeCompile(_t,x),Vt=gt.acquireProgram(_t,St),Ot.set(St,Vt),Q.uniforms=_t.uniforms;const Ut=Q.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Ut.clippingPlanes=mt.uniform),js(R,_t),Q.needsLights=Ks(R),Q.lightsStateVersion=vt,Q.needsLights&&(Ut.ambientLightColor.value=D.state.ambient,Ut.lightProbe.value=D.state.probe,Ut.directionalLights.value=D.state.directional,Ut.directionalLightShadows.value=D.state.directionalShadow,Ut.spotLights.value=D.state.spot,Ut.spotLightShadows.value=D.state.spotShadow,Ut.rectAreaLights.value=D.state.rectArea,Ut.ltc_1.value=D.state.rectAreaLTC1,Ut.ltc_2.value=D.state.rectAreaLTC2,Ut.pointLights.value=D.state.point,Ut.pointLightShadows.value=D.state.pointShadow,Ut.hemisphereLights.value=D.state.hemi,Ut.directionalShadowMap.value=D.state.directionalShadowMap,Ut.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Ut.spotShadowMap.value=D.state.spotShadowMap,Ut.spotLightMatrix.value=D.state.spotLightMatrix,Ut.spotLightMap.value=D.state.spotLightMap,Ut.pointShadowMap.value=D.state.pointShadowMap,Ut.pointShadowMatrix.value=D.state.pointShadowMatrix),Q.currentProgram=Vt,Q.uniformsList=null,Vt}function ms(R){if(R.uniformsList===null){const q=R.currentProgram.getUniforms();R.uniformsList=kr.seqWithValue(q.seq,R.uniforms)}return R.uniformsList}function js(R,q){const K=rt.get(R);K.outputColorSpace=q.outputColorSpace,K.batching=q.batching,K.batchingColor=q.batchingColor,K.instancing=q.instancing,K.instancingColor=q.instancingColor,K.instancingMorph=q.instancingMorph,K.skinning=q.skinning,K.morphTargets=q.morphTargets,K.morphNormals=q.morphNormals,K.morphColors=q.morphColors,K.morphTargetsCount=q.morphTargetsCount,K.numClippingPlanes=q.numClippingPlanes,K.numIntersection=q.numClipIntersection,K.vertexAlphas=q.vertexAlphas,K.vertexTangents=q.vertexTangents,K.toneMapping=q.toneMapping}function $s(R,q,K,Q,D){q.isScene!==!0&&(q=wt),I.resetTextureUnits();const it=q.fog,vt=Q.isMeshStandardMaterial?q.environment:null,_t=b===null?x.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:as,St=(Q.isMeshStandardMaterial?X:E).get(Q.envMap||vt),Ot=Q.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,Vt=!!K.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),Ut=!!K.morphAttributes.position,ee=!!K.morphAttributes.normal,oe=!!K.morphAttributes.color;let Me=ri;Q.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(Me=x.toneMapping);const Ee=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,ae=Ee!==void 0?Ee.length:0,Wt=rt.get(Q),Oe=p.state.lights;if(U===!0&&(z===!0||R!==M)){const Ye=R===M&&Q.id===w;mt.setState(Q,R,Ye)}let ue=!1;Q.version===Wt.__version?(Wt.needsLights&&Wt.lightsStateVersion!==Oe.state.version||Wt.outputColorSpace!==_t||D.isBatchedMesh&&Wt.batching===!1||!D.isBatchedMesh&&Wt.batching===!0||D.isBatchedMesh&&Wt.batchingColor===!0&&D.colorTexture===null||D.isBatchedMesh&&Wt.batchingColor===!1&&D.colorTexture!==null||D.isInstancedMesh&&Wt.instancing===!1||!D.isInstancedMesh&&Wt.instancing===!0||D.isSkinnedMesh&&Wt.skinning===!1||!D.isSkinnedMesh&&Wt.skinning===!0||D.isInstancedMesh&&Wt.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&Wt.instancingColor===!1&&D.instanceColor!==null||D.isInstancedMesh&&Wt.instancingMorph===!0&&D.morphTexture===null||D.isInstancedMesh&&Wt.instancingMorph===!1&&D.morphTexture!==null||Wt.envMap!==St||Q.fog===!0&&Wt.fog!==it||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==mt.numPlanes||Wt.numIntersection!==mt.numIntersection)||Wt.vertexAlphas!==Ot||Wt.vertexTangents!==Vt||Wt.morphTargets!==Ut||Wt.morphNormals!==ee||Wt.morphColors!==oe||Wt.toneMapping!==Me||Wt.morphTargetsCount!==ae)&&(ue=!0):(ue=!0,Wt.__version=Q.version);let _n=Wt.currentProgram;ue===!0&&(_n=ui(Q,q,D));let Di=!1,nn=!1,gs=!1;const we=_n.getUniforms(),fn=Wt.uniforms;if(tt.useProgram(_n.program)&&(Di=!0,nn=!0,gs=!0),Q.id!==w&&(w=Q.id,nn=!0),Di||M!==R){tt.buffers.depth.getReversed()?(V.copy(R.projectionMatrix),Nu(V),Fu(V),we.setValue(L,"projectionMatrix",V)):we.setValue(L,"projectionMatrix",R.projectionMatrix),we.setValue(L,"viewMatrix",R.matrixWorldInverse);const $e=we.map.cameraPosition;$e!==void 0&&$e.setValue(L,at.setFromMatrixPosition(R.matrixWorld)),ut.logarithmicDepthBuffer&&we.setValue(L,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&we.setValue(L,"isOrthographic",R.isOrthographicCamera===!0),M!==R&&(M=R,nn=!0,gs=!0)}if(D.isSkinnedMesh){we.setOptional(L,D,"bindMatrix"),we.setOptional(L,D,"bindMatrixInverse");const Ye=D.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),we.setValue(L,"boneTexture",Ye.boneTexture,I))}D.isBatchedMesh&&(we.setOptional(L,D,"batchingTexture"),we.setValue(L,"batchingTexture",D._matricesTexture,I),we.setOptional(L,D,"batchingIdTexture"),we.setValue(L,"batchingIdTexture",D._indirectTexture,I),we.setOptional(L,D,"batchingColorTexture"),D._colorsTexture!==null&&we.setValue(L,"batchingColorTexture",D._colorsTexture,I));const pn=K.morphAttributes;if((pn.position!==void 0||pn.normal!==void 0||pn.color!==void 0)&&zt.update(D,K,_n),(nn||Wt.receiveShadow!==D.receiveShadow)&&(Wt.receiveShadow=D.receiveShadow,we.setValue(L,"receiveShadow",D.receiveShadow)),Q.isMeshGouraudMaterial&&Q.envMap!==null&&(fn.envMap.value=St,fn.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),Q.isMeshStandardMaterial&&Q.envMap===null&&q.environment!==null&&(fn.envMapIntensity.value=q.environmentIntensity),nn&&(we.setValue(L,"toneMappingExposure",x.toneMappingExposure),Wt.needsLights&&Js(fn,gs),it&&Q.fog===!0&&pt.refreshFogUniforms(fn,it),pt.refreshMaterialUniforms(fn,Q,k,W,p.state.transmissionRenderTarget[R.id]),kr.upload(L,ms(Wt),fn,I)),Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(kr.upload(L,ms(Wt),fn,I),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&we.setValue(L,"center",D.center),we.setValue(L,"modelViewMatrix",D.modelViewMatrix),we.setValue(L,"normalMatrix",D.normalMatrix),we.setValue(L,"modelMatrix",D.matrixWorld),Q.isShaderMaterial||Q.isRawShaderMaterial){const Ye=Q.uniformsGroups;for(let $e=0,ro=Ye.length;$e<ro;$e++){const di=Ye[$e];G.update(di,_n),G.bind(di,_n)}}return _n}function Js(R,q){R.ambientLightColor.needsUpdate=q,R.lightProbe.needsUpdate=q,R.directionalLights.needsUpdate=q,R.directionalLightShadows.needsUpdate=q,R.pointLights.needsUpdate=q,R.pointLightShadows.needsUpdate=q,R.spotLights.needsUpdate=q,R.spotLightShadows.needsUpdate=q,R.rectAreaLights.needsUpdate=q,R.hemisphereLights.needsUpdate=q}function Ks(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(R,q,K){const Q=rt.get(R);Q.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Q.__autoAllocateDepthBuffer===!1&&(Q.__useRenderToTexture=!1),rt.get(R.texture).__webglTexture=q,rt.get(R.depthTexture).__webglTexture=Q.__autoAllocateDepthBuffer?void 0:K,Q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,q){const K=rt.get(R);K.__webglFramebuffer=q,K.__useDefaultFramebuffer=q===void 0};const Qs=L.createFramebuffer();this.setRenderTarget=function(R,q=0,K=0){b=R,A=q,T=K;let Q=!0,D=null,it=!1,vt=!1;if(R){const St=rt.get(R);if(St.__useDefaultFramebuffer!==void 0)tt.bindFramebuffer(L.FRAMEBUFFER,null),Q=!1;else if(St.__webglFramebuffer===void 0)I.setupRenderTarget(R);else if(St.__hasExternalTextures)I.rebindTextures(R,rt.get(R.texture).__webglTexture,rt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Ut=R.depthTexture;if(St.__boundDepthTexture!==Ut){if(Ut!==null&&rt.has(Ut)&&(R.width!==Ut.image.width||R.height!==Ut.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(R)}}const Ot=R.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(vt=!0);const Vt=rt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Vt[q])?D=Vt[q][K]:D=Vt[q],it=!0):R.samples>0&&I.useMultisampledRTT(R)===!1?D=rt.get(R).__webglMultisampledFramebuffer:Array.isArray(Vt)?D=Vt[K]:D=Vt,P.copy(R.viewport),N.copy(R.scissor),B=R.scissorTest}else P.copy(xt).multiplyScalar(k).floor(),N.copy(Rt).multiplyScalar(k).floor(),B=kt;if(K!==0&&(D=Qs),tt.bindFramebuffer(L.FRAMEBUFFER,D)&&Q&&tt.drawBuffers(R,D),tt.viewport(P),tt.scissor(N),tt.setScissorTest(B),it){const St=rt.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+q,St.__webglTexture,K)}else if(vt){const St=rt.get(R.texture),Ot=q;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,St.__webglTexture,K,Ot)}else if(R!==null&&K!==0){const St=rt.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,St.__webglTexture,K)}w=-1},this.readRenderTargetPixels=function(R,q,K,Q,D,it,vt){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=rt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&vt!==void 0&&(_t=_t[vt]),_t){tt.bindFramebuffer(L.FRAMEBUFFER,_t);try{const St=R.texture,Ot=St.format,Vt=St.type;if(!ut.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ut.textureTypeReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=R.width-Q&&K>=0&&K<=R.height-D&&L.readPixels(q,K,Q,D,Gt.convert(Ot),Gt.convert(Vt),it)}finally{const St=b!==null?rt.get(b).__webglFramebuffer:null;tt.bindFramebuffer(L.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(R,q,K,Q,D,it,vt){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=rt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&vt!==void 0&&(_t=_t[vt]),_t)if(q>=0&&q<=R.width-Q&&K>=0&&K<=R.height-D){tt.bindFramebuffer(L.FRAMEBUFFER,_t);const St=R.texture,Ot=St.format,Vt=St.type;if(!ut.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ut.textureTypeReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ut=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ut),L.bufferData(L.PIXEL_PACK_BUFFER,it.byteLength,L.STREAM_READ),L.readPixels(q,K,Q,D,Gt.convert(Ot),Gt.convert(Vt),0);const ee=b!==null?rt.get(b).__webglFramebuffer:null;tt.bindFramebuffer(L.FRAMEBUFFER,ee);const oe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Uu(L,oe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ut),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,it),L.deleteBuffer(Ut),L.deleteSync(oe),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,q=null,K=0){const Q=Math.pow(2,-K),D=Math.floor(R.image.width*Q),it=Math.floor(R.image.height*Q),vt=q!==null?q.x:0,_t=q!==null?q.y:0;I.setTexture2D(R,0),L.copyTexSubImage2D(L.TEXTURE_2D,K,0,0,vt,_t,D,it),tt.unbindTexture()};const tr=L.createFramebuffer(),er=L.createFramebuffer();this.copyTextureToTexture=function(R,q,K=null,Q=null,D=0,it=null){it===null&&(D!==0?(Vr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),it=D,D=0):it=0);let vt,_t,St,Ot,Vt,Ut,ee,oe,Me;const Ee=R.isCompressedTexture?R.mipmaps[it]:R.image;if(K!==null)vt=K.max.x-K.min.x,_t=K.max.y-K.min.y,St=K.isBox3?K.max.z-K.min.z:1,Ot=K.min.x,Vt=K.min.y,Ut=K.isBox3?K.min.z:0;else{const pn=Math.pow(2,-D);vt=Math.floor(Ee.width*pn),_t=Math.floor(Ee.height*pn),R.isDataArrayTexture?St=Ee.depth:R.isData3DTexture?St=Math.floor(Ee.depth*pn):St=1,Ot=0,Vt=0,Ut=0}Q!==null?(ee=Q.x,oe=Q.y,Me=Q.z):(ee=0,oe=0,Me=0);const ae=Gt.convert(q.format),Wt=Gt.convert(q.type);let Oe;q.isData3DTexture?(I.setTexture3D(q,0),Oe=L.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(I.setTexture2DArray(q,0),Oe=L.TEXTURE_2D_ARRAY):(I.setTexture2D(q,0),Oe=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,q.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,q.unpackAlignment);const ue=L.getParameter(L.UNPACK_ROW_LENGTH),_n=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Di=L.getParameter(L.UNPACK_SKIP_PIXELS),nn=L.getParameter(L.UNPACK_SKIP_ROWS),gs=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Ee.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Ee.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ot),L.pixelStorei(L.UNPACK_SKIP_ROWS,Vt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Ut);const we=R.isDataArrayTexture||R.isData3DTexture,fn=q.isDataArrayTexture||q.isData3DTexture;if(R.isDepthTexture){const pn=rt.get(R),Ye=rt.get(q),$e=rt.get(pn.__renderTarget),ro=rt.get(Ye.__renderTarget);tt.bindFramebuffer(L.READ_FRAMEBUFFER,$e.__webglFramebuffer),tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,ro.__webglFramebuffer);for(let di=0;di<St;di++)we&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,rt.get(R).__webglTexture,D,Ut+di),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,rt.get(q).__webglTexture,it,Me+di)),L.blitFramebuffer(Ot,Vt,vt,_t,ee,oe,vt,_t,L.DEPTH_BUFFER_BIT,L.NEAREST);tt.bindFramebuffer(L.READ_FRAMEBUFFER,null),tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(D!==0||R.isRenderTargetTexture||rt.has(R)){const pn=rt.get(R),Ye=rt.get(q);tt.bindFramebuffer(L.READ_FRAMEBUFFER,tr),tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,er);for(let $e=0;$e<St;$e++)we?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,pn.__webglTexture,D,Ut+$e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pn.__webglTexture,D),fn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ye.__webglTexture,it,Me+$e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ye.__webglTexture,it),D!==0?L.blitFramebuffer(Ot,Vt,vt,_t,ee,oe,vt,_t,L.COLOR_BUFFER_BIT,L.NEAREST):fn?L.copyTexSubImage3D(Oe,it,ee,oe,Me+$e,Ot,Vt,vt,_t):L.copyTexSubImage2D(Oe,it,ee,oe,Ot,Vt,vt,_t);tt.bindFramebuffer(L.READ_FRAMEBUFFER,null),tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else fn?R.isDataTexture||R.isData3DTexture?L.texSubImage3D(Oe,it,ee,oe,Me,vt,_t,St,ae,Wt,Ee.data):q.isCompressedArrayTexture?L.compressedTexSubImage3D(Oe,it,ee,oe,Me,vt,_t,St,ae,Ee.data):L.texSubImage3D(Oe,it,ee,oe,Me,vt,_t,St,ae,Wt,Ee):R.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,it,ee,oe,vt,_t,ae,Wt,Ee.data):R.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,it,ee,oe,Ee.width,Ee.height,ae,Ee.data):L.texSubImage2D(L.TEXTURE_2D,it,ee,oe,vt,_t,ae,Wt,Ee);L.pixelStorei(L.UNPACK_ROW_LENGTH,ue),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,_n),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Di),L.pixelStorei(L.UNPACK_SKIP_ROWS,nn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,gs),it===0&&q.generateMipmaps&&L.generateMipmap(Oe),tt.unbindTexture()},this.copyTextureToTexture3D=function(R,q,K=null,Q=null,D=0){return Vr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,q,K,Q,D)},this.initRenderTarget=function(R){rt.get(R).__webglFramebuffer===void 0&&I.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?I.setTextureCube(R,0):R.isData3DTexture?I.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?I.setTexture2DArray(R,0):I.setTexture2D(R,0),tt.unbindTexture()},this.resetState=function(){A=0,T=0,b=null,tt.reset(),te.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}}const Je=110,xe=[{id:"quark",time:0,exponent:-18,scaleLabel:"10⁻¹⁸ m",unitName:"attômetro",subject:"Quark Elementar",detail:"A menor partícula elementar já detectada vibra na espuma quântica do vácuo.",science:"Quarks são partículas fundamentais no Modelo Padrão, com limite superior de raio abaixo de 10⁻¹⁸ m medido em colisões de altíssima energia no LHC (CERN).",actions:["pulse"],camPos:[0,.35,7.2],camTarget:[0,0,0],fov:44,bloom:.76,starOpacity:.06,accentColor:"#ff9654"},{id:"proton",time:5,exponent:-15,scaleLabel:"10⁻¹⁵ m",unitName:"femtômetro",subject:"Interior de um Próton",detail:"Dois quarks up e um quark down confinados por filamentos pulsantes de glúons.",science:"Mais de 98% da massa de um próton vem da energia cinética dos quarks e da tensão dos campos de glúons da cromodinâmica quântica.",actions:["pulse"],camPos:[.3,.45,8.2],camTarget:[0,0,0],fov:44,bloom:.74,starOpacity:.08,accentColor:"#ff7b47"},{id:"nucleus",time:10,exponent:-14,scaleLabel:"10⁻¹⁴ m",unitName:"10 femtômetros",subject:"Núcleo de Carbono-12",detail:"Seis prótons e seis nêutrons unidos pela força nuclear forte. Clique em um núcleon para inspecionar.",science:"O núcleo de Carbono-12 concentra 99,97% da massa do átomo em um volume cem mil vezes menor em diâmetro que a nuvem eletrônica.",actions:["pulse"],inspectNucleons:!0,camPos:[.5,.65,8.8],camTarget:[0,0,0],fov:44,bloom:.66,starOpacity:.1,accentColor:"#7cb8ff"},{id:"atom",time:15,exponent:-10,scaleLabel:"10⁻¹⁰ m",unitName:"angstrom",subject:"Átomo de Carbono",detail:"Lobos quânticos traçam a probabilidade de encontrar os seis elétrons ao redor do núcleo.",science:"Os elétrons comportam-se como ondas estacionárias distribuídas em orbitais 1s e 2p, formando a espinha dorsal química das moléculas orgânicas.",actions:["pulse"],camPos:[1.1,1,10.2],camTarget:[0,0,0],fov:45,bloom:.7,starOpacity:.12,accentColor:"#66d9ff"},{id:"nucleotide",time:20,exponent:-9.3,scaleLabel:"5×10⁻¹⁰ m",unitName:"0,5 nanômetro",subject:"Par de Bases & Pontes de Hidrogênio",detail:"Átomos de carbono, nitrogênio e oxigênio formam anéis moleculares de Adenina e Timina unidos por pontes de hidrogênio.",science:"Cada degrau do DNA é um par complementar (Adenina–Timina ou Citosina–Guanina) mantido unido por pontes de hidrogênio eletrostáticas precisas.",actions:["pulse"],camPos:[.4,.8,9.6],camTarget:[0,0,0],fov:44,bloom:.62,starOpacity:.1,accentColor:"#58e8c8"},{id:"dna",time:25,exponent:-8.7,scaleLabel:"2×10⁻⁹ m",unitName:"2 nanômetros",subject:"Dupla Hélice de DNA",detail:"Milhões de pares de bases empilham-se em duas fitas helicoidais que codificam a arquitetura da vida.",science:"A dupla hélice tem ~2 nm de diâmetro com sulcos maior e menor assimétricos; todo o DNA de uma célula humana desenrolado mede cerca de 2 metros.",actions:["pulse"],camPos:[0,.5,10.8],camTarget:[0,0,0],fov:44,bloom:.6,starOpacity:.1,accentColor:"#58e8c8"},{id:"chromatin",time:30,exponent:-7.5,scaleLabel:"3×10⁻⁸ m",unitName:"30 nanômetros",subject:"Cromatina & Nucleossomos",detail:"A fita de DNA enrola-se em torno de núcleos proteicos de histonas para caber dentro do núcleo celular.",science:"Em cada nucleossomo, 147 pares de bases dão 1,65 volta em torno de um octâmero de proteínas histonas, compactando o genoma milhares de vezes.",actions:["pulse"],camPos:[.9,1.1,10.6],camTarget:[0,0,0],fov:44,bloom:.58,starOpacity:.08,accentColor:"#d9a4ff"},{id:"cell",time:35,exponent:-5,scaleLabel:"10⁻⁵ m",unitName:"10 micrômetros",subject:"Célula Humana",detail:"O núcleo guarda a cromatina, cercado por mitocôndrias, complexo de Golgi e fibras do citoesqueleto.",science:"O corpo humano contém cerca de 30 trilhões de células eucariontes, cada uma operando como uma usina bioquímica autônoma.",actions:[],camPos:[.9,1.1,11],camTarget:[0,0,0],fov:44,bloom:.54,starOpacity:.06,accentColor:"#67c8f7"},{id:"bloodstream",time:40,exponent:-4,scaleLabel:"10⁻⁴ m",unitName:"100 micrômetros",subject:"Capilar & Hemácias",detail:"Células de defesa e glóbulos vermelhos bicôncavos deslizam juntos pelo plasma dentro de um microcapilar.",science:"Cada hemácia (~7,5 µm) possui formato bicôncavo flexível para maximizar a troca de oxigênio ao atravessar capilares microscópicos.",actions:[],camPos:[.3,.3,10.2],camTarget:[0,0,0],fov:45,bloom:.48,starOpacity:.04,accentColor:"#ff6b6b"},{id:"vascular_hand",time:45,exponent:-1.3,scaleLabel:"5×10⁻² m",unitName:"centímetros",subject:"Rede Vascular & Mão Humana",detail:"Milhares de capilares ramificam-se em artérias e veias pulsantes irrigando cada dedo da mão humana.",science:"O sistema circulatório humano reúne quase 100.000 km de vasos sanguíneos — o suficiente para dar mais de duas voltas ao redor da Terra.",actions:["pulse"],camPos:[.6,.6,10.4],camTarget:[0,.2,0],fov:44,bloom:.56,starOpacity:.08,accentColor:"#ff7a70"},{id:"human",time:50,exponent:0,scaleLabel:"10⁰ m",unitName:"metro",subject:"Escala Humana",detail:"Um observador sobre um pico rochoso sob a Via Láctea — o ponto médio entre o quark e o cosmos.",science:"Em escala logarítmica, um ser humano (~1,7 m) situa-se quase exatamente no centro entre o diâmetro de um núcleo atômico e o diâmetro do Sistema Solar.",actions:[],camPos:[.65,1.52,4.95],camTarget:[-.08,1.08,.05],fov:43,bloom:.48,starOpacity:.65,accentColor:"#ffd29c"},{id:"mountain_valley",time:55,exponent:3,scaleLabel:"10³ m",unitName:"quilômetro",subject:"Vale & Cordilheira Alpina",detail:"O pico rochoso dá lugar a um anfiteatro de montanhas nevadas, florestas de coníferas e um lago espelhado.",science:"Forças tectônicas e erosão glacial esculpem cordilheiras de vários quilômetros de altura, visíveis diretamente da órbita terrestre.",actions:[],camPos:[1.4,7.8,13.8],camTarget:[0,-.45,-.6],fov:45,bloom:.34,starOpacity:.4,accentColor:"#a6d2ff"},{id:"low_orbit",time:60,exponent:5.6,scaleLabel:"4×10⁵ m",unitName:"400 km · órbita baixa",subject:"Órbita Baixa & Estação Espacial",detail:"A 400 km acima das cordilheiras, a Estação Espacial desliza sobre a curvatura da Terra e auroras boreais.",science:"Em órbita baixa terrestre, astronautas completam 16 voltas por dia a 27.600 km/h enquanto partículas solares criam cortinas de aurora na termosfera.",actions:[],camPos:[1.5,2.8,10.2],camTarget:[0,.55,.2],fov:44,bloom:.54,starOpacity:.82,accentColor:"#56f5b0"},{id:"earth",time:65,exponent:7.1,scaleLabel:"10⁷ m",unitName:"12.742 km",subject:"Planeta Terra",detail:"O horizonte curvo fecha-se no globo inteiro: oceanos, sombras de nuvens, relevo e cidades noturnas.",science:"A fina atmosfera que sustenta a vida até a Linha de Kármán (100 km) equivale a menos de 1% do diâmetro total do planeta.",actions:[],camPos:[1,1.1,9.4],camTarget:[0,0,0],fov:42,bloom:.48,starOpacity:.88,accentColor:"#69b8ff"},{id:"earth_moon",time:70,exponent:8.6,scaleLabel:"4×10⁸ m",unitName:"384.400 km",subject:"Sistema Terra-Lua",detail:"Um salto de 1,28 segundo-luz separa nosso planeta de seu satélite natural em órbita.",science:"A distância média Terra-Lua equivale a 30 diâmetros terrestres — espaço suficiente para alinhar todos os outros planetas do Sistema Solar entre eles.",actions:[],camPos:[.7,2.2,12.2],camTarget:[0,0,0],fov:44,bloom:.46,starOpacity:.92,accentColor:"#c9d7ef"},{id:"solar_system",time:75,exponent:12.5,scaleLabel:"10¹² m",unitName:"bilhões de km",subject:"Sistema Solar",detail:"Oito planetas, anéis de Saturno, cinturão de asteroides e cometas em órbita ao redor do Sol.",science:"A luz solar leva 8 minutos e 20 segundos para alcançar a Terra e mais de 4 horas para cruzar a órbita de Netuno.",actions:[],camPos:[2.2,5.2,14.5],camTarget:[0,-.3,0],fov:46,bloom:.65,starOpacity:.95,accentColor:"#ffbe6b"},{id:"interstellar",time:80,exponent:16.5,scaleLabel:"10¹⁶ m",unitName:"anos-luz",subject:"Vizinhança Interestelar",detail:"O Sol torna-se apenas uma estrela entre Alfa Centauri, Sírius e Vega em meio à nuvem interestelar local.",science:"Próxima Centauri fica a 4,24 anos-luz (~40 trilhões de km) — mais de 268 mil vezes a distância entre a Terra e o Sol.",actions:["pulse"],camPos:[1.3,1.8,12.4],camTarget:[0,0,0],fov:46,bloom:.66,starOpacity:.98,accentColor:"#c49eff"},{id:"nebula",time:85,exponent:17.8,scaleLabel:"10¹⁸ m",unitName:"dezenas de anos-luz",subject:"Nebulosa Estelar",detail:"As estrelas vizinhas revelam-se imersas em nuvens gigantes de gás ionizado e poeira onde nascem novos sóis.",science:"Berçários estelares como as Nebulosas de Órion e Carina estendem-se por dezenas de anos-luz, brilhando nas emissões de hidrogênio e oxigênio.",actions:["pulse"],camPos:[.5,.9,12],camTarget:[0,0,0],fov:46,bloom:.7,starOpacity:.94,accentColor:"#e879c5"},{id:"milky_way",time:90,exponent:21,scaleLabel:"10²¹ m",unitName:"100.000 anos-luz",subject:"Via Láctea",detail:"Mais de 100 bilhões de estrelas giram em braços espirais ao redor do núcleo galáctico.",science:"O Sistema Solar orbita no Braço de Órion a ~26.000 anos-luz de Sagitário A*, levando cerca de 230 milhões de anos para completar uma volta.",actions:["fly"],camPos:[.8,5.2,12.6],camTarget:[0,0,0],fov:46,bloom:.6,starOpacity:.82,accentColor:"#ffd9a8"},{id:"local_group",time:95,exponent:22.5,scaleLabel:"10²² m",unitName:"10 milhões de anos-luz",subject:"Grupo Local de Galáxias",detail:"Via Láctea, Andrômeda (M31), Triângulo (M33) e dezenas de galáxias satélites unidas pela gravidade.",science:"Andrômeda aproxima-se da Via Láctea a ~110 km/s; em cerca de 4,5 bilhões de anos as duas galáxias espirais irão se fundir.",actions:["fly"],camPos:[2,4.2,14.8],camTarget:[0,0,0],fov:47,bloom:.62,starOpacity:.68,accentColor:"#a6c8ff"},{id:"laniakea",time:100,exponent:23.7,scaleLabel:"5×10²³ m",unitName:"520 milhões de anos-luz",subject:"Superaglomerado Laniakea",detail:"Cem mil galáxias fluem em rios gravitacionais convergindo em direção ao Grande Atrator.",science:'Mapeado em 2014 por Tully e colaboradores, Laniakea ("céu incomensurável" em havaiano) reúne cerca de 100.000 galáxias em uma bacia gravitacional comum.',actions:["fly"],camPos:[.4,3.6,14.8],camTarget:[0,0,0],fov:47,bloom:.66,starOpacity:.56,accentColor:"#ffb580"},{id:"cosmic_web",time:105,exponent:26,scaleLabel:"10²⁶ m",unitName:"93 bilhões de anos-luz",subject:"Teia Cósmica & Universo Observável",detail:"Bilhões de galáxias entrelaçadas em filamentos luminosos dentro do horizonte do universo observável.",science:"Na maior escala conhecida, filamentos de matéria escura e galáxias cercam vastos vazios cósmicos, delimitados pelo horizonte da Radiação Cósmica de Fundo.",actions:["fly"],camPos:[0,2.2,15.8],camTarget:[0,0,0],fov:48,bloom:.68,starOpacity:.45,accentColor:"#c9a6ff"}],Oa={proton:{id:"legenda-proton",subject:"Próton",detail:"Dois quarks up e um quark down · Carga elétrica +1 · Parte do núcleo de Carbono-12"},neutron:{id:"legenda-neutron",subject:"Nêutron",detail:"Um quark up e dois quarks down · Carga elétrica 0 · Estabiliza a repulsão entre prótons"},flight:{id:"legenda-voo",subject:"Voo Livre pelo Cosmos",detail:"Arraste para olhar ao redor. Use WASD, setas ou o direcional para voar entre as galáxias."}};function gc(i){for(let t=xe.length-1;t>=0;t--)if(i>=xe[t].time)return t;return 0}function Ug(i){const t=Math.max(0,Math.min(Je,i)),e=gc(t);if(e>=xe.length-1)return xe[xe.length-1].exponent;const n=xe[e],s=xe[e+1],r=Math.max(.001,s.time-n.time),o=(t-n.time)/r,a=o*o*o*(o*(o*6-15)+10);return n.exponent+(s.exponent-n.exponent)*a}function Ng(i){const t=Math.round(i),e={"-":"⁻",0:"⁰",1:"¹",2:"²",3:"³",4:"⁴",5:"⁵",6:"⁶",7:"⁷",8:"⁸",9:"⁹"};return`10${String(t).split("").map(s=>e[s]||s).join("")} m`}function Ur(i){const t=Math.max(0,Math.floor(i)),e=Math.floor(t/60),n=t%60;return`${e}:${n<10?"0":""}${n}`}function Ie(i){let t=i>>>0;return function(){t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Fg(i,t,e){const n=Math.sin(i*127.1+t*311.7+e*74.7)*43758.5453123;return n-Math.floor(n)}const vc=8192,Ki=new Int32Array(vc*3).fill(2147483647),Nl=new Float64Array(vc*8);function Og(i,t,e){const n=Math.floor(i),s=Math.floor(t),r=Math.floor(e),o=i-n,a=t-s,c=e-r,l=o*o*(3-2*o),h=a*a*(3-2*a),u=c*c*(3-2*c),d=(Math.imul(n,73856093)^Math.imul(s,19349663)^Math.imul(r,83492791))&vc-1,f=d*3,g=d*8;if(Ki[f]!==n||Ki[f+1]!==s||Ki[f+2]!==r){Ki[f]=n,Ki[f+1]=s,Ki[f+2]=r;for(let A=0;A<8;A++)Nl[g+A]=Fg(n+(A&1),s+(A>>1&1),r+(A>>2))}const v=Nl,m=v[g]+(v[g+1]-v[g])*l,p=v[g+2]+(v[g+3]-v[g+2])*l,S=v[g+4]+(v[g+5]-v[g+4])*l,_=v[g+6]+(v[g+7]-v[g+6])*l,x=m+(p-m)*h,C=S+(_-S)*h;return x+(C-x)*u}function Ke(i,t,e,n=5){let s=0,r=.5,o=1;for(let a=0;a<n;a++)s+=r*Og(i*o,t*o,e*o),o*=2.04,r*=.5;return s}function Bg(i=128,t=2.6,e=1){const n=document.createElement("canvas");n.width=i,n.height=i;const s=n.getContext("2d"),r=s.createImageData(i,i),o=i/2;for(let c=0;c<i;c++)for(let l=0;l<i;l++){const h=(l-o+.5)/o,u=(c-o+.5)/o,d=Math.sqrt(h*h+u*u),f=Math.max(0,1-d),g=Math.pow(f,t),v=Math.pow(Math.max(0,1-d*2.4),3)*e,m=Math.min(1,g+v),p=(c*i+l)*4;r.data[p]=255,r.data[p+1]=255,r.data[p+2]=255,r.data[p+3]=Math.round(m*255)}s.putImageData(r,0,0);const a=new dn(n);return a.needsUpdate=!0,a}function zg(i=128){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createImageData(i,i),s=i/2;for(let o=0;o<i;o++)for(let a=0;a<i;a++){const c=(a-s+.5)/s,l=(o-s+.5)/s,h=Math.sqrt(c*c+l*l),u=Math.exp(-h*h*28),d=Math.exp(-h*4.5)*.45,f=Math.exp(-Math.abs(l)*28)*Math.exp(-Math.abs(c)*3)*.72,g=Math.exp(-Math.abs(c)*28)*Math.exp(-Math.abs(l)*3)*.72,v=Math.exp(-Math.abs(c-l)*26)*Math.exp(-h*4.2)*.25,m=Math.exp(-Math.abs(c+l)*26)*Math.exp(-h*4.2)*.25,p=Math.min(1,(u+d+f+g+v+m)*Math.max(0,1-h)),S=(o*i+a)*4;n.data[S]=255,n.data[S+1]=255,n.data[S+2]=255,n.data[S+3]=Math.round(p*255)}e.putImageData(n,0,0);const r=new dn(t);return r.needsUpdate=!0,r}function Vg(i=256){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d");e.fillStyle="#332212",e.fillRect(0,0,i,i);const n=8,s=16,r=i/n,o=i/s;for(let c=0;c<s;c++)for(let l=0;l<n;l++){const h=e.createLinearGradient(l*r,c*o,(l+1)*r,(c+1)*o);h.addColorStop(0,"#a66b2b"),h.addColorStop(.5,"#d99848"),h.addColorStop(1,"#7c4c1b"),e.fillStyle=h,e.fillRect(l*r+1.5,c*o+1.5,r-3,o-3)}e.strokeStyle="rgba(255, 226, 178, 0.35)",e.lineWidth=1;for(let c=0;c<=n;c++)e.beginPath(),e.moveTo(c*r,0),e.lineTo(c*r,i),e.stroke();const a=new dn(t);return a.colorSpace=Re,a.wrapS=un,a.wrapT=un,a}function kg(i=512){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createLinearGradient(0,0,i,0);n.addColorStop(0,"#cfd8e6"),n.addColorStop(.5,"#eef3fa"),n.addColorStop(1,"#c7d1e0"),e.fillStyle=n,e.fillRect(0,0,i,i);const s=8,r=8,o=i/s,a=i/r;for(let h=0;h<r;h++)for(let u=0;u<s;u++){const d=(h*7+u*13)%5*6;e.fillStyle=`rgb(${216+d}, ${224+d}, ${235+d})`,e.fillRect(u*o+2,h*a+2,o-4,a-4),e.strokeStyle="rgba(72, 86, 108, 0.42)",e.lineWidth=1.5,e.strokeRect(u*o+2,h*a+2,o-4,a-4),e.fillStyle="rgba(60, 72, 92, 0.55)",e.fillRect(u*o+5,h*a+5,2.5,2.5),e.fillRect((u+1)*o-7.5,h*a+5,2.5,2.5),e.fillRect(u*o+5,(h+1)*a-7.5,2.5,2.5),e.fillRect((u+1)*o-7.5,(h+1)*a-7.5,2.5,2.5)}e.fillStyle="rgba(54, 65, 84, 0.65)",e.fillRect(0,i*.24,i,8),e.fillRect(0,i*.74,i,8);const c=e.createLinearGradient(0,i*.46,0,i*.54);c.addColorStop(0,"#9c6b1c"),c.addColorStop(.5,"#e8b64c"),c.addColorStop(1,"#8c5d14"),e.fillStyle=c,e.fillRect(0,i*.47,i,i*.06);for(let h=0;h<4;h++){const u=(h+.5)*(i/4),d=i*.36;e.beginPath(),e.arc(u,d,9,0,Math.PI*2),e.fillStyle="#2d3748",e.fill(),e.beginPath(),e.arc(u,d,5.5,0,Math.PI*2),e.fillStyle="#ffe5a3",e.fill()}const l=new dn(t);return l.colorSpace=Re,l.wrapS=un,l.wrapT=un,l}function ii(i=42,t=256){const e=document.createElement("canvas");e.width=t,e.height=t;const n=e.getContext("2d"),s=n.createImageData(t,t),r=t/2,o=i*3.17,a=i*7.41;for(let l=0;l<t;l++)for(let h=0;h<t;h++){const u=(h-r)/r,d=(l-r)/r,f=Math.sqrt(u*u+d*d),g=Math.max(0,1-f),v=g*g*(3-2*g),m=Ke(u*2.5+o,d*2.5+a,i*.37,4),p=Math.max(0,(m-.22)*1.48),S=Math.min(1,v*p),_=(l*t+h)*4;s.data[_]=255,s.data[_+1]=255,s.data[_+2]=255,s.data[_+3]=Math.round(S*255)}n.putImageData(s,0,0);const c=new dn(e);return c.needsUpdate=!0,c}function Gg(i=256){const t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createImageData(i,i);for(let r=0;r<i;r++){const o=r/i*Math.PI*2;for(let a=0;a<i;a++){const c=a/i*Math.PI*2,l=Math.cos(c)*2.2,h=Math.sin(c)*2.2,u=Math.cos(o)*2.2+Math.sin(o)*1.4,d=Ke(l*1.8,h*1.8,u*1.8,4),f=Math.abs(Ke(l*4.2+3.1,h*4.2,u*4.2-1.7,3)-.5)*2,g=Math.max(0,Math.min(255,Math.round((d*.65+(1-f)*.35)*255))),v=(r*i+a)*4;n.data[v]=g,n.data[v+1]=g,n.data[v+2]=g,n.data[v+3]=255}}e.putImageData(n,0,0);const s=new dn(t);return s.wrapS=un,s.wrapT=un,s}function Hg(i=384,t=192){const e=document.createElement("canvas");e.width=i,e.height=t;const n=e.getContext("2d"),s=n.createImageData(i,t),r=Ie(9001),o=[];for(let c=0;c<64;c++){const l=r()*Math.PI*2,h=Math.acos(2*r()-1);o.push({x:Math.sin(h)*Math.cos(l),y:Math.cos(h),z:Math.sin(h)*Math.sin(l),r:.06+r()*.22})}for(let c=0;c<t;c++){const l=(c/(t-1)-.5)*Math.PI,h=Math.cos(l),u=Math.sin(l);for(let d=0;d<i;d++){const f=d/i*Math.PI*2,g=h*Math.cos(f),v=u,m=h*Math.sin(f),p=Ke(g*2.2+1.5,v*2.2,m*2.2-3.1,4),S=Ke(g*12,v*12,m*12,3);let _=.52+(p-.45)*.44+(S-.5)*.16;for(let A=0;A<o.length;A++){const T=o[A],b=g-T.x,w=v-T.y,M=m-T.z,P=Math.sqrt(b*b+w*w+M*M);if(P<T.r){const N=P/T.r;N>.78?_+=(1-Math.abs(N-.89)/.11)*.14:_-=(1-N/.78)*.2}}const x=Math.max(32,Math.min(225,Math.round(_*255))),C=(c*i+d)*4;s.data[C]=x,s.data[C+1]=Math.round(x*.99),s.data[C+2]=Math.round(x*.96),s.data[C+3]=255}}n.putImageData(s,0,0);const a=new dn(e);return a.colorSpace=Re,a.wrapS=un,a}function _i(i,t=!0,e=1,n=256,s=128,r=!1){const o=document.createElement("canvas");o.width=n,o.height=s;const a=o.getContext("2d"),c=a.createImageData(n,s),l=i.map(u=>new ht(u));for(let u=0;u<s;u++){const d=u/(s-1),f=(d-.5)*Math.PI,g=Math.cos(f),v=Math.sin(f);for(let m=0;m<n;m++){const p=m/n,S=p*Math.PI*2,_=g*Math.cos(S),x=v,C=g*Math.sin(S);let A=0;if(t){const Z=Ke(_*3+e,x*6,C*3-e,4)*.18,Y=Math.sin((d+Z)*Math.PI*7.5+e)*.5+.5;A=Math.max(0,Math.min(.999,Y*.72+Ke(_*4.5,x*9,C*4.5,3)*.28))}else A=Math.max(0,Math.min(.999,Ke(_*3.5+e*2,x*3.5,C*3.5-e,4)));const T=A*(l.length-1),b=Math.floor(T),w=Math.min(l.length-1,b+1),M=T-b;let P=l[b].r+(l[w].r-l[b].r)*M,N=l[b].g+(l[w].g-l[b].g)*M,B=l[b].b+(l[w].b-l[b].b)*M;if(r){const Z=(p-.36)/.085,Y=(d-.62)/.055,W=Z*Z+Y*Y;if(W<1){const k=Math.pow(1-W,1.4);P=P*(1-k)+.84*k,N=N*(1-k)+.32*k,B=B*(1-k)+.18*k}}const H=(u*n+m)*4;c.data[H]=Math.round(P*255),c.data[H+1]=Math.round(N*255),c.data[H+2]=Math.round(B*255),c.data[H+3]=255}}a.putImageData(c,0,0);const h=new dn(o);return h.colorSpace=Re,h.wrapS=un,h}function Wg(i=256){const t=document.createElement("canvas");t.width=i,t.height=8;const e=t.getContext("2d"),n=e.createImageData(i,8);for(let r=0;r<i;r++){const o=r/(i-1);let a=0;if(o>.06&&o<.96)if(o>.61&&o<.68)a=.05;else{const d=Math.sin(o*95)*.16+Math.sin(o*210)*.08,f=Math.sin(o*Math.PI)*.85;a=Math.max(.08,Math.min(.92,f+d))}const c=Math.round(218-o*28),l=Math.round(196-o*32),h=Math.round(156-o*26),u=Math.round(a*235);for(let d=0;d<8;d++){const f=(d*i+r)*4;n.data[f]=c,n.data[f+1]=l,n.data[f+2]=h,n.data[f+3]=u}}e.putImageData(n,0,0);const s=new dn(t);return s.colorSpace=Re,s}function Ba({size:i=256,arms:t=4,spin:e=2.9,core:n="#ffe9c4",arm:s="#7fb4ff",hii:r="#ff7eb6",seed:o=1}){const a=document.createElement("canvas");a.width=a.height=i;const c=a.getContext("2d"),l=c.createImageData(i,i),h=v=>{const m=parseInt(v.slice(1),16);return[m>>16,m>>8&255,m&255]},[u,d,f]=[n,s,r].map(h);for(let v=0;v<i;v++)for(let m=0;m<i;m++){const p=(m+.5)/i*2-1,S=(v+.5)/i*2-1,_=Math.hypot(p,S);if(_>=1)continue;const x=(Math.atan2(S,p)-Math.pow(_,.76)*e*Math.PI)*t,C=Ke(p*7+o,S*7-o,o*.7,4)-.47,A=Math.pow(.5+.5*Math.cos(x+C*3.2),2.2),T=Math.pow(.5+.5*Math.cos(x+1.15+C*4.5),7)*Math.min(1,_*4),b=Math.exp(-_*_*55)+Math.exp(-_*9)*.5,w=Math.exp(-_*2.5)*(.16+.95*A)*(1+C*1.8),M=Math.max(0,b+w*.8)*(1-T*.8)*Math.pow(1-_,.55),P=Math.min(1,Math.exp(-_*5.5)*1.5),N=A>.72&&C>.1&&_>.18?Math.min(1,(C-.1)*6):0,B=(v*i+m)*4;for(let H=0;H<3;H++){const Z=d[H]+(u[H]-d[H])*P;l.data[B+H]=Z+(f[H]-Z)*N}l.data[B+3]=Math.min(255,M*235)}c.putImageData(l,0,0);const g=new dn(a);return g.colorSpace=Re,g.anisotropy=4,g}const ai=`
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
`;function us(i,t,e,n=0){const s=new pe({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uSeed:{value:n},uCore:{value:new ht(i)},uRim:{value:new ht(t)},uVein:{value:new ht(e)}},vertexShader:`
      uniform float uTime;
      uniform float uSeed;
      uniform float uPulse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${ai}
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
      ${ai}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.3);

        vec3 p = vPos * 2.6 + vec3(uTime * 0.45 + uSeed, uTime * 0.25, -uTime * 0.35);
        float n1 = fbm(p);
        float n2 = fbm(p * 1.9 + vec3(n1 * 2.1));
        float crista = 1.0 - clamp(abs(n2 - 0.47) * 7.5, 0.0, 1.0);
        float veins = crista * crista * (0.55 + n1);
        float relevo = 0.45 + 0.75 * clamp(dot(N, normalize(vec3(0.45, 0.6, 0.65))), 0.0, 1.0);

        vec3 col = uCore * (0.35 + n1 * 0.9) * relevo + uVein * veins * 0.4;
        col += uRim * fresnel * 0.85;
        col += vec3(1.0, 0.92, 0.82) * uPulse * (0.45 + fresnel * 0.85);
        gl_FragColor = vec4(col, uOpacity);
      }
    `,transparent:!1,depthWrite:!0});return s.userData.solidShader=!0,s}function Xg(i="#ff8c42",t=3.2,e=.9){return new pe({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColor:{value:new ht(i)},uPower:{value:t},uIntensity:{value:e}},vertexShader:`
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
        float glow = pow(centerFactor, uPower * 1.9) * (uIntensity + uPulse * 0.6) * 0.8;
        gl_FragColor = vec4(uColor * (1.2 + uPulse * 0.5), glow * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Nt,side:Ve})}function jn(i,t){return new pe({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColorA:{value:new ht(i)},uColorB:{value:new ht(t)}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:Nt})}function hn(i,t,e=2.6,n=.14){return new pe({uniforms:{uTime:{value:0},uPulse:{value:0},uOpacity:{value:1},uColor:{value:new ht(i)},uRim:{value:new ht(t)},uPower:{value:e},uBaseAlpha:{value:n}},vertexShader:`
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
        float fresnel = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), uPower);
        vec3 col = mix(uColor, uRim, fresnel) + vec3(0.4, 0.85, 1.0) * uPulse * 0.55;
        float alpha = clamp(uBaseAlpha + fresnel * 0.72, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,side:de})}function xc(i,t,e=0){return new pe({uniforms:{uDia:{value:i.dia},uAux:{value:i.aux},uNuvens:{value:0},uDetalhe:{value:e},uLightDir:{value:t.clone().normalize()}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vLeste;
      varying vec3 vV;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = normalize(position);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vLeste = mat3(modelMatrix) * vec3(position.z, 0.0, -position.x);
        vV = cameraPosition - w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      uniform sampler2D uDia, uAux;
      uniform float uNuvens, uDetalhe;
      uniform vec3 uLightDir;
      varying vec2 vUv;
      varying vec3 vN, vLeste, vV, vPos;
      ${ai}
      void main() {
        vec3 N = normalize(vN);
        vec3 E = normalize(vLeste + vec3(1e-5, 0.0, 0.0));
        vec3 P = cross(N, E);
        vec3 V = normalize(vV);
        vec3 L = uLightDir;
        vec4 dia = texture2D(uDia, vUv);
        vec4 aux = texture2D(uAux, vUv);
        float hx = texture2D(uAux, vUv + vec2(0.0007, 0.0)).r - aux.r;
        float hy = texture2D(uAux, vUv + vec2(0.0, 0.0014)).r - aux.r;
        vec3 R = normalize(N - (E * hx + P * hy) * 1.7);

        float sol = dot(N, L);
        float claro = smoothstep(-0.12, 0.22, sol);
        vec2 uvN = vec2(vUv.x + uNuvens, vUv.y);
        float nuvem = texture2D(uAux, uvN).b;
        float sombra = texture2D(uAux, uvN + vec2(0.0028, 0.0016)).b;
        if (uDetalhe > 0.0) {
          float fino = vnoise(vPos * 130.0) * 0.6 + vnoise(vPos * 310.0) * 0.4;
          nuvem = clamp(nuvem + (fino - 0.5) * uDetalhe * smoothstep(0.02, 0.5, nuvem), 0.0, 1.0);
          dia.rgb *= 0.8 + fino * 0.4;
        }

        vec3 cor = dia.rgb * (0.03 + max(dot(R, L), 0.0) * 1.75 * claro) * (1.0 - sombra * 0.5);
        vec3 H = normalize(L + V);
        float nh = max(dot(N, H), 0.0);
        float espelho = (pow(nh, 160.0) * 1.1 + pow(nh, 22.0) * 0.12) * dia.a * claro * (1.0 - nuvem);
        cor += vec3(1.0, 0.86, 0.66) * espelho;
        cor = mix(cor, vec3(0.92, 0.95, 1.0) * (0.02 + max(sol + 0.08, 0.0) * 1.05), nuvem * 0.9);

        // Luz rasante: laranja só na faixa do crepúsculo
        float faixa = exp(-(sol - 0.03) * (sol - 0.03) * 90.0);
        cor *= mix(vec3(1.0), vec3(1.5, 0.72, 0.42), faixa * 0.75);
        cor += vec3(1.0, 0.62, 0.26) * aux.g * (1.0 - claro) * (1.0 - nuvem * 0.75) * 1.7;

        float borda = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
        cor += mix(vec3(0.02, 0.05, 0.12), vec3(0.16, 0.42, 0.95), claro) * borda * 0.85;
        gl_FragColor = vec4(cor, 1.0);
      }
    `})}function qg(){return new pe({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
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
      ${ai}
      void main() {
        vec2 p = vWorldPos.xz * 0.85;
        float w1 = vnoise(vec3(p * 2.2, uTime * 0.45));
        float w2 = vnoise(vec3(p * 4.5 + vec2(3.1, -1.7), -uTime * 0.62));
        vec3 N = normalize(vec3((w1 - 0.5) * 0.22 + (w2 - 0.5) * 0.14, 1.0, (w2 - 0.5) * 0.22));
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(0.6, 0.45, -0.65));

        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
        float distCenter = length(vUv - 0.5) * 2.0;

        vec3 deepCol = vec3(0.008, 0.04, 0.085);
        vec3 shallowCol = vec3(0.02, 0.12, 0.16);
        vec3 skyRefl = vec3(0.16, 0.27, 0.45);
        vec3 base = mix(deepCol, shallowCol, smoothstep(0.45, 0.96, distCenter));
        vec3 col = mix(base, skyRefl, fresnel * 0.78);

        vec3 H = normalize(L + V);
        float glint = pow(max(dot(N, H), 0.0), 90.0);
        col += vec3(1.0, 0.88, 0.68) * glint * 1.15;

        gl_FragColor = vec4(col, 0.92 * uOpacity);
      }
    `,transparent:!0})}function _c(i,t,e="#5aa8ff"){return new pe({uniforms:{uColor:{value:new ht(e)},uCorte:{value:Math.sqrt(1-i*i)},uLightDir:{value:t.clone().normalize()}},vertexShader:`
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = mat3(modelMatrix) * normal;
        vV = cameraPosition - w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      uniform vec3 uColor, uLightDir;
      uniform float uCorte;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec3 N = normalize(vN);
        float altura = clamp(-dot(N, normalize(vV)) / uCorte, 0.0, 1.0);
        float sol = dot(N, uLightDir);
        float claro = smoothstep(-0.35, 0.45, sol);
        vec3 cor = mix(vec3(1.0, 0.42, 0.16), uColor, smoothstep(-0.12, 0.3, sol));
        gl_FragColor = vec4(cor * 1.25, altura * altura * altura * claro * 0.9);
      }
    `,transparent:!0,depthWrite:!1,blending:Nt,side:Ve})}function Yg(i=0){return new pe({uniforms:{uTime:{value:0},uOpacity:{value:1},uPhase:{value:i}},vertexShader:`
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
      ${ai}
      float raios(vec3 p) { return vnoise(p) * 0.6 + vnoise(p * 2.05 + 3.1) * 0.34; }
      void main() {
        // High-frequency vertical magnetic-field rays shimmering laterally along the curtain!
        float xCoord = vUv.x * 26.0 + uPhase * 3.1;
        float fineRays = raios(vec3(xCoord + uTime * 0.18, vUv.y * 0.8, uTime * 0.24));
        float sharpStreaks = pow(smoothstep(0.28, 0.86, raios(vec3(xCoord * 2.4 - uTime * 0.32, vUv.y * 0.45, uTime * 0.18))), 1.75);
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
        float lowerLip = exp(-(vUv.y - 0.15) * (vUv.y - 0.15) * 121.0) * 0.85;
        float intensity = (0.35 * fineRays + 0.85 * sharpStreaks) * driftWaves + lowerLip;

        float alpha = clamp(intensity * bottomEdge * topFade * rayReach * hMask * 0.88, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col * (1.25 + lowerLip * 0.7), alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Nt,side:de})}function Zg(){const i=new pe({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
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
      ${ai}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.0);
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
    `,transparent:!1,depthWrite:!0});return i.userData.solidShader=!0,i}const Sh={value:1};function so(i,t=1,e=0){return new pe({uniforms:{uTime:{value:0},uOpacity:{value:1},uPixelRatio:Sh,uGiro:{value:e},uSizeScale:{value:t},uSprite:{value:i}},vertexShader:`
      attribute float aSize;
      attribute float aSpeed;
      attribute float aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uGiro;
      uniform float uPixelRatio;
      uniform float uSizeScale;
      void main() {
        vColor = color;
        // Os braços giram inteiros; o cisalhamento vai e volta, senão se enrolariam com o tempo
        float angle = uTime * uGiro + aSpeed * 1.5 * sin(uTime * 0.06);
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
    `,transparent:!0,depthWrite:!1,blending:Nt,vertexColors:!0})}function jg(){return new pe({uniforms:{uTime:{value:0},uOpacity:{value:1}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vRuido;
      uniform float uTime;
      ${ai}
      void main() {
        vRuido = fbm(normalize(position) * 6.5 + vec3(uTime * 0.02));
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
      varying float vRuido;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.5);
        float n = vRuido;
        vec3 cold = vec3(0.18, 0.36, 0.85);
        vec3 warm = vec3(0.95, 0.56, 0.28);
        vec3 col = mix(cold, warm, smoothstep(0.32, 0.68, n));
        float alpha = (0.012 + rim * (0.25 + n * 0.55)) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:Nt,side:de})}function $g(){return new pe({uniforms:{uColor:{value:new ht("#ffd29c")},uOpacity:{value:0}},vertexShader:`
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
        float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.4);
        gl_FragColor = vec4(uColor * 1.5, rim * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Nt,side:de})}const Go={uniforms:{tDiffuse:{value:null},uTexel:{value:new st(1,1)},uTime:{value:0},uTransition:{value:0},uExposicao:{value:1},uVignette:{value:.34},uGrain:{value:.02}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 uTexel;
    uniform float uTime;
    uniform float uTransition;
    uniform float uExposicao;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453); }
    float brilho(vec3 c) { float l = dot(c, vec3(0.299, 0.587, 0.114)); return sqrt(l / (1.0 + l)); }
    vec3 filme(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    // Suaviza só onde há borda (FXAA enxuto)
    vec3 suave(vec2 uv) {
      vec3 cM = texture2D(tDiffuse, uv).rgb;
      float m = brilho(cM);
      float nw = brilho(texture2D(tDiffuse, uv + vec2(-1.0, 1.0) * uTexel).rgb);
      float ne = brilho(texture2D(tDiffuse, uv + vec2(1.0, 1.0) * uTexel).rgb);
      float sw = brilho(texture2D(tDiffuse, uv + vec2(-1.0, -1.0) * uTexel).rgb);
      float se = brilho(texture2D(tDiffuse, uv + vec2(1.0, -1.0) * uTexel).rgb);
      float lo = min(m, min(min(nw, ne), min(sw, se)));
      float hi = max(m, max(max(nw, ne), max(sw, se)));
      if (hi - lo < max(0.03, hi * 0.11)) return cM;
      // Ponto isolado (estrela) não é serrilhado: fica como está
      if (max(max(nw, ne), max(sw, se)) - min(min(nw, ne), min(sw, se)) < (hi - lo) * 0.3) return cM;
      vec2 dir = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
      float corte = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((nw + ne + sw + se) * 0.03, 0.0078));
      dir = clamp(dir * corte, -6.0, 6.0) * uTexel;
      vec3 a = 0.5 * (texture2D(tDiffuse, uv - dir * 0.1667).rgb + texture2D(tDiffuse, uv + dir * 0.1667).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tDiffuse, uv - dir * 0.5).rgb + texture2D(tDiffuse, uv + dir * 0.5).rgb);
      float lb = brilho(b);
      return (lb < lo || lb > hi) ? a : b;
    }

    void main() {
      vec2 c = vUv - 0.5;
      float dist = length(c);
      vec3 col;
      float borrao = uTransition * smoothstep(0.1, 0.75, dist);
      if (borrao > 0.02) {
        // Rastro da viagem: cresce para as bordas e varia por pixel para não formar degraus
        float passo = borrao * 0.05;
        float ruido = rand(vUv + fract(uTime)) / 6.0;
        col = vec3(0.0);
        float peso = 0.0;
        for (int i = 0; i < 6; i++) {
          float k = float(i) / 6.0 + ruido;
          float p = 1.0 - k * 0.55;
          vec2 q = vUv - c * passo * k;
          vec3 s = texture2D(tDiffuse, q).rgb;
          s.r = mix(s.r, texture2D(tDiffuse, q + c * passo * 0.22).r, step(float(i), 1.0));
          col += s * p;
          peso += p;
        }
        col /= peso;
      } else {
        col = suave(vUv);
      }

      col *= mix(1.0 - uVignette, 1.0, smoothstep(1.0, 0.25, dist * (1.0 + uVignette)));
      col = filme(max(col, 0.0) * uExposicao);
      // Sombras levemente frias, luzes levemente quentes
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col *= mix(vec3(0.95, 0.99, 1.07), vec3(1.03, 1.0, 0.96), smoothstep(0.0, 0.6, l));
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
      col += (rand(vUv + fract(uTime * 0.17)) - 0.5) * uGrain;
      gl_FragColor = vec4(col, 1.0);
    }
  `};class Jg{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Kg=new pc(-1,1,1,-1,0,1);class Qg extends $t{constructor(){super(),this.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new jt([0,2,0,0,2,0],2))}}const tv=new Qg;class za{constructor(t){this._mesh=new O(tv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Kg)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}const Ho={uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},ev={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ht(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class ds extends Jg{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new st(t.x,t.y):new st(256,256),this.clearColor=new ht(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new ln(r,o,{type:Wn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const u=new ln(r,o,{type:Wn});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const d=new ln(r,o,{type:Wn});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}const a=ev;this.highPassUniforms=Yr.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new pe({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];const c=[3,5,7,9,11];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new st(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Yr.clone(Ho.uniforms),this.blendMaterial=new pe({uniforms:this.copyUniforms,vertexShader:Ho.vertexShader,fragmentShader:Ho.fragmentShader,blending:Nt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ht,this._oldClearAlpha=1,this._basic=new re,this._fsQuad=new za(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new st(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();const o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[c].uniforms.direction.value=ds.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[c]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=ds.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[c]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new pe({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new st(.5,.5)},direction:{value:new st(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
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
				}`})}_getCompositeMaterial(t){return new pe({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}ds.BlurDirectionX=new st(1,0);ds.BlurDirectionY=new st(0,1);class nv{constructor(t,e,n){this.renderer=t,this.scene=e,this.camera=n,this.profundidade=new ac(4,4,oi);const s={type:Wn,depthTexture:this.profundidade};this.base=new ln(4,4,s),this.camada=new ln(4,4,s),this.bloom=new ds(new st(4,4),.6,.5,.62),this.fusao=new pe({uniforms:{tCamada:{value:this.camada.texture},uQuanto:{value:0},uFoco:{value:new st(.5,.5)},uAspecto:{value:1}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`
        uniform sampler2D tCamada;
        uniform float uQuanto;
        uniform vec2 uFoco;
        uniform float uAspecto;
        varying vec2 vUv;
        void main() {
          // A luz se espalha a partir do objeto de onde a câmera se afasta.
          vec2 d = (vUv - uFoco) * vec2(uAspecto, 1.0);
          float atraso = clamp(length(d) / 1.15, 0.0, 1.0) * 0.55;
          float m = clamp((uQuanto * 1.55 - atraso), 0.0, 1.0);
          m = m * m * (3.0 - 2.0 * m);
          gl_FragColor = texture2D(tCamada, vUv) * m;
        }
      `,transparent:!0,depthTest:!1,depthWrite:!1,blending:Xa,blendSrc:zs,blendDst:Hr,blendSrcAlpha:qa,blendDstAlpha:zs}),this.quadFusao=new za(this.fusao),this.final=new pe({uniforms:Yr.clone(Go.uniforms),vertexShader:Go.vertexShader,fragmentShader:Go.fragmentShader,depthTest:!1,depthWrite:!1}),this.final.uniforms.tDiffuse.value=this.base.texture,this.quadFinal=new za(this.final),t.autoClear=!1,t.setClearColor(0,0)}setSize(t,e){this.base.setSize(t,e),this.camada.setSize(t,e),this.bloom.setSize(Math.round(t/2),Math.round(e/2)),this.final.uniforms.uTexel.value.set(1/t,1/e),this.fusao.uniforms.uAspecto.value=t/e}render(t,e,n,s){const r=this.renderer,o=s.map(a=>a.visible);t.visible=!0,e&&(e.visible=!1),r.setRenderTarget(this.base),r.clear(!0,!0,!1),r.render(this.scene,this.camera),e&&n>.002&&(t.visible=!1,e.visible=!0,s.forEach(a=>{a.visible=!1}),r.setRenderTarget(this.camada),r.clear(!0,!1,!1),r.render(this.scene,this.camera),s.forEach((a,c)=>{a.visible=o[c]}),this.fusao.uniforms.uQuanto.value=n,r.setRenderTarget(this.base),this.quadFusao.render(r),e.visible=!1),t.visible=!1,this.bloom.render(r,null,this.base,0,!1),r.setRenderTarget(null),this.quadFinal.render(r)}}const iv={quark:["#0b0410","#1f0b0c","#0a0409","#5a2212",.55,0,0],proton:["#0a0712","#1b0f16","#070610","#4a2418",.5,0,0],nucleus:["#070a18","#101a30","#06060f","#2b3f78",.45,0,0],atom:["#050b18","#0a1c30","#050813","#1d5676",.45,0,0],nucleotide:["#04101a","#08222b","#040a12","#176060",.45,0,0],dna:["#04111a","#082428","#030a10","#1c6a5c",.45,0,0],chromatin:["#0b0918","#1b1530","#080612","#5a3a86",.5,0,0],cell:["#06121f","#0c2436","#050c16","#1d587c",.55,0,0],bloodstream:["#1c060a","#34090f","#150407","#7a1c22",.6,0,0],vascular_hand:["#100812","#241019","#0b060c","#5c2230",.5,0,0],human:["#03060f","#2a2f4c","#141829","#3a4878",.2,.28,1],mountain_valley:["#0a1a38","#5c7da6","#142036","#9db4d6",.25,.35,1],low_orbit:["#02040b","#050c18","#02040a","#123a3c",.25,.15,0],earth:["#010208","#030816","#010208","#10254a",.25,.14,0],earth_moon:["#010208","#040814","#010208","#1a2748",.25,.16,0],solar_system:["#020208","#0a0710","#020208","#3a2014",.3,.16,0],interstellar:["#04030e","#0b0a20","#04030c","#382a66",.5,.2,0],nebula:["#0a0416","#1c0a28","#07030f","#6a2a62",.7,0,0],milky_way:["#020208","#070816","#020208","#1d2148",.35,0,0],local_group:["#010207","#050713","#010207","#191f42",.35,0,0],laniakea:["#020208","#090714","#020207","#33204a",.35,0,0],cosmic_web:["#020209","#090718","#020208","#2f2358",.45,0,0]},sv=["uAlto","uHorizonte","uBaixo","uVeu"];class rv{constructor(t){this.ar=t.map(e=>{const n=iv[e];return{cores:n.slice(0,4).map(s=>new ht(s)),num:n.slice(4)}}),this.mat=new pe({uniforms:{uTime:{value:0},uAlto:{value:new ht},uHorizonte:{value:new ht},uBaixo:{value:new ht},uVeu:{value:new ht},uNum:{value:new y}},vertexShader:`
        uniform float uTime;
        uniform vec3 uAlto, uHorizonte, uBaixo, uVeu, uNum;
        varying vec3 vCor;
        float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n(vec3 x) {
          vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        float fbm(vec3 p) { return n(p) * 0.5 + n(p * 2.1 + 3.7) * 0.27 + n(p * 4.3 - 1.9) * 0.15 + n(p * 8.9 + 5.1) * 0.08; }
        void main() {
          vec3 d = normalize(position);
          float y = d.y;
          // Céu aberto tem horizonte marcado; dentro da matéria o tom só respira.
          float largura = mix(1.1, 0.34, uNum.z);
          float alto = smoothstep(0.0, largura, y);
          float baixo = smoothstep(0.0, mix(1.1, 0.2, uNum.z), -y);
          vec3 cor = mix(uHorizonte, uAlto, alto);
          cor = mix(cor, uBaixo, baixo);
          float v = fbm(d * 2.3 + vec3(uTime * 0.012, 0.0, -uTime * 0.009));
          float v2 = fbm(d * 3.1 + v * 1.4 + 7.0);
          cor += uVeu * uNum.x * 0.5 * smoothstep(0.42, 0.86, v * 0.55 + v2 * 0.55);
          float eixo = dot(d, normalize(vec3(0.27, -0.92, -0.27)));
          float nuvem = fbm(d * 7.0 + 11.0);
          float faixa = exp(-eixo * eixo * 34.0) * (0.2 + 2.2 * nuvem * nuvem);
          float fenda = exp(-pow(abs(eixo + (nuvem - 0.5) * 0.12), 2.0) * 420.0) * 0.6;
          cor += (vec3(0.07, 0.085, 0.15) + vec3(0.17, 0.11, 0.08) * nuvem) * faixa * (1.0 - fenda) * uNum.y * smoothstep(-0.05, 0.25, y + 1.0 - uNum.z);
          vCor = cor;
          vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.0);
          gl_Position = p.xyww;
        }
      `,fragmentShader:"varying vec3 vCor; void main() { gl_FragColor = vec4(vCor, 1.0); }",side:Ve,depthTest:!1,depthWrite:!1}),this.mesh=new O(new Dt(1,128,80),this.mat),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-1e3,this.neblina=new ht}update(t,e,n,s){const r=this.ar[e],o=this.ar[n],a=this.mat.uniforms;a.uTime.value=t,sv.forEach((c,l)=>a[c].value.copy(r.cores[l]).lerp(o.cores[l],s)),a.uNum.value.set(...r.num.map((c,l)=>c+(o.num[l]-c)*s)),this.neblina.copy(a.uHorizonte.value)}}const ov=[[-17,15,-16,12,-13,9,-8,4.5,-2,5,4,6.5,9,4,9.5,0,12,-5,13.5,-11,12,-17,15,-27,18,-34,22,-34.5,27,-33.5,32,-28.5,35.5,-24,35,-20,40.5,-15,39.5,-6,42,-1,48,5,51,11.5,44,11,42.5,13,39,16,37,21,34,27,32.5,30,29,31,20,31,19,30.5,15,32.5,10.5,34.5,11,37,3,37,-2,35,-6,35.8,-9.5,31.5,-13,27.5,-17,21.5],[44,-25,43.5,-21,44.5,-16.5,49,-12,50.3,-15.5,47.5,-24.5],[-9,37,-9.3,39,-8.8,43.2,-2,43.5,-1.5,46,-4.7,48.4,-1.5,49.5,2.5,51,5,53.3,8.5,54,8.2,57,10.5,57.6,10,54.5,14,54,19,54.5,21,57,24,59.3,30,60,22.5,60,21.3,61,21.5,63,25,65,22,65.8,17.5,62,18.5,60,16.5,57,14,55.5,12.8,55.5,11,59,8,58,5.3,60,5,62,11,65,15,68.5,20,70,26,71,31,70,41,67,40,66,34,66.7,37,64,40,65,44,66.5,44,68.5,54,68.5,60,69,68,68.5,67,72,73,72.5,74,68,80,72.5,87,75,100,76.5,104,77.7,113,74,128,73,140,72.5,150,71,160,69.8,170,70,180,68.8,180,65,178,62.5,170,60,163.5,60,162,56.5,157,51,156,57,163,62,155,59.5,142,59,135,54.5,141,53,140,48,135,43.5,130,42.5,127.5,39.8,129.4,36,126.5,34.4,126,37.5,121.5,39,122,40.5,118,39,122.5,37,119.5,35,121.8,31,121.5,28,118.5,24.5,114,22.3,110,21,108,21.6,106,19,109,14,109,11.5,105,8.7,105,10.5,102.5,12.2,100.5,13.4,99.3,10,101,6.8,103.5,4,104.2,1.4,101.3,2.8,100.3,6,98.4,8.5,98.7,12,97.5,16.5,94.5,16,94,19,91.5,22.6,88,21.8,86.5,20,82,16.5,80.2,15,80,11.5,77.6,8.2,76,10.5,73.5,16,72.7,20.5,70,21,69,22.3,66.7,25,61.5,25.2,57,27,54,26.6,50.5,29.5,48,30,50,26.7,51.3,25.5,52,24,56.3,26,57,24,59.8,22.4,57.5,19,55,17,52,15.7,45,12.8,43.3,12.8,42.5,16.5,39,21,35,28,34.3,31.3,36,36.5,30.5,36.5,27.3,37,26.3,39.5,29,41,35,42,41.5,41.5,37.5,45,39,47,35,46.3,33.5,44.5,32.5,46,30,45.8,28,43.5,28.5,41.3,26,40.8,23.5,40.2,24,38,22.5,36.6,20,39.5,19.4,42,15,44.5,13.5,45.6,12.4,44.3,16,41.8,18.4,40,16.6,39.6,16,38,12.5,41.5,10,44,7,43.5,3.2,43,3,41.8,0,39.5,-.5,37.8,-2,36.8,-5.5,36],[32.3,31.2,34.5,31.3,34.9,29.5,34.2,27.8,32.6,29.9],[-5.5,50,1.3,51.2,1.6,52.8,0,53.5,-2,56,-3,58.6,-5.5,58.3,-5,55,-3,54,-4.5,53,-5,51.8,-3,51.4],[-10,52,-6.3,52.2,-6,54.5,-8,55.2,-10,54],[-24,65.5,-22,64,-18.5,63.4,-13.6,65,-16,66.4,-22,66.4],[11,79,16,77,22,78.5,26,80,15,80],[52,71,57,71,60,75,68,76.7,60,76,54,73.5],[8.2,39,9.7,39.2,9.6,41.2,8.3,40.8],[8.6,41.5,9.5,41.8,9.4,43,8.6,42.5],[12.5,38,15.6,38.2,15,36.7,12.5,37.6],[23.6,35.3,26.2,35.2,25,34.9],[130,31.5,132,33.5,136,33.7,140,35,141.5,38.5,141.5,41.3,140,40.5,139,38,136.5,37,133,35.5,130.5,34,129.8,32.5],[140,42,143,42,145.3,43.5,142,45.4,141.3,43.3],[142,46,143.5,49,143,54,142,52],[120.2,23,121,22,122,25,121,25],[79.8,8,80.5,6,81.8,7,80.3,9.7],[108.7,19,110.5,18.5,111,20,109.5,20],[120,16,120.6,14,124,12.8,122,14.5,122.2,18.4,120.6,18.4],[122,7,125.5,6,126.4,8,125.3,9.7,123.5,8.6],[122,10.5,123.3,9.3,125,11,124.5,12.3],[109,1.5,110,-1.5,111.7,-3.3,116,-4,117.6,.8,119,5,117,7,115,5,111.4,2.6],[95.3,5.6,98.5,1.7,101.5,-3,105.5,-5.9,106,-3,103.5,-.8,100,2.7,97.5,5.2],[105.3,-6.8,110,-8.1,114.5,-8.7,114,-7.5,110.8,-6.4,106.2,-6],[119.5,-5.5,120.4,-5.5,121,-3,123,-4,122,-1,124.8,1.5,120.3,1,119.3,-3],[123.5,-10.3,127,-8.5,125,-8.7],[131,-.8,134,-.8,138,-1.7,144.5,-3.9,148,-6,150.7,-10.5,146.5,-8.8,143.2,-9,138.5,-8.2,138,-5.5,133,-4,132,-2.5],[114,-22,113.5,-26,115.7,-32,115,-34.3,118,-35,123.5,-34,129,-31.7,134,-32.7,137.5,-35,138.5,-34.8,140,-38,144,-38.5,146.5,-39,150,-37.3,153,-31,153,-25.3,149,-20.5,146,-18.8,145.3,-15,142.6,-10.8,141.7,-14,140.8,-17.5,136,-15,136.8,-12.2,132.5,-11.3,130,-13.5,129,-15,125,-14.3,122.2,-18,117,-20.7],[144.7,-40.8,148.3,-41,147.5,-43.5,146,-43.5],[172.8,-34.5,175,-36.5,178.4,-37.7,177,-39.6,175.3,-41.6,173.8,-39.3,174.8,-37.5],[172.7,-40.6,174.2,-41.7,171.2,-44.3,169,-46.6,166.5,-46,170.5,-43],[-168,65.6,-166.5,68.3,-156.5,71.3,-141,69.6,-128,70,-115,68.5,-108,68,-95,68,-94,72,-88,69,-82,69.5,-81.5,67.5,-87,64.5,-94,61,-94.5,58.8,-92.5,57,-82.3,55.2,-82,53,-79.5,51.3,-79,54.5,-76.6,57,-78.5,59,-77.5,62.5,-73.5,62.3,-69.5,59,-64.7,60.3,-61.5,56.5,-56,52.5,-60,50.2,-66.5,50.2,-70,47,-65,49,-64.5,46.5,-60,46.5,-66,43.6,-67,44.7,-70.5,43,-70,41.7,-74,40.5,-76,37,-75.6,35.3,-79,33.5,-81.3,31,-80.1,26.8,-80.6,25.2,-82.8,28,-84,30,-89.5,30.2,-91,29.2,-94.5,29.5,-97.3,27.5,-97.7,22.5,-95.8,18.7,-92,18.6,-90.5,21,-87,21.5,-88,17,-88.5,15.8,-83.3,15,-83.7,11,-81.5,8.9,-79.5,9.5,-77.3,8.5,-78.2,7.5,-80.3,7.4,-83,8.3,-85.8,10.2,-87.7,13,-92.3,14.5,-95,16,-101.7,17.7,-105.5,20,-105.6,22.5,-109.4,25.7,-112.5,29.8,-114.8,31.7,-112.3,28,-109.6,23,-112.2,25,-115,28.5,-117.2,32.6,-120.6,34.5,-122.5,37.5,-124.4,40.5,-124,46,-123,49,-128,51,-130.5,54.5,-135,58.5,-140,59.8,-146,60.8,-151.5,59.3,-153.5,58.8,-158,56.3,-164.5,54.6,-158,58.6,-162,59,-165.5,62,-161,64.5],[-62,66.3,-65,62,-72,64,-77,65.3,-73,68,-80,70,-89,71,-89,73.6,-80,73.7,-70,70.6],[-117,71,-114,69,-102,69,-105,72.8,-117,73],[-125,72,-120,71.5,-118,74.3,-124,74.3],[-90,76.5,-79,76.2,-65,81.5,-70,83,-90,82],[-95,75,-80,74.7,-82,76,-95,77],[-102,72,-97,71.5,-97,73.8,-101,73.7],[-59,47.7,-53.2,46.7,-53,48.5,-56,51.5],[-128,50.7,-123.5,48.4,-125.5,50.2],[-84.8,22,-80,23,-74.3,20.2,-77.5,19.9,-78,20.8],[-74.3,18.3,-71.5,17.8,-68.5,18.5,-70,19.8,-73,19.9],[-77.3,8.5,-75.5,10.7,-72,12,-71.5,10.8,-68,11.3,-62,10.7,-60,8.5,-57,6,-51.5,4.3,-50,1,-48.5,-.8,-44.3,-2.7,-40,-2.9,-35.2,-5.5,-34.9,-8,-37,-11,-39,-13.5,-39,-17.7,-41,-22,-44.5,-23,-48.5,-26,-48.8,-28.6,-52,-33,-54.5,-34.9,-58.2,-34,-57,-36.5,-58,-38.3,-62.2,-39,-65,-41,-63.7,-42.5,-67.5,-46,-65.8,-47.8,-69,-51,-68.3,-52.5,-65.5,-54.8,-69,-55.4,-74,-52,-75.5,-47,-73,-42,-73.5,-37,-71.5,-32,-70.3,-24,-70.3,-18.3,-76,-14,-79.5,-7.5,-81.3,-4.5,-80,-3,-80.8,-1,-80,.8,-77.5,4,-77.5,6.5],[-61,-51.8,-58,-51.6,-59,-52.3],[-180,-78,-160,-77,-150,-76,-130,-74,-100,-73,-75,-72,-67,-67,-57,-63.3,-62,-68,-60,-74,-40,-78,-20,-74,0,-70,30,-69,55,-66.5,80,-68,110,-66.2,140,-66.7,160,-70,170,-73,165,-78,180,-78,180,-90,-180,-90]],av=[-73,78.3,-60,82,-35,83.5,-20,81.5,-18,77,-22,70.5,-32,68,-40,65,-43.5,60,-48.5,61,-53.5,67,-51,70,-55,72.5,-60,76,-68,76],cv=[[47,43,49,46.5,53,46.5,51,44.5,53,42,54,37,50,37.3,49.5,40.3],[-92,46.8,-88,48.7,-84.7,46.7],[-87.5,42,-86.5,45.8,-82,46,-80.5,44.7,-82.4,43.3,-83.8,45,-86.2,43.5],[-83,41.8,-79,43.2,-76.5,43.8,-79.5,42.4],[31.8,-.5,34,.2,33.8,-2.4,32,-2.4]],lv=[[3.4,-73,10,-76,4,-78.5,-2,-77,-9,-71,-15,-68,-20,-69,-28,-70.5,-36,-72.5,-46,-71,-53],[-2,-43,-20,-46,-23,-49.5,-27],[5,-150,63,-138,60,-125,54,-116,49,-110,43,-107,37,-105,32],[3,-121,47,-120,39,-117,34],[3,-105,28,-102,22,-97,17,-91,15],[-2.4,-83,35,-78,39,-73,44],[6,71,36,77,34,83,30.5,90,29,97,30],[6,78,37,90,36,100,34],[4,72,40,80,42,88,48,98,51,110,54],[4,125,60,140,64,155,66,165,66],[2.4,6,45,10,46.6,14,47],[2,-1,42.7,2,42.5],[2,20,49,25,47,24,45],[2.4,41,43,46,42],[3,44,38,50,34,56,30],[3,8,61,13,65,18,68],[-2.4,59,54,60,60,64,67],[3,-6,31.5,0,34,8,35.5],[-4,37,14,39,9,37,2,36,-5,34,-12],[-3,28,-30,30,-27],[2.4,137,-4,142,-5.5,147,-8],[-2.4,147,-19,151,-28,148,-36],[2,168,-45,172,-42],[2,137,36,140,38],[-2,101,16,99,22]],hv=[[2,23,21,8,1],[24,23,13,8,1],[46,23,11,9,1],[58,31,9,5,.9],[62,41,10,5,.8],[70,27,4,4,.8],[84,40,9,3.4,1],[104,42.5,11,4,.95],[21,-24,6,6,.75],[14,-22,2.4,8,.9],[46,6,5,6,.7],[131,-24,14,7,1],[120,-27,6,5,.8],[-112,33,6,6,.8],[-104,27,4,5,.6],[-70,-23,2,7,1],[-68,-43,4,8,.75],[-40,-9,4,3.4,.4]],uv=[[8,49,14,7,1],[-2,53,4,3,.9],[30,51,14,7,.55],[13,43,6,4,.7],[79,23,10,9,.95],[116,32,9,9,1],[127,37,2.4,2.4,1],[138,36,4,3,1],[108,-7,6,2,.8],[121,15,2,3,.6],[31,28,2.4,5,.9],[-79,39,9,6,1],[-90,38,10,7,.7],[-119,36,4,5,.8],[-99,20,5,3,.8],[-47,-22,7,5,1],[-38,-9,3,6,.6],[-58,-34,3,3,.8],[-71,-33,2,3,.6],[-75,5,3,5,.6],[5,8,6,3,.6],[28,-27,4,3,.6],[50,29,6,5,.6],[151,-34,3,3,.7],[145,-38,2.4,2,.6],[103,14,5,5,.5]],Va=2048,ka=1024;function dv(){const i=()=>{const a=document.createElement("canvas");a.width=Va/2,a.height=ka/2;const c=a.getContext("2d");return c.fillStyle="#000",c.fillRect(0,0,a.width,a.height),c.setTransform(a.width/360,0,0,-a.height/180,a.width/2,a.height/2),[a,c]},[t,e]=i(),n=a=>{e.beginPath();for(let c=0;c<a.length;c+=2)e.lineTo(a[c],a[c+1])};e.fillStyle="#f00",ov.forEach(a=>{n(a),e.fill()}),e.fillStyle="#ff0",n(av),e.fill(),e.fillStyle="#000",cv.forEach(a=>{n(a),e.fill()}),e.globalCompositeOperation="lighter",e.lineCap=e.lineJoin="round",e.strokeStyle="#005500",lv.forEach(([a,...c])=>{(a>0?[2,1.3,.6]:[1.6]).forEach(l=>{e.lineWidth=Math.abs(a)*l,n(c),e.stroke()})});const s=(a,c,l)=>c.forEach(([h,u,d,f,g])=>{a.save(),a.translate(h,u),a.scale(d*1.35,f*1.35);const v=a.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,`rgba(${l},${g})`),v.addColorStop(.5,`rgba(${l},${g*.8})`),v.addColorStop(1,`rgba(${l},0)`),a.fillStyle=v,a.fillRect(-1,-1,2,2),a.restore()});s(e,hv,"0,0,255");const[r,o]=i();return o.globalCompositeOperation="lighter",s(o,uv,"255,0,0"),[t,r].map(a=>{const c=new dn(a);return c.wrapS=un,c.generateMipmaps=!1,c.minFilter=bn,c})}function fv(i){const[t,e]=dv(),n=c=>new ln(Va,ka,{depthBuffer:!1,generateMipmaps:!0,minFilter:ni,wrapS:un,colorSpace:c?Re:zn,anisotropy:4}),s=n(!0),r=n(!1),o=new pe({uniforms:{tMapa:{value:t},tGente:{value:e},uSaida:{value:0}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`
      uniform sampler2D tMapa, tGente;
      uniform float uSaida;
      varying vec2 vUv;
      ${ai}
      const float PI = 3.14159265;
      vec3 borrado(float r) {
        vec3 s = texture2D(tMapa, vUv).rgb * 2.0;
        float largo = 1.0 / max(0.15, sin(vUv.y * PI));
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 2.399963;
          float d = sqrt((float(i) + 0.5) / 12.0) * r;
          s += texture2D(tMapa, vUv + vec2(cos(a) * largo, sin(a)) * d * vec2(1.0 / ${Va}.0, 1.0 / ${ka}.0)).rgb;
        }
        return s / 14.0;
      }
      void main() {
        float fi = vUv.x * 2.0 * PI;
        float te = (1.0 - vUv.y) * PI;
        vec3 d = vec3(-cos(fi) * sin(te), cos(te), sin(fi) * sin(te));
        float al = abs(vUv.y - 0.5) * 2.0;

        vec3 m = borrado(7.0);
        float perto = borrado(30.0).r;
        float n1 = fbm(d * 13.0 + 3.0) - 0.47;
        float n2 = fbm(d * 47.0 - 5.0) - 0.47;
        float terra = smoothstep(0.47, 0.53, m.r + n1 * 0.42 + n2 * 0.34);
        float umid = fbm(d * 6.0 + 21.0) - 0.47;
        float crista = 1.0 - abs(fbm(d * 26.0 + n1 * 2.0) * 2.0 - 0.94) * 2.4;
        float serra = clamp(m.g * 1.25, 0.0, 1.0) * (0.45 + 0.65 * clamp(crista, 0.0, 1.0));
        float gelo = smoothstep(0.84, 0.88, al + n1 * 0.16) + step(0.6, al) * smoothstep(0.35, 0.6, m.g) * smoothstep(0.62, 0.66, al);
        gelo = clamp(gelo, 0.0, 1.0);

        if (uSaida < 0.5) {
          vec3 c = mix(vec3(0.075, 0.20, 0.07), vec3(0.40, 0.38, 0.18), smoothstep(0.10, 0.24, al + umid * 0.45));
          c = mix(c, vec3(0.20, 0.29, 0.12), smoothstep(0.31, 0.42, al + umid * 0.2));
          c = mix(c, vec3(0.13, 0.21, 0.12), smoothstep(0.53, 0.62, al + umid * 0.15));
          c = mix(c, vec3(0.40, 0.38, 0.31), smoothstep(0.70, 0.78, al + umid * 0.15));
          float seco = smoothstep(0.24, 0.62, m.b + umid * 0.7);
          float ferro = clamp(0.5 + n1 * 2.4 + step(vUv.y, 0.42) * step(0.8, vUv.x) * 0.5, 0.0, 1.0);
          c = mix(c, mix(vec3(0.80, 0.63, 0.41), vec3(0.66, 0.43, 0.25), ferro), seco);
          c = mix(c, vec3(0.38, 0.32, 0.26), serra * 0.75);
          c *= 1.0 + n2 * 0.75;
          c = mix(c, vec3(0.92, 0.95, 0.99), smoothstep(0.80, 1.02, serra * 0.8 + al * 0.62 + n2 * 0.5) * (1.0 - seco * 0.6));
          vec3 mar = mix(vec3(0.015, 0.085, 0.24), vec3(0.02, 0.07, 0.17), smoothstep(0.2, 0.7, al));
          mar = mix(mar, vec3(0.06, 0.37, 0.46), smoothstep(0.14, 0.6, perto + n1 * 0.18) * (1.0 - al * 0.5) * 0.8);
          vec3 cor = mix(mar, c, terra);
          float banquisa = smoothstep(0.88, 0.92, al + n1 * 0.2);
          cor = mix(cor, vec3(0.90, 0.94, 0.985) * (1.0 + n2 * 0.2), gelo * max(terra, banquisa));
          gl_FragColor = vec4(pow(max(cor, 0.0), vec3(2.2)), (1.0 - terra) * (1.0 - gelo * banquisa));
        } else {
          float g = texture2D(tGente, vUv).r;
          float pontos = smoothstep(0.52, 0.8, vnoise(d * 85.0) * 0.55 + vnoise(d * 210.0) * 0.45);
          float cidade = pontos * (g * 1.25 + 0.05) * (0.55 + 0.6 * vnoise(d * 24.0)) * terra * (1.0 - smoothstep(0.7, 0.8, al));
          vec3 p = d * vec3(2.7, 4.4, 2.7);
          float giro = fbm(p + 8.3);
          float grande = fbm(p * 1.5 + vec3(giro, -giro * 0.6, giro) * 2.6);
          float fino = fbm(d * 21.0 + grande * 3.0);
          // Equador e latitudes médias carregados, desertos limpos
          float faixa = 0.075 * cos(al * PI * 3.4) - 0.09 * m.b;
          float nuvem = smoothstep(0.52, 0.78, grande + faixa + (fino - 0.47) * 0.42);
          gl_FragColor = vec4(terra * (0.12 + serra * 0.8 + (n2 + 0.3) * 0.16), cidade, nuvem, 1.0);
        }
      }
    `,depthTest:!1,depthWrite:!1}),a=async()=>{const c=new O(new ze(2,2),o);c.frustumCulled=!1;const l=new Ca().add(c),h=new ic;i.setRenderTarget(s);const u=i.compileAsync(l,h);i.setRenderTarget(null),await u,[s,r].forEach((d,f)=>{o.uniforms.uSaida.value=f,i.setRenderTarget(d),i.render(l,h)}),i.setRenderTarget(null),c.geometry.dispose(),o.dispose(),t.dispose(),e.dispose()};return{dia:s.texture,aux:r.texture,pintar:a}}const pv=i=>-Ql.degToRad(i+90),Mc=new Qe(-.2,0,.3);function vn(i,t,{blending:e=Nt,dinamico:n=!1}={}){const s=i.length,r=new qd,o=new Ti(.48,12);r.setAttribute("position",o.attributes.position),r.setAttribute("uv",new jt(Array.from({length:o.attributes.position.count*2},(g,v)=>o.attributes.position.array[Math.floor(v/2)*3+v%2]+.5),2)),r.setIndex(o.index),r.instanceCount=s;const a=new Float32Array(s*3),c=new Float32Array(s*4),l=new Float32Array(s*4),h=new ht;i.forEach((g,v)=>{g.pos.toArray(a,v*3),c.set([g.w,g.h??g.w,g.rot||0,g.giro||0],v*4),h.set(g.cor),l.set([h.r,h.g,h.b,g.op??1],v*4)});const u=new Ls(a,3);n&&u.setUsage(gu),r.setAttribute("iPos",u),r.setAttribute("iForma",new Ls(c,4)),r.setAttribute("iCor",new Ls(l,4));const d=new pe({uniforms:{uTime:{value:0},uMap:{value:t}},vertexShader:`
      attribute vec3 iPos;
      attribute vec4 iForma;
      attribute vec4 iCor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec4 vCor;
      void main() {
        vUv = uv;
        vCor = iCor;
        vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
        float a = iForma.z + iForma.w * uTime;
        vec2 p = position.xy * iForma.xy * length(modelMatrix[0].xyz);
        mv.xy += vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
        // O que encosta na lente se desfaz em vez de cobrir a tela (e nem é desenhado).
        float perto = max(abs(p.x), abs(p.y)) * 2.0 / max(0.01, -mv.z);
        vCor.a *= 1.0 - smoothstep(1.0, 2.2, perto);
        gl_Position = vCor.a < 0.004 ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec4 vCor;
      void main() { gl_FragColor = texture2D(uMap, vUv) * vCor; }
    `,transparent:!0,depthWrite:!1,blending:e}),f=new O(r,d);return f.frustumCulled=!1,f}function bh(i){const t=new Set;i.traverse(e=>{[].concat(e.material||[]).forEach(n=>{(n.uniforms?.uTime||n.uniforms?.uPulse)&&t.add(n),n.blending===Nt&&(n.blending=Xa,n.blendSrc=Gr,n.blendDst=zs,n.blendSrcAlpha=qa,n.blendDstAlpha=zs)})}),i.userData.vivos=[...t]}function Ae(i,t,e){i.userData.vivos||bh(i);for(const n of i.userData.vivos)n.uniforms.uTime&&(n.uniforms.uTime.value=e),n.uniforms.uPulse&&(n.uniforms.uPulse.value=t)}function Ga(i,t,e){const n=new re({map:t,transparent:!0,opacity:e,blending:Nt,depthWrite:!1,side:de}),s=new kn(new ze(1,1),n,i.length),r=new ye,o=new ht;return i.forEach((a,c)=>{r.position.copy(a.pos),r.rotation.copy(a.rot),r.scale.set(a.w,a.h,1),r.updateMatrix(),s.setMatrixAt(c,r.matrix),s.setColorAt(c,o.set(a.cor))}),s.frustumCulled=!1,s}function Th(i,t){const e=t.clone();e.colorWrite=!1,e.depthWrite=!0,e.side=In,t.side=In;const n=[];i.traverse(s=>{s.material===t&&n.push(s)}),n.forEach(s=>{const r=new O(s.geometry,e);r.renderOrder=5,s.renderOrder=6,s.add(r)})}function Eh(i,t,e){i.transparent=!0,i.onBeforeCompile=n=>{n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vChao;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vChao = position.xz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vChao;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.a *= smoothstep(${e.toFixed(2)}, ${t.toFixed(2)}, length(vChao));`)}}function mv(i){const t=new At,e=Ie(101),n=us("#ff5c1c","#ffd49c","#fff2c2",1.1);n.depthWrite=!0;const s=new O(new Dt(1.32,64,64),n);s.renderOrder=1,t.add(s);const r=new O(new Dt(2.35,48,48),Xg("#ff8c42",2.2,1.05));r.renderOrder=0,t.add(r);const o=[];[{r:2.15,tiltX:.9,tiltZ:.25,col:"#ffaa66",speed:.55},{r:2.72,tiltX:-.65,tiltZ:.85,col:"#69c9ff",speed:-.38},{r:3.3,tiltX:1.25,tiltZ:-.5,col:"#d18aff",speed:.26},{r:3.85,tiltX:-1.1,tiltZ:-.9,col:"#ffd29c",speed:-.18}].forEach(v=>{const m=new re({color:v.col,transparent:!0,opacity:.34,blending:Nt,depthWrite:!1}),p=new O(new Be(v.r,.009,8,160),m);p.rotation.set(v.tiltX,0,v.tiltZ),p.userData.speed=v.speed,p.userData.tilt=v.tiltX,o.push(p),t.add(p)});const a=1400,c=new Float32Array(a*3),l=new Float32Array(a*3),h=[new ht("#ff9a5c"),new ht("#5ec8ff"),new ht("#c882ff"),new ht("#ffe2b8")];for(let v=0;v<a;v++){const m=2+Math.pow(e(),.7)*7.2,p=e()*Math.PI*2,S=Math.acos(2*e()-1);c[v*3]=m*Math.sin(S)*Math.cos(p),c[v*3+1]=m*Math.cos(S),c[v*3+2]=m*Math.sin(S)*Math.sin(p);const _=h[Math.floor(e()*h.length)];l[v*3]=_.r,l[v*3+1]=_.g,l[v*3+2]=_.b}const u=new $t;u.setAttribute("position",new qt(c,3)),u.setAttribute("color",new qt(l,3));const d=new tn({size:.14,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.68,blending:Nt,depthWrite:!1}),f=new ke(u,d);t.add(f);const g=new At;for(let v=0;v<10;v++){const m=[],p=e()*Math.PI*2,S=(e()-.5)*3.6,_=.7+e()*1.5,x=1.1+e()*1.3;for(let C=0;C<=12;C++){const A=C/12,T=1.6+Math.sin(A*Math.PI)*_,b=p+A*x;m.push(new y(Math.cos(b)*T,S*Math.sin(A*Math.PI),Math.sin(b)*T))}g.add(new O(new ge(new le(m),48,.012,8,!1),jn(v%2===0?"#ff934f":"#63c5ff","#d68fff")))}return t.add(g),{group:t,anchorToNext:new y(-1.62,.88,.28),scaleRatioToNext:.46/1.32,update(v,m){s.rotation.y=v*.42,s.scale.setScalar(1+m*.2+Math.sin(v*3.2)*.02),r.scale.setScalar(1+m*.35+Math.sin(v*4)*.04),o.forEach(p=>{p.rotation.y=v*.48*p.userData.speed,p.rotation.x=p.userData.tilt+v*.18*p.userData.speed}),f.rotation.y=v*.08,g.rotation.y=-v*.22,Ae(t,m,v)}}}function gv(i){const t=new At,e=Ie(202),n=new O(new Dt(3.25,48,48),hn("#192848","#ff995e",3,.055));t.add(n);const s=[{pos:new y(-1.62,.88,.28),core:"#ff5c1c",rim:"#ffd49c",vein:"#fff2c2",seed:1.1},{pos:new y(1.66,.62,-.35),core:"#1e88ff",rim:"#8ce3ff",vein:"#d8f6ff",seed:4.3},{pos:new y(0,-1.65,.2),core:"#b332ff",rim:"#ff9ce8",vein:"#ffe0f8",seed:7.7}],r=s.map(f=>{const g=new O(new Dt(.46,48,48),us(f.core,f.rim,f.vein,f.seed));g.position.copy(f.pos),g.userData.basePos=f.pos.clone(),t.add(g);const v=new Te(new Se({map:i.glowTex,color:f.rim,transparent:!0,blending:Nt,depthWrite:!1,opacity:.42}));return v.scale.set(2,2,1),g.add(v),g}),o=new y(.02,-.05,.04),a=new Te(new Se({map:i.glowTex,color:"#ffe0b8",transparent:!0,blending:Nt,depthWrite:!1,opacity:.45}));a.position.copy(o),a.scale.set(1.8,1.8,1),t.add(a),s.forEach((f,g)=>{const v=f.pos.clone().lerp(o,.5).add(new y(0,.14,.18*(g-1))),m=new le([f.pos,v,o]);t.add(new O(new ge(m,28,.082,10,!1),jn(f.rim,"#ffe6c4")))}),[[0,1],[1,2],[2,0]].forEach(([f,g],v)=>{const m=s[f].pos,p=s[g].pos;for(let S=0;S<3;S++){const _=m.clone().add(p).multiplyScalar(.5),x=S/3*Math.PI*2+v;_.add(new y(Math.cos(x)*.58,Math.sin(x)*.58,Math.sin(x*1.7)*.52));const C=new le([m,_,p]);t.add(new O(new ge(C,36,.044-S*.008,8,!1),jn(S%2===0?"#ff9d5c":"#63d2ff",S===1?"#e285ff":"#ffdca8")))}});const c=560,l=new Float32Array(c*3);for(let f=0;f<c;f++){const g=Math.cbrt(e())*2.95,v=e()*Math.PI*2,m=Math.acos(2*e()-1);l[f*3]=g*Math.sin(m)*Math.cos(v),l[f*3+1]=g*Math.cos(m),l[f*3+2]=g*Math.sin(m)*Math.sin(v)}const h=new $t;h.setAttribute("position",new qt(l,3));const u=new tn({size:.11,map:i.glowTex,color:"#ffc99e",transparent:!0,opacity:.54,blending:Nt,depthWrite:!1}),d=new ke(h,u);return t.add(d),{group:t,anchorToNext:new y(-.72,1.17,0),scaleRatioToNext:.24,getIncomingAnchor(f){f.copy(r[0].position)},update(f,g){t.rotation.y=f*.16,t.rotation.z=Math.sin(f*.3)*.08,r.forEach((v,m)=>{const p=v.userData.basePos;v.position.set(p.x+Math.sin(f*3.1+m*2.1)*.055,p.y+Math.cos(f*2.7+m*1.7)*.055,p.z+Math.sin(f*2.3+m*2.9)*.055),v.scale.setScalar(1+g*.16)}),d.rotation.y=-f*.35,Ae(t,g,f)}}}function vv(i){const t=new At,e=new At;t.add(e);const n=(1+Math.sqrt(5))/2,s=[[-1,n,0],[1,n,0],[-1,-n,0],[1,-n,0],[0,-1,n],[0,1,n],[0,-1,-n],[0,1,-n],[n,0,-1],[n,0,1],[-n,0,-1],[-n,0,1]],r=[],o=[];s.forEach((l,h)=>{const u=h%2===0,d=new y(l[0],l[1],l[2]).normalize().multiplyScalar(1.38),f=u?us("#d9381e","#ffb573","#ffe5b8",h*1.3):us("#1e52a8","#8ad2ff","#d6f0ff",h*1.7+10),g=new O(new Dt(.76,44,44),f);g.position.copy(d),g.userData.basePos=d.clone(),g.userData.nucleon={id:h,isProton:u,caption:u?Oa.proton:Oa.neutron},e.add(g),o.push(g),r.push(g)});const a=new At;for(let l=0;l<o.length;l++)for(let h=l+1;h<o.length;h++)if(o[l].position.distanceTo(o[h].position)<1.65){const d=new hc(o[l].position,o[h].position);a.add(new O(new ge(d,8,.04,6,!1),jn("#ff9a62","#6bc8ff")))}e.add(a);const c=new Te(new Se({map:i.glowTex,color:"#7ab8ff",transparent:!0,blending:Nt,depthWrite:!1,opacity:.22}));return c.scale.set(6.8,6.8,1),t.add(c),{group:t,interactiveObjects:r,anchorToNext:new y(0,0,0),scaleRatioToNext:.14,getIncomingAnchor(l){l.copy(o[0].position).applyQuaternion(e.quaternion)},update(l,h){t.rotation.y=l*.14,e.rotation.x=Math.sin(l*.22)*.14,o.forEach((u,d)=>{const f=u.userData.basePos,g=.04;u.position.set(f.x+Math.sin(l*3.4+d)*g,f.y+Math.cos(l*2.9+d*1.4)*g,f.z+Math.sin(l*2.5+d*2.2)*g),u.scale.setScalar(1+h*.12)}),Ae(t,h,l)}}}function xv(i){const t=new At,e=Ie(303);t.add(new O(new Dt(.18,24,24),new re({color:"#ffe5c4"})));const n=new Te(new Se({map:i.glowTex,color:"#ffba7a",transparent:!0,blending:Nt,depthWrite:!1,opacity:.85}));n.scale.set(1.4,1.4,1),t.add(n),t.add(new O(new Dt(1.35,36,36),hn("#19588f","#72e0ff",2.4,.07)));const s=new At,r=new Dt(1,32,32);r.scale(.66,1.4,.66);const o=hn("#1478b8","#6be8ff",2.5,.055),a=hn("#6332b8","#d49cff",2.5,.055);[[0,0,0],[0,0,Math.PI/2],[Math.PI/2,0,0]].forEach(S=>{const _=new At,x=new O(r,o);x.position.y=1.65;const C=new O(r,a);C.position.y=-1.65,_.add(x,C),_.rotation.set(S[0],S[1],S[2]),s.add(_)}),t.add(s);const c=5400,l=new Float32Array(c*3),h=new Float32Array(c*3),u=new ht("#66e0ff"),d=new ht("#c88aff"),f=new ht("#ffe0b5");for(let S=0;S<c;S++){let _=0,x=0,C=0,A=u;if(S<1200){const T=Math.pow(e(),.65)*1.45,b=e()*Math.PI*2,w=Math.acos(2*e()-1);_=T*Math.sin(w)*Math.cos(b),x=T*Math.cos(w),C=T*Math.sin(w)*Math.sin(b),A=e()<.35?f:u}else{const T=S%3,b=e()<.5?1:-1,w=Math.pow(e(),.6),M=b*(.45+w*3.15),P=Math.sin(w*Math.PI)*1.15*Math.sqrt(e()),N=e()*Math.PI*2,B=Math.cos(N)*P,H=Math.sin(N)*P;T===0?(_=M,x=B,C=H):T===1?(x=M,_=B,C=H):(C=M,_=B,x=H),A=b>0?u:d}l[S*3]=_,l[S*3+1]=x,l[S*3+2]=C,h[S*3]=A.r,h[S*3+1]=A.g,h[S*3+2]=A.b}const g=new $t;g.setAttribute("position",new qt(l,3)),g.setAttribute("color",new qt(h,3));const v=new tn({size:.1,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.66,blending:Nt,depthWrite:!1}),m=new ke(g,v);t.add(m);const p=[];for(let S=0;S<6;S++){const _=new Te(new Se({map:i.glowTex,color:"#c9f4ff",transparent:!0,blending:Nt,depthWrite:!1,opacity:.92}));_.scale.set(.42,.42,1),_.userData={radius:S<2?1.25:2.6+S%2*.5,speed:(S<2?1.7:.95)*(S%2===0?1:-1),tilt:S/6*Math.PI,phase:S*1.15},p.push(_),t.add(_)}return{group:t,anchorToNext:new y(-1.45,.48,0),scaleRatioToNext:.15,update(S,_){s.rotation.y=S*.16,s.rotation.x=Math.sin(S*.18)*.22,m.rotation.y=S*.16,m.rotation.x=s.rotation.x,m.scale.setScalar(1+_*.15),p.forEach(x=>{const C=x.userData,A=S*C.speed+C.phase;x.position.set(Math.cos(A)*C.radius,Math.sin(A)*C.radius*Math.sin(C.tilt),Math.sin(A)*C.radius*Math.cos(C.tilt))}),Ae(t,_,S)}}}function _v(i){const t=new At,e=new Zt({color:"#58d4e6",emissive:"#0c3a4a",emissiveIntensity:.4,roughness:.18,metalness:.35,clearcoat:1}),n=new Zt({color:"#4578ff",emissive:"#0d2266",emissiveIntensity:.42,roughness:.2,metalness:.3,clearcoat:.95}),s=new Zt({color:"#ff5252",emissive:"#590d0d",emissiveIntensity:.42,roughness:.2,metalness:.25,clearcoat:.95}),r=new Zt({color:"#f0f7ff",emissive:"#4d6680",emissiveIntensity:.32,roughness:.15,clearcoat:1}),o=new Zt({color:"#ffae42",emissive:"#663406",emissiveIntensity:.45,roughness:.2,metalness:.35,clearcoat:.95}),a=new Zt({color:"#bddcf0",emissive:"#1d3c52",emissiveIntensity:.28,roughness:.25,metalness:.55,clearcoat:.6}),c=hn("#164d6e","#7ae6ff",3,.03),l=new y(0,1,0);function h(U,z,V,J=0){const at={C:{r:.32,m:e},N:{r:.3,m:n},O:{r:.29,m:s},H:{r:.19,m:r},P:{r:.38,m:o}}[U],dt=new O(new Dt(at.r,28,28),at.m);if(dt.position.set(z,V,J),t.add(dt),U!=="H"){const wt=new O(new Dt(at.r*1.48,16,16),c);wt.position.copy(dt.position),t.add(wt)}return dt.position}function u(U,z,V=!1){const J=z.clone().sub(U),at=J.length(),dt=U.clone().add(z).multiplyScalar(.5),wt=new qn().setFromUnitVectors(l,J.clone().normalize());if(V){const Lt=new y(-J.y,J.x,0).normalize().multiplyScalar(.072);[-1,1].forEach(Ft=>{const L=new O(new Kt(.042,.042,at,10),a);L.position.copy(dt).addScaledVector(Lt,Ft),L.quaternion.copy(wt),t.add(L)})}else{const Lt=new O(new Kt(.062,.062,at,12),a);Lt.position.copy(dt),Lt.quaternion.copy(wt),t.add(Lt)}}function d(U,z){const V=U.x+z*.72,J=U.y-.82,at=z*.22,dt=h("C",V,J,at),wt=h("O",V+z*.45,J+.35,at+.16),Lt=h("C",V+z*.92,J-.12,at+.08),Ft=h("C",V+z*.65,J-.76,at-.12),L=h("C",V-z*.04,J-.68,at-.08);u(U,dt),u(dt,wt),u(wt,Lt),u(Lt,Ft),u(Ft,L),u(L,dt);const Ht=h("C",Lt.x+z*.56,Lt.y+.36,Lt.z+.1),$=h("P",Ht.x+z*.66,Ht.y+.58,Ht.z+.14),ut=h("O",$.x,$.y+.52,$.z+.15),tt=h("O",$.x+z*.48,$.y-.22,$.z+.24),yt=h("O",$.x-z*.18,$.y-.32,$.z-.38);u(Lt,Ht),u(Ht,$),u($,ut,!0),u($,tt),u($,yt)}const f=h("N",-.78,0,0),g=h("C",-1.45,.48,0),v=h("C",-2.35,.02,0),m=h("C",-2.35,-.96,0),p=h("N",-1.48,-1.44,0),S=h("C",-.76,-.94,0),_=h("N",-3.28,.34,.05),x=h("C",-3.84,-.48,.08),C=h("N",-3.28,-1.26,.04),A=h("N",-1.32,1.44,0),T=h("H",-.58,1.72,0),b=h("H",-2.02,1.92,0);u(f,g,!0),u(g,v),u(v,m,!0),u(m,p),u(p,S,!0),u(S,f),u(v,_),u(_,x,!0),u(x,C),u(C,m),u(g,A),u(A,T),u(A,b),d(C,-1);const w=h("N",1.18,0,0),M=h("H",.46,0,0),P=h("C",1.85,.88,0),N=h("O",1.24,1.68,0),B=h("C",2.86,.72,0),H=h("C",3.66,1.54,.08),Z=h("C",3.12,-.24,0),Y=h("N",2.48,-1.04,0),W=h("C",1.48,-.92,0),k=h("O",.82,-1.66,0);u(w,M),u(w,P),u(P,N,!0),u(P,B),u(B,H),u(B,Z,!0),u(Z,Y),u(Y,W),u(W,w),u(W,k,!0),d(Y,1);const ct=new re({color:"#5ae6d8",transparent:!0,opacity:.14,side:de,blending:Nt,depthWrite:!1}),lt=new O(new Ti(.75,6),ct);lt.position.set(-1.55,-.46,0);const xt=new O(new Ti(.78,6),ct);xt.position.set(2.15,-.08,0),t.add(lt,xt);const Rt=[],kt=new Dt(.085,14,14),F=new re({color:"#ffd996",transparent:!0,opacity:.94});return[[T,N],[f,M]].forEach(([U,z])=>{t.add(new O(new ge(new hc(U,z),16,.036,8,!1),jn("#5ce8c8","#ffd996")));for(let V=1;V<=4;V++){const J=new O(kt,F);J.position.lerpVectors(U,z,V/5),J.userData.phase=V*.9,Rt.push(J),t.add(J)}}),Th(t,c),{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.24,update(U,z){t.rotation.y=Math.sin(U*.35)*.26,t.rotation.x=Math.cos(U*.28)*.12,Rt.forEach(V=>{V.scale.setScalar(.85+Math.sin(U*5+V.userData.phase)*.25+z*.45)}),Ae(t,z,U)}}}function Mv(i){const t=new At,e=new At;e.rotation.z=-.32,t.add(e);const n=2.6,s=10.8,r=1.5,o=Ql.degToRad(142),a=150,c=[],l=[];for(let b=0;b<=a;b++){const w=b/a,M=(w-.5)*s,P=w*Math.PI*2*n;c.push(new y(Math.cos(P)*r,M,Math.sin(P)*r)),l.push(new y(Math.cos(P+o)*r,M,Math.sin(P+o)*r))}const h=new Zt({color:"#5cd8d2",roughness:.18,metalness:.42,clearcoat:1,emissive:"#0c3f47",emissiveIntensity:.5});e.add(new O(new ge(new le(c),160,.12,14,!1),h)),e.add(new O(new ge(new le(l),160,.12,14,!1),h));const u=new Kt(.24,.24,.065,6),d=new Kt(.18,.18,.065,5),f=new Kt(.045,.045,.55,8);f.rotateZ(Math.PI/2);const g=new Dt(.18,18,18),v=new Dt(.048,10,10),m=new Zt({color:"#ff8552",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#692008",emissiveIntensity:.42}),p=new Zt({color:"#ffd366",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#634608",emissiveIntensity:.42}),S=new Zt({color:"#4ad6ff",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#0a4463",emissiveIntensity:.42}),_=new Zt({color:"#58f0a8",roughness:.22,metalness:.25,clearcoat:.85,emissive:"#0a5232",emissiveIntensity:.42}),x=new Zt({color:"#ffbe66",roughness:.18,metalness:.45,clearcoat:1,emissive:"#59330a",emissiveIntensity:.35}),C=new re({color:"#fff3cf",transparent:!0,opacity:.85}),A=Ie(404),T=new y(1,0,0);for(let b=0;b<28;b++){const w=(b+.5)/28,M=(w-.5)*s,P=w*Math.PI*2*n,N=new y(Math.cos(P)*r,M,Math.sin(P)*r),B=new y(Math.cos(P+o)*r,M,Math.sin(P+o)*r),H=new O(g,x);H.position.copy(N);const Z=new O(g,x);Z.position.copy(B),e.add(H,Z);const Y=B.clone().sub(N),W=Y.length();Y.normalize();const k=new At;k.position.copy(N).addScaledVector(Y,W*.5),k.quaternion.setFromUnitVectors(T,Y);const ct=A()<.5,lt=A()<.5,xt=ct?lt?m:p:lt?_:S,Rt=ct?lt?p:m:lt?S:_,kt=(z,V)=>{const J=new At,at=new O(u,z);at.position.x=V*.34;const dt=new O(d,z);dt.position.x=V*.72;const wt=new O(f,z);return wt.position.x=V*1.02,J.add(at,dt,wt),J},F=(z,V)=>{const J=new At,at=new O(u,z);at.position.x=V*.42;const dt=new O(f,z);return dt.position.x=V*.92,J.add(at,dt),J};k.add(lt?kt(xt,-1):F(xt,-1)),k.add(lt?F(Rt,1):kt(Rt,1));const U=ct?2:3;for(let z=0;z<U;z++){const V=new O(v,C);V.position.set(0,0,(z-(U-1)/2)*.16),k.add(V)}e.add(k)}return{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.2,update(b,w){e.rotation.y=b*.26,e.scale.setScalar(1+w*.08),Ae(t,w,b)}}}function yv(i){const t=new At,e=new At;t.add(e);const s=["#e8a654","#d98842","#f0be73","#c77238"].map(u=>new Zt({color:u,emissive:"#3d1d06",emissiveIntensity:.35,bumpMap:i.organicBumpTex,bumpScale:.04,roughness:.32,metalness:.18,clearcoat:.72})),r=new Zt({color:"#58e8dc",emissive:"#0e4c52",emissiveIntensity:.55,roughness:.2,metalness:.35,clearcoat:.9}),o=new Zt({color:"#8ab8ff",emissive:"#14306b",emissiveIntensity:.55,roughness:.2,metalness:.35,clearcoat:.9}),a=8,c=new Yn(.24,.34,8,14),l=[],h=[];for(let u=0;u<a;u++){const d=(u/(a-1)-.5)*2,f=u*1.15,g=1.65,v=new y(Math.cos(f)*g,d*3.8,Math.sin(f)*g),m=new At;m.position.copy(v),m.rotation.set(.35,f,.5);for(let _=0;_<8;_++){const x=_/8*Math.PI*2,C=_<4?.16:-.16,A=new O(c,s[_%4]);A.position.set(Math.cos(x)*.44,C,Math.sin(x)*.44),A.rotation.set(.4*Math.sin(x),x,.4*Math.cos(x)),m.add(A)}e.add(m);const p=m.quaternion,S=26;for(let _=0;_<=S;_++){const x=_/S,C=x*Math.PI*3.3,A=new y(Math.cos(C)*.88,(x-.5)*.56,Math.sin(C)*.88),T=x*Math.PI*10,b=new y(Math.cos(T)*.08,Math.sin(T)*.08,0);l.push(A.clone().add(b).applyQuaternion(p).add(v)),h.push(A.clone().sub(b).applyQuaternion(p).add(v))}}return e.add(new O(new ge(new le(l),340,.055,8,!1),r)),e.add(new O(new ge(new le(h),340,.055,8,!1),o)),{group:t,anchorToNext:new y(-.38,.15,0),scaleRatioToNext:.22,update(u,d){e.rotation.y=u*.18,e.rotation.z=Math.sin(u*.24)*.12,e.scale.setScalar(1+d*.07),Ae(t,d,u)}}}function wv(i){const t=new At,e=Ie(606),n=new Dt(3.7,68,68),s=n.attributes.position;for(let U=0;U<s.count;U++){const z=s.getX(U),V=s.getY(U),J=s.getZ(U),at=Ke(z*.9+1.2,V*.9-.8,J*.9+2.4,3),dt=Math.pow(Math.max(0,Math.sin(z*3.4)*Math.cos(V*3.4)*Math.sin(J*3.4)),3)*.16,wt=.96+at*.09+dt;s.setXYZ(U,z*wt*1.05,V*wt*.95,J*wt*1.02)}n.computeVertexNormals();const r=new O(n,hn("#0c3b66","#69dcff",2.3,.085));t.add(r);const o=new At;o.position.set(-.38,.15,0),t.add(o),o.add(new O(new Dt(1.32,48,48),hn("#2d1c72","#b094ff",2,.24)));const a=jn("#8c70ff","#62e6ff");for(let U=0;U<6;U++){const z=[];let V=new y((e()-.5)*1.2,(e()-.5)*1.2,(e()-.5)*1.2);for(let J=0;J<12;J++)z.push(V.clone()),V.add(new y((e()-.5)*.7,(e()-.5)*.7,(e()-.5)*.7)),V.length()>1.05&&V.setLength(1.05);o.add(new O(new ge(new le(z),42,.028,6,!1),a))}const c=new O(new Dt(.42,28,28),us("#662e8f","#ffd8b0","#fff0d6",2.2));c.position.set(.18,.12,.12),o.add(c);const l=new Be(.075,.022,8,12),h=new Zt({color:"#d5c2ff",emissive:"#4d3299",emissiveIntensity:.45,roughness:.25,clearcoat:.8}),u=new kn(l,h,42),d=new ye,f=Math.PI*(3-Math.sqrt(5));for(let U=0;U<42;U++){const z=1-U/41*2,V=Math.sqrt(Math.max(0,1-z*z)),J=f*U,at=new y(Math.cos(J)*V,z,Math.sin(J)*V).normalize();d.position.copy(at).multiplyScalar(1.33),d.lookAt(at.clone().multiplyScalar(3)),d.updateMatrix(),u.setMatrixAt(U,d.matrix)}o.add(u);const g=new Zt({color:"#3884c2",emissive:"#0c2a4d",emissiveIntensity:.42,bumpMap:i.organicBumpTex,bumpScale:.03,roughness:.28,clearcoat:.7,transparent:!0,opacity:.76}),v=[];for(let U=0;U<6;U++){const z=1.56+U*.18,V=[],J=U*.45-.8,at=Math.PI*(1.05+U%2*.2);for(let wt=0;wt<=24;wt++){const Lt=wt/24,Ft=J+Lt*at,L=Math.sin(Lt*Math.PI*5+U)*.14,Ht=new y(Math.cos(Ft)*(z+L),(U-2.5)*.22+Math.cos(Lt*Math.PI*3)*.12,Math.sin(Ft)*(z+L));if(V.push(Ht),wt>1&&wt<23&&v.length<320)for(let $=0;$<2;$++)v.push(Ht.clone().add(new y((e()-.5)*.16,(e()-.5)*.16,(e()-.5)*.16)))}const dt=new O(new ge(new le(V),40,.085,10,!1),g);dt.position.copy(o.position),t.add(dt)}const m=new Dt(.036,8,8),p=new Zt({color:"#ffd98c",emissive:"#6e440a",emissiveIntensity:.45,roughness:.25}),S=new kn(m,p,v.length);v.forEach((U,z)=>{d.position.copy(U).add(o.position),d.rotation.set(0,0,0),d.scale.setScalar(.85+e()*.4),d.updateMatrix(),S.setMatrixAt(z,d.matrix)}),t.add(S);const _=new Zt({color:"#eb6e34",emissive:"#591c06",emissiveIntensity:.35,bumpMap:i.organicBumpTex,bumpScale:.025,roughness:.2,clearcoat:.9,transparent:!0,opacity:.62}),x=new Zt({color:"#ffdf9e",emissive:"#a85a14",emissiveIntensity:.65,roughness:.25}),C=[];for(let U=0;U<=16;U++){const z=U/16,V=(z-.5)*.68,J=(U%2===0?1:-1)*.14;C.push(new y(J,V,Math.sin(z*Math.PI*3)*.06))}const A=new ge(new le(C),48,.028,6,!1),T=new Yn(.24,.6,12,20),b=[];for(let U=0;U<14;U++){const z=U/14*Math.PI*2+e()*.35,V=.48+e()*2.15,J=2.05+e()*1.15,at=new At;at.add(new O(T,_)),at.add(new O(A,x)),at.position.set(J*Math.sin(V)*Math.cos(z),J*Math.cos(V)*.82,J*Math.sin(V)*Math.sin(z)),at.rotation.set(e()*3,e()*3,e()*3),at.userData.basePos=at.position.clone(),at.userData.phase=e()*6.28,b.push(at),t.add(at)}const w=new At;w.position.set(1.65,-.82,.72),w.rotation.set(.48,-.58,.38);const M=new Zt({color:"#3ad4a8",emissive:"#0c4738",emissiveIntensity:.45,bumpMap:i.organicBumpTex,bumpScale:.02,roughness:.24,clearcoat:.85,transparent:!0,opacity:.86}),P=new Dt(.095,12,12);for(let U=0;U<6;U++){const z=.48+U*.13,V=Math.PI*.72,J=new O(new Be(z,.052,12,32,V),M);J.position.z=(U-2.5)*.085;const at=new O(P,M);at.position.set(z,0,J.position.z);const dt=new O(P,M);dt.position.set(Math.cos(V)*z,Math.sin(V)*z,J.position.z),w.add(J,at,dt)}for(let U=0;U<18;U++){const z=new O(new Dt(.05+e()*.05,10,10),M);z.position.set((e()-.5)*1.4,.5+e()*.9,(e()-.5)*.9),w.add(z)}t.add(w);const N=new At;N.position.set(1.18,.92,.55);const B=new Zt({color:"#ffd978",emissive:"#6e4e0a",emissiveIntensity:.55,roughness:.25,clearcoat:.8}),H=new Kt(.018,.018,.36,6),Z=()=>{const U=new At;for(let z=0;z<9;z++){const V=z/9*Math.PI*2,J=new O(H,B);J.position.set(Math.cos(V)*.11,0,Math.sin(V)*.11),U.add(J)}return U},Y=Z(),W=Z();W.rotation.z=Math.PI/2,W.position.set(.24,-.06,.08),N.add(Y,W),t.add(N);const k=[],ct=new re({color:"#63d6ff",transparent:!0,opacity:.24,blending:Nt,depthWrite:!1});for(let U=0;U<24;U++){const z=new y(e()-.5,e()-.5,e()-.5).normalize(),V=N.position.clone().lerp(z.clone().multiplyScalar(3.45),.5).add(new y((e()-.5)*.9,(e()-.5)*.9,(e()-.5)*.9)),J=new le([N.position.clone(),V,z.clone().multiplyScalar(3.48)]);k.push(J),t.add(new O(new ge(J,18,.012,5,!1),ct))}const lt=new Dt(.068,12,12),xt=new Zt({color:"#ffea9e",emissive:"#c47e18",emissiveIntensity:.8,roughness:.2}),Rt=[];for(let U=0;U<16;U++){const z=new O(lt,xt);z.userData={curve:k[U%k.length],phase:e(),speed:.14+e()*.12},Rt.push(z),t.add(z)}const kt=hn("#195c38","#78f5ad",2,.28),F=new re({color:"#b5ffd4",transparent:!0,opacity:.8});for(let U=0;U<8;U++){const z=new At,V=.2+e()*.12;z.add(new O(new Dt(V,16,16),kt));for(let wt=0;wt<4;wt++){const Lt=new O(new Dt(V*.22,8,8),F);Lt.position.set((e()-.5)*V*.8,(e()-.5)*V*.8,(e()-.5)*V*.8),z.add(Lt)}const J=1.9+e()*1.2,at=e()*Math.PI*2,dt=Math.acos(2*e()-1);z.position.set(J*Math.sin(dt)*Math.cos(at),J*Math.cos(dt)*.85,J*Math.sin(dt)*Math.sin(at)),t.add(z)}return{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.68/3.7,update(U,z){t.rotation.y=U*.1,b.forEach(V=>{const J=V.userData.phase;V.position.y=V.userData.basePos.y+Math.sin(U*.9+J)*.11,V.rotation.z=J+U*.18}),Rt.forEach(V=>{const J=(V.userData.phase+U*V.userData.speed)%1;V.position.copy(V.userData.curve.getPoint(J))}),Ae(t,z,U)}}}function Sv(i){const t=new At,e=Ie(801),n=new le([new y(-12,-1.1,-2.2),new y(-4,.25,.3),new y(4,-.2,-.25),new y(12,.9,2)]),s=new ge(n,64,3.65,36,!1),r=s.attributes.position;for(let T=0;T<r.count;T++){const b=r.getX(T),w=r.getY(T),M=r.getZ(T),P=Ke(b*.6,w*.6,M*.6,3)*.22;r.setXYZ(T,b,w*(1+P*.25),M*(1+P*.25))}s.computeVertexNormals();const o=new O(s,hn("#470b14","#e34f68",2.2,.17));t.add(o);const a=new At,c=new Dt(.68,48,48),l=c.attributes.position;for(let T=0;T<l.count;T++){const b=l.getX(T),w=l.getY(T),M=l.getZ(T),P=1+Math.pow(Math.abs(Math.sin(b*14)*Math.cos(w*14)*Math.sin(M*14)),1.5)*.14;l.setXYZ(T,b*P,w*P,M*P)}c.computeVertexNormals(),a.add(new O(c,hn("#124a78","#75e0ff",2.1,.2)));const h=us("#362880","#b89eff","#eee0ff",3.1);[[-.18,.14,.05],[.2,.06,-.1],[-.04,-.2,.12]].forEach(([T,b,w])=>{const M=new O(new Dt(.17,18,18),h);M.position.set(T,b,w),a.add(M)}),t.add(a);const u=[];for(let T=0;T<=32;T++){const b=T/32,w=b*Math.PI,M=Math.sin(w),N=(b<=.5?1:-1)*.5*Math.sqrt(Math.max(0,1-M*M))*(.21+2*M*M-1.12*M*M*M*M);u.push(new st(M*.72,N*.72))}const d=new An(u,44),f=new Zt({color:"#c41626",emissive:"#4a050b",emissiveIntensity:.45,bumpMap:i.organicBumpTex,bumpScale:.015,roughness:.18,metalness:.04,clearcoat:1,clearcoatRoughness:.12}),g=[];for(let T=0;T<42;T++){const b=new O(d,f),w=e(),M=.88+Math.sqrt(e())*1.6,P=e()*Math.PI*2,N=1-Math.pow(M/2.8,2)*.55;b.userData={u:w,speed:(.04+e()*.025)*N,offY:Math.cos(P)*M,offZ:Math.sin(P)*M,rotSpeed:new y((e()-.5)*.75,(e()-.5)*.75,(e()-.5)*.75)},b.rotation.set(e()*3,e()*3,e()*3),b.userData.rot=b.rotation.clone(),b.scale.setScalar(.8+e()*.34),g.push(b),t.add(b)}const v=new Zt({color:"#ffd99e",emissive:"#6e4c18",emissiveIntensity:.4,roughness:.3,clearcoat:.7}),m=new dc(.14,1),p=new Gn(.032,.22,5),S=[];for(let T=0;T<18;T++){const b=new At;b.add(new O(m,v));for(let P=0;P<6;P++){const N=new O(p,v),B=new y(e()-.5,e()-.5,e()-.5).normalize();N.position.copy(B).multiplyScalar(.16),N.quaternion.setFromUnitVectors(new y(0,1,0),B),b.add(N)}const w=.9+e()*1.5,M=e()*Math.PI*2;b.userData={u:e(),speed:.055+e()*.03,offY:Math.cos(M)*w,offZ:Math.sin(M)*w},S.push(b),t.add(b)}const _=520,x=new Float32Array(_*3);for(let T=0;T<_;T++){const b=n.getPoint(e());x[T*3]=b.x+(e()-.5)*4.5,x[T*3+1]=b.y+(e()-.5)*4.5,x[T*3+2]=b.z+(e()-.5)*4.5}const C=new $t;C.setAttribute("position",new qt(x,3));const A=new tn({size:.11,map:i.glowTex,color:"#ffc6b8",transparent:!0,opacity:.4,blending:Nt,depthWrite:!1});return t.add(new ke(C,A)),{group:t,anchorToNext:new y(.05,.35,.12),scaleRatioToNext:.15,update(T,b){a.rotation.y=T*.24,a.position.y=Math.sin(T*1.2)*.07,g.forEach(w=>{const M=w.userData,P=(M.u+T*M.speed)%1,N=n.getPoint(P);w.position.set(N.x,N.y+M.offY,N.z+M.offZ),w.rotation.set(M.rot.x+M.rotSpeed.x*T,M.rot.y+M.rotSpeed.y*T,M.rot.z+M.rotSpeed.z*T)}),S.forEach(w=>{const M=w.userData,P=(M.u+T*M.speed)%1,N=n.getPoint(P);w.position.set(N.x,N.y+M.offY,N.z+M.offZ),w.rotation.y=M.u*6.28+T*1.2}),o.scale.setScalar(1+Math.sin(T*2.4)*.025),Ae(t,b,T)}}}function bv(i){const t=new At,e=new At;e.position.y=-.3,e.rotation.set(.08,.14,.06),t.add(e);const n=hn("#161428","#7ac4ff",2.25,.085),s=new Zt({color:"#c8d6eb",emissive:"#1e2c44",emissiveIntensity:.25,roughness:.45,transparent:!0,opacity:.16,depthWrite:!1}),r=hn("#2d4066","#b8e0ff",1.8,.22),o=[new st(.96,-4.1),new st(.92,-3.4),new st(.84,-2.6),new st(.75,-1.95),new st(.72,-1.55),new st(.88,-1.18)],a=new O(new An(o,32),n);a.scale.set(1.08,1,.64),e.add(a);const c=new uc;c.moveTo(-.78,-1.25),c.bezierCurveTo(-1.32,-.82,-1.42,-.1,-1.18,.72),c.bezierCurveTo(-.72,1.12,.68,1.14,1.15,.68),c.bezierCurveTo(1.36,.12,1.24,-.78,.76,-1.25),c.quadraticCurveTo(0,-1.36,-.78,-1.25);const l=new no(c,{depth:.44,bevelEnabled:!0,bevelThickness:.22,bevelSize:.18,bevelSegments:10,curveSegments:24});l.translate(0,0,-.22),e.add(new O(l,n));const h=new O(new Dt(.68,24,20),n);h.position.set(-.76,-.52,.18),h.scale.set(.85,1.12,.56);const u=new O(new Dt(.56,20,18),n);u.position.set(.76,-.58,.14),u.scale.set(.68,1.25,.48),e.add(h,u);const d=jn("#ff3348","#ff9e78"),f=jn("#2572e8","#75c8ff");function g(C,A,T=!0){e.add(new O(new ge(new le(C),28,A,8,!1),T?d:f))}function v({basePos:C,rotZ:A,rotY:T=0,segments:b,curls:w}){const M=new At;M.position.copy(C),M.rotation.set(0,T,A),e.add(M);const P=new O(new Yn(.09,1.25,6,10),s);P.position.set(0,-.72,-.02),M.add(P);let N=M;const B=[];return M.updateMatrixWorld(!0),B.push(C.clone()),b.forEach((H,Z)=>{const Y=new At;Z>0&&(Y.position.y=b[Z-1].len),Y.rotation.x=w[Z],N.add(Y);const W=new O(new Kt(H.rTop,H.rBot,H.len,18),n);W.position.y=H.len*.5,Y.add(W),Y.add(new O(new Dt(H.rBot*1.01,16,14),n));const k=new O(new Yn(H.rTop*.42,H.len*.62,6,8),s);if(k.position.y=H.len*.5,Y.add(k),Z===b.length-1){const lt=new O(new Dt(H.rTop*.98,16,14),n);lt.position.y=H.len,lt.scale.set(1,1.15,.86),Y.add(lt);const xt=new O(new Kt(H.rTop*.72,H.rTop*.78,H.len*.52,12,1,!0,-.7,1.4),r);xt.position.set(0,H.len*.76,-H.rTop*.28),xt.rotation.y=Math.PI,Y.add(xt)}Y.updateMatrixWorld(!0);const ct=new y(0,H.len,0);Y.localToWorld(ct),e.worldToLocal(ct),B.push(ct),N=Y}),B}const m=[{basePos:new y(-1.18,-.35,.16),rotZ:.74,rotY:.42,segments:[{len:.88,rBot:.28,rTop:.24},{len:.72,rBot:.23,rTop:.19}],curls:[.16,.22]},{basePos:new y(-.84,.96,.02),rotZ:.12,segments:[{len:.95,rBot:.235,rTop:.21},{len:.66,rBot:.205,rTop:.18},{len:.52,rBot:.175,rTop:.145}],curls:[.15,.24,.18]},{basePos:new y(-.26,1.08,.02),rotZ:.02,segments:[{len:1.06,rBot:.245,rTop:.22},{len:.74,rBot:.215,rTop:.185},{len:.56,rBot:.18,rTop:.15}],curls:[.14,.22,.18]},{basePos:new y(.32,1,.01),rotZ:-.06,segments:[{len:.96,rBot:.23,rTop:.205},{len:.68,rBot:.2,rTop:.175},{len:.52,rBot:.17,rTop:.14}],curls:[.18,.26,.2]},{basePos:new y(.84,.78,-.02),rotZ:-.18,segments:[{len:.74,rBot:.2,rTop:.18},{len:.52,rBot:.175,rTop:.155},{len:.44,rBot:.15,rTop:.125}],curls:[.22,.28,.22]}];g([new y(-.46,-4,.12),new y(-.48,-2.4,.12),new y(-.56,-1.15,.14),new y(-.32,-.15,.16),new y(.18,.08,.16),new y(.64,-.28,.14),new y(.56,-1.35,.12),new y(.46,-2.5,.1),new y(.44,-4,.08)],.082,!0),g([new y(-.5,-1.35,-.06),new y(-.15,-.58,-.05),new y(.32,-.54,-.05),new y(.58,-1.18,-.06)],.056,!0),g([new y(-.24,-4,-.18),new y(-.34,-2.1,-.18),new y(-.45,-.65,-.22),new y(.05,.12,-.22),new y(.54,-.55,-.2),new y(.32,-2.1,-.18),new y(.26,-4,-.16)],.068,!1),m.forEach(C=>{const A=v(C),T=new y(C.basePos.x*.42,-.15,.14);[-.075,.075].forEach(P=>{const N=[T.clone()];A.forEach((B,H)=>{const Z=1-H/A.length*.6;N.push(B.clone().add(new y(P*Z,0,.03)))}),g(N,.036,!0)});const b=[new y(C.basePos.x*.45,-.2,-.18)];A.forEach(P=>b.push(P.clone().add(new y(0,0,-.08)))),g(b,.028,!1);const w=A[A.length-1],M=new Te(new Se({map:i.glowTex,color:"#ff6e70",transparent:!0,blending:Nt,depthWrite:!1,opacity:.48}));M.position.copy(w),M.scale.set(.45,.45,1),e.add(M)}),Th(e,n);const p=Ie(919),S=new Float32Array(720);for(let C=0;C<240;C++)S[C*3]=(p()-.5)*6.5,S[C*3+1]=(p()-.5)*7.5,S[C*3+2]=(p()-.5)*4;const _=new $t;_.setAttribute("position",new qt(S,3));const x=new tn({size:.1,map:i.glowTex,color:"#ff968a",transparent:!0,opacity:.3,blending:Nt,depthWrite:!1});return t.add(new ke(_,x)),{group:t,anchorToNext:new y(-.62,1.38,.46),scaleRatioToNext:.068,update(C,A){e.rotation.y=.14+Math.sin(C*.35)*.14;const T=1+Math.pow(Math.max(0,Math.sin(C*3.8)),4)*.02+A*.06;e.scale.setScalar(T),Ae(t,A,C)}}}function Tv(i){const t=new At,e=Ie(808),n=new ze(22,22,88,88);n.rotateX(-Math.PI/2);const s=n.attributes.position,r=new Float32Array(s.count*3),o=new ht("#111826"),a=new ht("#3d2f2b"),c=new ht;for(let D=0;D<s.count;D++){const it=s.getX(D),vt=s.getZ(D),_t=Math.sqrt(it*it+vt*vt),St=Math.exp(-_t*_t*.1)*1.9-1.9,Ot=Math.sin(St*8.5)*.05,Vt=(Ke(it*.58+3.1,0,vt*.58-1.4,4)-.5)*.88*Math.min(1,_t*.36);s.setY(D,St+Ot+Vt);const Ut=Math.exp(-_t*_t*.24);c.copy(o).lerp(a,Ut*.78),r[D*3]=c.r,r[D*3+1]=c.g,r[D*3+2]=c.b}n.setAttribute("color",new qt(r,3)),n.computeVertexNormals();const l=new Pe({vertexColors:!0,bumpMap:i.organicBumpTex,bumpScale:.08,roughness:.9,metalness:.06});Eh(l,6.5,10.6);const h=new O(n,l);h.renderOrder=-2,t.add(h);const u=new At;u.position.set(-.34,-.04,.06),u.rotation.y=.28,t.add(u);const d=new Zt({color:"#2c3d59",emissive:"#1e1614",emissiveIntensity:.22,bumpMap:i.organicBumpTex,bumpScale:.018,roughness:.62,metalness:.08,clearcoat:.15}),f=new Pe({color:"#9c4534",emissive:"#2e100a",emissiveIntensity:.25,bumpMap:i.organicBumpTex,bumpScale:.025,roughness:.86}),g=new Pe({color:"#1b2333",roughness:.78}),v=new Zt({color:"#3d281c",roughness:.44,metalness:.14,clearcoat:.35}),m=new Zt({color:"#d4a68c",emissive:"#382218",emissiveIntensity:.26,roughness:.46,clearcoat:.12}),p=new Pe({color:"#1d161b",roughness:.68}),S=new Zt({color:"#e6b263",roughness:.18,metalness:.94,clearcoat:.85}),_=[new st(.195,.72),new st(.188,.86),new st(.172,1.04),new st(.218,1.28),new st(.242,1.44),new st(.12,1.52),new st(.098,1.59)],x=new An(_,36),C=x.attributes.position;for(let D=0;D<C.count;D++){const it=C.getX(D),vt=C.getY(D),_t=C.getZ(D),St=Math.atan2(_t,it),Ot=1+Math.sin(St*6)*.022*Math.max(0,(1.15-vt)/.45);C.setXYZ(D,it*1.06*Ot,vt,_t*.66*Ot)}x.computeVertexNormals(),u.add(new O(x,d));const A=new O(new xn(.016,.76,.012),S);A.position.set(0,1.12,.145),u.add(A),[-.12,.12].forEach(D=>{const it=new le([new y(D,1.45,-.14),new y(D*1.05,1.47,.04),new y(D*1.02,1.22,.14),new y(D*.96,1.02,.12)]);u.add(new O(new ge(it,16,.018,6,!1),v))});const T=new O(new Be(.176,.02,8,28),v);T.rotation.x=Math.PI/2,T.scale.set(1.06,.66,1),T.position.y=1.02;const b=new O(new xn(.052,.042,.02),S);b.position.set(0,1.02,.128),u.add(T,b);const w=new O(new Be(.102,.042,12,24),f);w.rotation.x=Math.PI/2+.14,w.position.set(0,1.52,.01),u.add(w);const M=new le([new y(-.08,1.5,-.06),new y(-.18,1.34,-.18),new y(-.28,1.15,-.34),new y(-.36,1.04,-.48)]),P=new O(new ge(M,20,.036,8,!1),f);P.scale.set(1.4,.65,1),u.add(P);const N=new uc;N.moveTo(-.13,-.2),N.quadraticCurveTo(-.16,0,-.12,.18),N.quadraticCurveTo(0,.24,.12,.18),N.quadraticCurveTo(.16,0,.13,-.2),N.quadraticCurveTo(0,-.24,-.13,-.2);const B=new no(N,{depth:.12,bevelEnabled:!0,bevelThickness:.04,bevelSize:.035,bevelSegments:6});B.translate(0,0,-.06);const H=new O(B,v);H.position.set(0,1.24,-.21);const Z=new O(new Yn(.048,.24,8,14),f);Z.rotation.z=Math.PI/2,Z.position.set(0,1.49,-.21),u.add(H,Z);const Y=new O(new Kt(.048,.058,.12,16),m);Y.position.set(0,1.58,.01),u.add(Y);const W=new At;W.position.set(0,1.72,.02),W.rotation.set(-.14,-.06,0);const k=new O(new Dt(.116,32,28),m);k.scale.set(.86,1.09,.96);const ct=new O(new Dt(.074,24,18),m);ct.position.set(0,-.068,.036),ct.scale.set(.78,.88,.92);const lt=new Pe({color:"#1b1418",roughness:.72}),xt=new Zt({color:"#f8fafc",emissive:"#38404d",emissiveIntensity:.22,roughness:.12,clearcoat:1}),Rt=new Zt({color:"#3b6b94",emissive:"#102438",emissiveIntensity:.25,roughness:.1,clearcoat:1}),kt=new re({color:"#090b10"}),F=new re({color:"#ffffff"}),U=new Pe({color:"#a85f52",emissive:"#361612",emissiveIntensity:.2,roughness:.42}),z=new Zt({color:"#c49276",emissive:"#301c13",emissiveIntensity:.24,roughness:.48});[-1,1].forEach(D=>{const it=D*.037,vt=.012,_t=.095,St=new O(new Dt(.017,16,14),xt);St.position.set(it,vt,_t),St.scale.set(1.05,.86,.72),W.add(St);const Ot=new O(new Dt(.011,14,12),Rt);Ot.position.set(it,vt,_t+.0085),Ot.scale.set(1,1,.5),W.add(Ot);const Vt=new O(new Dt(.0062,12,10),kt);Vt.position.set(it,vt,_t+.012),Vt.scale.set(1,1,.45),W.add(Vt);const Ut=new O(new Dt(.0028,8,8),F);Ut.position.set(it+.004,vt+.004,_t+.0145),W.add(Ut);const ee=new le([new y(it-.018,vt+.004,_t+.006),new y(it,vt+.014,_t+.012),new y(it+.018,vt+.004,_t+.006)]);W.add(new O(new ge(ee,10,.0032,6,!1),lt));const oe=new le([new y(it-D*.02,vt+.028,_t+.008),new y(it+D*.002,vt+.036,_t+.011),new y(it+D*.024,vt+.025,_t+.002)]);W.add(new O(new ge(oe,10,.0048,6,!1),lt));const Me=new O(new Be(.018,.0065,8,14),z);Me.position.set(D*.098,-.005,-.005),Me.rotation.y=D*1.25,Me.scale.set(.75,1.35,.8),W.add(Me)});const V=new O(new Kt(.0085,.0145,.044,12),z);V.position.set(0,-.006,.112),V.rotation.x=-.34;const J=new O(new Dt(.0145,14,12),m);J.position.set(0,-.025,.123),J.scale.set(1.05,.85,.95),[-1,1].forEach(D=>{const it=new O(new Dt(.0085,10,10),z);it.position.set(D*.011,-.029,.114),W.add(it)}),W.add(V,J);const at=new le([new y(-.026,-.056,.094),new y(-.01,-.052,.106),new y(0,-.054,.107),new y(.01,-.052,.106),new y(.026,-.056,.094)]),dt=new le([new y(-.024,-.058,.094),new y(0,-.065,.106),new y(.024,-.058,.094)]);W.add(new O(new ge(at,14,.0052,6,!1),U)),W.add(new O(new ge(dt,14,.0062,6,!1),U));const wt=new O(new Dt(.121,24,18,0,Math.PI*2,0,Math.PI*.56),p);wt.position.set(0,.022,-.018),wt.rotation.x=-.32;for(let D=-2;D<=2;D++){const it=new le([new y(D*.032,.1,.04),new y(D*.046,.085,-.065),new y(D*.04,.008,-.128)]);W.add(new O(new ge(it,12,.024,6,!1),p))}W.add(k,ct,wt),u.add(W);const Lt=new An([new st(.064,-.42),new st(.076,-.22),new st(.092,-.04),new st(.084,0)],18),Ft=new An([new st(.046,-.4),new st(.056,-.24),new st(.068,-.12),new st(.062,0)],18);function L(D,it,vt){const _t=new At;_t.position.set(D*.105,.84,0),_t.rotation.x=it,_t.add(new O(Lt,g));const St=new At;St.position.y=-.42,St.rotation.x=vt,St.add(new O(new Dt(.064,14,12),g)),St.add(new O(Ft,g));const Ot=new At;Ot.position.set(0,-.41,.02),Ot.rotation.x=-(it+vt);const Vt=new O(new Kt(.054,.06,.11,16),v),Ut=new O(new Dt(.054,14,12),v);Ut.position.set(0,-.04,-.01);const ee=new O(new Yn(.048,.11,8,14),v);ee.rotation.x=Math.PI/2,ee.scale.set(1.05,1,.78),ee.position.set(0,-.052,.065),Ot.add(Vt,Ut,ee),St.add(Ot),_t.add(St),u.add(_t)}L(-1,.06,.04),L(1,-.28,.42);const Ht=new An([new st(.054,-.32),new st(.064,-.16),new st(.072,0)],16),$=new An([new st(.042,-.27),new st(.054,-.1),new st(.056,0)],16);function ut(){const D=new At,it=new O(new Dt(.045,14,12),m);return it.scale.set(.95,1.12,.42),D.add(it),[[-.042,.01,.65,.048],[-.028,.052,.14,.062],[-.008,.058,.03,.068],[.014,.054,-.06,.062],[.032,.044,-.18,.05]].forEach(([_t,St,Ot,Vt])=>{const Ut=new O(new Yn(.009,Vt,4,8),m);Ut.position.set(_t,St+Vt*.35,.004),Ut.rotation.set(.18,0,Ot),D.add(Ut)}),D}const tt=new At;tt.position.set(-.245,1.43,0);const yt=new y(0,-1,0),rt=new qn().setFromUnitVectors(yt,new y(-.8,.02,.42).normalize());tt.quaternion.copy(rt),tt.add(new O(new Dt(.075,16,14),d)),tt.add(new O(Ht,d));const I=new At;I.position.y=-.32;const E=new qn().setFromUnitVectors(yt,new y(-.16,.97,.16).normalize());I.quaternion.copy(rt).invert().multiply(E),I.add(new O(new Dt(.056,14,12),d)),I.add(new O($,d));const X=new At;X.position.set(0,-.31,.01),X.quaternion.copy(E).invert().multiply(new qn().setFromEuler(new Qe(.08,-.14,.06))),X.add(ut());const et=new Te(new Se({map:i.glowTex,color:"#ffbe8a",transparent:!0,blending:Nt,depthWrite:!1,opacity:.24}));et.scale.set(.32,.32,1),X.add(et),I.add(X),tt.add(I),u.add(tt);const ot=new At;ot.position.set(.235,1.43,0),ot.rotation.set(-.56,0,-.2),ot.add(new O(new Dt(.074,16,14),d)),ot.add(new O(Ht,d));const j=new At;j.position.y=-.32,j.rotation.x=-.68,j.add(new O(new Dt(.056,14,12),d)),j.add(new O($,d));const gt=ut();gt.position.y=-.3,gt.rotation.x=Math.PI*.6,j.add(gt),ot.add(j),u.add(ot);const pt=new At;pt.position.set(.44,-.02,.24),t.add(pt);const Mt=new Zt({color:"#262f3d",roughness:.32,metalness:.85,clearcoat:.5}),Xt=new Zt({color:"#eff4fc",roughness:.16,metalness:.28,clearcoat:1}),mt=new Zt({color:"#45b8ff",emissive:"#0c3a66",emissiveIntensity:.45,roughness:.04,metalness:.2,clearcoat:1});for(let D=0;D<3;D++){const it=D/3*Math.PI*2+.4,vt=new O(new Kt(.02,.013,1.38,10),Mt);vt.position.set(Math.cos(it)*.24,.62,Math.sin(it)*.24),vt.rotation.set(-Math.sin(it)*.34,0,Math.cos(it)*.34),pt.add(vt)}const Tt=new O(new Kt(.18,.16,.02,16),Mt);Tt.position.y=.56,pt.add(Tt);const Bt=new O(new Kt(.065,.08,.16,16),Mt);Bt.position.y=1.24,pt.add(Bt);const zt=new O(new Kt(.012,.012,.42,8),Mt);zt.position.set(.12,1.12,-.08),zt.rotation.z=-.65;const Ct=new O(new Kt(.055,.055,.05,16),S);Ct.position.set(.2,1.04,-.08),Ct.rotation.z=-.65,pt.add(zt,Ct);const Jt=new At;Jt.position.y=1.32,Jt.rotation.set(-.62,-.35,0);const Gt=new O(new Kt(.072,.058,1.12,24),Xt);Gt.rotation.x=Math.PI/2;const te=new O(new Kt(.086,.076,.28,24),Xt);te.rotation.x=Math.PI/2,te.position.z=-.64;const G=new O(new Ti(.076,24),mt);G.position.z=-.76,G.rotation.y=Math.PI;const bt=new O(new Be(.075,.012,8,24),S);bt.position.z=-.48;const nt=new O(new Be(.068,.012,8,24),S);nt.position.z=.25;const ft=new O(new Kt(.022,.018,.36,12),Mt);ft.rotation.x=Math.PI/2,ft.position.set(.085,.075,.1);const Et=new O(new Kt(.034,.042,.18,14),S);Et.rotation.x=Math.PI/2,Et.position.z=.62;const Pt=new O(new Kt(.02,.024,.14,14),Mt);Pt.position.set(0,.07,.68),Pt.rotation.x=.35,Jt.add(Gt,te,G,bt,nt,ft,Et,Pt),pt.add(Jt);const Yt=new At;Yt.position.set(-1.05,.02,.48),Yt.add(new O(new Kt(.085,.095,.06,16),S));const _e=new O(new Kt(.065,.068,.16,16),new re({color:"#ffe2a6"}));_e.position.y=.11;const De=new O(new Gn(.095,.07,16),S);De.position.y=.22,Yt.add(_e,De),t.add(Yt);const se=new is("#ffaa58",5.8,9.5,1.4);se.position.set(-1.02,.42,.65),t.add(se);const Xe=new is("#6eb8ff",4.2,10,1.4);Xe.position.set(1.6,2.4,-1.5),t.add(Xe);const en=new is("#ffe0c2",2.4,5.5,1.5);en.position.set(-.25,1.85,1.35),t.add(en);const li=new Te(new Se({map:i.glowTex,color:"#ffae5c",transparent:!0,blending:Nt,depthWrite:!1,opacity:.78}));li.position.set(-1.05,.16,.48),li.scale.set(1.85,1.85,1),t.add(li);const Ri=new O(new Pn(1.26,1.29,64),new re({color:"#ffd29c",transparent:!0,opacity:.22,side:de,depthWrite:!1}));Ri.rotation.x=-Math.PI/2,Ri.position.y=.02,t.add(Ri);const qe=new y(.27,-.92,-.27).normalize(),hi=[],Pi=[],Zs=["#ffffff","#cfe0ff","#ffe2c2"].map(D=>new ht(D)),Ne=new y;for(;hi.length<2600*3;)Ne.set(e()-.5,e()-.5,e()-.5),!(Ne.lengthSq()>.25)&&(Ne.normalize(),Ne.addScaledVector(qe,-Ne.dot(qe)+(e()+e()+e()-1.5)*.24).normalize(),!(Ne.y<.02)&&(hi.push(Ne.x*42,Ne.y*42,Ne.z*42),Zs[Math.floor(e()*3)].clone().multiplyScalar(.25+Math.pow(e(),3)*1.4).toArray(Pi,Pi.length)));const Ii=new $t;Ii.setAttribute("position",new jt(hi,3)),Ii.setAttribute("color",new jt(Pi,3));const ui=new ke(Ii,new tn({size:.3,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.9,blending:Nt,depthWrite:!1,fog:!1}));ui.renderOrder=-3,t.add(ui);const ms=new y(1,0,0).addScaledVector(qe,-qe.x).normalize(),js=new y().crossVectors(qe,ms).normalize(),$s=[],Js=[];for(let D=0;D<64;D++){const it=D/64*Math.PI*2;Ne.copy(ms).multiplyScalar(Math.cos(it)).addScaledVector(js,Math.sin(it));const vt=Math.max(0,1-Ne.distanceTo(new y(.12,.24,-.96))/.9),_t=8+e()*6+vt*5,St=Ne.clone().addScaledVector(qe,(e()-.5)*.09).normalize().multiplyScalar(40);$s.push({pos:St,w:_t,h:_t*.8,cor:vt>.3?D%2?"#ffd9ac":"#e7b7c4":D%2?"#86a5ee":"#b3a4ea",op:.2+vt*.34,rot:e()*6.28}),Js.push({pos:Ne.clone().addScaledVector(qe,(e()-.5)*.05).normalize().multiplyScalar(39),w:_t*.62,h:_t*.3,cor:"#05060d",op:.75,rot:.32+(e()-.5)*.5})}const Ks=ii(73,256),Qs=vn($s,Ks),tr=vn(Js,Ks,{blending:Hn});Qs.renderOrder=-5,tr.renderOrder=-4,t.add(Qs,tr);const er=60,R=new Float32Array(er*3);for(let D=0;D<er;D++)R[D*3]=(e()-.5)*10,R[D*3+1]=e()*4.4,R[D*3+2]=(e()-.5)*10;const q=new $t;q.setAttribute("position",new qt(R,3));const K=new tn({size:.1,map:i.glowTex,color:"#ffd89e",transparent:!0,opacity:.62,blending:Nt,depthWrite:!1}),Q=new ke(q,K);return t.add(Q),{group:t,anchorToNext:new y(0,.15,-2.2),scaleRatioToNext:.14,getIncomingAnchor(D){X.getWorldPosition(D),t.worldToLocal(D)},update(D,it){Q.rotation.y=D*.05,Q.position.y=Math.sin(D*.8)*.14;const vt=Math.sin(D*1.15);u.scale.y=1+vt*.003,u.rotation.z=Math.sin(D*.31)*.008,W.rotation.set(-.2+Math.sin(D*.23)*.05,-.12+Math.sin(D*.17+1)*.16,0),tt.quaternion.copy(rt),tt.rotateZ(Math.sin(D*.62)*.035+vt*.01),P.rotation.y=Math.sin(D*2.4)*.08,P.rotation.z=Math.cos(D*1.9)*.05,li.scale.setScalar(1.8+Math.sin(D*5.6)*.12),se.intensity=5.4+Math.sin(D*6.2)*.45,Xe.intensity=4.2,en.intensity=2.4,Ae(t,it,D)}}}function Ev(i){const t=new At,e=Ie(1103),n=21,s=112,r=new ze(n,n,s,s);r.rotateX(-Math.PI/2);const o=r.attributes.position,a=new Float32Array(o.count*3),c=new ht("#091b2e"),l=new ht("#1a3a2b"),h=new ht("#3b4454"),u=new ht("#93a8c4"),d=new ht,f=[],g=[];for(let F=0;F<o.count;F++){const U=o.getX(F),z=o.getZ(F),V=Math.hypot(U,z),J=Math.sqrt(U*U*.72+z*z*1.05),at=z>.4?Math.max(.14,1-Math.min(1,(z-.4)/4.2)):1,dt=Math.min(1,Math.pow(J/4.4,1.75))*at,wt=Ke(U*.22+4.2,.5,z*.22-2.1,5),Lt=Ke(U*.52-1.7,1.1,z*.52+3.3,3),Ft=Math.pow(1-Math.abs(wt*2-1),1.8),L=Math.pow(1-Math.abs(Lt*2-1),1.6),Ht=Math.max(0,1-Math.pow(V/10.2,4.2)),$=(-1.15+dt*(1.85+Ft*3.6+L*1.35))*Ht-(1-Ht)*1.4;o.setY(F,$),$<-.58?d.copy(c):$<.72?(d.copy(l).lerp(h,Math.max(0,($+.2)*.58)),$>-.46&&$<.56&&Ht>.45&&e()<.11&&f.length<340&&f.push(new y(U,$,z)),$>-.52&&$<-.18&&z>-.6&&z<3&&Math.abs(U)<3.4&&e()<.035&&g.length<10&&g.push(new y(U,$,z))):$<1.75?d.copy(h).lerp(u,Math.max(0,($-1.05)/.7)):d.copy(u),a[F*3]=d.r,a[F*3+1]=d.g,a[F*3+2]=d.b}r.setAttribute("color",new qt(a,3)),r.computeVertexNormals();const v=r.attributes.normal,m=new ht("#ffb98a"),p=new ht("#5f7eb0");for(let F=0;F<o.count;F++){const U=Math.min(1,Math.max(0,(o.getY(F)-.5)/1.6));if(!U)continue;const z=v.getX(F)*.86+v.getY(F)*.12+v.getZ(F)*.5;d.setRGB(a[F*3],a[F*3+1],a[F*3+2]),z>.15?d.lerp(m,Math.min(1,(z-.15)*1.5)*U*.75):d.lerp(p,Math.min(1,(.15-z)*1.3)*U*.7),d.toArray(a,F*3)}const S=new Pe({vertexColors:!0,bumpMap:i.organicBumpTex,bumpScale:.06,roughness:.84,metalness:.06});Eh(S,7.4,10.2);const _=new O(r,S);_.renderOrder=-2,t.add(_);const x=new O(new Ti(3.4,64),qg());x.rotation.x=-Math.PI/2,x.position.y=-.6,t.add(x);const C=new le([new y(-1.8,1.35,-5.2),new y(-1.1,.45,-3.8),new y(-.6,-.25,-2.5),new y(-.2,-.56,-1.4)]),A=new Zt({color:"#2b78a8",emissive:"#0c2f4a",emissiveIntensity:.35,roughness:.1,metalness:.25,clearcoat:1});t.add(new O(new ge(C,24,.11,6,!1),A));const T=new Kt(.025,.038,.2,5);T.translate(0,.1,0);const b=new Gn(.15,.28,7);b.translate(0,.25,0);const w=new Gn(.115,.24,7);w.translate(0,.39,0);const M=new Gn(.075,.18,7);M.translate(0,.51,0);const P=new Pe({color:"#3b291e",roughness:.95}),N=new Pe({color:"#12332a",roughness:.85,flatShading:!0}),B=new Pe({color:"#1a4636",roughness:.85,flatShading:!0}),H=new kn(T,P,f.length),Z=new kn(b,N,f.length),Y=new kn(w,N,f.length),W=new kn(M,B,f.length),k=new ye;f.forEach((F,U)=>{k.position.copy(F);const z=.62+e()*.65;k.scale.set(z,z*(.9+e()*.35),z),k.rotation.y=e()*Math.PI*2,k.updateMatrix(),H.setMatrixAt(U,k.matrix),Z.setMatrixAt(U,k.matrix),Y.setMatrixAt(U,k.matrix),W.setMatrixAt(U,k.matrix)}),t.add(H,Z,Y,W);const ct=new Pe({color:"#452e20",roughness:.88}),lt=new Pe({color:"#cbd8e8",roughness:.8}),xt=new re({color:"#ffd485"});g.forEach(F=>{const U=new At;U.position.set(F.x,F.y+.04,F.z),U.rotation.y=e()*Math.PI*2;const z=new O(new xn(.16,.1,.2),ct);z.position.y=.05;const V=new O(new Gn(.16,.14,4),lt);V.rotation.y=Math.PI/4,V.position.y=.16;const J=new O(new ze(.06,.05),xt);J.position.set(0,.055,.105);const at=new Te(new Se({map:i.glowTex,color:"#ffbe66",transparent:!0,blending:Nt,depthWrite:!1,opacity:.72}));at.position.set(0,.08,.12),at.scale.set(.42,.42,1),U.add(z,V,J,at),t.add(U)});const Rt=[];for(let F=0;F<46;F++){const U=F/46*Math.PI*2+e()*.3,z=7.4+e()*2.6,V=3.6+e()*3.4;Rt.push({pos:new y(Math.cos(U)*z,-.9+e()*.9,Math.sin(U)*z),w:V,h:V*.42,cor:F%3?"#8fa9cc":"#d3b7ac",op:.42,giro:(e()-.5)*.02})}for(let F=0;F<12;F++){const U=2.2+e()*2.4;Rt.push({pos:new y((e()-.5)*7,-.1+e()*.8,(e()-.6)*6),w:U,h:U*.24,cor:"#b7c9e2",op:.2})}const kt=vn(Rt,ii(88,256),{blending:Hn});return kt.renderOrder=2,t.add(kt),{group:t,anchorToNext:new y(0,-1.98,0),scaleRatioToNext:.16,update(F,U){t.rotation.y=Math.sin(F*.14)*.26,kt.rotation.y=F*.025,Ae(t,U,F)}}}function Av(i){const t=new At,e=new At;e.position.set(0,-14.2,0),t.add(e);const n=new y(1.1,.35,.72).normalize(),s=xc(i.terra,n,.9),r=new At;r.rotation.copy(Mc),e.add(r);const o=new O(new Dt(12.12,96,72),s);r.add(o),e.add(new O(new Dt(12.62,72,56),_c(12.12/12.62,n)));function a(j,gt,pt){const Mt=new le(j),Xt=96,mt=14,Tt=[],Bt=[],zt=[];for(let Gt=0;Gt<=Xt;Gt++){const te=Gt/Xt,G=Mt.getPoint(te),bt=G.clone().sub(new y(0,-14.2,0)).normalize();for(let nt=0;nt<=mt;nt++){const ft=nt/mt,Et=G.clone().addScaledVector(bt,ft*gt);Tt.push(Et.x,Et.y,Et.z),Bt.push(te,ft)}}for(let Gt=0;Gt<Xt;Gt++)for(let te=0;te<mt;te++){const G=Gt*(mt+1)+te,bt=(Gt+1)*(mt+1)+te,nt=(Gt+1)*(mt+1)+(te+1),ft=Gt*(mt+1)+(te+1);zt.push(G,bt,ft,bt,nt,ft)}const Ct=new $t;Ct.setAttribute("position",new jt(Tt,3)),Ct.setAttribute("uv",new jt(Bt,2)),Ct.setIndex(zt),Ct.computeVertexNormals();const Jt=new O(Ct,Yg(pt));return Jt.renderOrder=4,Jt}t.add(a([new y(-7.4,-3.2,-1.6),new y(-4.2,-2.05,-.6),new y(-1.2,-1.55,-1.5),new y(2.2,-1.68,-.7),new y(5.6,-2.4,-1.9),new y(8,-3.6,-2.8)],2.55,0)),t.add(a([new y(-6.8,-3.1,-2.6),new y(-3,-1.95,-1.9),new y(.4,-1.52,-2.8),new y(3.6,-1.95,-1.8),new y(7,-3.25,-3.2)],2.9,2.1)),t.add(a([new y(-5.8,-2.75,-3.8),new y(-1.8,-1.75,-3.2),new y(1.8,-1.78,-4.1),new y(5.8,-2.9,-3.9)],3.1,4.3)),t.add(a([new y(-4.5,-2.15,-1.1),new y(-.6,-1.55,-.35),new y(3.2,-1.85,-1.25)],2.05,5.7));const c=new is("#52b4ff",3.8,9,1.4);c.position.set(0,-1.4,1.8),t.add(c);const l=new is("#fff4de",4.6,12,1.2);l.position.set(4.5,4.2,4.8),t.add(l);const h=new At;h.position.set(.05,1.15,1.8),h.rotation.set(.28,-.46,-.12),t.add(h);const u=kg(512),d=new Zt({map:u,bumpMap:u,bumpScale:.015,color:"#f2f6fc",roughness:.28,metalness:.56,clearcoat:.58}),f=new Zt({map:u,color:"#d4ddeb",roughness:.34,metalness:.72,clearcoat:.42}),g=new Zt({color:"#e6aa3e",roughness:.2,metalness:.96,clearcoat:.85}),v=new Pe({color:"#272f3d",roughness:.4,metalness:.84}),m=new Zt({color:"#bcc8db",roughness:.28,metalness:.9,clearcoat:.38}),p=Vg(512),S=new Zt({map:p,emissive:"#4d2d08",emissiveIntensity:.44,roughness:.14,metalness:.74,clearcoat:1,side:de}),_=6.6,x=new Kt(.018,.018,_,6);x.rotateZ(Math.PI/2),[[-.11,-.11],[-.11,.11],[.11,-.11],[.11,.11]].forEach(([j,gt])=>{const pt=new O(x,m);pt.position.set(0,j,gt),h.add(pt)});const C=22,A=_/C,T=new Kt(.01,.01,1,5),b=new kn(T,m,C*4),w=new ye,M=new y(0,1,0),P=new y,N=new y,B=new y;let H=0;for(let j=0;j<C;j++){const gt=-_/2+j*A,pt=gt+A,Mt=j%2===0?1:-1;[[[gt,-.11*Mt,.11],[pt,.11*Mt,.11]],[[gt,.11*Mt,-.11],[pt,-.11*Mt,-.11]],[[gt,.11,-.11*Mt],[pt,.11,.11*Mt]],[[gt,-.11,.11*Mt],[pt,-.11,-.11*Mt]]].forEach(([mt,Tt])=>{P.set(mt[0],mt[1],mt[2]),N.set(Tt[0],Tt[1],Tt[2]),B.copy(N).sub(P);const Bt=B.length();w.position.copy(P).add(N).multiplyScalar(.5),w.quaternion.setFromUnitVectors(M,B.normalize()),w.scale.set(1,Bt,1),w.updateMatrix(),b.setMatrixAt(H++,w.matrix)})}h.add(b);const Z=new O(new xn(.9,.28,.34),f);h.add(Z),[-1.55,1.55].forEach(j=>{const gt=new O(new Be(.2,.042,12,24),g);gt.rotation.y=Math.PI/2,gt.position.x=j;const pt=new O(new Kt(.16,.16,.24,16),v);pt.rotation.z=Math.PI/2,pt.position.x=j,h.add(gt,pt)});const Y=new O(new Kt(.24,.24,1.35,24),d);Y.rotation.x=Math.PI/2,Y.position.z=.45,h.add(Y);const W=new O(new Dt(.27,22,18),f);W.position.z=-.28;const k=new O(new Kt(.22,.24,.92,22),d);k.rotation.x=Math.PI/2,k.position.z=-.88;const ct=new O(new Kt(.21,.16,.82,22),f);ct.rotation.x=Math.PI/2,ct.position.z=-1.68,h.add(W,k,ct),[-.78,.78].forEach(j=>{const gt=new O(new ze(1.15,.3),S);gt.position.set(j,.08,-1.62),gt.rotation.x=Math.PI/2-.32,h.add(gt)}),[-1.25,-.45,.05,.65,1.05].forEach(j=>{const gt=new O(new Be(.252,.028,10,24),j<0?g:v);gt.position.z=j,h.add(gt)});const lt=new O(new Kt(.2,.2,.98,22),d);lt.rotation.z=Math.PI/2,lt.position.set(.68,0,.82);const xt=new O(new Kt(.21,.21,1.18,22),d);xt.rotation.z=Math.PI/2,xt.position.set(-.76,0,.82);const Rt=new O(new Kt(.15,.15,.42,18),f);Rt.position.set(-.62,.32,.82);const kt=new O(new xn(.68,.08,.34),m);kt.position.set(-1.58,-.02,.82),h.add(lt,xt,Rt,kt);const F=new O(new Kt(.15,.16,.32,20),d);F.rotation.x=Math.PI/2,F.position.z=1.38;const U=new O(new Gn(.15,.34,20),d);U.rotation.x=Math.PI/2,U.position.z=1.71;const z=new O(new Dt(.045,12,12),v);z.position.z=1.88;const V=new O(new Be(.155,.012,8,24),new re({color:"#69e4ff"}));V.position.z=1.22,h.add(F,U,z,V);const J=new O(new Kt(.11,.14,.48,16),v);J.rotation.x=Math.PI/2,J.position.z=-2.28,h.add(J);const at=new At;at.position.set(0,-.25,-.28);const dt=new O(new Dt(.15,18,12,0,Math.PI*2,0,Math.PI/2),new Zt({color:"#ffe5a8",emissive:"#ffaa44",emissiveIntensity:.78,roughness:.04,metalness:.2,clearcoat:1}));dt.rotation.x=Math.PI;const wt=new O(new Be(.155,.022,8,18),v);wt.rotation.x=Math.PI/2,at.add(dt,wt);for(let j=0;j<6;j++){const gt=new O(new Be(.154,.008,6,12,Math.PI*.5),v);gt.rotation.y=j/6*Math.PI*2,gt.rotation.z=Math.PI,at.add(gt)}h.add(at);const Lt=new O(new Kt(.16,.19,.52,18),f);Lt.rotation.z=Math.PI/2,Lt.position.set(.46,-.02,-.28),h.add(Lt),[[-.08,.18],[.08,.18],[-.08,-.18],[.08,-.18]].forEach(([j,gt])=>{const pt=new O(new Dt(.068,12,12),g);pt.position.set(.42,gt,-.28+j),h.add(pt)}),[-1.18,1.18].forEach(j=>{const gt=new O(new xn(.32,.22,.36),v);gt.position.set(j,.24,.08),h.add(gt)});const Ft=new O(new Kt(.15,.15,.24,16),g);Ft.position.set(1.18,.42,.08),h.add(Ft);const L=new le([new y(.22,.16,.25),new y(.52,.48,.45),new y(.74,.62,.64)]),Ht=new le([new y(.74,.62,.64),new y(.95,.44,.88),new y(1.08,.24,1.05)]);h.add(new O(new ge(L,14,.026,8,!1),d)),h.add(new O(new ge(Ht,14,.024,8,!1),d));const $=new O(new Dt(.045,12,12),g);$.position.set(.74,.62,.64),h.add($);const ut=new O(new Dt(.16,18,12,0,Math.PI*2,0,Math.PI*.42),d);ut.position.set(.32,.34,-.05),ut.rotation.set(.6,.4,.4),h.add(ut);const tt=new ze(.26,2.48),yt=new Kt(.018,.018,2.68,8),rt=new xn(.62,.028,.028),I=new Kt(.07,.07,.34,12);[-2.92,-2.14,2.14,2.92].forEach(j=>{const gt=new O(I,g);gt.position.set(j,0,0),h.add(gt),[-1,1].forEach(pt=>{const Mt=new At;Mt.position.set(j,pt*1.4,0),Mt.rotation.y=.28;const Xt=new O(tt,S);Xt.position.x=-.17;const mt=new O(tt,S);mt.position.x=.17;const Tt=new O(yt,m),Bt=new O(rt,m);Bt.position.y=pt*1.26;const zt=new O(rt,m);zt.position.y=-pt*1.24,Mt.add(Xt,mt,Tt,Bt,zt),h.add(Mt)})});const E=new Zt({color:"#f2f6ff",roughness:.22,metalness:.28,clearcoat:.7,side:de});[-1.08,-.82,.82,1.08].forEach(j=>{const gt=new O(new ze(.22,1.32),E);gt.position.set(j,.04,-.82),gt.rotation.x=Math.PI/2,h.add(gt)});const X=new Te(new Se({map:i.glowTex,color:"#ff5244",transparent:!0,blending:Nt,depthWrite:!1,opacity:.9}));X.position.set(-3.32,.16,0),X.scale.set(.42,.42,1);const et=new Te(new Se({map:i.glowTex,color:"#4cff94",transparent:!0,blending:Nt,depthWrite:!1,opacity:.9}));et.position.set(3.32,.16,0),et.scale.set(.42,.42,1),h.add(X,et);const ot=2.75/12.2;return{group:t,anchorToNext:new y(0,14.2*ot,0),scaleRatioToNext:ot,update(j,gt){o.rotation.y=i.giroTerra,s.uniforms.uNuvens.value=j*-.0011,h.position.y=1.15+Math.sin(j*.85)*.09,h.rotation.y=-.46+Math.sin(j*.28)*.08;const pt=Math.sin(j*4.8)>.35?.95:.12;X.material.opacity=pt,et.material.opacity=pt,c.intensity=3.8,l.intensity=4.6,Ae(t,gt,j)}}}function Cv(i){const t=new At,e=new At;e.rotation.copy(Mc),t.add(e);const n=new y(1.1,.35,.72).normalize(),s=xc(i.terra,n),r=new O(new Dt(2.75,96,72),s);e.add(r),t.add(new O(new Dt(2.92,72,56),_c(2.75/2.92,n)));const o=new O(new Be(3.32,.009,8,128),new re({color:"#a8d8ff",transparent:!0,opacity:.22,blending:Nt,depthWrite:!1}));o.rotation.set(Math.PI*.36,.25,.15),t.add(o);const a=new Te(new Se({map:i.glowTex,color:"#fff4d6",transparent:!0,blending:Nt,depthWrite:!1,opacity:.95}));return a.scale.set(.32,.32,1),o.add(a),{group:t,anchorToNext:new y(-2.6,0,0),scaleRatioToNext:1.08/2.75,update(c,l){r.rotation.y=i.giroTerra,s.uniforms.uNuvens.value=c*-.0011;const h=c*.65;a.position.set(Math.cos(h)*3.32,Math.sin(h)*3.32,0),Ae(t,l,c)}}}function Rv(i){const t=new At,e=new y(1.1,.35,.72).normalize(),n=new At;n.position.set(-2.6,0,0),t.add(n);const s=xc(i.terra,e),r=new O(new Dt(1.08,72,56),s),o=new At;o.rotation.copy(Mc),o.add(r),n.add(o),n.add(new O(new Dt(1.147,56,40),_c(1.08/1.147,e)));const a=6.2,c=new Be(a,.015,8,160);c.rotateX(Math.PI/2);const l=new re({color:"#9db8e0",transparent:!0,opacity:.26,blending:Nt,depthWrite:!1}),h=new O(c,l);h.position.copy(n.position),h.rotation.z=.09,t.add(h);const u=new At;u.position.copy(n.position),u.rotation.z=.09,t.add(u);const d=new O(new Dt(.33,44,44),new Pe({map:i.moonTex,bumpMap:i.moonTex,bumpScale:.018,roughness:.92,metalness:.02}));d.position.set(a,0,0),u.add(d);const f=new $t().setFromPoints([new y(1.1,0,0),new y(a-.35,0,0)]),g=new ls({color:"#ffd29c",transparent:!0,opacity:.18,blending:Nt});u.add(new oc(f,g));const v=new Te(new Se({map:i.glowTex,color:"#ffe0a8",transparent:!0,blending:Nt,depthWrite:!1,opacity:.95}));return v.scale.set(.42,.42,1),u.add(v),{group:t,anchorToNext:new y(3.15,0,.95),scaleRatioToNext:.16,update(m,p){r.rotation.y=i.giroTerra,s.uniforms.uNuvens.value=m*-.0011,u.rotation.y=-.35+m*.12,d.rotation.y=-u.rotation.y;const S=m/1.28%1;v.position.set(1.1+S*(a-1.45),0,0),Ae(t,p,m)}}}const Kr=.035;function Ah(i,t,e,n="#ffffff"){const s=new ze(t*2,t*2);return s.rotateX(-Math.PI/2),new O(s,new re({map:i,color:n,transparent:!0,opacity:e,blending:Nt,depthWrite:!1,side:de}))}function Ha(i,t,e="#cfe4ff"){const n=document.createElement("canvas");n.width=320,n.height=84;const s=n.getContext("2d");s.clearRect(0,0,n.width,n.height),s.font="500 26px Inter, system-ui, sans-serif",s.fillStyle="#f5f8ff",s.textAlign="center",s.shadowColor="rgba(0,0,0,0.85)",s.shadowBlur=8,s.fillText(i,160,34),t&&(s.font='400 18px "JetBrains Mono", monospace',s.fillStyle=e,s.fillText(t,160,62));const r=new dn(n);r.colorSpace=Re;const o=new Se({map:r,transparent:!0,opacity:.86,depthWrite:!1}),a=new Te(o);return a.scale.set(2.2,.58,1),a}function Ch({count:i=16e3,radius:t=6.2,arms:e=4,spin:n=2.9,randomness:s=.38,bulgeRatio:r=.16,thickness:o=.44,coreColor:a="#fff1d0",armColor:c="#6fb8ff",hiiColor:l="#ff7eb6",seed:h=1e3}){const u=Ie(h),d=new Float32Array(i*3),f=new Float32Array(i*3),g=new Float32Array(i),v=new Float32Array(i),m=new Float32Array(i),p=new ht(a),S=new ht("#ffd096"),_=new ht(c),x=new ht(l),C=new ht;for(let T=0;T<i;T++){const b=T<i*r;let w=0,M=0,P=0,N=0;if(b){const B=Math.pow(u(),1.8)*t*.25,H=u()*Math.PI*2,Z=Math.acos(2*u()-1);w=B*Math.sin(Z)*Math.cos(H)*1.32,M=B*Math.cos(Z)*.45,P=B*Math.sin(Z)*Math.sin(H)*.85,N=B/t,C.copy(p).lerp(S,u()*.55),g[T]=.13+u()*.22,v[T]=.08+(1-N)*.06}else{const B=(.1+Math.pow(u(),.72)*.9)*t;N=B/t;const Z=T%e/e*Math.PI*2,Y=Math.pow(N,.76)*n*Math.PI,W=(.14+N*s)*t*.24,k=(u()+u()-1)*W,ct=(u()+u()-1)*W,lt=(u()+u()-1)*o*(1-N*.72),xt=Z+Y;w=Math.cos(xt)*B+k,M=lt,P=Math.sin(xt)*B+ct,u()<.12&&N>.2&&N<.88?(C.copy(x).lerp(p,u()*.2),g[T]=.24+u()*.34):(C.copy(S).lerp(_,Math.min(1,Math.pow(N,.55)*1.25)),u()<.16&&C.lerp(p,.4),g[T]=.12+Math.pow(u(),2)*.28),v[T]=.035+(1-N)*.075}d[T*3]=w,d[T*3+1]=M,d[T*3+2]=P,f[T*3]=C.r,f[T*3+1]=C.g,f[T*3+2]=C.b,m[T]=u()*Math.PI*2}const A=new $t;return A.setAttribute("position",new qt(d,3)),A.setAttribute("color",new qt(f,3)),A.setAttribute("aSize",new qt(g,1)),A.setAttribute("aSpeed",new qt(v,1)),A.setAttribute("aPhase",new qt(m,1)),A}function Bs(i=128,t="spiral2"){const e=document.createElement("canvas");e.width=i,e.height=i;const n=e.getContext("2d"),s=n.createImageData(i,i),r=i/2;for(let a=0;a<i;a++)for(let c=0;c<i;c++){const l=(c-r)/r,h=(a-r)/r,u=Math.sqrt(l*l+h*h);if(u>1)continue;const d=Math.atan2(h,l);let f=0;const g=Math.exp(-u*u*14);if(t==="elliptical"){const m=Math.sqrt(l*l*.85+h*h*1.75);f=Math.exp(-m*3.4)*Math.max(0,1-u)}else{const m=t==="spiral4"?4:2,p=t==="spiral4"?Math.exp(-h*h*28)*Math.exp(-l*l*5)*.65:0,S=Math.pow(.5+.5*Math.cos(d*m-u*8.2),2.4),_=Math.exp(-u*2.4)*(.22+.78*S);f=Math.min(1,g*1.1+p+_*.88)*Math.max(0,1-u)}const v=(a*i+c)*4;s.data[v]=Math.round(Math.min(255,(.76+g*.24)*255)),s.data[v+1]=Math.round(Math.min(255,(.8+g*.2)*255)),s.data[v+2]=255,s.data[v+3]=Math.round(f*255)}n.putImageData(s,0,0);const o=new dn(e);return o.needsUpdate=!0,o}function Pv(i){const t=new At,e=Ie(1111),n=new O(new Dt(1.15,48,48),Zg());t.add(n);for(let F=0;F<4;F++){const U=F/4*Math.PI*2+.4,z=new le([new y(Math.cos(U)*1.1,-.2,Math.sin(U)*1.1),new y(Math.cos(U+.16)*1.68,.35*(F%2===0?1:-1),Math.sin(U+.16)*1.68),new y(Math.cos(U+.34)*1.1,.18,Math.sin(U+.34)*1.1)]);n.add(new O(new ge(z,32,.013,8,!1),jn("#ff7b29","#ffe194")))}const s=new Te(new Se({map:i.glowTex,color:"#ff9b3d",transparent:!0,blending:Nt,depthWrite:!1,opacity:.65}));s.scale.set(5.4,5.4,1),t.add(s);const r=[{dist:1.9,r:.11,speed:.72,phase:.6,tex:_i(["#75706b","#a8a29c","#57524e"],!1,1)},{dist:2.55,r:.17,speed:.52,phase:2.1,tex:_i(["#d4a66a","#ebd09e","#b57b3f"],!0,2),glow:"#f2c98a"},{dist:3.3,r:.19,speed:.38,phase:.3,isEarth:!0,glow:"#58b4ff"},{dist:4.1,r:.14,speed:.3,phase:4.4,tex:_i(["#a84628","#d97145","#6e2816"],!1,4)},{dist:5.85,r:.48,speed:.17,phase:1.4,tex:_i(["#c4956a","#ebd5b8","#9c623d","#d9b58d"],!0,5,256,128,!0),hasMoons:!0,glow:"#e0b07e"},{dist:7.45,r:.4,speed:.125,phase:3.7,tex:_i(["#d9c598","#f2e4c2","#b89f6e"],!0,6),hasRings:!0},{dist:8.95,r:.26,speed:.09,phase:5.1,tex:_i(["#7cd9e6","#a8eef5","#5eb6c7"],!0,7),hasThinRing:!0,glow:"#8ae8f2"},{dist:10.3,r:.25,speed:.068,phase:2.8,tex:_i(["#2b5ad9","#4f86f7","#1a3899"],!0,8),glow:"#4f86ff"}],o=Wg(256),a=[],c=[];let l=null;r.forEach(F=>{const U=new Pn(F.dist-.012,F.dist+.012,128);U.rotateX(-Math.PI/2);const z=new re({color:F.isEarth?"#6ec4ff":"#8598b8",transparent:!0,opacity:F.isEarth?.42:.18,side:de,blending:Nt,depthWrite:!1});t.add(new O(U,z));const V=new At;V.rotation.y=F.phase,V.userData.speed=F.speed,V.userData.fase=F.phase,t.add(V);const J=F.isEarth?new Pe({map:i.terra.dia,roughness:.6}):new Pe({map:F.tex,roughness:.72,metalness:.05}),at=new O(new Dt(F.r,28,28),J);if(at.position.x=F.dist,V.add(at),F.isEarth&&(l={pivot:V,dist:F.dist}),F.glow){const dt=new Te(new Se({map:i.glowTex,color:F.glow,transparent:!0,blending:Nt,depthWrite:!1,opacity:.34}));dt.scale.setScalar(F.r*3.4),at.add(dt)}if(F.hasMoons)for(let dt=0;dt<4;dt++){const wt=new At,Lt=new O(new Dt(.042,10,10),new Pe({color:dt===0?"#ffd27d":"#c8d0dc",roughness:.85}));Lt.position.x=F.r+.25+dt*.16,wt.rotation.y=dt*1.6,wt.userData.speed=1.8-dt*.3,wt.userData.fase=dt*1.6,wt.add(Lt),at.add(wt),c.push(wt)}if(F.hasRings){const dt=new Pn(F.r*1.38,F.r*2.48,72),wt=dt.attributes.position,Lt=dt.attributes.uv;for(let Ht=0;Ht<wt.count;Ht++){const $=wt.getX(Ht),ut=wt.getY(Ht),tt=Math.sqrt($*$+ut*ut);Lt.setXY(Ht,(tt-F.r*1.38)/(F.r*(2.48-1.38)),.5)}const Ft=new re({map:o,transparent:!0,opacity:.9,side:de,depthWrite:!1}),L=new O(dt,Ft);L.rotation.x=Math.PI/2-.46,at.add(L)}if(F.hasThinRing){const dt=new O(new Pn(F.r*1.5,F.r*1.72,48),new re({color:"#9ee8f5",transparent:!0,opacity:.32,side:de,depthWrite:!1}));dt.rotation.y=.2,at.add(dt)}a.push({pivot:V,mesh:at})});const h=1500,u=new Fs(.032,0),d=new Pe({color:"#8f877d",roughness:.9,flatShading:!0}),f=new kn(u,d,h),g=new ye;for(let F=0;F<h;F++){const U=4.65+e()*.72,z=e()*Math.PI*2,V=(e()-.5)*.34;g.position.set(Math.cos(z)*U,V,Math.sin(z)*U),g.rotation.set(e()*3,e()*3,e()*3);const J=.4+e()*1.45;g.scale.set(J,J*(.6+e()*.6),J),g.updateMatrix(),f.setMatrixAt(F,g.matrix)}t.add(f);const v=[];for(let F=0;F<=96;F++){const U=F/96*Math.PI*2;v.push(new y(Math.cos(U)*8.2-3.2,Math.sin(U)*1.6,Math.sin(U)*4.5))}const m=new ls({color:"#6ecfff",transparent:!0,opacity:.14,blending:Nt});t.add(new oc(new $t().setFromPoints(v),m));const p=new At;t.add(p);const S=new Pe({color:"#6b7280",roughness:.92,flatShading:!0}),_=new O(new Fs(.085,1),S);_.position.x=-.04;const x=new O(new Fs(.065,1),S);x.position.set(.055,.02,.01),p.add(_,x);const C=new Te(new Se({map:i.glowTex,color:"#ccf6ff",transparent:!0,blending:Nt,depthWrite:!1,opacity:.95}));C.scale.set(.92,.92,1),p.add(C);const A=920,T=new Float32Array(A*3),b=new Float32Array(A*3),w=[],M=new ht("#c8f4ff"),P=new ht("#2284e8"),N=new ht("#fff0c8"),B=new ht("#c97a32"),H=new ht;for(let F=0;F<A;F++){const U=F<460,z=e(),V=e(),J=e()*Math.PI*2;w.push({isIon:U,phase:z,spreadRad:V,spreadAng:J,speed:U?.85:.45})}const Z=new $t;Z.setAttribute("position",new qt(T,3)),Z.setAttribute("color",new qt(b,3));const Y=new tn({size:.22,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.72,blending:Nt,depthWrite:!1}),W=new ke(Z,Y);t.add(W);const k=new y,ct=new y,lt=new y,xt=new y,Rt=new y,kt=new y;return{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.16,getIncomingAnchor(F){if(l){const U=l.pivot.rotation.y;F.set(Math.cos(U)*l.dist+2.6*.16,0,-Math.sin(U)*l.dist)}else F.set(3.3+2.6*.16,0,0)},update(F,U){n.rotation.y=F*.1,f.rotation.y=F*.045,a.forEach(({pivot:at,mesh:dt})=>{at.rotation.y=at.userData.fase+F*.48*at.userData.speed,dt.rotation.y=F*.45}),c.forEach(at=>{at.rotation.y=at.userData.fase+F*.9*at.userData.speed});const z=F*.24+1.05;k.set(Math.cos(z)*8.2-3.2,Math.sin(z)*1.6,Math.sin(z)*4.5),ct.set(Math.cos(z-.04)*8.2-3.2,Math.sin(z-.04)*1.6,Math.sin(z-.04)*4.5),p.position.copy(k),_.rotation.y=F*1.2,lt.copy(k).normalize(),xt.copy(ct).sub(k).normalize(),Rt.set(0,1,0).cross(lt).normalize(),kt.copy(lt).cross(Rt).normalize();const V=Z.attributes.position.array,J=Z.attributes.color.array;for(let at=0;at<A;at++){const dt=w[at],wt=(dt.phase+F*dt.speed)%1,Lt=Math.pow(1-wt,1.35);if(dt.isIon){const Ft=wt*3.8,L=(.04+wt*.28)*Math.sqrt(dt.spreadRad),Ht=Math.cos(dt.spreadAng)*L,$=Math.sin(dt.spreadAng)*L;V[at*3]=k.x+lt.x*Ft+Rt.x*Ht+kt.x*$,V[at*3+1]=k.y+lt.y*Ft+Rt.y*Ht+kt.y*$,V[at*3+2]=k.z+lt.z*Ft+Rt.z*Ht+kt.z*$,H.copy(M).lerp(P,wt).multiplyScalar(Lt)}else{const Ft=wt*2.85,L=Math.min(.68,wt*.72),Ht=lt.x*(1-L)+xt.x*L,$=lt.y*(1-L)+xt.y*L,ut=lt.z*(1-L)+xt.z*L,tt=(.06+wt*.56)*Math.sqrt(dt.spreadRad),yt=Math.cos(dt.spreadAng)*tt,rt=Math.sin(dt.spreadAng)*tt;V[at*3]=k.x+Ht*Ft+Rt.x*yt+kt.x*rt,V[at*3+1]=k.y+$*Ft+Rt.y*yt+kt.y*rt,V[at*3+2]=k.z+ut*Ft+Rt.z*yt+kt.z*rt,H.copy(N).lerp(B,wt).multiplyScalar(Lt*.85)}J[at*3]=H.r,J[at*3+1]=H.g,J[at*3+2]=H.b}Z.attributes.position.needsUpdate=!0,Z.attributes.color.needsUpdate=!0,Ae(t,U,F)}}}function Iv(i){const t=new At,e=Ie(1616);[2.5,5,7.5].forEach((_,x)=>{const C=new Pn(_-.014,_+.014,128);C.rotateX(-Math.PI/2);const A=new re({color:"#6ea4eb",transparent:!0,opacity:.22-x*.04,blending:Nt,depthWrite:!1,side:de});t.add(new O(C,A))});const n=[];for(let _=0;_<8;_++){const x=_/8*Math.PI*2;n.push(new y(Math.cos(x)*.6,0,Math.sin(x)*.6)),n.push(new y(Math.cos(x)*7.8,0,Math.sin(x)*7.8))}const s=new ls({color:"#5685c7",transparent:!0,opacity:.12,blending:Nt});t.add(new Ra(new $t().setFromPoints(n),s));const r=[{name:"Sol",dist:"0 al · G2V",pos:[0,0,0],col:"#fff1b8",r:.16,halo:1.55,label:!0},{name:"Alfa Centauri",dist:"4,3 al · G2V+K1V",pos:[1.75,-.45,1.45],col:"#ffe099",r:.15,halo:1.45,label:!0,binary:!0},{name:"Estrela de Barnard",dist:"6,0 al · M4V",pos:[-2.15,.95,1.95],col:"#ff734a",r:.09,halo:.95,label:!0},{name:"Sírius A/B",dist:"8,6 al · A1V",pos:[3.3,-1.25,-2.9],col:"#bce6ff",r:.22,halo:2.25,label:!0},{name:"Epsilon Eridani",dist:"10,5 al · K2V",pos:[-4,-.82,-2.55],col:"#ffc67a",r:.12,halo:1.2,label:!1},{name:"Tau Ceti",dist:"11,9 al · G8V",pos:[-4.65,1.55,1.85],col:"#ffe6ad",r:.13,halo:1.25,label:!0},{name:"Procyon",dist:"11,5 al · F5IV",pos:[4.45,.65,-2.85],col:"#f2f7ff",r:.17,halo:1.55,label:!0},{name:"Altair",dist:"16,7 al · A7V",pos:[2.25,2.75,5.1],col:"#d4ecff",r:.18,halo:1.7,label:!0},{name:"Vega",dist:"25,0 al · A0V",pos:[-3.25,3.45,-5.4],col:"#a8d8ff",r:.21,halo:2,label:!0},{name:"Fomalhaut",dist:"25,1 al · A3V",pos:[5.5,-2.1,3.6],col:"#d9eeff",r:.17,halo:1.6,label:!1},{name:"Wolf 359",dist:"7,9 al · M6V",pos:[-1.45,-2.15,2.8],col:"#ff5d3d",r:.075,halo:.85,label:!1},{name:"61 Cygni",dist:"11,4 al · K5V",pos:[.85,2.85,-4.1],col:"#ffae66",r:.11,halo:1.15,label:!1}],o=[],a=new Pn(.06,.11,20);a.rotateX(-Math.PI/2);const c=new re({color:"#7ab4ff",transparent:!0,opacity:.45,side:de,blending:Nt,depthWrite:!1});r.forEach((_,x)=>{const C=new At;if(C.position.set(_.pos[0],_.pos[1],_.pos[2]),C.add(new O(new Dt(_.r,20,20),new re({color:_.col}))),_.binary){const T=new O(new Dt(_.r*.75,16,16),new re({color:"#ffbe78"}));T.position.set(.28,.08,-.14),C.add(T)}const A=new Te(new Se({map:i.diffractionTex,color:_.col,transparent:!0,blending:Nt,depthWrite:!1,opacity:.94}));if(A.scale.set(_.halo,_.halo,1),C.add(A),_.label){const T=Ha(_.name,_.dist,_.col);T.position.set(0,_.r+.56,0),C.add(T)}if(t.add(C),x>0){o.push(new y(_.pos[0],_.pos[1],_.pos[2])),o.push(new y(_.pos[0],0,_.pos[2]));const T=new O(a,c);T.position.set(_.pos[0],0,_.pos[2]),t.add(T)}});const l=new ls({color:"#7da8e6",transparent:!0,opacity:.28,blending:Nt});t.add(new Ra(new $t().setFromPoints(o),l));const h=2e3,u=new Float32Array(h*3),d=new Float32Array(h*3),f=[new ht("#ffffff"),new ht("#b5daff"),new ht("#ffe0b5"),new ht("#ffb58a")];for(let _=0;_<h;_++){const x=2.2+Math.pow(e(),.7)*10.2,C=e()*Math.PI*2,A=Math.acos(2*e()-1);u[_*3]=x*Math.sin(A)*Math.cos(C),u[_*3+1]=x*Math.cos(A)*.72,u[_*3+2]=x*Math.sin(A)*Math.sin(C);const T=f[Math.floor(e()*f.length)];d[_*3]=T.r,d[_*3+1]=T.g,d[_*3+2]=T.b}const g=new $t;g.setAttribute("position",new qt(u,3)),g.setAttribute("color",new qt(d,3));const v=new tn({size:.12,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.72,blending:Nt,depthWrite:!1});t.add(new ke(g,v));const m=ii(11,256),p=[],S=["#5494e8","#b854c9","#4cc9e8","#8a5cf0"];for(let _=0;_<16;_++){const x=_/16*Math.PI*2,C=6.4+e()*3.8,A=4.6+e()*3.6;p.push({pos:new y(Math.cos(x)*C,(e()-.5)*4.5,Math.sin(x)*C),w:A,h:A*.8,cor:S[_%4],op:.1,rot:e()*6.28,giro:(e()-.5)*.03})}return t.add(vn(p,m)),{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.22,update(_,x){t.rotation.y=_*.036,Ae(t,x,_)}}}function Dv(i){const t=new At,e=Ie(1212),n=ii(29,256),s=[],r=[],o=new y(-.25,.85,.3);[{x:-2.7,z:.5,topo:[-1.72,1.55,.7],larg:1.75,n:30},{x:-.2,z:.2,topo:[.1,.35,.5],larg:1.35,n:22},{x:2.2,z:-.1,topo:[1.15,-.15,.5],larg:1.7,n:22}].forEach(x=>{const C=new y(x.x,-4.4,x.z),A=new y(...x.topo);for(let T=0;T<x.n;T++){const b=T/(x.n-1),w=x.larg*(1.2-b*.78)*(.85+e()*.4),M=C.clone().lerp(A,Math.pow(b,.9));M.x+=Math.sin(b*5+x.x)*.28*(1-b)+(e()-.5)*.3*(1.1-b),s.push({pos:M,w:w*1.5,h:w*1.65,cor:T%3?"#1c0d18":"#2c1420",op:1,rot:e()*6.28});const P=o.clone().multiplyScalar(w*.36);P.x+=(e()<.5?-1:1)*w*.3,r.push({pos:M.clone().add(P),w:w*.95,h:w*.8,cor:b>.55?"#ffc08a":T%2?"#e0705f":"#4fb8c9",op:.16+b*b*.34,rot:e()*6.28})}});const a=vn(s,n,{blending:Hn});a.renderOrder=2;const c=vn(r,n);c.renderOrder=3,t.add(a,c),[{origin:new y(-1.72,1.68,.72),dir:new y(.55,.72,.25).normalize(),len:2.2},{origin:new y(.82,-.12,.52),dir:new y(-.62,.68,.3).normalize(),len:1.8}].forEach(x=>{const C=Math.atan2(x.dir.y,x.dir.x)-Math.PI/2,A=[[.16,1,"#8fe9ff",.9],[.42,.8,"#4aa8ff",.4]].map(([w,M,P,N])=>({pos:x.origin,w,h:x.len*2*M,cor:P,op:N,rot:C})),T=vn(A,i.glowTex);T.renderOrder=4,t.add(T);const b=new Te(new Se({map:i.diffractionTex,color:"#fff2cc",transparent:!0,blending:Nt,depthWrite:!1,opacity:.96}));b.position.copy(x.origin),b.scale.set(1.1,1.1,1),b.renderOrder=4,t.add(b)});const l=[ii(11,256),ii(29,256),ii(57,256)],h=["#e84a9b","#2ec4f5","#ff9b4a","#7c4dff","#ff5ea8","#3ce0c8"],u=[[],[],[]];for(let x=0;x<39;x++){const C=h[x%h.length],A=Math.pow(e(),.72)*6.4,T=e()*Math.PI*2,b=Math.acos(2*e()-1),w=3.6+e()*5.4;u[x%3].push({pos:new y(A*Math.sin(b)*Math.cos(T)*1.4,A*Math.cos(b)*.85,A*Math.sin(b)*Math.sin(T)-1.4),w,h:w*(.72+e()*.45),cor:C,op:.11+e()*.15,rot:e()*6.28,giro:(e()-.5)*.05})}u.forEach((x,C)=>t.add(vn(x,l[C])));const d=4e3,f=new Float32Array(d*3),g=new Float32Array(d*3),v=[new ht("#ffffff"),new ht("#9cd8ff"),new ht("#ffd9a8"),new ht("#ffb0de")];for(let x=0;x<d;x++){const C=Math.pow(e(),1.25)*9,A=e()*Math.PI*2,T=Math.acos(2*e()-1);f[x*3]=C*Math.sin(T)*Math.cos(A)*1.35,f[x*3+1]=C*Math.cos(T)*.88,f[x*3+2]=C*Math.sin(T)*Math.sin(A);const b=v[Math.floor(e()*v.length)];g[x*3]=b.r,g[x*3+1]=b.g,g[x*3+2]=b.b}const m=new $t;m.setAttribute("position",new qt(f,3)),m.setAttribute("color",new qt(g,3));const p=new tn({size:.13,map:i.glowTex,vertexColors:!0,transparent:!0,opacity:.85,blending:Nt,depthWrite:!1});t.add(new ke(m,p));const S=[];for(let x=0;x<13;x++){const C=.5+Math.pow(e(),2)*1.5;S.push({pos:new y((e()-.5)*8.4,(e()-.25)*4.4,(e()-.6)*4),w:C,cor:["#b8e8ff","#ffe4be","#ffd0ee"][x%3],op:.95})}const _=vn(S,i.diffractionTex);return _.renderOrder=1,t.add(_),{group:t,anchorToNext:new y(2.8,.08,1.4),scaleRatioToNext:.16,update(x,C){t.rotation.y=Math.sin(x*.09)*.22,Ae(t,C,x)}}}function Lv(i){const t=new At,e=Ch({count:48e3,radius:6.9,arms:4,spin:2.9,randomness:.4,bulgeRatio:.17,thickness:.38,coreColor:"#fff3d6",armColor:"#69b4ff",hiiColor:"#ff70b8",seed:1313});t.add(new ke(e,so(i.glowTex,1.25,Kr)));const n=Ah(Ba({size:512,arms:4,spin:2.9,seed:13}),7.4,.85);t.add(n);const s=new Te(new Se({map:i.glowTex,color:"#ffcf8a",transparent:!0,blending:Nt,depthWrite:!1,opacity:.34}));s.scale.set(4.2,2.8,1),t.add(s);const r=Ie(1818);for(let a=0;a<18;a++){const c=new Te(new Se({map:i.glowTex,color:"#ffe4b8",transparent:!0,blending:Nt,depthWrite:!1,opacity:.45})),l=2+r()*5,h=r()*Math.PI*2,u=(r()-.5)*4.5;c.position.set(Math.cos(h)*l,u,Math.sin(h)*l);const d=.28+r()*.25;c.scale.set(d,d,1),t.add(c)}const o=new O(new Pn(.18,.24,32),new re({color:"#ffd29c",transparent:!0,opacity:.78,side:de,blending:Nt,depthWrite:!1}));return o.rotation.x=-Math.PI/2,o.position.set(2.8,.08,1.4),t.add(o),{group:t,anchorToNext:new y(-2.8,-.4,1.2),scaleRatioToNext:2.35/6.9,update(a,c){n.rotation.y=-a*Kr,o.scale.setScalar(1+Math.sin(a*3)*.16),Ae(t,c,a)}}}function Uv(i){const t=new At,e=Ie(1414),n=[],s=Ba({arms:4,spin:2.6,seed:5}),r=Ba({arms:2,spin:3.4,seed:9,arm:"#9cc4ff"});function o({pos:u,rot:d,count:f,radius:g,arms:v,spin:m,coreColor:p,armColor:S,hiiColor:_,seed:x,coreScale:C}){const A=new At;A.position.set(u[0],u[1],u[2]),A.rotation.set(d[0],d[1],d[2]);const T=Ch({count:f,radius:g,arms:v,spin:m,randomness:.36,bulgeRatio:.15,thickness:g*.075,coreColor:p,armColor:S,hiiColor:_,seed:x});A.add(new ke(T,so(i.glowTex,1.15,Kr)));const b=Ah(v>2?s:r,g*1.08,.9,f>1e3?"#ffffff":S);A.add(b),n.push(b);const w=new Te(new Se({map:i.glowTex,color:p,transparent:!0,blending:Nt,depthWrite:!1,opacity:.3}));return w.scale.set(C*.85,C*.58,1),A.add(w),t.add(A),A}o({pos:[-2.8,-.4,1.2],rot:[.35,.2,-.25],count:7500,radius:2.35,arms:4,spin:2.6,coreColor:"#ffe7be",armColor:"#6cb8ff",hiiColor:"#ff78b8",seed:1401,coreScale:2.1}),o({pos:[3.2,1.15,-1.6],rot:[.95,-.4,.52],count:10500,radius:3.4,arms:2,spin:3.4,coreColor:"#fff0cc",armColor:"#86c5ff",hiiColor:"#d98cff",seed:1402,coreScale:3}),o({pos:[4.8,-1.8,1.4],rot:[-.45,.6,.3],count:3800,radius:1.55,arms:3,spin:2.2,coreColor:"#e8f4ff",armColor:"#68b2ff",hiiColor:"#ff6eb4",seed:1403,coreScale:1.35}),[[-4.3,-1.5,2.2,.65,"#9ed4ff"],[-1.7,-1.65,2.5,.45,"#b6dcff"],[2.1,2.2,-2.2,.55,"#ffe0b3"],[4.4,2.1,-.9,.48,"#ffd4a3"],[-.4,2.5,-3.2,.72,"#a3beff"],[-5.2,1.9,-2.5,.62,"#d1b5ff"],[.5,-2.9,-2.6,.58,"#8ec9ff"],[6.1,.4,-3.5,.78,"#ffdba8"]].forEach(([u,d,f,g,v],m)=>{o({pos:[u,d,f],rot:[e()*2,e()*2,e()*2],count:680,radius:g,arms:2,spin:3.4,coreColor:v,armColor:v,hiiColor:"#ffffff",seed:1450+m,coreScale:g*1.6})});const a=new le([new y(-2.8,-.4,1.2),new y(.1,.8,.2),new y(3.2,1.15,-1.6)]),c=new Float32Array(340*3);for(let u=0;u<340;u++){const d=e(),f=a.getPoint(d),g=.35+Math.sin(d*Math.PI)*.45;c[u*3]=f.x+(e()-.5)*g,c[u*3+1]=f.y+(e()-.5)*g,c[u*3+2]=f.z+(e()-.5)*g}const l=new $t;l.setAttribute("position",new qt(c,3));const h=new tn({size:.085,map:i.glowTex,color:"#9bc4ff",transparent:!0,opacity:.32,blending:Nt,depthWrite:!1});return t.add(new ke(l,h)),{group:t,anchorToNext:new y(-3.8,1.2,1.6),scaleRatioToNext:.18,update(u,d){t.rotation.y=u*.032,n.forEach(f=>{f.rotation.y=-u*Kr}),Ae(t,d,u)}}}function Nv(i){const t=new At,e=Ie(2020),n=new y(.45,-.15,0),s=140,r=[],o=[],a=[],c=new ht("#ffe0a3"),l=new ht("#ff7b6b"),h=new ht("#66b5ff"),u=new ht("#b68cff"),d=new ht;for(let W=0;W<s;W++){const k=W%4,ct=k/4*Math.PI*2+(e()-.5)*1.15,lt=(e()-.5)*1.15,xt=5.4+e()*5.6,Rt=new y(Math.cos(ct)*Math.cos(lt)*xt,Math.sin(lt)*xt*.68,Math.sin(ct)*Math.cos(lt)*xt),kt=Rt.clone().lerp(n,.36).add(new y((e()-.5)*2.2,(e()-.5)*1.5,(e()-.5)*2.2)),F=Rt.clone().lerp(n,.72).add(new y((e()-.5)*1,(e()-.5)*.8,(e()-.5)*1)),U=n.clone().add(new y((e()-.5)*.45,(e()-.5)*.45,(e()-.5)*.45)),z=new le([Rt,kt,F,U]);r.push(z);const V=z.getPoints(24);for(let J=0;J<V.length-1;J++){const at=J/(V.length-1);o.push(V[J].x,V[J].y,V[J].z,V[J+1].x,V[J+1].y,V[J+1].z),d.copy(k%2===0?h:u).lerp(l,Math.min(1,at*1.35)).lerp(c,Math.max(0,(at-.55)*2.1)),a.push(d.r,d.g,d.b,d.r,d.g,d.b)}}const f=new $t;f.setAttribute("position",new jt(o,3)),f.setAttribute("color",new jt(a,3));const g=new ls({vertexColors:!0,transparent:!0,opacity:.44,blending:Nt});t.add(new Ra(f,g));const v=32e3,m=new Float32Array(v*3),p=new Float32Array(v*3),S=new Float32Array(v),_=new Float32Array(v),x=new Float32Array(v);for(let W=0;W<v;W++){const k=r[W%r.length],ct=Math.pow(e(),.88),lt=k.getPoint(ct),xt=(1-ct*.6)*.54;m[W*3]=lt.x+(e()-.5)*xt,m[W*3+1]=lt.y+(e()-.5)*xt,m[W*3+2]=lt.z+(e()-.5)*xt,d.copy(W%3===0?u:h).lerp(l,Math.min(1,ct*1.4)).lerp(c,Math.max(0,(ct-.55)*2.2)),p[W*3]=d.r,p[W*3+1]=d.g,p[W*3+2]=d.b,S[W]=.1+Math.pow(e(),1.9)*.24,_[W]=.01,x[W]=e()*Math.PI*2}const C=new $t;C.setAttribute("position",new qt(m,3)),C.setAttribute("color",new qt(p,3)),C.setAttribute("aSize",new qt(S,1)),C.setAttribute("aSpeed",new qt(_,1)),C.setAttribute("aPhase",new qt(x,1)),t.add(new ke(C,so(i.glowTex,1.32)));const A=Bs(128,"spiral2"),T=Bs(128,"elliptical"),b=["#ffe3b5","#9ed4ff","#d4b2ff","#ffbedc"],w=[[],[]];for(let W=0;W<110;W++){const k=.28+e()*.48;w[W%3===0?1:0].push({pos:r[W%r.length].getPoint(.12+e()*.78).add(new y((e()-.5)*.4,(e()-.5)*.4,(e()-.5)*.4)),rot:new Qe(e()*Math.PI,e()*Math.PI,e()*Math.PI),w:k,h:k*.75,cor:b[W%b.length]})}t.add(Ga(w[0],A,.78),Ga(w[1],T,.78));const M=new O(new Dt(10.8,36,36),hn("#161b42","#709eff",3.4,.025));M.scale.set(1.15,.78,1.05),t.add(M);const P=new Te(new Se({map:i.glowTex,color:"#ffc27a",transparent:!0,blending:Nt,depthWrite:!1,opacity:.48}));P.position.copy(n),P.scale.set(4.2,4.2,1),t.add(P);const N=new O(new Pn(.24,.31,32),new re({color:"#8ce0ff",transparent:!0,opacity:.82,side:de,blending:Nt,depthWrite:!1}));N.position.set(-3.8,1.2,1.6),t.add(N);const B=Ha("Grupo Local","Via Láctea · Andrômeda","#8ce0ff");B.position.set(-3.8,1.85,1.6),B.scale.set(2.8,.74,1),t.add(B);const H=Ha("Grande Atrator","Núcleo de Laniakea","#ffd29c");H.position.set(.45,.95,.4),H.scale.set(2.8,.74,1),t.add(H);const Z=[];for(let W=0;W<90;W++)Z.push({pos:new y,w:.2+e()*.2,cor:W%2===0?"#ffe0a8":"#a8d8ff",op:.85,curva:r[W%r.length],fase:e(),vel:.05+e()*.05});const Y=vn(Z,i.glowTex,{dinamico:!0});return t.add(Y),{group:t,anchorToNext:new y(0,0,0),scaleRatioToNext:.22,update(W,k){t.rotation.y=W*.026,N.lookAt(0,3.6,14.8);const ct=Y.geometry.attributes.iPos;Z.forEach((lt,xt)=>{const Rt=Math.pow((lt.fase+W*lt.vel)%1,1.6);lt.curva.getPoint(Rt,lt.pos).toArray(ct.array,xt*3)}),ct.needsUpdate=!0,Ae(t,k,W)}}}function Fv(i){const t=new At,e=Ie(1515),n=[new y(0,0,0)],s=Math.PI*(3-Math.sqrt(5));for(let b=1;b<56;b++){const w=1-b/55*2,M=Math.sqrt(Math.max(0,1-w*w)),P=s*b+(e()-.5)*.45,N=3.4+Math.pow(e(),.72)*9.6;n.push(new y(N*Math.cos(P)*M*1.12,N*w*.94,N*Math.sin(P)*M*1.12))}const r=[];for(let b=0;b<n.length;b++)for(let w=b+1;w<n.length;w++)if(n[b].distanceTo(n[w])<5.6&&r.length<165){const P=n[b].clone().add(n[w]).multiplyScalar(.5);P.add(new y((e()-.5)*1.5,(e()-.5)*1.5,(e()-.5)*1.5)),r.push({curve:new le([n[b],P,n[w]])})}const o=ii(91,128),a=["#634ee6","#3d76e8","#9c54e0","#d16eb8","#d99a5c"],c=[];for(let b=0;b<Math.min(r.length,95);b++){const w=r[b].curve;for(let M=1;M<=3;M++){const P=2.1+e()*1.9;c.push({pos:w.getPoint(M/4),w:P,cor:a[(b+M)%a.length],op:.085,rot:e()*6.28})}}t.add(vn(c,o));const l=38e3,h=new Float32Array(l*3),u=new Float32Array(l*3),d=new Float32Array(l),f=new Float32Array(l),g=new Float32Array(l),v=new ht("#ffe2ad"),m=new ht("#bc99ff"),p=new ht("#5cb0ff"),S=new ht("#f278ca"),_=new ht;for(let b=0;b<l;b++){const w=new y;if(b<l*.25){const M=n[b%n.length],P=Math.pow(e(),1.65)*1.6,N=e()*Math.PI*2,B=Math.acos(2*e()-1);w.set(M.x+P*Math.sin(B)*Math.cos(N),M.y+P*Math.cos(B),M.z+P*Math.sin(B)*Math.sin(N)),_.copy(v).lerp(m,e()*.48),d[b]=.14+e()*.26}else if(r.length>0){const M=r[b%r.length],P=e(),N=M.curve.getPoint(P),B=.22+Math.sin(P*Math.PI)*.62,H=Math.pow(e(),1.3)*B,Z=e()*Math.PI*2,Y=Math.acos(2*e()-1);w.set(N.x+H*Math.sin(Y)*Math.cos(Z),N.y+H*Math.cos(Y),N.z+H*Math.sin(Y)*Math.sin(Z)),e()<.14?_.copy(S):_.copy(m).lerp(p,e()),d[b]=.09+Math.pow(e(),1.9)*.22}h[b*3]=w.x,h[b*3+1]=w.y,h[b*3+2]=w.z,u[b*3]=_.r,u[b*3+1]=_.g,u[b*3+2]=_.b,f[b]=.007,g[b]=e()*Math.PI*2}const x=new $t;x.setAttribute("position",new qt(h,3)),x.setAttribute("color",new qt(u,3)),x.setAttribute("aSize",new qt(d,1)),x.setAttribute("aSpeed",new qt(f,1)),x.setAttribute("aPhase",new qt(g,1)),t.add(new ke(x,so(i.glowTex,1.08)));const C=[Bs(128,"spiral2"),Bs(128,"spiral4"),Bs(128,"elliptical")],A=["#ffe3b8","#a8d4ff","#d5b3ff","#ffd0e8","#ffffff"],T=[[],[],[]];for(let b=0;b<320;b++){let w;b<n.length?w=n[b].clone().add(new y((e()-.5)*.6,(e()-.5)*.6,(e()-.5)*.6)):w=r[b%r.length].curve.getPoint(.12+e()*.76).add(new y((e()-.5)*1.15,(e()-.5)*1.15,(e()-.5)*1.15));const M=.24+Math.pow(e(),1.8)*.8;T[b%3].push({pos:w,rot:new Qe(e()*Math.PI,e()*Math.PI,e()*Math.PI),w:M,h:M*(.62+e()*.38),cor:A[b%A.length]})}return T.forEach((b,w)=>t.add(Ga(b,C[w],.8))),t.add(vn(n.slice(0,18).map((b,w)=>({pos:b,w:w===0?3.6:2.2+e()*1.5,cor:w===0?"#ffd89e":w%2===0?"#9c8aff":"#72b8ff",op:w===0?.38:.22})),i.glowTex)),t.add(new O(new Dt(14.8,112,80),jg())),{group:t,anchorToNext:new y(0,0,0),update(b,w){t.rotation.y=b*.02,t.rotation.x=Math.sin(b*.07)*.05,Ae(t,w,b)}}}function Qi(i,t,e){const n=Math.max(0,Math.min(1,(e-i)/(t-i)));return n*n*n*(n*(n*6-15)+10)}const Ov=new y(0,0,0),Fl=xe.length-1,Bv=.28,Wo=.17,Ol=1.07,zv=7.5,Vv=.38,on=(i,t)=>1-Math.exp(-t*i);class kv{constructor(t,e={}){this.canvas=t,this.callbacks=e,this.time=0,this.targetTime=0,this.prevTime=0,this.timeVelocity=0,this.playing=!1,this.playRate=1,this.elapsed=0,this.orbitYaw=0,this.orbitPitch=0,this.targetOrbitYaw=0,this.targetOrbitPitch=0,this.magnified=!1,this.zoomScale=1,this.targetZoomScale=1,this.inspectedNucleon=null,this.inspectedTarget=new y,this.flying=!1,this.flyPos=new y,this.flyYaw=0,this.flyPitch=0,this.keys={},this.stickInput={x:0,y:0},this.pulseLevel=0,this.pulseWaveAge=99,this.isDragging=!1,this.pointerDownPos={x:0,y:0},this.lastPointer={x:0,y:0},this.lastClickTime=0,this._initRenderer(),this._initLightingAndBackdrop(),this._initCameraSplines(),this._initWarpDust(),this._initScenes(),this._initPulseWave(),this._initEvents(),this.clock=new Zd,this.salto=null,this.exposicao=0,this.abertura=0,this._finalPos=new y,this._camAlvo=new y,this._accentA=new ht,this._accentB=new ht,this._camPosCur=new y(0,.35,7.2),this._camTargetCur=new y(0,0,0),this._tmpAnchor=new y,this.activeChapterIndex=0,this._aplicarResolucao()}async aquecer(t){const n=this.renderer.getContext(),s=new Uint8Array(4);this.camera.updateMatrixWorld();for(let r=0;r<4;r++){const o=this.scaleScenes[r];o.update(0,0);const a=[];o.group.traverse(c=>{c.frustumCulled&&(c.frustumCulled=!1,a.push(c))}),this.compositor.render(o.group,null,0,this.ambiente),n.readPixels(0,0,1,1,n.RGBA,n.UNSIGNED_BYTE,s),a.forEach(c=>{c.frustumCulled=!0}),t?.((r+1)/4),await new Promise(c=>requestAnimationFrame(c))}this.clock.getDelta(),this._animate(),this._compilarRestante(4)}async _compilarRestante(t){for(await this.shared.terra.pintar();t<this.scaleScenes.length;t++){const{group:e}=this.scaleScenes[t];this.scene.remove(e),e.visible=!0,this.renderer.setRenderTarget(this.compositor.base);const n=this.renderer.compileAsync(e,this.camera,this.scene);this.renderer.setRenderTarget(null),e.visible=!1,this.scene.add(e),await n,await new Promise(s=>setTimeout(s,60))}this.compilado=!0}_initRenderer(){const t=window.innerWidth,e=window.innerHeight;this.scene=new Ca,this.scene.fog=new sc("#05060b",.008),this.camera=new an(44,t/e,.12,360),this.camera.position.set(0,.35,7.2),this.renderer=new Lg({canvas:this.canvas,antialias:!1,depth:!1,powerPreference:"high-performance"}),this.renderer.setSize(t,e),this.renderer.debug.checkShaderErrors=!1,this.pixelMax=Math.min(window.devicePixelRatio||1,1.75),this.qualidade=1,this.ritmo={soma:0,n:0,folga:0,antes:0,teto:1},this._initEnvironmentIBL(),this.compositor=new nv(this.renderer,this.scene,this.camera),this.bloomPass=this.compositor.bloom,this.acabamento=this.compositor.final.uniforms}_initEnvironmentIBL(){const t=new Na(this.renderer);t.compileEquirectangularShader();const e=new Ca;e.background=new ht("#070b14");const n=new O(new ze(18,12),new re({color:new ht("#ffe8cc").multiplyScalar(2.4),side:de}));n.position.set(14,10,12),n.lookAt(0,0,0),e.add(n);const s=new O(new ze(20,10),new re({color:new ht("#66bfff").multiplyScalar(1.8),side:de}));s.position.set(-15,4,-12),s.lookAt(0,0,0),e.add(s);const r=new O(new ze(16,6),new re({color:new ht("#a696ff").multiplyScalar(1.2),side:de}));r.position.set(0,18,-4),r.lookAt(0,0,0),e.add(r);const o=new O(new ze(22,22),new re({color:new ht("#382624").multiplyScalar(.9),side:de}));o.position.set(0,-16,0),o.lookAt(0,0,0),e.add(o),this.envRenderTarget=t.fromScene(e,.04),this.scene.environment=this.envRenderTarget.texture,t.dispose()}_initLightingAndBackdrop(){this.hemiLight=new Hd("#b5d6ff","#1c1824",.85),this.scene.add(this.hemiLight),this.keyLight=new al("#fff4e3",2.2),this.keyLight.position.set(12,8,10),this.scene.add(this.keyLight),this.rimLight=new al("#6cb8ff",1.2),this.rimLight.position.set(-10,-4,-12),this.scene.add(this.rimLight);const t=new is("#ffaa66",.85,45);t.position.set(-6,5,8),this.scene.add(t),this.shared={glowTex:Bg(128,2.5,.9),diffractionTex:zg(128),organicBumpTex:Gg(256),terra:fv(this.renderer),giroTerra:0,moonTex:Hg(384,192)};const e=Ie(4242),n=3400,s=new Float32Array(n*3),r=new Float32Array(n*3),o=[new ht("#ffffff"),new ht("#cfe4ff"),new ht("#ffe5c4"),new ht("#b8ccff")];for(let c=0;c<n;c++){const l=72+e()*90,h=e()*Math.PI*2,u=Math.acos(2*e()-1);s[c*3]=l*Math.sin(u)*Math.cos(h),s[c*3+1]=l*Math.cos(u),s[c*3+2]=l*Math.sin(u)*Math.sin(h);const d=o[Math.floor(e()*o.length)];r[c*3]=d.r,r[c*3+1]=d.g,r[c*3+2]=d.b}const a=new $t;a.setAttribute("position",new qt(s,3)),a.setAttribute("color",new qt(r,3)),this.bgStarMat=new tn({size:.62,map:this.shared.glowTex,vertexColors:!0,transparent:!0,opacity:.1,blending:Nt,depthWrite:!1}),this.bgStars=new ke(a,this.bgStarMat),this.scene.add(this.bgStars),this.fundo=new rv(xe.map(c=>c.id)),this.scene.add(this.fundo.mesh)}_initCameraSplines(){const t=xe.map(n=>new y(...n.camPos)),e=xe.map(n=>new y(...n.camTarget));this.camPosSpline=new le(t,!1,"centripetal",.5),this.camTgtSpline=new le(e,!1,"centripetal",.5)}_initWarpDust(){const t=Ie(7777),e=380,n=new Float32Array(e*3);for(let s=0;s<e;s++){const r=2.6+t()*14,o=t()*Math.PI*2;n[s*3]=Math.cos(o)*r,n[s*3+1]=Math.sin(o)*r*.75,n[s*3+2]=(t()-.5)*30}this.warpGeo=new $t,this.warpGeo.setAttribute("position",new qt(n,3)),this.warpMat=new tn({size:.13,map:this.shared.glowTex,color:"#ffdcb0",transparent:!0,opacity:0,blending:Nt,depthWrite:!1}),this.warpDust=new ke(this.warpGeo,this.warpMat),this.scene.add(this.warpDust)}_initScenes(){const t=[mv,gv,vv,xv,_v,Mv,yv,wv,Sv,bv,Tv,Ev,Av,Cv,Rv,Pv,Iv,Dv,Lv,Uv,Nv,Fv];this.scaleScenes=t.map(e=>{const n=e(this.shared);return n.group.visible=!1,bh(n.group),this.scene.add(n.group),n})}_initPulseWave(){this.pulseMat=$g(),this.pulseSphere=new O(new Dt(1,36,36),this.pulseMat),this.pulseSphere.visible=!1,this.scene.add(this.pulseSphere),this.ambiente=[this.fundo.mesh,this.bgStars,this.warpDust,this.pulseSphere]}_initEvents(){this.raycaster=new jd,this.pointerNdc=new st,window.addEventListener("resize",()=>this.onResize()),this.canvas.addEventListener("pointerdown",n=>{this.isDragging=!0,this.pointerDownPos.x=n.clientX,this.pointerDownPos.y=n.clientY,this.lastPointer.x=n.clientX,this.lastPointer.y=n.clientY,this.canvas.setPointerCapture(n.pointerId)}),this.canvas.addEventListener("pointermove",n=>{if(!this.isDragging)return;const s=n.clientX-this.lastPointer.x,r=n.clientY-this.lastPointer.y;this.lastPointer.x=n.clientX,this.lastPointer.y=n.clientY,this.flying?(this.flyYaw-=s*.0042,this.flyPitch=Math.max(-1.35,Math.min(1.35,this.flyPitch-r*.0042))):(this.targetOrbitYaw-=s*.0055,this.targetOrbitPitch=Math.max(-1.15,Math.min(1.15,this.targetOrbitPitch+r*.0055)),(Math.abs(this.targetOrbitYaw)>.08||Math.abs(this.targetOrbitPitch)>.08)&&this._notifyViewModified())});const t=n=>{if(!this.isDragging)return;this.isDragging=!1;try{this.canvas.releasePointerCapture(n.pointerId)}catch{}if(Math.hypot(n.clientX-this.pointerDownPos.x,n.clientY-this.pointerDownPos.y)<7&&!this.flying){const r=performance.now(),o=r-this.lastClickTime<320;this.lastClickTime=r,o?this.toggleMagnify():this._tryRaycastNucleon(n.clientX,n.clientY)}};this.canvas.addEventListener("pointerup",t),this.canvas.addEventListener("pointercancel",t),window.addEventListener("wheel",n=>{if(this.flying||n.target.closest(".modal-card, #chapters"))return;n.preventDefault(),this.playing=!1,this.clearInspection();const s=n.deltaY*.0072;this.targetTime=Math.max(0,Math.min(Je,this.targetTime+s)),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)},{passive:!1});let e=null;this.canvas.addEventListener("touchmove",n=>{if(n.touches.length===2&&!this.flying){n.preventDefault();const s=n.touches[0].clientX-n.touches[1].clientX,r=n.touches[0].clientY-n.touches[1].clientY,o=Math.hypot(s,r);if(e!==null){const a=(e-o)*.025;this.playing=!1,this.targetTime=Math.max(0,Math.min(Je,this.targetTime+a)),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)}e=o}},{passive:!1}),this.canvas.addEventListener("touchend",()=>{e=null}),window.addEventListener("keydown",n=>{this.keys[n.code]=!0}),window.addEventListener("keyup",n=>{this.keys[n.code]=!1})}_tryRaycastNucleon(t,e){const n=xe[this.activeChapterIndex];if(!n||!n.inspectNucleons)return;const s=this.scaleScenes[this.activeChapterIndex];if(!s||!s.interactiveObjects)return;const r=this.canvas.getBoundingClientRect();this.pointerNdc.x=(t-r.left)/r.width*2-1,this.pointerNdc.y=-((e-r.top)/r.height)*2+1,this.raycaster.setFromCamera(this.pointerNdc,this.camera);const o=this.raycaster.intersectObjects(s.interactiveObjects,!1);if(o.length>0){const a=o[0].object;this.inspectedNucleon=a,this.magnified=!0,this.targetZoomScale=.44,this.playing=!1,this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1),this.callbacks.onNucleonInspect&&this.callbacks.onNucleonInspect(a.userData.nucleon),this._notifyViewModified()}}_notifyViewModified(){if(this.callbacks.onViewModified){const t=this.magnified||this.inspectedNucleon!==null||Math.abs(this.targetOrbitYaw)>.08||Math.abs(this.targetOrbitPitch)>.08;this.callbacks.onViewModified(t)}}toggleMagnify(){this.magnified=!this.magnified,this.targetZoomScale=this.magnified?.56:1,this.magnified||this.clearInspection(),this._notifyViewModified()}clearInspection(){this.inspectedNucleon&&(this.inspectedNucleon=null,this.magnified=!1,this.targetZoomScale=1,this._notifyViewModified(),this.callbacks.onNucleonInspect&&this.callbacks.onNucleonInspect(null))}resetView(){this.targetOrbitYaw=0,this.targetOrbitPitch=0,this.magnified=!1,this.targetZoomScale=1,this.clearInspection(),this._notifyViewModified()}setPlaying(t){t&&this.targetTime>=Je-.4&&this.setTime(0),this.playing=t,t&&this.clearInspection()}setTime(t,e=!1,n=!1){const s=Math.max(0,Math.min(Je,t));this.targetTime=s,this.clearInspection(),e?(this.time=s,this.salto=null):!n&&Math.abs(s-this.time)>zv&&(this.salto={t:0,sentido:Math.sign(s-this.time)})}triggerPulse(){this.pulseLevel=1,this.pulseWaveAge=0;const t=xe[this.activeChapterIndex];this.pulseMat.uniforms.uColor.value.set(t?t.accentColor:"#ffd29c"),this.pulseSphere.visible=!0,this.pulseSphere.scale.setScalar(.35)}enterFlightMode(){this.playing=!1,this.flying=!0,this.flyPos.copy(this.camera.position);const t=new y;this.camera.getWorldDirection(t),this.flyYaw=Math.atan2(-t.x,-t.z),this.flyPitch=Math.asin(Math.max(-.98,Math.min(.98,t.y))),this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1)}exitFlightMode(){this.flying=!1,this.stickInput.x=0,this.stickInput.y=0,this.resetView()}setStickInput(t,e){this.stickInput.x=t,this.stickInput.y=e}onResize(){this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this._aplicarResolucao()}_aplicarResolucao(){const t=window.innerWidth,e=window.innerHeight;this.recuo=Math.max(1,Math.pow(1.1*e/t,.62));const n=this.pixelMax*this.qualidade;this.renderer.setPixelRatio(n),this.renderer.setSize(t,e),this.compositor.setSize(Math.max(2,Math.floor(t*n)),Math.max(2,Math.floor(e*n))),Sh.value=n*e/860}_ajustarQualidade(t){if(document.hidden||t>250)return;const e=this.ritmo;if(e.soma+=t,++e.n<45)return;const n=e.soma/e.n;e.soma=0,e.n=0;let s=this.qualidade;e.antes&&n>e.antes*.93?(s=e.volta,e.piso=s,e.antes=0):(e.antes=0,n>27&&s>(e.piso||.6)?(e.antes=n,e.volta=s,s=Math.max(.6,s*(n>40?.8:.88)),e.teto=Math.min(e.teto,e.volta),e.folga=0):n<18.5&&s<e.teto?++e.folga>=4&&(s=Math.min(e.teto,s*1.1),e.folga=0):e.folga=0),s!==this.qualidade&&(this.qualidade=s,this._aplicarResolucao())}_updateWarpDust(t,e,n){const s=Math.abs(this.timeVelocity),r=this.flying?0:Math.min(.5,s*.1+e*.2);if(this.warpMat.opacity+=(r-this.warpMat.opacity)*on(t,6),this.warpMat.color.copy(n),this.warpMat.opacity>.005){const o=this.warpGeo.attributes.position,a=Math.max(-9,Math.min(9,this.timeVelocity))*(1.2+e*6.5)*t;for(let c=0;c<o.count;c++){let l=o.getZ(c)-a;l<-15?l+=30:l>15&&(l-=30),o.setZ(c,l)}o.needsUpdate=!0}}_narratedRate(t){const e=this.callbacks.getNarrationRemaining?.()||0,n=xe[this.activeChapterIndex].time;let s=1;return e>0&&this.targetTime>=n&&(s=Math.max(0,Math.min(1,(n+1.6-this.targetTime)/e))),this.playRate+=(s-this.playRate)*on(t,5),this.playRate}_atualizarSalto(t){const e=this.salto;return e?(e.t+=t,e.t<Vv?!0:(this.time=Math.max(0,Math.min(Je,this.targetTime-e.sentido*1.5)),this.prevTime=this.time,this.salto=null,!1)):!1}_updateTimelineScenes(t){const e=this._atualizarSalto(t);this.playing&&!this.flying&&!e&&(this.targetTime+=t*this._narratedRate(t),this.targetTime>=Je&&(this.targetTime=Je,this.playing=!1,this.callbacks.onPlayStateChange&&this.callbacks.onPlayStateChange(!1))),this.prevTime=this.time,e||(this.time+=(this.targetTime-this.time)*on(t,5.5));const n=t>1e-4?(this.time-this.prevTime)/t:0;this.timeVelocity+=(n-this.timeVelocity)*on(t,7);const s=gc(this.time),r=s<Fl,o=xe[s],a=r?xe[s+1]:o,c=r?a.time-o.time:Math.max(.1,Je-o.time),l=Math.max(0,Math.min(1,(this.time-o.time)/c)),h=r?Qi(Bv,1,l):0,u=Math.sin(h*Math.PI),d=Math.min(.7,Math.abs(this.timeVelocity)*.12),f=e?2.6:this.flying?0:Math.min(1.1,u*.6+d*.5),g=this.acabamento.uTransition;g.value+=(f-g.value)*on(t,e?9:6);const v=h>.52&&r?s+1:s;v!==this.activeChapterIndex&&(this.activeChapterIndex=v,this.clearInspection(),this.callbacks.onChapterChange&&this.callbacks.onChapterChange(v)),this.shared.giroTerra=pv(-50)+(this.time-66)*.07+Math.sin(this.elapsed*.05)*.3;const m=this.scaleScenes[s],p=r?this.scaleScenes[s+1]:null,S=m.scaleRatioToNext||.2;let _;if(r){const T=Wo/-Math.log(S);_=Ol*Math.exp(-(Wo*l+(1-T)*-Math.log(S)*h))}else _=Ol*Math.exp(-(Wo*l+.98*Qi(.05,1,l)));const x=_/S,C=r&&h>5e-4;if(C&&(p.group.scale.setScalar(x),p.update(this.elapsed,this.pulseLevel)),m.group.scale.setScalar(_),C){typeof p.getIncomingAnchor=="function"?p.getIncomingAnchor(this._tmpAnchor):this._tmpAnchor.copy(m.anchorToNext||Ov),this._tmpAnchor.applyQuaternion(p.group.quaternion).multiplyScalar(x);const T=Qi(.05,.95,h);p.group.position.copy(this._tmpAnchor).multiplyScalar(-(1-T)),m.group.position.copy(this._tmpAnchor).multiplyScalar(T)}else m.group.position.set(0,0,0);m.update(this.elapsed,this.pulseLevel),C?h<.5?this._quadro={base:m.group,camada:p.group,quanto:Qi(.03,.47,h)}:this._quadro={base:p.group,camada:m.group,quanto:1-Qi(.53,.9,h)}:this._quadro={base:m.group,camada:null,quanto:0},this._quadro.foco=m.group.position,this.fundo.update(this.elapsed,s,r?s+1:s,h),this.scene.fog.color.copy(this.fundo.neblina),this.scene.fog.density=.006+u*.008,this._accentA.set(o.accentColor),this._accentB.set(a.accentColor),this._accentA.lerp(this._accentB,h),this.rimLight.color.lerp(this._accentA,on(t,3)),this.bgStarMat.opacity=o.starOpacity+(a.starOpacity-o.starOpacity)*h,this.bloomPass.strength=(o.bloom+(a.bloom-o.bloom)*h)*.62;const A=e?0:1;if(this.exposicao+=(A-this.exposicao)*on(t,e?11:3.2),this.acabamento.uExposicao.value=this.exposicao*(o.luz??1)*Math.pow((a.luz??1)/(o.luz??1),h),this.abertura=Math.min(1,this.abertura+t/4.2),this._updateWarpDust(t,u,this._accentA),this.flying){const T=5.4*t,b=new y(-Math.sin(this.flyYaw)*Math.cos(this.flyPitch),Math.sin(this.flyPitch),-Math.cos(this.flyYaw)*Math.cos(this.flyPitch)).normalize(),w=new y().crossVectors(b,new y(0,1,0)).normalize();let M=-this.stickInput.y,P=this.stickInput.x;(this.keys.KeyW||this.keys.ArrowUp)&&(M+=1),(this.keys.KeyS||this.keys.ArrowDown)&&(M-=1),(this.keys.KeyD||this.keys.ArrowRight)&&(P+=1),(this.keys.KeyA||this.keys.ArrowLeft)&&(P-=1),this.flyPos.addScaledVector(b,M*T),this.flyPos.addScaledVector(w,P*T),(this.keys.KeyE||this.keys.Space)&&(this.flyPos.y+=T*.7),(this.keys.KeyQ||this.keys.ShiftLeft)&&(this.flyPos.y-=T*.7),this.flyPos.length()>26&&this.flyPos.setLength(26),this.camera.position.lerp(this.flyPos,Math.min(1,t*9)),this.camera.lookAt(this.camera.position.clone().add(b))}else{this.orbitYaw+=(this.targetOrbitYaw-this.orbitYaw)*on(t,7),this.orbitPitch+=(this.targetOrbitPitch-this.orbitPitch)*on(t,7),this.zoomScale+=(this.targetZoomScale-this.zoomScale)*on(t,6);const T=Math.max(0,Math.min(1,(s+h)/Fl)),b=this.camPosSpline.getPoint(T,this._finalPos),w=this.camTgtSpline.getPoint(T,this._camAlvo),M=Math.sin(this.elapsed*.17)*.085+Math.sin(this.elapsed*.43+1.3)*.018,P=Math.sin(this.elapsed*.13+.8)*.035,N=Math.pow(1-Qi(0,1,this.abertura),1.6),B=b.length()*this.zoomScale*(this.inspectedNucleon?1:this.recuo)*(1+N*2.4),H=Math.atan2(b.x,b.z)+M+this.orbitYaw+N*.9,Z=Math.asin(Math.max(-.92,Math.min(.92,b.y/b.length()))),Y=Math.max(-1.25,Math.min(1.25,Z+this.orbitPitch+P)),W=this._finalPos.set(B*Math.cos(Y)*Math.sin(H),B*Math.sin(Y),B*Math.cos(Y)*Math.cos(H));this.inspectedNucleon&&(this.inspectedNucleon.getWorldPosition(this.inspectedTarget),w.copy(this.inspectedTarget),W.add(this.inspectedTarget)),this._camPosCur.lerp(W,on(t,6.5)),this._camTargetCur.lerp(w,on(t,6.5)),this.camera.position.copy(this._camPosCur),this.camera.lookAt(this._camTargetCur);const k=u*3.2+Math.min(2.4,Math.abs(this.timeVelocity)*.45)+(e?16:0),ct=o.fov+(a.fov-o.fov)*h+k;Math.abs(this.camera.fov-ct)>.02&&(this.camera.fov+=(ct-this.camera.fov)*on(t,5),this.camera.updateProjectionMatrix())}this.callbacks.onTimeUpdate&&this.callbacks.onTimeUpdate(this.time)}_updatePulse(t){if(this.pulseLevel>.001&&(this.pulseLevel=Math.max(0,this.pulseLevel-t*1.15)),this.pulseWaveAge<1.6){this.pulseWaveAge+=t;const e=this.pulseWaveAge/1.6,n=.4+Math.pow(e,.75)*9.5;this.pulseSphere.scale.setScalar(n),this.pulseMat.uniforms.uOpacity.value=Math.sin(e*Math.PI)*(1-e)*.85}else this.pulseSphere.visible&&(this.pulseSphere.visible=!1)}_animate(){requestAnimationFrame(()=>this._animate());const t=this.clock.getDelta(),e=Math.min(t,.066);this.elapsed+=e,this._ajustarQualidade(t*1e3),this.bgStars.rotation.y=this.elapsed*.006,this.acabamento.uTime.value=this.elapsed%97,this._updatePulse(e),this._updateTimelineScenes(e),this.camera.updateMatrixWorld();const n=this._quadro;n.camada&&(this._tmpAnchor.copy(n.foco).project(this.camera),this.compositor.fusao.uniforms.uFoco.value.set(this._tmpAnchor.x*.5+.5,this._tmpAnchor.y*.5+.5)),this.compositor.render(n.base,n.camada,n.quanto,this.ambiente)}}class Gv{constructor(){this.ctx=null,this.masterGain=null,this.filter=null,this.oscLow=null,this.oscMid=null,this.oscHigh=null,this.shimmerGain=null,this.enabled=!1,this.ducked=!1,this.initialized=!1}init(){if(this.initialized)return;const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=0,this.filter=this.ctx.createBiquadFilter(),this.filter.type="lowpass",this.filter.frequency.value=600,this.filter.Q.value=1.4,this.oscLow=this.ctx.createOscillator(),this.oscLow.type="sine",this.oscLow.frequency.value=55;const e=this.ctx.createGain();e.gain.value=.24,this.oscMid=this.ctx.createOscillator(),this.oscMid.type="triangle",this.oscMid.frequency.value=110;const n=this.ctx.createGain();n.gain.value=.1,this.oscHigh=this.ctx.createOscillator(),this.oscHigh.type="sine",this.oscHigh.frequency.value=330,this.shimmerGain=this.ctx.createGain(),this.shimmerGain.gain.value=.05;const s=this.ctx.createOscillator();s.type="sine",s.frequency.value=.14;const r=this.ctx.createGain();r.gain.value=110,s.connect(r),r.connect(this.filter.frequency),this.oscLow.connect(e),this.oscMid.connect(n),this.oscHigh.connect(this.shimmerGain),e.connect(this.filter),n.connect(this.filter),this.shimmerGain.connect(this.filter),this.filter.connect(this.masterGain),this.masterGain.connect(this.ctx.destination),this.oscLow.start(),this.oscMid.start(),this.oscHigh.start(),s.start(),this.initialized=!0}toggle(){return this.initialized||this.init(),this.ctx?(this.ctx.state==="suspended"&&this.ctx.resume(),this.enabled=!this.enabled,this._mix(),this.enabled):!1}setDucked(t){this.ducked=t,this._mix()}_mix(){if(!this.ctx)return;const t=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(t),this.masterGain.gain.setTargetAtTime(this.enabled?this.ducked?.19:.45:0,t,.35)}updateScale(t){if(!this.initialized||!this.enabled||!this.ctx)return;const e=Math.max(0,Math.min(1,(t+18)/44)),n=this.ctx.currentTime,s=73.42*(1-e*.45);this.oscLow.frequency.setTargetAtTime(s,n,.3),this.oscMid.frequency.setTargetAtTime(s*1.498,n,.3),this.oscHigh.frequency.setTargetAtTime(s*(4+(1-e)*2),n,.3);const r=320+(1-e)*950;this.filter.frequency.setTargetAtTime(r,n,.3),this.shimmerGain.gain.setTargetAtTime(.02+(1-e)*.055,n,.3)}playPulse(t=1){if(!this.initialized||!this.enabled||!this.ctx)return;const e=this.ctx.currentTime,n=this.ctx.createOscillator(),s=this.ctx.createGain();n.type="sine",n.frequency.setValueAtTime(520*t,e),n.frequency.exponentialRampToValueAtTime(140*t,e+.9),s.gain.setValueAtTime(.18,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.95),n.connect(s),s.connect(this.masterGain),n.start(e),n.stop(e+1)}}const Hv=1797860677,Wv={quark:[7.17,[.11,.5,2.17,2.31,2.74,3.39,4.08,4.24,4.99,5.37,5.51,5.98,6.55,6.7]],proton:[8.2,[.11,.9,1.02,1.17,2.75,3.2,3.66,4.03,4.09,4.27,4.69,4.96,5.79,5.97,6.65,7.43,7.56]],nucleus:[10.39,[.11,.66,.78,2.96,3.42,3.88,4.03,4.36,4.73,5.31,5.58,6.04,6.58,8.2,8.59,8.71,8.84,9.39,9.6]],atom:[7.98,[.11,.66,.79,2.54,3.07,3.69,4.18,4.24,5.12,5.21,5.77,5.91,6.12,6.71,6.89,7.32,7.49]],nucleotide:[11.68,[.11,.39,.54,1.03,1.23,1.75,1.85,3.65,4.17,4.27,5.25,6.04,6.12,6.88,7.37,7.68,8.51,8.59,9.11,9.18,9.6,10.12,10.33,10.86,10.97]],dna:[9.54,[.11,.69,1.2,1.34,3.08,3.69,3.82,4.17,4.27,4.7,5.49,5.61,6.06,6.4,7.25,7.41,8.14,8.18,8.93,9.11]],chromatin:[9.69,[.11,.93,1,3.08,3.27,3.74,3.88,4.33,5.01,5.12,5.51,5.64,6.09,6.71,6.82,7.38,7.62,8.04,8.51,8.63,9.06]],cell:[9.66,[.11,.87,2.46,2.6,3.14,3.54,3.6,4.66,5.33,5.51,6.65,7.44,7.56,8.02,8.08,8.56,8.69]],bloodstream:[9.75,[.11,.78,.87,2.69,3.38,3.48,4.02,4.08,4.76,5.39,6.21,6.85,7.32,7.57,8.1,8.56,8.74,8.88]],vascular_hand:[9.4,[.11,.51,1.17,1.24,1.54,3.11,3.72,3.82,4.52,5.33,5.43,5.95,6.13,6.53,7.23,7.83,8.15,8.47,8.62,8.88]],human:[8.9,[.11,.76,2.34,2.53,3.41,3.71,3.82,4.12,4.75,5.03,5.12,5.36,6.24,6.24,6.37,6.8,7.22,7.43,7.49,7.98,8.05,8.12]],mountain_valley:[10.1,[.11,.57,.63,1.31,2.95,3.14,3.51,4.11,4.21,4.63,4.69,4.87,5.67,5.76,6.35,7.37,8.04,8.15,8.81,8.96,9.12,9.43]],low_orbit:[12.02,[.11,.66,1.17,1.21,1.73,3.53,3.68,4.57,5.21,5.76,5.97,7.1,7.19,7.72,8.33,8.9,9.23,9.29,10.01,10.18,10.62,10.71,11.24]],earth:[10.12,[.11,.72,2.28,2.38,3.11,3.51,4.06,4.2,4.6,5.49,6.59,7.13,7.25,8.1,8.62,8.68,9.27]],earth_moon:[9.32,[.11,.82,2.71,2.93,3.42,3.6,4.9,5.71,6.09,6.46,7.01,7.14,7.35,8.04,8.62,8.76]],solar_system:[9.33,[.11,.84,2.38,2.8,3.87,4.29,4.42,5.37,5.98,6.09,6.73,6.88,7.44,7.69,8.21,8.33,8.76,8.93]],interstellar:[9.82,[.11,.97,2.77,2.93,3.29,3.82,4.27,4.51,5.06,5.34,5.68,6.68,7.07,7.22,7.56,7.66,7.99,8.07,8.53,9.32]],nebula:[9.87,[.11,.94,2.49,2.66,3.36,3.93,4.57,5.06,5.25,5.7,6.31,6.44,6.76,7.49,7.54,8.07,8.39,8.84,9.32]],milky_way:[7.69,[.11,.44,2.1,2.51,2.68,3.02,3.56,3.65,4.21,4.54,4.64,5.09,5.77,5.94,6.38,6.53,6.99]],local_group:[12.25,[.11,.54,1.02,1.12,3.07,3.41,4.26,5.28,6.5,7.5,8.54,8.68,9.23,9.33,9.99,10.64,11.22,11.47]],laniakea:[8.96,[.11,1.37,3.21,3.6,3.84,4.58,5,5.07,5.42,6.35,7.14,7.23,7.86,8.01,8.41]],cosmic_web:[10.64,[.11,.45,1.12,1.23,1.88,3.75,4.39,4.48,5.1,6.07,6.24,6.99,7.75,8.15,8.24,8.96,9.06,9.73]],"legenda-proton":[9.96,[.11,1.74,2.19,2.62,2.99,3.08,3.26,3.71,5.1,5.1,5.52,6.15,7.72,7.72,8.14,8.26,8.69,8.79]],"legenda-neutron":[10.24,[.11,1.82,2.05,2.51,2.71,2.78,3.21,3.74,5.12,5.12,5.51,6.19,7.66,7.66,8.5,8.54,9.27,9.49]],"legenda-voo":[10.42,[.11,.53,1,1.27,3.11,3.75,3.97,4.3,4.43,5.95,6.37,7.08,7.54,7.78,7.84,8.53,8.76,9.21,9.49,9.6]]},Cs={versao:Hv,falas:Wv},Bl="escala-narracao",Xv=.35;class qv{constructor(t){this.audio=t,this.enabled=!0;try{this.enabled=localStorage.getItem(Bl)!=="0"}catch{}this.unlocked=!1,this.cache=new Map,this.cur=null,this.lastDone=null,this.out=null;const e=()=>{this.enabled&&(this.unlocked=!0,this._ensureOutput())};["pointerup","click","keydown"].forEach(n=>window.addEventListener(n,e,{capture:!0})),document.addEventListener("visibilitychange",()=>{const n=this.audio.ctx;n&&(document.hidden?n.suspend():n.resume())})}_ensureOutput(){this.audio.init();const t=this.audio.ctx;if(!t)return!1;if(t.state==="suspended"&&!document.hidden&&t.resume(),this.out)return!0;const e=t.createGain();e.gain.value=1.15;const n=t.createBiquadFilter();n.type="lowshelf",n.frequency.value=190,n.gain.value=3.5;const s=Math.floor(t.sampleRate*3.6),r=t.createBuffer(2,s,t.sampleRate);for(let c=0;c<2;c++){const l=r.getChannelData(c);for(let h=0;h<s;h++)l[h]=(Math.random()*2-1)*(1-h/s)**2.6}const o=t.createConvolver();o.buffer=r;const a=t.createGain();return a.gain.value=.2,e.connect(n),n.connect(t.destination),n.connect(o),o.connect(a),a.connect(t.destination),this.out=e,!0}_load(t){if(!this.cache.has(t)){const e=fetch(`./narracao/${t}.mp3?v=${Cs.versao}`).then(n=>{if(!n.ok)throw new Error(`HTTP ${n.status}`);return n.arrayBuffer()}).then(n=>this.audio.ctx.decodeAudioData(n));e.catch(()=>this.cache.delete(t)),this.cache.set(t,e)}return this.cache.get(t)}async say(t,e){if(this.stop(),!this.enabled||!this.unlocked||!Cs.falas[t]||!this._ensureOutput())return;const n={key:t,words:Cs.falas[t][1],end:Cs.falas[t][0],offset:0,startedAt:0,src:null,buf:null,paused:!1};if(this.cur=n,await new Promise(s=>setTimeout(s,Xv*1e3)),this.cur===n)try{const s=await this._load(t);if(this.cur!==n)return;n.buf=s,n.paused||this._start(n),e&&Cs.falas[e]&&this._load(e).catch(()=>{})}catch(s){console.warn("Narração indisponível.",s),this.cur===n&&this.stop()}}_start(t){const e=this.audio.ctx,n=e.createBufferSource(),s=e.createGain();n.buffer=t.buf,n.connect(s),s.connect(this.out),n.start(0,t.offset),t.src=n,t.gain=s,t.startedAt=e.currentTime,this.audio.setDucked(!0)}_silence(t){if(!t.src)return;const e=this.audio.ctx.currentTime;t.gain.gain.setTargetAtTime(0,e,.05),t.src.stop(e+.3),t.src=null,this.audio.setDucked(!1)}stop(){this.cur&&(this._silence(this.cur),this.cur=null)}pause(){const t=this.cur;!t||t.paused||(t.offset=this.position,t.paused=!0,this._silence(t))}resume(){const t=this.cur;!t||!t.paused||(t.paused=!1,t.buf&&this._start(t))}setEnabled(t){this.enabled=t;try{localStorage.setItem(Bl,t?"1":"0")}catch{}t?(this.unlocked=!0,this._ensureOutput()):this.stop()}get position(){const t=this.cur;return t?t.offset+(t.src?this.audio.ctx.currentTime-t.startedAt:0):0}get remaining(){const t=this.cur;return t?Math.max(.01,t.end+.4-this.position):0}update(){const t=this.cur;if(!t)return null;const e=this.position;if(t.src&&e>=t.end+.4)return this.lastDone=t.key,t.src=null,this.cur=null,this.audio.setDucked(!1),null;let n=0;for(;n<t.words.length&&t.words[n]<=e;)n++;return n}}class Yv{constructor(t,e,n){this.sm=t,this.audio=e,this.narrator=n,this.elCaption=document.getElementById("caption"),this.elVoiceBtn=document.getElementById("voice"),this.elSubject=document.getElementById("subject"),this.elDetail=document.getElementById("detail"),this.elScaleReadout=document.getElementById("scale-readout"),this.elScaleUnit=document.getElementById("scale-unit"),this.elActions=document.getElementById("actions"),this.elPlay=document.getElementById("play"),this.elPlayIcon=document.getElementById("play-icon"),this.elCurTime=document.getElementById("cur-time"),this.elTotTime=document.getElementById("tot-time"),this.elRail=document.getElementById("rail"),this.elElapsed=document.getElementById("elapsed"),this.elHandle=document.getElementById("handle"),this.elMarkers=document.getElementById("markers"),this.elBubble=document.getElementById("bubble"),this.elIndexBtn=document.getElementById("index"),this.elChaptersDrawer=document.getElementById("chapters"),this.elChaptersList=document.getElementById("chapters-list"),this.elMuteBtn=document.getElementById("mute"),this.elHelpBtn=document.getElementById("help-btn"),this.elScienceBtn=document.getElementById("science-btn"),this.elFullBtn=document.getElementById("full-btn"),this.elHelpModal=document.getElementById("help-modal"),this.elScienceModal=document.getElementById("science-modal"),this.elScienceList=document.getElementById("science-list"),this.elStick=document.getElementById("stick"),this.elStickKnob=document.getElementById("stick-knob"),this.elLeaveFly=document.getElementById("leave-fly"),this.currentChapterIdx=0,this.viewModified=!1,this.inspectedNucleon=null,this.isScrubbing=!1,this.elTotTime.textContent=Ur(Je),this._buildMarkersAndMenus(),this._bindEvents(),this._bindRepouso(),this.updateChapterUI(0)}_buildMarkersAndMenus(){this.elMarkers.innerHTML="",this.elChaptersList.innerHTML="",this.elScienceList.innerHTML="",xe.forEach((t,e)=>{if(e>0){const r=t.time/Je*100,o=document.createElement("i");o.style.left=`${r}%`,this.elMarkers.appendChild(o)}const n=document.createElement("button");n.type="button",n.className="chapter-item",n.dataset.index=String(e),n.innerHTML=`
        <span class="ch-scale">${t.scaleLabel}</span>
        <span class="ch-name">${t.subject}</span>
        <span class="ch-time">${Ur(t.time)}</span>
      `,n.addEventListener("click",()=>{this.sm.setTime(t.time,!1),this.toggleChaptersDrawer(!1)}),this.elChaptersList.appendChild(n);const s=document.createElement("div");s.className="science-item",s.innerHTML=`
        <div class="science-head">
          <strong>${t.subject}</strong>
          <span>${t.scaleLabel} · ${t.unitName}</span>
        </div>
        <p>${t.science}</p>
      `,this.elScienceList.appendChild(s)})}_bindEvents(){this.elPlay.addEventListener("click",()=>this.togglePlay());const t=o=>{const a=this.elRail.getBoundingClientRect();return Math.max(0,Math.min(1,(o-a.left)/a.width))*Je};this.elRail.addEventListener("pointerdown",o=>{this.isScrubbing=!0,this.elRail.setPointerCapture(o.pointerId),this.sm.setPlaying(!1),this.setPlayButtonState(!1),this.sm.setTime(t(o.clientX))}),this.elRail.addEventListener("pointermove",o=>{const a=this.elRail.getBoundingClientRect(),c=Math.max(0,Math.min(1,(o.clientX-a.left)/a.width)),l=c*Je,h=xe[gc(l)];this.elBubble.style.left=`${c*100}%`,this.elBubble.textContent=`${h.subject} · ${h.scaleLabel} · ${Ur(l)}`,this.elBubble.classList.add("visible"),this.isScrubbing&&this.sm.setTime(l,!1,!0)});const e=()=>{this.isScrubbing=!1};this.elRail.addEventListener("pointerup",e),this.elRail.addEventListener("pointercancel",e),this.elRail.addEventListener("pointerleave",()=>{this.isScrubbing||this.elBubble.classList.remove("visible")}),this.elIndexBtn.addEventListener("click",o=>{o.stopPropagation(),this.toggleChaptersDrawer()}),document.addEventListener("click",o=>{this.elChaptersDrawer.classList.contains("open")&&!o.target.closest("#chapters, #index")&&this.toggleChaptersDrawer(!1)}),this.elMuteBtn.addEventListener("click",()=>{const o=this.audio.toggle();this.elMuteBtn.setAttribute("aria-pressed",String(o)),this.elMuteBtn.classList.toggle("active",o),this.elMuteBtn.title=o?"Silenciar som (M)":"Ativar trilha cósmica (M)"}),this._renderVoiceButton(),this.elVoiceBtn.addEventListener("click",()=>{this.narrator.setEnabled(!this.narrator.enabled),this._renderVoiceButton(),this.narrator.enabled&&this._sayCurrent()}),this.elHelpBtn.addEventListener("click",()=>this.openModal(this.elHelpModal)),this.elScienceBtn.addEventListener("click",()=>this.openModal(this.elScienceModal)),document.querySelectorAll("[data-close-modal]").forEach(o=>{o.addEventListener("click",()=>this.closeModals())}),document.querySelectorAll(".modal-backdrop").forEach(o=>{o.addEventListener("click",a=>{a.target===o&&this.closeModals()})}),this.elFullBtn.addEventListener("click",()=>this.toggleFullscreen()),this.elLeaveFly.addEventListener("click",()=>this.exitFlightUI());let n=!1;const s=(o,a)=>{const c=this.elStick.getBoundingClientRect(),l=c.left+c.width/2,h=c.top+c.height/2,u=c.width*.36;let d=o-l,f=a-h;const g=Math.hypot(d,f);g>u&&(d=d/g*u,f=f/g*u),this.elStickKnob.style.transform=`translate(${d}px, ${f}px)`,this.sm.setStickInput(d/u,f/u)};this.elStick.addEventListener("pointerdown",o=>{n=!0,this.elStick.setPointerCapture(o.pointerId),s(o.clientX,o.clientY)}),this.elStick.addEventListener("pointermove",o=>{n&&s(o.clientX,o.clientY)});const r=()=>{n=!1,this.elStickKnob.style.transform="translate(0px, 0px)",this.sm.setStickInput(0,0)};this.elStick.addEventListener("pointerup",r),this.elStick.addEventListener("pointercancel",r),window.addEventListener("keydown",o=>{if(!(o.target.tagName==="INPUT"||o.target.tagName==="TEXTAREA")){if(o.code==="Escape"){this.sm.flying?this.exitFlightUI():(this.closeModals(),this.toggleChaptersDrawer(!1),document.body.classList.contains("clear")&&document.body.classList.remove("clear"));return}if(!this.sm.flying){if(o.code==="Space")o.preventDefault(),this.togglePlay();else if(o.key==="n"||o.key==="N")this.elVoiceBtn.click();else if(o.key==="m"||o.key==="M")this.elMuteBtn.click();else if(o.key==="h"||o.key==="H")document.body.classList.toggle("clear");else if(o.key==="f"||o.key==="F")this.toggleFullscreen();else if(o.key==="?")this.openModal(this.elHelpModal);else if(o.code==="ArrowRight"){const a=Math.min(xe.length-1,this.currentChapterIdx+1);this.sm.setTime(xe[a].time,!1)}else if(o.code==="ArrowLeft"){const a=Math.max(0,this.currentChapterIdx-1);this.sm.setTime(xe[a].time,!1)}}}})}_bindRepouso(){let t=0;const e=()=>{document.body.classList.remove("assistindo"),clearTimeout(t),t=setTimeout(()=>{const n=this.isScrubbing||this.elChaptersDrawer.classList.contains("open")||document.querySelector(".modal-backdrop.open, #hud :focus-visible");this.sm.playing&&!n?document.body.classList.add("assistindo"):this.sm.playing&&e()},3200)};this.acordar=e,["pointermove","pointerdown","keydown","wheel"].forEach(n=>window.addEventListener(n,e,{passive:!0}))}toggleChaptersDrawer(t){const e=t!==void 0?t:!this.elChaptersDrawer.classList.contains("open");this.elChaptersDrawer.classList.toggle("open",e),this.elIndexBtn.classList.toggle("active",e)}openModal(t){this.closeModals(),t.classList.add("open")}closeModals(){this.elHelpModal.classList.remove("open"),this.elScienceModal.classList.remove("open")}toggleFullscreen(){document.fullscreenElement?document.exitFullscreen?.().catch(()=>{}):document.documentElement.requestFullscreen?.().catch(()=>{})}togglePlay(){this.sm.setPlaying(!this.sm.playing),this.setPlayButtonState(this.sm.playing),this.sm.playing?this.narrator.cur?this.narrator.resume():this.narrator.lastDone!==xe[this.currentChapterIdx].id&&this._sayCurrent():this.narrator.pause()}_renderVoiceButton(){const t=this.narrator.enabled;this.elVoiceBtn.setAttribute("aria-pressed",String(t)),this.elVoiceBtn.classList.toggle("active",t),this.elVoiceBtn.title=t?"Desligar narração (N)":"Ligar narração (N)",this.elVoiceBtn.setAttribute("aria-label",t?"Desligar narração":"Ligar narração")}_sayCurrent(){this.narrator.say(this.captionId,xe[this.currentChapterIdx+1]?.id)}_showCaption(t){this.captionId!==t.id&&(this.captionId=t.id,this.captionWords=[],[[this.elSubject,t.subject],[this.elDetail,t.detail]].forEach(([e,n])=>{e.replaceChildren(...n.split(/\s+/).flatMap((s,r)=>{const o=document.createElement("span");return o.className="w",o.textContent=s,o.style.setProperty("--i",this.captionWords.length),this.captionWords.push(o),r?[" ",o]:[o]}))}))}_updateSpokenWords(){const t=this.narrator.update(),e=t!==null&&this.narrator.cur.key===this.captionId;this.elCaption.classList.toggle("narrando",e),e&&this.captionWords.forEach((n,s)=>n.classList.toggle("dita",s<t))}setPlayButtonState(t){this.elPlay.setAttribute("aria-label",t?"Pausar viagem":"Iniciar viagem"),this.elPlayIcon.setAttribute("href",t?"#ico-pause":"#ico-play"),this.acordar()}onTimeUpdate(t){const e=t/Je*100;this.elElapsed.style.width=`${e}%`,this.elHandle.style.left=`${e}%`,this.elCurTime.textContent=Ur(t);const n=Ug(t);this.elScaleReadout.textContent=Ng(n),this.audio.updateScale(n),this._updateSpokenWords()}updateChapterUI(t,e=!0){this.currentChapterIdx=t;const n=xe[t];n&&(!this.sm.flying&&!this.inspectedNucleon&&(this._showCaption(n),Math.abs(this.sm.targetTime-this.sm.time)>5.05?this.narrator.stop():e&&this._sayCurrent()),this.elScaleUnit.textContent=n.unitName,this.elChaptersList.querySelectorAll(".chapter-item").forEach((s,r)=>{s.classList.toggle("here",r===t)}),this._renderActions())}onNucleonInspect(t){this.inspectedNucleon=t,t?(this._showCaption(t.caption),this._sayCurrent()):(this.narrator.stop(),this._showCaption(xe[this.currentChapterIdx])),this._renderActions()}onViewModified(t){this.viewModified=t,this._renderActions()}enterFlightUI(){this.sm.enterFlightMode(),document.body.classList.add("flying"),this._showCaption(Oa.flight),this._sayCurrent(),this._renderActions()}exitFlightUI(){this.sm.exitFlightMode(),document.body.classList.remove("flying"),this.narrator.stop(),this.updateChapterUI(this.currentChapterIdx,!1)}_renderActions(){if(this.elActions.innerHTML="",this.sm.flying)return;const t=xe[this.currentChapterIdx];if(t){if(t.actions.includes("pulse")){const e=document.createElement("button");e.type="button",e.className="pill",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-pulse"></use></svg><span>Enviar pulso</span>',e.addEventListener("click",()=>{this.sm.triggerPulse(),this.audio.playPulse(t.exponent<0?1.25:.72)}),this.elActions.appendChild(e)}if(t.actions.includes("fly")){const e=document.createElement("button");e.type="button",e.className="pill accent",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-fly"></use></svg><span>Voar livre</span>',e.addEventListener("click",()=>this.enterFlightUI()),this.elActions.appendChild(e)}if(this.viewModified){const e=document.createElement("button");e.type="button",e.className="pill",e.innerHTML='<svg viewBox="0 0 24 24"><use href="#ico-reset"></use></svg><span>Resetar visão</span>',e.addEventListener("click",()=>this.sm.resetView()),this.elActions.appendChild(e)}}}}const Zv=document.getElementById("world"),jv=document.getElementById("loader"),Rh=new Gv,Ph=new qv(Rh);let ts=null;const Ih=new kv(Zv,{getNarrationRemaining:()=>Ph.remaining,onTimeUpdate:i=>ts?.onTimeUpdate(i),onChapterChange:i=>ts?.updateChapterUI(i),onPlayStateChange:i=>ts?.setPlayButtonState(i),onViewModified:i=>ts?.onViewModified(i),onNucleonInspect:i=>ts?.onNucleonInspect(i)});ts=new Yv(Ih,Rh,Ph);const $v=document.getElementById("loader-anel");Ih.aquecer(i=>{$v.style.strokeDashoffset=String(1-i)}).then(()=>{jv.classList.add("hidden"),document.body.classList.add("pronto")});
