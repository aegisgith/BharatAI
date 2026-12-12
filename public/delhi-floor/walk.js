(()=>{var Ts={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},As={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Vf=0,gu=1,Wf=2;var $s=1,Xf=2,na=3,Rs=0,bn=1,In=2,js=0,ia=1,sa=2,_u=3,xu=4,qf=5;var Qs=100,Yf=101,Zf=102,Jf=103,Kf=104,$f=200,jf=201,Qf=202,tp=203,yu=204,vu=205,ep=206,np=207,ip=208,sp=209,rp=210,ap=211,op=212,lp=213,cp=214,Pl=0,Il=1,Ll=2,Ur=3,Dl=4,Nl=5,Ul=6,Fl=7,fc=0,hp=1,up=2,Hi=0,Mu=1,Su=2,bu=3,Eu=4,wu=5,Tu=6,vo=7;var Au=300,tr=301,ra=302,pc=303,mc=304,Ws=1e3,Fi=1001,Ol=1002,gn=1003,dp=1004;var Mo=1005;var Vn=1006,gc=1007;var ss=1008;var Zn=1009,Ru=1010,Cu=1011,aa=1012,_c=1013,Ei=1014,di=1015,wi=1016,xc=1017,yc=1018,er=1020,Pu=35902,Iu=35899,Lu=1021,Du=1022,Ti=1023,es=1026,rs=1027,vc=1028,Mc=1029,Cs=1030,Sc=1031;var bc=1033,So=33776,bo=33777,Eo=33778,wo=33779,Ec=35840,wc=35841,Tc=35842,Ac=35843,Rc=36196,Cc=37492,Pc=37496,Ic=37488,Lc=37489,To=37490,Dc=37491,Nc=37808,Uc=37809,Fc=37810,Oc=37811,Bc=37812,kc=37813,zc=37814,Hc=37815,Gc=37816,Vc=37817,Wc=37818,Xc=37819,qc=37820,Yc=37821,Zc=36492,Jc=36494,Kc=36495,$c=36283,jc=36284,Ao=36285,Qc=36286;var Ba=2300,Bl=2301,Rl=2302,nu=2303,iu=2400,su=2401,ru=2402;var fp=3200;var Ro=0,pp=1,as="",Pn="srgb",ka="srgb-linear",za="linear",Le="srgb";var Cl=7680;var mp=519,gp=512,_p=513,xp=514,Nu=515,yp=516,vp=517,Uu=518,Fu=519,Ou=35044;var Bu="300 es",ui=2e3,Fr=2001;function N0(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function U0(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Ha(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Mp(){let n=Ha("canvas");return n.style.display="block",n}var ef={},Or=null;function Ga(...n){let t="THREE."+n.shift();Or?Or("log",t,...n):console.log(t,...n)}function Sp(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Kt(...n){n=Sp(n);let t="THREE."+n.shift();if(Or)Or("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function jt(...n){n=Sp(n);let t="THREE."+n.shift();if(Or)Or("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Na(...n){let t=n.join(" ");t in ef||(ef[t]=!0,Kt(...n))}function bp(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Ep={[Pl]:Pl,[Ll]:Ul,[Dl]:Dl,[Ur]:Nl,[Il]:Il,[Ul]:Ll,[Fl]:Fl,[Nl]:Ur},Mi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],nf=1234567,Dr=Math.PI/180,Xs=180/Math.PI;function os(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Rn[n&255]+Rn[n>>8&255]+Rn[n>>16&255]+Rn[n>>24&255]+"-"+Rn[t&255]+Rn[t>>8&255]+"-"+Rn[t>>16&15|64]+Rn[t>>24&255]+"-"+Rn[e&63|128]+Rn[e>>8&255]+"-"+Rn[e>>16&255]+Rn[e>>24&255]+Rn[i&255]+Rn[i>>8&255]+Rn[i>>16&255]+Rn[i>>24&255]).toLowerCase()}function he(n,t,e){return Math.max(t,Math.min(e,n))}function ku(n,t){return(n%t+t)%t}function F0(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function O0(n,t,e){return n!==t?(e-n)/(t-n):0}function Ua(n,t,e){return(1-e)*n+e*t}function B0(n,t,e,i){return Ua(n,t,1-Math.exp(-e*i))}function k0(n,t=1){return t-Math.abs(ku(n,t*2)-t)}function z0(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function H0(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function G0(n,t){return n+Math.floor(Math.random()*(t-n+1))}function V0(n,t){return n+Math.random()*(t-n)}function W0(n){return n*(.5-Math.random())}function X0(n){n!==void 0&&(nf=n);let t=nf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function q0(n){return n*Dr}function Y0(n){return n*Xs}function Z0(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function J0(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function zu(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function K0(n,t,e,i,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),d=a((t-i)/2),f=r((i-t)/2),p=a((i-t)/2);switch(s){case"XYX":n.set(o*h,l*u,l*d,o*c);break;case"YZY":n.set(l*d,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*d,o*h,o*c);break;case"XZX":n.set(o*h,l*p,l*f,o*c);break;case"YXY":n.set(l*f,o*h,l*p,o*c);break;case"ZYZ":n.set(l*p,l*f,o*h,o*c);break;default:Kt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function th(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hu(n,t){if(t.constructor===Float32Array)return n;let e=th(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function Gu(n,t){if(t.constructor===Float32Array)return n;let e=th(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var Vu={DEG2RAD:Dr,RAD2DEG:Xs,generateUUID:os,clamp:he,euclideanModulo:ku,mapLinear:F0,inverseLerp:O0,lerp:Ua,damp:B0,pingpong:k0,smoothstep:z0,smootherstep:H0,randInt:G0,randFloat:V0,randFloatSpread:W0,seededRandom:X0,degToRad:q0,radToDeg:Y0,isPowerOfTwo:Z0,ceilPowerOfTwo:J0,floorPowerOfTwo:zu,setQuaternionFromProperEuler:K0,normalize:Gu,denormalize:Hu},Ju=class Ju{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(he(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(he(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ju.prototype.isVector2=!0;var rt=Ju,_n=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],f=r[a+1],p=r[a+2],y=r[a+3];if(u!==y||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*y;g<0&&(d=-d,f=-f,p=-p,y=-y,g=-g);let m=1-o;if(g<.9995){let x=Math.acos(g),b=Math.sin(x);m=Math.sin(m*x)/b,o=Math.sin(o*x)/b,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+y*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+y*o;let x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),d=l(i/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Kt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(he(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ku=class Ku{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(sf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(sf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),h=2*(o*e-r*s),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(he(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ph.copy(this).projectOnVector(t),this.sub(Ph)}reflect(t){return this.sub(Ph.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(he(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ku.prototype.isVector3=!0;var L=Ku,Ph=new L,sf=new _n,$u=class $u{constructor(t,e,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],y=s[0],g=s[3],m=s[6],x=s[1],b=s[4],M=s[7],T=s[2],E=s[5],_=s[8];return r[0]=a*y+o*x+l*T,r[3]=a*g+o*b+l*E,r[6]=a*m+o*M+l*_,r[1]=c*y+h*x+u*T,r[4]=c*g+h*b+u*E,r[7]=c*m+h*M+u*_,r[2]=d*y+f*x+p*T,r[5]=d*g+f*b+p*E,r[8]=d*m+f*M+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=u*y,t[1]=(s*c-h*i)*y,t[2]=(o*i-s*a)*y,t[3]=d*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(i*l-c*e)*y,t[8]=(a*e-i*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Na("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ih.makeScale(t,e)),this}rotate(t){return Na("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ih.makeRotation(-t)),this}translate(t,e){return Na("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ih.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};$u.prototype.isMatrix3=!0;var ee=$u,Ih=new ee,rf=new ee().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),af=new ee().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $0(){let n={enabled:!0,workingColorSpace:ka,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Le&&(s.r=ts(s.r),s.g=ts(s.g),s.b=ts(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Le&&(s.r=Nr(s.r),s.g=Nr(s.g),s.b=Nr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===as?za:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ka]:{primaries:t,whitePoint:i,transfer:za,toXYZ:rf,fromXYZ:af,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Pn},outputColorSpaceConfig:{drawingBufferColorSpace:Pn}},[Pn]:{primaries:t,whitePoint:i,transfer:Le,toXYZ:rf,fromXYZ:af,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Pn}}}),n}var Ee=$0();function ts(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Nr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var mr,kl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{mr===void 0&&(mr=Ha("canvas")),mr.width=t.width,mr.height=t.height;let s=mr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=mr}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ha("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ts(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ts(e[i]/255)*255):e[i]=ts(e[i]);return{data:e,width:t.width,height:t.height}}else return Kt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},j0=0,Br=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:j0++}),this.uuid=os(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Lh(s[a].image)):r.push(Lh(s[a]))}else r=Lh(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Lh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?kl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Kt("Texture: Unable to serialize Texture."),{})}var Q0=0,Dh=new L,Sn=class n extends Mi{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Fi,s=Fi,r=Vn,a=ss,o=Ti,l=Zn,c=n.DEFAULT_ANISOTROPY,h=as){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Q0++}),this.uuid=os(),this.name="",this.source=new Br(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ee,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Dh).x}get height(){return this.source.getSize(Dh).y}get depth(){return this.source.getSize(Dh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Kt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Kt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Au)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ws:t.x=t.x-Math.floor(t.x);break;case Fi:t.x=t.x<0?0:1;break;case Ol:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ws:t.y=t.y-Math.floor(t.y);break;case Fi:t.y=t.y<0?0:1;break;case Ol:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=Au;Sn.DEFAULT_ANISOTROPY=1;var ju=class ju{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],y=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,M=(f+1)/2,T=(m+1)/2,E=(h+d)/4,_=(u+y)/4,v=(p+g)/4;return b>M&&b>T?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=E/i,r=_/i):M>T?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=E/s,r=v/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=_/r,s=v/r),this.set(i,s,r,e),this}let x=Math.sqrt((g-p)*(g-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(g-p)/x,this.y=(u-y)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this.w=he(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this.w=he(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(he(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};ju.prototype.isVector4=!0;var Ve=ju,zl=class extends Mi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Vn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ve(0,0,t,e),this.scissorTest=!1,this.viewport=new Ve(0,0,t,e),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Sn({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Vn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Br(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ni=class extends zl{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Va=class extends Sn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=gn,this.minFilter=gn,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Hl=class extends Sn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=gn,this.minFilter=gn,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var dc=class dc{constructor(t,e,i,s,r,a,o,l,c,h,u,d,f,p,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,h,u,d,f,p,y,g)}set(t,e,i,s,r,a,o,l,c,h,u,d,f,p,y,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dc().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/gr.setFromMatrixColumn(t,0).length(),r=1/gr.setFromMatrixColumn(t,1).length(),a=1/gr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,p=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-y*c,e[9]=-o*l,e[2]=y-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,p=c*h,y=c*u;e[0]=d+y*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=y+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,p=c*h,y=c*u;e[0]=d-y*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,p=o*h,y=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,p=o*l,y=o*c;e[0]=l*h,e[4]=y-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*l,f=a*c,p=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(tg,t,eg)}lookAt(t,e,i){let s=this.elements;return Qn.subVectors(t,e),Qn.lengthSq()===0&&(Qn.z=1),Qn.normalize(),ps.crossVectors(i,Qn),ps.lengthSq()===0&&(Math.abs(i.z)===1?Qn.x+=1e-4:Qn.z+=1e-4,Qn.normalize(),ps.crossVectors(i,Qn)),ps.normalize(),$o.crossVectors(Qn,ps),s[0]=ps.x,s[4]=$o.x,s[8]=Qn.x,s[1]=ps.y,s[5]=$o.y,s[9]=Qn.y,s[2]=ps.z,s[6]=$o.z,s[10]=Qn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],y=i[6],g=i[10],m=i[14],x=i[3],b=i[7],M=i[11],T=i[15],E=s[0],_=s[4],v=s[8],P=s[12],C=s[1],D=s[5],F=s[9],H=s[13],I=s[2],O=s[6],B=s[10],k=s[14],ut=s[3],W=s[7],K=s[11],nt=s[15];return r[0]=a*E+o*C+l*I+c*ut,r[4]=a*_+o*D+l*O+c*W,r[8]=a*v+o*F+l*B+c*K,r[12]=a*P+o*H+l*k+c*nt,r[1]=h*E+u*C+d*I+f*ut,r[5]=h*_+u*D+d*O+f*W,r[9]=h*v+u*F+d*B+f*K,r[13]=h*P+u*H+d*k+f*nt,r[2]=p*E+y*C+g*I+m*ut,r[6]=p*_+y*D+g*O+m*W,r[10]=p*v+y*F+g*B+m*K,r[14]=p*P+y*H+g*k+m*nt,r[3]=x*E+b*C+M*I+T*ut,r[7]=x*_+b*D+M*O+T*W,r[11]=x*v+b*F+M*B+T*K,r[15]=x*P+b*H+M*k+T*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],y=t[7],g=t[11],m=t[15],x=l*f-c*d,b=o*f-c*u,M=o*d-l*u,T=a*f-c*h,E=a*d-l*h,_=a*u-o*h;return e*(y*x-g*b+m*M)-i*(p*x-g*T+m*E)+s*(p*b-y*T+m*_)-r*(p*M-y*E+g*_)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],y=t[13],g=t[14],m=t[15],x=e*o-i*a,b=e*l-s*a,M=e*c-r*a,T=i*l-s*o,E=i*c-r*o,_=s*c-r*l,v=h*y-u*p,P=h*g-d*p,C=h*m-f*p,D=u*g-d*y,F=u*m-f*y,H=d*m-f*g,I=x*H-b*F+M*D+T*C-E*P+_*v;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/I;return t[0]=(o*H-l*F+c*D)*O,t[1]=(s*F-i*H-r*D)*O,t[2]=(y*_-g*E+m*T)*O,t[3]=(d*E-u*_-f*T)*O,t[4]=(l*C-a*H-c*P)*O,t[5]=(e*H-s*C+r*P)*O,t[6]=(g*M-p*_-m*b)*O,t[7]=(h*_-d*M+f*b)*O,t[8]=(a*F-o*C+c*v)*O,t[9]=(i*C-e*F-r*v)*O,t[10]=(p*E-y*M+m*x)*O,t[11]=(u*M-h*E-f*x)*O,t[12]=(o*P-a*D-l*v)*O,t[13]=(e*D-i*P+s*v)*O,t[14]=(y*b-p*T-g*x)*O,t[15]=(h*T-u*b+d*x)*O,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,y=a*h,g=a*u,m=o*u,x=l*c,b=l*h,M=l*u,T=i.x,E=i.y,_=i.z;return s[0]=(1-(y+m))*T,s[1]=(f+M)*T,s[2]=(p-b)*T,s[3]=0,s[4]=(f-M)*E,s[5]=(1-(d+m))*E,s[6]=(g+x)*E,s[7]=0,s[8]=(p+b)*_,s[9]=(g-x)*_,s[10]=(1-(d+y))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=gr.set(s[0],s[1],s[2]).length(),o=gr.set(s[4],s[5],s[6]).length(),l=gr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),xi.copy(this);let c=1/a,h=1/o,u=1/l;return xi.elements[0]*=c,xi.elements[1]*=c,xi.elements[2]*=c,xi.elements[4]*=h,xi.elements[5]*=h,xi.elements[6]*=h,xi.elements[8]*=u,xi.elements[9]*=u,xi.elements[10]*=u,e.setFromRotationMatrix(xi),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,s,r,a,o=ui,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s),p,y;if(l)p=r/(a-r),y=a*r/(a-r);else if(o===ui)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Fr)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=ui,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-s),d=-(e+t)/(e-t),f=-(i+s)/(i-s),p,y;if(l)p=1/(a-r),y=a/(a-r);else if(o===ui)p=-2/(a-r),y=-(a+r)/(a-r);else if(o===Fr)p=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};dc.prototype.isMatrix4=!0;var ne=dc,gr=new L,xi=new ne,tg=new L(0,0,0),eg=new L(1,1,1),ps=new L,$o=new L,Qn=new L,of=new ne,lf=new _n,Wn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-he(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-he(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(he(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Kt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return of.makeRotationFromQuaternion(t),this.setFromRotationMatrix(of,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return lf.setFromEuler(this),this.setFromQuaternion(lf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Wn.DEFAULT_ORDER="XYZ";var kr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ng=0,cf=new L,_r=new _n,Ji=new ne,jo=new L,ba=new L,ig=new L,sg=new _n,hf=new L(1,0,0),uf=new L(0,1,0),df=new L(0,0,1),ff={type:"added"},rg={type:"removed"},xr={type:"childadded",child:null},Nh={type:"childremoved",child:null},Ke=class n extends Mi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=os(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new L,e=new Wn,i=new _n,s=new L(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ne},normalMatrix:{value:new ee}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new kr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return _r.setFromAxisAngle(t,e),this.quaternion.multiply(_r),this}rotateOnWorldAxis(t,e){return _r.setFromAxisAngle(t,e),this.quaternion.premultiply(_r),this}rotateX(t){return this.rotateOnAxis(hf,t)}rotateY(t){return this.rotateOnAxis(uf,t)}rotateZ(t){return this.rotateOnAxis(df,t)}translateOnAxis(t,e){return cf.copy(t).applyQuaternion(this.quaternion),this.position.add(cf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(hf,t)}translateY(t){return this.translateOnAxis(uf,t)}translateZ(t){return this.translateOnAxis(df,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ji.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?jo.copy(t):jo.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ba.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ji.lookAt(ba,jo,this.up):Ji.lookAt(jo,ba,this.up),this.quaternion.setFromRotationMatrix(Ji),s&&(Ji.extractRotation(s.matrixWorld),_r.setFromRotationMatrix(Ji),this.quaternion.premultiply(_r.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ff),xr.child=t,this.dispatchEvent(xr),xr.child=null):jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(rg),Nh.child=t,this.dispatchEvent(Nh),Nh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ji.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ji.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ji),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ff),xr.child=t,this.dispatchEvent(xr),xr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ba,t,ig),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ba,sg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ke.DEFAULT_UP=new L(0,1,0);Ke.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ke.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Oi=class extends Ke{constructor(){super(),this.isGroup=!0,this.type="Group"}},ag={type:"move"},zr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Oi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Oi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Oi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let g=e.getJointPose(y,i),m=this._getHandJoint(c,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ag)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Oi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},wp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ms={h:0,s:0,l:0},Qo={h:0,s:0,l:0};function Uh(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var te=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Pn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ee.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Ee.workingColorSpace){return this.r=t,this.g=e,this.b=i,Ee.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Ee.workingColorSpace){if(t=ku(t,1),e=he(e,0,1),i=he(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Uh(a,r,t+1/3),this.g=Uh(a,r,t),this.b=Uh(a,r,t-1/3)}return Ee.colorSpaceToWorking(this,s),this}setStyle(t,e=Pn){function i(r){r!==void 0&&parseFloat(r)<1&&Kt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Kt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Kt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Pn){let i=wp[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Kt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ts(t.r),this.g=ts(t.g),this.b=ts(t.b),this}copyLinearToSRGB(t){return this.r=Nr(t.r),this.g=Nr(t.g),this.b=Nr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Pn){return Ee.workingToColorSpace(Cn.copy(this),t),Math.round(he(Cn.r*255,0,255))*65536+Math.round(he(Cn.g*255,0,255))*256+Math.round(he(Cn.b*255,0,255))}getHexString(t=Pn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ee.workingColorSpace){Ee.workingToColorSpace(Cn.copy(this),e);let i=Cn.r,s=Cn.g,r=Cn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Ee.workingColorSpace){return Ee.workingToColorSpace(Cn.copy(this),e),t.r=Cn.r,t.g=Cn.g,t.b=Cn.b,t}getStyle(t=Pn){Ee.workingToColorSpace(Cn.copy(this),t);let e=Cn.r,i=Cn.g,s=Cn.b;return t!==Pn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(ms),this.setHSL(ms.h+t,ms.s+e,ms.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ms),t.getHSL(Qo);let i=Ua(ms.h,Qo.h,e),s=Ua(ms.s,Qo.s,e),r=Ua(ms.l,Qo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Cn=new te;te.NAMES=wp;var Wa=class n{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new te(t),this.near=e,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},qs=class extends Ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wn,this.environmentIntensity=1,this.environmentRotation=new Wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},yi=new L,Ki=new L,Fh=new L,$i=new L,yr=new L,vr=new L,pf=new L,Oh=new L,Bh=new L,kh=new L,zh=new Ve,Hh=new Ve,Gh=new Ve,Ui=class n{constructor(t=new L,e=new L,i=new L){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),yi.subVectors(t,e),s.cross(yi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){yi.subVectors(s,e),Ki.subVectors(i,e),Fh.subVectors(t,e);let a=yi.dot(yi),o=yi.dot(Ki),l=yi.dot(Fh),c=Ki.dot(Ki),h=Ki.dot(Fh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,$i)===null?!1:$i.x>=0&&$i.y>=0&&$i.x+$i.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,$i)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,$i.x),l.addScaledVector(a,$i.y),l.addScaledVector(o,$i.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return zh.setScalar(0),Hh.setScalar(0),Gh.setScalar(0),zh.fromBufferAttribute(t,e),Hh.fromBufferAttribute(t,i),Gh.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(zh,r.x),a.addScaledVector(Hh,r.y),a.addScaledVector(Gh,r.z),a}static isFrontFacing(t,e,i,s){return yi.subVectors(i,e),Ki.subVectors(t,e),yi.cross(Ki).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return yi.subVectors(this.c,this.b),Ki.subVectors(this.a,this.b),yi.cross(Ki).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;yr.subVectors(s,i),vr.subVectors(r,i),Oh.subVectors(t,i);let l=yr.dot(Oh),c=vr.dot(Oh);if(l<=0&&c<=0)return e.copy(i);Bh.subVectors(t,s);let h=yr.dot(Bh),u=vr.dot(Bh);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(yr,a);kh.subVectors(t,r);let f=yr.dot(kh),p=vr.dot(kh);if(p>=0&&f<=p)return e.copy(r);let y=f*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(vr,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return pf.subVectors(r,s),o=(u-h)/(u-h+(f-p)),e.copy(s).addScaledVector(pf,o);let m=1/(g+y+d);return a=y*m,o=d*m,e.copy(i).addScaledVector(yr,a).addScaledVector(vr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ki=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(vi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(vi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=vi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,vi):vi.fromBufferAttribute(r,a),vi.applyMatrix4(t.matrixWorld),this.expandByPoint(vi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),tl.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),tl.copy(i.boundingBox)),tl.applyMatrix4(t.matrixWorld),this.union(tl)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,vi),vi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ea),el.subVectors(this.max,Ea),Mr.subVectors(t.a,Ea),Sr.subVectors(t.b,Ea),br.subVectors(t.c,Ea),gs.subVectors(Sr,Mr),_s.subVectors(br,Sr),zs.subVectors(Mr,br);let e=[0,-gs.z,gs.y,0,-_s.z,_s.y,0,-zs.z,zs.y,gs.z,0,-gs.x,_s.z,0,-_s.x,zs.z,0,-zs.x,-gs.y,gs.x,0,-_s.y,_s.x,0,-zs.y,zs.x,0];return!Vh(e,Mr,Sr,br,el)||(e=[1,0,0,0,1,0,0,0,1],!Vh(e,Mr,Sr,br,el))?!1:(nl.crossVectors(gs,_s),e=[nl.x,nl.y,nl.z],Vh(e,Mr,Sr,br,el))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,vi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(vi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ji[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ji[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ji[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ji[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ji[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ji[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ji[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ji[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ji),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ji=[new L,new L,new L,new L,new L,new L,new L,new L],vi=new L,tl=new ki,Mr=new L,Sr=new L,br=new L,gs=new L,_s=new L,zs=new L,Ea=new L,el=new L,nl=new L,Hs=new L;function Vh(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Hs.fromArray(n,r);let o=s.x*Math.abs(Hs.x)+s.y*Math.abs(Hs.y)+s.z*Math.abs(Hs.z),l=t.dot(Hs),c=e.dot(Hs),h=i.dot(Hs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var tn=new L,il=new rt,og=0,Mn=class extends Mi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:og++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ou,this.updateRanges=[],this.gpuType=di,this.version=0,this._normalizationScale=t!==void 0?th(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)il.fromBufferAttribute(this,e),il.applyMatrix3(t),this.setXY(e,il.x,il.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.applyMatrix3(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.applyMatrix4(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.applyNormalMatrix(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.transformDirection(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gu(t,this.array)}};var Xa=class extends Mn{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var qa=class extends Mn{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var re=class extends Mn{constructor(t,e,i){super(new Float32Array(t),e,i)}},lg=new ki,wa=new L,Wh=new L,ns=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):lg.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;wa.subVectors(t,this.center);let e=wa.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(wa,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Wh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(wa.copy(t.center).add(Wh)),this.expandByPoint(wa.copy(t.center).sub(Wh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},cg=0,hi=new ne,Xh=new Ke,Er=new L,ti=new ki,Ta=new ki,pn=new L,We=class n extends Mi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cg++}),this.uuid=os(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(N0(t)?qa:Xa)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ee().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return hi.makeRotationFromQuaternion(t),this.applyMatrix4(hi),this}rotateX(t){return hi.makeRotationX(t),this.applyMatrix4(hi),this}rotateY(t){return hi.makeRotationY(t),this.applyMatrix4(hi),this}rotateZ(t){return hi.makeRotationZ(t),this.applyMatrix4(hi),this}translate(t,e,i){return hi.makeTranslation(t,e,i),this.applyMatrix4(hi),this}scale(t,e,i){return hi.makeScale(t,e,i),this.applyMatrix4(hi),this}lookAt(t){return Xh.lookAt(t),Xh.updateMatrix(),this.applyMatrix4(Xh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Er).negate(),this.translate(Er.x,Er.y,Er.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new re(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Kt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ki);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];ti.setFromBufferAttribute(r),this.morphTargetsRelative?(pn.addVectors(this.boundingBox.min,ti.min),this.boundingBox.expandByPoint(pn),pn.addVectors(this.boundingBox.max,ti.max),this.boundingBox.expandByPoint(pn)):(this.boundingBox.expandByPoint(ti.min),this.boundingBox.expandByPoint(ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ns);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let i=this.boundingSphere.center;if(ti.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ta.setFromBufferAttribute(o),this.morphTargetsRelative?(pn.addVectors(ti.min,Ta.min),ti.expandByPoint(pn),pn.addVectors(ti.max,Ta.max),ti.expandByPoint(pn)):(ti.expandByPoint(Ta.min),ti.expandByPoint(Ta.max))}ti.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)pn.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(pn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)pn.fromBufferAttribute(o,c),l&&(Er.fromBufferAttribute(t,c),pn.add(Er)),s=Math.max(s,i.distanceToSquared(pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Mn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let P=0;P<i.count;P++)o[P]=new L,l[P]=new L;let h=new L,u=new L,d=new L,f=new rt,p=new rt,y=new rt,g=new L,m=new L;function x(P,C,D){c[P]=c[C]=c[D]=1,h.fromBufferAttribute(i,P),u.fromBufferAttribute(i,C),d.fromBufferAttribute(i,D),f.fromBufferAttribute(r,P),p.fromBufferAttribute(r,C),y.fromBufferAttribute(r,D),u.sub(h),d.sub(h),p.sub(f),y.sub(f);let F=1/(p.x*y.y-y.x*p.y);isFinite(F)&&(g.copy(u).multiplyScalar(y.y).addScaledVector(d,-p.y).multiplyScalar(F),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-y.x).multiplyScalar(F),o[P].add(g),o[C].add(g),o[D].add(g),l[P].add(m),l[C].add(m),l[D].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let P=0,C=b.length;P<C;++P){let D=b[P],F=D.start,H=D.count;for(let I=F,O=F+H;I<O;I+=3)x(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let M=new L,T=new L,E=new L,_=new L;function v(P){E.fromBufferAttribute(s,P),_.copy(E);let C=o[P];M.copy(C),M.sub(E.multiplyScalar(E.dot(C))).normalize(),T.crossVectors(_,C);let F=T.dot(l[P])<0?-1:1;a.setXYZW(P,M.x,M.y,M.z,F)}for(let P=0,C=i.count;P<C;++P)c[P]&&v(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Mn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),y=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)pn.fromBufferAttribute(t,e),pn.normalize(),t.setXYZ(e,pn.x,pn.y,pn.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Mn(d,h,u)}if(this.index===null)return Kt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gl=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ou,this.updateRanges=[],this.version=0,this.uuid=os()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=mf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=mf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function mf(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=os()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Gn=new L,Ya=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?th(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Gn.fromBufferAttribute(this,e),Gn.applyMatrix4(t),this.setXYZ(e,Gn.x,Gn.y,Gn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Gn.fromBufferAttribute(this,e),Gn.applyNormalMatrix(t),this.setXYZ(e,Gn.x,Gn.y,Gn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Gn.fromBufferAttribute(this,e),Gn.transformDirection(t),this.setXYZ(e,Gn.x,Gn.y,Gn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Ga("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Mn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Ga("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gu(t,this.data.array)}},qh=new L,hg=new L,ug=new ee,ei=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=qh.subVectors(i,e).cross(hg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(qh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||ug.getNormalMatrix(t),s=this.coplanarPoint(qh).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},dg=0,Si=class extends Mi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=os(),this.name="",this.type="Material",this.blending=ia,this.side=Rs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yu,this.blendDst=vu,this.blendEquation=Qs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new te(0,0,0),this.blendAlpha=0,this.depthFunc=Ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=mp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Cl,this.stencilZFail=Cl,this.stencilZPass=Cl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Kt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Kt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new te().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ei().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new rt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new rt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Hr=class extends Si{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new te(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},wr,Aa=new L,Tr=new L,Ar=new L,Rr=new rt,Ra=new rt,Tp=new ne,sl=new L,Ca=new L,rl=new L,gf=new rt,Yh=new rt,_f=new rt,Za=class extends Ke{constructor(t=new Hr){if(super(),this.isSprite=!0,this.type="Sprite",wr===void 0){wr=new We;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Gl(e,5);wr.setIndex([0,1,2,0,2,3]),wr.setAttribute("position",new Ya(i,3,0,!1)),wr.setAttribute("uv",new Ya(i,2,3,!1))}this.geometry=wr,this.material=t,this.center=new rt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&jt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Tr.setFromMatrixScale(this.matrixWorld),Tp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ar.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Tr.multiplyScalar(-Ar.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;al(sl.set(-.5,-.5,0),Ar,a,Tr,s,r),al(Ca.set(.5,-.5,0),Ar,a,Tr,s,r),al(rl.set(.5,.5,0),Ar,a,Tr,s,r),gf.set(0,0),Yh.set(1,0),_f.set(1,1);let o=t.ray.intersectTriangle(sl,Ca,rl,!1,Aa);if(o===null&&(al(Ca.set(-.5,.5,0),Ar,a,Tr,s,r),Yh.set(0,1),o=t.ray.intersectTriangle(sl,rl,Ca,!1,Aa),o===null))return;let l=t.ray.origin.distanceTo(Aa);l<t.near||l>t.far||e.push({distance:l,point:Aa.clone(),uv:Ui.getInterpolation(Aa,sl,Ca,rl,gf,Yh,_f,new rt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e}};function al(n,t,e,i,s,r){Rr.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(Ra.x=r*Rr.x-s*Rr.y,Ra.y=s*Rr.x+r*Rr.y):Ra.copy(Rr),n.copy(t),n.x+=Ra.x,n.y+=Ra.y,n.applyMatrix4(Tp)}var Qi=new L,Zh=new L,ol=new L,ll=new L,ys=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Qi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Qi.copy(this.origin).addScaledVector(this.direction,e),Qi.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Zh.copy(t).add(e).multiplyScalar(.5),ol.copy(e).sub(t).normalize(),ll.copy(this.origin).sub(Zh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ol),o=ll.dot(this.direction),l=-ll.dot(ol),c=ll.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Zh).addScaledVector(ol,d),f}intersectSphere(t,e){if(t.radius<0)return null;Qi.subVectors(t.center,this.origin);let i=Qi.dot(this.direction),s=Qi.dot(Qi)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Qi)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,p=e.x-a.x,y=e.y-a.y,g=e.z-a.z,m=i.x-a.x,x=i.y-a.y,b=i.z-a.z,M=Math.abs(l),T=Math.abs(c),E=Math.abs(h),_,v,P,C,D,F,H,I,O,B,k,ut;if(M>=T&&M>=E?(P=l,F=u,O=p,ut=m,l>=0?(_=c,v=h,C=d,D=f,H=y,I=g,B=x,k=b):(_=h,v=c,C=f,D=d,H=g,I=y,B=b,k=x)):T>=E?(P=c,F=d,O=y,ut=x,c>=0?(_=h,v=l,C=f,D=u,H=g,I=p,B=b,k=m):(_=l,v=h,C=u,D=f,H=p,I=g,B=m,k=b)):(P=h,F=f,O=g,ut=b,h>=0?(_=l,v=c,C=u,D=d,H=p,I=y,B=m,k=x):(_=c,v=l,C=d,D=u,H=y,I=p,B=x,k=m)),P===0)return null;let W=_/P,K=v/P,nt=1/P,gt=C-W*F,Wt=D-K*F,Y=H-W*O,St=I-K*O,dt=B-W*ut,Ot=k-K*ut,Pt=dt*St-Ot*Y,qt=gt*Ot-Wt*dt,Z=Y*Wt-St*gt;if(s){if(Pt<0||qt<0||Z<0)return null}else if((Pt<0||qt<0||Z<0)&&(Pt>0||qt>0||Z>0))return null;let pt=Pt+qt+Z;if(pt===0)return null;let j=nt*(Pt*F+qt*O+Z*ut);return(pt>0?j<0:j>0)?null:this.at(j/pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},xe=class extends Si{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=fc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},xf=new ne,Gs=new ys,cl=new ns,yf=new L,hl=new L,ul=new L,dl=new L,Jh=new L,fl=new L,vf=new L,pl=new L,ye=class extends Ke{constructor(t=new We,e=new xe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){fl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Jh.fromBufferAttribute(u,t),a?fl.addScaledVector(Jh,h):fl.addScaledVector(Jh.sub(e),h))}e.add(fl)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),cl.copy(i.boundingSphere),cl.applyMatrix4(r),Gs.copy(t.ray).recast(t.near),!(cl.containsPoint(Gs.origin)===!1&&(Gs.intersectSphere(cl,yf)===null||Gs.origin.distanceToSquared(yf)>(t.far-t.near)**2))&&(xf.copy(r).invert(),Gs.copy(t.ray).applyMatrix4(xf),!(i.boundingBox!==null&&Gs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Gs)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let g=d[p],m=a[g.materialIndex],x=Math.max(g.start,f.start),b=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let M=x,T=b;M<T;M+=3){let E=o.getX(M),_=o.getX(M+1),v=o.getX(M+2);s=ml(this,m,t,i,c,h,u,E,_,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let g=p,m=y;g<m;g+=3){let x=o.getX(g),b=o.getX(g+1),M=o.getX(g+2);s=ml(this,a,t,i,c,h,u,x,b,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let g=d[p],m=a[g.materialIndex],x=Math.max(g.start,f.start),b=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let M=x,T=b;M<T;M+=3){let E=M,_=M+1,v=M+2;s=ml(this,m,t,i,c,h,u,E,_,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let g=p,m=y;g<m;g+=3){let x=g,b=g+1,M=g+2;s=ml(this,a,t,i,c,h,u,x,b,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function fg(n,t,e,i,s,r,a,o){let l;if(t.side===bn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===Rs,o),l===null)return null;pl.copy(o),pl.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(pl);return c<e.near||c>e.far?null:{distance:c,point:pl.clone(),object:n}}function ml(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,hl),n.getVertexPosition(l,ul),n.getVertexPosition(c,dl);let h=fg(n,t,e,i,hl,ul,dl,vf);if(h){let u=new L;Ui.getBarycoord(vf,hl,ul,dl,u),s&&(h.uv=Ui.getInterpolatedAttribute(s,o,l,c,u,new rt)),r&&(h.uv1=Ui.getInterpolatedAttribute(r,o,l,c,u,new rt)),a&&(h.normal=Ui.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new L,materialIndex:0};Ui.getNormal(hl,ul,dl,d.normal),h.face=d,h.barycoord=u}return h}var Ja=class extends Sn{constructor(t=null,e=1,i=1,s,r,a,o,l,c=gn,h=gn,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ka=class extends Mn{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Cr=new ne,Mf=new ne,gl=[],Sf=new ki,pg=new ne,Pa=new ye,Ia=new ns,en=class extends ye{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ka(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,pg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ki),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Cr),Sf.copy(t.boundingBox).applyMatrix4(Cr),this.boundingBox.union(Sf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ns),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Cr),Ia.copy(t.boundingSphere).applyMatrix4(Cr),this.boundingSphere.union(Ia)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Pa.geometry=this.geometry,Pa.material=this.material,Pa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ia.copy(this.boundingSphere),Ia.applyMatrix4(i),t.ray.intersectsSphere(Ia)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Cr),Mf.multiplyMatrices(i,Cr),Pa.matrixWorld=Mf,Pa.raycast(t,gl);for(let a=0,o=gl.length;a<o;a++){let l=gl[a];l.instanceId=r,l.object=this,e.push(l)}gl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ka(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ja(new Float32Array(s*this.count),s,this.count,vc,di));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Vs=new ns,mg=new rt(.5,.5),_l=new L,vs=class{constructor(t=new ei,e=new ei,i=new ei,s=new ei,r=new ei,a=new ei){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ui,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],y=r[9],g=r[10],m=r[11],x=r[12],b=r[13],M=r[14],T=r[15];if(s[0].setComponents(c-a,f-h,m-p,T-x).normalize(),s[1].setComponents(c+a,f+h,m+p,T+x).normalize(),s[2].setComponents(c+o,f+u,m+y,T+b).normalize(),s[3].setComponents(c-o,f-u,m-y,T-b).normalize(),i)s[4].setComponents(l,d,g,M).normalize(),s[5].setComponents(c-l,f-d,m-g,T-M).normalize();else if(s[4].setComponents(c-l,f-d,m-g,T-M).normalize(),e===ui)s[5].setComponents(c+l,f+d,m+g,T+M).normalize();else if(e===Fr)s[5].setComponents(l,d,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Vs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Vs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Vs)}intersectsSprite(t){Vs.center.set(0,0,0);let e=mg.distanceTo(t.center);return Vs.radius=.7071067811865476+e,Vs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Vs)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(_l.x=s.normal.x>0?t.max.x:t.min.x,_l.y=s.normal.y>0?t.max.y:t.min.y,_l.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(_l)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bf=new ne,Vl=class n{constructor(){this.coordinateSystem=ui,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];bf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new vs),i[s].setFromProjectionMatrix(bf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new vs),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new n().copy(this)}};var Ms=class extends Si{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new te(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Wl=new L,Xl=new L,Ef=new ne,La=new ys,xl=new ns,Kh=new L,wf=new L,Gr=class extends Ke{constructor(t=new We,e=new Ms){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)Wl.fromBufferAttribute(e,s-1),Xl.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=Wl.distanceTo(Xl);t.setAttribute("lineDistance",new re(i,1))}else Kt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),xl.copy(i.boundingSphere),xl.applyMatrix4(s),xl.radius+=r,t.ray.intersectsSphere(xl)===!1)return;Ef.copy(s).invert(),La.copy(t.ray).applyMatrix4(Ef);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=f,g=p-1;y<g;y+=c){let m=h.getX(y),x=h.getX(y+1),b=yl(this,t,La,l,m,x,y);b&&e.push(b)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(f),m=yl(this,t,La,l,y,g,p-1);m&&e.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let y=f,g=p-1;y<g;y+=c){let m=yl(this,t,La,l,y,y+1,y);m&&e.push(m)}if(this.isLineLoop){let y=yl(this,t,La,l,p-1,f,p-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function yl(n,t,e,i,s,r,a){let o=n.geometry.attributes.position;if(Wl.fromBufferAttribute(o,s),Xl.fromBufferAttribute(o,r),e.distanceSqToSegment(Wl,Xl,Kh,wf)>i)return;Kh.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Kh);if(!(c<t.near||c>t.far))return{distance:c,point:wf.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var Tf=new L,Af=new L,Vr=class extends Gr{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Tf.fromBufferAttribute(e,s),Af.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Tf.distanceTo(Af);t.setAttribute("lineDistance",new re(i,1))}else Kt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var $a=class extends Sn{constructor(t=[],e=tr,i,s,r,a,o,l,c,h){super(t,e,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Wr=class extends Sn{constructor(t,e,i,s,r,a,o,l,c){super(t,e,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var is=class extends Sn{constructor(t,e,i=Ei,s,r,a,o=gn,l=gn,c,h=es,u=1){if(h!==es&&h!==rs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Br(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ja=class extends is{constructor(t,e=Ei,i=tr,s,r,a=gn,o=gn,l,c=es){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Qa=class extends Sn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},$e=class n extends We{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,e,t,a,r,0),p("z","y","x",1,-1,i,e,-t,a,r,1),p("x","z","y",1,1,t,i,e,s,a,2),p("x","z","y",1,-1,t,i,-e,s,a,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new re(c,3)),this.setAttribute("normal",new re(h,3)),this.setAttribute("uv",new re(u,2));function p(y,g,m,x,b,M,T,E,_,v,P){let C=M/_,D=T/v,F=M/2,H=T/2,I=E/2,O=_+1,B=v+1,k=0,ut=0,W=new L;for(let K=0;K<B;K++){let nt=K*D-H;for(let gt=0;gt<O;gt++){let Wt=gt*C-F;W[y]=Wt*x,W[g]=nt*b,W[m]=I,c.push(W.x,W.y,W.z),W[y]=0,W[g]=0,W[m]=E>0?1:-1,h.push(W.x,W.y,W.z),u.push(gt/_),u.push(1-K/v),k+=1}}for(let K=0;K<v;K++)for(let nt=0;nt<_;nt++){let gt=d+nt+O*K,Wt=d+nt+O*(K+1),Y=d+(nt+1)+O*(K+1),St=d+(nt+1)+O*K;l.push(gt,Wt,St),l.push(Wt,Y,St),ut+=6}o.addGroup(f,ut,P),f+=ut,d+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Xr=class n extends We{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new L,h=new rt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=i+u/e*s;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new re(a,3)),this.setAttribute("normal",new re(o,3)),this.setAttribute("uv",new re(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Oe=class n extends We{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,y=[],g=i/2,m=0;x(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new re(u,3)),this.setAttribute("normal",new re(d,3)),this.setAttribute("uv",new re(f,2));function x(){let M=new L,T=new L,E=0,_=(e-t)/i;for(let v=0;v<=r;v++){let P=[],C=v/r,D=C*(e-t)+t;for(let F=0;F<=s;F++){let H=F/s,I=H*l+o,O=Math.sin(I),B=Math.cos(I);T.x=D*O,T.y=-C*i+g,T.z=D*B,u.push(T.x,T.y,T.z),M.set(O,_,B).normalize(),d.push(M.x,M.y,M.z),f.push(H,1-C),P.push(p++)}y.push(P)}for(let v=0;v<s;v++)for(let P=0;P<r;P++){let C=y[P][v],D=y[P+1][v],F=y[P+1][v+1],H=y[P][v+1];(t>0||P!==0)&&(h.push(C,D,H),E+=3),(e>0||P!==r-1)&&(h.push(D,F,H),E+=3)}c.addGroup(m,E,0),m+=E}function b(M){let T=p,E=new rt,_=new L,v=0,P=M===!0?t:e,C=M===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,g*C,0),d.push(0,C,0),f.push(.5,.5),p++;let D=p;for(let F=0;F<=s;F++){let I=F/s*l+o,O=Math.cos(I),B=Math.sin(I);_.x=P*B,_.y=g*C,_.z=P*O,u.push(_.x,_.y,_.z),d.push(0,C,0),E.x=O*.5+.5,E.y=B*.5*C+.5,f.push(E.x,E.y),p++}for(let F=0;F<s;F++){let H=T+F,I=D+F;M===!0?h.push(I,I+1,H):h.push(I+1,I,H),v+=3}c.addGroup(m,v,M===!0?1:2),m+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},qr=class n extends Oe{constructor(t=1,e=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ql=class n extends We{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new re(r,3)),this.setAttribute("normal",new re(r.slice(),3)),this.setAttribute("uv",new re(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){let b=new L,M=new L,T=new L;for(let E=0;E<e.length;E+=3)f(e[E+0],b),f(e[E+1],M),f(e[E+2],T),l(b,M,T,x)}function l(x,b,M,T){let E=T+1,_=[];for(let v=0;v<=E;v++){_[v]=[];let P=x.clone().lerp(M,v/E),C=b.clone().lerp(M,v/E),D=E-v;for(let F=0;F<=D;F++)F===0&&v===E?_[v][F]=P:_[v][F]=P.clone().lerp(C,F/D)}for(let v=0;v<E;v++)for(let P=0;P<2*(E-v)-1;P++){let C=Math.floor(P/2);P%2===0?(d(_[v][C+1]),d(_[v+1][C]),d(_[v][C])):(d(_[v][C+1]),d(_[v+1][C+1]),d(_[v+1][C]))}}function c(x){let b=new L;for(let M=0;M<r.length;M+=3)b.x=r[M+0],b.y=r[M+1],b.z=r[M+2],b.normalize().multiplyScalar(x),r[M+0]=b.x,r[M+1]=b.y,r[M+2]=b.z}function h(){let x=new L;for(let b=0;b<r.length;b+=3){x.x=r[b+0],x.y=r[b+1],x.z=r[b+2];let M=g(x)/2/Math.PI+.5,T=m(x)/Math.PI+.5;a.push(M,1-T)}p(),u()}function u(){for(let x=0;x<a.length;x+=6){let b=a[x+0],M=a[x+2],T=a[x+4],E=Math.max(b,M,T),_=Math.min(b,M,T);E>.9&&_<.1&&(b<.2&&(a[x+0]+=1),M<.2&&(a[x+2]+=1),T<.2&&(a[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,b){let M=x*3;b.x=t[M+0],b.y=t[M+1],b.z=t[M+2]}function p(){let x=new L,b=new L,M=new L,T=new L,E=new rt,_=new rt,v=new rt;for(let P=0,C=0;P<r.length;P+=9,C+=6){x.set(r[P+0],r[P+1],r[P+2]),b.set(r[P+3],r[P+4],r[P+5]),M.set(r[P+6],r[P+7],r[P+8]),E.set(a[C+0],a[C+1]),_.set(a[C+2],a[C+3]),v.set(a[C+4],a[C+5]),T.copy(x).add(b).add(M).divideScalar(3);let D=g(T);y(E,C+0,x,D),y(_,C+2,b,D),y(v,C+4,M,D)}}function y(x,b,M,T){T<0&&x.x===1&&(a[b]=x.x-1),M.x===0&&M.z===0&&(a[b]=T/2/Math.PI+.5)}function g(x){return Math.atan2(x.z,-x.x)}function m(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.detail)}};var vl=new L,Ml=new L,$h=new L,Sl=new Ui,Yr=class extends We{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let s=Math.pow(10,4),r=Math.cos(Dr*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d=new Map,f=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:y,b:g,c:m}=Sl;if(y.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),m.fromBufferAttribute(o,c[2]),Sl.getNormal($h),u[0]=`${Math.round(y.x*s)},${Math.round(y.y*s)},${Math.round(y.z*s)}`,u[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,u[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let x=0;x<3;x++){let b=(x+1)%3,M=u[x],T=u[b],E=Sl[h[x]],_=Sl[h[b]],v=`${M}_${T}`,P=`${T}_${M}`,C=d.get(P);C?($h.dot(C.normal)<=r&&(f.push(E.x,E.y,E.z),f.push(_.x,_.y,_.z)),d.set(P,null)):d.has(v)||d.set(v,{index0:c[x],index1:c[b],normal:$h.clone()})}}for(let p of d.values())if(p){let{index0:y,index1:g}=p;vl.fromBufferAttribute(o,y),Ml.fromBufferAttribute(o,g),f.push(vl.x,vl.y,vl.z),f.push(Ml.x,Ml.y,Ml.z)}this.setAttribute("position",new re(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Kt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let h=i[s],d=i[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new rt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new L,s=[],r=[],a=[],o=new L,l=new ne;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(he(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(he(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Zr=class extends ii{constructor(t=0,e=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new rt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Yl=class extends Zr{constructor(t,e,i,s,r,a){super(t,e,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Wu(){let n=0,t=0,e=0,i=0;function s(r,a,o,l){n=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return n+t*r+e*a+i*o}}}var Rf=new L,Cf=new L,jh=new Wu,Qh=new Wu,tu=new Wu,Jr=class extends ii{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new L){let i=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Cf.subVectors(s[0],s[1]).add(s[0]),c=Cf);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Rf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Rf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),p<1e-4&&(p=y),g<1e-4&&(g=y),jh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,y,g),Qh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,y,g),tu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,y,g)}else this.curveType==="catmullrom"&&(jh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Qh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),tu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(jh.calc(l),Qh.calc(l),tu.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new L().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Pf(n,t,e,i,s){let r=(i-t)*.5,a=(s-e)*.5,o=n*n,l=n*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*n+e}function gg(n,t){let e=1-n;return e*e*t}function _g(n,t){return 2*(1-n)*n*t}function xg(n,t){return n*n*t}function Fa(n,t,e,i){return gg(n,t)+_g(n,e)+xg(n,i)}function yg(n,t){let e=1-n;return e*e*e*t}function vg(n,t){let e=1-n;return 3*e*e*n*t}function Mg(n,t){return 3*(1-n)*n*n*t}function Sg(n,t){return n*n*n*t}function Oa(n,t,e,i,s){return yg(n,t)+vg(n,e)+Mg(n,i)+Sg(n,s)}var to=class extends ii{constructor(t=new rt,e=new rt,i=new rt,s=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new rt){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Oa(t,s.x,r.x,a.x,o.x),Oa(t,s.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Zl=class extends ii{constructor(t=new L,e=new L,i=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new L){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Oa(t,s.x,r.x,a.x,o.x),Oa(t,s.y,r.y,a.y,o.y),Oa(t,s.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},eo=class extends ii{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Jl=class extends ii{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},no=class extends ii{constructor(t=new rt,e=new rt,i=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new rt){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(Fa(t,s.x,r.x,a.x),Fa(t,s.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Kl=class extends ii{constructor(t=new L,e=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new L){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(Fa(t,s.x,r.x,a.x),Fa(t,s.y,r.y,a.y),Fa(t,s.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},io=class extends ii{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){let i=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(Pf(o,l.x,c.x,h.x,u.x),Pf(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new rt().fromArray(s))}return this}},au=Object.freeze({__proto__:null,ArcCurve:Yl,CatmullRomCurve3:Jr,CubicBezierCurve:to,CubicBezierCurve3:Zl,EllipseCurve:Zr,LineCurve:eo,LineCurve3:Jl,QuadraticBezierCurve:no,QuadraticBezierCurve3:Kl,SplineCurve:io}),$l=class extends ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new au[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(new au[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},so=class extends $l{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new eo(this.currentPoint.clone(),new rt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){let r=new no(this.currentPoint.clone(),new rt(t,e),new rt(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,a){let o=new to(this.currentPoint.clone(),new rt(t,e),new rt(i,s),new rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new io(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,s,r,a),this}absarc(t,e,i,s,r,a){return this.absellipse(t,e,i,i,s,r,a),this}ellipse(t,e,i,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,s,r,a,o,l),this}absellipse(t,e,i,s,r,a,o,l){let c=new Zr(t,e,i,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Ys=class extends so{constructor(t){super(t),this.uuid=os(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(new so().fromJSON(s))}return this}};function bg(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,r=Ap(n,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Rg(n,t,r,e)),n.length>80*e){o=n[0],l=n[1];let h=o,u=l;for(let d=e;d<s;d+=e){let f=n[d],p=n[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return ro(r,a,e,o,l,c,0),a}function Ap(n,t,e,i,s){let r;if(s===kg(n,t,e,i)>0)for(let a=t;a<e;a+=i)r=If(a/i|0,n[a],n[a+1],r);else for(let a=e-i;a>=t;a-=i)r=If(a/i|0,n[a],n[a+1],r);return r&&Kr(r,r.next)&&(oo(r),r=r.next),r}function Zs(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Kr(e,e.next)||Ye(e.prev,e,e.next)===0)){if(oo(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function ro(n,t,e,i,s,r,a){if(!n)return;!a&&r&&Dg(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?wg(n,i,s,r):Eg(n)){t.push(l.i,n.i,c.i),oo(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Tg(Zs(n),t),ro(n,t,e,i,s,r,2)):a===2&&Ag(n,t,e,i,s,r):ro(Zs(n),t,e,i,s,r,1);break}}}function Eg(n){let t=n.prev,e=n,i=n.next;if(Ye(t,e,i)>=0)return!1;let s=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),f=Math.max(o,l,c),p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Da(s,o,r,l,a,c,p.x,p.y)&&Ye(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function wg(n,t,e,i){let s=n.prev,r=n,a=n.next;if(Ye(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),y=Math.max(o,l,c),g=Math.max(h,u,d),m=ou(f,p,t,e,i),x=ou(y,g,t,e,i),b=n.prevZ,M=n.nextZ;for(;b&&b.z>=m&&M&&M.z<=x;){if(b.x>=f&&b.x<=y&&b.y>=p&&b.y<=g&&b!==s&&b!==a&&Da(o,h,l,u,c,d,b.x,b.y)&&Ye(b.prev,b,b.next)>=0||(b=b.prevZ,M.x>=f&&M.x<=y&&M.y>=p&&M.y<=g&&M!==s&&M!==a&&Da(o,h,l,u,c,d,M.x,M.y)&&Ye(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;b&&b.z>=m;){if(b.x>=f&&b.x<=y&&b.y>=p&&b.y<=g&&b!==s&&b!==a&&Da(o,h,l,u,c,d,b.x,b.y)&&Ye(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;M&&M.z<=x;){if(M.x>=f&&M.x<=y&&M.y>=p&&M.y<=g&&M!==s&&M!==a&&Da(o,h,l,u,c,d,M.x,M.y)&&Ye(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Tg(n,t){let e=n;do{let i=e.prev,s=e.next.next;!Kr(i,s)&&Cp(i,e,e.next,s)&&ao(i,s)&&ao(s,i)&&(t.push(i.i,e.i,s.i),oo(e),oo(e.next),e=n=s),e=e.next}while(e!==n);return Zs(e)}function Ag(n,t,e,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Fg(a,o)){let l=Pp(a,o);a=Zs(a,a.next),l=Zs(l,l.next),ro(a,t,e,i,s,r,0),ro(l,t,e,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Rg(n,t,e,i){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,l=r<a-1?t[r+1]*i:n.length,c=Ap(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Ug(c))}s.sort(Cg);for(let r=0;r<s.length;r++)e=Pg(s[r],e);return e}function Cg(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Pg(n,t){let e=Ig(n,t);if(!e)return t;let i=Pp(e,n);return Zs(i,i.next),Zs(e,e.next)}function Ig(n,t){let e=t,i=n.x,s=n.y,r=-1/0,a;if(Kr(n,e))return e;do{if(Kr(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Rp(s<c?i:r,s,l,c,s<c?r:i,s,e.x,e.y)){let u=Math.abs(s-e.y)/(i-e.x);ao(e,n)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Lg(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Lg(n,t){return Ye(n.prev,n,t.prev)<0&&Ye(t.next,n,n.next)<0}function Dg(n,t,e,i){let s=n;do s.z===0&&(s.z=ou(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Ng(s)}function Ng(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,e*=2}while(t>1);return n}function ou(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function Ug(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Rp(n,t,e,i,s,r,a,o){return(s-a)*(t-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(i-o)}function Da(n,t,e,i,s,r,a,o){return!(n===a&&t===o)&&Rp(n,t,e,i,s,r,a,o)}function Fg(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Og(n,t)&&(ao(n,t)&&ao(t,n)&&Bg(n,t)&&(Ye(n.prev,n,t.prev)||Ye(n,t.prev,t))||Kr(n,t)&&Ye(n.prev,n,n.next)>0&&Ye(t.prev,t,t.next)>0)}function Ye(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Kr(n,t){return n.x===t.x&&n.y===t.y}function Cp(n,t,e,i){let s=El(Ye(n,t,e)),r=El(Ye(n,t,i)),a=El(Ye(e,i,n)),o=El(Ye(e,i,t));return!!(s!==r&&a!==o||s===0&&bl(n,e,t)||r===0&&bl(n,i,t)||a===0&&bl(e,n,i)||o===0&&bl(e,t,i))}function bl(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function El(n){return n>0?1:n<0?-1:0}function Og(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Cp(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function ao(n,t){return Ye(n.prev,n,n.next)<0?Ye(n,t,n.next)>=0&&Ye(n,n.prev,t)>=0:Ye(n,t,n.prev)<0||Ye(n,n.next,t)<0}function Bg(n,t){let e=n,i=!1,s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Pp(n,t){let e=lu(n.i,n.x,n.y),i=lu(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function If(n,t,e,i){let s=lu(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function oo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function lu(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function kg(n,t,e,i){let s=0;for(let r=t,a=e-i;r<e;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var cu=class{static triangulate(t,e,i=2){return bg(t,e,i)}},Bi=class n{static area(t){let e=t.length,i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],r=[];Lf(t),Df(i,t);let a=t.length;e.forEach(Lf);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Df(i,e[l]);let o=cu.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Lf(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Df(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}var lo=class n extends We{constructor(t=new Ys([new rt(.5,.5),new rt(-.5,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new re(s,3)),this.setAttribute("uv",new re(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:zg,b,M=!1,T,E,_,v;if(m){b=m.getSpacedPoints(h),M=!0,d=!1;let X=m.isCatmullRomCurve3?m.closed:!1;T=m.computeFrenetFrames(h,X),E=new L,_=new L,v=new L}d||(g=0,f=0,p=0,y=0);let P=o.extractPoints(c),C=P.shape,D=P.holes;if(!Bi.isClockWise(C)){C=C.reverse();for(let X=0,ct=D.length;X<ct;X++){let ot=D[X];Bi.isClockWise(ot)&&(D[X]=ot.reverse())}}function H(X){let ot=10000000000000001e-36,bt=X[0];for(let _t=1;_t<=X.length;_t++){let Jt=_t%X.length,Bt=X[Jt],le=Bt.x-bt.x,_e=Bt.y-bt.y,Me=le*le+_e*_e,A=Math.max(Math.abs(Bt.x),Math.abs(Bt.y),Math.abs(bt.x),Math.abs(bt.y)),yt=ot*A*A;if(Me<=yt){X.splice(Jt,1),_t--;continue}bt=Bt}}H(C),D.forEach(H);let I=D.length,O=C;for(let X=0;X<I;X++){let ct=D[X];C=C.concat(ct)}function B(X,ct,ot){return ct||jt("ExtrudeGeometry: vec does not exist"),X.clone().addScaledVector(ct,ot)}let k=C.length;function ut(X,ct,ot){let bt,_t,Jt,Bt=X.x-ct.x,le=X.y-ct.y,_e=ot.x-X.x,Me=ot.y-X.y,A=Bt*Bt+le*le,yt=Bt*Me-le*_e;if(Math.abs(yt)>Number.EPSILON){let at=Math.sqrt(A),Ft=Math.sqrt(_e*_e+Me*Me),Q=ct.x-le/at,$t=ct.y+Bt/at,Nt=ot.x-Me/Ft,Xt=ot.y+_e/Ft,R=((Nt-Q)*Me-(Xt-$t)*_e)/(Bt*Me-le*_e);bt=Q+Bt*R-X.x,_t=$t+le*R-X.y;let S=bt*bt+_t*_t;if(S<=2)return new rt(bt,_t);Jt=Math.sqrt(S/2)}else{let at=!1;Bt>Number.EPSILON?_e>Number.EPSILON&&(at=!0):Bt<-Number.EPSILON?_e<-Number.EPSILON&&(at=!0):Math.sign(le)===Math.sign(Me)&&(at=!0),at?(bt=-le,_t=Bt,Jt=Math.sqrt(A)):(bt=Bt,_t=le,Jt=Math.sqrt(A/2))}return new rt(bt/Jt,_t/Jt)}let W=[];for(let X=0,ct=O.length,ot=ct-1,bt=X+1;X<ct;X++,ot++,bt++)ot===ct&&(ot=0),bt===ct&&(bt=0),W[X]=ut(O[X],O[ot],O[bt]);let K=[],nt,gt=W.concat();for(let X=0,ct=I;X<ct;X++){let ot=D[X];nt=[];for(let bt=0,_t=ot.length,Jt=_t-1,Bt=bt+1;bt<_t;bt++,Jt++,Bt++)Jt===_t&&(Jt=0),Bt===_t&&(Bt=0),nt[bt]=ut(ot[bt],ot[Jt],ot[Bt]);K.push(nt),gt=gt.concat(nt)}let Wt;if(g===0)Wt=Bi.triangulateShape(O,D);else{let X=[],ct=[];for(let ot=0;ot<g;ot++){let bt=ot/g,_t=f*Math.cos(bt*Math.PI/2),Jt=p*Math.sin(bt*Math.PI/2)+y;for(let Bt=0,le=O.length;Bt<le;Bt++){let _e=B(O[Bt],W[Bt],Jt);qt(_e.x,_e.y,-_t),bt===0&&X.push(_e)}for(let Bt=0,le=I;Bt<le;Bt++){let _e=D[Bt];nt=K[Bt];let Me=[];for(let A=0,yt=_e.length;A<yt;A++){let at=B(_e[A],nt[A],Jt);qt(at.x,at.y,-_t),bt===0&&Me.push(at)}bt===0&&ct.push(Me)}}Wt=Bi.triangulateShape(X,ct)}let Y=Wt.length,St=p+y;for(let X=0;X<k;X++){let ct=d?B(C[X],gt[X],St):C[X];M?(_.copy(T.normals[0]).multiplyScalar(ct.x),E.copy(T.binormals[0]).multiplyScalar(ct.y),v.copy(b[0]).add(_).add(E),qt(v.x,v.y,v.z)):qt(ct.x,ct.y,0)}for(let X=1;X<=h;X++)for(let ct=0;ct<k;ct++){let ot=d?B(C[ct],gt[ct],St):C[ct];M?(_.copy(T.normals[X]).multiplyScalar(ot.x),E.copy(T.binormals[X]).multiplyScalar(ot.y),v.copy(b[X]).add(_).add(E),qt(v.x,v.y,v.z)):qt(ot.x,ot.y,u/h*X)}for(let X=g-1;X>=0;X--){let ct=X/g,ot=f*Math.cos(ct*Math.PI/2),bt=p*Math.sin(ct*Math.PI/2)+y;for(let _t=0,Jt=O.length;_t<Jt;_t++){let Bt=B(O[_t],W[_t],bt);qt(Bt.x,Bt.y,u+ot)}for(let _t=0,Jt=D.length;_t<Jt;_t++){let Bt=D[_t];nt=K[_t];for(let le=0,_e=Bt.length;le<_e;le++){let Me=B(Bt[le],nt[le],bt);M?qt(Me.x,Me.y+b[h-1].y,b[h-1].x+ot):qt(Me.x,Me.y,u+ot)}}}dt(),Ot();function dt(){let X=s.length/3;if(d){let ct=0,ot=k*ct;for(let bt=0;bt<Y;bt++){let _t=Wt[bt];Z(_t[2]+ot,_t[1]+ot,_t[0]+ot)}ct=h+g*2,ot=k*ct;for(let bt=0;bt<Y;bt++){let _t=Wt[bt];Z(_t[0]+ot,_t[1]+ot,_t[2]+ot)}}else{for(let ct=0;ct<Y;ct++){let ot=Wt[ct];Z(ot[2],ot[1],ot[0])}for(let ct=0;ct<Y;ct++){let ot=Wt[ct];Z(ot[0]+k*h,ot[1]+k*h,ot[2]+k*h)}}i.addGroup(X,s.length/3-X,0)}function Ot(){let X=s.length/3,ct=0;Pt(O,ct),ct+=O.length;for(let ot=0,bt=D.length;ot<bt;ot++){let _t=D[ot];Pt(_t,ct),ct+=_t.length}i.addGroup(X,s.length/3-X,1)}function Pt(X,ct){let ot=X.length;for(;--ot>=0;){let bt=ot,_t=ot-1;_t<0&&(_t=X.length-1);for(let Jt=0,Bt=h+g*2;Jt<Bt;Jt++){let le=k*Jt,_e=k*(Jt+1),Me=ct+bt+le,A=ct+_t+le,yt=ct+_t+_e,at=ct+bt+_e;pt(Me,A,yt,at)}}}function qt(X,ct,ot){l.push(X),l.push(ct),l.push(ot)}function Z(X,ct,ot){j(X),j(ct),j(ot);let bt=s.length/3,_t=x.generateTopUV(i,s,bt-3,bt-2,bt-1);lt(_t[0]),lt(_t[1]),lt(_t[2])}function pt(X,ct,ot,bt){j(X),j(ct),j(bt),j(ct),j(ot),j(bt);let _t=s.length/3,Jt=x.generateSideWallUV(i,s,_t-6,_t-3,_t-2,_t-1);lt(Jt[0]),lt(Jt[1]),lt(Jt[3]),lt(Jt[1]),lt(Jt[2]),lt(Jt[3])}function j(X){s.push(l[X*3+0]),s.push(l[X*3+1]),s.push(l[X*3+2])}function lt(X){r.push(X.x),r.push(X.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return Hg(e,i,t)}static fromJSON(t,e){let i=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];i.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new au[s.type]().fromJSON(s)),new n(i,t.options)}},zg={generateTopUV:function(n,t,e,i,s){let r=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[s*3],h=t[s*3+1];return[new rt(r,a),new rt(o,l),new rt(c,h)]},generateSideWallUV:function(n,t,e,i,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[s*3],f=t[s*3+1],p=t[s*3+2],y=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new rt(a,1-l),new rt(c,1-u),new rt(d,1-p),new rt(y,1-m)]:[new rt(o,1-l),new rt(h,1-u),new rt(f,1-p),new rt(g,1-m)]}};function Hg(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var $r=class n extends ql{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}},Js=class n extends We{constructor(t=[new rt(0,-.5),new rt(.5,0),new rt(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=he(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new L,d=new rt,f=new L,p=new L,y=new L,g=0,m=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-g,f.z=m*0,y.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:y.normalize(),l.push(y.x,y.y,y.z);break;default:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),l.push(f.x,f.y,f.z),y.copy(p)}for(let x=0;x<=e;x++){let b=i+x*h*s,M=Math.sin(b),T=Math.cos(b);for(let E=0;E<=t.length-1;E++){u.x=t[E].x*M,u.y=t[E].y,u.z=t[E].x*T,a.push(u.x,u.y,u.z),d.x=x/e,d.y=E/(t.length-1),o.push(d.x,d.y);let _=l[3*E+0]*M,v=l[3*E+1],P=l[3*E+0]*T;c.push(_,v,P)}}for(let x=0;x<e;x++)for(let b=0;b<t.length-1;b++){let M=b+x*t.length,T=M,E=M+t.length,_=M+t.length+1,v=M+1;r.push(T,E,v),r.push(_,v,E)}this.setIndex(r),this.setAttribute("position",new re(a,3)),this.setAttribute("uv",new re(o,2)),this.setAttribute("normal",new re(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.points,t.segments,t.phiStart,t.phiLength)}};var bi=class n extends We{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],y=[],g=[];for(let m=0;m<h;m++){let x=m*d-a;for(let b=0;b<c;b++){let M=b*u-r;p.push(M,-x,0),y.push(0,0,1),g.push(b/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){let b=x+c*m,M=x+c*(m+1),T=x+1+c*(m+1),E=x+1+c*m;f.push(b,M,E),f.push(M,T,E)}this.setIndex(f),this.setAttribute("position",new re(p,3)),this.setAttribute("normal",new re(y,3)),this.setAttribute("uv",new re(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var jr=class n extends We{constructor(t=new Ys([new rt(0,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new re(s,3)),this.setAttribute("normal",new re(r,3)),this.setAttribute("uv",new re(a,2));function c(h){let u=s.length/3,d=h.extractPoints(e),f=d.shape,p=d.holes;Bi.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){let x=p[g];Bi.isClockWise(x)===!0&&(p[g]=x.reverse())}let y=Bi.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){let x=p[g];f=f.concat(x)}for(let g=0,m=f.length;g<m;g++){let x=f[g];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let g=0,m=y.length;g<m;g++){let x=y[g],b=x[0]+u,M=x[1]+u,T=x[2]+u;i.push(b,M,T),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return Gg(e,t)}static fromJSON(t,e){let i=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];i.push(a)}return new n(i,t.curveSegments)}};function Gg(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){let s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}var Yn=class n extends We{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,d=new L,f=[],p=[],y=[],g=[];for(let m=0;m<=i;m++){let x=[],b=m/i,M=a+b*o,T=t*Math.cos(M),E=Math.sqrt(t*t-T*T),_=0;m===0&&a===0?_=.5/e:m===i&&l===Math.PI&&(_=-.5/e);for(let v=0;v<=e;v++){let P=v/e,C=s+P*r;u.x=-E*Math.cos(C),u.y=T,u.z=E*Math.sin(C),p.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),g.push(P+_,1-b),x.push(c++)}h.push(x)}for(let m=0;m<i;m++)for(let x=0;x<e;x++){let b=h[m][x+1],M=h[m][x],T=h[m+1][x],E=h[m+1][x+1];(m!==0||a>0)&&f.push(b,M,E),(m!==i-1||l<Math.PI)&&f.push(M,T,E)}this.setIndex(f),this.setAttribute("position",new re(p,3)),this.setAttribute("normal",new re(y,3)),this.setAttribute("uv",new re(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var co=class n extends We{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new L,f=new L,p=new L;for(let y=0;y<=i;y++){let g=a+y/i*o;for(let m=0;m<=s;m++){let x=m/s*r;f.x=(t+e*Math.cos(g))*Math.cos(x),f.y=(t+e*Math.cos(g))*Math.sin(x),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(x),d.y=t*Math.sin(x),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(m/s),u.push(y/i)}}for(let y=1;y<=i;y++)for(let g=1;g<=s;g++){let m=(s+1)*y+g-1,x=(s+1)*(y-1)+g-1,b=(s+1)*(y-1)+g,M=(s+1)*y+g;l.push(m,x,M),l.push(x,b,M)}this.setIndex(l),this.setAttribute("position",new re(c,3)),this.setAttribute("normal",new re(h,3)),this.setAttribute("uv",new re(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function nr(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Nf(s))s.isRenderTargetTexture?(Kt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Nf(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function Ln(n){let t={};for(let e=0;e<n.length;e++){let i=nr(n[e]);for(let s in i)t[s]=i[s]}return t}function Nf(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Vg(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Xu(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ee.workingColorSpace}var Ip={clone:nr,merge:Ln},Wg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,zi=class extends Si{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wg,this.fragmentShader=Xg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=nr(t.uniforms),this.uniformsGroups=Vg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new te().setHex(s.value);break;case"v2":this.uniforms[i].value=new rt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new L().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Ve().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ee().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ne().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},jl=class extends zi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ge=class extends Si{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new te(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ro,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ho=class extends Si{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ro,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=fc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ql=class extends Si{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=fp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},tc=class extends Si{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Pr(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function wl(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Ss=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ec=class extends Ss{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:iu,endingEnd:iu}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case su:r=t,o=2*e-i;break;case ru:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case su:a=t,l=2*i-e;break;case ru:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-e)/(s-e),y=p*p,g=y*p,m=-d*g+2*d*y-d*p,x=(1+d)*g+(-1.5-2*d)*y+(-.5+d)*p+1,b=(-1-f)*g+(1.5+f)*y+.5*p,M=f*g-f*y;for(let T=0;T!==o;++T)r[T]=m*a[h+T]+x*a[c+T]+b*a[l+T]+M*a[u+T];return r}},nc=class extends Ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},ic=class extends Ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},sc=class extends Ss{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(s-e),y=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*y+a[l+g]*p;return r}let d=o*2,f=t-1;for(let p=0;p!==o;++p){let y=a[c+p],g=a[l+p],m=f*d+p*2,x=u[m],b=u[m+1],M=t*d+p*2,T=h[M],E=h[M+1],_=Yg(i,e,x,T,s);r[p]=Lp(_,y,b,E,g)}return r}};function Lp(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function qg(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function Yg(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=Lp(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let l=qg(r,t,e,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var si=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Pr(e,this.TimeBufferType),this.values=Pr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Pr(t.times,Array),values:Pr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),wl(t.settings)&&(i.settings={inTangents:Pr(t.settings.inTangents,Array),outTangents:Pr(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new ic(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new nc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ec(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new sc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ba:e=this.InterpolantFactoryMethodDiscrete;break;case Bl:e=this.InterpolantFactoryMethodLinear;break;case Rl:e=this.InterpolantFactoryMethodSmooth;break;case nu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Kt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ba;case this.InterpolantFactoryMethodLinear:return Bl;case this.InterpolantFactoryMethodSmooth:return Rl;case this.InterpolantFactoryMethodBezier:return nu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;wl(this.settings)&&(Uf(this.settings.inTangents,t),Uf(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;wl(this.settings)&&(Ff(this.settings.inTangents,t),Ff(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(jt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){jt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){jt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&U0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){jt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Rl,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let y=e[u+p];if(y!==e[d+p]||y!==e[f+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,wl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Uf(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function Ff(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=Bl;var bs=class extends si{constructor(t,e,i){super(t,e,i)}};bs.prototype.ValueTypeName="bool";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=Ba;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;var rc=class extends si{constructor(t,e,i,s){super(t,e,i,s)}};rc.prototype.ValueTypeName="color";var ac=class extends si{constructor(t,e,i,s){super(t,e,i,s)}};ac.prototype.ValueTypeName="number";var oc=class extends Ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)_n.slerpFlat(r,0,a,c-o,a,c,l);return r}},uo=class extends si{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new oc(this.times,this.values,this.getValueSize(),t)}};uo.prototype.ValueTypeName="quaternion";uo.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends si{constructor(t,e,i){super(t,e,i)}};Es.prototype.ValueTypeName="string";Es.prototype.ValueBufferType=Array;Es.prototype.DefaultInterpolation=Ba;Es.prototype.InterpolantFactoryMethodLinear=void 0;Es.prototype.InterpolantFactoryMethodSmooth=void 0;var lc=class extends si{constructor(t,e,i,s){super(t,e,i,s)}};lc.prototype.ValueTypeName="vector";var cc=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Dp=new cc,hc=class{constructor(t){this.manager=t!==void 0?t:Dp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};hc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ks=class extends Ke{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new te(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},fo=class extends Ks{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.groundColor=new te(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},eu=new ne,Of=new L,Bf=new L,Qr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.mapType=Zn,this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vs,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new Ve(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Of.setFromMatrixPosition(t.matrixWorld),e.position.copy(Of),Bf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Bf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){eu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(eu,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Fr||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(eu)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Tl=new L,Al=new _n,Ni=new L,po=class extends Ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=ui,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Tl,Al,Ni),Ni.x===1&&Ni.y===1&&Ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tl,Al,Ni.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Tl,Al,Ni),Ni.x===1&&Ni.y===1&&Ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tl,Al,Ni.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},xs=new L,kf=new rt,zf=new rt,mn=class extends po{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Xs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Dr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Xs*2*Math.atan(Math.tan(Dr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){xs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(xs.x,xs.y).multiplyScalar(-t/xs.z),xs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(xs.x,xs.y).multiplyScalar(-t/xs.z)}getViewSize(t,e){return this.getViewBounds(t,kf,zf),e.subVectors(zf,kf)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Dr*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},hu=class extends Qr{constructor(){super(new mn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,i=Xs*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(i!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=i,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},mo=class extends Ks{constructor(t,e,i=0,s=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.target=new Ke,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new hu}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},uu=class extends Qr{constructor(){super(new mn(90,1,.5,500)),this.isPointLightShadow=!0}},ws=class extends Ks{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new uu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},go=class extends po{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},du=class extends Qr{constructor(){super(new go(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_o=class extends Ks{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.target=new Ke,this.shadow=new du}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Ir=-90,Lr=1,ta=class extends Ke{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new mn(Ir,Lr,t,e);s.layers=this.layers,this.add(s);let r=new mn(Ir,Lr,t,e);r.layers=this.layers,this.add(r);let a=new mn(Ir,Lr,t,e);a.layers=this.layers,this.add(a);let o=new mn(Ir,Lr,t,e);o.layers=this.layers,this.add(o);let l=new mn(Ir,Lr,t,e);l.layers=this.layers,this.add(l);let c=new mn(Ir,Lr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===ui)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Fr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=y,t.setRenderTarget(i,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},uc=class extends mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var qu="\\[\\]\\.:\\/",Zg=new RegExp("["+qu+"]","g"),Yu="[^"+qu+"]",Jg="[^"+qu.replace("\\.","")+"]",Kg=/((?:WC+[\/:])*)/.source.replace("WC",Yu),$g=/(WCOD+)?/.source.replace("WCOD",Jg),jg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yu),Qg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yu),t_=new RegExp("^"+Kg+$g+jg+Qg+"$"),e_=["material","materials","bones","map"],fu=class{constructor(t,e,i){let s=i||Ge.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ge=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Zg,"")}static parseTrackName(t){let e=t_.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);e_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Kt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;jt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ge.Composite=fu;Ge.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ge.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ge.prototype.GetterByBindingType=[Ge.prototype._getValue_direct,Ge.prototype._getValue_array,Ge.prototype._getValue_arrayElement,Ge.prototype._getValue_toArray];Ge.prototype.SetterByBindingTypeAndVersioning=[[Ge.prototype._setValue_direct,Ge.prototype._setValue_direct_setNeedsUpdate,Ge.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ge.prototype._setValue_array,Ge.prototype._setValue_array_setNeedsUpdate,Ge.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ge.prototype._setValue_arrayElement,Ge.prototype._setValue_arrayElement_setNeedsUpdate,Ge.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ge.prototype._setValue_fromArray,Ge.prototype._setValue_fromArray_setNeedsUpdate,Ge.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var LS=new Float32Array(1);var Hf=new ne,xo=class{constructor(t,e,i=0,s=1/0){this.ray=new ys(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new kr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):jt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Hf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Hf),this}intersectObject(t,e=!0,i=[]){return pu(t,this,i,e),i.sort(Gf),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)pu(t[s],this,i,e);return i.sort(Gf),i}};function Gf(n,t){return n.distance-t.distance}function pu(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)pu(r[a],t,e,!0)}}var ea=class{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=he(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(he(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Qu=class Qu{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};Qu.prototype.isMatrix2=!0;var mu=Qu;var yo=class extends Mi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function Zu(n,t,e,i){let s=n_(i);switch(e){case Lu:return n*t;case vc:return n*t/s.components*s.byteLength;case Mc:return n*t/s.components*s.byteLength;case Cs:return n*t*2/s.components*s.byteLength;case Sc:return n*t*2/s.components*s.byteLength;case Du:return n*t*3/s.components*s.byteLength;case Ti:return n*t*4/s.components*s.byteLength;case bc:return n*t*4/s.components*s.byteLength;case So:case bo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Eo:case wo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case wc:case Ac:return Math.max(n,16)*Math.max(t,8)/4;case Ec:case Tc:return Math.max(n,8)*Math.max(t,8)/2;case Rc:case Cc:case Ic:case Lc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Pc:case To:case Dc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Nc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Uc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Fc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Oc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Bc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case kc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case zc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Hc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Gc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Vc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Wc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Xc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case qc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Yc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Zc:case Jc:case Kc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case $c:case jc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Ao:case Qc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function n_(n){switch(n){case Zn:case Ru:return{byteLength:1,components:1};case aa:case Cu:case wi:return{byteLength:2,components:1};case xc:case yc:return{byteLength:2,components:4};case Ei:case _c:case di:return{byteLength:4,components:1};case Pu:case Iu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Kt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function em(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function s_(n){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],y=u[f];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let y=u[f];n.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var r_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,a_=`#ifdef USE_ALPHAHASH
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
#endif`,o_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,l_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,c_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,h_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,u_=`#ifdef USE_AOMAP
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
#endif`,d_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,f_=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,p_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,m_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,g_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,__=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,x_=`#ifdef USE_IRIDESCENCE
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
#endif`,y_=`#ifdef USE_BUMPMAP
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
#endif`,v_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,M_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,S_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,b_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,E_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,w_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,T_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,A_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,R_=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,C_=`vec3 transformedNormal = objectNormal;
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
#endif`,P_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,I_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,L_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,D_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,N_="gl_FragColor = linearToOutputTexel( gl_FragColor );",U_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,F_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,O_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,B_=`#ifdef USE_ENVMAP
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
#endif`,k_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,z_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,H_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,G_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,V_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,W_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,X_=`#ifdef USE_GRADIENTMAP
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
}`,q_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Y_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Z_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,J_=`uniform bool receiveShadow;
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
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#endif
#include <lightprobes_pars_fragment>`,K_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,$_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,j_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Q_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ex=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,nx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ix=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,sx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,rx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ax=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ox=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ux=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,px=`#if defined( USE_POINTS_UV )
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
#endif`,mx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_x=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,xx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vx=`#ifdef USE_MORPHTARGETS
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
#endif`,Mx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ex=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ax=`#ifdef USE_NORMALMAP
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
#endif`,Rx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Cx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Px=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ix=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Lx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Nx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ux=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ox=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,kx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,zx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Hx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,Gx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,Vx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,Wx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Xx=`#ifdef USE_SKINNING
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
#endif`,qx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yx=`#ifdef USE_SKINNING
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
#endif`,Zx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Kx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$x=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jx=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Qx=`#ifdef USE_TRANSMISSION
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
#endif`,ty=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,ey=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,ny=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,iy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,sy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ry=`uniform sampler2D t2D;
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
}`,ay=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,oy=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ly=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hy=`#include <common>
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
}`,uy=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,dy=`#define DISTANCE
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
}`,fy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,py=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,my=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gy=`uniform float scale;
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
}`,_y=`uniform vec3 diffuse;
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
}`,xy=`#include <common>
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
}`,yy=`uniform vec3 diffuse;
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
}`,vy=`#define LAMBERT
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
}`,My=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Sy=`#define MATCAP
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
}`,by=`#define MATCAP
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
}`,Ey=`#define NORMAL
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
}`,wy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ty=`#define PHONG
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
}`,Ay=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,Ry=`#define STANDARD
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
}`,Cy=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Py=`#define TOON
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
}`,Iy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,Ly=`uniform float size;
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
}`,Dy=`uniform vec3 diffuse;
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
}`,Ny=`#include <common>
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
}`,Uy=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Fy=`uniform float rotation;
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
}`,Oy=`uniform vec3 diffuse;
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
}`,pe={alphahash_fragment:r_,alphahash_pars_fragment:a_,alphamap_fragment:o_,alphamap_pars_fragment:l_,alphatest_fragment:c_,alphatest_pars_fragment:h_,aomap_fragment:u_,aomap_pars_fragment:d_,batching_pars_vertex:f_,batching_vertex:p_,begin_vertex:m_,beginnormal_vertex:g_,bsdfs:__,iridescence_fragment:x_,bumpmap_pars_fragment:y_,clipping_planes_fragment:v_,clipping_planes_pars_fragment:M_,clipping_planes_pars_vertex:S_,clipping_planes_vertex:b_,color_fragment:E_,color_pars_fragment:w_,color_pars_vertex:T_,color_vertex:A_,common:R_,defaultnormal_vertex:C_,displacementmap_pars_vertex:P_,displacementmap_vertex:I_,emissivemap_fragment:L_,emissivemap_pars_fragment:D_,colorspace_fragment:N_,colorspace_pars_fragment:U_,envmap_fragment:F_,envmap_common_pars_fragment:O_,envmap_pars_fragment:B_,envmap_pars_vertex:k_,envmap_physical_pars_fragment:K_,envmap_vertex:z_,fog_vertex:H_,fog_pars_vertex:G_,fog_fragment:V_,fog_pars_fragment:W_,gradientmap_pars_fragment:X_,lightmap_pars_fragment:q_,lights_lambert_fragment:Y_,lights_lambert_pars_fragment:Z_,lights_pars_begin:J_,lights_toon_fragment:$_,lights_toon_pars_fragment:j_,lights_phong_fragment:Q_,lights_phong_pars_fragment:tx,lights_physical_fragment:ex,lights_physical_pars_fragment:nx,lights_fragment_begin:ix,lights_fragment_maps:sx,lights_fragment_end:rx,lightprobes_pars_fragment:ax,logdepthbuf_fragment:ox,logdepthbuf_pars_fragment:lx,logdepthbuf_pars_vertex:cx,logdepthbuf_vertex:hx,map_fragment:ux,map_pars_fragment:dx,map_particle_fragment:fx,map_particle_pars_fragment:px,metalnessmap_fragment:mx,metalnessmap_pars_fragment:gx,morphinstance_vertex:_x,morphcolor_vertex:xx,morphnormal_vertex:yx,morphtarget_pars_vertex:vx,morphtarget_vertex:Mx,normal_fragment_begin:Sx,normal_fragment_maps:bx,normal_pars_fragment:Ex,normal_pars_vertex:wx,normal_vertex:Tx,normalmap_pars_fragment:Ax,clearcoat_normal_fragment_begin:Rx,clearcoat_normal_fragment_maps:Cx,clearcoat_pars_fragment:Px,iridescence_pars_fragment:Ix,opaque_fragment:Lx,packing:Dx,premultiplied_alpha_fragment:Nx,project_vertex:Ux,dithering_fragment:Fx,dithering_pars_fragment:Ox,roughnessmap_fragment:Bx,roughnessmap_pars_fragment:kx,shadowmap_pars_fragment:zx,shadowmap_pars_vertex:Hx,shadowmap_vertex:Gx,shadowmask_pars_fragment:Vx,skinbase_vertex:Wx,skinning_pars_vertex:Xx,skinning_vertex:qx,skinnormal_vertex:Yx,specularmap_fragment:Zx,specularmap_pars_fragment:Jx,tonemapping_fragment:Kx,tonemapping_pars_fragment:$x,transmission_fragment:jx,transmission_pars_fragment:Qx,uv_pars_fragment:ty,uv_pars_vertex:ey,uv_vertex:ny,worldpos_vertex:iy,background_vert:sy,background_frag:ry,backgroundCube_vert:ay,backgroundCube_frag:oy,cube_vert:ly,cube_frag:cy,depth_vert:hy,depth_frag:uy,distance_vert:dy,distance_frag:fy,equirect_vert:py,equirect_frag:my,linedashed_vert:gy,linedashed_frag:_y,meshbasic_vert:xy,meshbasic_frag:yy,meshlambert_vert:vy,meshlambert_frag:My,meshmatcap_vert:Sy,meshmatcap_frag:by,meshnormal_vert:Ey,meshnormal_frag:wy,meshphong_vert:Ty,meshphong_frag:Ay,meshphysical_vert:Ry,meshphysical_frag:Cy,meshtoon_vert:Py,meshtoon_frag:Iy,points_vert:Ly,points_frag:Dy,shadow_vert:Ny,shadow_frag:Uy,sprite_vert:Fy,sprite_frag:Oy},Dt={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ee}},envmap:{envMap:{value:null},envMapRotation:{value:new ee},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ee}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ee}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ee},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ee},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ee},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ee}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ee}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ee}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0},uvTransform:{value:new ee}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}}},Vi={basic:{uniforms:Ln([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.fog]),vertexShader:pe.meshbasic_vert,fragmentShader:pe.meshbasic_frag},lambert:{uniforms:Ln([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new te(0)},envMapIntensity:{value:1}}]),vertexShader:pe.meshlambert_vert,fragmentShader:pe.meshlambert_frag},phong:{uniforms:Ln([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pe.meshphong_vert,fragmentShader:pe.meshphong_frag},standard:{uniforms:Ln([Dt.common,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.roughnessmap,Dt.metalnessmap,Dt.fog,Dt.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag},toon:{uniforms:Ln([Dt.common,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.gradientmap,Dt.fog,Dt.lights,{emissive:{value:new te(0)}}]),vertexShader:pe.meshtoon_vert,fragmentShader:pe.meshtoon_frag},matcap:{uniforms:Ln([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,{matcap:{value:null}}]),vertexShader:pe.meshmatcap_vert,fragmentShader:pe.meshmatcap_frag},points:{uniforms:Ln([Dt.points,Dt.fog]),vertexShader:pe.points_vert,fragmentShader:pe.points_frag},dashed:{uniforms:Ln([Dt.common,Dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pe.linedashed_vert,fragmentShader:pe.linedashed_frag},depth:{uniforms:Ln([Dt.common,Dt.displacementmap]),vertexShader:pe.depth_vert,fragmentShader:pe.depth_frag},normal:{uniforms:Ln([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,{opacity:{value:1}}]),vertexShader:pe.meshnormal_vert,fragmentShader:pe.meshnormal_frag},sprite:{uniforms:Ln([Dt.sprite,Dt.fog]),vertexShader:pe.sprite_vert,fragmentShader:pe.sprite_frag},background:{uniforms:{uvTransform:{value:new ee},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pe.background_vert,fragmentShader:pe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ee}},vertexShader:pe.backgroundCube_vert,fragmentShader:pe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pe.cube_vert,fragmentShader:pe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pe.equirect_vert,fragmentShader:pe.equirect_frag},distance:{uniforms:Ln([Dt.common,Dt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pe.distance_vert,fragmentShader:pe.distance_frag},shadow:{uniforms:Ln([Dt.lights,Dt.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:pe.shadow_vert,fragmentShader:pe.shadow_frag}};Vi.physical={uniforms:Ln([Vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ee},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ee},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ee},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ee},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ee},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ee},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ee},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ee},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ee},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ee},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ee},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ee},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ee}}]),vertexShader:pe.meshphysical_vert,fragmentShader:pe.meshphysical_frag};var eh={r:0,b:0,g:0},By=new ne,nm=new ee;nm.set(-1,0,0,0,1,0,0,0,1);function ky(n,t,e,i,s,r){let a=new te(0),o=s===!0?0:1,l,c,h=null,u=0,d=null;function f(x){let b=x.isScene===!0?x.background:null;if(b&&b.isTexture){let M=x.backgroundBlurriness>0;b=t.get(b,M)}return b}function p(x){let b=!1,M=f(x);M===null?g(a,o):M&&M.isColor&&(g(M,1),b=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(x,b){let M=f(b);M&&M.isCubeTexture?(c===void 0&&(c=new ye(new $e(1,1,1),new zi({name:"BackgroundCubeMaterial",uniforms:nr(Vi.backgroundCube.uniforms),vertexShader:Vi.backgroundCube.vertexShader,fragmentShader:Vi.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,E,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(By.makeRotationFromEuler(b.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(nm),c.material.toneMapped=Ee.getTransfer(M.colorSpace)!==Le,(h!==M||u!==M.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=n.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new ye(new bi(2,2),new zi({name:"BackgroundMaterial",uniforms:nr(Vi.background.uniforms),vertexShader:Vi.background.vertexShader,fragmentShader:Vi.background.fragmentShader,side:Rs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=Ee.getTransfer(M.colorSpace)!==Le,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=n.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function g(x,b){x.getRGB(eh,Xu(n)),e.buffers.color.setClear(eh.r,eh.g,eh.b,b,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,b=1){a.set(x),o=b,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(x){o=x,g(a,o)},render:p,addToRenderList:y,dispose:m}}function zy(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(D,F,H,I,O){let B=!1,k=u(D,I,H,F);r!==k&&(r=k,c(r.object)),B=f(D,I,H,O),B&&p(D,I,H,O),O!==null&&t.update(O,n.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,M(D,F,H,I),O!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function l(){return n.createVertexArray()}function c(D){return n.bindVertexArray(D)}function h(D){return n.deleteVertexArray(D)}function u(D,F,H,I){let O=I.wireframe===!0,B=i[F.id];B===void 0&&(B={},i[F.id]=B);let k=D.isInstancedMesh===!0?D.id:0,ut=B[k];ut===void 0&&(ut={},B[k]=ut);let W=ut[H.id];W===void 0&&(W={},ut[H.id]=W);let K=W[O];return K===void 0&&(K=d(l()),W[O]=K),K}function d(D){let F=[],H=[],I=[];for(let O=0;O<e;O++)F[O]=0,H[O]=0,I[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:H,attributeDivisors:I,object:D,attributes:{},index:null}}function f(D,F,H,I){let O=r.attributes,B=F.attributes,k=0,ut=H.getAttributes();for(let W in ut)if(ut[W].location>=0){let nt=O[W],gt=B[W];if(gt===void 0&&(W==="instanceMatrix"&&D.instanceMatrix&&(gt=D.instanceMatrix),W==="instanceColor"&&D.instanceColor&&(gt=D.instanceColor)),nt===void 0||nt.attribute!==gt||gt&&nt.data!==gt.data)return!0;k++}return r.attributesNum!==k||r.index!==I}function p(D,F,H,I){let O={},B=F.attributes,k=0,ut=H.getAttributes();for(let W in ut)if(ut[W].location>=0){let nt=B[W];nt===void 0&&(W==="instanceMatrix"&&D.instanceMatrix&&(nt=D.instanceMatrix),W==="instanceColor"&&D.instanceColor&&(nt=D.instanceColor));let gt={};gt.attribute=nt,nt&&nt.data&&(gt.data=nt.data),O[W]=gt,k++}r.attributes=O,r.attributesNum=k,r.index=I}function y(){let D=r.newAttributes;for(let F=0,H=D.length;F<H;F++)D[F]=0}function g(D){m(D,0)}function m(D,F){let H=r.newAttributes,I=r.enabledAttributes,O=r.attributeDivisors;H[D]=1,I[D]===0&&(n.enableVertexAttribArray(D),I[D]=1),O[D]!==F&&(n.vertexAttribDivisor(D,F),O[D]=F)}function x(){let D=r.newAttributes,F=r.enabledAttributes;for(let H=0,I=F.length;H<I;H++)F[H]!==D[H]&&(n.disableVertexAttribArray(H),F[H]=0)}function b(D,F,H,I,O,B,k){k===!0?n.vertexAttribIPointer(D,F,H,O,B):n.vertexAttribPointer(D,F,H,I,O,B)}function M(D,F,H,I){y();let O=I.attributes,B=H.getAttributes(),k=F.defaultAttributeValues;for(let ut in B){let W=B[ut];if(W.location>=0){let K=O[ut];if(K===void 0&&(ut==="instanceMatrix"&&D.instanceMatrix&&(K=D.instanceMatrix),ut==="instanceColor"&&D.instanceColor&&(K=D.instanceColor)),K!==void 0){let nt=K.normalized,gt=K.itemSize,Wt=t.get(K);if(Wt===void 0)continue;let Y=Wt.buffer,St=Wt.type,dt=Wt.bytesPerElement,Ot=St===n.INT||St===n.UNSIGNED_INT||K.gpuType===_c;if(K.isInterleavedBufferAttribute){let Pt=K.data,qt=Pt.isInterleavedBuffer===!0?Pt.stride:Pt.itemSize,Z=K.offset;if(Pt.isInstancedInterleavedBuffer||Pt.isInstancedBufferAttribute){for(let pt=0;pt<W.locationSize;pt++)m(W.location+pt,Pt.meshPerAttribute);D.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Pt.meshPerAttribute*Pt.count)}else for(let pt=0;pt<W.locationSize;pt++)g(W.location+pt);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let pt=0;pt<W.locationSize;pt++)b(W.location+pt,gt/W.locationSize,St,nt,qt*dt,(Z+gt/W.locationSize*pt)*dt,Ot)}else{if(K.isInstancedBufferAttribute){for(let Pt=0;Pt<W.locationSize;Pt++)m(W.location+Pt,K.meshPerAttribute);D.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Pt=0;Pt<W.locationSize;Pt++)g(W.location+Pt);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let Pt=0;Pt<W.locationSize;Pt++)b(W.location+Pt,gt/W.locationSize,St,nt,gt*dt,gt/W.locationSize*Pt*dt,Ot)}}else if(k!==void 0){let nt=k[ut];if(nt!==void 0)switch(nt.length){case 2:n.vertexAttrib2fv(W.location,nt);break;case 3:n.vertexAttrib3fv(W.location,nt);break;case 4:n.vertexAttrib4fv(W.location,nt);break;default:n.vertexAttrib1fv(W.location,nt)}}}}x()}function T(){P();for(let D in i){let F=i[D];for(let H in F){let I=F[H];for(let O in I){let B=I[O];for(let k in B)h(B[k].object),delete B[k];delete I[O]}}delete i[D]}}function E(D){if(i[D.id]===void 0)return;let F=i[D.id];for(let H in F){let I=F[H];for(let O in I){let B=I[O];for(let k in B)h(B[k].object),delete B[k];delete I[O]}}delete i[D.id]}function _(D){for(let F in i){let H=i[F];for(let I in H){let O=H[I];if(O[D.id]===void 0)continue;let B=O[D.id];for(let k in B)h(B[k].object),delete B[k];delete O[D.id]}}}function v(D){for(let F in i){let H=i[F],I=D.isInstancedMesh===!0?D.id:0,O=H[I];if(O!==void 0){for(let B in O){let k=O[B];for(let ut in k)h(k[ut].object),delete k[ut];delete O[B]}delete H[I],Object.keys(H).length===0&&delete i[F]}}}function P(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:C,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfObject:v,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:g,disableUnusedAttributes:x}}function Hy(n,t,e){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Gy(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Ti&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let v=_===wi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Zn&&_!==di&&!v&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Kt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Kt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Kt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:M,maxSamples:T,samples:E}}function Vy(n){let t=this,e=null,i=0,s=!1,r=!1,a=new ei,o=new ee,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,y=u.clipIntersection,g=u.clipShadows,m=n.get(u);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let x=r?0:i,b=x*4,M=m.clippingState||null;l.value=M,M=h(p,d,b,f);for(let T=0;T!==b;++T)M[T]=e[T];m.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,p){let y=u!==null?u.length:0,g=null;if(y!==0){if(g=l.value,p!==!0||g===null){let m=f+y*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let b=0,M=f;b!==y;++b,M+=4)a.copy(u[b]).applyMatrix4(x,o),a.normal.toArray(g,M),g[M+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,g}}var Io=class extends ni{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new $a(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new $e(5,5,5),r=new zi({name:"CubemapFromEquirect",uniforms:nr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:bn,blending:js});r.uniforms.tEquirect.value=e;let a=new ye(s,r),o=e.minFilter;return e.minFilter===ss&&(e.minFilter=Vn),new ta(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},Np=256,Wy=3,Xy=20,im=256,sm=16,qy=3,Yy=new L,Zy=new te,la=class n{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ta(1,10,null),this._boxMesh=new ye(new $e(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=Yy}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,y=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(t.background=l.getClearColor(Zy));let g=new ta(i,s,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Op(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Np,zu(t))}_fromTexture(t,e){t.mapping===tr||t.mapping===ra?this._setSize(t.image.length===0?Np:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Up(t,!1,!1),i=Math.log2(t)-Wy;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Up(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===tr||t.mapping===ra?(this._cubemapMaterial===null&&(this._cubemapMaterial=Op()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Fp()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Jy(),this._integrationMaterial=Ky());let e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/sm);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-qy)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(im*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=$y());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,i),s.envMap.value=t.texture,this._renderCube(r,0,i)}};function Up(n,t,e){return new Io(n,{minFilter:ss,generateMipmaps:t,type:wi,colorSpace:ka,depthBuffer:e})}function Lo(n,t,e){return new zi({name:n,uniforms:t,vertexShader:pe.cube_vert,fragmentShader:e,side:bn,blending:js,depthTest:!1,depthWrite:!1})}function Jy(){return Lo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${im}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ky(){return Lo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:sm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function $y(){return Lo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Xy}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Fp(){return Lo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Op(){return Lo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function jy(n){let t=new WeakMap,e=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===pc||f===mc)if(t.has(d)){let p=t.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let y=new Io(p.height);return y.fromEquirectangularTexture(n,d),t.set(d,y),d.addEventListener("dispose",c),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===pc||f===mc,y=f===tr||f===ra;if(p||y){let g=e.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new la(n)),g=p?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let x=d.image;return p&&x&&x.height>0||y&&x&&l(x)?(i===null&&(i=new la(n)),g=p?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===pc?d.mapping=tr:f===mc&&(d.mapping=ra),d}function l(d){let f=0,p=6;for(let y=0;y<p;y++)d[y]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function Qy(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Na("WebGLRenderer: "+i+" extension not supported."),s}}}function tv(n,t,e,i){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let y=r.get(p);y&&(t.remove(y),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(p){let y=p.attributes;for(let g in y)t.update(y[g],n.ARRAY_BUFFER)}function u(p){let y=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let x=y!==null?y.array.length:g.array.length/3-1,b=g.count>=65535?qa:Xa,M=new b(Math.ceil(x/3)*6,1),T=M.array;if(y!==null){let _=y.array;m=y.version;for(let v=0,P=0;v<x;v+=3){let C=_[v+0],D=_[v+1],F=_[v+2];T[P++]=C,T[P++]=D,T[P++]=D,T[P++]=F,T[P++]=F,T[P++]=C}}else{m=g.version;for(let _=0,v=0;_<x;_+=3){let P=_+0,C=_+1,D=_+2;T[v++]=P,T[v++]=C,T[v++]=C,T[v++]=D,T[v++]=D,T[v++]=P}}M.version=m;let E=r.get(p);E&&t.remove(E),r.set(p,M)}function d(p){let y=r.get(p);if(y){let g=p.index;g!==null&&y.version<g.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in s){let y=s[p].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function ev(n,t,e){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){n.drawElements(i,d,r,u*a),e.update(d,i,1)}function c(u,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,u*a,f),e.update(d,i,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let y=0;for(let g=0;g<f;g++)y+=d[g];e.update(y,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function nv(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:jt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function iv(n,t,e){let i=new WeakMap,s=new Ve;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let P=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",P)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],b=0;f===!0&&(b=1),p===!0&&(b=2),y===!0&&(b=3);let M=o.attributes.position.count*b,T=1;M>t.maxTextureSize&&(T=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let E=new Float32Array(M*T*4*u),_=new Va(E,M,T,u);_.type=di,_.needsUpdate=!0;let v=b*4;for(let C=0;C<u;C++){let D=g[C],F=m[C],H=x[C],I=M*T*4*C;for(let O=0;O<D.count;O++){let B=O*v;f===!0&&(s.fromBufferAttribute(D,O),E[I+B+0]=s.x,E[I+B+1]=s.y,E[I+B+2]=s.z,E[I+B+3]=0),p===!0&&(s.fromBufferAttribute(F,O),E[I+B+4]=s.x,E[I+B+5]=s.y,E[I+B+6]=s.z,E[I+B+7]=0),y===!0&&(s.fromBufferAttribute(H,O),E[I+B+8]=s.x,E[I+B+9]=s.y,E[I+B+10]=s.z,E[I+B+11]=H.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new rt(M,T)},i.set(o,d),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function sv(n,t,e,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var rv={[Mu]:"LINEAR_TONE_MAPPING",[Su]:"REINHARD_TONE_MAPPING",[bu]:"CINEON_TONE_MAPPING",[Eu]:"ACES_FILMIC_TONE_MAPPING",[Tu]:"AGX_TONE_MAPPING",[vo]:"NEUTRAL_TONE_MAPPING",[wu]:"CUSTOM_TONE_MAPPING"};function av(n,t,e,i,s,r){let a=new ni(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new We;h.setAttribute("position",new re([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new re([0,2,0,0,2,0],2));let u=new jl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new ye(h,u),f=new go(-1,1,1,-1,0,1),p=null,y=null,g=!1,m,x=null,b=[],M=!1;this.setSize=function(T,E){a.setSize(T,E),o!==null&&o.setSize(T,E),l!==null&&l.setSize(T,E);for(let _=0;_<b.length;_++){let v=b[_];v.setSize&&v.setSize(T,E)}},this.setEffects=function(T){b=T,M=b.length>0&&b[0].isRenderPass===!0;let E=a.width,_=a.height;b.length>0&&o===null&&(o=new ni(E,_,{type:wi,depthBuffer:!1,stencilBuffer:!1}),l=new ni(E,_,{type:wi,depthBuffer:!1,stencilBuffer:!1}));let v=s===!0&&b.some(P=>P.needsDepthTexture===!0);v!==(a.depthTexture!==null)&&(v===!0&&c===null&&(c=new is(E,_),r===!0&&(c.format=rs,c.type=er)),a.dispose(),a.depthTexture=v?c:null,a.resolveDepthBuffer=v,a.storeMultisampledDepthBuffer=v);for(let P=0;P<b.length;P++){let C=b[P];C.setSize&&C.setSize(E,_),v&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(T,E){if(g||T.toneMapping===Hi&&b.length===0)return!1;if(x=E,E!==null){let _=E.width,v=E.height;(a.width!==_||a.height!==v)&&this.setSize(_,v)}return M===!1&&T.setRenderTarget(a),m=T.toneMapping,T.toneMapping=Hi,!0},this.hasRenderPass=function(){return M},this.end=function(T,E){T.toneMapping=m,g=!0;let _=a,v=o;for(let P=0;P<b.length;P++){let C=b[P];C.enabled!==!1&&(C.render(T,v,_,E),C.needsSwap!==!1&&(_=v,v=v===o?l:o))}if(p!==T.outputColorSpace||y!==T.toneMapping){p=T.outputColorSpace,y=T.toneMapping,u.defines={},Ee.getTransfer(p)===Le&&(u.defines.SRGB_TRANSFER="");let P=rv[y];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,T.setRenderTarget(x),T.render(d,f),x=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var rm=new Sn,am=new is(1,1),om=new ja(1),lm=new Va,cm=new Hl,hm=new $a,Bp=[],kp=[],zp=new Float32Array(16),Hp=new Float32Array(9),Gp=new Float32Array(4);function ca(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Bp[s];if(r===void 0&&(r=new Float32Array(s),Bp[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function on(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function ln(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function sh(n,t){let e=kp[t];e===void 0&&(e=new Int32Array(t),kp[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function ov(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function lv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;n.uniform2fv(this.addr,t),ln(e,t)}}function cv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(on(e,t))return;n.uniform3fv(this.addr,t),ln(e,t)}}function hv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;n.uniform4fv(this.addr,t),ln(e,t)}}function uv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(on(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),ln(e,t)}else{if(on(e,i))return;Gp.set(i),n.uniformMatrix2fv(this.addr,!1,Gp),ln(e,i)}}function dv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(on(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),ln(e,t)}else{if(on(e,i))return;Hp.set(i),n.uniformMatrix3fv(this.addr,!1,Hp),ln(e,i)}}function fv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(on(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),ln(e,t)}else{if(on(e,i))return;zp.set(i),n.uniformMatrix4fv(this.addr,!1,zp),ln(e,i)}}function pv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function mv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;n.uniform2iv(this.addr,t),ln(e,t)}}function gv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(on(e,t))return;n.uniform3iv(this.addr,t),ln(e,t)}}function _v(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;n.uniform4iv(this.addr,t),ln(e,t)}}function xv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function yv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;n.uniform2uiv(this.addr,t),ln(e,t)}}function vv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(on(e,t))return;n.uniform3uiv(this.addr,t),ln(e,t)}}function Mv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;n.uniform4uiv(this.addr,t),ln(e,t)}}function rh(n){return n.version===0&&(n.compareFunction=Fu,n.needsUpdate=!0),n}function Sv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=rh(am):r=rm,e.setTexture2D(t||r,s)}function bv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||cm,s)}function Ev(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=rh(om):r=hm,e.setTextureCube(t||r,s)}function wv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||lm,s)}function Tv(n){switch(n){case 5126:return ov;case 35664:return lv;case 35665:return cv;case 35666:return hv;case 35674:return uv;case 35675:return dv;case 35676:return fv;case 5124:case 35670:return pv;case 35667:case 35671:return mv;case 35668:case 35672:return gv;case 35669:case 35673:return _v;case 5125:return xv;case 36294:return yv;case 36295:return vv;case 36296:return Mv;case 35678:case 36198:case 36298:case 36306:case 35682:return Sv;case 35679:case 36299:case 36307:return bv;case 35680:case 36300:case 36308:case 36293:return Ev;case 36289:case 36303:case 36311:case 36292:return wv}}function Av(n,t){n.uniform1fv(this.addr,t)}function Rv(n,t){let e=ca(t,this.size,2);n.uniform2fv(this.addr,e)}function Cv(n,t){let e=ca(t,this.size,3);n.uniform3fv(this.addr,e)}function Pv(n,t){let e=ca(t,this.size,4);n.uniform4fv(this.addr,e)}function Iv(n,t){let e=ca(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Lv(n,t){let e=ca(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Dv(n,t){let e=ca(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Nv(n,t){n.uniform1iv(this.addr,t)}function Uv(n,t){n.uniform2iv(this.addr,t)}function Fv(n,t){n.uniform3iv(this.addr,t)}function Ov(n,t){n.uniform4iv(this.addr,t)}function Bv(n,t){n.uniform1uiv(this.addr,t)}function kv(n,t){n.uniform2uiv(this.addr,t)}function zv(n,t){n.uniform3uiv(this.addr,t)}function Hv(n,t){n.uniform4uiv(this.addr,t)}function Gv(n,t,e){let i=this.cache,s=t.length,r=sh(e,s);on(i,r)||(n.uniform1iv(this.addr,r),ln(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=rh(am):a=rm;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Vv(n,t,e){let i=this.cache,s=t.length,r=sh(e,s);on(i,r)||(n.uniform1iv(this.addr,r),ln(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||cm,r[a])}function Wv(n,t,e){let i=this.cache,s=t.length,r=sh(e,s);on(i,r)||(n.uniform1iv(this.addr,r),ln(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=rh(om):a=hm;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Xv(n,t,e){let i=this.cache,s=t.length,r=sh(e,s);on(i,r)||(n.uniform1iv(this.addr,r),ln(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||lm,r[a])}function qv(n){switch(n){case 5126:return Av;case 35664:return Rv;case 35665:return Cv;case 35666:return Pv;case 35674:return Iv;case 35675:return Lv;case 35676:return Dv;case 5124:case 35670:return Nv;case 35667:case 35671:return Uv;case 35668:case 35672:return Fv;case 35669:case 35673:return Ov;case 5125:return Bv;case 36294:return kv;case 36295:return zv;case 36296:return Hv;case 35678:case 36198:case 36298:case 36306:case 35682:return Gv;case 35679:case 36299:case 36307:return Vv;case 35680:case 36300:case 36308:case 36293:return Wv;case 36289:case 36303:case 36311:case 36292:return Xv}}var nd=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Tv(e.type)}},id=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qv(e.type)}},sd=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},td=/(\w+)(\])?(\[|\.)?/g;function Vp(n,t){n.seq.push(t),n.map[t.id]=t}function Yv(n,t,e){let i=n.name,s=i.length;for(td.lastIndex=0;;){let r=td.exec(i),a=td.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Vp(e,c===void 0?new nd(o,n,t):new id(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new sd(o),Vp(e,u)),e=u}}}var oa=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Yv(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function Wp(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Zv=37297,Jv=0;function Kv(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Xp=new ee;function $v(n){Ee._getMatrix(Xp,Ee.workingColorSpace,n);let t=`mat3( ${Xp.elements.map(e=>e.toFixed(4))} )`;switch(Ee.getTransfer(n)){case za:return[t,"LinearTransferOETF"];case Le:return[t,"sRGBTransferOETF"];default:return Kt("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function qp(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Kv(n.getShaderSource(t),o)}else return r}function jv(n,t){let e=$v(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Qv={[Mu]:"Linear",[Su]:"Reinhard",[bu]:"Cineon",[Eu]:"ACESFilmic",[Tu]:"AgX",[vo]:"Neutral",[wu]:"Custom"};function tM(n,t){let e=Qv[t];return e===void 0?(Kt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var nh=new L;function eM(){Ee.getLuminanceCoefficients(nh);let n=nh.x.toFixed(4),t=nh.y.toFixed(4),e=nh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function nM(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Po).join(`
`)}function iM(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function sM(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Po(n){return n!==""}function Yp(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Zp(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var rM=/^[ \t]*#include +<([\w\d./]+)>/gm;function rd(n){return n.replace(rM,aM)}function aM(n,t){let e=pe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return rd(e)}var oM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Jp(n){return n.replace(oM,lM)}function lM(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Kp(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var cM={[$s]:"SHADOWMAP_TYPE_PCF",[na]:"SHADOWMAP_TYPE_VSM"};function hM(n){return cM[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var uM={[ra]:"ENVMAP_MODE_REFRACTION"};function dM(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":uM[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var fM={[fc]:"ENVMAP_BLENDING_MULTIPLY",[hp]:"ENVMAP_BLENDING_MIX",[up]:"ENVMAP_BLENDING_ADD"};function pM(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":fM[n.combine]||"ENVMAP_BLENDING_NONE"}function mM(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=hM(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=dM(e),u=pM(e),d=nM(e),f=iM(r),p=s.createProgram(),y,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Po).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Po).join(`
`),g.length>0&&(g+=`
`)):(y=[Kp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Po).join(`
`),g=[Kp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Hi?"#define TONE_MAPPING":"",e.toneMapping!==Hi?pe.tonemapping_pars_fragment:"",e.toneMapping!==Hi?tM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",pe.colorspace_pars_fragment,jv("linearToOutputTexel",e.outputColorSpace),eM(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Po).join(`
`)),a=rd(a),a=Yp(a,e),a=Zp(a,e),o=rd(o),o=Yp(o,e),o=Zp(o,e),a=Jp(a),o=Jp(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",e.glslVersion===Bu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Bu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let x=m+y+a,b=m+g+o,M=Wp(s,s.VERTEX_SHADER,x),T=Wp(s,s.FRAGMENT_SHADER,b);s.attachShader(p,M),s.attachShader(p,T),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function E(C){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(p)||"",F=s.getShaderInfoLog(M)||"",H=s.getShaderInfoLog(T)||"",I=D.trim(),O=F.trim(),B=H.trim(),k=!0,ut=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(k=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,M,T);else{let W=qp(s,M,"vertex"),K=qp(s,T,"fragment");jt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+W+`
`+K)}else I!==""?Kt("WebGLProgram: Program Info Log:",I):(O===""||B==="")&&(ut=!1);ut&&(C.diagnostics={runnable:k,programLog:I,vertexShader:{log:O,prefix:y},fragmentShader:{log:B,prefix:g}})}s.deleteShader(M),s.deleteShader(T),_=new oa(s,p),v=sM(s,p)}let _;this.getUniforms=function(){return _===void 0&&E(this),_};let v;this.getAttributes=function(){return v===void 0&&E(this),v};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(p,Zv)),P},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=T,this}var gM=0,ad=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new od(t),e.set(t,i)),i}},od=class{constructor(t){this.id=gM++,this.code=t,this.usedTimes=0}};function _M(n){return n===Cs||n===To||n===Ao}function xM(n,t,e,i,s,r){let a=new kr,o=new ad,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,v,P,C,D,F){let H=C.fog,I=D.geometry,O=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,k=t.get(_.envMap||O,B),ut=d[_.type],W=i.precision;_.precision!==null&&(W=i.getMaxPrecision(_.precision),W!==_.precision&&Kt("WebGLProgram.getParameters:",_.precision,"not supported, using",W,"instead."));let K=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,nt=K!==void 0?K.length:0,gt=0;I.morphAttributes.position!==void 0&&(gt=1),I.morphAttributes.normal!==void 0&&(gt=2),I.morphAttributes.color!==void 0&&(gt=3);let Wt,Y,St,dt;if(ut){let Lt=Vi[ut];Wt=Lt.vertexShader,Y=Lt.fragmentShader}else{Wt=_.vertexShader,Y=_.fragmentShader;let Lt=o.getVertexShaderStage(_),De=o.getFragmentShaderStage(_);o.update(_,Lt,De),St=Lt.id,dt=De.id}let Ot=n.getRenderTarget(),Pt=n.state.buffers.depth.getReversed(),qt=D.isInstancedMesh===!0,Z=D.isBatchedMesh===!0,pt=!!_.map,j=!!_.matcap,lt=!!k,X=lt&&k.isPMREMTexture===!0,ct=!!_.aoMap,ot=!!_.lightMap,bt=!!_.bumpMap&&_.wireframe===!1,_t=!!_.normalMap,Jt=!!_.displacementMap,Bt=!!_.emissiveMap,le=!!_.metalnessMap,_e=!!_.roughnessMap,Me=_.anisotropy>0,A=_.clearcoat>0,yt=_.diffuseRoughness>0,at=_.dispersion>0,Ft=_.retroreflectivity>0,Q=_.iridescence>0,$t=_.sheen>0,Nt=_.transmission>0,Xt=Me&&!!_.anisotropyMap,R=A&&!!_.clearcoatMap,S=A&&!!_.clearcoatNormalMap,z=A&&!!_.clearcoatRoughnessMap,ft=yt&&!!_.diffuseRoughnessMap,st=Q&&!!_.iridescenceMap,vt=Q&&!!_.iridescenceThicknessMap,At=$t&&!!_.sheenColorMap,$=$t&&!!_.sheenRoughnessMap,tt=!!_.specularMap,Et=!!_.specularColorMap,N=!!_.specularIntensityMap,et=Nt&&!!_.transmissionMap,J=Nt&&!!_.thicknessMap,wt=!!_.gradientMap,xt=!!_.alphaMap,Mt=_.alphaTest>0,Yt=!!_.alphaHash,fe=!!_.extensions,mt=Hi;_.toneMapped&&(Ot===null||Ot.isXRRenderTarget===!0)&&(mt=n.toneMapping);let Zt=X?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,ce={shaderID:ut,shaderType:_.type,shaderName:_.name,vertexShader:Wt,fragmentShader:Y,defines:_.defines,customVertexShaderID:St,customFragmentShaderID:dt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:W,batching:Z,batchingColor:Z&&D._colorsTexture!==null,instancing:qt,instancingColor:qt&&D.instanceColor!==null,instancingMorph:qt&&D.morphTexture!==null,outputColorSpace:Ot===null?n.outputColorSpace:Ot.isXRRenderTarget===!0?Ot.texture.colorSpace:Ee.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:pt,matcap:j,envMap:lt,envMapMode:lt&&k.mapping,envMapPMREM:X,envMapMaxLod:X?Zt.length-1:null,envMapSize:X?Zt[0].width:null,aoMap:ct,lightMap:ot,bumpMap:bt,normalMap:_t,displacementMap:Jt,emissiveMap:Bt,normalMapObjectSpace:_t&&_.normalMapType===pp,normalMapTangentSpace:_t&&_.normalMapType===Ro,packedNormalMap:_t&&_.normalMapType===Ro&&_M(_.normalMap.format),metalnessMap:le,roughnessMap:_e,anisotropy:Me,anisotropyMap:Xt,clearcoat:A,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:z,diffuseRoughness:yt,diffuseRoughnessMap:ft,dispersion:at,retroreflection:Ft,iridescence:Q,iridescenceMap:st,iridescenceThicknessMap:vt,sheen:$t,sheenColorMap:At,sheenRoughnessMap:$,specularMap:tt,specularColorMap:Et,specularIntensityMap:N,transmission:Nt,transmissionMap:et,thicknessMap:J,gradientMap:wt,opaque:_.transparent===!1&&_.blending===ia&&_.alphaToCoverage===!1,alphaMap:xt,alphaTest:Mt,alphaHash:Yt,combine:_.combine,mapUv:pt&&f(_.map.channel),aoMapUv:ct&&f(_.aoMap.channel),lightMapUv:ot&&f(_.lightMap.channel),bumpMapUv:bt&&f(_.bumpMap.channel),normalMapUv:_t&&f(_.normalMap.channel),displacementMapUv:Jt&&f(_.displacementMap.channel),emissiveMapUv:Bt&&f(_.emissiveMap.channel),metalnessMapUv:le&&f(_.metalnessMap.channel),roughnessMapUv:_e&&f(_.roughnessMap.channel),anisotropyMapUv:Xt&&f(_.anisotropyMap.channel),clearcoatMapUv:R&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ft&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:st&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:At&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(_.sheenRoughnessMap.channel),specularMapUv:tt&&f(_.specularMap.channel),specularColorMapUv:Et&&f(_.specularColorMap.channel),specularIntensityMapUv:N&&f(_.specularIntensityMap.channel),transmissionMapUv:et&&f(_.transmissionMap.channel),thicknessMapUv:J&&f(_.thicknessMap.channel),alphaMapUv:xt&&f(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(_t||Me),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!I.attributes.uv&&(pt||xt),fog:!!H,useFog:_.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&_t===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Pt,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:gt,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numLightProbeGrids:F.filter(Lt=>Lt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:mt,decodeVideoTexture:pt&&_.map.isVideoTexture===!0&&Ee.getTransfer(_.map.colorSpace)===Le,decodeVideoTextureEmissive:Bt&&_.emissiveMap.isVideoTexture===!0&&Ee.getTransfer(_.emissiveMap.colorSpace)===Le,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===In,flipSided:_.side===bn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:fe&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(fe&&_.extensions.multiDraw===!0||Z)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ce.vertexUv1s=l.has(1),ce.vertexUv2s=l.has(2),ce.vertexUv3s=l.has(3),l.clear(),ce}function y(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let P in _.defines)v.push(P),v.push(_.defines[P]);return _.isRawShaderMaterial===!1&&(g(v,_),m(v,_),v.push(n.outputColorSpace)),v.push(_.customProgramCacheKey),v.join()}function g(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapPMREM),_.push(v.envMapMaxLod),_.push(v.envMapSize),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.diffuseRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.numSunLights),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numSunLightShadows),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbes),_.push(v.numLightProbeGrids),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function m(_,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function x(_){let v=d[_.type],P;if(v){let C=Vi[v];P=Ip.clone(C.uniforms)}else P=_.uniforms;return P}function b(_,v){let P=h.get(v);return P!==void 0?++P.usedTimes:(P=new mM(n,v,_,s),c.push(P),h.set(v,P)),P}function M(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function T(_){o.remove(_)}function E(){o.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:x,acquireProgram:b,releaseProgram:M,releaseShaderCache:T,programs:c,dispose:E}}function yM(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function vM(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function $p(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function jp(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,y,g,m){let x=n[t];return x===void 0?(x={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:g,group:m},n[t]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=p,x.materialVariant=a(d),x.groupOrder=y,x.renderOrder=d.renderOrder,x.z=g,x.group=m),t++,x}function l(d,f,p,y,g,m,x){x.reversedDepth===!0&&(g=-g);let b=o(d,f,p,y,g,m);p.transmission>0?i.push(b):p.transparent===!0?s.push(b):e.push(b)}function c(d,f,p,y,g,m){let x=o(d,f,p,y,g,m);p.transmission>0?i.unshift(x):p.transparent===!0?s.unshift(x):e.unshift(x)}function h(d,f){e.length>1&&e.sort(d||vM),i.length>1&&i.sort(f||$p),s.length>1&&s.sort(f||$p)}function u(){for(let d=t,f=n.length;d<f;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function MM(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new jp,n.set(i,[a])):s>=r.length?(a=new jp,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function SM(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new L,color:new te};break;case"SpotLight":e={position:new L,direction:new L,color:new te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new te,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new te,groundColor:new te};break;case"RectAreaLight":e={color:new te,position:new L,halfWidth:new L,halfHeight:new L};break}return n[t.id]=e,e}}}function bM(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var EM=0;function wM(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function TM(n){let t=new SM,e=bM(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new L);let s=new L,r=new ne,a=new ne;function o(c){let h=0,u=0,d=0;for(let F=0;F<9;F++)i.probe[F].set(0,0,0);let f=0,p=0,y=0,g=0,m=0,x=0,b=0,M=0,T=0,E=0,_=0,v=0,P=0,C=0;c.sort(wM);for(let F=0,H=c.length;F<H;F++){let I=c[F],O=I.color,B=I.intensity,k=I.distance,ut=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Cs?ut=I.shadow.map.texture:ut=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=O.r*B,u+=O.g*B,d+=O.b*B;else if(I.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(I.sh.coefficients[W],B);C++}else if(I.isSunLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let K=I.shadow,nt=e.get(I);nt.shadowIntensity=K.intensity,nt.shadowBias=K.bias,nt.shadowNormalBias=K.normalBias,nt.shadowRadius=K.radius,nt.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),i.sunShadow[p]=nt,i.sunShadowMap[p]=ut;let gt=K.getViewportCount();for(let Wt=0;Wt<gt;Wt++)i.sunShadowMatrix[y+Wt]=K.getMatrix(Wt),i.sunShadowCascade[y+Wt]=K._cascadeData[Wt];y+=gt,p++}i.sun[f]=W,f++}else if(I.isDirectionalLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let K=I.shadow,nt=e.get(I);nt.shadowIntensity=K.intensity,nt.shadowBias=K.bias,nt.shadowNormalBias=K.normalBias,nt.shadowRadius=K.radius,nt.shadowMapSize=K.mapSize,i.directionalShadow[g]=nt,i.directionalShadowMap[g]=ut,i.directionalShadowMatrix[g]=I.shadow.matrix,T++}i.directional[g]=W,g++}else if(I.isSpotLight){let W=t.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(O).multiplyScalar(B),W.distance=k,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[x]=W;let K=I.shadow;if(I.map&&(i.spotLightMap[v]=I.map,v++,K.updateMatrices(I),I.castShadow&&P++),i.spotLightMatrix[x]=K.matrix,I.castShadow){let nt=e.get(I);nt.shadowIntensity=K.intensity,nt.shadowBias=K.bias,nt.shadowNormalBias=K.normalBias,nt.shadowRadius=K.radius,nt.shadowMapSize=K.mapSize,i.spotShadow[x]=nt,i.spotShadowMap[x]=ut,_++}x++}else if(I.isRectAreaLight){let W=t.get(I);W.color.copy(O).multiplyScalar(B),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[b]=W,b++}else if(I.isPointLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let K=I.shadow,nt=e.get(I);nt.shadowIntensity=K.intensity,nt.shadowBias=K.bias,nt.shadowNormalBias=K.normalBias,nt.shadowRadius=K.radius,nt.shadowMapSize=K.mapSize,nt.shadowCameraNear=K.camera.near,nt.shadowCameraFar=K.camera.far,i.pointShadow[m]=nt,i.pointShadowMap[m]=ut,i.pointShadowMatrix[m]=I.shadow.matrix,E++}i.point[m]=W,m++}else if(I.isHemisphereLight){let W=t.get(I);W.skyColor.copy(I.color).multiplyScalar(B),W.groundColor.copy(I.groundColor).multiplyScalar(B),i.hemi[M]=W,M++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Dt.LTC_FLOAT_1,i.rectAreaLTC2=Dt.LTC_FLOAT_2):(i.rectAreaLTC1=Dt.LTC_HALF_1,i.rectAreaLTC2=Dt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let D=i.hash;(D.sunLength!==f||D.directionalLength!==g||D.pointLength!==m||D.spotLength!==x||D.rectAreaLength!==b||D.hemiLength!==M||D.numSunShadows!==p||D.numDirectionalShadows!==T||D.numPointShadows!==E||D.numSpotShadows!==_||D.numSpotMaps!==v||D.numLightProbes!==C)&&(i.sun.length=f,i.directional.length=g,i.spot.length=x,i.rectArea.length=b,i.point.length=m,i.hemi.length=M,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+v-P,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=P,i.numLightProbes=C,D.sunLength=f,D.directionalLength=g,D.pointLength=m,D.spotLength=x,D.rectAreaLength=b,D.hemiLength=M,D.numSunShadows=p,D.numDirectionalShadows=T,D.numPointShadows=E,D.numSpotShadows=_,D.numSpotMaps=v,D.numLightProbes=C,i.version=EM++)}function l(c,h){let u=0,d=0,f=0,p=0,y=0,g=0,m=h.matrixWorldInverse;for(let x=0,b=c.length;x<b;x++){let M=c[x];if(M.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(M.matrixWorld),T.direction.transformDirection(m),u++}else if(M.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),d++}else if(M.isSpotLight){let T=i.spot[p];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),p++}else if(M.isRectAreaLight){let T=i.rectArea[y];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),T.halfWidth.set(M.width*.5,0,0),T.halfHeight.set(0,M.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),y++}else if(M.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){let T=i.hemi[g];T.direction.setFromMatrixPosition(M.matrixWorld),T.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function Qp(n){let t=new TM(n),e=[],i=[],s=[];function r(u){h.camera=u,e.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function AM(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Qp(n),t.set(s,[o])):r>=a.length?(o=new Qp(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var RM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,CM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,PM=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],IM=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],tm=new ne,Co=new L,ed=new L;function LM(n,t,e){let i=new vs,s=new rt,r=new rt,a=new Ve,o=new Ql,l=new tc,c={},h=e.maxTextureSize,u={[Rs]:bn,[bn]:Rs,[In]:In},d=new zi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:RM,fragmentShader:CM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new We;p.setAttribute("position",new Mn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ye(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$s;let m=this.type;this.render=function(E,_,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;this.type===Xf&&(Kt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=$s);let P=n.getRenderTarget(),C=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),F=n.state;F.setBlending(js),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let H=m!==this.type;H&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(O=>O.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,O=E.length;I<O;I++){let B=E[I],k=B.shadow;if(k===void 0){Kt("WebGLShadowMap:",B,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let ut=k.getFrameExtents();s.multiply(ut),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ut.x),s.x=r.x*ut.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ut.y),s.y=r.y*ut.y,k.mapSize.y=r.y));let W=n.state.buffers.depth.getReversed();if(k.camera._reversedDepth=W,k.map===null||H===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===na){if(B.isPointLight){Kt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new ni(s.x,s.y,{format:Cs,type:wi,minFilter:Vn,magFilter:Vn,generateMipmaps:!1}),k.map.texture.name=B.name+".shadowMap",k.map.depthTexture=new is(s.x,s.y,di),k.map.depthTexture.name=B.name+".shadowMapDepth",k.map.depthTexture.format=es,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=gn,k.map.depthTexture.magFilter=gn}else B.isPointLight?(k.map=new Io(s.x),k.map.depthTexture=new ja(s.x,Ei)):(k.map=new ni(s.x,s.y),k.map.depthTexture=new is(s.x,s.y,Ei)),k.map.depthTexture.name=B.name+".shadowMap",k.map.depthTexture.format=es,this.type===$s?(k.map.depthTexture.compareFunction=W?Uu:Nu,k.map.depthTexture.minFilter=Vn,k.map.depthTexture.magFilter=Vn):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=gn,k.map.depthTexture.magFilter=gn);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);let K=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();B.isPointLight!==!0&&k.updateMatrices(B,v);let nt=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:v.layers;for(let gt=0;gt<K;gt++){let Wt=k.getCamera(gt);if(B.isPointLight){let Y=k.camera,St=k.matrix,dt=B.distance||Y.far;dt!==Y.far&&(Y.far=dt,Y.updateProjectionMatrix()),Co.setFromMatrixPosition(B.matrixWorld),Y.position.copy(Co),ed.copy(Y.position),ed.add(PM[gt]),Y.up.copy(IM[gt]),Y.lookAt(ed),Y.updateMatrixWorld(),St.makeTranslation(-Co.x,-Co.y,-Co.z),tm.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k._frustum.setFromProjectionMatrix(tm,Y.coordinateSystem,Y.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)n.setRenderTarget(k.map,gt),n.clear();else{gt===0&&(n.setRenderTarget(k.map),n.clear());let Y=k.getViewport(gt);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),F.viewport(a)}i=k.getFrustum(gt),M(_,v,Wt,B,nt,this.type)}k.isPointLightShadow!==!0&&this.type===na&&x(k,v),k.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(P,C,D)};function x(E,_){let v=t.update(y);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new ni(s.x,s.y,{format:Cs,type:wi}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),d.uniforms.shadow_pass.value=E.map.depthTexture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(_,null,v,d,y,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(_,null,v,f,y,null)}function b(E,_,v,P){let C=null,D=v.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(D!==void 0)C=D;else if(C=v.isPointLight===!0?l:o,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let F=C.uuid,H=_.uuid,I=c[F];I===void 0&&(I={},c[F]=I);let O=I[H];O===void 0&&(O=C.clone(),I[H]=O,_.addEventListener("dispose",T)),C=O}if(C.visible=_.visible,C.wireframe=_.wireframe,P===na?C.side=_.shadowSide!==null?_.shadowSide:_.side:C.side=_.shadowSide!==null?_.shadowSide:u[_.side],C.alphaMap=_.alphaMap,C.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,C.map=_.map,C.clipShadows=_.clipShadows,C.clippingPlanes=_.clippingPlanes,C.clipIntersection=_.clipIntersection,C.displacementMap=_.displacementMap,C.displacementScale=_.displacementScale,C.displacementBias=_.displacementBias,C.wireframeLinewidth=_.wireframeLinewidth,C.linewidth=_.linewidth,v.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let F=n.properties.get(C);F.light=v}return C}function M(E,_,v,P,C,D){if(E.visible===!1)return;if(E.layers.test(C)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&D===na)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,E.matrixWorld);let I=t.update(E),O=E.material;if(Array.isArray(O)){let B=I.groups;for(let k=0,ut=B.length;k<ut;k++){let W=B[k],K=O[W.materialIndex];if(K&&K.visible){let nt=b(E,K,P,D);E.onBeforeShadow(n,E,_,v,I,nt,W),n.renderBufferDirect(v,null,I,nt,E,W),E.onAfterShadow(n,E,_,v,I,nt,W)}}}else if(O.visible){let B=b(E,O,P,D);E.onBeforeShadow(n,E,_,v,I,B,null),n.renderBufferDirect(v,null,I,B,E,null),E.onAfterShadow(n,E,_,v,I,B,null)}}let H=E.children;for(let I=0,O=H.length;I<O;I++)M(H[I],_,v,P,C,D)}function T(E){E.target.removeEventListener("dispose",T);for(let v in c){let P=c[v],C=E.target.uuid;C in P&&(P[C].dispose(),delete P[C])}}}function DM(n,t){function e(){let N=!1,et=new Ve,J=null,wt=new Ve(0,0,0,0);return{setMask:function(xt){J!==xt&&!N&&(n.colorMask(xt,xt,xt,xt),J=xt)},setLocked:function(xt){N=xt},setClear:function(xt,Mt,Yt,fe,mt){mt===!0&&(xt*=fe,Mt*=fe,Yt*=fe),et.set(xt,Mt,Yt,fe),wt.equals(et)===!1&&(n.clearColor(xt,Mt,Yt,fe),wt.copy(et))},reset:function(){N=!1,J=null,wt.set(-1,0,0,0)}}}function i(){let N=!1,et=!1,J=null,wt=null,xt=null;return{setReversed:function(Mt){if(et!==Mt){let Yt=t.get("EXT_clip_control");Mt?Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.ZERO_TO_ONE_EXT):Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.NEGATIVE_ONE_TO_ONE_EXT),et=Mt;let fe=xt;xt=null,this.setClear(fe)}},getReversed:function(){return et},setTest:function(Mt){Mt?Pt(n.DEPTH_TEST):qt(n.DEPTH_TEST)},setMask:function(Mt){J!==Mt&&!N&&(n.depthMask(Mt),J=Mt)},setFunc:function(Mt){if(et&&(Mt=Ep[Mt]),wt!==Mt){switch(Mt){case Pl:n.depthFunc(n.NEVER);break;case Il:n.depthFunc(n.ALWAYS);break;case Ll:n.depthFunc(n.LESS);break;case Ur:n.depthFunc(n.LEQUAL);break;case Dl:n.depthFunc(n.EQUAL);break;case Nl:n.depthFunc(n.GEQUAL);break;case Ul:n.depthFunc(n.GREATER);break;case Fl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}wt=Mt}},setLocked:function(Mt){N=Mt},setClear:function(Mt){xt!==Mt&&(xt=Mt,et&&(Mt=1-Mt),n.clearDepth(Mt))},reset:function(){N=!1,J=null,wt=null,xt=null,et=!1}}}function s(){let N=!1,et=null,J=null,wt=null,xt=null,Mt=null,Yt=null,fe=null,mt=null;return{setTest:function(Zt){N||(Zt?Pt(n.STENCIL_TEST):qt(n.STENCIL_TEST))},setMask:function(Zt){et!==Zt&&!N&&(n.stencilMask(Zt),et=Zt)},setFunc:function(Zt,ce,Lt){(J!==Zt||wt!==ce||xt!==Lt)&&(n.stencilFunc(Zt,ce,Lt),J=Zt,wt=ce,xt=Lt)},setOp:function(Zt,ce,Lt){(Mt!==Zt||Yt!==ce||fe!==Lt)&&(n.stencilOp(Zt,ce,Lt),Mt=Zt,Yt=ce,fe=Lt)},setLocked:function(Zt){N=Zt},setClear:function(Zt){mt!==Zt&&(n.clearStencil(Zt),mt=Zt)},reset:function(){N=!1,et=null,J=null,wt=null,xt=null,Mt=null,Yt=null,fe=null,mt=null}}}let r=new e,a=new i,o=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],y=null,g=!1,m=null,x=null,b=null,M=null,T=null,E=null,_=null,v=new te(0,0,0),P=0,C=!1,D=null,F=null,H=null,I=null,O=null,B=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,ut=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(ut=parseFloat(/^WebGL (\d)/.exec(W)[1]),k=ut>=1):W.indexOf("OpenGL ES")!==-1&&(ut=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),k=ut>=2);let K=null,nt={},gt=n.getParameter(n.SCISSOR_BOX),Wt=n.getParameter(n.VIEWPORT),Y=new Ve().fromArray(gt),St=new Ve().fromArray(Wt);function dt(N,et,J,wt){let xt=new Uint8Array(4),Mt=n.createTexture();n.bindTexture(N,Mt),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Yt=0;Yt<J;Yt++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(et,0,n.RGBA,1,1,wt,0,n.RGBA,n.UNSIGNED_BYTE,xt):n.texImage2D(et+Yt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,xt);return Mt}let Ot={};Ot[n.TEXTURE_2D]=dt(n.TEXTURE_2D,n.TEXTURE_2D,1),Ot[n.TEXTURE_CUBE_MAP]=dt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ot[n.TEXTURE_2D_ARRAY]=dt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ot[n.TEXTURE_3D]=dt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Pt(n.DEPTH_TEST),a.setFunc(Ur),bt(!1),_t(gu),Pt(n.CULL_FACE),ct(js);function Pt(N){h[N]!==!0&&(n.enable(N),h[N]=!0)}function qt(N){h[N]!==!1&&(n.disable(N),h[N]=!1)}function Z(N,et){return d[N]!==et?(n.bindFramebuffer(N,et),d[N]=et,N===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=et),N===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=et),!0):!1}function pt(N,et){let J=p,wt=!1;if(N){J=f.get(et),J===void 0&&(J=[],f.set(et,J));let xt=N.textures;if(J.length!==xt.length||J[0]!==n.COLOR_ATTACHMENT0){for(let Mt=0,Yt=xt.length;Mt<Yt;Mt++)J[Mt]=n.COLOR_ATTACHMENT0+Mt;J.length=xt.length,wt=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,wt=!0);wt&&n.drawBuffers(J)}function j(N){return y!==N?(n.useProgram(N),y=N,!0):!1}let lt={[Qs]:n.FUNC_ADD,[Yf]:n.FUNC_SUBTRACT,[Zf]:n.FUNC_REVERSE_SUBTRACT};lt[Jf]=n.MIN,lt[Kf]=n.MAX;let X={[$f]:n.ZERO,[jf]:n.ONE,[Qf]:n.SRC_COLOR,[yu]:n.SRC_ALPHA,[rp]:n.SRC_ALPHA_SATURATE,[ip]:n.DST_COLOR,[ep]:n.DST_ALPHA,[tp]:n.ONE_MINUS_SRC_COLOR,[vu]:n.ONE_MINUS_SRC_ALPHA,[sp]:n.ONE_MINUS_DST_COLOR,[np]:n.ONE_MINUS_DST_ALPHA,[ap]:n.CONSTANT_COLOR,[op]:n.ONE_MINUS_CONSTANT_COLOR,[lp]:n.CONSTANT_ALPHA,[cp]:n.ONE_MINUS_CONSTANT_ALPHA};function ct(N,et,J,wt,xt,Mt,Yt,fe,mt,Zt){if(N===js){g===!0&&(qt(n.BLEND),g=!1);return}if(g===!1&&(Pt(n.BLEND),g=!0),N!==qf){if(N!==m||Zt!==C){if((x!==Qs||T!==Qs)&&(n.blendEquation(n.FUNC_ADD),x=Qs,T=Qs),Zt)switch(N){case ia:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case sa:n.blendFunc(n.ONE,n.ONE);break;case _u:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case xu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:jt("WebGLState: Invalid blending: ",N);break}else switch(N){case ia:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case sa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case _u:jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case xu:jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:jt("WebGLState: Invalid blending: ",N);break}b=null,M=null,E=null,_=null,v.set(0,0,0),P=0,m=N,C=Zt}return}xt=xt||et,Mt=Mt||J,Yt=Yt||wt,(et!==x||xt!==T)&&(n.blendEquationSeparate(lt[et],lt[xt]),x=et,T=xt),(J!==b||wt!==M||Mt!==E||Yt!==_)&&(n.blendFuncSeparate(X[J],X[wt],X[Mt],X[Yt]),b=J,M=wt,E=Mt,_=Yt),(fe.equals(v)===!1||mt!==P)&&(n.blendColor(fe.r,fe.g,fe.b,mt),v.copy(fe),P=mt),m=N,C=!1}function ot(N,et){N.side===In?qt(n.CULL_FACE):Pt(n.CULL_FACE);let J=N.side===bn;et&&(J=!J),bt(J),N.blending===ia&&N.transparent===!1?ct(js):ct(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let wt=N.stencilWrite;o.setTest(wt),wt&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Bt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Pt(n.SAMPLE_ALPHA_TO_COVERAGE):qt(n.SAMPLE_ALPHA_TO_COVERAGE)}function bt(N){D!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),D=N)}function _t(N){N!==Vf?(Pt(n.CULL_FACE),N!==F&&(N===gu?n.cullFace(n.BACK):N===Wf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):qt(n.CULL_FACE),F=N}function Jt(N){N!==H&&(k&&n.lineWidth(N),H=N)}function Bt(N,et,J){N?(Pt(n.POLYGON_OFFSET_FILL),(I!==et||O!==J)&&(I=et,O=J,a.getReversed()&&(et=-et,J=-J),n.polygonOffset(et,J))):qt(n.POLYGON_OFFSET_FILL)}function le(N){N?Pt(n.SCISSOR_TEST):qt(n.SCISSOR_TEST)}function _e(N){N===void 0&&(N=n.TEXTURE0+B-1),K!==N&&(n.activeTexture(N),K=N)}function Me(N,et,J){J===void 0&&(K===null?J=n.TEXTURE0+B-1:J=K);let wt=nt[J];wt===void 0&&(wt={type:void 0,texture:void 0},nt[J]=wt),(wt.type!==N||wt.texture!==et)&&(K!==J&&(n.activeTexture(J),K=J),n.bindTexture(N,et||Ot[N]),wt.type=N,wt.texture=et)}function A(){let N=nt[K];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function yt(){try{n.compressedTexImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function at(){try{n.compressedTexImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function Ft(){try{n.texSubImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function Q(){try{n.texSubImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function $t(){try{n.compressedTexSubImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function Nt(){try{n.compressedTexSubImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function Xt(){try{n.texStorage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function R(){try{n.texStorage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function S(){try{n.texImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function z(){try{n.texImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function ft(N){return u[N]!==void 0?u[N]:n.getParameter(N)}function st(N,et){u[N]!==et&&(n.pixelStorei(N,et),u[N]=et)}function vt(N){Y.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),Y.copy(N))}function At(N){St.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),St.copy(N))}function $(N,et){let J=c.get(et);J===void 0&&(J=new WeakMap,c.set(et,J));let wt=J.get(N);wt===void 0&&(wt=n.getUniformBlockIndex(et,N.name),n.uniformBlockBinding(et,wt,wt),J.set(N,wt))}function tt(N,et,J){let xt=c.get(et).get(N);l[xt]!==J&&(n.bindBufferBase(n.UNIFORM_BUFFER,xt,J),l[xt]=J)}function Et(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},K=null,nt={},d={},l={},f=new WeakMap,p=[],y=null,g=!1,m=null,x=null,b=null,M=null,T=null,E=null,_=null,v=new te(0,0,0),P=0,C=!1,D=null,F=null,H=null,I=null,O=null,Y.set(0,0,n.canvas.width,n.canvas.height),St.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Pt,disable:qt,bindFramebuffer:Z,drawBuffers:pt,useProgram:j,setBlending:ct,setMaterial:ot,setFlipSided:bt,setCullFace:_t,setLineWidth:Jt,setPolygonOffset:Bt,setScissorTest:le,activeTexture:_e,bindTexture:Me,unbindTexture:A,compressedTexImage2D:yt,compressedTexImage3D:at,texImage2D:S,texImage3D:z,pixelStorei:st,getParameter:ft,updateUBOMapping:$,uniformBlockBinding:tt,texStorage2D:Xt,texStorage3D:R,texSubImage2D:Ft,texSubImage3D:Q,compressedTexSubImage2D:$t,compressedTexSubImage3D:Nt,scissor:vt,viewport:At,reset:Et}}function NM(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new rt,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,y=new FinalizationRegistry(R=>p.delete(R)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,S){return g?new OffscreenCanvas(R,S):Ha("canvas")}function x(R,S,z){let ft=1,st=Xt(R);if((st.width>z||st.height>z)&&(ft=z/Math.max(st.width,st.height)),ft<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let vt=Math.floor(ft*st.width),At=Math.floor(ft*st.height);d===void 0&&(d=m(vt,At));let $=S?m(vt,At):d;return $.width=vt,$.height=At,$.getContext("2d").drawImage(R,0,0,vt,At),Kt("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+vt+"x"+At+")."),$}else return"data"in R&&Kt("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),R;return R}function b(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(R,S,z,ft,st,vt=!1){if(R!==null){if(n[R]!==void 0)return n[R];Kt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let At;ft&&(At=t.get("EXT_texture_norm16"),At||Kt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=S;if(S===n.RED&&(z===n.FLOAT&&($=n.R32F),z===n.HALF_FLOAT&&($=n.R16F),z===n.UNSIGNED_BYTE&&($=n.R8),z===n.UNSIGNED_SHORT&&At&&($=At.R16_EXT),z===n.SHORT&&At&&($=At.R16_SNORM_EXT)),S===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.R8UI),z===n.UNSIGNED_SHORT&&($=n.R16UI),z===n.UNSIGNED_INT&&($=n.R32UI),z===n.BYTE&&($=n.R8I),z===n.SHORT&&($=n.R16I),z===n.INT&&($=n.R32I)),S===n.RG&&(z===n.FLOAT&&($=n.RG32F),z===n.HALF_FLOAT&&($=n.RG16F),z===n.UNSIGNED_BYTE&&($=n.RG8),z===n.UNSIGNED_SHORT&&At&&($=At.RG16_EXT),z===n.SHORT&&At&&($=At.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RG8UI),z===n.UNSIGNED_SHORT&&($=n.RG16UI),z===n.UNSIGNED_INT&&($=n.RG32UI),z===n.BYTE&&($=n.RG8I),z===n.SHORT&&($=n.RG16I),z===n.INT&&($=n.RG32I)),S===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RGB8UI),z===n.UNSIGNED_SHORT&&($=n.RGB16UI),z===n.UNSIGNED_INT&&($=n.RGB32UI),z===n.BYTE&&($=n.RGB8I),z===n.SHORT&&($=n.RGB16I),z===n.INT&&($=n.RGB32I)),S===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RGBA8UI),z===n.UNSIGNED_SHORT&&($=n.RGBA16UI),z===n.UNSIGNED_INT&&($=n.RGBA32UI),z===n.BYTE&&($=n.RGBA8I),z===n.SHORT&&($=n.RGBA16I),z===n.INT&&($=n.RGBA32I)),S===n.RGB&&(z===n.UNSIGNED_SHORT&&At&&($=At.RGB16_EXT),z===n.SHORT&&At&&($=At.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&($=n.R11F_G11F_B10F)),S===n.RGBA){let tt=vt?za:Ee.getTransfer(st);z===n.FLOAT&&($=n.RGBA32F),z===n.HALF_FLOAT&&($=n.RGBA16F),z===n.UNSIGNED_BYTE&&($=tt===Le?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&At&&($=At.RGBA16_EXT),z===n.SHORT&&At&&($=At.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(R,S){let z;return R?S===null||S===Ei||S===er?z=n.DEPTH24_STENCIL8:S===di?z=n.DEPTH32F_STENCIL8:S===aa&&(z=n.DEPTH24_STENCIL8,Kt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ei||S===er?z=n.DEPTH_COMPONENT24:S===di?z=n.DEPTH_COMPONENT32F:S===aa&&(z=n.DEPTH_COMPONENT16),z}function v(R,S){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==gn&&R.minFilter!==Vn?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function P(R){let S=new WeakRef(R);i.get(R).__ref=S,p.add(S),y.register(R,S,S)}function C(R){let S=i.get(R).__ref;S!==void 0&&(p.delete(S),y.unregister(S))}function D(R){H(R.target)}function F(R){I(R.target)}function H(R){R.removeEventListener("dispose",D),C(R),B(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function I(R){R.removeEventListener("dispose",F),C(R),ut(R)}function O(){for(let R of p){let S=R.deref();S!==void 0&&(S.isRenderTarget===!0?I(S):H(S))}p.clear(),u.clear()}function B(R){let S=i.get(R);if(S.__webglInit===void 0)return;let z=R.source,ft=f.get(z);if(ft){let st=ft[S.__cacheKey];st.usedTimes--,st.usedTimes===0&&k(R),Object.keys(ft).length===0&&f.delete(z)}i.remove(R)}function k(R){let S=i.get(R);n.deleteTexture(S.__webglTexture);let z=R.source,ft=f.get(z);delete ft[S.__cacheKey],a.memory.textures--}function ut(R){let S=i.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();let z=R.depthTexture;if(z&&z.renderTarget===R&&H(z),R.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(S.__webglFramebuffer[st]))for(let vt=0;vt<S.__webglFramebuffer[st].length;vt++)n.deleteFramebuffer(S.__webglFramebuffer[st][vt]);else n.deleteFramebuffer(S.__webglFramebuffer[st]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[st])}else{if(Array.isArray(S.__webglFramebuffer))for(let st=0;st<S.__webglFramebuffer.length;st++)n.deleteFramebuffer(S.__webglFramebuffer[st]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let st=0;st<S.__webglColorRenderbuffer.length;st++)S.__webglColorRenderbuffer[st]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[st]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let ft=R.textures;for(let st=0,vt=ft.length;st<vt;st++){let At=i.get(ft[st]);At.__webglTexture&&(n.deleteTexture(At.__webglTexture),a.memory.textures--),i.remove(ft[st])}i.remove(R)}let W=0;function K(){W=0}function nt(){return W}function gt(R){W=R}function Wt(){let R=W;return R>=s.maxTextures&&Kt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,R}function Y(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function St(R,S){let z=i.get(R);if(R.isVideoTexture&&$t(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&z.__version!==R.version){let ft=R.image;if(ft===null)Kt("WebGLRenderer: Texture marked for update but no image data found.");else if(ft.complete===!1)Kt("WebGLRenderer: Texture marked for update but image is incomplete");else{ot(z,R,S);return}}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+S)}function dt(R,S){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){ot(z,R,S);return}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+S)}function Ot(R,S){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){ot(z,R,S);return}e.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+S)}function Pt(R,S){let z=i.get(R);if(R.version>0&&z.__version!==R.version){bt(z,R,S);return}e.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+S)}let qt={[Ws]:n.REPEAT,[Fi]:n.CLAMP_TO_EDGE,[Ol]:n.MIRRORED_REPEAT},Z={[gn]:n.NEAREST,[dp]:n.NEAREST_MIPMAP_NEAREST,[Mo]:n.NEAREST_MIPMAP_LINEAR,[Vn]:n.LINEAR,[gc]:n.LINEAR_MIPMAP_NEAREST,[ss]:n.LINEAR_MIPMAP_LINEAR},pt={[gp]:n.NEVER,[Fu]:n.ALWAYS,[_p]:n.LESS,[Nu]:n.LEQUAL,[xp]:n.EQUAL,[Uu]:n.GEQUAL,[yp]:n.GREATER,[vp]:n.NOTEQUAL};function j(R,S){if(S.type===di&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Vn||S.magFilter===gc||S.magFilter===Mo||S.magFilter===ss||S.minFilter===Vn||S.minFilter===gc||S.minFilter===Mo||S.minFilter===ss)&&Kt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,qt[S.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,qt[S.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,qt[S.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Z[S.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Z[S.minFilter]),S.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,pt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===gn||S.minFilter!==Mo&&S.minFilter!==ss||S.type===di&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");n.texParameterf(R,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function lt(R,S){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",D),P(S));let ft=S.source,st=f.get(ft);st===void 0&&(st={},f.set(ft,st));let vt=Y(S);if(vt!==R.__cacheKey){st[vt]===void 0&&(st[vt]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),st[vt].usedTimes++;let At=st[R.__cacheKey];At!==void 0&&(st[R.__cacheKey].usedTimes--,At.usedTimes===0&&k(S)),R.__cacheKey=vt,R.__webglTexture=st[vt].texture}return z}function X(R,S,z){return Math.floor(Math.floor(R/z)/S)}function ct(R,S,z,ft){let vt=R.updateRanges;if(vt.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,z,ft,S.data);else{vt.sort((N,et)=>N.start-et.start);let At=0;for(let N=1;N<vt.length;N++){let et=vt[At],J=vt[N],wt=et.start+et.count,xt=X(J.start,S.width,4),Mt=X(et.start,S.width,4);J.start<=wt+1&&xt===Mt&&X(J.start+J.count-1,S.width,4)===xt?et.count=Math.max(et.count,J.start+J.count-et.start):(++At,vt[At]=J)}vt.length=At+1;let $=e.getParameter(n.UNPACK_ROW_LENGTH),tt=e.getParameter(n.UNPACK_SKIP_PIXELS),Et=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let N=0,et=vt.length;N<et;N++){let J=vt[N],wt=Math.floor(J.start/4),xt=Math.ceil(J.count/4),Mt=wt%S.width,Yt=Math.floor(wt/S.width),fe=xt,mt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Yt),e.texSubImage2D(n.TEXTURE_2D,0,Mt,Yt,fe,mt,z,ft,S.data)}R.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,$),e.pixelStorei(n.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Et)}}function ot(R,S,z){let ft=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ft=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ft=n.TEXTURE_3D);let st=lt(R,S),vt=S.source;e.bindTexture(ft,R.__webglTexture,n.TEXTURE0+z);let At=i.get(vt);if(vt.version!==At.__version||st===!0){if(e.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let mt=Ee.getPrimaries(Ee.workingColorSpace),Zt=S.colorSpace===as?null:Ee.getPrimaries(S.colorSpace),ce=S.colorSpace===as||mt===Zt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ce)}e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let tt=x(S.image,!1,s.maxTextureSize);tt=Nt(S,tt);let Et=r.convert(S.format,S.colorSpace),N=r.convert(S.type),et=E(S.internalFormat,Et,N,S.normalized,S.colorSpace,S.isVideoTexture);j(ft,S);let J,wt=S.mipmaps,xt=S.isVideoTexture!==!0,Mt=At.__version===void 0||st===!0,Yt=vt.dataReady,fe=v(S,tt);if(S.isDepthTexture)et=_(S.format===rs,S.type),Mt&&(xt?e.texStorage2D(n.TEXTURE_2D,1,et,tt.width,tt.height):e.texImage2D(n.TEXTURE_2D,0,et,tt.width,tt.height,0,Et,N,null));else if(S.isDataTexture)if(wt.length>0){xt&&Mt&&e.texStorage2D(n.TEXTURE_2D,fe,et,wt[0].width,wt[0].height);for(let mt=0,Zt=wt.length;mt<Zt;mt++)J=wt[mt],xt?Yt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,J.width,J.height,Et,N,J.data):e.texImage2D(n.TEXTURE_2D,mt,et,J.width,J.height,0,Et,N,J.data);S.generateMipmaps=!1}else xt?(Mt&&e.texStorage2D(n.TEXTURE_2D,fe,et,tt.width,tt.height),Yt&&ct(S,tt,Et,N)):e.texImage2D(n.TEXTURE_2D,0,et,tt.width,tt.height,0,Et,N,tt.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){xt&&Mt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,fe,et,wt[0].width,wt[0].height,tt.depth);for(let mt=0,Zt=wt.length;mt<Zt;mt++)if(J=wt[mt],S.format!==Ti)if(Et!==null)if(xt){if(Yt)if(S.layerUpdates.size>0){let ce=Zu(J.width,J.height,S.format,S.type);for(let Lt of S.layerUpdates){let De=J.data.subarray(Lt*ce/J.data.BYTES_PER_ELEMENT,(Lt+1)*ce/J.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,Lt,J.width,J.height,1,Et,De)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,J.width,J.height,tt.depth,Et,J.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,mt,et,J.width,J.height,tt.depth,0,J.data,0,0);else Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else xt?Yt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,J.width,J.height,tt.depth,Et,N,J.data):e.texImage3D(n.TEXTURE_2D_ARRAY,mt,et,J.width,J.height,tt.depth,0,Et,N,J.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{xt&&Mt&&e.texStorage2D(n.TEXTURE_2D,fe,et,wt[0].width,wt[0].height);for(let mt=0,Zt=wt.length;mt<Zt;mt++)J=wt[mt],S.format!==Ti?Et!==null?xt?Yt&&e.compressedTexSubImage2D(n.TEXTURE_2D,mt,0,0,J.width,J.height,Et,J.data):e.compressedTexImage2D(n.TEXTURE_2D,mt,et,J.width,J.height,0,J.data):Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):xt?Yt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,J.width,J.height,Et,N,J.data):e.texImage2D(n.TEXTURE_2D,mt,et,J.width,J.height,0,Et,N,J.data)}else if(S.isDataArrayTexture)if(xt){if(Mt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,fe,et,tt.width,tt.height,tt.depth),Yt)if(S.layerUpdates.size>0){let mt=Zu(tt.width,tt.height,S.format,S.type);for(let Zt of S.layerUpdates){let ce=tt.data.subarray(Zt*mt/tt.data.BYTES_PER_ELEMENT,(Zt+1)*mt/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Zt,tt.width,tt.height,1,Et,N,ce)}S.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,Et,N,tt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,et,tt.width,tt.height,tt.depth,0,Et,N,tt.data);else if(S.isData3DTexture)xt?(Mt&&e.texStorage3D(n.TEXTURE_3D,fe,et,tt.width,tt.height,tt.depth),Yt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,Et,N,tt.data)):e.texImage3D(n.TEXTURE_3D,0,et,tt.width,tt.height,tt.depth,0,Et,N,tt.data);else if(S.isFramebufferTexture){if(Mt)if(xt)e.texStorage2D(n.TEXTURE_2D,fe,et,tt.width,tt.height);else{let mt=tt.width,Zt=tt.height;for(let ce=0;ce<fe;ce++)e.texImage2D(n.TEXTURE_2D,ce,et,mt,Zt,0,Et,N,null),mt>>=1,Zt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in n){let mt=n.canvas;if(mt.hasAttribute("layoutsubtree")||mt.setAttribute("layoutsubtree","true"),tt.parentNode!==mt){mt.appendChild(tt),u.add(S),mt.onpaint=Zt=>{let ce=Zt.changedElements;for(let Lt of u)ce.includes(Lt.image)&&(Lt.needsUpdate=!0)},mt.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,tt);else{let ce=n.RGBA,Lt=n.RGBA,De=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,ce,Lt,De,tt)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(wt.length>0){if(xt&&Mt){let mt=Xt(wt[0]);e.texStorage2D(n.TEXTURE_2D,fe,et,mt.width,mt.height)}for(let mt=0,Zt=wt.length;mt<Zt;mt++)J=wt[mt],xt?Yt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,Et,N,J):e.texImage2D(n.TEXTURE_2D,mt,et,Et,N,J);S.generateMipmaps=!1}else if(xt){if(Mt){let mt=Xt(tt);e.texStorage2D(n.TEXTURE_2D,fe,et,mt.width,mt.height)}Yt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,Et,N,tt)}else e.texImage2D(n.TEXTURE_2D,0,et,Et,N,tt);b(S)&&S.mipmapsAutoUpdate===!0&&M(ft),At.__version=vt.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function bt(R,S,z){if(S.image.length!==6)return;let ft=lt(R,S),st=S.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+z);let vt=i.get(st);if(st.version!==vt.__version||ft===!0){e.activeTexture(n.TEXTURE0+z);let At=Ee.getPrimaries(Ee.workingColorSpace),$=S.colorSpace===as?null:Ee.getPrimaries(S.colorSpace),tt=S.colorSpace===as||At===$?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let Et=S.isCompressedTexture||S.image[0].isCompressedTexture,N=S.image[0]&&S.image[0].isDataTexture,et=[];for(let Lt=0;Lt<6;Lt++)!Et&&!N?et[Lt]=x(S.image[Lt],!0,s.maxCubemapSize):et[Lt]=N?S.image[Lt].image:S.image[Lt],et[Lt]=Nt(S,et[Lt]);let J=et[0],wt=r.convert(S.format,S.colorSpace),xt=r.convert(S.type),Mt=E(S.internalFormat,wt,xt,S.normalized,S.colorSpace),Yt=S.isVideoTexture!==!0,fe=vt.__version===void 0||ft===!0,mt=st.dataReady,Zt=v(S,J);j(n.TEXTURE_CUBE_MAP,S);let ce;if(S.isDepthTexture){if(Mt=_(S.format===rs,S.type),fe)if(Yt)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,Mt,J.width,J.height);else for(let Lt=0;Lt<6;Lt++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,Mt,J.width,J.height,0,wt,xt,null)}else if(Et){Yt&&fe&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Zt,Mt,J.width,J.height);for(let Lt=0;Lt<6;Lt++){ce=et[Lt].mipmaps;for(let De=0;De<ce.length;De++){let dn=ce[De];S.format!==Ti?wt!==null?Yt?mt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De,0,0,dn.width,dn.height,wt,dn.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De,Mt,dn.width,dn.height,0,dn.data):Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Yt?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De,0,0,dn.width,dn.height,wt,xt,dn.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De,Mt,dn.width,dn.height,0,wt,xt,dn.data)}}}else{if(ce=S.mipmaps,Yt&&fe){ce.length>0&&Zt++;let Lt=Xt(et[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Zt,Mt,Lt.width,Lt.height)}for(let Lt=0;Lt<6;Lt++)if(N){Yt?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,0,0,et[Lt].width,et[Lt].height,wt,xt,et[Lt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,Mt,et[Lt].width,et[Lt].height,0,wt,xt,et[Lt].data);for(let De=0;De<ce.length;De++){let ds=ce[De].image[Lt].image;Yt?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De+1,0,0,ds.width,ds.height,wt,xt,ds.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De+1,Mt,ds.width,ds.height,0,wt,xt,ds.data)}}else{Yt?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,0,0,wt,xt,et[Lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,0,Mt,wt,xt,et[Lt]);for(let De=0;De<ce.length;De++){let dn=ce[De];Yt?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De+1,0,0,wt,xt,dn.image[Lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Lt,De+1,Mt,wt,xt,dn.image[Lt])}}}b(S)&&S.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),vt.__version=st.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function _t(R,S,z,ft,st,vt){let At=r.convert(z.format,z.colorSpace),$=r.convert(z.type),tt=E(z.internalFormat,At,$,z.normalized,z.colorSpace),Et=i.get(S),N=i.get(z);if(N.__renderTarget=S,!Et.__hasExternalTextures){let et=Math.max(1,S.width>>vt),J=Math.max(1,S.height>>vt);st===n.TEXTURE_3D||st===n.TEXTURE_2D_ARRAY?e.texImage3D(st,vt,tt,et,J,S.depth,0,At,$,null):e.texImage2D(st,vt,tt,et,J,0,At,$,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),Q(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ft,st,N.__webglTexture,0,Ft(S)):(st===n.TEXTURE_2D||st>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ft,st,N.__webglTexture,vt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Jt(R,S,z){if(n.bindRenderbuffer(n.RENDERBUFFER,R),S.depthBuffer){let ft=S.depthTexture,st=ft&&ft.isDepthTexture?ft.type:null,vt=_(S.stencilBuffer,st),At=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Q(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ft(S),vt,S.width,S.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ft(S),vt,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,vt,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,At,n.RENDERBUFFER,R)}else{let ft=S.textures;for(let st=0;st<ft.length;st++){let vt=ft[st],At=r.convert(vt.format,vt.colorSpace),$=r.convert(vt.type),tt=E(vt.internalFormat,At,$,vt.normalized,vt.colorSpace);Q(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ft(S),tt,S.width,S.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ft(S),tt,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,tt,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Bt(R,S,z){let ft=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let st=i.get(S.depthTexture);st.__renderTarget=S;let vt=ft?S.depthTexture.image[0]:S.depthTexture.image;(!st.__webglTexture||vt.width!==S.width||vt.height!==S.height)&&(vt.width=S.width,vt.height=S.height,S.depthTexture.needsUpdate=!0),ft?Pt(S.depthTexture,0):St(S.depthTexture,0);let At=st.__webglTexture,$=Ft(S),tt=ft?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,Et=S.depthTexture.format===rs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===es)Q(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Et,tt,At,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,Et,tt,At,0);else if(S.depthTexture.format===rs)Q(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Et,tt,At,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,Et,tt,At,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function le(R){let S=i.get(R),z=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let ft=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ft){let st=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ft.removeEventListener("dispose",st)};ft.addEventListener("dispose",st),S.__depthDisposeCallback=st}S.__boundDepthTexture=ft}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(z)for(let ft=0;ft<6;ft++)Bt(S.__webglFramebuffer[ft],R,ft);else R.texture.mipmaps.length>0?Bt(S.__webglFramebuffer[0],R,0):Bt(S.__webglFramebuffer,R,0);else if(z){S.__webglDepthbuffer=[];for(let ft=0;ft<6;ft++)if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[ft]),S.__webglDepthbuffer[ft]===void 0)S.__webglDepthbuffer[ft]=n.createRenderbuffer(),Jt(S.__webglDepthbuffer[ft],R,!1);else{let st=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,vt=S.__webglDepthbuffer[ft];n.bindRenderbuffer(n.RENDERBUFFER,vt),n.framebufferRenderbuffer(n.FRAMEBUFFER,st,n.RENDERBUFFER,vt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),Jt(S.__webglDepthbuffer,R,!1);else{let st=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,vt=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,vt),n.framebufferRenderbuffer(n.FRAMEBUFFER,st,n.RENDERBUFFER,vt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function _e(R,S,z){let ft=i.get(R);S!==void 0&&_t(ft.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&le(R)}function Me(R){let S=R.texture,z=i.get(R),ft=i.get(S);R.addEventListener("dispose",F),P(R);let st=R.textures,vt=R.isWebGLCubeRenderTarget===!0,At=st.length>1;if(At||(ft.__webglTexture===void 0&&(ft.__webglTexture=n.createTexture()),ft.__version=S.version,a.memory.textures++),vt){z.__webglFramebuffer=[];for(let $=0;$<6;$++)if(S.mipmaps.length>0){z.__webglFramebuffer[$]=[];for(let tt=0;tt<S.mipmaps.length;tt++)z.__webglFramebuffer[$][tt]=n.createFramebuffer()}else z.__webglFramebuffer[$]=n.createFramebuffer()}else{if(S.mipmaps.length>0){z.__webglFramebuffer=[];for(let $=0;$<S.mipmaps.length;$++)z.__webglFramebuffer[$]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(At)for(let $=0,tt=st.length;$<tt;$++){let Et=i.get(st[$]);Et.__webglTexture===void 0&&(Et.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&Q(R)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let $=0;$<st.length;$++){let tt=st[$];z.__webglColorRenderbuffer[$]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[$]);let Et=r.convert(tt.format,tt.colorSpace),N=r.convert(tt.type),et=E(tt.internalFormat,Et,N,tt.normalized,tt.colorSpace,R.isXRRenderTarget===!0),J=Ft(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,J,et,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$,n.RENDERBUFFER,z.__webglColorRenderbuffer[$])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Jt(z.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(vt){e.bindTexture(n.TEXTURE_CUBE_MAP,ft.__webglTexture),j(n.TEXTURE_CUBE_MAP,S);for(let $=0;$<6;$++)if(S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)_t(z.__webglFramebuffer[$][tt],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,tt);else _t(z.__webglFramebuffer[$],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);b(S)?M(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(At){for(let $=0,tt=st.length;$<tt;$++){let Et=st[$],N=i.get(Et),et=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(et=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(et,N.__webglTexture),j(et,Et),_t(z.__webglFramebuffer,R,Et,n.COLOR_ATTACHMENT0+$,et,0),b(Et)&&M(et)}e.unbindTexture()}else{let $=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&($=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture($,ft.__webglTexture),j($,S),S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)_t(z.__webglFramebuffer[tt],R,S,n.COLOR_ATTACHMENT0,$,tt);else _t(z.__webglFramebuffer,R,S,n.COLOR_ATTACHMENT0,$,0);b(S)?M($):S.mipmaps.length>0&&n.texParameteri($,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&le(R)}function A(R){let S=R.textures;for(let z=0,ft=S.length;z<ft;z++){let st=S[z];if(b(st)&&st.mipmapsAutoUpdate===!0){let vt=T(R),At=i.get(st).__webglTexture;e.bindTexture(vt,At),M(vt),e.unbindTexture()}}}let yt=[];function at(R){if(R.samples>0){if(Q(R)===!1){let S=R.textures,z=R.width,ft=R.height,st=n.COLOR_BUFFER_BIT,vt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,At=i.get(R),$=S.length>1;if($)for(let Et=0;Et<S.length;Et++)e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Et,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Et,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Et=0;Et<S.length;Et++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(st|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(st|=n.STENCIL_BUFFER_BIT)),$){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,At.__webglColorRenderbuffer[Et]);let N=i.get(S[Et]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,N,0)}n.blitFramebuffer(0,0,z,ft,0,0,z,ft,st,n.NEAREST),l===!0&&(yt.length=0,yt.push(n.COLOR_ATTACHMENT0+Et),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&yt.push(vt),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,yt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),$)for(let Et=0;Et<S.length;Et++){e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Et,n.RENDERBUFFER,At.__webglColorRenderbuffer[Et]);let N=i.get(S[Et]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Et,n.TEXTURE_2D,N,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let S=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function Ft(R){return Math.min(s.maxSamples,R.samples)}function Q(R){let S=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function $t(R){let S=a.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function Nt(R,S){let z=R.colorSpace,ft=R.format,st=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==ka&&z!==as&&(Ee.getTransfer(z)===Le?(ft!==Ti||st!==Zn)&&Kt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):jt("WebGLTextures: Unsupported texture color space:",z)),S}function Xt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Wt,this.resetTextureUnits=K,this.getTextureUnits=nt,this.setTextureUnits=gt,this.setTexture2D=St,this.setTexture2DArray=dt,this.setTexture3D=Ot,this.setTextureCube=Pt,this.rebindTextures=_e,this.setupRenderTarget=Me,this.updateRenderTargetMipmap=A,this.updateMultisampleRenderTarget=at,this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=Q,this.dispose=O}function UM(n,t){function e(i,s=as){let r,a=Ee.getTransfer(s);if(i===Zn)return n.UNSIGNED_BYTE;if(i===xc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===yc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Pu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Iu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Ru)return n.BYTE;if(i===Cu)return n.SHORT;if(i===aa)return n.UNSIGNED_SHORT;if(i===_c)return n.INT;if(i===Ei)return n.UNSIGNED_INT;if(i===di)return n.FLOAT;if(i===wi)return n.HALF_FLOAT;if(i===Lu)return n.ALPHA;if(i===Du)return n.RGB;if(i===Ti)return n.RGBA;if(i===es)return n.DEPTH_COMPONENT;if(i===rs)return n.DEPTH_STENCIL;if(i===vc)return n.RED;if(i===Mc)return n.RED_INTEGER;if(i===Cs)return n.RG;if(i===Sc)return n.RG_INTEGER;if(i===bc)return n.RGBA_INTEGER;if(i===So||i===bo||i===Eo||i===wo)if(a===Le)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===So)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===bo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===So)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===bo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Eo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===wo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ec||i===wc||i===Tc||i===Ac)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ec)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===wc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Tc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ac)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Rc||i===Cc||i===Pc||i===Ic||i===Lc||i===To||i===Dc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Rc||i===Cc)return a===Le?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Pc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Ic)return r.COMPRESSED_R11_EAC;if(i===Lc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===To)return r.COMPRESSED_RG11_EAC;if(i===Dc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Nc||i===Uc||i===Fc||i===Oc||i===Bc||i===kc||i===zc||i===Hc||i===Gc||i===Vc||i===Wc||i===Xc||i===qc||i===Yc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Nc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Uc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Fc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Oc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Bc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===kc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===zc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Hc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Gc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Vc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Wc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Xc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===qc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Yc)return a===Le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Zc||i===Jc||i===Kc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Zc)return a===Le?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Jc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Kc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===$c||i===jc||i===Ao||i===Qc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===$c)return r.COMPRESSED_RED_RGTC1_EXT;if(i===jc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ao)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Qc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===er?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var FM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,OM=`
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

}`,ld=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Qa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new zi({vertexShader:FM,fragmentShader:OM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ye(new bi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cd=class extends Mi{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,y=typeof XRWebGLBinding<"u",g=new ld,m={},x=e.getContextAttributes(),b=null,M=null,T=[],E=[],_=new rt,v=null,P=null,C=new mn;C.viewport=new Ve;let D=new mn;D.viewport=new Ve;let F=[C,D],H=new uc,I=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let St=T[Y];return St===void 0&&(St=new zr,T[Y]=St),St.getTargetRaySpace()},this.getControllerGrip=function(Y){let St=T[Y];return St===void 0&&(St=new zr,T[Y]=St),St.getGripSpace()},this.getHand=function(Y){let St=T[Y];return St===void 0&&(St=new zr,T[Y]=St),St.getHandSpace()};function B(Y){let St=E.indexOf(Y.inputSource);if(St===-1)return;let dt=T[St];dt!==void 0&&(dt.update(Y.inputSource,Y.frame,c||a),dt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",ut);for(let Y=0;Y<T.length;Y++){let St=E[Y];St!==null&&(E[Y]=null,T[Y].disconnect(St))}I=null,O=null,g.reset();for(let Y in m)delete m[Y];if(t.setRenderTarget(b),f=null,d=null,u=null,s=null,M=null,Wt.stop(),i.isPresenting=!1,t.setPixelRatio(v),t.setSize(_.width,_.height,!1),P!==null){let Y=P.camera;Y.fov=P.fov,Y.zoom=P.zoom,Y.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&Kt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&Kt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",k),s.addEventListener("inputsourceschange",ut),x.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let dt=null,Ot=null,Pt=null;x.depth&&(Pt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=x.stencil?rs:es,Ot=x.stencil?er:Ei);let qt={colorFormat:e.RGBA8,depthFormat:Pt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(qt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new ni(d.textureWidth,d.textureHeight,{format:Ti,type:Zn,depthTexture:new is(d.textureWidth,d.textureHeight,Ot,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let dt={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,dt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new ni(f.framebufferWidth,f.framebufferHeight,{format:Ti,type:Zn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Wt.setContext(s),Wt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ut(Y){for(let St=0;St<Y.removed.length;St++){let dt=Y.removed[St],Ot=E.indexOf(dt);Ot>=0&&(E[Ot]=null,T[Ot].disconnect(dt))}for(let St=0;St<Y.added.length;St++){let dt=Y.added[St],Ot=E.indexOf(dt);if(Ot===-1){for(let qt=0;qt<T.length;qt++)if(qt>=E.length){E.push(dt),Ot=qt;break}else if(E[qt]===null){E[qt]=dt,Ot=qt;break}if(Ot===-1)break}let Pt=T[Ot];Pt&&Pt.connect(dt)}}function W(Y,St){St===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(St.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let St=Y.near,dt=Y.far;g.texture!==null&&(g.depthNear>0&&(St=g.depthNear),g.depthFar>0&&(dt=g.depthFar)),H.near=D.near=C.near=St,H.far=D.far=C.far=dt,(I!==H.near||O!==H.far)&&(s.updateRenderState({depthNear:H.near,depthFar:H.far}),I=H.near,O=H.far),H.layers.mask=Y.layers.mask|6,C.layers.mask=H.layers.mask&-5,D.layers.mask=H.layers.mask&-3;let Ot=Y.parent,Pt=H.cameras;W(H,Ot);for(let qt=0;qt<Pt.length;qt++)W(Pt[qt],Ot);H.projectionMatrix.copy(C.projectionMatrix),H.projectionMatrixInverse.copy(C.projectionMatrixInverse),P===null&&Y.isPerspectiveCamera&&(P={camera:Y,fov:Y.fov,zoom:Y.zoom}),K(Y,H,Ot)};function K(Y,St,dt){dt===null?Y.matrix.copy(St.matrixWorld):(Y.matrix.copy(dt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(St.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(St.projectionMatrix),Y.projectionMatrixInverse.copy(St.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Xs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return H},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(H)},this.getCameraTexture=function(Y){return m[Y]};let nt=null;function gt(Y,St){if(h=St.getViewerPose(c||a),p=St,h!==null){let dt=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Ot=!1;dt.length!==H.cameras.length&&(H.cameras.length=0,Ot=!0);for(let pt=0;pt<dt.length;pt++){let j=dt[pt],lt=null;if(f!==null)lt=f.getViewport(j);else{let ct=u.getViewSubImage(d,j);lt=ct.viewport,pt===0&&(t.setRenderTargetTextures(M,ct.colorTexture,ct.depthStencilTexture),t.setRenderTarget(M))}let X=F[pt];X===void 0&&(X=new mn,X.layers.enable(pt),X.viewport=new Ve,F[pt]=X),X.matrix.fromArray(j.transform.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale),X.projectionMatrix.fromArray(j.projectionMatrix),X.projectionMatrixInverse.copy(X.projectionMatrix).invert(),X.viewport.set(lt.x,lt.y,lt.width,lt.height),pt===0&&(H.matrix.copy(X.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale)),Ot===!0&&H.cameras.push(X)}let Pt=s.enabledFeatures;if(Pt&&Pt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let pt=u.getDepthInformation(dt[0]);pt&&pt.isValid&&pt.texture&&g.init(pt,s.renderState)}if(Pt&&Pt.includes("camera-access")&&y){t.state.unbindTexture(),u=i.getBinding();for(let pt=0;pt<dt.length;pt++){let j=dt[pt].camera;if(j){let lt=m[j];lt||(lt=new Qa,m[j]=lt);let X=u.getCameraImage(j);lt.sourceTexture=X}}}}for(let dt=0;dt<T.length;dt++){let Ot=E[dt],Pt=T[dt];Ot!==null&&Pt!==void 0&&Pt.update(Ot,St,c||a)}nt&&nt(Y,St),St.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:St}),p=null}let Wt=new em;Wt.setAnimationLoop(gt),this.setAnimationLoop=function(Y){nt=Y},this.dispose=function(){}}},BM=new ne,um=new ee;um.set(-1,0,0,0,1,0,0,0,1);function kM(n,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,Xu(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,x,b,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,M)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),y(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,x,b):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===bn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===bn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let x=t.get(m),b=x.envMap,M=x.envMapRotation;b&&(g.envMap.value=b,g.envMapRotation.value.setFromMatrix4(BM.makeRotationFromEuler(M)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(um),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,x,b){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=b*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,x){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===bn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function zM(n,t,e,i){let s={},r={};function a(x,b){let M=b.program;i.uniformBlockBinding(x,M,s[x.id])}function o(x,b){let M=s[x.id];M===void 0&&(p(x),M=l(x),s[x.id]=M,x.addEventListener("dispose",g));let T=b.program;i.updateUBOMapping(x,T);let E=t.render.frame;r[x.id]!==E&&(c(x),r[x.id]=E)}function l(x){let b=n.createBuffer(),M=x.__size,T=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,M,T),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(x){let b=s[x.id],M=x.uniforms,T=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let E=0,_=M.length;E<_;E++){let v=M[E];if(Array.isArray(v))for(let P=0,C=v.length;P<C;P++)h(v[P],E,P,T);else h(v,E,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(x,b,M,T){if(d(x,b,M,T)===!0){let E=x.__offset,_=x.value;if(Array.isArray(_)){let v=0;for(let P=0;P<_.length;P++){let C=_[P],D=y(C,!0);u(C,x.__data,v),v+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,x.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,E,x.__data)}}function u(x,b,M){typeof x=="number"||typeof x=="boolean"?b[M]=x:x.isMatrix3?(b[M]=x.elements[0],b[M+1]=x.elements[1],b[M+2]=x.elements[2],b[M+3]=0,b[M+4]=x.elements[3],b[M+5]=x.elements[4],b[M+6]=x.elements[5],b[M+7]=0,b[M+8]=x.elements[6],b[M+9]=x.elements[7],b[M+10]=x.elements[8],b[M+11]=0):ArrayBuffer.isView(x)?b.set(x.subarray(0,b.length-M),M):x.toArray(b,M)}function d(x,b,M,T){let E=x.value,_=b+"_"+M;if(Array.isArray(E)){T[_]===void 0&&(T[_]=[]);let v=T[_],P=!1;for(let C=0;C<E.length;C++)f(E[C],v,C)===!0&&(P=!0);return P}return f(E,T,_)}function f(x,b,M){if(b[M]===void 0)return typeof x=="number"||typeof x=="boolean"?b[M]=x:ArrayBuffer.isView(x)?b[M]=x.slice():b[M]=x.clone(),!0;{let T=b[M];if(typeof x=="number"||typeof x=="boolean"){if(T!==x)return b[M]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(T.equals(x)===!1)return T.copy(x),!0}}return!1}function p(x){let b=x.uniforms,M=0,T=16;for(let _=0,v=b.length;_<v;_++){let P=Array.isArray(b[_])?b[_]:[b[_]];for(let C=0,D=P.length;C<D;C++){let F=P[C],H=Array.isArray(F.value)?F.value:[F.value],I=Array.isArray(b[_])||Array.isArray(F.value),O=M;for(let k=0,ut=H.length;k<ut;k++){let W=H[k],K=y(W,I),nt=M%T,gt=nt%K.boundary,Wt=nt+gt;M+=gt,Wt!==0&&T-Wt<K.storage&&(M+=T-Wt),k===0&&(O=M),M+=K.storage}let B=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new B((M-O)/Float32Array.BYTES_PER_ELEMENT),F.__offset=O}}let E=M%T;return E>0&&(M+=T-E),x.__size=M,x.__cache={},this}function y(x,b){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=16,M.storage=48):x.isMatrix4?(M.boundary=16,M.storage=64):x.isTexture?Kt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Kt("WebGLRenderer: Unsupported uniform value type.",x),b===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function g(x){let b=x.target;b.removeEventListener("dispose",g),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function m(){for(let x in s)n.deleteBuffer(s[x]);s={},r={}}return{bind:a,update:o,dispose:m}}var HM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Gi=null;function GM(){return Gi===null&&(Gi=new Ja(HM,16,16,Cs,wi),Gi.name="DFG_LUT",Gi.minFilter=Vn,Gi.magFilter=Vn,Gi.wrapS=Fi,Gi.wrapT=Fi,Gi.generateMipmaps=!1,Gi.needsUpdate=!0),Gi}var ih=class{constructor(t={}){let{canvas:e=Mp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Zn}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let y=f,g=new Set([bc,Sc,Mc]),m=new Set([Zn,Ei,aa,er,xc,yc]),x=new Uint32Array(4),b=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},T=null,E=null,_=[],v=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,F=null,H=null,I=null,O=null;this._outputColorSpace=Pn;let B=0,k=0,ut=null,W=-1,K=null,nt=new Ve,gt=new Ve,Wt=null,Y=new te(0),St=0,dt=e.width,Ot=e.height,Pt=1,qt=null,Z=null,pt=new Ve(0,0,dt,Ot),j=new Ve(0,0,dt,Ot),lt=!1,X=new vs,ct=new Vl,ot=!1,bt=!1,_t=new ne,Jt=new L,Bt=new Ve,le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_e=!1;function Me(){return ut===null?Pt:1}let A=i;function yt(w,U){return e.getContext(w,U)}let at,Ft,Q,$t,Nt,Xt,R,S,z,ft,st,vt,At,$,tt,Et,N,et,J,wt,xt,Mt,Yt;try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Zt,!1),e.addEventListener("webglcontextrestored",ce,!1),e.addEventListener("webglcontextcreationerror",Lt,!1),A===null){let U="webgl2";if(A=yt(U,w),A===null)throw yt(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}fe()}catch(w){throw e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",ce,!1),e.removeEventListener("webglcontextcreationerror",Lt,!1),jt("WebGLRenderer: "+w.message),w}function fe(){at=new Qy(A),at.init(),xt=new UM(A,at),Ft=new Gy(A,at,t,xt),Q=new DM(A,at),Ft.reversedDepthBuffer&&d&&Q.buffers.depth.setReversed(!0),H=A.createFramebuffer(),I=A.createFramebuffer(),O=A.createFramebuffer(),$t=new nv(A),Nt=new yM,Xt=new NM(A,at,Q,Nt,Ft,xt,$t),R=new jy(C),S=new s_(A),Mt=new zy(A,S),z=new tv(A,S,$t,Mt),ft=new sv(A,z,S,Mt,$t),et=new iv(A,Ft,Xt),tt=new Vy(Nt),st=new xM(C,R,at,Ft,Mt,tt),vt=new kM(C,Nt),At=new MM,$=new AM(at),N=new ky(C,R,Q,ft,p,l),Et=new LM(C,ft,Ft),Yt=new zM(A,$t,Ft,Q),J=new Hy(A,at,$t),wt=new ev(A,at,$t),$t.programs=st.programs,C.capabilities=Ft,C.extensions=at,C.properties=Nt,C.renderLists=At,C.shadowMap=Et,C.state=Q,C.info=$t}y!==Zn&&(P=new av(y,e.width,e.height,o,s,r));let mt=new cd(C,A);this.xr=mt,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let w=at.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=at.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Pt},this.setPixelRatio=function(w){w!==void 0&&(Pt=w,this.setSize(dt,Ot,!1))},this.getSize=function(w){return w.set(dt,Ot)},this.setSize=function(w,U,q=!0){if(mt.isPresenting){Kt("WebGLRenderer: Can't change size while VR device is presenting.");return}dt=w,Ot=U,e.width=Math.floor(w*Pt),e.height=Math.floor(U*Pt),q===!0&&(e.style.width=w+"px",e.style.height=U+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(dt*Pt,Ot*Pt).floor()},this.setDrawingBufferSize=function(w,U,q){dt=w,Ot=U,Pt=q,e.width=Math.floor(w*q),e.height=Math.floor(U*q),this.setViewport(0,0,w,U)},this.setEffects=function(w){if(y===Zn){jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let U=0;U<w.length;U++)if(w[U].isOutputPass===!0){Kt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(nt)},this.getViewport=function(w){return w.copy(pt)},this.setViewport=function(w,U,q,G){w.isVector4?pt.set(w.x,w.y,w.z,w.w):pt.set(w,U,q,G),Q.viewport(nt.copy(pt).multiplyScalar(Me()).round())},this.getScissor=function(w){return w.copy(j)},this.setScissor=function(w,U,q,G){w.isVector4?j.set(w.x,w.y,w.z,w.w):j.set(w,U,q,G),Q.scissor(gt.copy(j).multiplyScalar(Me()).round())},this.getScissorTest=function(){return lt},this.setScissorTest=function(w){Q.setScissorTest(lt=w)},this.setOpaqueSort=function(w){qt=w},this.setTransparentSort=function(w){Z=w},this.getClearColor=function(w){return w.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(w=!0,U=!0,q=!0){let G=0;if(w){let V=!1;if(ut!==null){let Rt=ut.texture.format;V=g.has(Rt)}if(V){let Rt=ut.texture.type,kt=m.has(Rt),Tt=N.getClearColor(),Ut=N.getClearAlpha(),Vt=Tt.r,se=Tt.g,Se=Tt.b;kt?(x[0]=Vt,x[1]=se,x[2]=Se,x[3]=Ut,A.clearBufferuiv(A.COLOR,0,x)):(b[0]=Vt,b[1]=se,b[2]=Se,b[3]=Ut,A.clearBufferiv(A.COLOR,0,b))}else G|=A.COLOR_BUFFER_BIT}U&&(G|=A.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(G|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&A.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),F=w},this.dispose=function(){e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",ce,!1),e.removeEventListener("webglcontextcreationerror",Lt,!1),N.dispose(),At.dispose(),$.dispose(),Xt.dispose(),Nt.dispose(),R.dispose(),ft.dispose(),z.dispose(),Mt.dispose(),Yt.dispose(),st.dispose(),mt.dispose(),mt.removeEventListener("sessionstart",Xd),mt.removeEventListener("sessionend",qd),Os.stop()};function Zt(w){w.preventDefault(),Ga("WebGLRenderer: Context Lost."),D=!0}function ce(){Ga("WebGLRenderer: Context Restored."),D=!1;let w=$t.autoReset,U=Et.enabled,q=Et.autoUpdate,G=Et.needsUpdate,V=Et.type;fe(),$t.autoReset=w,Et.enabled=U,Et.autoUpdate=q,Et.needsUpdate=G,Et.type=V}function Lt(w){jt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function De(w){let U=w.target;U.removeEventListener("dispose",De),dn(U)}function dn(w){ds(w),Nt.remove(w)}function ds(w){let U=Nt.get(w).programs;U!==void 0&&(U.forEach(function(q){st.releaseProgram(q)}),w.isShaderMaterial&&st.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,q,G,V,Rt){U===null&&(U=le);let kt=V.isMesh&&V.matrixWorld.determinantAffine()<0,Tt=I0(w,U,q,G,V);Q.setMaterial(G,kt);let Ut=q.index,Vt=1;if(G.wireframe===!0){if(Ut=z.getWireframeAttribute(q),Ut===void 0)return;Vt=2}let se=q.drawRange,Se=q.attributes.position,zt=se.start*Vt,be=(se.start+se.count)*Vt;Rt!==null&&(zt=Math.max(zt,Rt.start*Vt),be=Math.min(be,(Rt.start+Rt.count)*Vt)),Ut!==null?(zt=Math.max(zt,0),be=Math.min(be,Ut.count)):Se!=null&&(zt=Math.max(zt,0),be=Math.min(be,Se.count));let Qe=be-zt;if(Qe<0||Qe===1/0)return;Mt.setup(V,G,Tt,q,Ut);let ze,Fe=J;if(Ut!==null&&(ze=S.get(Ut),Fe=wt,Fe.setIndex(ze)),V.isMesh)G.wireframe===!0?(Q.setLineWidth(G.wireframeLinewidth*Me()),Fe.setMode(A.LINES)):Fe.setMode(A.TRIANGLES);else if(V.isLine){let Tn=G.linewidth;Tn===void 0&&(Tn=1),Q.setLineWidth(Tn*Me()),V.isLineSegments?Fe.setMode(A.LINES):V.isLineLoop?Fe.setMode(A.LINE_LOOP):Fe.setMode(A.LINE_STRIP)}else V.isPoints?Fe.setMode(A.POINTS):V.isSprite&&Fe.setMode(A.TRIANGLES);if(V.isBatchedMesh)if(at.get("WEBGL_multi_draw"))Fe.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Tn=V._multiDrawStarts,Ht=V._multiDrawCounts,Hn=V._multiDrawCount,Pe=Ut?S.get(Ut).bytesPerElement:1,Bs=Nt.get(G).currentProgram.getUniforms();for(let An=0;An<Hn;An++)Bs.setValue(A,"_gl_DrawID",An),Fe.render(Tn[An]/Pe,Ht[An])}else if(V.isInstancedMesh)Fe.renderInstances(zt,Qe,V.count);else if(q.isInstancedBufferGeometry){let Tn=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ht=Math.min(q.instanceCount,Tn);Fe.renderInstances(zt,Qe,Ht)}else Fe.render(zt,Qe)};function Wd(w,U,q,G){F!==null&&w.isNodeMaterial&&F.setObject(G,w),ot===!0&&tt.setState(w,q,!1),w.transparent===!0&&w.side===In&&w.forceSinglePass===!1?(w.side=bn,w.needsUpdate=!0,Sa(w,U,G),w.side=Rs,w.needsUpdate=!0,Sa(w,U,G),w.side=In):Sa(w,U,G)}this.compile=function(w,U,q=null){q===null&&(q=w),F!==null&&F.renderStart(w,U,q),E=$.get(q),E.init(U),v.push(E),q.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(E.pushLight(V),V.castShadow&&E.pushShadow(V))}),w!==q&&w.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(E.pushLight(V),V.castShadow&&E.pushShadow(V))}),E.setupLights(),F!==null&&F.updateLights(E.state.lightsArray),bt=this.localClippingEnabled,ot=tt.init(this.clippingPlanes,bt),ot===!0&&tt.setGlobalState(this.clippingPlanes,U),F!==null&&Et.render(E.state.shadowsArray,q,U);let G=new Set;return w.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let Rt=V.material;if(Rt)if(Array.isArray(Rt))for(let kt=0;kt<Rt.length;kt++){let Tt=Rt[kt];Wd(Tt,q,U,V),G.add(Tt)}else Wd(Rt,q,U,V),G.add(Rt)}),E=v.pop(),F!==null&&F.renderEnd(),G},this.compileAsync=function(w,U,q=null){let G=this.compile(w,U,q);return new Promise(V=>{function Rt(){if(G.forEach(function(kt){let Ut=Nt.get(kt).currentProgram;(Ut===void 0||Ut.isReady())&&G.delete(kt)}),G.size===0){V(w);return}setTimeout(Rt,10)}at.get("KHR_parallel_shader_compile")!==null?Rt():setTimeout(Rt,10)})};let Rh=null;function C0(w){Rh&&Rh(w)}function Xd(){Os.stop()}function qd(){Os.start()}let Os=new em;Os.setAnimationLoop(C0),typeof self<"u"&&Os.setContext(self),this.setAnimationLoop=function(w){Rh=w,mt.setAnimationLoop(w),w===null?Os.stop():Os.start()},mt.addEventListener("sessionstart",Xd),mt.addEventListener("sessionend",qd),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;F!==null&&F.renderStart(w,U);let q=mt.enabled===!0&&mt.isPresenting===!0,G=P!==null&&(ut===null||q)&&P.begin(C,ut);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(U),U=mt.getCamera()),w.isScene===!0&&w.onBeforeRender(C,w,U,ut),E=$.get(w,v.length),E.init(U),E.state.textureUnits=Xt.getTextureUnits(),v.push(E),_t.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?ct.setFromArrayCamera(U):X.setFromProjectionMatrix(_t,ui,U.reversedDepth),bt=this.localClippingEnabled,ot=tt.init(this.clippingPlanes,bt),T=At.get(w,_.length),T.init(),_.push(T),this.info.render.frame++,mt.enabled===!0&&mt.isPresenting===!0){let kt=C.xr.getDepthSensingMesh();kt!==null&&Ch(kt,U,-1/0,C.sortObjects)}Ch(w,U,0,C.sortObjects),T.finish(),F!==null&&F.updateLights(E.state.lightsArray),C.sortObjects===!0&&T.sort(qt,Z),_e=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1,_e&&N.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),ot===!0&&tt.beginShadows();let V=E.state.shadowsArray;if(Et.render(V,w,U),ot===!0&&tt.endShadows(),(G&&P.hasRenderPass())===!1){let kt=T.opaque,Tt=T.transmissive;if(E.setupLights(),U.isArrayCamera){let Ut=U.cameras;if(Tt.length>0)for(let Vt=0,se=Ut.length;Vt<se;Vt++){let Se=Ut[Vt];Zd(kt,Tt,w,Se)}_e&&N.render(w);for(let Vt=0,se=Ut.length;Vt<se;Vt++){let Se=Ut[Vt];Yd(T,w,Se,Se.viewport)}}else Tt.length>0&&Zd(kt,Tt,w,U),_e&&N.render(w),Yd(T,w,U)}ut!==null&&k===0&&(Xt.updateMultisampleRenderTarget(ut),Xt.updateRenderTargetMipmap(ut)),G&&P.end(C),w.isScene===!0&&w.onAfterRender(C,w,U),Mt.resetDefaultState(),W=-1,K=null,v.pop(),v.length>0?(E=v[v.length-1],Xt.setTextureUnits(E.state.textureUnits),ot===!0&&tt.setGlobalState(C.clippingPlanes,E.state.camera)):E=null,_.pop(),_.length>0?T=_[_.length-1]:T=null,F!==null&&F.renderEnd()};function Ch(w,U,q,G){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)E.pushLight(w),w.castShadow&&E.pushShadow(w);else if(w.isSprite){let kt=U.isArrayCamera?ct:X;if(!w.frustumCulled||w.intersectsFrustum(kt)){G&&Bt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(_t);let Tt=ft.update(w),Ut=w.material;Ut.visible&&T.push(w,Tt,Ut,q,Bt.z,null,U)}}else if(w.isMesh||w.isLine||w.isPoints){let kt=U.isArrayCamera?ct:X;if(!w.frustumCulled||w.intersectsFrustum(kt)){let Tt=ft.update(w),Ut=w.material;if(G&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Bt.copy(w.boundingSphere.center)):(Tt.boundingSphere===null&&Tt.computeBoundingSphere(),Bt.copy(Tt.boundingSphere.center)),Bt.applyMatrix4(w.matrixWorld).applyMatrix4(_t)),Array.isArray(Ut)){let Vt=Tt.groups;for(let se=0,Se=Vt.length;se<Se;se++){let zt=Vt[se],be=Ut[zt.materialIndex];be&&be.visible&&T.push(w,Tt,be,q,Bt.z,zt,U)}}else Ut.visible&&T.push(w,Tt,Ut,q,Bt.z,null,U)}}}let Rt=w.children;for(let kt=0,Tt=Rt.length;kt<Tt;kt++)Ch(Rt[kt],U,q,G)}function Yd(w,U,q,G){let{opaque:V,transmissive:Rt,transparent:kt}=w;E.setupLightsView(q),ot===!0&&tt.setGlobalState(C.clippingPlanes,q),G&&Q.viewport(nt.copy(G)),V.length>0&&Jo(V,U,q),Rt.length>0&&Jo(Rt,U,q),kt.length>0&&Jo(kt,U,q),Q.buffers.depth.setTest(!0),Q.buffers.depth.setMask(!0),Q.buffers.color.setMask(!0),Q.setPolygonOffset(!1)}function Zd(w,U,q,G){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[G.id]===void 0){let zt=at.has("EXT_color_buffer_half_float")||at.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[G.id]=new ni(1,1,{generateMipmaps:!0,type:zt?wi:Zn,minFilter:ss,samples:Math.max(4,Ft.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ee.workingColorSpace})}let Rt=E.state.transmissionRenderTarget[G.id],kt=G.viewport||nt;Rt.setSize(kt.z*C.transmissionResolutionScale,kt.w*C.transmissionResolutionScale);let Tt=C.getRenderTarget(),Ut=C.getActiveCubeFace(),Vt=C.getActiveMipmapLevel();C.setRenderTarget(Rt),C.getClearColor(Y),St=C.getClearAlpha(),St<1&&C.setClearColor(16777215,.5),C.clear(),_e&&N.render(q);let se=C.toneMapping;C.toneMapping=Hi;let Se=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),E.setupLightsView(G),ot===!0&&tt.setGlobalState(C.clippingPlanes,G),Jo(w,q,G),Xt.updateMultisampleRenderTarget(Rt),Xt.updateRenderTargetMipmap(Rt),at.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let be=0,Qe=U.length;be<Qe;be++){let ze=U[be],{object:Fe,geometry:Tn,material:Ht,group:Hn}=ze;if(Ht.side===In&&Fe.layers.test(G.layers)){let Pe=Ht.side;Ht.side=bn,Ht.needsUpdate=!0,Jd(Fe,q,G,Tn,Ht,Hn),Ht.side=Pe,Ht.needsUpdate=!0,zt=!0}}zt===!0&&(Xt.updateMultisampleRenderTarget(Rt),Xt.updateRenderTargetMipmap(Rt))}C.setRenderTarget(Tt,Ut,Vt),C.setClearColor(Y,St),Se!==void 0&&(G.viewport=Se),C.toneMapping=se}function Jo(w,U,q){let G=U.isScene===!0?U.overrideMaterial:null;for(let V=0,Rt=w.length;V<Rt;V++){let kt=w[V],{object:Tt,geometry:Ut,group:Vt}=kt,se=kt.material;se.allowOverride===!0&&G!==null&&(se=G),Tt.layers.test(q.layers)&&Jd(Tt,U,q,Ut,se,Vt)}}function Jd(w,U,q,G,V,Rt){F!==null&&V.isNodeMaterial&&F.setObject(w,V),w.onBeforeRender(C,U,q,G,V,Rt),w.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),V.onBeforeRender(C,U,q,G,w,Rt),V.transparent===!0&&V.side===In&&V.forceSinglePass===!1?(V.side=bn,V.needsUpdate=!0,C.renderBufferDirect(q,U,G,V,w,Rt),V.side=Rs,V.needsUpdate=!0,C.renderBufferDirect(q,U,G,V,w,Rt),V.side=In):C.renderBufferDirect(q,U,G,V,w,Rt),w.onAfterRender(C,U,q,G,V,Rt)}function Kd(w){let U=0;for(let q of w)q.texture!==null&&U++;return U}function Sa(w,U,q){U.isScene!==!0&&(U=le);let G=Nt.get(w),V=E.state.lights,Rt=E.state.shadowsArray,kt=V.state.version,Tt=st.getParameters(w,V.state,Rt,U,q,E.state.lightProbeGridArray),Ut=st.getProgramCacheKey(Tt),Vt=G.programs;G.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?U.environment:null,G.fog=U.fog;let se=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;G.envMap=R.get(w.envMap||G.environment,se),G.envMapRotation=G.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Vt===void 0&&(w.addEventListener("dispose",De),Vt=new Map,G.programs=Vt,G.programVariants=new Map);let Se=Vt.get(Ut);if(Se!==void 0){if(G.currentProgram===Se&&G.lightsStateVersion===kt)return jd(w,Tt),Se}else Tt.uniforms=st.getUniforms(w),F!==null&&w.isNodeMaterial&&F.build(w,q,Tt),w.onBeforeCompile(Tt,C),Se=st.acquireProgram(Tt,Ut),Vt.set(Ut,Se),G.uniforms=Tt.uniforms;let zt=G.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(zt.clippingPlanes=tt.uniform),jd(w,Tt),G.needsLights=D0(w),G.lightsStateVersion=kt,G.needsLights&&(zt.ambientLightColor.value=V.state.ambient,zt.lightProbe.value=V.state.probe,zt.sunLights.value=V.state.sun,zt.sunLightShadows.value=V.state.sunShadow,zt.directionalLights.value=V.state.directional,zt.directionalLightShadows.value=V.state.directionalShadow,zt.spotLights.value=V.state.spot,zt.spotLightShadows.value=V.state.spotShadow,zt.rectAreaLights.value=V.state.rectArea,zt.ltc_1.value=V.state.rectAreaLTC1,zt.ltc_2.value=V.state.rectAreaLTC2,zt.pointLights.value=V.state.point,zt.pointLightShadows.value=V.state.pointShadow,zt.hemisphereLights.value=V.state.hemi,zt.sunShadowMatrix.value=V.state.sunShadowMatrix,zt.sunShadowCascade.value=V.state.sunShadowCascade,zt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,zt.spotLightMatrix.value=V.state.spotLightMatrix,zt.spotLightMap.value=V.state.spotLightMap,zt.pointShadowMatrix.value=V.state.pointShadowMatrix),G.numLightProbeGrids=Kd(E.state.lightProbeGridArray),G.currentProgram=Se,G.uniformsList=null,Se}function P0(w,U,q,G,V){let Rt=Nt.get(w),kt=Rt.currentProgram.id+","+G+","+V,Tt=Rt.programVariants.get(kt);return Tt===void 0?(Tt=Sa(w,U,q),Rt.programVariants.set(kt,Tt)):(Rt.currentProgram=Tt,Rt.uniformsList=null,Rt.outputColorSpace=G,Rt.toneMapping=V),Tt}function $d(w){if(w.uniformsList===null){let U=w.currentProgram.getUniforms();w.uniformsList=oa.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function jd(w,U){let q=Nt.get(w);q.outputColorSpace=U.outputColorSpace,q.batching=U.batching,q.batchingColor=U.batchingColor,q.instancing=U.instancing,q.instancingColor=U.instancingColor,q.instancingMorph=U.instancingMorph,q.skinning=U.skinning,q.morphTargets=U.morphTargets,q.morphNormals=U.morphNormals,q.morphColors=U.morphColors,q.morphTargetsCount=U.morphTargetsCount,q.numClippingPlanes=U.numClippingPlanes,q.numIntersection=U.numClipIntersection,q.vertexAlphas=U.vertexAlphas,q.vertexTangents=U.vertexTangents,q.toneMapping=U.toneMapping}function I0(w,U,q,G,V){U.isScene!==!0&&(U=le),Xt.resetTextureUnits();let Rt=U.fog,kt=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?U.environment:null,Tt=ut===null?C.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:Ee.workingColorSpace,Ut=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Vt=R.get(G.envMap||kt,Ut),se=G.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Se=!!q.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),zt=!!q.morphAttributes.position,be=!!q.morphAttributes.normal,Qe=!!q.morphAttributes.color,ze=Hi;G.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(ze=C.toneMapping);let Fe=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Tn=Fe!==void 0?Fe.length:0,Ht=Nt.get(G),Hn=E.state.lights;if(ot===!0&&(bt===!0||w!==K)){let qe=w===K&&G.id===W;tt.setState(G,w,qe)}let Pe=!1,Bs=!1;G.version===Ht.__version?Ht.needsLights&&Ht.lightsStateVersion!==Hn.state.version||V.isBatchedMesh&&Ht.batching===!1||!V.isBatchedMesh&&Ht.batching===!0||V.isBatchedMesh&&Ht.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ht.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ht.instancing===!1||!V.isInstancedMesh&&Ht.instancing===!0||V.isSkinnedMesh&&Ht.skinning===!1||!V.isSkinnedMesh&&Ht.skinning===!0||V.isInstancedMesh&&Ht.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ht.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ht.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ht.instancingMorph===!1&&V.morphTexture!==null||Ht.envMap!==Vt||G.fog===!0&&Ht.fog!==Rt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==tt.numPlanes||Ht.numIntersection!==tt.numIntersection)||Ht.vertexAlphas!==se||Ht.vertexTangents!==Se||Ht.morphTargets!==zt||Ht.morphNormals!==be||Ht.morphColors!==Qe||Ht.morphTargetsCount!==Tn||Ht.numLightProbeGrids!==Kd(E.state.lightProbeGridArray)?Pe=!0:(Ht.outputColorSpace!==Tt||Ht.toneMapping!==ze)&&(Bs=!0):(Pe=!0,Ht.__version=G.version);let An=Ht.currentProgram;(Pe===!0||Bs===!0)&&(An=Bs===!0?P0(G,U,V,Tt,ze):Sa(G,U,V),F&&G.isNodeMaterial&&F.onUpdateProgram(G,An,Ht));let Ko=!1,fs=!1,ks=!1,Re=An.getUniforms(),vn=Ht.uniforms;if(Q.useProgram(An.program)&&(Ko=!0,fs=!0,ks=!0),G.id!==W&&(W=G.id,fs=!0),Ko||K!==w){Q.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Re.setValue(A,"projectionMatrix",w.projectionMatrix),Re.setValue(A,"viewMatrix",w.matrixWorldInverse);let fn=Re.map.cameraPosition;fn!==void 0&&fn.setValue(A,Jt.setFromMatrixPosition(w.matrixWorld)),Ft.logarithmicDepthBuffer&&Re.setValue(A,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Re.setValue(A,"isOrthographic",w.isOrthographicCamera===!0),K!==w&&(K=w,fs=!0,ks=!0)}if(Ht.needsLights&&(Hn.state.sunShadowMap.length>0&&Re.setValue(A,"sunShadowMap",Hn.state.sunShadowMap,Xt),Hn.state.directionalShadowMap.length>0&&Re.setValue(A,"directionalShadowMap",Hn.state.directionalShadowMap,Xt),Hn.state.spotShadowMap.length>0&&Re.setValue(A,"spotShadowMap",Hn.state.spotShadowMap,Xt),Hn.state.pointShadowMap.length>0&&Re.setValue(A,"pointShadowMap",Hn.state.pointShadowMap,Xt)),V.isSkinnedMesh){Re.setOptional(A,V,"bindMatrix"),Re.setOptional(A,V,"bindMatrixInverse");let qe=V.skeleton;qe&&(qe.boneTexture===null&&qe.computeBoneTexture(),Re.setValue(A,"boneTexture",qe.boneTexture,Xt))}V.isBatchedMesh&&(Re.setOptional(A,V,"batchingTexture"),Re.setValue(A,"batchingTexture",V._matricesTexture,Xt),Re.setOptional(A,V,"batchingIdTexture"),Re.setValue(A,"batchingIdTexture",V._indirectTexture,Xt),Re.setOptional(A,V,"batchingColorTexture"),V._colorsTexture!==null&&Re.setValue(A,"batchingColorTexture",V._colorsTexture,Xt));let _i=q.morphAttributes;if((_i.position!==void 0||_i.normal!==void 0||_i.color!==void 0)&&et.update(V,q,An),(fs||Ht.receiveShadow!==V.receiveShadow)&&(Ht.receiveShadow=V.receiveShadow,Re.setValue(A,"receiveShadow",V.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&U.environment!==null&&(vn.envMapIntensity.value=U.environmentIntensity),vn.dfgLUT!==void 0&&(vn.dfgLUT.value=GM()),fs){if(Re.setValue(A,"toneMappingExposure",C.toneMappingExposure),Ht.needsLights&&L0(vn,ks),Rt&&G.fog===!0&&vt.refreshFogUniforms(vn,Rt),vt.refreshMaterialUniforms(vn,G,Pt,Ot,E.state.transmissionRenderTarget[w.id]),Ht.needsLights&&Ht.numLightProbeGrids>0){let qe=M,fn=0;for(let Zi of E.state.lightProbeGridArray)Zi.texture!==null&&(qe.textures[fn]=Zi.texture,qe.min[fn]=Zi.boundingBox.min,qe.max[fn]=Zi.boundingBox.max,qe.resolution[fn]=Zi.resolution,fn++);for(let Zi in qe)qe[Zi].length=fn;vn.probesSH.value=qe.textures,vn.probesMin.value=qe.min,vn.probesMax.value=qe.max,vn.probesResolution.value=qe.resolution}oa.upload(A,$d(Ht),vn,Xt)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(oa.upload(A,$d(Ht),vn,Xt),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Re.setValue(A,"center",V.center),Re.setValue(A,"modelViewMatrix",V.modelViewMatrix),Re.setValue(A,"normalMatrix",V.normalMatrix),Re.setValue(A,"modelMatrix",V.matrixWorld),G.uniformsGroups!==void 0){let qe=G.uniformsGroups;for(let fn=0,Zi=qe.length;fn<Zi;fn++){let tf=qe[fn];Yt.update(tf,An),Yt.bind(tf,An)}}return An}function L0(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.sunLights.needsUpdate=U,w.sunLightShadows.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function D0(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return ut},this.setRenderTargetTextures=function(w,U,q){let G=Nt.get(w);G.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Nt.get(w.texture).__webglTexture=U,Nt.get(w.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:q,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,U){let q=Nt.get(w);q.__webglFramebuffer=U,q.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(w,U=0,q=0){ut=w,B=U,k=q;let G=null,V=!1,Rt=!1;if(w){let Tt=Nt.get(w);if(Tt.__useDefaultFramebuffer!==void 0){Q.bindFramebuffer(A.FRAMEBUFFER,Tt.__webglFramebuffer),nt.copy(w.viewport),gt.copy(w.scissor),Wt=w.scissorTest,Q.viewport(nt),Q.scissor(gt),Q.setScissorTest(Wt),W=-1;return}else if(Tt.__webglFramebuffer===void 0)Xt.setupRenderTarget(w);else if(Tt.__hasExternalTextures)Xt.rebindTextures(w,Nt.get(w.texture).__webglTexture,Nt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let se=w.depthTexture;if(Tt.__boundDepthTexture!==se){if(se!==null&&Nt.has(se)&&(w.width!==se.image.width||w.height!==se.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xt.setupDepthRenderbuffer(w)}}let Ut=w.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(Rt=!0);let Vt=Nt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Vt[U])?G=Vt[U][q]:G=Vt[U],V=!0):w.samples>0&&Xt.useMultisampledRTT(w)===!1?G=Nt.get(w).__webglMultisampledFramebuffer:Array.isArray(Vt)?G=Vt[q]:G=Vt,nt.copy(w.viewport),gt.copy(w.scissor),Wt=w.scissorTest}else nt.copy(pt).multiplyScalar(Pt).floor(),gt.copy(j).multiplyScalar(Pt).floor(),Wt=lt;if(q!==0&&(G=H),Q.bindFramebuffer(A.FRAMEBUFFER,G)&&Q.drawBuffers(w,G),Q.viewport(nt),Q.scissor(gt),Q.setScissorTest(Wt),V){let Tt=Nt.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+U,Tt.__webglTexture,q)}else if(Rt){let Tt=U;for(let Ut=0;Ut<w.textures.length;Ut++){let Vt=Nt.get(w.textures[Ut]);A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0+Ut,Vt.__webglTexture,q,Tt)}}else if(w!==null&&q!==0){let Tt=Nt.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Tt.__webglTexture,q)}W=-1};function Qd(w){let U=Nt.get(w);return(U.__readFormat!==w.format||U.__readType!==w.type)&&(U.__readFormat=w.format,U.__readType=w.type,U.__formatReadable=Ft.textureFormatReadable(w.format),U.__typeReadable=Ft.textureTypeReadable(w.type)),U}this.readRenderTargetPixels=function(w,U,q,G,V,Rt,kt,Tt=0){if(!(w&&w.isWebGLRenderTarget)){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=Nt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&kt!==void 0&&(Ut=Ut[kt],Array.isArray(Ut)&&(Ut=Ut[0])),Ut){Q.bindFramebuffer(A.FRAMEBUFFER,Ut);try{let Vt=w.textures[Tt],se=Vt.format,Se=Vt.type;w.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+Tt);let zt=Qd(Vt);if(zt.__formatReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-G&&q>=0&&q<=w.height-V&&A.readPixels(U,q,G,V,xt.convert(se),xt.convert(Se),Rt)}finally{let Vt=ut!==null?Nt.get(ut).__webglFramebuffer:null;Q.bindFramebuffer(A.FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(w,U,q,G,V,Rt,kt,Tt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=Nt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&kt!==void 0&&(Ut=Ut[kt],Array.isArray(Ut)&&(Ut=Ut[0])),Ut)if(U>=0&&U<=w.width-G&&q>=0&&q<=w.height-V){Q.bindFramebuffer(A.FRAMEBUFFER,Ut);let Vt=w.textures[Tt],se=Vt.format,Se=Vt.type;w.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+Tt);let zt=Qd(Vt);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let be=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,be),A.bufferData(A.PIXEL_PACK_BUFFER,Rt.byteLength,A.STREAM_READ),A.readPixels(U,q,G,V,xt.convert(se),xt.convert(Se),0),A.bindBuffer(A.PIXEL_PACK_BUFFER,null);let Qe=ut!==null?Nt.get(ut).__webglFramebuffer:null;Q.bindFramebuffer(A.FRAMEBUFFER,Qe);let ze=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await bp(A,ze,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,be),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,Rt),A.bindBuffer(A.PIXEL_PACK_BUFFER,null),A.deleteBuffer(be),A.deleteSync(ze),Rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,U=null,q=0){let G=Math.pow(2,-q),V=Math.floor(w.image.width*G),Rt=Math.floor(w.image.height*G),kt=U!==null?U.x:0,Tt=U!==null?U.y:0;Xt.setTexture2D(w,0),A.copyTexSubImage2D(A.TEXTURE_2D,q,0,0,kt,Tt,V,Rt),Q.unbindTexture()},this.copyTextureToTexture=function(w,U,q=null,G=null,V=0,Rt=0){let kt,Tt,Ut,Vt,se,Se,zt,be,Qe,ze=w.isCompressedTexture?w.mipmaps[Rt]:w.image;if(q!==null)kt=q.max.x-q.min.x,Tt=q.max.y-q.min.y,Ut=q.isBox3?q.max.z-q.min.z:1,Vt=q.min.x,se=q.min.y,Se=q.isBox3?q.min.z:0;else{let Re=Math.pow(2,-V);kt=Math.floor(ze.width*Re),Tt=Math.floor(ze.height*Re),w.isDataArrayTexture?Ut=ze.depth:w.isData3DTexture?Ut=Math.floor(ze.depth*Re):Ut=1,Vt=0,se=0,Se=0}G!==null?(zt=G.x,be=G.y,Qe=G.z):(zt=0,be=0,Qe=0);let Fe=xt.convert(U.format),Tn=xt.convert(U.type),Ht;U.isData3DTexture?(Xt.setTexture3D(U,0),Ht=A.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Xt.setTexture2DArray(U,0),Ht=A.TEXTURE_2D_ARRAY):(Xt.setTexture2D(U,0),Ht=A.TEXTURE_2D),Q.activeTexture(A.TEXTURE0),Q.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,U.flipY),Q.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),Q.pixelStorei(A.UNPACK_ALIGNMENT,U.unpackAlignment);let Hn=Q.getParameter(A.UNPACK_ROW_LENGTH),Pe=Q.getParameter(A.UNPACK_IMAGE_HEIGHT),Bs=Q.getParameter(A.UNPACK_SKIP_PIXELS),An=Q.getParameter(A.UNPACK_SKIP_ROWS),Ko=Q.getParameter(A.UNPACK_SKIP_IMAGES);Q.pixelStorei(A.UNPACK_ROW_LENGTH,ze.width),Q.pixelStorei(A.UNPACK_IMAGE_HEIGHT,ze.height),Q.pixelStorei(A.UNPACK_SKIP_PIXELS,Vt),Q.pixelStorei(A.UNPACK_SKIP_ROWS,se),Q.pixelStorei(A.UNPACK_SKIP_IMAGES,Se);let fs=w.isDataArrayTexture||w.isData3DTexture,ks=U.isDataArrayTexture||U.isData3DTexture;if(w.isDepthTexture){let Re=Nt.get(w),vn=Nt.get(U),_i=Nt.get(Re.__renderTarget),qe=Nt.get(vn.__renderTarget);Q.bindFramebuffer(A.READ_FRAMEBUFFER,_i.__webglFramebuffer),Q.bindFramebuffer(A.DRAW_FRAMEBUFFER,qe.__webglFramebuffer);for(let fn=0;fn<Ut;fn++)fs&&(A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Nt.get(w).__webglTexture,V,Se+fn),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Nt.get(U).__webglTexture,Rt,Qe+fn)),A.blitFramebuffer(Vt,se,Vt+kt,se+Tt,zt,be,zt+kt,be+Tt,A.DEPTH_BUFFER_BIT,A.NEAREST);Q.bindFramebuffer(A.READ_FRAMEBUFFER,null),Q.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(V!==0||w.isRenderTargetTexture||Nt.has(w)){let Re=Nt.get(w),vn=Nt.get(U);Q.bindFramebuffer(A.READ_FRAMEBUFFER,I),Q.bindFramebuffer(A.DRAW_FRAMEBUFFER,O);for(let _i=0;_i<Ut;_i++)fs?A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Re.__webglTexture,V,Se+_i):A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Re.__webglTexture,V),ks?A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,vn.__webglTexture,Rt,Qe+_i):A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,vn.__webglTexture,Rt),V!==0?A.blitFramebuffer(Vt,se,Vt+kt,se+Tt,zt,be,zt+kt,be+Tt,A.COLOR_BUFFER_BIT,A.NEAREST):ks?A.copyTexSubImage3D(Ht,Rt,zt,be,Qe+_i,Vt,se,kt,Tt):A.copyTexSubImage2D(Ht,Rt,zt,be,Vt,se,kt,Tt);Q.bindFramebuffer(A.READ_FRAMEBUFFER,null),Q.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else ks?w.isDataTexture||w.isData3DTexture?A.texSubImage3D(Ht,Rt,zt,be,Qe,kt,Tt,Ut,Fe,Tn,ze.data):U.isCompressedArrayTexture?A.compressedTexSubImage3D(Ht,Rt,zt,be,Qe,kt,Tt,Ut,Fe,ze.data):A.texSubImage3D(Ht,Rt,zt,be,Qe,kt,Tt,Ut,Fe,Tn,ze):w.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,Rt,zt,be,kt,Tt,Fe,Tn,ze.data):w.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,Rt,zt,be,ze.width,ze.height,Fe,ze.data):A.texSubImage2D(A.TEXTURE_2D,Rt,zt,be,kt,Tt,Fe,Tn,ze);Q.pixelStorei(A.UNPACK_ROW_LENGTH,Hn),Q.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Pe),Q.pixelStorei(A.UNPACK_SKIP_PIXELS,Bs),Q.pixelStorei(A.UNPACK_SKIP_ROWS,An),Q.pixelStorei(A.UNPACK_SKIP_IMAGES,Ko),Rt===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&A.generateMipmap(Ht),Q.unbindTexture()},this.initRenderTarget=function(w){Nt.get(w).__webglFramebuffer===void 0&&Xt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Xt.setTextureCube(w,0):w.isData3DTexture?Xt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Xt.setTexture2DArray(w,0):Xt.setTexture2D(w,0),Q.unbindTexture()},this.resetState=function(){B=0,k=0,ut=null,Q.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ui}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ee._getUnpackColorSpace()}};var dm={type:"change"},ud={type:"start"},pm={type:"end"},ah=new ys,fm=new ei,WM=Math.cos(70*Vu.DEG2RAD),cn=new L,Jn=2*Math.PI,Ie={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},hd=1e-6,oh=class extends yo{constructor(t,e=null){super(t,e),this.state=Ie.NONE,this.target=new L,this.cursor=new L,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ts.ROTATE,MIDDLE:Ts.DOLLY,RIGHT:Ts.PAN},this.touches={ONE:As.ROTATE,TWO:As.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new L,this._lastQuaternion=new _n,this._lastTargetPosition=new L,this._quat=new _n().setFromUnitVectors(t.up,new L(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ea,this._sphericalDelta=new ea,this._scale=1,this._panOffset=new L,this._rotateStart=new rt,this._rotateEnd=new rt,this._rotateDelta=new rt,this._panStart=new rt,this._panEnd=new rt,this._panDelta=new rt,this._dollyStart=new rt,this._dollyEnd=new rt,this._dollyDelta=new rt,this._dollyDirection=new L,this._mouse=new rt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=qM.bind(this),this._onPointerDown=XM.bind(this),this._onPointerUp=YM.bind(this),this._onContextMenu=t1.bind(this),this._onMouseWheel=KM.bind(this),this._onKeyDown=$M.bind(this),this._onTouchStart=jM.bind(this),this._onTouchMove=QM.bind(this),this._onMouseDown=ZM.bind(this),this._onMouseMove=JM.bind(this),this._interceptControlDown=e1.bind(this),this._interceptControlUp=n1.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Ie.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(dm),this.update(),this.state=Ie.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;cn.copy(e).sub(this.target),cn.applyQuaternion(this._quat),this._spherical.setFromVector3(cn),this.autoRotate&&this.state===Ie.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=Jn:i>Math.PI&&(i-=Jn),s<-Math.PI?s+=Jn:s>Math.PI&&(s-=Jn),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(cn.setFromSpherical(this._spherical),cn.applyQuaternion(this._quatInverse),e.copy(this.target).add(cn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=cn.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new L(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new L(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=cn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(ah.origin.copy(this.object.position),ah.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ah.direction))<WM?this.object.lookAt(this.target):(fm.setFromNormalAndCoplanarPoint(this.object.up,this.target),ah.intersectPlane(fm,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>hd||8*(1-this._lastQuaternion.dot(this.object.quaternion))>hd||this._lastTargetPosition.distanceToSquared(this.target)>hd?(this.dispatchEvent(dm),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Jn/60*this.autoRotateSpeed*t:Jn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){cn.setFromMatrixColumn(e,0),cn.multiplyScalar(-t),this._panOffset.add(cn)}_panUp(t,e){this.screenSpacePanning===!0?cn.setFromMatrixColumn(e,1):(cn.setFromMatrixColumn(e,0),cn.crossVectors(this.object.up,cn)),cn.multiplyScalar(t),this._panOffset.add(cn)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;cn.copy(s).sub(this.target);let r=cn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,r=e-i.top,a=i.width,o=i.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Jn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Jn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Jn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Jn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Jn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Jn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Jn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Jn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new rt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function XM(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function qM(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function YM(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(pm),this.state=Ie.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function ZM(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ts.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=Ie.DOLLY;break;case Ts.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=Ie.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=Ie.ROTATE}break;case Ts.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=Ie.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=Ie.PAN}break;default:this.state=Ie.NONE}this.state!==Ie.NONE&&this.dispatchEvent(ud)}function JM(n){switch(this.state){case Ie.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case Ie.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case Ie.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function KM(n){this.enabled===!1||this.enableZoom===!1||this.state!==Ie.NONE||(n.preventDefault(),this.dispatchEvent(ud),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(pm))}function $M(n){this.enabled!==!1&&this._handleKeyDown(n)}function jM(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case As.ROTATE:if(this.enableRotate===!1){this.state=Ie.NONE;break}this._handleTouchStartRotate(n),this.state=Ie.TOUCH_ROTATE;break;case As.PAN:if(this.enablePan===!1){this.state=Ie.NONE;break}this._handleTouchStartPan(n),this.state=Ie.TOUCH_PAN;break;default:this.state=Ie.NONE}break;case 2:switch(this.touches.TWO){case As.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=Ie.TOUCH_DOLLY_PAN;break;case As.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=Ie.TOUCH_DOLLY_ROTATE;break;default:this.state=Ie.NONE}break;default:this.state=Ie.NONE}this.state!==Ie.NONE&&this.dispatchEvent(ud)}function QM(n){switch(this._trackPointer(n),this.state){case Ie.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case Ie.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case Ie.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case Ie.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=Ie.NONE}}function t1(n){this.enabled!==!1&&n.preventDefault()}function e1(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function n1(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var lh=class extends qs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new $e;t.deleteAttribute("uv");let e=new ge({side:bn}),i=new ge,s=new ws(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new ye(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new en(t,i,6),o=new Ke;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new ye(t,ha(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new ye(t,ha(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new ye(t,ha(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new ye(t,ha(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new ye(t,ha(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new ye(t,ha(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function ha(n){return new ho({color:0,emissive:16777215,emissiveIntensity:n})}var we=JSON.parse(document.getElementById("fpdata").textContent),It=n=>document.getElementById(n),sn=It("stage"),i1="https://bharataiinnovation.com",qo=/(^|\.)bharataiinnovation\.com$/.test(location.hostname),Wm=qo?"":i1,Xm=sn.dataset.price!=="0",xa=sn.dataset.assets||"",rn=matchMedia("(prefers-reduced-motion: reduce)").matches,Ah=matchMedia("(pointer: coarse)").matches,yn=Ah||Math.min(screen.width,screen.height)<700,Li="Manrope, system-ui, sans-serif",kn='"Space Grotesk", Manrope, system-ui, sans-serif',Dn=8.5,qi=1.65,lr=new URLSearchParams(location.search),qm=sn.dataset.evening==="off",Te=!qm&&(lr.has("evening")||sn.dataset.evening==="1"&&!lr.has("day")),yd=!1,Mh=yn||lr.has("lite"),ko=!1,Je=n=>String(n).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),Ym=n=>"\u20B9"+Number(n).toLocaleString("en-IN"),rr=n=>(Math.round(n*100)/100).toLocaleString("en-IN",{maximumFractionDigits:2}),Zm=(n,t)=>rr(n)+" \xD7 "+rr(t)+" m ("+Math.round(n*32.8084)/10+" \xD7 "+Math.round(t*32.8084)/10+" ft), "+rr(n*t)+" sq m ("+Math.round(n*t*10.7639).toLocaleString("en-IN")+" sq ft)",it=n=>new te(n),ch=()=>new Promise(n=>requestAnimationFrame(()=>n())),Yi=(n,t,e)=>Math.max(t,Math.min(e,n)),dd=20270728,ht=()=>(dd=dd*1664525+1013904223>>>0,dd/4294967296),ue=n=>n[Math.floor(ht()*n.length)];function ir(n,t){It("loadmsg").textContent=n,It("loadbar").style.width=t+"%"}var an=we.pk,zn=we.booths,Di={};zn.forEach((n,t)=>{n.i=t,Di[n.c]=n,n.status="available"});var dr=we.zones,Ze={};dr.forEach(n=>{Ze[n.id]=n});Te&&(Object.assign(Ze.CAFE,{n:"Cocktail evening",cap:"Bar, DJ and dance floor",d:"In the evening the caf\xE9 becomes a cocktail bar round the column, with a DJ, a lit dance floor and tall tables under string lights."}),we.banners.forEach(n=>{n[0]==="Caf\xE9"&&(n[0]="Cocktail evening")}));var Ii={N:[0,0,-1],S:[0,0,1],W:[-1,0,0],E:[1,0,0]},Pd={N:"S",S:"N",W:"E",E:"W"},oe=class{constructor(){this.p=[],this.n=[],this.c=[],this.u=[]}quad(t,e,i,s,r,a,o){let l=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],c=[i[0]-t[0],i[1]-t[1],i[2]-t[2]],h=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],u=[t,e,i,s],d=o||[[0,0],[1,0],[1,1],[0,1]];h[0]*r[0]+h[1]*r[1]+h[2]*r[2]<0&&(u=[t,s,i,e],d=[d[0],d[3],d[2],d[1]]);for(let f of[0,1,2,0,2,3])this.p.push(u[f][0],u[f][1],u[f][2]),this.n.push(r[0],r[1],r[2]),this.c.push(a.r,a.g,a.b),this.u.push(d[f][0],d[f][1])}box(t,e,i,s,r,a,o,l){t>s&&([t,s]=[s,t]),e>r&&([e,r]=[r,e]),i>a&&([i,a]=[a,i]);let c=(h,u,d,f,p)=>this.quad(h,u,d,f,p,o);c([t,r,i],[s,r,i],[s,r,a],[t,r,a],[0,1,0]),l&&c([t,e,i],[s,e,i],[s,e,a],[t,e,a],[0,-1,0]),c([t,e,a],[s,e,a],[s,r,a],[t,r,a],[0,0,1]),c([t,e,i],[s,e,i],[s,r,i],[t,r,i],[0,0,-1]),c([s,e,i],[s,e,a],[s,r,a],[s,r,i],[1,0,0]),c([t,e,i],[t,e,a],[t,r,a],[t,r,i],[-1,0,0])}face(t,e,i,s,r,a,o,l,c){let h=c||.006,u=[i[2],0,-i[0]],d=s/2,f=t+i[0]*h,p=e+i[2]*h,y=[f-u[0]*d,r,p-u[2]*d],g=[f+u[0]*d,r,p+u[2]*d],m=[g[0],a,g[2]],x=[y[0],a,y[2]],b=o?[[o[0],o[1]],[o[2],o[1]],[o[2],o[3]],[o[0],o[3]]]:null;this.quad(y,g,m,x,i,l||Gt,b)}mesh(t,e){if(!this.p.length)return null;let i=new We;i.setAttribute("position",new re(this.p,3)),i.setAttribute("normal",new re(this.n,3)),i.setAttribute("color",new re(this.c,3)),i.setAttribute("uv",new re(this.u,2)),i.computeBoundingSphere();let s=new ye(i,t);return e&&(s.castShadow=e.cast,s.receiveShadow=e.recv),s}},Gt=new te(1,1,1),Ue,Jm=4;function Xe(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,[e,e.getContext("2d")]}function un(n,t){let e=new Wr(n);return e.colorSpace=Pn,e.anisotropy=Math.min(8,Jm),t&&(e.wrapS=e.wrapT=Ws),e}function zo(n,t,e,i,s,r){n.beginPath(),n.moveTo(t+r,e),n.arcTo(t+i,e,t+i,e+s,r),n.arcTo(t+i,e+s,t,e+s,r),n.arcTo(t,e+s,t,e,r),n.arcTo(t,e,t+i,e,r),n.closePath()}function wn(n,t,e,i,s,r){n.font=`${s} ${i}px ${r}`;let a=n.measureText(t).width;return a>e&&(i=Math.max(8,i*e/a),n.font=`${s} ${i}px ${r}`),i}function fr(n,t,e,i,s,r){let a=[];for(let o=0;o<i;o++)a.push([ht()*t,ht()*e]);n.strokeStyle=s,n.lineWidth=Math.max(1,t/400);for(let o=0;o<i;o++)for(let l=o+1;l<i;l++){let c=a[o][0]-a[l][0],h=a[o][1]-a[l][1];c*c+h*h<(t*.28)**2&&(n.beginPath(),n.moveTo(a[o][0],a[o][1]),n.lineTo(a[l][0],a[l][1]),n.stroke())}n.fillStyle=r,a.forEach(o=>{n.beginPath(),n.arc(o[0],o[1],t/120+ht()*t/160,0,7),n.fill()})}var li=null,ma=null,ph={"A4-06":["Aegis School of Data Science and AI","house-a4-06.webp"],"A4-10":["Assessfy","house-a4-10.webp"],"A4-11":["Aegis Super Intelligence Lab","house-a4-11.webp"]};function Km(){Object.keys(ph).forEach(n=>{let t=Di[n];t&&(t.status="confirmed",t.company=ph[n][0],t.logo=xa+ph[n][1],t.house=!0)})}async function s1(){let n=zn.filter(t=>t.status==="confirmed"&&t.logo);await Promise.race([Promise.all(n.map(t=>new Promise(e=>{let i=new Image;i.onload=()=>{i.width>4&&i.height>4&&(t.logoImg=i),e()},i.onerror=()=>e(),i.src=t.logo}))),new Promise(t=>setTimeout(t,3e3))])}function Id(n,t,e,i,s,r,a){let o=n.status==="confirmed"&&n.logoImg;if(!o)return a1(t,e,i,s,r,a);let l=Math.round((a||40)*1.8),c=Math.max(16,Math.min(2e3,Math.round(e/i*l)));return $m(c,l,h=>{h.fillStyle=s,h.fillRect(0,0,c,l);let u=Math.min(Math.min(c*.42,l*2.6)/o.width,l*.74/o.height),d=o.width*u,f=o.height*u,p=l*.2+d+l*.22,y=c-p-l*.2;if(y<l*1.4){h.drawImage(o,(c-d)/2,(l-f)/2,d,f);return}h.drawImage(o,l*.2,(l-f)/2,d,f),h.fillStyle=r,wn(h,t,y,l*.46,800,Li),h.textAlign="center",h.textBaseline="middle",h.fillText(t,p+y/2,l/2+1)})}function pr(n,t,e,i,s){if(s&&ma){let a=i*ma.width/ma.height;n.drawImage(ma,t-a/2,e-i/2,a,i);return}if(!li){n.fillStyle="#fff",wn(n,"Bharat AI Innovation",i*5,i*.42,800,kn),n.textAlign="center",n.textBaseline="middle",n.fillText("Bharat AI Innovation",t,e);return}let r=i*li.width/li.height;n.drawImage(li,t-r/2,e-i/2,r,i)}var Ne={W:2048,H:2048,x:0,y:0,row:0};function r1(){[Ne.c,Ne.g]=Xe(Ne.W,Ne.H)}function $m(n,t,e){if(Ne.x+n>Ne.W&&(Ne.x=0,Ne.y+=Ne.row+4,Ne.row=0),Ne.y+t>Ne.H)return[0,0,.001,.001];let i=Ne.x,s=Ne.y;return Ne.g.save(),Ne.g.translate(i,s),e(Ne.g,n,t),Ne.g.restore(),Ne.x+=n+4,Ne.row=Math.max(Ne.row,t),[(i+.5)/Ne.W,1-(s+t-.5)/Ne.H,(i+n-.5)/Ne.W,1-(s+.5)/Ne.H]}function a1(n,t,e,i,s,r){let a=r||40,o=Math.max(16,Math.min(2e3,Math.round(t/e*a)));return $m(o,a,l=>{l.fillStyle=i,l.fillRect(0,0,o,a),l.fillStyle=s,wn(l,n,o-a*.3,a*.62,800,Li),l.textAlign="center",l.textBaseline="middle",l.fillText(n,o/2,a/2+1)})}var Ce={},mm=[["#1A237E","#C84F00"],["#0d1b4c","#2e7cf6"],["#3a1a78","#c2185b"],["#004d40","#1aa69a"],["#1a1a2e","#7c4dff"],["#6d1b00","#f5a623"]];function gm(n,t,e){let i=n.createLinearGradient(0,0,512,512);i.addColorStop(0,t[0]),i.addColorStop(1,t[1]),n.fillStyle=i,n.fillRect(0,0,512,512),fr(n,512,512,16,"rgba(255,255,255,.2)","rgba(255,255,255,.5)"),n.strokeStyle="rgba(255,255,255,.85)",n.lineWidth=12,n.beginPath(),n.moveTo(360,70),n.lineTo(470,256),n.lineTo(360,442),n.stroke(),e&&(n.fillStyle="rgba(255,255,255,.95)",n.textAlign="center",n.textBaseline="middle",wn(n,"Your brand here",400,62,800,kn),n.fillText("Your brand here",236,226),n.fillRect(96,272,280,5),n.fillStyle="rgba(255,255,255,.8)",wn(n,"Delhi 2027",300,34,700,Li),n.fillText("Delhi 2027",236,316))}function _m(n,t,e){let i=Math.round(512*t),s=512,[r,a]=Xe(i,s),o=a.createLinearGradient(0,0,i,s);o.addColorStop(0,"#0b1b3f"),o.addColorStop(.55,"#12306e"),o.addColorStop(1,"#1a4fa0"),a.fillStyle=o,a.fillRect(0,0,i,s),fr(a,i,s,Math.round(14*t),"rgba(120,170,255,.18)","rgba(170,210,255,.55)");let l=s*.045;[["#FF9933",0],["#FFFFFF",1],["#138808",2]].forEach(([h,u])=>{a.fillStyle=h,a.fillRect(0,s-l*(3-u),i,l)});let c=(h,u,d)=>{if(li){let f=d*li.width/li.height;a.drawImage(li,h-f/2,u-d/2,f,d)}else a.fillStyle="#fff",wn(a,"Bharat AI Innovation",i*.8,d*.5,800,kn),a.textAlign="center",a.textBaseline="middle",a.fillText("Bharat AI Innovation",h,u)};if(!e)c(i/2,s*.38,Math.min(s*.2,i*.3)),a.fillStyle="rgba(255,255,255,.9)",a.textAlign="center",a.textBaseline="middle",wn(a,"Delhi 2027",i*.7,s*.08,700,Li),a.fillText("Delhi 2027",i/2,s*.6);else{c(i/2,s*.15,s*.13);let h=Math.min(i*.62,s*1.5),u=s*.5,d=(i-h)/2,f=s*.28;a.fillStyle="#ffffff",zo(a,d,f,h,u,s*.03),a.fill();let p=e.logoImg;if(p){let y=Math.min(h*.8/p.width,u*.52/p.height);a.drawImage(p,i/2-p.width*y/2,f+u*.1,p.width*y,p.height*y)}a.fillStyle="#1A237E",a.textAlign="center",a.textBaseline="middle",wn(a,e.company,h*.9,u*.13,800,kn),a.fillText(e.company,i/2,f+u*(p?.8:.5))}n.drawImage(r,0,0,i,s,0,0,512,512)}function o1(){let[n,t]=Xe(2048,2048),e=(r,a)=>{t.save(),t.translate(r%4*512,Math.floor(r/4)*512),a(),t.restore()};mm.forEach((r,a)=>e(a,()=>gm(t,r,!1))),e(6,()=>{t.fillStyle="#0a1530",t.fillRect(0,0,512,512),t.fillStyle="rgba(90,180,255,.35)",zo(t,30,40,200,120,14),t.fill(),t.fillStyle="rgba(255,255,255,.18)",zo(t,260,40,220,120,14),t.fill(),t.strokeStyle="#3ee7f0",t.lineWidth=8,t.beginPath(),t.moveTo(40,420);for(let r=1;r<=9;r++)t.lineTo(40+r*48,420-(Math.sin(r*1.3)*.5+.5)*180-r*12);t.stroke()}),e(7,()=>{let r=t.createRadialGradient(256,256,40,256,256,360);r.addColorStop(0,"#1e4fd6"),r.addColorStop(1,"#04102e"),t.fillStyle=r,t.fillRect(0,0,512,512),t.strokeStyle="#43d9ff",t.lineWidth=12;for(let a=0;a<10;a++){let o=a*.63;t.beginPath(),t.arc(256,256,150,o,o+.38),t.stroke()}t.lineWidth=4,t.strokeStyle="rgba(67,217,255,.5)",t.beginPath(),t.arc(256,256,190,0,7),t.stroke(),fr(t,512,512,12,"rgba(120,200,255,.25)","rgba(160,230,255,.8)")}),[0,1,2,4].forEach((r,a)=>e(8+a,()=>gm(t,mm[r],!0)));let i=Object.keys(ph).map(r=>Di[r]).filter(r=>r&&r.house).slice(0,3);e(12,()=>_m(t,.86,null)),i.forEach((r,a)=>e(13+a,()=>{let o=Pd[r.fr],l=o==="N"||o==="S"?r.w:r.h;_m(t,Math.max(.8,(l-.1)/2.37),r)}));let s=r=>{let a=r%4*512,o=Math.floor(r/4)*512;return[(a+2)/2048,1-(o+510)/2048,(a+510)/2048,1-(o+2)/2048]};Ce.cells=[0,1,2,3,4,5].map(s),Ce.brand=[8,9,10,11].map(s),Ce.screen=s(6),Ce.led=s(7),Ce.house=s(12),Ce.houseFor={},i.forEach((r,a)=>{Ce.houseFor[r.c]=s(13+a)}),Ce.tex=un(n)}function l1(){let[n,t]=Xe(320,640),e=320,i=640,s=o=>{t.beginPath(),t.moveTo(o,20+o*.4),t.lineTo(e*.7-o*.3,o),t.lineTo(e-o,i*.55),t.lineTo(e*.7-o*.3,i-o),t.lineTo(o,i-o),t.closePath()};t.fillStyle="#ffffff",s(0),t.fill(),t.save(),s(16),t.clip();let r=t.createLinearGradient(0,0,e*.4,i);return r.addColorStop(0,"#1A237E"),r.addColorStop(.55,"#5b2a9c"),r.addColorStop(1,"#C84F00"),t.fillStyle=r,t.fillRect(0,0,e,i),fr(t,e,i,14,"rgba(255,255,255,.18)","rgba(255,255,255,.5)"),t.restore(),un(n)}var Ct,me,Fn,ke=new L(44,0,40),Ld=[],Dd=[],Nd=[],Ud=[],Ds,vd=null;function Md(n){let t=new Ys;return we.outline.forEach((e,i)=>{let s=n?-e[1]:e[1];i?t.lineTo(e[0],s):t.moveTo(e[0],s)}),t}function Ci(n,t){let e=we.outline,i=!1;for(let s=0,r=e.length-1;s<e.length;r=s++){let a=e[s][0],o=e[s][1],l=e[r][0],c=e[r][1];o>t!=c>t&&n<(l-a)*(t-o)/(c-o)+a&&(i=!i)}return i}function jm(n,t,e){let[i,s]=Xe(256,256);s.fillStyle=n,s.fillRect(0,0,256,256);for(let a=0;a<2600;a++)s.fillStyle=ue(t),s.fillRect(ht()*256,ht()*256,1+ht()*2,1+ht()*2);let r=un(i,!0);return r.repeat.set(1/e,1/e),r}function xm(){let[n,t]=Xe(256,1024);t.fillStyle="#5f6267",t.fillRect(0,0,256,1024),t.fillStyle="rgba(0,0,0,.08)",t.fillRect(0,0,3,1024);let e=Math.round(1024*2.1/Dn);return t.fillStyle="#e6dfcf",t.fillRect(0,1024-e,128,e),t.fillStyle="#5b4636",t.fillRect(128,1024-e,128,e),t.fillStyle="rgba(0,0,0,.25)",t.fillRect(0,1024-e-6,256,6),un(n,!0)}function c1(){let[n,t]=Xe(512,512);t.fillStyle="#cbbda5",t.fillRect(0,0,512,512);for(let e=0;e<4;e++)for(let i=0;i<2;i++)t.fillStyle=`rgba(${120+ht()*40},${100+ht()*30},${70+ht()*30},${.08+ht()*.08})`,t.fillRect(i*256+e%2*128,e*128,256,128);t.strokeStyle="rgba(80,66,48,.35)",t.lineWidth=3;for(let e=0;e<=4;e++)t.beginPath(),t.moveTo(0,e*128),t.lineTo(512,e*128),t.stroke();for(let e=0;e<4;e++)for(let i=0;i<=2;i++){let s=i*256+e%2*128;t.beginPath(),t.moveTo(s,e*128),t.lineTo(s,e*128+128),t.stroke()}return un(n,!0)}function h1(){let n=new ye(new lo(Md(!0),{depth:1.2,bevelEnabled:!1}),new ge({color:"#a65a40",roughness:.9}));n.geometry.rotateX(-Math.PI/2),n.geometry.translate(0,-1.21,0),Ct.add(n);let t=new ye(new $e(16.7,1.2,66),n.material);t.position.set(-8.35-.02,-.61,41),Ct.add(t);let e=new jr(Md(!0));e.rotateX(-Math.PI/2);let i=new ye(e,new ge({map:jm("#24428f",["#2f53ad","#1b3576","#3a61c0","#152c63"],2),roughness:.95}));i.receiveShadow=!0,Ct.add(i),Nd.push(i);let s=new oe,r=it("#de5a24"),a=it("#3a3f4b");s.box(.05,0,33.25,89.4,.014,35.75,r),s.box(.05,0,47.25,88.5,.014,49.75,r),[[21.3,23.7],[45.4,48.6],[59.3,61.7],[71.3,73.7]].forEach(E=>{s.box(E[0],0,12.3,E[1],.01,33.25,a),s.box(E[0],0,35.75,E[1],.01,47.25,a),s.box(E[0],0,49.75,E[1],.01,70.7,a)});let o=s.mesh(new ge({vertexColors:!0,roughness:.95}),{recv:!0});Ct.add(o);let l=new oe,c=we.outline;for(let E=0;E<c.length;E++){let _=c[E],v=c[(E+1)%c.length];if(_[0]===0&&v[0]===0)continue;let P=v[0]-_[0],C=v[1]-_[1],D=Math.hypot(P,C),F=[C/D,0,-P/D],H=(_[0]+v[0])/2,I=(_[1]+v[1])/2;Ci(H+F[0]*.4,I+F[2]*.4)||(F=[-F[0],0,-F[2]]);let O=(_[0]+_[1])/1.6,B=O+D/1.6;l.quad([_[0],0,_[1]],[v[0],0,v[1]],[v[0],Dn,v[1]],[_[0],Dn,_[1]],F,Gt,[[O,0],[B,0],[B,1],[O,1]])}Ct.add(l.mesh(new ge({map:xm(),roughness:.9})));let h=we.foyerDoors,u=[],d=4;h.forEach(E=>{u.push([d,E[0]]),d=E[1]}),u.push([d,76]);let f=new oe,p=new oe,y=new oe;u.forEach(E=>{let _=E[0]/1.6,v=E[1]/1.6;f.quad([0,0,E[0]],[0,0,E[1]],[0,Dn,E[1]],[0,Dn,E[0]],[1,0,0],Gt,[[_,0],[v,0],[v,1],[_,1]]),p.quad([-3,0,E[1]],[-3,0,E[0]],[-3,6,E[0]],[-3,6,E[1]],[-1,0,0],Gt,[[E[1]/2.4,0],[E[0]/2.4,0],[E[0]/2.4,6/2.4],[E[1]/2.4,6/2.4]]),y.box(-3,6,E[0],0,Dn,E[1],it("#4a4c50"))}),h.forEach(E=>{let _=E[0]/1.6,v=E[1]/1.6,P=3/Dn;f.quad([0,3,E[0]],[0,3,E[1]],[0,Dn,E[1]],[0,Dn,E[0]],[1,0,0],Gt,[[_,P],[v,P],[v,1],[_,1]]),p.quad([-3,3,E[1]],[-3,3,E[0]],[-3,6,E[0]],[-3,6,E[1]],[-1,0,0],Gt,[[E[1]/2.4,1.25],[E[0]/2.4,1.25],[E[0]/2.4,2.5],[E[1]/2.4,2.5]]),y.box(-3,2.95,E[0],0,3.05,E[1],it("#3a3c40"),!0),y.box(-3,0,E[0]-.02,0,3,E[0],it("#8d7354")),y.box(-3,0,E[1],0,3,E[1]+.02,it("#8d7354"))});let g=new ge({map:xm(),roughness:.9});Ct.add(f.mesh(g)),Ds=new Oi,Ds.add(p.mesh(new ge({map:c1(),roughness:.8})));let m=new oe;h.forEach(E=>{let _=it("#a7825a");m.box(-3.12,0,E[0]-.14,-2.98,3.12,E[0],_),m.box(-3.12,0,E[1],-2.98,3.12,E[1]+.14,_),m.box(-3.12,3,E[0]-.14,-2.98,3.14,E[1]+.14,_)}),Ds.add(m.mesh(new ge({vertexColors:!0,roughness:.6}))),Ct.add(y.mesh(new ge({vertexColors:!0,roughness:.9})));let x=new oe,b=new oe,M=Qm();we.columns.forEach(E=>{let[_,v,P,C]=E;x.box(_,0,v,P,Dn,C,it("#6f7378")),x.box(_-.03,0,v-.03,P+.03,2.2,C+.03,it("#e6dfcf")),x.box(_-.035,0,(v+C)/2-.2,P+.035,2.2,(v+C)/2+.2,it("#5b4636")),x.box((_+P)/2-.2,0,v-.035,(_+P)/2+.2,2.2,C+.035,it("#5b4636"));let D=(_+P)/2,F=(v+C)/2,H=(P-_)/2;[["N",D,v,P-_],["S",D,C,P-_],["W",_,F,C-v],["E",P,F,C-v]].forEach(I=>b.face(I[1],I[2],Ii[I[0]],I[3]+.02,3.4,6.4,null,Gt,.012+H*0))});let T=x.mesh(new ge({vertexColors:!0,roughness:.8}),{cast:!0,recv:!0});Ct.add(T),Ct.add(b.mesh(new ge({map:M,roughness:.6}))),u1(),m1()}function Qm(){let[n,t]=Xe(256,640),e=t.createLinearGradient(0,0,0,640);return e.addColorStop(0,"#10165a"),e.addColorStop(1,"#1A237E"),t.fillStyle=e,t.fillRect(0,0,256,640),t.fillStyle="#C84F00",t.fillRect(0,0,256,18),t.fillRect(0,622,256,18),pr(t,128,150,96),t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",wn(t,"Delhi 2027",220,54,700,kn),t.fillText("Delhi 2027",128,330),t.fillStyle="#cfd5ff",wn(t,"28\u201329 July",220,34,700,Li),t.fillText("28\u201329 July",128,400),wn(t,"Bharat Mandapam",220,28,600,Li),t.fillText("Bharat Mandapam",128,450),un(n)}function u1(){let n=new jr(Md(!1));n.rotateX(Math.PI/2),n.translate(0,Dn,0),Ct.add(new ye(n,new xe({color:"#2a2c30"})));let t=new bi(1,1);t.rotateX(Math.PI/2);let e=[];for(let x=8;x<92;x+=12)e.push([x,40,.5,80]);for(let x=8;x<80;x+=12)e.push([46,x,92,.5]);let i=new en(t,new xe({color:"#17181b"}),e.length),s=new ne;e.forEach((x,b)=>{s.makeScale(x[2],1,x[3]),s.setPosition(x[0],Dn-.35,x[1]),i.setMatrixAt(b,s)}),Ct.add(i);let r=[],a=[],o=[];for(let x=6;x<92;x+=9)for(let b=7;b<80;b+=9){if(!Ci(x,b)||!Ci(x+3,b+3))continue;let M=5+Math.floor(ht()*6);for(let T=0;T<M;T++)r.push([x+ht()*4-2,Dn-.55-ht()*.3,b+ht()*4-2,.6+ht()*.7,ht()*.3]);ht()<.7&&a.push([x+ht()*3-1.5,Dn-.5,b+ht()*3-1.5,.5+ht()*.3]),o.push([x+4.5,b+4.5])}let l=new xe({color:"#e9e6df"}),c=new en(t,l,r.length),h=new _n,u=new Wn,d=new L,f=new L;r.forEach((x,b)=>{u.set(0,x[4],0),h.setFromEuler(u),s.compose(f.set(x[0],x[1],x[2]),h,d.set(x[3],1,x[3])),c.setMatrixAt(b,s)}),Ct.add(c);let p=new Xr(1,20);p.rotateX(Math.PI/2);let y=new en(p,l,a.length);a.forEach((x,b)=>{s.makeScale(x[3],1,x[3]),s.setPosition(x[0],x[1],x[2]),y.setMatrixAt(b,s)}),Ct.add(y);let g=new Xr(.16,10);g.rotateX(Math.PI/2);let m=new en(g,new xe({color:"#fff4d8"}),o.length);o.forEach((x,b)=>{s.makeTranslation(x[0],Dn-.04,x[1]),m.setMatrixAt(b,s)}),Ct.add(m)}function t0(n,t,e){let[i,s]=Xe(n,t),r=s.createLinearGradient(0,0,n,0);r.addColorStop(0,"#0b1440"),r.addColorStop(.5,"#1A237E"),r.addColorStop(1,"#0b1440"),s.fillStyle=r,s.fillRect(0,0,n,t),fr(s,n,t,Math.round(n/60),"rgba(120,170,255,.22)","rgba(170,210,255,.6)");let a=n/e.length;return e.forEach((o,l)=>{let c=a*(l+.5);o==="#logo"?pr(s,c,t/2,t*.78):(s.fillStyle="#fff",wn(s,o,a*.9,t*.38,700,kn),s.textAlign="center",s.textBaseline="middle",s.fillText(o,c,t/2+2))}),un(i)}var On={band:null,pil:null,c:null,g:null,bg:null,last:0};function d1(n,t,e){let[i,s]=Xe(n,t),r=s.createLinearGradient(0,0,n,0);[[0,"#1c2fe0"],[.25,"#5b2ee6"],[.5,"#a12bd8"],[.75,"#5b2ee6"],[1,"#1c2fe0"]].forEach(c=>r.addColorStop(c[0],c[1])),s.fillStyle=r,s.fillRect(0,0,n,t);let a=s.createLinearGradient(0,0,0,t);a.addColorStop(0,"rgba(8,10,60,.55)"),a.addColorStop(.5,"rgba(8,10,60,0)"),a.addColorStop(1,"rgba(8,10,60,.45)"),s.fillStyle=a,s.fillRect(0,0,n,t);let o=[];for(let c=0;c<n/34;c++)o.push([ht()*n,ht()*t,1.5+ht()*4]);s.strokeStyle="rgba(200,215,255,.22)",s.lineWidth=1.5,o.forEach((c,h)=>o.forEach((u,d)=>{d>h&&(c[0]-u[0])**2+(c[1]-u[1])**2<36100&&(s.beginPath(),s.moveTo(c[0],c[1]),s.lineTo(u[0],u[1]),s.stroke())})),s.fillStyle="rgba(235,240,255,.75)",o.forEach(c=>{s.beginPath(),s.arc(c[0],c[1],c[2],0,7),s.fill()});let l=n/e.length;return e.forEach((c,h)=>{let u=l*(h+.5);c==="#logo"?pr(s,u,t/2,t*.8):(s.fillStyle="#fff",wn(s,c,l*.88,t*.36,700,kn),s.textAlign="center",s.textBaseline="middle",s.fillText(c,u,t/2+2))}),un(i)}function f1(){[On.c,On.g]=Xe(320,560);let[e,i]=Xe(320,560),s=i.createLinearGradient(0,0,0,560);s.addColorStop(0,"#1428c8"),s.addColorStop(.55,"#4a2be0"),s.addColorStop(1,"#c02bd0"),i.fillStyle=s,i.fillRect(0,0,320,560),fr(i,320,560,26,"rgba(190,210,255,.22)","rgba(235,240,255,.7)"),On.bg=e,On.pil=un(On.c),e0(0)}function e0(n){let t=On.g,e=320,i=560;t.globalAlpha=1,t.drawImage(On.bg,0,0),t.save(),t.translate(e/2,i+30);for(let u=0;u<12;u++){let d=-Math.PI/2+(u-5.5)*.2+Math.sin(n*.6+u)*.06;t.fillStyle=u%2?"rgba(255,255,255,.07)":"rgba(160,200,255,.09)",t.beginPath(),t.moveTo(0,0),t.lineTo(Math.cos(d-.045)*700,Math.sin(d-.045)*700),t.lineTo(Math.cos(d+.045)*700,Math.sin(d+.045)*700),t.fill()}t.restore();let s=rn?.3:Math.sin(n*.9)*1.05,r=Math.cos(s),a=Math.sin(s),o=236+(rn?0:Math.sin(n*1.3)*8),l=118,c=li?l*li.width/li.height:280,h=Math.min(1,296/c);t.save(),t.translate(e/2,o);for(let u=9;u>=0;u--)t.save(),t.translate(-a*u*2.2,u*.6),t.scale(r*h,h),t.globalAlpha=u?.16:1,u||(t.shadowColor="rgba(150,190,255,.9)",t.shadowBlur=26),pr(t,0,0,l),t.restore();t.restore(),t.globalAlpha=1,t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",t.font=`700 40px ${kn}`,t.fillText("Delhi 2027",e/2,392),t.font=`600 22px ${Li}`,t.fillStyle="rgba(255,255,255,.9)",t.fillText("28\u201329 July 2027",e/2,432),On.pil.needsUpdate=!0}function p1(n){rn||!On.pil||!Ds.visible||me.position.x>40||(On.band.offset.x=n*11e-6%1,n-On.last>66&&(On.last=n,e0(n/1e3)))}function m1(){let n=new oe;n.box(-16.6,0,8,-3,.01,72,Gt);let t=n.mesh(new ge({map:jm("#24428f",["#2f53ad","#1b3576","#3a61c0"],2),roughness:.95}),{recv:!0}),e=t.geometry.attributes.position,i=t.geometry.attributes.uv;for(let v=0;v<e.count;v++)i.setXY(v,e.getX(v),e.getZ(v));Ct.add(t),Nd.push(t);let s=new oe,r=it("#de5a24");s.box(-9.4,0,22.4,-3,.016,25.6,r),s.box(-9.4,0,54.4,-3,.016,57.6,r),s.box(-5.8,0,17.2,-3,.016,30.8,r),s.box(-5.8,0,49.2,-3,.016,62.8,r),Ct.add(s.mesh(new ge({vertexColors:!0,roughness:.95}),{recv:!0})),On.band=d1(4096,322,["#logo","Bharat AI Innovation","Delhi 2027","28\u201329 July 2027","#logo","Bharat Mandapam, New Delhi","Exhibition and conference"]),On.band.wrapS=Ws;let a=new oe;[[12,40],[40,68]].forEach(v=>a.face(-3,(v[0]+v[1])/2,[-1,0,0],v[1]-v[0],3.45,5.65,[0,0,1,1],Gt,.03)),Ds.add(a.mesh(new xe({map:On.band,toneMapped:!1}))),f1();let o=new oe;[16.4,21.5,26.5,31.6,48.4,53.5,58.5,63.6].forEach(v=>o.face(-3,v,[-1,0,0],1.9,.05,3.38,[0,0,1,1],Gt,.03)),Ds.add(o.mesh(new xe({map:On.pil,toneMapped:!1}))),Ct.add(Ds);let[l,c]=Xe(512,512);c.fillStyle="#f1eee8",c.fillRect(0,0,512,512),c.strokeStyle="#d3cdc2",c.lineWidth=18,c.strokeRect(0,0,512,512);let h=un(l,!0);h.repeat.set(16.6/2.4,64/2.4);let u=new ye(new bi(16.6,64),new xe({map:h}));u.rotation.x=Math.PI/2,u.position.set(-11.3,6,40),Ct.add(u);let d=new Oe(.06,.06,2.8,8);d.rotateZ(Math.PI/2);let f=[];[[-8,14],[-8,40],[-8,66],[-13,27],[-13,53]].forEach(v=>{for(let P=0;P<4;P++)f.push([v[0]+ht()*.6,4.9+P*.12,v[1]+ht()*.6,P*.8+ht()*.3])});let p=new en(d,new xe({color:"#fffdf4"}),f.length),y=new ne,g=new _n,m=new Wn,x=new L(1,1,1),b=new L;f.forEach((v,P)=>{m.set(0,v[3],.08),g.setFromEuler(m),y.compose(b.set(v[0],v[1],v[2]),g,x),p.setMatrixAt(P,y)}),Ct.add(p);let M=new ye(new co(.75,.035,8,40),p.material);[[-11,33],[-11,47]].forEach(v=>{let P=M.clone();P.rotation.x=Math.PI/2,P.position.set(v[0],5,v[1]),Ct.add(P)});let T=new ye(new bi(64,6),new ge({color:"#bcd3e6",transparent:!0,opacity:.16,roughness:.05,metalness:.1,side:In,depthWrite:!1}));T.rotation.y=Math.PI/2,T.position.set(-16.7,3,40),Ct.add(T);let E=new oe;for(let v=8;v<=72;v+=3)E.box(-16.78,0,v-.05,-16.62,6,v+.05,it("#42586a"));for(let v=14;v<=66;v+=13)E.box(-16.5,0,v-.45,-15.6,6,v+.45,it("#3f5a6e"));Ct.add(E.mesh(new ge({vertexColors:!0,roughness:.5,metalness:.2}),{cast:!0}));let _=new oe;["F1","F2","F3","F4"].forEach(v=>{let P=Ze[v];_.box(P.x,0,P.y,P.x+P.w,3,P.y+P.h,it("#cbbda5"))}),Ct.add(_.mesh(new ge({vertexColors:!0,roughness:.85}),{cast:!0,recv:!0}))}async function g1(){try{let n=new Image;n.src=xa+"venue-outside.webp",await n.decode();let t=new Sn(n);t.colorSpace=Pn,t.needsUpdate=!0,t.repeat.set(1,.5),t.offset.set(0,.25);let e=new ye(new bi(150,56),new xe({map:t,fog:!1}));e.rotation.y=Math.PI/2,e.position.set(-62,-.5,40),e.visible=!1,Ct.add(e),vd=e}catch{}}var ri=new oe,Ho=new oe,Us=new oe,Qt=new oe,mi=new oe,Sd=[],cr=[],Fd=["#8d5524","#c68642","#a0663d","#e0ac69","#7a4a2a","#b07a4f","#9c6b43"],Od=["#141110","#1d1612","#2a1d15","#141110","#33241a"],Bd={southAsian:[.45,Fd,Od],white:[.2,["#f3d5c0","#eec1a2","#f6dccb","#e9b996","#f1cbb0","#e4b08d"],["#d9b46f","#c79a5a","#8a5a33","#5e3b22","#3b2618","#a14a24","#e2c48a"]],eastAsian:[.11,["#f3d3b0","#eec59f","#e8bc92","#f0caa2"],["#141110","#1d1612","#2a1d15"]],southeastAsian:[.07,["#d9a36b","#cf9762","#e0ae7a","#c68a58"],["#141110","#1d1612"]],arab:[.09,["#dcae80","#cf9f73","#e3b98f","#c99468"],["#141110","#1d1612","#2a1d15"]],black:[.08,["#5c3a26","#4a2d1d","#6e4630","#3e271a","#7a5038"],["#141110","#1d1612"]]},_1=Object.keys(Bd);function x1(){let n=ht();for(let t of _1)if(n-=Bd[t][0],n<0)return t;return"southAsian"}var y1=["#1f2a44","#2b2e35","#16181d","#3c4a63","#5a5f6b","#c2b59b","#1f2a44"],v1=["#ffffff","#f4f6f8","#cfe0f5","#b9d3ee","#f2d7da"],M1=["#ffffff","#cfe0f5","#8fb3d9","#3b5b8c","#6b7a5a","#2b2e35","#7a1f2b","#d8d2c4","#5e6f80","#f4f6f8"],fd=["#1f2a44","#16181d","#2b2e35","#4a5160","#b5a183","#3d5a80"],ym=["#ffffff","#f3ead7","#f2b705","#e07a1f","#7a1f2b","#8fb3d9","#2e7d6b"],vm=["#b0175d","#0f6f8a","#e07a1f","#1f7a4d","#7b2d8b","#c2185b","#d4a017","#283593"],S1=["#ffffff","#e8746a","#1aa69a","#d4a017","#b39ddb","#16181d","#f4f6f8","#4a6fa5"],Mm=["#16181d","#1f2a44","#2b2e35","#5a5f6b","#7a1f2b","#c2b59b","#f4f6f8","#3c4a63","#8b5e83","#b08968"],pd=["#ffffff","#f4f6f8","#f2d7da","#e8d9c4","#cfe0f5","#16181d"],b1=["#16181d","#1f2a44","#7a1f2b","#2e7d6b","#4a6fa5","#b0175d","#5a5f6b","#c2185b"],E1=["#C84F00","#C84F00","#1A237E","#b8902f"],ua="#f4f6f8";function Sh(){let n=x1(),t=Bd[n],e=ue(t[1]),i=ht()<.52,s={skin:e,shoe:"#151515",lan:ue(E1),hair:ht()<.1?ue(["#8a8a8a","#5f5f5f","#b9b9b9"]):ue(t[2]),long:!1,tie:null,front:null,skirt:null,kurta:null,drape:null,s:.97+ht()*.08},r=()=>{let h=ue(y1);Object.assign(s,{top:h,arm:h,fore:h,legs:ht()<.75?h:ue(fd),front:ue(v1),tie:ht()<.5?ue(["#7a1f2b","#1A237E","#C84F00","#1f4d3a","#3a3c40"]):null,shoe:ht()<.7?"#151515":"#3b2414"})},a=()=>{let h=ue(M1);Object.assign(s,{top:h,arm:h,fore:ht()<.4?e:h,legs:ue(fd),shoe:ue(["#151515","#3b2414","#e9e9e9","#151515"])})};if(!i){let h=ht();if(n==="arab"&&h<.5)Object.assign(s,{top:ua,arm:ua,fore:ua,skirt:ua,legs:ua,hair:ua,long:!0,shoe:"#8a5a2b"});else if(n==="southAsian"&&h>.82){let u=ue(ym);Object.assign(s,{top:u,arm:u,fore:u,kurta:u,legs:ue(["#ffffff","#f3ead7"]),shoe:ue(["#3b2414","#8a5a2b"])})}else h<(n==="southAsian"?Te?.74:.52:Te?.86:.68)?r():a();return s}s.long=!0,s.s=.91+ht()*.06,s.shoe=ue(["#151515","#151515","#7a1f2b","#d9c2a5","#3b2414"]);let o=ht();if(n==="arab"&&o<.45)return Object.assign(s,{top:"#16181d",arm:"#16181d",fore:"#16181d",skirt:"#16181d",legs:"#16181d",hair:"#16181d",shoe:"#151515"}),s;if(n==="southAsian"&&o>.55){if(o<.83){let h=ue(vm),u=ht()<.5?h:ue(["#d4a017","#16181d","#f4f6f8"]);Object.assign(s,{top:u,arm:u,fore:e,skirt:h,drape:h,legs:h})}else{let h=ue(vm.concat(ym));Object.assign(s,{top:h,arm:h,fore:ht()<.5?h:e,kurta:h,legs:ue(["#ffffff","#16181d","#f3ead7"]),drape:ht()<.5?ue(["#ffffff","#d4a017","#f2d7da"]):null})}return s}let l=ht(),c=ht()<.5?e:"#2b2427";if(l<(Te?.26:.38)){let h=ue(Mm);Object.assign(s,{top:h,arm:h,fore:h,front:ue(pd),legs:ht()<.7?h:ue(fd)})}else if(l<(Te?.84:.7)){let h=ht()<(Te?.75:.5),u=ue(h?b1:Mm),d=h||ht()<.7?u:ue(["#16181d","#1f2a44","#5a5f6b"]);Object.assign(s,{top:u,arm:u,fore:h&&ht()<.5?e:u,front:h?null:ue(pd),kurta:d,legs:c})}else{let h=ue(S1.concat(pd));Object.assign(s,{top:h,arm:h,fore:ht()<.5?e:h,legs:ue(["#16181d","#1f2a44","#c8b79a","#f4f6f8","#5a5f6b"])})}return s}function Is(n){return{skin:ue(Fd),hair:ue(Od),long:!!n,top:"#16181d",arm:"#f4f6f8",fore:"#f4f6f8",legs:"#16181d",front:"#f4f6f8",tie:"#7a1f2b",shoe:"#151515",skirt:null,kurta:null,drape:null,lan:null,staff:!0,s:n?.94:1}}function w1(n){let t=ue(Fd);return{skin:t,hair:ue(Od),long:!!n,top:"#C84F00",arm:"#C84F00",fore:t,legs:"#16181d",front:null,tie:null,shoe:"#151515",skirt:null,kurta:null,drape:null,lan:"#16181d",s:n?.94:1}}var ve=(n,t)=>Math.atan2(-n,-t),ar=[[.06,.18,.06,.18],[.06,.18,.06,.18],[.28,1.15,.28,1.15],[.06,.2,.32,1.45],[.3,1.3,.06,.2],[.1,.5,.1,.5]];function de(n,t,e,i,s){let r=Object.assign({x:n,z:t,rot:e||0,seat:!!i,y0:0,o:null,arms:i?[.42,.95,.42,.95]:ue(ar),yaw:i?(ht()-.5)*.3:(ht()-.5)*.6},s||{});return yd&&!r.eve&&(i||ht()>.2)||Mh&&!Te&&!s&&ht()<(i?.45:.2)||(r.o||(r.o=Sh()),Sd.push(r)),r}function T1(){let n=bh.reduce((e,i)=>e+i.attributes.position.count,0),t=new We;return["position","normal","color"].forEach(e=>{let i=new Float32Array(n*3),s=0;bh.forEach(r=>{i.set(r.attributes[e].array,s),s+=r.attributes[e].array.length}),t.setAttribute(e,new Mn(i,3))}),t}var bh=[],n0=[];function Be(n,t,e,i,s){n.translate(e,i,s);let r=n.index?n.toNonIndexed():n,a=r.attributes.position.count,o=it(t),l=new Float32Array(a*3);for(let c=0;c<a;c++)l[c*3]=o.r,l[c*3+1]=o.g,l[c*3+2]=o.b;r.setAttribute("color",new Mn(l,3)),bh.push(r)}function or(n,t){return t==="N"?[n.x+n.w/2,n.y,n.w]:t==="S"?[n.x+n.w/2,n.y+n.h,n.w]:t==="W"?[n.x,n.y+n.h/2,n.h]:[n.x+n.w,n.y+n.h/2,n.h]}function mh(n,t,e,i,s,r,a){let o=t.x,l=t.y,c=t.x+t.w,h=t.y+t.h;e==="N"?n.box(o,s,l,c,r,l+i,a):e==="S"?n.box(o,s,h-i,c,r,h,a):e==="W"?n.box(o,s,l,o+i,r,h,a):n.box(c-i,s,l,c,r,h,a)}function Eh(n){let t=Ii[n];return[-t[0],0,-t[2]]}function No(n){let t=7;for(let e of n)t=t*31+e.charCodeAt(0)>>>0;return t}function i0(n){return n.status==="confirmed"&&n.company?n.company:n.c}function A1(n,t,e,i,s,r){let[a,o]=or(n,t),l=Eh(t),c=a+l[0]*(.4+i/2),h=o+l[2]*(.4+i/2),u=Math.abs(l[2])*e/2+Math.abs(l[0])*i/2,d=Math.abs(l[0])*e/2+Math.abs(l[2])*i/2;return Qt.box(c-u,0,h-d,c+u,s,h+d,r||Gt),Us.face(c-l[0]*i/2,h-l[2]*i/2,[-l[0],0,-l[2]],e-.08,.08,s-.1,n.house?Ce.house:Ce.cells[No(n.c+"k")%6],Gt,.004),[c+l[0]*(i/2+.4),h+l[2]*(i/2+.4),Math.atan2(-l[0],-l[2])]}var s0=new oe;function Sm(n,t){Qt.box(n-.18,0,t-.18,n+.18,.03,t+.18,it("#c9ccd1")),Qt.box(n-.025,.03,t-.025,n+.025,.72,t+.025,it("#c9ccd1")),Qt.box(n-.2,.72,t-.2,n+.2,.78,t+.2,Gt)}function R1(n){let t=Pd[n.fr],[e,i,s]=or(n,t),r=Eh(t),a=[r[2],0,-r[0]],o=e+r[0]*.1,l=i+r[2]*.1;ri.box(n.x+.05,0,n.y+.05,n.x+n.w-.05,.02,n.y+n.h-.05,it("#9ea3ab")),s0.face(o,l,r,1.35,0,2.75,[0,0,1,1],Gt,0);let c=.9;Ho.face(o-a[0]*.14,l-a[2]*.14,r,c,2.22,2.5,Id(n,i0(n),c,.28,"#ffffff","#1A237E"),Gt,.006),Qt.box(o-Math.abs(a[0])*.45+r[0]*.01-a[0]*.14,1.4,l-Math.abs(a[2])*.45+r[2]*.01-a[2]*.14,o+Math.abs(a[0])*.45+r[0]*.06-a[0]*.14,1.95,l+Math.abs(a[2])*.45+r[2]*.06-a[2]*.14,it("#111317")),Us.face(o+r[0]*.06-a[0]*.14,l+r[2]*.06-a[2]*.14,r,.84,1.43,1.92,Ce.screen,Gt,.003);let h=o+r[0]*.62-a[0]*.14,u=l+r[2]*.62-a[2]*.14,d=Math.abs(r[0])*.48+Math.abs(a[0])*.24,f=Math.abs(r[2])*.48+Math.abs(a[2])*.24;Qt.box(h-d,0,u-f,h+d,.95,u+f,Gt),Sm(h+a[0]*.5,u+a[2]*.5),Sm(h-a[0]*.5,u-a[2]*.5),ht()<.7&&de(h+a[0]*.55+r[0]*.2,u+a[2]*.55+r[2]*.2,ve(r[0],r[2]))}function C1(n){let t=an[n.p],e=new Set(n.op.split("")),i=it(t.color),s=n.x,r=n.y,a=n.x+n.w,o=n.y+n.h;if(n.p==="mega")return P1(n,Ce.cells[No(n.c)%6]);if(n.p==="pod")return R1(n);ri.box(s+.02,0,r+.02,a-.02,.03,o-.02,it("#b4b8bf"));let l=Pd[n.fr],c=n.status==="confirmed",h=it("#f4f4f4");["N","S","E","W"].forEach(_=>{let[v,P,C]=or(n,_),D=Eh(_);if(!e.has(_)){mh(ri,n,_,.04,0,2.5,Gt);let F=n.house?_===l&&Ce.houseFor[n.c]||Ce.house:_===l&&!c?Ce.brand[No(n.c)%4]:Ce.cells[No(n.c+_)%6];Us.face(v+D[0]*.04,P+D[2]*.04,D,C-.1,.05,2.42,F,Gt,.004)}e.has(_)||mh(ri,n,_,.05,2.45,2.52,h),mh(ri,n,_,.05,2.98,3.05,h)}),[[s,r],[a,r],[s,o],[a,o]].forEach(_=>ri.box(_[0]-.03,0,_[1]-.03,_[0]+.03,3.05,_[1]+.03,h));let[u,d,f]=or(n,n.fr),p=Ii[n.fr],y=Math.max(.9,Math.min(f*.6,2.4,f-.3)),g=u-p[0]*.025,m=d-p[2]*.025,x=Math.abs(p[2]),b=Math.abs(p[0]);ri.box(g-x*y/2-b*.02,2.5,m-b*y/2-x*.02,g+x*y/2+b*.02,2.92,m+b*y/2+x*.02,it("#f7f7f5")),ri.box(g-x*y/2-b*.022,2.5,m-b*y/2-x*.022,g+x*y/2+b*.022,2.55,m+b*y/2+x*.022,i),[-1,1].forEach(_=>{let v=g+x*_*y*.38,P=m+b*_*y*.38;ri.box(v-.006,2.92,P-.006,v+.006,2.98,P+.006,it("#888c94"))});let M=Id(n,i0(n),y-.08,.32,"#f7f7f5","#1A237E");if(Ho.face(g+p[0]*.02,m+p[2]*.02,p,y-.08,2.57,2.89,M,Gt,.004),Ho.face(g-p[0]*.02,m-p[2]*.02,[-p[0],0,-p[2]],y-.08,2.57,2.89,M,Gt,.004),!e.has(l)){let[_,v,P]=or(n,l),C=Eh(l),D=[C[2],0,-C[0]],F=P>3.5?3:2;for(let H=0;H<F;H++){let I=(H-(F-1)/2)*(P/F),O=_+D[0]*I+C[0]*.35,B=v+D[2]*I+C[2]*.35;Qt.box(Math.min(_+D[0]*I,O)-.02,2.5,Math.min(v+D[2]*I,B)-.02,Math.max(_+D[0]*I,O)+.02,2.54,Math.max(v+D[2]*I,B)+.02,h),Qt.box(O-.07,2.36,B-.07,O+.07,2.52,B+.07,h)}if(P>=2){let H=_+C[0]*.55+D[0]*P*.22,I=v+C[2]*.55+D[2]*P*.22;Qt.box(H-.025,0,I-.025,H+.025,1.3,I+.025,it("#2b2e35")),Qt.box(H-.28,0,I-.28,H+.28,.03,I+.28,it("#2b2e35"));let O=Math.min(1.1,P*.4),B=Math.abs(C[2])*O/2+Math.abs(C[0])*.03,k=Math.abs(C[0])*O/2+Math.abs(C[2])*.03;Qt.box(H-B,1.3,I-k,H+B,1.3+O*.58,I+k,it("#111317")),Us.face(H-C[0]*.03,I-C[2]*.03,[-C[0],0,-C[2]],O-.05,1.32,1.28+O*.58,Ce.screen,Gt,.003)}}let T=A1(n,n.fr,Math.min(1.1,f-.5),.5,1),E=[p[2],0,-p[0]];Vo(T[0]-E[0]*.4,T[1]-E[2]*.4,T[2]+Math.PI,4),de(T[0]+E[0]*.35,T[1]+E[2]*.35,ve(p[0],p[2])),n.w*n.h>=8&&ht()<.6&&de(T[0]+E[0]*.35-p[0]*1.6,T[1]+E[2]*.35-p[2]*1.6,ve(p[0],p[2])+(ht()-.5)),ht()<.4&&de(T[0]-E[0]*.15+p[0]*.95,T[1]-E[2]*.15+p[2]*.95,ve(-p[0],-p[2]),!1,{arms:ar[2+Math.floor(ht()*3)]})}function P1(n,t){let e=n.x,i=n.y,s=n.x+n.w,r=n.y+n.h,a=(e+s)/2,o=(i+r)/2;ri.box(e+.05,0,i+.05,s-.05,.16,r-.05,it("#d6c3a0"));let l=it("#3ee7f0");mi.box(e,.02,i,s,.07,i+.05,l),mi.box(e,.02,r-.05,s,.07,r,l),mi.box(e,.02,i,e+.05,.07,r,l),mi.box(s-.05,.02,i,s,.07,r,l);let c=n.isl?"W":"S",h={W:Math.PI/2,S:Math.PI}[c],u=new Oe(2.6,2.6,3.2,28,1,!0,h-1.15,2.3),d=Ce.ledTex,f=new ye(u,new xe({map:d,side:In,toneMapped:!1})),p=Ii[c],y=n.isl?.9:.6;if(f.position.set(a-p[0]*y,1.76,o-p[2]*y),Ct.add(f),!n.isl){mh(ri,n,"N",.1,0,4,Gt);let[x,b,M]=or(n,"N");Us.face(x,b+.1,[0,0,1],M-.6,.4,3.7,t,Gt,.004)}ri.box(a-1.5,4.5,o-1.5,a+1.5,5.2,o+1.5,Gt);let g=Id(n,n.status==="confirmed"&&n.company?n.company:n.c+" \xB7 Mega Pavilion",3,.62,"#ffffff","#C84F00",64);[["N",a,o-1.5],["S",a,o+1.5],["W",a-1.5,o],["E",a+1.5,o]].forEach(x=>Ho.face(x[1],x[2],Ii[x[0]],2.9,4.54,5.16,g,Gt,.006)),Qt.box(a-.03,5.2,o-.03,a+.03,Dn-.4,o+.03,it("#222"));let m=Ii[c];[[-1.8,1],[1.8,1]].forEach(x=>{let b=a+m[0]*2.2+m[2]*x[0],M=o+m[2]*2.2+m[0]*x[0];Qt.box(b-.6,0,M-.6,b+.6,1,M+.6,Gt),de(b+m[0]*-.9,M+m[2]*-.9,ve(m[0],m[2])),de(b+m[0]*.9+(ht()-.5),M+m[2]*.9+(ht()-.5),ve(-m[0],-m[2]))}),[[1,1],[-1,-1]].forEach(x=>{let b=a+m[2]*2.8*x[0]-m[0]*.4,M=o+m[0]*2.8*x[1]-m[2]*.4;Qt.box(b-.3,0,M-.3,b+.3,.2,M+.3,it("#222")),Qt.box(b-.04,.2,M-.04,b+.04,1,M+.04,it("#222"));let T=[m[0],0,m[2]];Qt.box(b-.45*Math.abs(T[2])-.03,1,M-.45*Math.abs(T[0])-.03,b+.45*Math.abs(T[2])+.03,2.4,M+.45*Math.abs(T[0])+.03,it("#16181d")),Us.face(b+T[0]*.04,M+T[2]*.04,T,.84,1.05,2.35,Ce.screen,Gt,.01)})}function Go(n,t,e){let i=n.x,s=n.y,r=n.x+n.w,a=n.y+n.h,o={N:[i,r],S:[i,r],W:[s,a],E:[s,a]};Object.keys(o).forEach(l=>{let[c,h]=o[l],u=(n.doors||[]).filter(p=>p[0]===l).map(p=>[p[1],p[2]]).sort((p,y)=>p[0]-y[0]),d=(p,y,g)=>{y-p<.01||e(l==="N"?[p,s,y,s+t]:l==="S"?[p,a-t,y,a]:l==="W"?[i,p,i+t,y]:[r-t,p,r,y],g)},f=c;u.forEach(p=>{d(f,p[0],!1),d(p[0],p[1],!0),f=p[1]}),d(f,h,!1)})}function Do(n,t,e,i,s,r){Go(t,i,(a,o)=>{o?r&&n.box(a[0],r,a[1],a[2],e,a[3],s):n.box(a[0],0,a[1],a[2],e,a[3],s)})}function gh(n,t,e,i){n.box(t.x+.02,0,t.y+.02,t.x+t.w-.02,i||.025,t.y+t.h-.02,e)}function I1(n){let t=new oe;return t.box(-.22,.42,-.2,.22,.5,.2,n),t.box(-.22,.5,.16,.22,.98,.22,n),t.box(-.2,0,-.18,-.16,.42,-.14,n),t.box(.16,0,-.18,.2,.42,-.14,n),t.box(-.2,0,.14,-.16,.42,.18,n),t.box(.16,0,.14,.2,.42,.18,n),t.mesh(new ge({vertexColors:!0,roughness:.8})).geometry}var bd=[];function Vo(n,t,e,i){bd.push([n,t,e,i||0])}function L1(n,t,e,i,s){let[r,a]=Xe(1024,Math.round(1024*s/i)),o=r.height;return a.fillStyle="#10165a",a.fillRect(0,0,1024,o),a.fillStyle="#C84F00",a.beginPath(),a.arc(o*.55,o/2,o*.36,0,7),a.fill(),a.fillStyle="#fff",a.textAlign="center",a.textBaseline="middle",a.font=`800 ${o*.5}px ${kn}`,a.fillText(String(n),o*.55,o/2+2),a.textAlign="left",wn(a,t,1024-o*1.2-20,o*.42,700,kn),a.fillText(t,o*1.05,o*.4),a.fillStyle="#cfd5ff",wn(a,e,1024-o*1.2,o*.26,600,Li),a.fillText(e,o*1.05,o*.78),un(r)}function bm(n,t,e){let[i,s]=Xe(n,t),r=s.createLinearGradient(0,0,n,t);return r.addColorStop(0,"#0b1240"),r.addColorStop(.6,"#1A237E"),r.addColorStop(1,"#4a1d7a"),s.fillStyle=r,s.fillRect(0,0,n,t),fr(s,n,t,Math.round(n/40),"rgba(140,180,255,.25)","rgba(200,220,255,.7)"),e&&pr(s,n/2,t*.46,t*.56),un(i)}function D1(){let n=new oe,t=new oe,e=[],i=it("#1A237E"),s=it("#1b1c21");Object.entries(we.halls).forEach(([r,a])=>{let o=Ze[r];Do(n,o,4,.15,s,2.7),Go(o,.16,(B,k)=>{k||n.box(B[0],3.84,B[1],B[2],4,B[3],i)}),gh(t,o,it("#1f3f9e"));let[l,c,h,u]=a.stage,d=a.face==="N";t.box(l,0,c,l+h,.6,c+u,it("#2a2c33"));let f=d?c+u:c,p=d?1:-1;t.box(l+h*.3,0,Math.min(f,f+p*.35),l+h*.7,.4,Math.max(f,f+p*.35),it("#33363e")),t.box(l+h*.3,0,Math.min(f+p*.35,f+p*.7),l+h*.7,.2,Math.max(f+p*.35,f+p*.7),it("#3b3e47"));let y=r==="HJB"?12:4.6,g=r==="HJB"?a.led[0]+a.led[1]/2:l+h/2,m=d?c+.12:c+u-.12,x=[0,0,p],b=bm(1024,Math.round(1024*2.7/y),!0),M=new oe;M.face(g,m,x,y,.75,r==="HJB"?3.75:3.1,[0,0,1,1],Gt,.01),Ct.add(M.mesh(new xe({map:b,toneMapped:!1})));let T=bm(256,512,!1),E=new oe,_=r==="HJB"?2.2:1.3,v=r==="HJB"?4:3.4;[-1,1].forEach(B=>{let k=g+B*y/2,ut=k+B*_*Math.cos(.45),W=m+p*_*Math.sin(.45);E.quad([k,.6,m],[ut,.6,W],[ut,v,W],[k,v,m],[0,0,p],Gt)}),Ct.add(E.mesh(new xe({map:T,side:In,toneMapped:!1}))),[l-.55,l+h+.2].forEach(B=>{let k=d?c+u+.15:c-.5;t.box(B,0,k,B+.35,4.6,k+.35,it("#202228")),t.box(B-.15,4.6,k-.15,B+.5,4.75,k+.5,it("#202228"))}),t.box(l+h-1.4,.6,c+u/2-.3,l+h-.8,1.75,c+u/2+.3,Gt);let P=r==="HJB"?5:3;for(let B=0;B<P;B++){let k=l+h/2+(B-(P-1)/2)*1.2;Vo(k,c+u/2+p*.3,d?Math.PI:0,2),de(k,c+u/2+p*.3,d?Math.PI:0,!0,{y0:.6})}de(l+h-1.1,c+u/2-p*.62,ve(-.2,p),!1,{y0:.6,arms:ar[4]}),a.seats.forEach(B=>{Vo(B[0],B[1],d?0:Math.PI,0),ht()<.68&&de(B[0],B[1]-p*.02,d?0:Math.PI,!0)}),a.back&&t.box(a.back[0],0,a.back[1],a.back[0]+a.back[2],3.9,a.back[1]+a.back[3],it("#131418")),a.desk&&(t.box(a.desk[0],0,a.desk[1],a.desk[0]+a.desk[2],1,a.desk[1]+a.desk[3],it("#2a2c33")),de(a.desk[0]+1,a.desk[1]+1.3,0),de(a.desk[0]+3,a.desk[1]+1.3,0));let C={HJB:"S",KAL:"S",RAM:"N",ARY:"S"}[r],D=r==="HJB"?9:6.2,F=o.x+o.w/2+0,H=C==="S"?o.y+o.h:o.y,I=L1(o.no,o.n,r==="HJB"?"Main conference hall":"Conference theatre",D,.95),O=new oe;O.face(F,H,Ii[C],D,2.95,3.9,[0,0,1,1],Gt,.02),e.push(O.mesh(new xe({map:I,toneMapped:!1})))}),Ct.add(n.mesh(new ge({vertexColors:!0,roughness:.7}),{cast:!0,recv:!0})),Ct.add(t.mesh(new ge({vertexColors:!0,roughness:.85}),{cast:!0,recv:!0})),e.forEach(r=>Ct.add(r))}function _h(n,t,e,i,s){let[r,a]=Xe(1024,Math.round(1024*e/t));return a.fillStyle=i,a.fillRect(0,0,r.width,r.height),a.fillStyle=s,wn(a,n,r.width*.9,r.height*.55,700,kn),a.textAlign="center",a.textBaseline="middle",a.fillText(n,r.width/2,r.height/2+2),un(r)}function N1(){let n=new oe,t=Ze.VIP,e=we.vip;Do(n,t,1.1,.12,it("#f3ede1")),gh(n,t,it("#8c7860")),Go(t,.12,(Z,pt)=>{pt||n.box(Z[0]-.02,1.1,Z[1]-.02,Z[2]+.02,1.16,Z[3]+.02,it("#b8902f"))});let[i,s,r,a]=e.bar,o=i+r/2;n.box(i,0,s,i+r,.9,s+a,it("#fbfaf7")),n.box(i-.012,.62,s-.012,i+r+.012,.68,s+a+.012,it("#b8902f")),[0,.62,1.24].forEach(Z=>{Be(new Oe(.13,.13,.42,18),"#c9ccd1",o+.05,1.11,s+.5+Z),Be(new Oe(.05,.13,.07,18),"#9aa0a6",o+.05,1.355,s+.5+Z),Be(new $e(.1,.03,.03),"#2b2e35",o-.12,.99,s+.5+Z)});for(let Z=0;Z<10;Z++)Be(new Oe(.04,.032,.085,10),"#ffffff",o-.14+Z%2*.22,.943,s+2.15+Math.floor(Z/2)*.13);[["#c98a3d",2.3],["#e3b96a",3.05],["#efe2c0",3.8],["#b5651d",4.55]].forEach((Z,pt)=>{Be(new Oe(.22,.22,.02,22),"#ffffff",o,.91,s+1+Z[1]);for(let j=0;j<7;j++){let lt=j*.9+pt;Be(new Yn(.048,8,6).scale(1,.62,1),Z[0],o+Math.cos(lt)*(j?.12:0),.95,s+1+Z[1]+Math.sin(lt)*(j?.12:0))}}),Be(new Oe(.17,.17,.015,20),"#ffffff",o,.93,s+6.2),Be(new Oe(.12,.12,.015,20),"#ffffff",o,1.12,s+6.2),Be(new Oe(.012,.012,.34,8),"#b8902f",o,1.07,s+6.2);for(let Z=0;Z<6;Z++)Be(new Yn(.035,8,6),Z%2?"#e8a0a8":"#f2c14e",o+Math.cos(Z)*.11,.97,s+6.2+Math.sin(Z)*.11);for(let Z=0;Z<4;Z++)Be(new Yn(.03,8,6),"#7b3f1d",o+Math.cos(Z*1.6)*.07,1.155,s+6.2+Math.sin(Z*1.6)*.07);Be(new Oe(.06,.045,.24,12),"#efebe4",o,1.02,s+a-.3),Be(new $r(.15,1),"#e8891c",o,1.24,s+a-.3),de(i+r+.36,s+1.3,ve(-1,0),!1,{o:Is(),arms:[.28,1.15,.28,1.15],yaw:0}),de(i+r+.36,s+4.6,ve(-1,0),!1,{o:Is(!0),arms:[.06,.2,.3,1.3],yaw:.2}),de(i-.75,s+1.1,ve(1,.1),!1,{arms:[.06,.2,.32,1.45]}),de(i-.8,s+3.6,ve(1,-.2),!1,{arms:[.3,1.3,.06,.2]}),n.box(t.x+t.w-.2,0,s-.3,t.x+t.w,2.75,s+a+.3,it("#f3ede1")),n.box(t.x+t.w-.22,2.75,s-.32,t.x+t.w+.02,2.81,s+a+.32,it("#b8902f"));let l=new oe;l.face(t.x+t.w-.2,s+a/2,[-1,0,0],4.2,1.8,2.42,[0,0,1,1],Gt,.012),Ct.add(l.mesh(new xe({map:_h("Tea \xB7 Coffee \xB7 Snacks",4.2,.62,"#2b2416","#e5c46a"),toneMapped:!1})));let[c,h,u,d]=e.host;n.box(c,0,h,c+u,1.05,h+d,it("#b8902f")),n.box(c-.03,1.05,h-.03,c+u+.03,1.09,h+d+.03,it("#fbfaf7")),de(c+u/2,h-.42,ve(-.3,1),!1,{o:Is(!0),arms:[.28,1.15,.28,1.15],yaw:0});let f={x:e.room[0],y:e.room[1],w:e.room[2],h:e.room[3],doors:[["S",e.room[0]+1.4,e.room[0]+2.4]]};Do(n,f,3,.1,it("#f6f0e2"),2.5);let p=it("#f8f7f3"),y=it("#dedbd2"),g=it("#333a5c"),m=it("#2b2e35"),x=[it("#C84F00"),it("#1A237E"),it("#b8902f")],b=(Z,pt,j,lt,X)=>{let ct=pt-.425,ot=pt+.425,bt=lt>0?ct:ot;Qt.box(Z-j/2+.04,0,ct+.04,Z+j/2-.04,.07,ot-.04,m),Qt.box(Z-j/2,.07,ct,Z+j/2,.42,ot,p),Qt.box(Z-j/2,.42,bt,Z+j/2,.84,bt+lt*.2,p),Qt.box(Z-j/2,.42,ct,Z-j/2+.16,.62,ot,p),Qt.box(Z+j/2-.16,.42,ct,Z+j/2,.62,ot,p);let _t=Math.round((j-.32)/.58);for(let Jt=1;Jt<_t;Jt++){let Bt=Z-j/2+.16+Jt*(j-.32)/_t;Qt.box(Bt-.006,.42,bt+lt*.2,Bt+.006,.424,bt+lt*.85,y)}X&&Qt.box(Z-j/2+.18,.44,bt+lt*.2,Z-j/2+.5,.74,bt+lt*.3,X)};e.lounge.forEach((Z,pt)=>{let[j,lt]=Z;Qt.box(j-1.25,0,lt-1.6,j+1.25,.04,lt+1.6,g),b(j,lt-1.025,2,1,x[pt%3]),b(j-.55,lt+1.025,.84,-1),b(j+.55,lt+1.025,.84,-1),Qt.box(j-.42,0,lt-.2,j+.42,.37,lt+.2,it("#5b3d27")),Qt.box(j-.5,.37,lt-.28,j+.5,.41,lt+.28,it("#f1ede6")),[[-.25,.08],[.2,-.1],[.32,.12]].forEach(X=>{ht()<.75&&(Be(new Oe(.06,.06,.008,12),"#ffffff",j+X[0],.414,lt+X[1]),Be(new Oe(.034,.028,.06,10),"#ffffff",j+X[0],.448,lt+X[1]))}),Be(new Oe(.1,.1,.012,14),"#ffffff",j-.02,.416,lt-.02);for(let X=0;X<4;X++)Be(new Yn(.03,8,6).scale(1,.6,1),"#c98a3d",j-.02+Math.cos(X*1.6)*.045,.44,lt-.02+Math.sin(X*1.6)*.045);[-.62,0,.62].forEach(X=>{ht()<.62&&de(j+X,lt-.98,Math.PI,!0,{y0:-.08})}),[-.55,.55].forEach(X=>{ht()<.62&&de(j+X,lt+.98,0,!0,{y0:-.08})}),Be(new Oe(.006,.006,1.1,6),"#3a3c40",j,2.75,lt),Be(new Oe(.12,.24,.2,20,1,!0),"#d9b65a",j,2.1,lt),mi.box(j-.09,2,lt-.09,j+.09,2.02,lt+.09,it("#fff1c9")),n0.push([j-1.05,lt-1.5,j+1.05,lt+1.5])});{let Z=e.lounge[2]||e.lounge[0];de(Z[0]+1.2,Z[1]-.1,ve(-1,.1),!1,{o:Is(),arms:[.1,.5,.3,1.3],yaw:.1})}e.lounge.length>1&&wh(1,(e.lounge[0][0]+e.lounge[1][0])/2,e.lounge[0][1]-1.2,e.lounge[e.lounge.length-1][1]+1.3,.5,{o:Is(),tray:!0});let[M,T]=Xe(2048,540),E=T.createLinearGradient(0,0,2048,0);E.addColorStop(0,"#fbf6ea"),E.addColorStop(1,"#f1e6cf"),T.fillStyle=E,T.fillRect(0,0,2048,540),T.fillStyle="#b8902f",T.fillRect(0,0,2048,10),T.fillRect(0,530,2048,10),pr(T,520,270,250,!0),T.fillStyle="#b8902f",T.fillRect(1010,150,4,240),T.fillStyle="#1A237E",T.textAlign="left",T.textBaseline="middle",T.font=`700 132px ${kn}`,T.fillText("VIP Lounge",1080,232),T.fillStyle="#8a6a1c",T.font=`600 60px ${Li}`,T.fillText("Delhi 2027",1084,352),n.box(t.x,0,t.y+7.7,t.x+.16,2.9,t.y+16.3,it("#f3ede1")),n.box(t.x-.02,2.9,t.y+7.68,t.x+.18,2.96,t.y+16.32,it("#b8902f"));let _=new oe;_.face(t.x+.16,t.y+12,[1,0,0],8.4,.45,2.75,[0,0,1,1],Gt,.012),_.face(t.x,t.y+12,[-1,0,0],8.4,.45,2.75,[0,0,1,1],Gt,.012),Ct.add(_.mesh(new ge({map:un(M),roughness:.7})));let v=(t.doors||[]).find(Z=>Z[0]==="S")||["S",t.x+4,t.x+6],P=t.y+t.h-.06,C=(v[1]+v[2])/2,D=v[2]-v[1];n.box(v[1]-.14,0,P-.08,v[1],2.95,P+.08,it("#b8902f")),n.box(v[2],0,P-.08,v[2]+.14,2.95,P+.08,it("#b8902f")),n.box(v[1]-.14,2.3,P-.09,v[2]+.14,2.95,P+.09,it("#2b2416"));let F=new oe;F.face(C,P+.09,[0,0,1],D,2.34,2.91,[0,0,1,1],Gt,.006),F.face(C,P-.09,[0,0,-1],D,2.34,2.91,[0,0,1,1],Gt,.006),Ct.add(F.mesh(new xe({map:_h("VIP Lounge",D,.57,"#2b2416","#e5c46a"),toneMapped:!1})));let H=Ze.MZ,I=we.mz;Do(n,H,1.1,.08,it("#0E6F68")),gh(n,H,it("#c9d6d3")),I.tables.forEach(Z=>{let[,pt,j]=Z;Qt.box(pt-.6,.72,j-.4,pt+.6,.76,j+.4,Gt),Qt.box(pt-.05,0,j-.05,pt+.05,.72,j+.05,it("#888")),[-.3,.3].forEach(lt=>{Vo(pt+lt,j-.84,Math.PI,3),Vo(pt+lt,j+.84,0,3),ht()<.6&&de(pt+lt,j-.84,Math.PI,!0),ht()<.6&&de(pt+lt,j+.84,0,!0)})});let[O,B,k,ut]=I.desk;n.box(O,0,B,O+k,1,B+ut,Gt),de(O-.45,B+1.5,ve(-1,0)),["SPK","MEDIA","BOH"].forEach(Z=>{let pt=Ze[Z];Do(n,pt,3,.1,it("#d6d8dc"),2.5),gh(n,pt,it("#b9bcc2"))});let W=Ze.MEDIA;for(let Z=0;Z<4;Z++)Qt.box(W.x+.6+Z*1.3,0,W.y+1,W.x+1.6+Z*1.3,.76,W.y+1.7,Gt),de(W.x+1.1+Z*1.3,W.y+2.15,0,!0);let K=Ze.SPK;Qt.box(K.x+.6,0,K.y+2,K.x+3.4,.45,K.y+2.8,it("#2b2e35")),Qt.box(K.x+.6,0,K.y+5,K.x+3.4,.45,K.y+5.8,it("#2b2e35"));let nt=Ze.BOH;for(let Z=0;Z<6;Z++)Qt.box(nt.x+.5+Z*1.4,0,nt.y+.5,nt.x+1.5+Z*1.4,.9+Z%3*.4,nt.y+1.5,it("#b08a5a"));if(Te)$1(n);else{let Z=Ze.CAFE,pt=we.cafe;n.box(Z.x+.02,0,Z.y+.02,Z.x+Z.w-.02,.03,Z.y+Z.h-.02,it("#b48a5f"));let[j,lt,X,ct]=pt.counter;n.box(j,0,lt,j+X,1.1,lt+ct,it("#6b4423")),n.box(j-.06,1.1,lt-.06,j+X+.06,1.16,lt+ct+.06,Gt),de(j-.5,lt+1,ve(1,0)),de(j+X+.5,lt+2.5,ve(-1,0)),pt.tables.forEach(ot=>{Qt.box(ot[0]-.36,1.02,ot[1]-.36,ot[0]+.36,1.06,ot[1]+.36,Gt),Qt.box(ot[0]-.04,0,ot[1]-.04,ot[0]+.04,1.02,ot[1]+.04,it("#9aa0a6"));let bt=ht();bt<.7&&(de(ot[0]-.65,ot[1]+(ht()-.5)*.3,ve(1,0),!1,{arms:ar[2]}),bt<.45&&de(ot[0]+.65,ot[1],ve(-1,0),!1,{arms:ar[3]}))})}let gt=Ze.GOV;n.box(gt.x+.02,0,gt.y+.02,gt.x+gt.w-.02,.06,gt.y+gt.h-.02,it("#efe9e1")),n.box(gt.x+.3,0,41.38,gt.x+gt.w-.3,3.4,41.62,Gt);let Wt=(Z,pt)=>{let[j,lt]=Xe(2048,404),X=lt.createLinearGradient(0,0,2048,0);return X.addColorStop(0,"#fff4e8"),X.addColorStop(1,"#ffffff"),lt.fillStyle=X,lt.fillRect(0,0,2048,404),lt.fillStyle="#C84F00",lt.fillRect(0,0,2048,16),lt.fillStyle="#1A237E",lt.textAlign="center",lt.textBaseline="middle",wn(lt,"Government AI Showcase",1500,92,700,kn),lt.fillText("Government AI Showcase",1024,130),Z.forEach(ct=>{let ot=Ze[ct],bt=(ot.x+ot.w/2-gt.x-.3)/(gt.w-.6);lt.font=`800 64px ${Li}`,lt.fillStyle="#C84F00",lt.fillText(ot.n,pt>0?bt*2048:(1-bt)*2048,300)}),un(j)},Y=new oe;Y.face(gt.x+gt.w/2,41.38,[0,0,-1],gt.w-.6,0,3.4,[0,0,1,1],Gt,.004),Ct.add(Y.mesh(new ge({map:Wt(["G1","G2","G3"],-1),roughness:.7})));let St=new oe;St.face(gt.x+gt.w/2,41.62,[0,0,1],gt.w-.6,0,3.4,[0,0,1,1],Gt,.004),Ct.add(St.mesh(new ge({map:Wt(["G4","G5","G6"],1),roughness:.7}))),["G1","G2","G3","G4","G5","G6"].forEach((Z,pt)=>{let j=Ze[Z],lt=pt<3,X=j.x+j.w/2,ct=lt?j.y+1.6:j.y+j.h-1.6;Qt.box(X-.9,0,ct-.3,X+.9,1,ct+.3,Gt),Qt.box(X+1.4,0,ct-.25,X+1.9,2.2,ct+.25,it("#16181d")),Us.face(X+1.65,ct+(lt?-.25:.25),[0,0,lt?-1:1],.44,1,2.15,Ce.screen,Gt,.006),de(X,ct+(lt?.6:-.6),lt?0:Math.PI),de(X-.5,ct+(lt?-.8:.8),lt?Math.PI:0)});let dt=we.reg,Ot=dt.h/dt.n;for(let Z=0;Z<dt.n;Z++){let pt=dt.y+Z*Ot+.08,j=dt.y+(Z+1)*Ot-.08;n.box(dt.x,0,pt,dt.x+dt.w,1.05,j,it("#1A237E")),n.box(dt.x-.04,1.05,pt-.04,dt.x+dt.w+.04,1.1,j+.04,Gt),de(dt.x-.5,(pt+j)/2,ve(1,0));let lt=1+Math.floor(ht()*4);for(let X=0;X<lt;X++)de(dt.x+dt.w+.8+X*.9,(pt+j)/2+(ht()-.5)*.3,ve(-1,0))}n.box(-11.45,2.95,dt.y-.3,-11.35,3.05,dt.y+dt.h+.3,it("#3a3c40")),n.box(-10.05,2.95,dt.y-.3,-9.95,3.05,dt.y+dt.h+.3,it("#3a3c40"));for(let Z=dt.y-.3;Z<=dt.y+dt.h+.31;Z+=Ot*2)n.box(-11.45,0,Z-.05,-11.35,3.05,Z+.05,it("#3a3c40")),n.box(-10.05,0,Z-.05,-9.95,3.05,Z+.05,it("#3a3c40"));[[1,4,"Visitors \xB7 1\u20134"],[5,6,"Delegates \xB7 5\u20136"],[7,8,"VIP & speakers \xB7 7\u20138"],[9,9,"Exhibitors \xB7 9"],[10,10,"Media \xB7 10"]].forEach(Z=>{let pt=dt.y+(Z[0]-1)*Ot+.05,j=dt.y+Z[1]*Ot-.05;n.box(-11.4,2.45,pt,-10,2.95,j,it("#10165a"));let lt=_h(Z[2],j-pt,.5,"#10165a","#ffffff"),X=new oe;X.face(-10,(pt+j)/2,[1,0,0],j-pt-.1,2.47,2.93,[0,0,1,1],Gt,.01),Ct.add(X.mesh(new xe({map:lt,toneMapped:!1})))});for(let Z=0;Z<=dt.n;Z+=2)n.box(-9,.9,dt.y+Z*Ot-.03,-5.8,.96,dt.y+Z*Ot+.03,it("#c9ccd1"));n.box(-14.45,0,30.5,-14.25,3.6,50.5,it("#10165a"));let Pt=t0(2048,368,["#logo","Registration & badges","Delhi 2027"]),qt=new oe;if(qt.face(-14.25,40.5,[1,0,0],20,0,3.6,[0,0,1,1],Gt,.01),Ct.add(qt.mesh(new xe({map:Pt,toneMapped:!1}))),we.foyerDoors.forEach((Z,pt)=>{let j=(Z[0]+Z[1])/2;de(-4.25,j+.78,ve(-.7,-.9),!1,{o:w1(pt%2===1),arms:[.06,.2,.3,1.3],phone:!0,yaw:0}),pt!==2&&pt!==3&&de(-4.95,j-.12,ve(.7,.9),!1,{arms:ar[2],yaw:0})}),n.box(43.6,0,2.02,45.4,2.6,2.08,it("#5a4632")),bh.length){let Z=new ye(T1(),new ge({vertexColors:!0,roughness:.4,metalness:.15}));Z.castShadow=!yn,Ct.add(Z)}Ct.add(n.mesh(new ge({vertexColors:!0,roughness:.8}),{cast:!0,recv:!0}))}var Ps=[];function U1(){zn.filter(l=>l.p==="mega").forEach(l=>[[.5,.5],[l.w-.5,.5],[.5,l.h-.5],[l.w-.5,l.h-.5]].forEach(c=>Ps.push([l.x+c[0],l.y+c[1],1]))),[[24.6,36.6],[42.4,36.6],[24.6,46.4],[42.4,46.4]].forEach(l=>Ps.push([l[0],l[1],1.2]));let n=Ze.VIP;Ps.push([n.x+.6,n.y+n.h-.6,1.1],[n.x+n.w-.6,n.y+n.h-.6,1.1]),[[-4,13.6],[-4,34.4],[-4,45.6],[-4,66.4]].forEach(l=>Ps.push([l[0],l[1],1.2]));let t=new Oe(.26,.2,.5,14);t.translate(0,.25,0);let e=new $r(.48,1);e.translate(0,1,0);let i=new en(t,new ge({color:"#f2f2f2",roughness:.5}),Ps.length),s=new en(e,new ge({color:"#2f7d3a",roughness:.9,flatShading:!0}),Ps.length),r=new ne;Ps.forEach((l,c)=>{r.makeTranslation(l[0],0,l[1]),i.setMatrixAt(c,r),r.makeScale(l[2],l[2]*(1+c%3*.12),l[2]),r.setPosition(l[0],0,l[1]),s.setMatrixAt(c,r)}),i.castShadow=s.castShadow=!yn,Ct.add(i,s);let a=new oe,o=new oe;[[-6,14.5],[-6,66],[-15.4,21],[-15.4,59]].forEach(l=>{o.box(l[0]-.25,0,l[1]-.55,l[0]+.25,.06,l[1]+.55,it("#2b2e35")),a.face(l[0],l[1],[1,0,0],1,.06,2.56,[0,0,1,1],Gt,.02),a.face(l[0],l[1],[-1,0,0],1,.06,2.56,[0,0,1,1],Gt,.02),je.push([l[0]-.3,l[1]-.6,l[0]+.3,l[1]+.6])}),Ct.add(a.mesh(new xe({map:Qm(),toneMapped:!1}))),Ct.add(o.mesh(new ge({vertexColors:!0}))),Ps.forEach(l=>je.push([l[0]-.3,l[1]-.3,l[0]+.3,l[1]+.3]))}function F1(){let n=[it("#f1f1f4"),it("#e9dcc0"),it("#2b2e35"),it("#0E6F68"),it("#1c1d22")],t=I1(Gt),e=new en(t,new ge({roughness:.8}),bd.length),i=new ne,s=new _n,r=new Wn,a=new L(1,1,1),o=new L;bd.forEach((l,c)=>{r.set(0,l[2],0),s.setFromEuler(r),i.compose(o.set(l[0],l[3]===2?.6:0,l[1]),s,a),e.setMatrixAt(c,i),e.setColorAt(c,n[l[3]])}),e.castShadow=!yn,e.receiveShadow=!0,Ct.add(e)}var qn={hip:.92,sh:1.39,th:.44,sn:.41,ua:.29,fa:.25},ga=["pelvis","torso","neck","head","hair","long","skirt","kurta","front","tie","badge","lan","drape","thigh","shin","shoe","uarm","farm","hand","tray","phone","glass"],oi={},Ed={},O1={lathe:8,hw:10,hh:7,hairH:4,leg:6,arm:5,neck:6,hand:[5,3]},B1={lathe:7,hw:8,hh:5,hairH:3,leg:5,arm:4,neck:5,hand:[4,3]};function hh(n,t,e){let i=new Js(n.map(s=>new rt(s[0],s[1])),e);return i.scale(1,1,t),i}function r0(n){let t=n?B1:O1,e={},i=(r,a,o,l)=>new Oe(r,a,o,l||7);e.pelvis=hh([[0,.83],[.14,.83],[.158,.9],[.16,1],[0,1]],.68,t.lathe),e.torso=hh([[0,.97],[.158,.97],[.163,1.07],[.176,1.2],[.196,1.33],[.19,1.41],[.15,1.455],[.07,1.48],[0,1.48]],.62,t.lathe),e.neck=i(.045,.05,.1,t.neck).translate(0,1.5,0),e.head=new Yn(.1,t.hw,t.hh).scale(.9,1.13,1).translate(0,1.615,-.005),e.hair=new Yn(.108,t.hw,t.hairH,0,Math.PI*2,0,Math.PI*.5).scale(.95,1.12,1.1).rotateX(.5).translate(0,1.622,.012),e.long=new $e(.18,.25,.06).translate(0,1.535,.088),e.skirt=hh([[0,.05],[.25,.05],[.235,.3],[.2,.62],[.165,.96],[0,.96]],.82,t.lathe),e.kurta=hh([[0,.5],[.2,.5],[.182,.7],[.166,.9],[.162,1.02],[0,1.02]],.72,t.lathe),e.front=new $e(.07,.15,.01).translate(0,1.325,-.121),e.tie=new $e(.034,.24,.012).translate(0,1.27,-.127),e.badge=new $e(.075,.1,.008).translate(0,1.17,-.137);let s=new oe;return s.quad([-.07,1.45,-.095],[-.05,1.45,-.095],[-.008,1.22,-.134],[-.028,1.22,-.134],[0,0,-1],Gt),s.quad([.05,1.45,-.095],[.07,1.45,-.095],[.028,1.22,-.134],[.008,1.22,-.134],[0,0,-1],Gt),e.lan=s.mesh(new xe).geometry,e.drape=new $e(.11,.64,.014).rotateZ(-.62).translate(.02,1.17,-.119),e.thigh=i(.074,.056,qn.th,t.leg).translate(0,-qn.th/2,0),e.shin=i(.054,.04,qn.sn,t.leg).translate(0,-qn.sn/2,0),e.shoe=new $e(.09,.06,.23).translate(0,-qn.sn-.04,-.055),e.uarm=i(.052,.044,qn.ua,t.arm).translate(0,-qn.ua/2,0),e.farm=i(.043,.034,qn.fa,t.arm).translate(0,-qn.fa/2,0),e.hand=new Yn(.043,t.hand[0],t.hand[1]).scale(.75,1.2,.55).translate(0,-qn.fa-.045,0),e.tray=i(.17,.17,.015,18).translate(.21,1.15,-.36),e.phone=new $e(.075,.15,.012).rotateX(-.35).translate(.225,1.2,-.4),e.glass=wd(),e}function k1(n){let t=n.o,e=["pelvis","torso","neck","head","hair","shoe","shoe","uarm","uarm","farm","farm","hand","hand"];return t.skirt&&!n.seat||e.push("thigh","thigh","shin","shin"),t.long&&e.push("long"),t.skirt&&!n.seat&&e.push("skirt"),t.kurta&&!n.seat&&e.push("kurta"),t.front&&e.push("front"),t.tie&&e.push("tie"),t.drape&&e.push("drape"),t.staff||e.push("badge","lan"),n.tray&&e.push("tray"),n.phone&&e.push("phone"),n.glass&&e.push("glass"),e}function z1(n,t){let e=n.o;switch(t){case"pelvis":return e.skirt||(e.kurta&&!n.seat?e.kurta:e.legs);case"torso":return e.top;case"neck":case"head":case"hand":return e.skin;case"hair":case"long":return e.hair;case"thigh":return n.seat&&(e.skirt||e.kurta)?e.skirt||e.kurta:e.legs;case"shin":return n.seat&&e.skirt?e.skirt:e.legs;case"uarm":return e.arm;case"farm":return e.fore;case"badge":return"#ffffff";case"tray":return"#c9ccd1";case"phone":return"#111317";case"glass":return n.drink||"#f0a030";default:return e[t==="lan"?"lan":t]}}var Em=new ne,wm=new ne,da=new ne,Xn=new ne,sr=new ne,fa=new ne,md=new _n,Tm=new Wn,uh=new L,Am=new L,H1=["pelvis","torso","neck","skirt","kurta","front","tie","badge","lan","drape","tray","phone"];function Ai(n,t,e,i){let s=n.slots[t];s&&s[e]!==void 0&&oi[t].setMatrixAt(s[e],i)}function Wo(n,t,e,i,s,r){let a=n.o.s;Tm.set(0,n.rot,0),md.setFromEuler(Tm),wm.compose(uh.set(n.x,n.y0+t,n.z),md,Am.set(a,a,a)),da.copy(wm),n.seat&&da.multiply(sr.makeTranslation(0,-.34,.03));for(let o of H1)Ai(n,o,0,da);Xn.copy(da).multiply(sr.makeTranslation(0,1.5,0)).multiply(fa.makeRotationY(n.yaw)).multiply(sr.makeTranslation(0,-1.5,0)),Ai(n,"head",0,Xn),Ai(n,"hair",0,Xn),Ai(n,"long",0,Xn);for(let o=0;o<2;o++){let l=o?1:-1;Xn.copy(da).multiply(sr.makeTranslation(l*.09,qn.hip,0)).multiply(fa.makeRotationX(e[o])),Ai(n,"thigh",o,Xn),Xn.multiply(sr.makeTranslation(0,-qn.th,0)).multiply(fa.makeRotationX(i[o])),Ai(n,"shin",o,Xn),Ai(n,"shoe",o,Xn),Xn.copy(da).multiply(sr.makeTranslation(l*.2,qn.sh,0)).multiply(fa.makeRotationZ(l*.07)).multiply(fa.makeRotationX(s[o])),Ai(n,"uarm",o,Xn),Xn.multiply(sr.makeTranslation(0,-qn.ua,0)).multiply(fa.makeRotationX(r[o])),Ai(n,"farm",o,Xn),Ai(n,"hand",o,Xn),o&&n.glass&&(uh.set(0,-qn.fa-.045,0).applyMatrix4(Xn),uh.y-=.07*a,Em.compose(uh,md,Am.set(a,a,a)),Ai(n,"glass",0,Em))}}var Rm=[0,0],G1=[1.35,1.35],V1=[-1.35,-1.35];function W1(n){let t=n.arms;n.seat?Wo(n,0,G1,V1,[t[0],t[2]],[t[1],t[3]]):Wo(n,0,Rm,Rm,[t[0],t[2]],[t[1],t[3]])}function wh(n,t,e,i,s,r){let a=Object.assign({x:0,z:0,rot:0,seat:!1,y0:0,o:null,arms:null,yaw:0},r||{});a.o||(a.o=Sh()),cr.push({p:a,ax:n,c:t,a:e,b:i,t:e+ht()*(i-e),sp:s})}function X1(){let n=(u,d)=>l0(u,d,.45)||iS(u,d)||Te&&J1(u,d),t=0,e=0,i=Te?yn?24:56:yn?110:230;for(;e<i&&t++<9e3;){let u=1+ht()*88,d=4+ht()*74;if(!Ci(u,d)||n(u,d))continue;let f=ht(),p=ht()*6.28,y=u+Math.cos(p)*.7,g=d+Math.sin(p)*.7;if(f<.45&&Ci(y,g)&&!n(y,g)){de(u,d,ve(y-u,g-d)),de(y,g,ve(u-y,d-g)),e+=2;let m=(u+y)/2-Math.sin(p)*.65,x=(d+g)/2+Math.cos(p)*.65;f<.14&&Ci(m,x)&&!n(m,x)&&(de(m,x,ve((u+y)/2-m,(d+g)/2-x)),e++)}else de(u,d,ht()*6.28),e++}for(let u=0;u<(Te?6:13);u++){let d=-9+ht()*5,f=12+ht()*56,p=ht()*6.28;de(d,f,ve(Math.cos(p),Math.sin(p))),de(d+Math.cos(p)*.7,f+Math.sin(p)*.7,ve(-Math.cos(p),-Math.sin(p)))}let s=[[0,34.5,1.5,86],[0,48.5,1.5,85],[1,22.5,13,70],[1,47,13,70],[1,60.5,13,70],[1,72.5,13,70]],r=Te?yn?10:24:yn?30:72;for(let u=0;u<r;u++){let d=s[u%s.length];wh(d[0],d[1]+(ht()-.5)*1.7,d[2],d[3],(ht()<.5?-1:1)*(.85+ht()*.45))}let a=cr.map(u=>u.p).concat(Sd),o={};ga.forEach(u=>{o[u]=0}),a.forEach((u,d)=>{u.slots={},k1(u).forEach(f=>{(u.slots[f]=u.slots[f]||[]).push(o[f]++)}),d===cr.length-1&&ga.forEach(f=>{Ed[f]=o[f]})});let l=r0(Mh),c=new ge({roughness:.8}),h=new te;ga.forEach(u=>{if(!o[u])return;let d=new en(l[u],c,o[u]);d.frustumCulled=!1,d.castShadow=!yn&&["pelvis","torso","head","skirt","kurta"].includes(u),oi[u]=d,Ct.add(d)}),a.forEach(u=>Object.keys(u.slots).forEach(d=>u.slots[d].forEach(f=>oi[d].setColorAt(f,h.set(z1(u,d)))))),Sd.forEach(W1),a0(0),ga.forEach(u=>{oi[u]&&(oi[u].instanceMatrix.needsUpdate=!0,oi[u].instanceColor.needsUpdate=!0)})}var ls=[0,0],cs=[0,0],Kn=[0,0],$n=[0,0];function a0(n){for(let t of cr){if(t.dance){j1(t);continue}rn||(t.t+=t.sp*n,t.t>t.b&&(t.t=t.b,t.sp=-t.sp),t.t<t.a&&(t.t=t.a,t.sp=-t.sp));let e=t.p,i=t.sp>0?1:-1;e.x=t.ax?t.c:t.t,e.z=t.ax?t.t:t.c,e.rot=t.ax?ve(0,i):ve(i,0);let s=e.o.skirt?.26:.42,r=t.t*4.49*i,a=rn?0:Math.sin(r),o=rn?0:Math.cos(r);ls[0]=s*a,ls[1]=-s*a,cs[0]=-(.06+.7*Math.max(0,o))*(rn?0:1),cs[1]=-(.06+.7*Math.max(0,-o))*(rn?0:1),Kn[0]=-.32*a,Kn[1]=.32*a,$n[0]=.22+.2*Math.max(0,-a),$n[1]=.22+.2*Math.max(0,a),e.tray&&(Kn[1]=.2,$n[1]=1.4),Wo(e,-.85*(1-Math.cos(s*a)),ls,cs,Kn,$n)}}function q1(n){if(!(!oi.torso||!cr.length)){a0(n);for(let t of ga){let e=oi[t];!e||!Ed[t]||(e.instanceMatrix.clearUpdateRanges(),e.instanceMatrix.addUpdateRange(0,Ed[t]*16),e.instanceMatrix.needsUpdate=!0)}}}var He={bpm:122,riser:[40.3,38.9,2.5,5.2],floor:[34.7,38.4,5,6.2],truss:39.9,tables:[[25.6,37.6],[27.8,37.6],[25.6,40],[27.8,40],[25.6,42.4],[27.8,42.4],[25.6,44.8],[27.8,44.8],[30.3,45.2],[32.9,45.2],[36.9,46],[36.9,37]],lanes:[36.55,46.45],solid:[],beat:0},dh=["#f0a030","#e85a8a","#c8e07a","#f6e7b0","#8a1f2b","#dfe8f0","#ff7a45","#f4d35e"],Y1=["#3d6b2a","#7a4a14","#d9e6ee","#5a1f1f","#c8a24a","#2a4a7a","#e8e2c8"],Cm=["#ff8a2a","#3f63ff","#9b4dff","#ff8a2a","#2fc6c0","#3f63ff"],Th=["#7b5cff","#ff4fa3","#3fa9ff","#ffb347","#38e0c8"].map(n=>new te(n)),hn={led:null,lg:null,fl:null,fg:null,heads:[],last:0,q:-1,still:!1},xh=new L,Z1=new L(0,-1,0),J1=(n,t)=>{let e=Ze.CAFE;return n>e.x-.3&&n<e.x+e.w+.3&&t>e.y-.3&&t<e.y+e.h+.3},K1=[[0,0],[.03,0],[.03,.006],[.006,.014],[.005,.085],[.022,.095],[.042,.15],[.04,.152],[0,.13]],wd=()=>new Js(K1.map(n=>new rt(n[0],n[1])),8);function $1(n){let t=Ze.CAFE,[e,i,s,r]=we.cafe.counter,a=we.columns.find(A=>A[0]>e&&A[2]<e+s&&A[1]>i&&A[3]<i+r)||[30.66,39.89,31.84,41.09];n.box(t.x+.02,0,t.y+.02,t.x+t.w-.02,.03,t.y+t.h-.02,it("#3b2a1f"));let o=.6,l=it("#17181d");[[e,i,e+s,i+o],[e,i+r-o,e+s,i+r],[e,i+o,e+o,i+r-o],[e+s-o,i+o,e+s,i+r-o]].forEach(A=>{Qt.box(A[0],0,A[1],A[2],1.05,A[3],l),Qt.box(A[0]-.05,1.05,A[1]-.05,A[2]+.05,1.1,A[3]+.05,it("#0d0e12"))});let c=it("#ffae4d"),h=it("#ff6a00");[[e,i-.012,e+s,i],[e,i+r,e+s,i+r+.012],[e-.012,i,e,i+r],[e+s,i,e+s+.012,i+r]].forEach(A=>{mi.box(A[0],.14,A[1],A[2],.98,A[3],c),mi.box(A[0],.03,A[1],A[2],.08,A[3],h)}),mi.box(a[0]-.012,1.2,a[1]-.012,a[2]+.012,2.75,a[3]+.012,it("#ffe2b8")),[1.42,1.88,2.34].forEach(A=>{Qt.box(a[0]-.2,A,a[1]-.2,a[2]+.2,A+.03,a[3]+.2,it("#0d0e12"));let yt=(at,Ft,Q,$t)=>{for(let Nt=0;Nt<7;Nt++){let Xt=(Nt+.5)/7,R=at+(Q-at)*Xt,S=Ft+($t-Ft)*Xt,z=ue(Y1);Be(new Oe(.033,.033,.2,8),z,R,A+.13,S),Be(new Oe(.011,.015,.08,6),z,R,A+.27,S)}};yt(a[0]-.1,a[1]-.1,a[2]+.1,a[1]-.1),yt(a[0]-.1,a[3]+.1,a[2]+.1,a[3]+.1),yt(a[0]-.1,a[1],a[0]-.1,a[3]),yt(a[2]+.1,a[1],a[2]+.1,a[3])});for(let A=0;A<16;A++){let yt=A%4,at=.12+ht()*.76,Ft=yt<2?e+at*s:yt===2?e+.25:e+s-.25,Q=yt<2?yt?i+r-.25:i+.25:i+at*r;Be(wd(),ue(dh),Ft,1.1,Q)}let u=e+.35,d=e+s-.35,f=i+.35,p=i+r-.35,y=new oe,g=_h("Cocktail bar",2.9,.55,"#10165a","#ffffff");n.box(u,3.3,f,d,3.9,p,it("#10165a")),y.face((u+d)/2,f,[0,0,-1],d-u-.08,3.32,3.88,[0,0,1,1],Gt,.01),y.face((u+d)/2,p,[0,0,1],d-u-.08,3.32,3.88,[0,0,1,1],Gt,.01),y.face(u,(f+p)/2,[-1,0,0],p-f-.08,3.32,3.88,[0,0,1,1],Gt,.01),y.face(d,(f+p)/2,[1,0,0],p-f-.08,3.32,3.88,[0,0,1,1],Gt,.01),Ct.add(y.mesh(new xe({map:g,toneMapped:!1}))),[[(e+o+a[0])/2,(a[1]+a[3])/2,-1,0],[(a[2]+e+s-o)/2,(a[1]+a[3])/2-.3,1,0],[(a[0]+a[2])/2+.2,(a[3]+i+r-o)/2,0,1],[(a[0]+a[2])/2-.25,(i+o+a[1])/2,0,-1]].forEach((A,yt)=>de(A[0],A[1],ve(A[2],A[3]),!1,{o:Is(yt%2===0),arms:[.3,1.2,.3,1.3],yaw:(ht()-.5)*.4,eve:1}));let[m,x,b,M]=He.riser;Qt.box(m,0,x,m+b,.45,x+M,it("#141519")),mi.box(m-.015,.36,x,m,.42,x+M,it("#7b5cff")),He.solid.push([m,x,m+b,x+M]);let T=m+.3,E=x+1.25,_=x+M-1.25,v=(E+_)/2;Qt.box(T,.45,E,T+.62,1.42,_,it("#0f1014"));let P=new oe;P.face(T,v,[-1,0,0],_-E-.06,.5,1.36,[0,0,1,1],Gt,.008),Ct.add(P.mesh(new xe({map:t0(1024,330,["#logo"]),toneMapped:!1,color:"#d6d6d6"}))),[E+.45,_-.45].forEach(A=>{Be(new Oe(.16,.16,.03,20),"#1b1c20",T+.31,1.44,A),Be(new Oe(.13,.13,.005,20),"#3a3c44",T+.31,1.458,A)}),Be(new $e(.32,.05,.36),"#24262c",T+.31,1.445,v),mi.box(T+.2,1.47,v-.12,T+.42,1.475,v+.12,it("#38e0c8"));let C=m+b-.12,D=M-.2,F=x+M/2;Qt.box(C,.45,x+.1,C+.1,3.85,x+M-.1,it("#0b0b0e"));{let[A,yt]=Xe(1024,688);hn.lg=yt,hn.led=un(A);let at=new oe;at.face(C,F,[-1,0,0],D-.1,.5,3.8,[0,0,1,1],Gt,.01),Ct.add(at.mesh(new xe({map:hn.led,toneMapped:!1})))}[x-.95,x+M+.2].forEach(A=>{Qt.box(m+.1,0,A,m+.85,2.1,A+.75,it("#111216")),[[.5,.17],[1.1,.17],[1.62,.09]].forEach(([yt,at])=>Be(new Oe(at,at*.8,.03,18).rotateZ(Math.PI/2),"#2b2d33",m+.09,yt,A+.375)),He.solid.push([m+.1,A,m+.85,A+.75])});let H=He.truss,I=x-.5,O=x+M+.5,B=it("#9a9da3");[I,O].forEach(A=>{Qt.box(H-.14,0,A-.14,H+.14,4.45,A+.14,B),He.solid.push([H-.2,A-.2,H+.2,A+.2])}),Qt.box(H-.14,4.2,I-.14,H+.14,4.48,O+.14,B);let k=(()=>{let[A,yt]=Xe(4,128),at=yt.createLinearGradient(0,0,0,128);return at.addColorStop(0,"#fff"),at.addColorStop(.7,"#444"),at.addColorStop(1,"#111"),yt.fillStyle=at,yt.fillRect(0,0,4,128),new Wr(A)})(),ut=new qr(.95,5.4,24,1,!0);ut.translate(0,-2.7,0);for(let A=0;A<4;A++){let yt=x+.6+A*(M-1.2)/3;Qt.box(H-.12,3.88,yt-.12,H+.12,4.2,yt+.12,it("#0b0b0e"));let at=new ye(ut,new xe({color:Th[A],alphaMap:k,transparent:!0,opacity:.14,blending:sa,depthWrite:!1,side:In,toneMapped:!1}));at.position.set(H,3.86,yt),at.renderOrder=2,at.frustumCulled=!1,Ct.add(at);let Ft={m:at,sp:null};if(A!==1&&(!yn||A===0)){let Q=new mo(Th[A],70,16,.36,.55,1.4);Q.position.copy(at.position),Ct.add(Q,Q.target),Ft.sp=Q}hn.heads.push(Ft)}let[W,K,nt,gt]=He.floor;Qt.box(W-.06,0,K-.06,W+nt+.06,.032,K+gt+.06,it("#0b0b0e"));{let[A,yt]=Xe(320,384);hn.fg=yt,hn.fl=un(A);let at=new ye(new bi(nt,gt).rotateX(-Math.PI/2),new xe({map:hn.fl,toneMapped:!1,color:"#bdbdbd"}));at.position.set(W+nt/2,.036,K+gt/2),Ct.add(at)}let Wt=(A,yt,at,Ft,Q)=>{let $t=new ws("#ffc27a",Ft,Q,1.5);$t.position.set(A,yt,at),Ct.add($t)};if(Wt(e+s/2,3,i+r/2,34,12),Wt(26.7,3.4,41.2,26,11),!yn){Wt(31.6,3.4,45.6,14,8);let A=new ws("#7b5cff",18,9,1.5);A.position.set(C-1.2,2.2,F),Ct.add(A)}let Y=[],St=[],dt=t.y+.08,Ot=t.y+t.h-.08,Pt=(dt+Ot)/2,qt=(Ot-dt)/2;[25,27.5,30,32.5,35,37.5].forEach(A=>{[dt,Ot].forEach(at=>{Qt.box(A-.03,0,at-.03,A+.03,4.62,at+.03,it("#1b1c20")),He.solid.push([A-.1,at-.1,A+.1,at+.1])});let yt=[];for(let at=dt;at<=Ot+.001;at+=.42){let Ft=(at-Pt)/qt,Q=4.58-.8*(1-Ft*Ft);yt.push(new L(A,Q,at)),Y.push([A,Q-.07,at])}St.push(yt)});let Z=new ne,pt=new en(new Yn(.05,8,6),new xe({color:"#ffd08a",toneMapped:!1}),Y.length),j=new en(new Yn(.16,10,8),new xe({color:"#ff9a3c",transparent:!0,opacity:.16,blending:sa,depthWrite:!1,toneMapped:!1}),Y.length);Y.forEach((A,yt)=>{Z.makeTranslation(A[0],A[1],A[2]),pt.setMatrixAt(yt,Z),j.setMatrixAt(yt,Z)}),j.renderOrder=2,Ct.add(pt,j);let lt=new Ms({color:"#262626"});St.forEach(A=>Ct.add(new Gr(new We().setFromPoints(A),lt)));let X=[[.3,0],[.31,.015],[.2,.2],[.075,.55],[.14,.85],[.37,1.07],[.37,1.1],[0,1.1]],ct=[];He.tables.forEach((A,yt)=>{let at=new Js(X.map(S=>new rt(S[0],S[1])),20).toNonIndexed(),Ft=at.attributes.position,Q=Ft.count,$t=new Float32Array(Q*3),Nt=it(Cm[yt%Cm.length]),Xt=Nt.clone().lerp(Gt,.6).multiplyScalar(.9),R=new te;for(let S=0;S<Q;S++)R.copy(Nt).lerp(Xt,Math.pow(Math.min(1,Ft.getY(S)/1.1),.7)),$t[S*3]=R.r,$t[S*3+1]=R.g,$t[S*3+2]=R.b;at.setAttribute("color",new Mn($t,3)),at.translate(A[0],0,A[1]),ct.push(at),mi.box(A[0]-.03,1.1,A[1]-.03,A[0]+.03,1.15,A[1]+.03,it("#ffcf7a"));for(let S=0;S<2+yt%2;S++){let z=S*2.1+yt;Be(wd(),ue(dh),A[0]+Math.cos(z)*.2,1.1,A[1]+Math.sin(z)*.2)}});{let A=ct.reduce((at,Ft)=>at+Ft.attributes.position.count,0),yt=new We;["position","color"].forEach(at=>{let Ft=new Float32Array(A*3),Q=0;ct.forEach($t=>{Ft.set($t.attributes[at].array,Q),Q+=$t.attributes[at].array.length}),yt.setAttribute(at,new Mn(Ft,3))}),Ct.add(new ye(yt,new xe({vertexColors:!0,toneMapped:!1})))}let ot=[],bt=He.solid.concat([[e,i,e+s,i+r],[W-.3,K-.3,W+nt+.3,K+gt+.3]],He.tables.map(A=>[A[0]-.45,A[1]-.45,A[0]+.45,A[1]+.45])),_t=(A,yt,at,Ft)=>A>t.x+.3&&A<t.x+t.w-.3&&yt>t.y+.3&&yt<t.y+t.h-.3&&!ot.some(Q=>(Q[0]-A)**2+(Q[1]-yt)**2<at*at)&&!(Ft?He.solid:bt).some(Q=>A>Q[0]-.22&&A<Q[2]+.22&&yt>Q[1]-.22&&yt<Q[3]+.22),Jt=(A,yt,at,Ft)=>{ot.push([A,yt]);let Q=ht()<(Ft===void 0?.8:Ft);return de(A,yt,at,!1,{eve:1,glass:Q,drink:ue(dh),arms:Q?[ht()<.5?.06:.28,ht()<.5?.2:1.1,.3,1.38]:ue(ar),yaw:(ht()-.5)*.6})};He.tables.forEach(A=>{let yt=2+Math.floor(ht()*3),at=ht()*6.28;for(let Ft=0;Ft<yt;Ft++){let Q=at+Ft*6.28/yt+(ht()-.5)*.4,$t=A[0]+Math.cos(Q)*.64,Nt=A[1]+Math.sin(Q)*.64;_t($t,Nt,.5,!0)&&Jt($t,Nt,ve(A[0]-$t,A[1]-Nt))}});let Bt=(A,yt,at,Ft,Q,$t)=>{let Nt=Math.hypot(at-A,Ft-yt),Xt=Math.floor(Nt/.62);for(let R=0;R<Xt;R++){if(ht()>.75)continue;let S=(R+.5)/Xt,z=A+(at-A)*S,ft=yt+(Ft-yt)*S;_t(z,ft,.5,!0)&&Jt(z,ft,ve(Q,$t)+(ht()-.5)*.5,.55)}};Bt(e+.2,i-.42,e+s-.2,i-.42,0,1),Bt(e+.2,i+r+.42,e+s-.2,i+r+.42,0,-1),Bt(e-.42,i+.2,e-.42,i+r-.2,1,0),Bt(e+s+.42,i+.2,e+s+.42,i+r-.2,-1,0);for(let A=0,yt=0;yt<(yn?8:15)&&A<900;A++){let at=t.x+.6+ht()*(t.w-1.2),Ft=t.y+.6+ht()*(t.h-1.2);if(at>W-.4||He.lanes.some(S=>Math.abs(Ft-S)<.5)||!_t(at,Ft,.9))continue;let Q=ht()*6.28,$t=at+Math.cos(Q)*.72,Nt=Ft+Math.sin(Q)*.72;if(He.lanes.some(S=>Math.abs(Nt-S)<.5)||!_t($t,Nt,.5))continue;Jt(at,Ft,ve($t-at,Nt-Ft)),Jt($t,Nt,ve(at-$t,Ft-Nt)),yt++;let Xt=(at+$t)/2-Math.sin(Q)*.62,R=(Ft+Nt)/2+Math.cos(Q)*.62;ht()<.45&&_t(Xt,R,.5)&&Jt(Xt,R,ve((at+$t)/2-Xt,(Ft+Nt)/2-R))}let le=[],_e=yn?10:18;for(let A=0;le.length<_e&&A<500;A++){let yt=W+.4+ht()*(nt-.8),at=K+.4+ht()*(gt-.8);if(le.some($t=>($t[0]-yt)**2+($t[1]-at)**2<.45))continue;le.push([yt,at]);let Ft=ht()<.3,Q={x:yt,z:at,rot:0,seat:!1,y0:.036,o:Sh(),arms:null,yaw:(ht()-.5)*.4,eve:1,glass:Ft,drink:ue(dh)};cr.push({p:Q,dance:{st:Ft?2:ht()<.45?0:1,rot:ve(1,(ht()-.5)*1.1),sw:.18+ht()*.35,ph:ht()*6.28,off:ht()*.1},ax:0,c:0,a:0,b:0,t:0,sp:0})}let Me=Sh();Object.assign(Me,{top:"#16181d",arm:"#16181d",fore:Me.skin,front:null,tie:null,staff:!0}),cr.push({p:{x:m+1.25,z:v,rot:ve(-1,0),seat:!1,y0:.45,o:Me,arms:null,yaw:0,eve:1},dance:{dj:1,rot:ve(-1,0),off:0},ax:0,c:0,a:0,b:0,t:0,sp:0}),wh(0,He.lanes[0],t.x+.8,e+s+.5,.7,{o:Is(!1),tray:!0,eve:1}),wh(0,He.lanes[1],t.x+.8,W+1.4,-.65,{o:Is(!0),tray:!0,eve:1})}function j1(n){let t=n.p,e=n.dance,i=rn?0:He.beat+e.off,s=i*Math.PI*2,r=.5+.5*Math.cos(s);if(e.dj){let o=Math.floor(i/8)%2;t.rot=e.rot+(rn?0:Math.sin(s/4)*.1),ls[0]=ls[1]=.08*r,cs[0]=cs[1]=-.2*r,Kn[0]=.62,$n[0]=1+.08*Math.sin(s*2),Kn[1]=o?2.25:.62+.1*Math.sin(s),$n[1]=o?2.35:1.05,Wo(t,-.025*r,ls,cs,Kn,$n);return}t.rot=e.rot+(rn?0:Math.sin(s/2+e.ph)*e.sw);let a=rn?0:Math.sin(s/2+e.ph);if(ls[0]=.12*r+.06*a,ls[1]=.12*r-.06*a,cs[0]=cs[1]=-.3*r,e.st===0){let o=Math.floor(i/4+e.ph)%2===0;Kn[0]=o?2.65+.18*Math.sin(s):.55+.3*a,$n[0]=o?.25:1.45,Kn[1]=o?2.65+.18*Math.sin(s+1.2):.55-.3*a,$n[1]=o?.25:1.45}else e.st===1?(Kn[0]=.5+.35*a,Kn[1]=.5-.35*a,$n[0]=$n[1]=1.5):(Kn[0]=.5+.35*a,$n[0]=1.4,Kn[1]=.3,$n[1]=1.38);Wo(t,-.05*r,ls,cs,Kn,$n)}function Q1(n){let t=ie.ctx;return ie.on&&t&&ie.dj&&t.state==="running"?Math.max(0,t.currentTime-ie.t0-(t.outputLatency||.03))*He.bpm/60:n/1e3*He.bpm/60}function Pm(n){let t=hn.lg,e=1024,i=688,s=n*Math.PI*2,r=.5+.5*Math.cos(s),a=40*Math.sin(n/16),o=t.createLinearGradient(0,0,e,i);o.addColorStop(0,`hsl(${235+a},78%,${16+r*9}%)`),o.addColorStop(1,`hsl(${285+a},74%,${13+r*7}%)`),t.fillStyle=o,t.fillRect(0,0,e,i);let l=n-Math.floor(n);t.strokeStyle=`rgba(255,255,255,${.32*(1-l)})`,t.lineWidth=10,t.beginPath(),t.arc(e/2,i*.38,130+l*520,0,7),t.stroke();let c=32,h=e/c;for(let u=0;u<c;u++){let d=.2+.5*Math.abs(Math.sin(n*1.7+u*.55))*(.5+.5*r)+.2*Math.abs(Math.sin(u*1.3+n*.4)),f=d*190;t.fillStyle=`hsl(${200+u*3.5+30*Math.sin(n/8)},90%,62%)`,t.fillRect(u*h+4,i-14-f,h-8,f)}pr(t,e/2,i*.33,170),t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",t.font=`700 66px ${kn}`,t.fillText("Cocktail evening",e/2,i*.6),t.font=`600 32px ${Li}`,t.fillStyle="rgba(255,255,255,.86)",t.fillText("Delhi 2027 \xB7 Bharat Mandapam",e/2,i*.6+58),hn.led.needsUpdate=!0}function Im(n){let t=hn.fg,e=10,i=12,s=32,r=Math.floor(n),a=Math.floor(n/16)%4,o=(e-1)/2,l=(i-1)/2;t.fillStyle="#050608",t.fillRect(0,0,e*s,i*s);for(let c=0;c<e;c++)for(let h=0;h<i;h++){let u=Math.hypot(c-o,h-l),d,f;if(a===0)d=(u*28+n*40)%360,f=22+34*Math.max(0,Math.cos(u*.9-n*Math.PI));else if(a===1){let p=(c+h+r)%2;d=p?285:215,f=p?55:16}else if(a===2)d=((c-h+r*2)*25%360+360)%360,f=((c-h+r)%4+4)%4===0?60:20;else{let p=No(c+","+h+","+r)%100;d=p*3.6,f=p<28?60:15}t.fillStyle=`hsl(${d},85%,${f}%)`,t.fillRect(c*s+2,h*s+2,s-4,s-4)}hn.fl.needsUpdate=!0}function tS(n){if(!Te||!hn.led)return;let t=He.beat=Q1(n);if(rn){hn.still||(hn.still=!0,Pm(0),Im(0),Lm(0,0));return}if(me.position.distanceTo(xh.set(34,2,41.5))>80)return;Lm(n/1e3,t),n-hn.last>50&&(hn.last=n,Pm(t));let e=Math.floor(t*2);e!==hn.q&&(hn.q=e,Im(t))}function Lm(n,t){let e=.5+.5*Math.cos(t*Math.PI*2);hn.heads.forEach((i,s)=>{let r=Math.PI+Math.sin(n*.55+s*1.3)*.75,a=.55+Math.sin(n*.8+s*2.1)*.28;xh.set(Math.sin(a)*Math.cos(r),-Math.cos(a),Math.sin(a)*Math.sin(r)),i.m.quaternion.setFromUnitVectors(Z1,xh);let o=Th[(Math.floor(t/8)+s)%Th.length];i.m.material.color.copy(o),i.m.material.opacity=.08+.08*e,i.sp&&(i.sp.color.copy(o),i.sp.target.position.copy(i.m.position).addScaledVector(xh,5),i.sp.target.updateMatrixWorld())})}var eS=[{t:"The cocktail evening",p:"In the evening the caf\xE9 in the middle of the hall becomes a cocktail bar, with a DJ, a dance floor and tall tables under string lights.",c:[17,15,57],g:[33,0,41.5]},{t:"The bar",p:"A lit bar wraps round the column, with a bartender on each of its four sides.",c:[26.2,2.3,45.6],g:[31.2,1.3,40.5]},{t:"The DJ",p:"The DJ plays from a riser at the end of the caf\xE9, under moving lights, with an LED wall behind. Turn the music on at the top left.",c:[33.6,2.6,47.2],g:[41.4,1.7,41.5]},{t:"The dance floor",p:"A lit floor in front of the DJ. Its tiles change colour with the beat.",c:[37.2,6.4,50.5],g:[37.2,.3,41.5]},{t:"Tall tables to meet at",p:"Exhibitors, speakers, delegates and buyers meet over a drink under the string lights.",c:[22.6,2.2,47.8],g:[27.2,1.1,41]},{t:"From the main avenue",p:"The caf\xE9 sits between the two main avenues, so guests walk in from either side of the hall.",c:[19.5,3.1,34.4],g:[31,1.1,41]},{t:"The floor at night",p:"The rest of the hall stays dim while the evening goes on. Tap Day, above the view, to see the floor during the show.",c:[44,60,96],g:[40,0,46]}],je=[],o0=[];function nS(){zn.forEach(t=>je.push([t.x,t.y,t.x+t.w,t.y+t.h])),dr.forEach(t=>{["room","plot"].includes(t.k)&&je.push([t.x,t.y,t.x+t.w,t.y+t.h]),["hall","vip","meet","service"].includes(t.k)&&(o0.push([t.x,t.y,t.x+t.w,t.y+t.h]),Go(t,.15,(e,i)=>{i||je.push(e)}))});let n=we.vip;Go({x:n.room[0],y:n.room[1],w:n.room[2],h:n.room[3],doors:[["S",n.room[0]+1.4,n.room[0]+2.4]]},.12,(t,e)=>{e||je.push(t)}),[n.bar,n.host,we.mz.desk,we.cafe.counter].forEach(t=>je.push([t[0],t[1],t[0]+t[2],t[1]+t[3]])),n0.forEach(t=>je.push(t)),we.mz.tables.forEach(t=>je.push([t[1]-.6,t[2]-.4,t[1]+.6,t[2]+.4])),(Te?He.tables:we.cafe.tables).forEach(t=>je.push([t[0]-.36,t[1]-.36,t[0]+.36,t[1]+.36])),Te&&He.solid.forEach(t=>je.push(t)),Object.values(we.halls).forEach(t=>{let[e,i,s,r]=t.stage;je.push([e,i,e+s,i+r]),t.back&&je.push([t.back[0],t.back[1],t.back[0]+t.back[2],t.back[1]+t.back[3]]),t.desk&&je.push([t.desk[0],t.desk[1],t.desk[0]+t.desk[2],t.desk[1]+t.desk[3]]),t.seats.forEach(a=>je.push([a[0]-.22,a[1]-.2,a[0]+.22,a[1]+.2]))}),["SPK","MEDIA","BOH"].forEach(t=>{let e=Ze[t];je.push([e.x+.3,e.y+.3,e.x+e.w-.3,e.y+3])}),we.columns.forEach(t=>je.push(t)),je.push([we.reg.x,we.reg.y,we.reg.x+we.reg.w,we.reg.y+we.reg.h]),je.push([-14.5,30.5,-14.2,50.5]),je.push([Ze.GOV.x,41.3,Ze.GOV.x+Ze.GOV.w,41.7])}var iS=(n,t)=>o0.some(e=>n>e[0]-.5&&n<e[2]+.5&&t>e[1]-.5&&t<e[3]+.5);function l0(n,t,e){for(let i of je)if(n>i[0]-e&&n<i[2]+e&&t>i[1]-e&&t<i[3]+e)return!0;return!1}function _a(n,t){return l0(n,t,.28)?!1:n>=.3&&Ci(n,t)&&Ci(n+.3,t)&&Ci(n,t+.3)&&Ci(n,t-.3)&&Ci(n-.3,t)||n>-16.3&&n<-3.3&&t>8.3&&t<71.7?!0:n>=-3.3&&n<.3?we.foyerDoors.some(e=>t>e[0]+.3&&t<e[1]-.3):!1}function sS(){let n=new xe({visible:!1}),t=new $e(1,1,1),e=new en(t,n,zn.length),i=new ne;zn.forEach((a,o)=>{i.makeScale(a.w,3,a.h),i.setPosition(a.x+a.w/2,1.5,a.y+a.h/2),e.setMatrixAt(o,i)}),e.computeBoundingSphere(),e.computeBoundingBox(),Ct.add(e),Ld.push(e);let s=dr.filter(a=>!["plot","room"].includes(a.k)),r=new en(t,n,s.length);s.forEach((a,o)=>{let l=a.k==="hall"?4:2.5;i.makeScale(a.w,l,a.h),i.setPosition(a.x+a.w/2,l/2,a.y+a.h/2),r.setMatrixAt(o,i)}),r.userData.list=s,r.computeBoundingSphere(),r.computeBoundingBox(),Ct.add(r),Dd.push(r)}function gd(n,t,e,i,s,r){let o=`700 52px ${kn}`,[l,c]=Xe(8,8);c.font=o;let h=c.measureText(n).width,u=30,d=t?84:0,f=Math.ceil(h+u*2+d),[p,y]=Xe(f,96);y.fillStyle="rgba(255,255,255,.95)",zo(y,2,2,f-4,92,18),y.fill(),y.strokeStyle=t?"#1A237E":"rgba(20,22,27,.18)",y.lineWidth=t?5:3,zo(y,2,2,f-4,92,18),y.stroke(),t&&(y.fillStyle="#C84F00",y.beginPath(),y.arc(u+30,96/2,32,0,7),y.fill(),y.fillStyle="#fff",y.font=`800 44px ${kn}`,y.textAlign="center",y.textBaseline="middle",y.fillText(String(t),u+30,96/2+2)),y.fillStyle="#14161b",y.font=o,y.textAlign="left",y.textBaseline="middle",y.fillText(n,u+d,96/2+3);let g=new Za(new Hr({map:un(p),transparent:!0,depthWrite:!1}));g.userData.base=[f/96*r,r],g.position.set(e,s,i),g.renderOrder=5,Ct.add(g),Ud.push(g)}function rS(){we.banners.forEach(n=>gd(n[0],0,n[1],n[2],6.4,.85)),dr.filter(n=>n.no).forEach(n=>gd(n.n,n.no,n.x+n.w/2,n.y+n.h/2,7.2,1.15)),gd("Registration",0,-12.3,40.5,4.8,.8)}function aS(){let n=me.position.distanceTo(ke),t=Yi(n/45,.9,2.4),e=me.position.y<3;Ud.forEach(i=>{let s=e?.5:t;i.scale.set(i.userData.base[0]*s,i.userData.base[1]*s,1)})}var us,ya,jn,hs,Wi=null,Nn=null,Pi=null;function oS(){let n=new $e(1,1,1);us=new ye(n,new xe({color:"#C84F00",transparent:!0,opacity:.16,depthWrite:!1})),ya=new Vr(new Yr(n),new Ms({color:"#C84F00"})),hs=new Vr(new Yr(n),new Ms({color:"#ffffff"})),jn=new Oi;let t=new ye(new qr(.45,1.1,20),new ge({color:"#C84F00",emissive:"#7a2c00",roughness:.4}));t.rotation.x=Math.PI,jn.add(t);let e=new ye(new Yn(.5,20,14),t.material);e.position.y=.75,jn.add(e),[us,ya,hs,jn].forEach(i=>{i.visible=!1,Ct.add(i)})}function va(n,t,e,i,s,r){n.position.set(t+i/2,r/2,e+s/2),n.scale.set(i+.08,r,s+.08),n.visible=!0}function c0(){It("cap-t").textContent="Explore",It("cap-p").textContent=Ah?"Drag to turn, pinch to zoom, two fingers to move. Tap a booth for its details.":"Drag to turn, scroll to zoom, right-drag to move. Click a booth for its details."}function Uo(n){if(Nn=n===Nn?null:n,Wi&&(Ct.remove(Wi),Wi.dispose(),Wi=null),document.querySelectorAll("#chips button, #plegend button").forEach(s=>s.setAttribute("aria-pressed",s.dataset.k===Nn?"true":"false")),!Nn){Fo(),Ae==="explore"&&c0();return}let t=h0(Nn),e=zn.filter(s=>t?s.pv===t:s.p===Nn);if(!Ct||ko){Fo();return}Wi=new en(new $e(1,1,1),new xe({color:t?"#C84F00":an[Nn].color,transparent:!0,opacity:.3,depthWrite:!1}),e.length);let i=new ne;if(e.forEach((s,r)=>{i.makeScale(s.w-.1,3.4,s.h-.1),i.setPosition(s.x+s.w/2,1.7,s.y+s.h/2),Wi.setMatrixAt(r,i)}),Ct.add(Wi),Fo(),Ae!=="plan"){if(gi("explore",!0),t){let s=e.map(u=>u.x+u.w/2),r=e.map(u=>u.y+u.h/2),a=Math.min(...s),o=Math.max(...s),l=Math.min(...r),c=Math.max(...r),h=Math.max(o-a,c-l);ci([(a+o)/2-4,14+h*.75,c+10+h*.45],[(a+o)/2,0,(l+c)/2])}else ci([44,78,96],[44,0,40]);It("cap-t").textContent=t||"Every "+an[Nn].name,It("cap-p").textContent=(t?"Every booth in this area is highlighted. ":"Highlighted on the floor. ")+"Tap one to see where it is and how to apply."}}function h0(n){return n&&n.startsWith("pv:")?n.slice(3):""}var Td=[...new Set(zn.map(n=>n.pv))],nn={built:!1,zoom:1,svg:null,moved:!1},lS={hall:["#1A237E","#fff"],vip:["#b8902f","#fff"],meet:["#0E6F68","#fff"],govt:["#f6e7d3","#5a3200"],cafe:["#c9a77e","#3a2411"],service:["#c9ccd3","#2b2e35"],foyer:["#2f6b47","#fff"],room:["#d9cdb8","#3a2f1c"],plot:["#fbf3e8","#8a4a00"]};function u0(){if(nn.built)return;nn.built=!0;let n=(c,h,u,d,f,p)=>'<rect x="'+c+'" y="'+h+'" width="'+u+'" height="'+d+'" fill="'+f+'"'+(p||"")+"/>",t=(c,h,u,d,f,p)=>'<text x="'+c+'" y="'+h+'" font-size="'+d.toFixed(2)+'" fill="'+f+'" font-weight="700" text-anchor="middle" dominant-baseline="central"'+(p||"")+">"+Je(u)+"</text>",e='<svg id="plansvg" xmlns="http://www.w3.org/2000/svg" viewBox="-18 0 112 82" role="group" aria-label="Floor plan of the exhibition. Tap a booth or a room for its details.">';e+='<rect x="-16.6" y="8" width="13.6" height="64" rx=".4" style="fill:var(--pl-foyer)"/>',e+='<polygon points="'+we.outline.map(c=>c[0]+","+c[1]).join(" ")+'" style="fill:var(--pl-floor);stroke:var(--pl-wall)" stroke-width=".4" stroke-linejoin="round"/>',e+='<text x="-9.8" y="10.2" font-size="1.1" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Foyer</text>',dr.forEach(c=>{let h=lS[c.k]||["#d5d8e0","#14161b"],u=c.k==="plot",d=we.halls[c.id];e+='<g class="pz" data-z="'+c.id+'" tabindex="0" role="button" aria-label="'+Je(c.n)+'">'+n(c.x,c.y,c.w,c.h,h[0],' rx=".25" stroke="'+(u?"#c9a06a":"rgba(0,0,0,.25)")+'" stroke-width=".08"'+(u?' stroke-dasharray=".4 .25"':"")),d&&(e+=n(d.stage[0],d.stage[1],d.stage[2],d.stage[3],"rgba(255,255,255,.92)",' rx=".15"')+t(d.stage[0]+d.stage[2]/2,d.stage[1]+d.stage[3]/2,"Stage",.7,"#1A237E"));let f=c.h>c.w*1.6,p=f?c.h:c.w,y=f?c.w:c.h,g=u?.8:Math.min(1.2,p*.9/(c.n.length*.56),y*.4),m=c.x+c.w/2,x=c.y+c.h/2+(c.k==="govt"?-5:0);g>=.34&&c.k!=="govt"&&(c.no&&(e+='<circle cx="'+m+'" cy="'+(x-1.45)+'" r=".85" fill="#C84F00"/>'+t(m,x-1.45,c.no,1.05,"#fff")),e+=t(m,x+(c.no?.15:0),c.n,g,h[1],f?' transform="rotate(-90 '+m+" "+x+')"':"")),e+="</g>"});let i=Ze.GOV;i&&(e+=t(i.x+i.w/2,i.y+i.h/2,i.n,.78,"#5a3200",' pointer-events="none" paint-order="stroke" stroke="#fbf3e8" stroke-width=".22"')),we.columns.forEach(c=>{e+=n(c[0],c[1],c[2]-c[0],c[3]-c[1],"#6f747d")}),zn.forEach(c=>{let h=an[c.p],u=c.status==="confirmed",d=c.status==="held";e+='<g class="pb" data-b="'+c.c+'" data-k="'+c.p+'" tabindex="0" role="button" aria-label="'+Je(c.c+", "+h.name+(u?", booked":""))+'">'+n(c.x+.05,c.y+.05,c.w-.1,c.h-.1,u?"#a3a8b3":h.color,' rx=".12"'+(d?' stroke="#14161b" stroke-width=".1" stroke-dasharray=".3 .2"':""))+t(c.x+c.w/2,c.y+c.h/2,c.c,c.p==="mega"?1.1:Math.min(c.w,c.h)<2?.36:.52,h.light||u?"#14161b":"#fff")+"</g>"}),we.foyerDoors.forEach(c=>{let h=(c[0]+c[1])/2;e+='<path d="M-4.9 '+(h-.55)+"L-3.5 "+h+"L-4.9 "+(h+.55)+'z" fill="#C84F00"/>'}),[24,56].forEach(c=>{e+='<text x="-7.4" y="'+c+'" font-size=".95" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Entry</text>'}),e+="</svg>";let s=It("planin"),r=It("plan");s.innerHTML=e,nn.svg=s.firstChild;let a=c=>{let h=c.closest&&c.closest("[data-b],[data-z]");h&&(h.dataset.b?hr(Di[h.dataset.b],!1):Hd(Ze[h.dataset.z],!1))};s.addEventListener("click",c=>{nn.moved||a(c.target)}),s.addEventListener("keydown",c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),a(c.target))});let o=null;r.addEventListener("pointerdown",c=>{c.pointerType!=="mouse"||c.button||(o=[c.clientX,c.clientY,r.scrollLeft,r.scrollTop],nn.moved=!1)}),r.addEventListener("pointermove",c=>{if(!o)return;let h=c.clientX-o[0],u=c.clientY-o[1];Math.abs(h)+Math.abs(u)>5&&(nn.moved=!0),r.scrollLeft=o[2]-h,r.scrollTop=o[3]-u}),window.addEventListener("pointerup",()=>{o&&(o=null,setTimeout(()=>{nn.moved=!1},0))}),r.addEventListener("wheel",c=>{!c.ctrlKey&&!c.metaKey||(c.preventDefault(),pa(nn.zoom*(c.deltaY<0?1.2:1/1.2),c))},{passive:!1}),It("pz-in").onclick=()=>pa(nn.zoom*1.5),It("pz-out").onclick=()=>pa(nn.zoom/1.5),It("pz-fit").onclick=()=>pa(1),It("plegend").innerHTML=["pod","sbo","exp","inn","ent","acc","flag","mega"].map(c=>'<button type="button" data-k="'+c+'" aria-pressed="'+(c===Nn)+'"><i style="background:'+an[c].color+'"></i>'+Je(an[c].name)+"</button>").join(""),It("plegend").addEventListener("click",c=>{let h=c.target.closest("button");h&&Uo(h.dataset.k)});let l=Math.min(r.clientWidth-20,(r.clientHeight-20)*112/82);pa(yn?Yi((r.clientHeight-20)/(l*82/112),1,2.4):1),r.scrollLeft=0}function pa(n,t){let e=It("plan"),i=nn.svg;if(!i)return;n=Yi(n,1,7);let s=Math.max(200,Math.min(e.clientWidth-20,(e.clientHeight-20)*112/82)),r=e.getBoundingClientRect(),a=t?t.clientX-r.left:e.clientWidth/2,o=t?t.clientY-r.top:e.clientHeight/2,l=i.getBoundingClientRect(),c=l.width?(a-(l.left-r.left))/l.width:.5,h=l.height?(o-(l.top-r.top))/l.height:.5;nn.zoom=n,i.style.width=Math.round(s*n)+"px",i.style.height=Math.round(s*n*82/112)+"px";let u=i.getBoundingClientRect();e.scrollLeft+=u.left-r.left+c*u.width-a,e.scrollTop+=u.top-r.top+h*u.height-o,It("pz-out").disabled=n<=1,It("pz-in").disabled=n>=7}function d0(n,t){if(!nn.svg)return;pa(Math.max(nn.zoom,2.6));let e=It("plan"),i=nn.svg.getBoundingClientRect(),s=e.getBoundingClientRect();e.scrollLeft+=i.left-s.left+(n+18)/112*i.width-e.clientWidth/2,e.scrollTop+=i.top-s.top+t/82*i.height-e.clientHeight/2}function Yo(){if(!nn.svg||(nn.svg.querySelectorAll(".on").forEach(t=>t.classList.remove("on")),!Pi))return;let n=nn.svg.querySelector(Pi.type==="b"?'[data-b="'+Pi.b.c+'"]':'[data-z="'+Pi.z.id+'"]');n&&n.classList.add("on")}function Fo(){if(!nn.svg)return;let n=h0(Nn);nn.svg.querySelectorAll(".pb").forEach(t=>t.classList.toggle("dim",!!Nn&&(n?Di[t.dataset.b].pv!==n:t.dataset.k!==Nn)))}var Ma={},Xo=[],fi=null,cS=0;function f0(){fi=new mn(46,4/3,.1,300),Xo=["pod","sbo","exp","inn","ent","acc","flag","mega"].map(n=>{let t=zn.filter(e=>e.p===n&&!e.col&&e.status!=="confirmed"&&e.status!=="held");return t.sort((e,i)=>i.o-e.o||e.ph-i.ph),{k:n,b:t[0]||zn.find(e=>e.p===n)}}).filter(n=>n.b)}function hS(){let n=Xo.shift();if(!n)return;let t=Ad(n,560,420,.84);if(!t){Xo=[];return}Ma[n.k]=t,document.querySelectorAll('img[data-smp="'+n.k+'"]').forEach(e=>{e.src=Ma[n.k]})}function Ad(n,t,e,i){if(fi||f0(),n.view)fi.position.set(n.view[0][0],n.view[0][1],n.view[0][2]),fi.lookAt(n.view[1][0],n.view[1][1],n.view[1][2]);else{let f=n.b,p=f.p==="mega",y=Ii[f.fr],g=f.x+f.w/2,m=f.y+f.h/2,x=y[0]?f.h:f.w,b=[y[2],0,-y[0]],M=T=>T[0]>0?"E":T[0]<0?"W":T[2]>0?"S":"N";if(!f.op.includes(M(b))&&f.op.includes(M([-b[0],0,-b[2]]))&&(b=[-b[0],0,-b[2]]),p){let T=Ii[f.isl?"W":f.fr];fi.position.set(Math.max(1,g+T[0]*7.2+T[2]*8),7.6,m+T[2]*7.2+Math.abs(T[0])*8),fi.lookAt(g,1.8,m)}else{let T=Math.max(4.4,x*1.5+1.7)*(n.dk||1);fi.position.set(g+y[0]*T*.87+b[0]*T*.5,3.15+x*.12,m+y[2]*T*.87+b[2]*T*.5),fi.lookAt(g,1.25,m)}}let s=t>Ue.domElement.width,r=s?[Ue.domElement.width,Ue.domElement.height,Ue.getPixelRatio()]:null;s&&(Ue.setPixelRatio(1),Ue.setSize(t,e,!1));let a=Ue.domElement,o=a.width/a.height;fi.aspect=o,fi.fov=o>=4/3?46:2*Math.atan(Math.tan(23*Math.PI/180)*(4/3)/o)*180/Math.PI,fi.updateProjectionMatrix();let l=[us,ya,jn,hs,Wi].concat(Ud).filter(f=>f&&f.visible);l.forEach(f=>{f.visible=!1}),Ue.render(Ct,fi),l.forEach(f=>{f.visible=!0});let[c,h]=Xe(t,e),u=a.width,d=a.height;o>t/e?u=d*t/e:d=u*e/t,h.drawImage(a,(a.width-u)/2,(a.height-d)/2,u,d,0,0,t,e),s&&(Ue.setPixelRatio(r[2]),Ue.setSize(r[0]/r[2],r[1]/r[2],!1));try{return c.toDataURL("image/jpeg",i||.84)}catch{return""}}var ie={ctx:null,on:!1,out:null,bus:null,timer:0,i:0},Dm=[[130.81,196,329.63,392,587.33],[110,164.81,261.63,392,493.88],[87.31,174.61,261.63,329.63,440],[98,146.83,293.66,392,493.88]];function p0(){if(!ie.on)return;let n=ie.ctx,t=n.currentTime;Dm[ie.i++%Dm.length].forEach((e,i)=>{let s=n.createOscillator(),r=n.createGain();s.type=i<2?"sine":"triangle",s.frequency.value=e,s.detune.value=i%2?4:-4,r.gain.setValueAtTime(0,t),r.gain.linearRampToValueAtTime(i<2?.16:.06,t+3),r.gain.linearRampToValueAtTime(0,t+9.5),s.connect(r),r.connect(ie.bus),s.start(t),s.stop(t+10)}),ie.timer=setTimeout(p0,7e3)}var En={noise:null,timer:0,step:0,next:0},uS=[110,87.31,130.81,98],Nm=[[220,261.63,329.63],[174.61,220,261.63],[196,261.63,329.63],[196,246.94,293.66]],Um=[0,3,6,8,11,14];function dS(){let n=ie.ctx;if(ie.dj)return;let t=n.createDynamicsCompressor();t.threshold.value=-16,t.ratio.value=4,t.attack.value=.004,t.release.value=.2;let e=ie.dj=n.createGain();e.gain.value=.8,e.connect(t),t.connect(ie.out);let i=ie.pad=n.createGain(),s=n.createBiquadFilter();i.gain.value=1,s.type="lowpass",s.frequency.value=1400,s.Q.value=.6,i.connect(s),s.connect(e);let r=n.createDelay(1),a=n.createGain(),o=ie.echo=n.createGain();r.delayTime.value=60/He.bpm*.75,a.gain.value=.3,o.gain.value=.5,o.connect(r),r.connect(a),a.connect(r),r.connect(e);let l=n.createBuffer(1,n.sampleRate,n.sampleRate),c=l.getChannelData(0);for(let h=0;h<c.length;h++)c[h]=Math.random()*2-1;En.noise=l}function fS(n){let t=ie.ctx,e=t.createOscillator(),i=t.createGain();e.frequency.setValueAtTime(150,n),e.frequency.exponentialRampToValueAtTime(46,n+.12),i.gain.setValueAtTime(.9,n),i.gain.exponentialRampToValueAtTime(.001,n+.36),e.connect(i),i.connect(ie.dj),e.start(n),e.stop(n+.4)}function fh(n,t,e,i,s,r){let a=ie.ctx,o=a.createBufferSource(),l=a.createBiquadFilter(),c=a.createGain();o.buffer=En.noise,l.type=i,l.frequency.value=s,l.Q.value=r||.7,c.gain.setValueAtTime(e,n),c.gain.exponentialRampToValueAtTime(.001,n+t),o.connect(l),l.connect(c),c.connect(ie.dj),o.start(n,Math.random()*.5),o.stop(n+t+.02)}function _d(n,t,e,i,s,r,a){let o=ie.ctx,l=o.createOscillator(),c=o.createGain();l.type=s,l.frequency.value=t,c.gain.setValueAtTime(0,n),c.gain.linearRampToValueAtTime(i,n+.01),c.gain.exponentialRampToValueAtTime(.001,n+e);let h=l;if(a){let u=o.createBiquadFilter();u.type="lowpass",u.frequency.value=a,l.connect(u),h=u}h.connect(c),c.connect(r||ie.dj),l.start(n),l.stop(n+e+.05)}function pS(n,t){let e=n%16,i=Math.floor(n/16),s=i%32,r=i%4,a=60/He.bpm,o=s<24||s>=28,l=s>=4,c=s>=16;if(o&&e%4===0&&fS(t),l&&o&&(e===4||e===12)&&(fh(t,.16,.32,"bandpass",1400,.9),fh(t+.012,.12,.2,"bandpass",1700,.9)),e%4===2?fh(t,.13,s<24||s>=28?.09:.05,"highpass",6500):e%2===1&&fh(t,.035,.045,"highpass",8500),o&&e%4===2&&_d(t,uS[r],.2,.2,"sawtooth",null,520),l&&e===0&&Nm[r].forEach(h=>[-6,6].forEach(u=>{let d=ie.ctx,f=d.createOscillator(),p=d.createGain();f.type="sawtooth",f.frequency.value=h,f.detune.value=u,p.gain.setValueAtTime(0,t),p.gain.linearRampToValueAtTime(.028,t+.25),p.gain.setValueAtTime(.028,t+a*3.6),p.gain.linearRampToValueAtTime(0,t+a*4),f.connect(p),p.connect(ie.pad),f.start(t),f.stop(t+a*4+.05)})),l&&o&&e%4===0){let h=ie.pad.gain;h.setValueAtTime(.25,t),h.linearRampToValueAtTime(1,t+a*.55)}if(c&&Um.includes(e)){let h=Nm[r],u=h[(Um.indexOf(e)+i)%h.length]*2;_d(t,u,.16,.05,"triangle",ie.echo),_d(t,u,.16,.04,"triangle")}}function Fm(){let n=ie.ctx,t=60/He.bpm/4;if(!(!n||n.state!=="running")){for(;En.next<n.currentTime;)En.next+=t,En.step++;for(;En.next<n.currentTime+.12;)pS(En.step,En.next),En.step++,En.next+=t}}function mS(){dS(),En.step=0,En.next=ie.ctx.currentTime+.1,ie.t0=En.next,clearInterval(En.timer),En.timer=setInterval(Fm,25),Fm()}function gS(n){let t=window.AudioContext||window.webkitAudioContext,e=It("snd");if(!t){e.hidden=!0;return}if(n&&!ie.ctx){let r=ie.ctx=new t,a=ie.out=r.createGain(),o=ie.bus=r.createBiquadFilter(),l=r.createDelay(1),c=r.createGain();a.gain.value=0,o.type="lowpass",o.frequency.value=1300,o.Q.value=.3,l.delayTime.value=.42,c.gain.value=.3,o.connect(a),o.connect(l),l.connect(c),c.connect(l),l.connect(a),a.connect(r.destination)}if(ie.on=n,clearTimeout(ie.timer),clearInterval(En.timer),e.setAttribute("aria-pressed",n?"true":"false"),e.textContent=(Te?"DJ music ":"Music ")+(n?"on":"off"),!ie.ctx)return;let i=ie.out.gain,s=ie.ctx.currentTime;i.cancelScheduledValues(s),i.setValueAtTime(i.value,s),n?(Bn("music"),ie.ctx.resume(),i.linearRampToValueAtTime(Te?.55:.5,s+(Te?.4:1.5)),Te?mS():p0()):(i.linearRampToValueAtTime(0,s+.6),setTimeout(()=>{ie.on||ie.ctx.suspend()},900))}It("snd").onclick=()=>gS(!ie.on);document.addEventListener("visibilitychange",()=>{ie.on&&ie.ctx&&(document.hidden?ie.ctx.suspend():ie.ctx.resume())});var kd=It("panel"),zd=It("pbody"),Oo={pod:"startup-pod",sbo:"startup-booth",exp:"explorer-booth",inn:"innovator-booth",ent:"enterprise-booth",acc:"accelerator-booth",flag:"flagship-pavilion",mega:"mega-pavilion"};function Om(n){return Oo[n.p]?Wm+"/images/booths/"+Oo[n.p]+"-2d.svg":""}function _S(n){return Wm+"/delhi-exhibit?booth="+encodeURIComponent(an[n.p].name)+"&source=3d#apply"}function xS(n){return n.o===4?"Island, open on all 4 sides":n.o===3?"Open on 3 sides":n.o===2?"Corner, open on 2 sides":"Open on 1 side"}function hr(n,t){Pi&&Pi.type==="b"&&Pi.b===n||(Bn("booth"),Bn("booth_"+n.p)),Pi={type:"b",b:n};let e=an[n.p],i=n.status==="confirmed",s=n.status==="held",r=i?"Booked"+(n.company?" by "+n.company:""):s?"Not available just now":"Available";zd.innerHTML='<div class="p-code">'+Je(n.c)+'</div><div class="p-kind"><i style="background:'+e.color+'"></i>'+Je(e.name)+"</div>"+(Ma[n.p]?'<img class="p-img" width="560" height="420" alt="A sample '+Je(e.name)+' as built in the 3D model" src="'+Ma[n.p]+'">':"")+"<dl><dt>Size</dt><dd>"+Zm(n.w,n.h)+"</dd><dt>Frontage</dt><dd>"+xS(n)+"</dd><dt>Area</dt><dd>"+Je(n.pv)+"</dd><dt>Includes</dt><dd>"+(e.kit?Je(e.kit)+", ":"")+e.passes+" exhibitor pass"+(e.passes>1?"es":"")+(e.tk?", "+Je(e.tk):e.talk?", a "+e.talk+"-minute Innovation Talk":"")+"</dd>"+(Xm?"<dt>Price</dt><dd>"+Ym(e.price)+" + GST</dd>":"")+'<dt>Status</dt><dd class="'+(i||s?"st-x":"st-ok")+'">'+Je(r)+"</dd></dl>"+(n.col?'<p class="p-note">A 1.2 m column stands at the back of this booth.</p>':"")+(Om(n)?'<p class="p-note"><a target="_blank" rel="noopener" href="'+Je(Om(n))+'">See the plan with sizes</a></p>':"")+(i?"":'<a class="btn" target="_blank" rel="noopener" href="'+Je(_S(n))+'">Apply for this size</a>')+'<div class="p-row">'+(ko?"":'<button type="button" id="p-walk">'+(Ae==="plan"?"See it in 3D":"Walk to it")+"</button>")+`<button type="button" id="p-copy">Copy link</button></div><p class="p-hint">You book a booth size. Booth numbers and places are fixed with the venue's final layout and can change until then. We review every application and reply within 2 working days.</p>`,kd.hidden=!1,It("p-walk")&&(It("p-walk").onclick=()=>{Ae==="plan"?(gi("explore",!0,!0),Bm(n),hr(n,!1)):x0(n)}),It("p-copy").onclick=a=>g0(n.c,a.currentTarget),us&&(va(us,n.x,n.y,n.w,n.h,3.1),va(ya,n.x,n.y,n.w,n.h,3.1),jn.visible=!0,jn.position.set(n.x+n.w/2,n.p==="mega"?6.6:4.4,n.y+n.h/2)),Gd(n.c),Yo(),t&&(Ae==="plan"?d0(n.x+n.w/2,n.y+n.h/2):Bm(n))}function Hd(n,t){Pi={type:"z",z:n},zd.innerHTML='<div class="p-code">'+Je(n.n)+'</div><div class="p-kind">'+(n.no?'<b class="no">'+n.no+"</b>Conference hall "+n.no+" of 4":"")+(n.cap?(n.no?", ":"")+Je(n.cap):"")+"</div><dl><dt>Size</dt><dd>"+Zm(n.w,n.h)+"</dd></dl><p>"+Je(n.d)+'</p><div class="p-row"><button type="button" id="p-copy">Copy link</button></div>',kd.hidden=!1,It("p-copy").onclick=e=>g0(n.id,e.currentTarget),us&&(va(us,n.x,n.y,n.w,n.h,n.k==="hall"?4.2:3.3),va(ya,n.x,n.y,n.w,n.h,n.k==="hall"?4.2:3.3),jn.visible=!1),Gd(n.id),Yo(),t&&Ae==="plan"?d0(n.x+n.w/2,n.y+n.h/2):t&&ci([n.x+n.w/2,16,n.y+n.h+12],[n.x+n.w/2,0,n.y+n.h/2])}function m0(){kd.hidden=!0,Pi=null,us&&(us.visible=ya.visible=jn.visible=!1),Gd(""),Yo()}document.addEventListener("click",n=>{let t=n.target.closest&&n.target.closest('a[href*="delhi-exhibit"]');t&&(Bn(zd.contains(t)?"apply":"apply_page"),Zo())});It("pclose").onclick=m0;function Gd(n){try{history.replaceState(null,"",n?"#"+n:location.pathname+location.search)}catch{}}async function g0(n,t){let e=(qo?location.origin+location.pathname:location.href.split("#")[0])+"#"+n;try{await navigator.clipboard.writeText(e),t.textContent="Link copied",Bn("copy")}catch{t.textContent="Copy failed"}setTimeout(()=>{t.textContent="Copy link"},2200)}var Ae="tour",Un=null,xn={yaw:0,pitch:0},yS=n=>n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2;function ci(n,t,e,i){let s=me.position.clone(),r=ke.clone(),a=new L(...n),o=new L(...t),l=s.distanceTo(a);if(rn||l<.05){me.position.copy(a),ke.copy(o),me.lookAt(ke),e&&e();return}let c=s.clone().lerp(a,.5);Math.min(s.y,a.y)<5&&l>12&&(c.y=Math.max(c.y,Math.min(32,9+l*.3))),Un={c:new Jr([s,c,a]),a:r,b:o,s:performance.now(),d:i||Yi(l/13,1.6,5)*1e3,done:e},Fn.enabled=!1}function vS(n){if(!Un)return;let t=Yi((n-Un.s)/Un.d,0,1),e=yS(t);if(me.position.copy(Un.c.getPoint(e)),ke.lerpVectors(Un.a,Un.b,e),me.lookAt(ke),t>=1){let i=Un;Un=null,Ae==="explore"&&(Fn.target.copy(ke),Fn.enabled=!0),Ae==="walk"&&_0(),i.done&&i.done()}}function _0(){let n=ke.clone().sub(me.position);xn.yaw=Math.atan2(n.z,n.x),xn.pitch=Math.atan2(n.y,Math.hypot(n.x,n.z))}var Ns=[{t:"Delhi 2027 at Bharat Mandapam",p:"One first-floor hall: booths of every size, four conference halls, a VIP Lounge and a Meeting Zone. 28 and 29 July 2027.",c:[16,58,103],g:[44,0,47]},{t:"Registration in the foyer",p:"Ten counters face the doors into the hall. Visitors collect their badges here, and volunteers scan each pass at the doors.",c:[-4.5,3.6,49],g:[-13,1.6,38]},{t:"Mega Pavilions face the doors",p:"The first thing every visitor sees: a Mega Pavilion, 7.7 \xD7 7 m, open on all four sides, at each entrance.",c:[1.2,qi,21.5],g:[9,1.9,27.5]},{t:"Government AI Showcase",p:"Six government plots sit between the two entrances, on the path of everyone who walks in.",c:[1,9,52],g:[12.5,0,41.5]},{t:"The main avenue",p:"Two main avenues run the length of the hall. Every conference hall opens onto one, so each session\u2019s crowd walks past the booths.",c:[1,qi,34.5],g:[40,1.7,34.5]},{t:"Homi J. Bhabha Hall",p:"Conference hall 1, the main hall: keynotes and panels on a 14 m stage with an LED wall.",c:[34.5,14,41],g:[34.5,0,22]},{t:"VIP Lounge",p:"For VIP Pass holders, hosted buyers and speakers, one aisle from the main hall\u2019s backstage.",c:[65,11,33],g:[54,0,23]},{t:"Meeting Zone",p:"Ten tables of four for one-to-one meetings booked ahead, beside the main hall.",c:[36,10,20],g:[36,0,8]},{t:"Aryabhata Theatre and the caf\xE9",p:"Conference hall 4 stands in the middle of the floor, next to the caf\xE9, so visitors pass it all day.",c:[44,10,53],g:[47,0,41]},{t:"Startup Pavilion",p:"Two ways in for a startup: a walled Startup Booth, 1.5 \xD7 1.5 m, or an open Startup Pod with a branded panel, a screen, a desk and two stools.",c:[55,6.5,70.5],g:[60,0,60]},{t:"Global Pavilion",p:"Rows of booths for companies and delegations from outside India, off the second avenue.",c:[34.5,11,48],g:[34.5,0,60]},{t:"Kalam and Raman theatres",p:"Conference halls 2 and 3, at the curved end. Cloud, Compute & Chips sits between them.",c:[64,14,41.5],g:[79,0,41.5]},{t:"Generative AI & Agents",p:"Innovator, Enterprise and Explorer booths between the VIP Lounge and Kalam Theatre.",c:[66.5,8,37],g:[66.5,0,23]},{t:"Choose your booth",p:"Tap any booth to see its size, what it includes and how to apply. Or walk the floor yourself.",c:[44,72,100],g:[44,0,47]}];Te&&Ns.splice(0,Ns.length,...eS);var ae={i:0,playing:!rn,until:1/0,arrived:0,base:null};function ur(n,t){ae.i=Yi(n,0,Ns.length-1);let e=Ns[ae.i];It("cap-n").textContent=ae.i+1+" / "+Ns.length,It("cap-t").textContent=e.t,It("cap-p").textContent=e.p,ae.until=1/0,ae.base=null,Xi.hidden=!0,hs&&(hs.visible=!1);let i=()=>{ae.arrived=performance.now(),ae.until=ae.arrived+(ae.i===0?5200:6800),ae.base=me.position.clone()};t?(me.position.set(...e.c),ke.set(...e.g),me.lookAt(ke),i()):ci(e.c,e.g,i),Fs()}function MS(n){if(!(Un||!ae.base)){if(!rn){let t=Math.sin((n-ae.arrived)/5200)*.06,e=ae.base.clone().sub(ke);e.applyAxisAngle(new L(0,1,0),t),me.position.copy(ke).add(e),me.lookAt(ke)}ae.playing&&n>ae.until&&(ae.i<Ns.length-1?ur(ae.i+1):(ae.playing=!1,Fs(),Bn("tour_end")))}}function Fs(){let n=It("cap-play");n.textContent=ae.playing?"Pause":ae.i>=Ns.length-1?"Replay":"Play",n.setAttribute("aria-pressed",ae.playing?"true":"false")}function gi(n,t,e){if(n===Ae&&!t)return;let i=Ae;if(Ae=n,["tour","explore","walk","plan"].forEach(s=>It("m-"+s).setAttribute("aria-pressed",s===n?"true":"false")),sn.dataset.mode=n,["plan","ptools","plegend"].forEach(s=>{It(s).hidden=n!=="plan"}),n==="plan"){Fn&&(Fn.enabled=!1),ae.playing=!1,ae.base=null,Fs(),Xi.hidden=!0,u0(),Yo(),Fo();return}if(Fn.enabled=n==="explore"&&!Un,n!=="tour"&&(ae.playing=!1,ae.base=null,Fs()),n==="tour"){It("cap").classList.remove("hint"),ae.playing=!rn,ur(ae.i);return}if(It("cap").classList.add("hint"),n==="explore"&&(It("cap-n").textContent="",t||c0(),Fn.target.copy(ke),me.position.y<4&&!e&&ci([ke.x-10,22,ke.z+18],[ke.x,0,ke.z])),n==="walk"){It("cap-n").textContent="",It("cap-t").textContent="Walk",It("cap-p").textContent=Ah?"Drag to look around. Tap the floor to walk there. Tap a booth for its details.":"Drag to look around. Click the floor to walk there, or use the arrow keys or W A S D.";let s=ke.x,r=ke.z;if(me.position.y>3){if(_a(s,r)){let a=me.position.clone().sub(ke);a.y=0,a.setLength(4);let o=s+a.x,l=r+a.z;if(_a(o,l)){ci([o,qi,l],[s,1.5,r]);return}}Te?ci([22.6,qi,45.8],[30,1.6,41.5]):ci([1.2,qi,24],[12,1.7,24.5])}else _0()}}["tour","explore","walk","plan"].forEach(n=>{It("m-"+n).onclick=()=>{n!==Ae&&Bn("mode_"+n),gi(n)}});It("cap-prev").onclick=()=>{Ae!=="tour"&&gi("tour"),ae.playing=!1,ur(ae.i-1)};It("cap-next").onclick=()=>{Ae!=="tour"&&gi("tour"),ae.playing=!1,ur(ae.i+1)};It("cap-play").onclick=()=>{if(Ae!=="tour"){gi("tour");return}if(!ae.playing&&ae.i>=Ns.length-1){ae.playing=!0,ur(0);return}ae.playing=!ae.playing,ae.playing&&(ae.until=performance.now()+600),Fs()};function Bm(n){(Ae==="tour"||Ae==="plan")&&gi("explore",!0,!0);let t=Ii[n.fr==="S"&&n.p==="mega"&&n.isl?"W":n.fr],e=n.x+n.w/2,i=n.y+n.h/2;if(Ae==="walk"){x0(n);return}ci([e+t[0]*9+t[2]*3,8.5,i+t[2]*9+t[0]*3],[e,.8,i])}function x0(n){let t=n.p==="mega"&&n.isl?"W":n.fr,e=Ii[t],[i,s]=or(n,t),r=i+e[0]*2.6,a=s+e[2]*2.6;for(let o=0;o<6&&!_a(r,a);o++)r+=e[0]*.5,a+=e[2]*.5;Ae!=="walk"&&gi("walk",!0),ci([r,qi,a],[n.x+n.w/2,1.5,n.y+n.h/2])}var pi=new Set,Ls=null;addEventListener("keydown",n=>{if(n.target.closest&&n.target.closest("input,textarea"))return;if(n.key==="Escape"){m0();return}if(Ae!=="walk")return;let t=n.key.toLowerCase();["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(t)&&(pi.add(t),t.startsWith("arrow")&&n.preventDefault(),Ls=null)});addEventListener("keyup",n=>pi.delete(n.key.toLowerCase()));addEventListener("blur",()=>pi.clear());function km(n,t){let e=me.position;return _a(n,t)?(e.x=n,e.z=t,!0):_a(n,e.z)?(e.x=n,!0):_a(e.x,t)?(e.z=t,!0):!1}function SS(n){let t=[Math.cos(xn.yaw),Math.sin(xn.yaw)],e=[-Math.sin(xn.yaw),Math.cos(xn.yaw)],i=0,s=0;(pi.has("w")||pi.has("arrowup"))&&(i+=t[0],s+=t[1]),(pi.has("s")||pi.has("arrowdown"))&&(i-=t[0],s-=t[1]),pi.has("d")&&(i+=e[0],s+=e[1]),pi.has("a")&&(i-=e[0],s-=e[1]),pi.has("arrowleft")&&(xn.yaw-=1.8*n),pi.has("arrowright")&&(xn.yaw+=1.8*n);let r=pi.has("shift")?6:3;if(i||s){let o=Math.hypot(i,s);km(me.position.x+i/o*r*n,me.position.z+s/o*r*n)}else if(Ls){let o=Ls[0]-me.position.x,l=Ls[1]-me.position.z,c=Math.hypot(o,l);if(c<.25)Ls=null;else{let h=Math.min(c,4*n);km(me.position.x+o/c*h,me.position.z+l/c*h)||(Ls=null);let u=Math.atan2(l,o)-xn.yaw;u=Math.atan2(Math.sin(u),Math.cos(u)),xn.yaw+=u*Math.min(1,n*3)}}me.position.y=qi;let a=Math.cos(xn.pitch);ke.set(me.position.x+Math.cos(xn.yaw)*a*5,qi+Math.sin(xn.pitch)*5,me.position.z+Math.sin(xn.yaw)*a*5),me.lookAt(ke)}var zm=new xo,Hm=new rt,Ri=null,Rd=!1,y0=null,Xi=It("tip");function Cd(n,t){let e=Ue.domElement.getBoundingClientRect();return Hm.set((n-e.left)/e.width*2-1,-((t-e.top)/e.height)*2+1),zm.setFromCamera(Hm,me),zm.intersectObjects([...Ld,...Dd,...Nd],!1)[0]||null}function v0(n){return n?Ld.includes(n.object)?{b:zn[n.instanceId]}:Dd.includes(n.object)?{z:n.object.userData.list[n.instanceId]}:{p:n.point}:null}var yh=()=>Ue.domElement;function bS(n){Ri={x:n.clientX,y:n.clientY,t:performance.now(),yaw:xn.yaw,pitch:xn.pitch,moved:!1},Ae==="walk"&&yh().setPointerCapture(n.pointerId)}function ES(n){if(Ri){let t=n.clientX-Ri.x,e=n.clientY-Ri.y;Math.hypot(t,e)>6&&(Ri.moved=!0),Ae==="walk"&&Ri.moved&&!Un&&(xn.yaw=Ri.yaw-t*.0045,xn.pitch=Yi(Ri.pitch+e*.0035,-1.1,.9),Ls=null);return}Ah||(y0=n,Rd||(Rd=!0,requestAnimationFrame(wS)))}function wS(){Rd=!1;let n=y0;if(!n)return;let t=v0(Cd(n.clientX,n.clientY)),e=sn.getBoundingClientRect();if(t&&t.b){let i=t.b;va(hs,i.x,i.y,i.w,i.h,3),Xi.hidden=!1,Xi.textContent=i.c+" \xB7 "+an[i.p].name+(i.status==="confirmed"?" \xB7 Booked":""),Xi.style.transform=`translate(${n.clientX-e.left+14}px, ${n.clientY-e.top+14}px)`,yh().style.cursor="pointer"}else if(t&&t.z){let i=t.z;va(hs,i.x,i.y,i.w,i.h,i.k==="hall"?4.1:3.2),Xi.hidden=!1,Xi.textContent=i.n,Xi.style.transform=`translate(${n.clientX-e.left+14}px, ${n.clientY-e.top+14}px)`,yh().style.cursor="pointer"}else hs.visible=!1,Xi.hidden=!0,yh().style.cursor=Ae==="walk"?"crosshair":""}function TS(n){let t=Ri;if(Ri=null,!t||t.moved||performance.now()-t.t>600)return;let e=v0(Cd(n.clientX,n.clientY));if(e){if(e.b){Ae==="tour"&&(ae.playing=!1,Fs()),hr(e.b,!1);return}if(e.z&&Ae!=="walk"){Ae==="tour"&&(ae.playing=!1,Fs()),Hd(e.z,!1);return}if(Ae==="walk"&&(e.p||e.z)){let i=e.p||Cd(n.clientX,n.clientY).point;Ls=[i.x,i.z]}}}function M0(){let n=["pod","sbo","exp","inn","ent","acc","flag","mega"];It("chips").innerHTML=n.map(t=>{let e=an[t];return'<button type="button" data-k="'+t+'" aria-pressed="false"><img data-smp="'+t+'" width="560" height="420" alt="A sample '+Je(e.name)+' as built in the 3D model" src="'+(Ma[t]||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==")+'"><i style="background:'+e.color+'"></i><b>'+Je(e.name)+"</b><span>"+rr(e.w)+" \xD7 "+rr(e.d)+" m ("+Math.round(e.w*e.d*10.7639)+" sq ft)"+(Xm?" \xB7 "+Ym(e.price)+" + GST":"")+"</span><span>"+e.passes+" exhibitor pass"+(e.passes>1?"es":"")+"</span></button>"}).join(""),It("chips").addEventListener("click",t=>{let e=t.target.closest("button");e&&(Bn("chip"),Uo(e.dataset.k),sn.scrollIntoView({behavior:rn?"auto":"smooth",block:"start"}))})}function Vd(n){if(n=String(n||"").trim(),!n)return!1;let t=()=>{Nn&&Uo(Nn)},e=n.toUpperCase().replace(/\s+/g,"").match(/^([A-E])([1-5])-?(\d{1,2})$/);if(e){let c=e[1]+e[2]+"-"+e[3].padStart(2,"0");if(Di[c])return t(),hr(Di[c],!0),!0}let i=n.toLowerCase(),s=dr.find(c=>c.n.toLowerCase().includes(i)||c.id.toLowerCase()===i);if(s)return t(),Ae==="tour"&&gi("explore",!0),Hd(s,!0),!0;let r=c=>c.length===1?c[0]:null,a=Object.keys(an).find(c=>an[c].name.toLowerCase()===i)||r(Object.keys(an).filter(c=>an[c].name.toLowerCase().includes(i)));if(a)return Nn!==a&&Uo(a),It("findmsg").textContent="Every "+an[a].name+" is highlighted.",!0;let o=Td.find(c=>c.toLowerCase()===i)||r(Td.filter(c=>c.toLowerCase().includes(i)));if(o)return Nn!=="pv:"+o&&Uo("pv:"+o),It("findmsg").textContent="Every booth in "+o+" is highlighted.",!0;let l=i.length>2&&zn.find(c=>c.company&&c.company.toLowerCase().includes(i));return l?(t(),hr(l,!0),!0):!1}It("findlist").innerHTML=Object.keys(an).map(n=>an[n].name).concat(Td,dr.filter(n=>n.k==="hall"||n.k==="vip"||n.k==="meet").map(n=>n.n)).map(n=>'<option value="'+Je(n)+'"></option>').join("");It("findf").addEventListener("submit",n=>{n.preventDefault(),It("findmsg").textContent="";let t=Vd(It("find").value);Bn(t?"find":"find_miss"),t||(It("findmsg").textContent="Nothing called \u201C"+It("find").value.trim()+"\u201D. Try a booth number like B4-05, a size like Startup Pod, or an area like Global Pavilion.")});document.querySelectorAll("[data-view]").forEach(n=>n.addEventListener("click",()=>{let t=n.dataset.view;sn.scrollIntoView({behavior:rn?"auto":"smooth",block:"start"}),gi("walk",!0),t==="hall"&&ci([23,qi,52.5],[60,4,39]),t==="foyer"&&ci([-10.5,qi,9.2],[-6,2.4,30])}));async function S0(){if(qo)try{let n=new AbortController,t=setTimeout(()=>n.abort(),3500),e=await fetch("/api/events/2/booths",{headers:{Accept:"application/json"},signal:n.signal});if(clearTimeout(t),!e.ok)return;let i=await e.json();if(!i||!Array.isArray(i.booths))return;i.booths.forEach(s=>{let r=Di[String(s.code||"").toUpperCase()];if(r&&s.status){let a=String(s.status);r.status=a==="sold"?"confirmed":a==="held"||a==="blocked"?"held":"available",r.company=a==="sold"&&s.company?String(s.company):"",r.logo=a==="sold"&&/^\/[a-z0-9]/i.test(String(s.logo||""))?String(s.logo):""}}),Km()}catch{}}function b0(){Object.keys(Oo).forEach(n=>{Ma[n]=qo||xa.charAt(0)==="/"?"/images/booths/"+Oo[n]+"-3d-600.jpg":xa+"booth-"+Oo[n]+".jpg"})}async function vh(n){if(ko)return;ko=!0,await S0().catch(()=>{}),sn.classList.add("no3d","ready"),["load","cap","snd","tip","when"].forEach(i=>{It(i)&&(It(i).hidden=!0)}),["tour","explore","walk"].forEach(i=>{let s=It("m-"+i);s.disabled=!0,s.title="Needs 3D, which this browser cannot show"});let t=document.createElement("p");t.className="no3d-note",t.setAttribute("role","status"),t.textContent=n||"This browser cannot show the 3D view, so here is the floor as a 2D plan. Tap a booth or a room for its details.",sn.parentNode.insertBefore(t,sn),b0(),Ae="plan",sn.dataset.mode="plan",["tour","explore","walk","plan"].forEach(i=>It("m-"+i).setAttribute("aria-pressed",i==="plan"?"true":"false")),["plan","ptools","plegend"].forEach(i=>{It(i).hidden=!1}),u0(),Yo(),Fo(),It("chips").children.length||M0();let e=String(lr.get("booth")||decodeURIComponent((location.hash||"").slice(1)));e&&!Pi&&Vd(e),T0("no3d")}var ai={n:0,t:0,from:1/0,done:Mh||lr.has("full"),on:Mh};function AS(n,t){t<ai.from||Xo.length||n>250||(ai.n++,ai.t+=n,!(ai.n<90)&&(ai.done=!0,ai.t/ai.n>42&&E0()))}function E0(){if(ai.on||!Ue)return;ai.on=ai.done=!0;let n=r0(!0);ga.forEach(t=>{let e=oi[t];!e||!n[t]||(e.geometry.dispose(),e.geometry=n[t],e.castShadow=!1)}),Ue.shadowMap.enabled=!1,Ct.traverse(t=>{t.isLight&&(t.castShadow=!1),t.material&&[].concat(t.material).forEach(e=>{e.needsUpdate=!0})}),Ue.setPixelRatio(Math.min(devicePixelRatio||1,1.25)),Bn("lite"),Zo()}function RS(){let n=It("blistin");if(!n||n.dataset.built)return;n.dataset.built="1";let t=e=>e.status==="confirmed"?"Booked"+(e.company?" by "+e.company:""):e.status==="held"?"Not available just now":"Available";n.innerHTML=Object.keys(an).map(e=>{let i=zn.filter(s=>s.p===e).sort((s,r)=>s.c.localeCompare(r.c,"en",{numeric:!0}));return i.length?'<h3><i style="background:'+an[e].color+'"></i>'+Je(an[e].name)+"</h3><ul>"+i.map(s=>'<li><button type="button" data-b="'+s.c+'">'+Je(s.c)+"<span>"+Je(s.pv)+" \xB7 "+rr(s.w)+" \xD7 "+rr(s.h)+" m \xB7 "+Je(t(s))+"</span></button></li>").join("")+"</ul>":""}).join(""),n.addEventListener("click",e=>{let i=e.target.closest("button[data-b]");i&&(Bn("list_booth"),sn.scrollIntoView({behavior:rn?"auto":"smooth",block:"start"}),hr(Di[i.dataset.b],!0),It("pclose").focus({preventScroll:!0}))})}It("blist").addEventListener("toggle",()=>{It("blist").open&&(RS(),Bn("list"))});It("skipplan").addEventListener("click",n=>{n.preventDefault(),It("blist").open=!0,It("blist").querySelector("summary").focus()});var Bo={},w0=qo&&!lr.has("debug");function Bn(n){w0&&(Bo[n]=(Bo[n]||0)+1)}function Zo(){let n=Object.keys(Bo);if(!w0||!n.length)return;let t=JSON.stringify(Bo);n.forEach(e=>{delete Bo[e]});try{navigator.sendBeacon&&navigator.sendBeacon("/api/floor3d/use",new Blob([t],{type:"application/json"}))||fetch("/api/floor3d/use",{method:"POST",headers:{"Content-Type":"application/json"},body:t,keepalive:!0}).catch(()=>{})}catch{}}var Gm=!1;function T0(n){if(Bn(n),!Gm){Gm=!0,Bn(yn?"phone":"desktop"),Te&&Bn("evening");let t=document.referrer||"";Bn(lr.get("from")==="delhi-app"?"from_app":/\/exhibition/.test(t)?"from_exhibition":/bharataiinnovation\.com/.test(t)?"from_site":"from_outside")}Zo()}addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&Zo()});addEventListener("pagehide",Zo);var A0=!0,Vm=performance.now();function CS(){if(Te)return"#0a0d1c";let n=getComputedStyle(sn).backgroundColor;return/^rgb/.test(n)?n:"#dfe5ec"}function xd(){let n=it(CS());Ct.background=n,Ct.fog.color=n}function R0(n){if(ko)return;requestAnimationFrame(R0);let t=n-Vm,e=Math.min(.05,t/1e3);Vm=n,!(!A0||document.hidden||Ae==="plan")&&(vS(n),Ae==="explore"&&!Un&&(Fn.update(),ke.copy(Fn.target)),Ae==="walk"&&!Un&&SS(e),Ae==="tour"&&MS(n),tS(n),q1(e),aS(),p1(n),jn.visible&&(jn.position.y+=Math.sin(n/320)*.12-(jn.userData.o||0),jn.userData.o=Math.sin(n/320)*.12,jn.rotation.y=n/900),Wi&&(Wi.material.opacity=.22+Math.sin(n/260)*.1),Ds.visible=me.position.y<9.5,vd&&(vd.visible=me.position.y<9.5&&me.position.x<4),Xo.length&&!Un&&cS++%3===0&&hS(),Ue.render(Ct,me),ai.done||AS(t,n))}function PS(){let n=It("when");if(n)if(qm)n.hidden=!0;else{It("t-day").setAttribute("aria-pressed",Te?"false":"true"),It("t-eve").setAttribute("aria-pressed",Te?"true":"false");let i=s=>{if(s===Te)return;let r=new URL(location.href);r.searchParams.delete("evening"),r.searchParams.delete("day"),r.searchParams.set(s?"evening":"day","1"),location.href=r.toString()};It("t-day").onclick=()=>i(!1),It("t-eve").onclick=()=>i(!0)}if(!Te)return;sn.style.background="#0a0d1c",It("snd").textContent="DJ music off";let t=document.querySelector(".head h1"),e=document.querySelector(".head p");t&&(t.textContent="The cocktail evening on the Delhi 2027 floor"),e&&(e.textContent="On the evening of Day 1, Wednesday 28 July 2027, the caf\xE9 in the middle of the hall becomes a cocktail bar, with a DJ, a lit dance floor and tall tables under string lights. The drinks will be announced. Take the tour, look around freely or walk in at eye level. The DJ\u2019s music plays only when you turn it on, at the top left of the view."),document.title="The Delhi 2027 cocktail evening in 3D"}async function IS(){PS(),ir("Starting the 3D view",4);try{Ue=new ih({canvas:It("c3d"),antialias:!0,powerPreference:"high-performance"})}catch{vh();return}Jm=Ue.capabilities.getMaxAnisotropy(),Ue.setPixelRatio(Math.min(devicePixelRatio||1,yn?1.5:2)),Ue.toneMapping=vo,Ue.shadowMap.enabled=!yn,Ue.shadowMap.type=$s,Ue.domElement.addEventListener("webglcontextlost",l=>{l.preventDefault(),vh("The 3D view stopped because this device ran short of graphics memory, so here is the floor as a 2D plan. Reload the page to try the 3D again.")}),Ct=new qs,Ct.fog=new Wa("#dfe5ec",160,420),me=new mn(48,1,.1,900);let n=new la(Ue);Ct.environment=n.fromScene(new lh,.04).texture,Ct.environmentIntensity=.5;let t=new fo("#ffffff","#5f5a55",1.25);Ct.add(t);let e=new _o("#fff6ea",1.6);e.position.set(18,80,22),e.target.position.set(42,0,40),yn||(e.castShadow=!0,e.shadow.mapSize.set(4096,4096),Object.assign(e.shadow.camera,{left:-72,right:72,top:62,bottom:-62,near:10,far:160}),e.shadow.bias=-4e-4,e.shadow.normalBias=.03),Ct.add(e,e.target),Te&&(t.color.set("#8796c8"),t.groundColor.set("#231d28"),t.intensity=.3,e.color.set("#9fb2ff"),e.intensity=.3,Ct.environmentIntensity=.14),xd(),new MutationObserver(xd).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),matchMedia("(prefers-color-scheme: dark)").addEventListener("change",xd),ir("Loading fonts and the logo",12),await Promise.race([Promise.all([document.fonts.load("800 40px Manrope"),document.fonts.load('700 40px "Space Grotesk"')]),new Promise(l=>setTimeout(l,2500))]).catch(()=>{});try{let l=new Image;l.src=xa+"logo-dark.webp",await l.decode(),li=l}catch{li=null}try{let l=new Image;l.src=xa+"logo-nav.webp",await l.decode(),ma=l}catch{ma=null}Km(),await S0(),await s1(),ir("Building the hall",24),await ch(),r1(),o1(),Ce.ledTex=Ce.tex.clone(),Ce.ledTex.repeat.set(Ce.led[2]-Ce.led[0],Ce.led[3]-Ce.led[1]),Ce.ledTex.offset.set(Ce.led[0],Ce.led[1]),Ce.ledTex.needsUpdate=!0,h1(),g1(),ir("Placing the booths",46),await ch(),yd=Te,zn.forEach(C1);let i=new ge({vertexColors:!0,roughness:.75});Ct.add(ri.mesh(i,{cast:!0,recv:!0})),Ne.tex=un(Ne.c),Ct.add(Ho.mesh(new ge({map:Ne.tex,roughness:.6}))),Ct.add(Us.mesh(new xe({map:Ce.tex,toneMapped:!1,color:Te?"#8c8c8c":"#e6e6e6"}))),Ct.add(s0.mesh(new xe({map:l1(),alphaTest:.5,side:In,toneMapped:!1,color:Te?"#949494":"#ececec"}))),ir("Building the four halls, the lounge and the Meeting Zone",64),await ch(),D1(),N1(),yd=!1,Ct.add(Qt.mesh(new ge({vertexColors:!0,roughness:.55}),{cast:!0,recv:!0})),Ct.add(mi.mesh(new xe({vertexColors:!0,toneMapped:!1}))),F1(),ir("Bringing in the visitors",82),await ch(),Te&&b0(),nS(),U1(),X1(),sS(),rS(),oS(),M0(),Te&&It("chips").querySelectorAll("img").forEach(l=>l.addEventListener("error",()=>{l.style.visibility="hidden"})),Fn=new oh(me,Ue.domElement),Object.assign(Fn,{enabled:!1,enableDamping:!0,dampingFactor:.08,maxPolarAngle:1.47,minDistance:3,maxDistance:190,screenSpacePanning:!1}),Fn.target.copy(ke),Fn.addEventListener("change",()=>{let l=Fn.target;l.x=Yi(l.x,-20,96),l.z=Yi(l.z,-6,86),l.y=Yi(l.y,0,6)});let s=Ue.domElement;s.addEventListener("pointerdown",bS),s.addEventListener("pointermove",ES),s.addEventListener("pointerup",TS),s.addEventListener("pointercancel",()=>{Ri=null}),s.addEventListener("pointerleave",()=>{Xi.hidden=!0,hs.visible=!1});let r=()=>{Ae==="tour"&&(Un=null,gi("explore",!1,!0),Fn.target.copy(ke),Fn.enabled=!0)};s.addEventListener("pointerdown",r,!0),s.addEventListener("wheel",r,{passive:!0,capture:!0});let a=()=>{let l=sn.clientWidth,c=sn.clientHeight;Ue.setSize(l,c,!1),me.aspect=l/c,me.fov=l<c?62:48,me.updateProjectionMatrix()};new ResizeObserver(a).observe(sn),a(),new IntersectionObserver(l=>{A0=l[0].isIntersecting}).observe(sn),ir("Ready",100);let o=String(new URLSearchParams(location.search).get("booth")||decodeURIComponent((location.hash||"").slice(1)));ur(0,!0),It("load").hidden=!0,sn.classList.add("ready"),ai.from=performance.now()+2500,T0("open"),o&&!Vd(o)||o&&(ae.playing=!1,Fs()),location.search.includes("debug")&&(window.__w={view:(l,c,h,u)=>Ad({view:[l,c]},h||1200,u||800),goStop:ur,setMode:gi,flyTo:ci,booth:l=>hr(Di[l],!0),cam:()=>[me.position.toArray(),ke.toArray()],dj:()=>[En.step,He.beat],info:()=>Ue.info.render,lite:()=>ai.on,liteNow:E0,planOnly:vh,weight:()=>{let l={};return Ct.traverse(c=>{if(!c.isMesh||!c.visible)return;let h=c.geometry,u=(h.index?h.index.count:h.attributes.position.count)/3*(c.isInstancedMesh?c.count:1),d=c.isInstancedMesh?Object.keys(oi).find(f=>oi[f]===c)?"person:"+Object.keys(oi).find(f=>oi[f]===c):"inst:"+c.count:"mesh";l[d]=(l[d]||0)+Math.round(u)}),l},sample:(l,c,h,u,d)=>{let f=u?Di[u]:zn.filter(p=>p.p===l&&!p.col&&p.status!=="confirmed"&&p.status!=="held").sort((p,y)=>y.o-p.o||p.ph-y.ph)[0];return f?Ad({k:l,b:f,dk:d},c||1200,h||900,.92):""}}),Te||setTimeout(f0,1800),requestAnimationFrame(R0)}IS().catch(n=>{console.error(n),vh("The 3D view could not start in this browser, so here is the floor as a 2D plan.")});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
