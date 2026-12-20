(()=>{var Fs={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Os={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},pp=0,Du=1,mp=2;var hr=1,gp=2,ua=3,Bs=0,An=1,Un=2,ur=0,da=1,fa=2,Nu=3,Uu=4,_p=5;var dr=100,xp=101,yp=102,vp=103,Mp=104,Sp=200,bp=201,Ep=202,wp=203,Fu=204,Ou=205,Tp=206,Ap=207,Rp=208,Cp=209,Pp=210,Ip=211,Lp=212,Dp=213,Np=214,Bl=0,kl=1,zl=2,Wr=3,Hl=4,Gl=5,Vl=6,Wl=7,Mc=0,Up=1,Fp=2,Yi=0,Bu=1,ku=2,zu=3,Hu=4,Gu=5,Vu=6,Po=7;var Wu=300,fr=301,pa=302,Sc=303,bc=304,ir=1e3,Gi=1001,Xl=1002,yn=1003,Op=1004;var Io=1005;var Yn=1006,Ec=1007;var ds=1008;var Qn=1009,Xu=1010,qu=1011,ma=1012,wc=1013,Pi=1014,yi=1015,Ii=1016,Tc=1017,Ac=1018,pr=1020,Yu=35902,Zu=35899,Ju=1021,Ku=1022,Li=1023,ls=1026,fs=1027,Rc=1028,Cc=1029,ks=1030,Pc=1031;var Ic=1033,Lo=33776,Do=33777,No=33778,Uo=33779,Lc=35840,Dc=35841,Nc=35842,Uc=35843,Fc=36196,Oc=37492,Bc=37496,kc=37488,zc=37489,Fo=37490,Hc=37491,Gc=37808,Vc=37809,Wc=37810,Xc=37811,qc=37812,Yc=37813,Zc=37814,Jc=37815,Kc=37816,$c=37817,jc=37818,Qc=37819,th=37820,eh=37821,nh=36492,ih=36494,sh=36495,rh=36283,ah=36284,Oo=36285,oh=36286;var Ja=2300,ql=2301,Fl=2302,yu=2303,vu=2400,Mu=2401,Su=2402;var Bp=3200;var Bo=0,kp=1,ps="",Nn="srgb",Ka="srgb-linear",$a="linear",Ne="srgb";var Ol=7680;var zp=519,Hp=512,Gp=513,Vp=514,$u=515,Wp=516,Xp=517,ju=518,Qu=519,td=35044;var ed="300 es",xi=2e3,Xr=2001;function eg(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ng(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ja(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function qp(){let n=ja("canvas");return n.style.display="block",n}var Af={},qr=null;function Qa(...n){let t="THREE."+n.shift();qr?qr("log",t,...n):console.log(t,...n)}function Yp(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function te(...n){n=Yp(n);let t="THREE."+n.shift();if(qr)qr("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function ie(...n){n=Yp(n);let t="THREE."+n.shift();if(qr)qr("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Xa(...n){let t=n.join(" ");t in Af||(Af[t]=!0,te(...n))}function Zp(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Jp={[Bl]:Bl,[zl]:Vl,[Hl]:Hl,[Wr]:Gl,[kl]:kl,[Vl]:zl,[Wl]:Wl,[Gl]:Wr},Ri=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rf=1234567,Gr=Math.PI/180,sr=180/Math.PI;function ms(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]+"-"+Ln[t&255]+Ln[t>>8&255]+"-"+Ln[t>>16&15|64]+Ln[t>>24&255]+"-"+Ln[e&63|128]+Ln[e>>8&255]+"-"+Ln[e>>16&255]+Ln[e>>24&255]+Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]).toLowerCase()}function fe(n,t,e){return Math.max(t,Math.min(e,n))}function nd(n,t){return(n%t+t)%t}function ig(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function sg(n,t,e){return n!==t?(e-n)/(t-n):0}function qa(n,t,e){return(1-e)*n+e*t}function rg(n,t,e,i){return qa(n,t,1-Math.exp(-e*i))}function ag(n,t=1){return t-Math.abs(nd(n,t*2)-t)}function og(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function lg(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function cg(n,t){return n+Math.floor(Math.random()*(t-n+1))}function hg(n,t){return n+Math.random()*(t-n)}function ug(n){return n*(.5-Math.random())}function dg(n){n!==void 0&&(Rf=n);let t=Rf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function fg(n){return n*Gr}function pg(n){return n*sr}function mg(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function gg(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function id(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function _g(n,t,e,i,s){let r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),d=a((t-i)/2),f=r((i-t)/2),p=a((i-t)/2);switch(s){case"XYX":n.set(o*h,c*u,c*d,o*l);break;case"YZY":n.set(c*d,o*h,c*u,o*l);break;case"ZXZ":n.set(c*u,c*d,o*h,o*l);break;case"XZX":n.set(o*h,c*p,c*f,o*l);break;case"YXY":n.set(c*f,o*h,c*p,o*l);break;case"ZYZ":n.set(c*p,c*f,o*h,o*l);break;default:te("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function lh(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function sd(n,t){if(t.constructor===Float32Array)return n;let e=lh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function rd(n,t){if(t.constructor===Float32Array)return n;let e=lh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var ad={DEG2RAD:Gr,RAD2DEG:sr,generateUUID:ms,clamp:fe,euclideanModulo:nd,mapLinear:ig,inverseLerp:sg,lerp:qa,damp:rg,pingpong:ag,smoothstep:og,smootherstep:lg,randInt:cg,randFloat:hg,randFloatSpread:ug,seededRandom:dg,degToRad:fg,radToDeg:pg,isPowerOfTwo:mg,ceilPowerOfTwo:gg,floorPowerOfTwo:id,setQuaternionFromProperEuler:_g,normalize:rd,denormalize:sd},dd=class dd{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};dd.prototype.isVector2=!0;var dt=dd,vn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let c=i[s+0],l=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],f=r[a+1],p=r[a+2],y=r[a+3];if(u!==y||c!==d||l!==f||h!==p){let m=c*d+l*f+h*p+u*y;m<0&&(d=-d,f=-f,p=-p,y=-y,m=-m);let g=1-o;if(m<.9995){let v=Math.acos(m),b=Math.sin(v);g=Math.sin(g*v)/b,o=Math.sin(o*v)/b,c=c*g+d*o,l=l*g+f*o,h=h*g+p*o,u=u*g+y*o}else{c=c*g+d*o,l=l*g+f*o,h=h*g+p*o,u=u*g+y*o;let v=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=v,l*=v,h*=v,u*=v}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],c=i[s+1],l=i[s+2],h=i[s+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+c*f-l*d,t[e+1]=c*p+h*d+l*u-o*f,t[e+2]=l*p+h*f+o*d-c*u,t[e+3]=h*p-o*u-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(s/2),u=o(r/2),d=c(i/2),f=c(s/2),p=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u+d*f*p;break;case"YZX":this._x=d*h*u+l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u-d*f*p;break;case"XZY":this._x=d*h*u-l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u+d*f*p;break;default:te("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(fe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-i*l,this._z=r*h+a*l+i*c-s*o,this._w=a*h-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},fd=class fd{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Cf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Cf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*i),h=2*(o*e-r*s),u=2*(r*i-a*e);return this.x=e+c*l+a*u-o*h,this.y=i+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Yh.copy(this).projectOnVector(t),this.sub(Yh)}reflect(t){return this.sub(Yh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};fd.prototype.isVector3=!0;var L=fd,Yh=new L,Cf=new vn,pd=class pd{constructor(t,e,i,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l)}set(t,e,i,s,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=i,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],y=s[0],m=s[3],g=s[6],v=s[1],b=s[4],M=s[7],w=s[2],T=s[5],_=s[8];return r[0]=a*y+o*v+c*w,r[3]=a*m+o*b+c*T,r[6]=a*g+o*M+c*_,r[1]=l*y+h*v+u*w,r[4]=l*m+h*b+u*T,r[7]=l*g+h*M+u*_,r[2]=d*y+f*v+p*w,r[5]=d*m+f*b+p*T,r[8]=d*g+f*M+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-i*r*h+i*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,d=o*c-h*r,f=l*r-a*c,p=e*u+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=u*y,t[1]=(s*l-h*i)*y,t[2]=(o*i-s*a)*y,t[3]=d*y,t[4]=(h*e-s*c)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(i*c-l*e)*y,t[8]=(a*e-i*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return Xa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zh.makeScale(t,e)),this}rotate(t){return Xa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zh.makeRotation(-t)),this}translate(t,e){return Xa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};pd.prototype.isMatrix3=!0;var ae=pd,Zh=new ae,Pf=new ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),If=new ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xg(){let n={enabled:!0,workingColorSpace:Ka,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ne&&(s.r=os(s.r),s.g=os(s.g),s.b=os(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ne&&(s.r=Vr(s.r),s.g=Vr(s.g),s.b=Vr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ps?$a:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ka]:{primaries:t,whitePoint:i,transfer:$a,toXYZ:Pf,fromXYZ:If,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Nn},outputColorSpaceConfig:{drawingBufferColorSpace:Nn}},[Nn]:{primaries:t,whitePoint:i,transfer:Ne,toXYZ:Pf,fromXYZ:If,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Nn}}}),n}var Te=xg();function os(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Vr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Er,Yl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Er===void 0&&(Er=ja("canvas")),Er.width=t.width,Er.height=t.height;let s=Er.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Er}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ja("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=os(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(os(e[i]/255)*255):e[i]=os(e[i]);return{data:e,width:t.width,height:t.height}}else return te("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},yg=0,Yr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:yg++}),this.uuid=ms(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Jh(s[a].image)):r.push(Jh(s[a]))}else r=Jh(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Jh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Yl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(te("Texture: Unable to serialize Texture."),{})}var vg=0,Kh=new L,Tn=class n extends Ri{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Gi,s=Gi,r=Yn,a=ds,o=Li,c=Qn,l=n.DEFAULT_ANISOTROPY,h=ps){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vg++}),this.uuid=ms(),this.name="",this.source=new Yr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new dt(0,0),this.repeat=new dt(1,1),this.center=new dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ae,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Kh).x}get height(){return this.source.getSize(Kh).y}get depth(){return this.source.getSize(Kh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){te(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){te(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ir:t.x=t.x-Math.floor(t.x);break;case Gi:t.x=t.x<0?0:1;break;case Xl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ir:t.y=t.y-Math.floor(t.y);break;case Gi:t.y=t.y<0?0:1;break;case Xl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Tn.DEFAULT_IMAGE=null;Tn.DEFAULT_MAPPING=Wu;Tn.DEFAULT_ANISOTROPY=1;var md=class md{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],p=c[9],y=c[2],m=c[6],g=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(l+1)/2,M=(f+1)/2,w=(g+1)/2,T=(h+d)/4,_=(u+y)/4,x=(p+m)/4;return b>M&&b>w?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=T/i,r=_/i):M>w?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=T/s,r=x/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=_/r,s=x/r),this.set(i,s,r,e),this}let v=Math.sqrt((m-p)*(m-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(u-y)/v,this.z=(d-h)/v,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this.w=fe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this.w=fe(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};md.prototype.isVector4=!0;var Ye=md,Zl=class extends Ri{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Yn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ye(0,0,t,e),this.scissorTest=!1,this.viewport=new Ye(0,0,t,e),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Tn({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Yn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Yr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},oi=class extends Zl{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},to=class extends Tn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Jl=class extends Tn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var vc=class vc{constructor(t,e,i,s,r,a,o,c,l,h,u,d,f,p,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l,h,u,d,f,p,y,m)}set(t,e,i,s,r,a,o,c,l,h,u,d,f,p,y,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=y,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new vc().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/wr.setFromMatrixColumn(t,0).length(),r=1/wr.setFromMatrixColumn(t,1).length(),a=1/wr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,p=o*h,y=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+p*l,e[5]=d-y*l,e[9]=-o*c,e[2]=y-d*l,e[6]=p+f*l,e[10]=a*c}else if(t.order==="YXZ"){let d=c*h,f=c*u,p=l*h,y=l*u;e[0]=d+y*o,e[4]=p*o-f,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=y+d*o,e[10]=a*c}else if(t.order==="ZXY"){let d=c*h,f=c*u,p=l*h,y=l*u;e[0]=d-y*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let d=a*h,f=a*u,p=o*h,y=o*u;e[0]=c*h,e[4]=p*l-f,e[8]=d*l+y,e[1]=c*u,e[5]=y*l+d,e[9]=f*l-p,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let d=a*c,f=a*l,p=o*c,y=o*l;e[0]=c*h,e[4]=y-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=f*u+p,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*c,f=a*l,p=o*c,y=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Mg,t,Sg)}lookAt(t,e,i){let s=this.elements;return si.subVectors(t,e),si.lengthSq()===0&&(si.z=1),si.normalize(),bs.crossVectors(i,si),bs.lengthSq()===0&&(Math.abs(i.z)===1?si.x+=1e-4:si.z+=1e-4,si.normalize(),bs.crossVectors(i,si)),bs.normalize(),rl.crossVectors(si,bs),s[0]=bs.x,s[4]=rl.x,s[8]=si.x,s[1]=bs.y,s[5]=rl.y,s[9]=si.y,s[2]=bs.z,s[6]=rl.z,s[10]=si.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],y=i[6],m=i[10],g=i[14],v=i[3],b=i[7],M=i[11],w=i[15],T=s[0],_=s[4],x=s[8],C=s[12],A=s[1],I=s[5],U=s[9],H=s[13],P=s[2],B=s[6],V=s[10],G=s[14],ft=s[3],Z=s[7],nt=s[11],ht=s[15];return r[0]=a*T+o*A+c*P+l*ft,r[4]=a*_+o*I+c*B+l*Z,r[8]=a*x+o*U+c*V+l*nt,r[12]=a*C+o*H+c*G+l*ht,r[1]=h*T+u*A+d*P+f*ft,r[5]=h*_+u*I+d*B+f*Z,r[9]=h*x+u*U+d*V+f*nt,r[13]=h*C+u*H+d*G+f*ht,r[2]=p*T+y*A+m*P+g*ft,r[6]=p*_+y*I+m*B+g*Z,r[10]=p*x+y*U+m*V+g*nt,r[14]=p*C+y*H+m*G+g*ht,r[3]=v*T+b*A+M*P+w*ft,r[7]=v*_+b*I+M*B+w*Z,r[11]=v*x+b*U+M*V+w*nt,r[15]=v*C+b*H+M*G+w*ht,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],y=t[7],m=t[11],g=t[15],v=c*f-l*d,b=o*f-l*u,M=o*d-c*u,w=a*f-l*h,T=a*d-c*h,_=a*u-o*h;return e*(y*v-m*b+g*M)-i*(p*v-m*w+g*T)+s*(p*b-y*w+g*_)-r*(p*M-y*T+m*_)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],h=t[10];return e*(a*h-o*l)-i*(r*h-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],y=t[13],m=t[14],g=t[15],v=e*o-i*a,b=e*c-s*a,M=e*l-r*a,w=i*c-s*o,T=i*l-r*o,_=s*l-r*c,x=h*y-u*p,C=h*m-d*p,A=h*g-f*p,I=u*m-d*y,U=u*g-f*y,H=d*g-f*m,P=v*H-b*U+M*I+w*A-T*C+_*x;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/P;return t[0]=(o*H-c*U+l*I)*B,t[1]=(s*U-i*H-r*I)*B,t[2]=(y*_-m*T+g*w)*B,t[3]=(d*T-u*_-f*w)*B,t[4]=(c*A-a*H-l*C)*B,t[5]=(e*H-s*A+r*C)*B,t[6]=(m*M-p*_-g*b)*B,t[7]=(h*_-d*M+f*b)*B,t[8]=(a*U-o*A+l*x)*B,t[9]=(i*A-e*U-r*x)*B,t[10]=(p*T-y*M+g*v)*B,t[11]=(u*M-h*T-f*v)*B,t[12]=(o*C-a*I-c*x)*B,t[13]=(e*I-i*C+s*x)*B,t[14]=(y*b-p*w-m*v)*B,t[15]=(h*w-u*b+d*v)*B,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+i,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,u=o+o,d=r*l,f=r*h,p=r*u,y=a*h,m=a*u,g=o*u,v=c*l,b=c*h,M=c*u,w=i.x,T=i.y,_=i.z;return s[0]=(1-(y+g))*w,s[1]=(f+M)*w,s[2]=(p-b)*w,s[3]=0,s[4]=(f-M)*T,s[5]=(1-(d+g))*T,s[6]=(m+v)*T,s[7]=0,s[8]=(p+b)*_,s[9]=(m-v)*_,s[10]=(1-(d+y))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=wr.set(s[0],s[1],s[2]).length(),o=wr.set(s[4],s[5],s[6]).length(),c=wr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),wi.copy(this);let l=1/a,h=1/o,u=1/c;return wi.elements[0]*=l,wi.elements[1]*=l,wi.elements[2]*=l,wi.elements[4]*=h,wi.elements[5]*=h,wi.elements[6]*=h,wi.elements[8]*=u,wi.elements[9]*=u,wi.elements[10]*=u,e.setFromRotationMatrix(wi),i.x=a,i.y=o,i.z=c,this}makePerspective(t,e,i,s,r,a,o=xi,c=!1){let l=this.elements,h=2*r/(e-t),u=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s),p,y;if(c)p=r/(a-r),y=a*r/(a-r);else if(o===xi)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Xr)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=xi,c=!1){let l=this.elements,h=2/(e-t),u=2/(i-s),d=-(e+t)/(e-t),f=-(i+s)/(i-s),p,y;if(c)p=1/(a-r),y=a/(a-r);else if(o===xi)p=-2/(a-r),y=-(a+r)/(a-r);else if(o===Xr)p=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};vc.prototype.isMatrix4=!0;var oe=vc,wr=new L,wi=new oe,Mg=new L(0,0,0),Sg=new L(1,1,1),bs=new L,rl=new L,si=new L,Lf=new oe,Df=new vn,Zn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(fe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-fe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(fe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-fe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(fe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-fe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:te("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Lf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Lf,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Df.setFromEuler(this),this.setFromQuaternion(Df,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Zn.DEFAULT_ORDER="XYZ";var Zr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},bg=0,Nf=new L,Tr=new vn,ns=new oe,al=new L,Na=new L,Eg=new L,wg=new vn,Uf=new L(1,0,0),Ff=new L(0,1,0),Of=new L(0,0,1),Bf={type:"added"},Tg={type:"removed"},Ar={type:"childadded",child:null},$h={type:"childremoved",child:null},je=class n extends Ri{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:bg++}),this.uuid=ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new L,e=new Zn,i=new vn,s=new L(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new oe},normalMatrix:{value:new ae}}),this.matrix=new oe,this.matrixWorld=new oe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Tr.setFromAxisAngle(t,e),this.quaternion.multiply(Tr),this}rotateOnWorldAxis(t,e){return Tr.setFromAxisAngle(t,e),this.quaternion.premultiply(Tr),this}rotateX(t){return this.rotateOnAxis(Uf,t)}rotateY(t){return this.rotateOnAxis(Ff,t)}rotateZ(t){return this.rotateOnAxis(Of,t)}translateOnAxis(t,e){return Nf.copy(t).applyQuaternion(this.quaternion),this.position.add(Nf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uf,t)}translateY(t){return this.translateOnAxis(Ff,t)}translateZ(t){return this.translateOnAxis(Of,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ns.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?al.copy(t):al.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Na.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ns.lookAt(Na,al,this.up):ns.lookAt(al,Na,this.up),this.quaternion.setFromRotationMatrix(ns),s&&(ns.extractRotation(s.matrixWorld),Tr.setFromRotationMatrix(ns),this.quaternion.premultiply(Tr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ie("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Bf),Ar.child=t,this.dispatchEvent(Ar),Ar.child=null):ie("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tg),$h.child=t,this.dispatchEvent($h),$h.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ns.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ns.multiply(t.parent.matrixWorld)),t.applyMatrix4(ns),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Bf),Ar.child=t,this.dispatchEvent(Ar),Ar.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Na,t,Eg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Na,wg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};je.DEFAULT_UP=new L(0,1,0);je.DEFAULT_MATRIX_AUTO_UPDATE=!0;je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Vi=class extends je{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ag={type:"move"},Jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Vi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Vi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Vi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,i),g=this._getHandJoint(l,y);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;l.inputState.pinching&&d>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ag)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Vi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Kp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Es={h:0,s:0,l:0},ol={h:0,s:0,l:0};function jh(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var se=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Te.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Te.workingColorSpace){return this.r=t,this.g=e,this.b=i,Te.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Te.workingColorSpace){if(t=nd(t,1),e=fe(e,0,1),i=fe(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=jh(a,r,t+1/3),this.g=jh(a,r,t),this.b=jh(a,r,t-1/3)}return Te.colorSpaceToWorking(this,s),this}setStyle(t,e=Nn){function i(r){r!==void 0&&parseFloat(r)<1&&te("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:te("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);te("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Nn){let i=Kp[t.toLowerCase()];return i!==void 0?this.setHex(i,e):te("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=os(t.r),this.g=os(t.g),this.b=os(t.b),this}copyLinearToSRGB(t){return this.r=Vr(t.r),this.g=Vr(t.g),this.b=Vr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Nn){return Te.workingToColorSpace(Dn.copy(this),t),Math.round(fe(Dn.r*255,0,255))*65536+Math.round(fe(Dn.g*255,0,255))*256+Math.round(fe(Dn.b*255,0,255))}getHexString(t=Nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Te.workingColorSpace){Te.workingToColorSpace(Dn.copy(this),e);let i=Dn.r,s=Dn.g,r=Dn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case i:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-i)/u+2;break;case r:c=(i-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Te.workingColorSpace){return Te.workingToColorSpace(Dn.copy(this),e),t.r=Dn.r,t.g=Dn.g,t.b=Dn.b,t}getStyle(t=Nn){Te.workingToColorSpace(Dn.copy(this),t);let e=Dn.r,i=Dn.g,s=Dn.b;return t!==Nn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Es),this.setHSL(Es.h+t,Es.s+e,Es.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Es),t.getHSL(ol);let i=qa(Es.h,ol.h,e),s=qa(Es.s,ol.s,e),r=qa(Es.l,ol.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new se;se.NAMES=Kp;var eo=class n{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new se(t),this.near=e,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},rr=class extends je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zn,this.environmentIntensity=1,this.environmentRotation=new Zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ti=new L,is=new L,Qh=new L,ss=new L,Rr=new L,Cr=new L,kf=new L,tu=new L,eu=new L,nu=new L,iu=new Ye,su=new Ye,ru=new Ye,Hi=class n{constructor(t=new L,e=new L,i=new L){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Ti.subVectors(t,e),s.cross(Ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Ti.subVectors(s,e),is.subVectors(i,e),Qh.subVectors(t,e);let a=Ti.dot(Ti),o=Ti.dot(is),c=Ti.dot(Qh),l=is.dot(is),h=is.dot(Qh),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-o*h)*d,p=(a*h-o*c)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,ss)===null?!1:ss.x>=0&&ss.y>=0&&ss.x+ss.y<=1}static getInterpolation(t,e,i,s,r,a,o,c){return this.getBarycoord(t,e,i,s,ss)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ss.x),c.addScaledVector(a,ss.y),c.addScaledVector(o,ss.z),c)}static getInterpolatedAttribute(t,e,i,s,r,a){return iu.setScalar(0),su.setScalar(0),ru.setScalar(0),iu.fromBufferAttribute(t,e),su.fromBufferAttribute(t,i),ru.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(iu,r.x),a.addScaledVector(su,r.y),a.addScaledVector(ru,r.z),a}static isFrontFacing(t,e,i,s){return Ti.subVectors(i,e),is.subVectors(t,e),Ti.cross(is).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ti.subVectors(this.c,this.b),is.subVectors(this.a,this.b),Ti.cross(is).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;Rr.subVectors(s,i),Cr.subVectors(r,i),tu.subVectors(t,i);let c=Rr.dot(tu),l=Cr.dot(tu);if(c<=0&&l<=0)return e.copy(i);eu.subVectors(t,s);let h=Rr.dot(eu),u=Cr.dot(eu);if(h>=0&&u<=h)return e.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),e.copy(i).addScaledVector(Rr,a);nu.subVectors(t,r);let f=Rr.dot(nu),p=Cr.dot(nu);if(p>=0&&f<=p)return e.copy(r);let y=f*l-c*p;if(y<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(i).addScaledVector(Cr,o);let m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return kf.subVectors(r,s),o=(u-h)/(u-h+(f-p)),e.copy(s).addScaledVector(kf,o);let g=1/(m+y+d);return a=y*g,o=d*g,e.copy(i).addScaledVector(Rr,a).addScaledVector(Cr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Xi=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ai.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ai.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ai.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ai):Ai.fromBufferAttribute(r,a),Ai.applyMatrix4(t.matrixWorld),this.expandByPoint(Ai);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ll.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ll.copy(i.boundingBox)),ll.applyMatrix4(t.matrixWorld),this.union(ll)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ai),Ai.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ua),cl.subVectors(this.max,Ua),Pr.subVectors(t.a,Ua),Ir.subVectors(t.b,Ua),Lr.subVectors(t.c,Ua),ws.subVectors(Ir,Pr),Ts.subVectors(Lr,Ir),Qs.subVectors(Pr,Lr);let e=[0,-ws.z,ws.y,0,-Ts.z,Ts.y,0,-Qs.z,Qs.y,ws.z,0,-ws.x,Ts.z,0,-Ts.x,Qs.z,0,-Qs.x,-ws.y,ws.x,0,-Ts.y,Ts.x,0,-Qs.y,Qs.x,0];return!au(e,Pr,Ir,Lr,cl)||(e=[1,0,0,0,1,0,0,0,1],!au(e,Pr,Ir,Lr,cl))?!1:(hl.crossVectors(ws,Ts),e=[hl.x,hl.y,hl.z],au(e,Pr,Ir,Lr,cl))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ai).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ai).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(rs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),rs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),rs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),rs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),rs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),rs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),rs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),rs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(rs),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},rs=[new L,new L,new L,new L,new L,new L,new L,new L],Ai=new L,ll=new Xi,Pr=new L,Ir=new L,Lr=new L,ws=new L,Ts=new L,Qs=new L,Ua=new L,cl=new L,hl=new L,tr=new L;function au(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){tr.fromArray(n,r);let o=s.x*Math.abs(tr.x)+s.y*Math.abs(tr.y)+s.z*Math.abs(tr.z),c=t.dot(tr),l=e.dot(tr),h=i.dot(tr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var sn=new L,ul=new dt,Rg=0,wn=class extends Ri{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rg++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=td,this.updateRanges=[],this.gpuType=yi,this.version=0,this._normalizationScale=t!==void 0?lh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ul.fromBufferAttribute(this,e),ul.applyMatrix3(t),this.setXY(e,ul.x,ul.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)sn.fromBufferAttribute(this,e),sn.applyMatrix3(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)sn.fromBufferAttribute(this,e),sn.applyMatrix4(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)sn.fromBufferAttribute(this,e),sn.applyNormalMatrix(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)sn.fromBufferAttribute(this,e),sn.transformDirection(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):sd(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):rd(t,this.array)}};var no=class extends wn{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var io=class extends wn{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var he=class extends wn{constructor(t,e,i){super(new Float32Array(t),e,i)}},Cg=new Xi,Fa=new L,ou=new L,cs=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Cg.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fa.subVectors(t,this.center);let e=Fa.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Fa,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ou.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fa.copy(t.center).add(ou)),this.expandByPoint(Fa.copy(t.center).sub(ou))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pg=0,_i=new oe,lu=new je,Dr=new L,ri=new Xi,Oa=new Xi,_n=new L,Ze=class n extends Ri{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pg++}),this.uuid=ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(eg(t)?io:no)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ae().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return _i.makeRotationFromQuaternion(t),this.applyMatrix4(_i),this}rotateX(t){return _i.makeRotationX(t),this.applyMatrix4(_i),this}rotateY(t){return _i.makeRotationY(t),this.applyMatrix4(_i),this}rotateZ(t){return _i.makeRotationZ(t),this.applyMatrix4(_i),this}translate(t,e,i){return _i.makeTranslation(t,e,i),this.applyMatrix4(_i),this}scale(t,e,i){return _i.makeScale(t,e,i),this.applyMatrix4(_i),this}lookAt(t){return lu.lookAt(t),lu.updateMatrix(),this.applyMatrix4(lu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Dr).negate(),this.translate(Dr.x,Dr.y,Dr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new he(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&te("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];ri.setFromBufferAttribute(r),this.morphTargetsRelative?(_n.addVectors(this.boundingBox.min,ri.min),this.boundingBox.expandByPoint(_n),_n.addVectors(this.boundingBox.max,ri.max),this.boundingBox.expandByPoint(_n)):(this.boundingBox.expandByPoint(ri.min),this.boundingBox.expandByPoint(ri.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ie('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cs);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let i=this.boundingSphere.center;if(ri.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Oa.setFromBufferAttribute(o),this.morphTargetsRelative?(_n.addVectors(ri.min,Oa.min),ri.expandByPoint(_n),_n.addVectors(ri.max,Oa.max),ri.expandByPoint(_n)):(ri.expandByPoint(Oa.min),ri.expandByPoint(Oa.max))}ri.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)_n.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(_n));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)_n.fromBufferAttribute(o,l),c&&(Dr.fromBufferAttribute(t,l),_n.add(Dr)),s=Math.max(s,i.distanceToSquared(_n))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ie('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ie("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new wn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(i.count);for(let C=0;C<i.count;C++)o[C]=new L,c[C]=new L;let h=new L,u=new L,d=new L,f=new dt,p=new dt,y=new dt,m=new L,g=new L;function v(C,A,I){l[C]=l[A]=l[I]=1,h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,A),d.fromBufferAttribute(i,I),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,A),y.fromBufferAttribute(r,I),u.sub(h),d.sub(h),p.sub(f),y.sub(f);let U=1/(p.x*y.y-y.x*p.y);isFinite(U)&&(m.copy(u).multiplyScalar(y.y).addScaledVector(d,-p.y).multiplyScalar(U),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-y.x).multiplyScalar(U),o[C].add(m),o[A].add(m),o[I].add(m),c[C].add(g),c[A].add(g),c[I].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let C=0,A=b.length;C<A;++C){let I=b[C],U=I.start,H=I.count;for(let P=U,B=U+H;P<B;P+=3)v(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let M=new L,w=new L,T=new L,_=new L;function x(C){T.fromBufferAttribute(s,C),_.copy(T);let A=o[C];M.copy(A),M.sub(T.multiplyScalar(T.dot(A))).normalize(),w.crossVectors(_,A);let U=w.dot(c[C])<0?-1:1;a.setXYZW(C,M.x,M.y,M.z,U)}for(let C=0,A=i.count;C<A;++C)l[C]&&x(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new wn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let s=new L,r=new L,a=new L,o=new L,c=new L,l=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),y=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,p),c.fromBufferAttribute(i,y),l.fromBufferAttribute(i,m),o.add(h),c.add(h),l.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(y,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)_n.fromBufferAttribute(t,e),_n.normalize(),t.setXYZ(e,_n.x,_n.y,_n.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),f=0,p=0;for(let y=0,m=c.length;y<m;y++){o.isInterleavedBufferAttribute?f=c[y]*o.data.stride+o.offset:f=c[y]*h;for(let g=0;g<h;g++)d[p++]=l[f++]}return new wn(d,h,u)}if(this.index===null)return te("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,i);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=t(d,i);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let l=i[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kl=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=td,this.updateRanges=[],this.version=0,this.uuid=ms()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=zf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=zf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function zf(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ms()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var qn=new L,so=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?lh(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)qn.fromBufferAttribute(this,e),qn.applyMatrix4(t),this.setXYZ(e,qn.x,qn.y,qn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)qn.fromBufferAttribute(this,e),qn.applyNormalMatrix(t),this.setXYZ(e,qn.x,qn.y,qn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)qn.fromBufferAttribute(this,e),qn.transformDirection(t),this.setXYZ(e,qn.x,qn.y,qn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Qa("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new wn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Qa("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):sd(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):rd(t,this.data.array)}},cu=new L,Ig=new L,Lg=new ae,ai=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=cu.subVectors(i,e).cross(Ig.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(cu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Lg.getNormalMatrix(t),s=this.coplanarPoint(cu).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Dg=0,Ci=class extends Ri{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Dg++}),this.uuid=ms(),this.name="",this.type="Material",this.blending=da,this.side=Bs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Fu,this.blendDst=Ou,this.blendEquation=dr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new se(0,0,0),this.blendAlpha=0,this.depthFunc=Wr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ol,this.stencilZFail=Ol,this.stencilZPass=Ol,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){te(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){te(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new se().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ai().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new dt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new dt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Kr=class extends Ci{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new se(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Nr,Ba=new L,Ur=new L,Fr=new L,Or=new dt,ka=new dt,$p=new oe,dl=new L,za=new L,fl=new L,Hf=new dt,hu=new dt,Gf=new dt,ro=class extends je{constructor(t=new Kr){if(super(),this.isSprite=!0,this.type="Sprite",Nr===void 0){Nr=new Ze;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Kl(e,5);Nr.setIndex([0,1,2,0,2,3]),Nr.setAttribute("position",new so(i,3,0,!1)),Nr.setAttribute("uv",new so(i,2,3,!1))}this.geometry=Nr,this.material=t,this.center=new dt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&ie('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ur.setFromMatrixScale(this.matrixWorld),$p.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Fr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ur.multiplyScalar(-Fr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;pl(dl.set(-.5,-.5,0),Fr,a,Ur,s,r),pl(za.set(.5,-.5,0),Fr,a,Ur,s,r),pl(fl.set(.5,.5,0),Fr,a,Ur,s,r),Hf.set(0,0),hu.set(1,0),Gf.set(1,1);let o=t.ray.intersectTriangle(dl,za,fl,!1,Ba);if(o===null&&(pl(za.set(-.5,.5,0),Fr,a,Ur,s,r),hu.set(0,1),o=t.ray.intersectTriangle(dl,fl,za,!1,Ba),o===null))return;let c=t.ray.origin.distanceTo(Ba);c<t.near||c>t.far||e.push({distance:c,point:Ba.clone(),uv:Hi.getInterpolation(Ba,dl,za,fl,Hf,hu,Gf,new dt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e}};function pl(n,t,e,i,s,r){Or.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(ka.x=r*Or.x-s*Or.y,ka.y=s*Or.x+r*Or.y):ka.copy(Or),n.copy(t),n.x+=ka.x,n.y+=ka.y,n.applyMatrix4($p)}var as=new L,uu=new L,ml=new L,gl=new L,Rs=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,as)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=as.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(as.copy(this.origin).addScaledVector(this.direction,e),as.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){uu.copy(t).add(e).multiplyScalar(.5),ml.copy(e).sub(t).normalize(),gl.copy(this.origin).sub(uu);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ml),o=gl.dot(this.direction),c=-gl.dot(ml),l=gl.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*c-o,d=a*o-c,p=r*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=p?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(uu).addScaledVector(ml,d),f}intersectSphere(t,e){if(t.radius<0)return null;as.subVectors(t.center,this.origin);let i=as.dot(this.direction),s=as.dot(as)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(i=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(i=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,as)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,p=e.x-a.x,y=e.y-a.y,m=e.z-a.z,g=i.x-a.x,v=i.y-a.y,b=i.z-a.z,M=Math.abs(c),w=Math.abs(l),T=Math.abs(h),_,x,C,A,I,U,H,P,B,V,G,ft;if(M>=w&&M>=T?(C=c,U=u,B=p,ft=g,c>=0?(_=l,x=h,A=d,I=f,H=y,P=m,V=v,G=b):(_=h,x=l,A=f,I=d,H=m,P=y,V=b,G=v)):w>=T?(C=l,U=d,B=y,ft=v,l>=0?(_=h,x=c,A=f,I=u,H=m,P=p,V=b,G=g):(_=c,x=h,A=u,I=f,H=p,P=m,V=g,G=b)):(C=h,U=f,B=m,ft=b,h>=0?(_=c,x=l,A=u,I=d,H=p,P=y,V=g,G=v):(_=l,x=c,A=d,I=u,H=y,P=p,V=v,G=g)),C===0)return null;let Z=_/C,nt=x/C,ht=1/C,rt=A-Z*U,zt=I-nt*U,j=H-Z*B,Mt=P-nt*B,Bt=V-Z*ft,Gt=G-nt*ft,Et=Bt*Mt-Gt*j,Zt=rt*Gt-zt*Bt,W=j*zt-Mt*rt;if(s){if(Et<0||Zt<0||W<0)return null}else if((Et<0||Zt<0||W<0)&&(Et>0||Zt>0||W>0))return null;let J=Et+Zt+W;if(J===0)return null;let O=ht*(Et*U+Zt*B+W*ft);return(J>0?O<0:O>0)?null:this.at(O/J,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ve=class extends Ci{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.combine=Mc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Vf=new oe,er=new Rs,_l=new cs,Wf=new L,xl=new L,yl=new L,vl=new L,du=new L,Ml=new L,Xf=new L,Sl=new L,Me=class extends je{constructor(t=new Ze,e=new ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Ml.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(du.fromBufferAttribute(u,t),a?Ml.addScaledVector(du,h):Ml.addScaledVector(du.sub(e),h))}e.add(Ml)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),_l.copy(i.boundingSphere),_l.applyMatrix4(r),er.copy(t.ray).recast(t.near),!(_l.containsPoint(er.origin)===!1&&(er.intersectSphere(_l,Wf)===null||er.origin.distanceToSquared(Wf)>(t.far-t.near)**2))&&(Vf.copy(r).invert(),er.copy(t.ray).applyMatrix4(Vf),!(i.boundingBox!==null&&er.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,er)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let m=d[p],g=a[m.materialIndex],v=Math.max(m.start,f.start),b=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=v,w=b;M<w;M+=3){let T=o.getX(M),_=o.getX(M+1),x=o.getX(M+2);s=bl(this,g,t,i,l,h,u,T,_,x),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=p,g=y;m<g;m+=3){let v=o.getX(m),b=o.getX(m+1),M=o.getX(m+2);s=bl(this,a,t,i,l,h,u,v,b,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let m=d[p],g=a[m.materialIndex],v=Math.max(m.start,f.start),b=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let M=v,w=b;M<w;M+=3){let T=M,_=M+1,x=M+2;s=bl(this,g,t,i,l,h,u,T,_,x),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(c.count,f.start+f.count);for(let m=p,g=y;m<g;m+=3){let v=m,b=m+1,M=m+2;s=bl(this,a,t,i,l,h,u,v,b,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Ng(n,t,e,i,s,r,a,o){let c;if(t.side===An?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,t.side===Bs,o),c===null)return null;Sl.copy(o),Sl.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(Sl);return l<e.near||l>e.far?null:{distance:l,point:Sl.clone(),object:n}}function bl(n,t,e,i,s,r,a,o,c,l){n.getVertexPosition(o,xl),n.getVertexPosition(c,yl),n.getVertexPosition(l,vl);let h=Ng(n,t,e,i,xl,yl,vl,Xf);if(h){let u=new L;Hi.getBarycoord(Xf,xl,yl,vl,u),s&&(h.uv=Hi.getInterpolatedAttribute(s,o,c,l,u,new dt)),r&&(h.uv1=Hi.getInterpolatedAttribute(r,o,c,l,u,new dt)),a&&(h.normal=Hi.getInterpolatedAttribute(a,o,c,l,u,new L),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new L,materialIndex:0};Hi.getNormal(xl,yl,vl,d.normal),h.face=d,h.barycoord=u}return h}var ao=class extends Tn{constructor(t=null,e=1,i=1,s,r,a,o,c,l=yn,h=yn,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var oo=class extends wn{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Br=new oe,qf=new oe,El=[],Yf=new Xi,Ug=new oe,Ha=new Me,Ga=new cs,rn=class extends Me{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new oo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Ug)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Xi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Br),Yf.copy(t.boundingBox).applyMatrix4(Br),this.boundingBox.union(Yf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new cs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Br),Ga.copy(t.boundingSphere).applyMatrix4(Br),this.boundingSphere.union(Ga)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Ha.geometry=this.geometry,Ha.material=this.material,Ha.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ga.copy(this.boundingSphere),Ga.applyMatrix4(i),t.ray.intersectsSphere(Ga)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Br),qf.multiplyMatrices(i,Br),Ha.matrixWorld=qf,Ha.raycast(t,El);for(let a=0,o=El.length;a<o;a++){let c=El[a];c.instanceId=r,c.object=this,e.push(c)}El.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new oo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ao(new Float32Array(s*this.count),s,this.count,Rc,yi));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<i.length;l++)a+=i[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*t;return r[c]=o,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},nr=new cs,Fg=new dt(.5,.5),wl=new L,Cs=class{constructor(t=new ai,e=new ai,i=new ai,s=new ai,r=new ai,a=new ai){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=xi,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],y=r[9],m=r[10],g=r[11],v=r[12],b=r[13],M=r[14],w=r[15];if(s[0].setComponents(l-a,f-h,g-p,w-v).normalize(),s[1].setComponents(l+a,f+h,g+p,w+v).normalize(),s[2].setComponents(l+o,f+u,g+y,w+b).normalize(),s[3].setComponents(l-o,f-u,g-y,w-b).normalize(),i)s[4].setComponents(c,d,m,M).normalize(),s[5].setComponents(l-c,f-d,g-m,w-M).normalize();else if(s[4].setComponents(l-c,f-d,g-m,w-M).normalize(),e===xi)s[5].setComponents(l+c,f+d,g+m,w+M).normalize();else if(e===Xr)s[5].setComponents(c,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),nr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),nr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(nr)}intersectsSprite(t){nr.center.set(0,0,0);let e=Fg.distanceTo(t.center);return nr.radius=.7071067811865476+e,nr.applyMatrix4(t.matrixWorld),this.intersectsSphere(nr)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(wl.x=s.normal.x>0?t.max.x:t.min.x,wl.y=s.normal.y>0?t.max.y:t.min.y,wl.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(wl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Zf=new oe,$l=class n{constructor(){this.coordinateSystem=xi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Zf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Cs),i[s].setFromProjectionMatrix(Zf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Cs),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new n().copy(this)}};var Ps=class extends Ci{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new se(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},jl=new L,Ql=new L,Jf=new oe,Va=new Rs,Tl=new cs,fu=new L,Kf=new L,$r=class extends je{constructor(t=new Ze,e=new Ps){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)jl.fromBufferAttribute(e,s-1),Ql.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=jl.distanceTo(Ql);t.setAttribute("lineDistance",new he(i,1))}else te("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Tl.copy(i.boundingSphere),Tl.applyMatrix4(s),Tl.radius+=r,t.ray.intersectsSphere(Tl)===!1)return;Jf.copy(s).invert(),Va.copy(t.ray).applyMatrix4(Jf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=f,m=p-1;y<m;y+=l){let g=h.getX(y),v=h.getX(y+1),b=Al(this,t,Va,c,g,v,y);b&&e.push(b)}if(this.isLineLoop){let y=h.getX(p-1),m=h.getX(f),g=Al(this,t,Va,c,y,m,p-1);g&&e.push(g)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let y=f,m=p-1;y<m;y+=l){let g=Al(this,t,Va,c,y,y+1,y);g&&e.push(g)}if(this.isLineLoop){let y=Al(this,t,Va,c,p-1,f,p-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Al(n,t,e,i,s,r,a){let o=n.geometry.attributes.position;if(jl.fromBufferAttribute(o,s),Ql.fromBufferAttribute(o,r),e.distanceSqToSegment(jl,Ql,fu,Kf)>i)return;fu.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(fu);if(!(l<t.near||l>t.far))return{distance:l,point:Kf.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var $f=new L,jf=new L,jr=class extends $r{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)$f.fromBufferAttribute(e,s),jf.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+$f.distanceTo(jf);t.setAttribute("lineDistance",new he(i,1))}else te("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var lo=class extends Tn{constructor(t=[],e=fr,i,s,r,a,o,c,l,h){super(t,e,i,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Qr=class extends Tn{constructor(t,e,i,s,r,a,o,c,l){super(t,e,i,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var hs=class extends Tn{constructor(t,e,i=Pi,s,r,a,o=yn,c=yn,l,h=ls,u=1){if(h!==ls&&h!==fs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,c,h,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Yr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},co=class extends hs{constructor(t,e=Pi,i=fr,s,r,a=yn,o=yn,c,l=ls){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,s,r,a,o,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ho=class extends Tn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},tn=class n extends Ze{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,e,t,a,r,0),p("z","y","x",1,-1,i,e,-t,a,r,1),p("x","z","y",1,1,t,i,e,s,a,2),p("x","z","y",1,-1,t,i,-e,s,a,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(u,2));function p(y,m,g,v,b,M,w,T,_,x,C){let A=M/_,I=w/x,U=M/2,H=w/2,P=T/2,B=_+1,V=x+1,G=0,ft=0,Z=new L;for(let nt=0;nt<V;nt++){let ht=nt*I-H;for(let rt=0;rt<B;rt++){let zt=rt*A-U;Z[y]=zt*v,Z[m]=ht*b,Z[g]=P,l.push(Z.x,Z.y,Z.z),Z[y]=0,Z[m]=0,Z[g]=T>0?1:-1,h.push(Z.x,Z.y,Z.z),u.push(rt/_),u.push(1-nt/x),G+=1}}for(let nt=0;nt<x;nt++)for(let ht=0;ht<_;ht++){let rt=d+ht+B*nt,zt=d+ht+B*(nt+1),j=d+(ht+1)+B*(nt+1),Mt=d+(ht+1)+B*nt;c.push(rt,zt,Mt),c.push(zt,j,Mt),ft+=6}o.addGroup(f,ft,C),f+=ft,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ta=class n extends Ze{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],c=[],l=new L,h=new dt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=i+u/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new he(a,3)),this.setAttribute("normal",new he(o,3)),this.setAttribute("uv",new he(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.segments,t.thetaStart,t.thetaLength)}},He=class n extends Ze{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,y=[],m=i/2,g=0;v(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(d,3)),this.setAttribute("uv",new he(f,2));function v(){let M=new L,w=new L,T=0,_=(e-t)/i;for(let x=0;x<=r;x++){let C=[],A=x/r,I=A*(e-t)+t;for(let U=0;U<=s;U++){let H=U/s,P=H*c+o,B=Math.sin(P),V=Math.cos(P);w.x=I*B,w.y=-A*i+m,w.z=I*V,u.push(w.x,w.y,w.z),M.set(B,_,V).normalize(),d.push(M.x,M.y,M.z),f.push(H,1-A),C.push(p++)}y.push(C)}for(let x=0;x<s;x++)for(let C=0;C<r;C++){let A=y[C][x],I=y[C+1][x],U=y[C+1][x+1],H=y[C][x+1];(t>0||C!==0)&&(h.push(A,I,H),T+=3),(e>0||C!==r-1)&&(h.push(I,U,H),T+=3)}l.addGroup(g,T,0),g+=T}function b(M){let w=p,T=new dt,_=new L,x=0,C=M===!0?t:e,A=M===!0?1:-1;for(let U=1;U<=s;U++)u.push(0,m*A,0),d.push(0,A,0),f.push(.5,.5),p++;let I=p;for(let U=0;U<=s;U++){let P=U/s*c+o,B=Math.cos(P),V=Math.sin(P);_.x=C*V,_.y=m*A,_.z=C*B,u.push(_.x,_.y,_.z),d.push(0,A,0),T.x=B*.5+.5,T.y=V*.5*A+.5,f.push(T.x,T.y),p++}for(let U=0;U<s;U++){let H=w+U,P=I+U;M===!0?h.push(P,P+1,H):h.push(P+1,P,H),x+=3}l.addGroup(g,x,M===!0?1:2),g+=x}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ea=class n extends He{constructor(t=1,e=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},tc=class n extends Ze{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],a=[];o(s),l(i),h(),this.setAttribute("position",new he(r,3)),this.setAttribute("normal",new he(r.slice(),3)),this.setAttribute("uv",new he(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let b=new L,M=new L,w=new L;for(let T=0;T<e.length;T+=3)f(e[T+0],b),f(e[T+1],M),f(e[T+2],w),c(b,M,w,v)}function c(v,b,M,w){let T=w+1,_=[];for(let x=0;x<=T;x++){_[x]=[];let C=v.clone().lerp(M,x/T),A=b.clone().lerp(M,x/T),I=T-x;for(let U=0;U<=I;U++)U===0&&x===T?_[x][U]=C:_[x][U]=C.clone().lerp(A,U/I)}for(let x=0;x<T;x++)for(let C=0;C<2*(T-x)-1;C++){let A=Math.floor(C/2);C%2===0?(d(_[x][A+1]),d(_[x+1][A]),d(_[x][A])):(d(_[x][A+1]),d(_[x+1][A+1]),d(_[x+1][A]))}}function l(v){let b=new L;for(let M=0;M<r.length;M+=3)b.x=r[M+0],b.y=r[M+1],b.z=r[M+2],b.normalize().multiplyScalar(v),r[M+0]=b.x,r[M+1]=b.y,r[M+2]=b.z}function h(){let v=new L;for(let b=0;b<r.length;b+=3){v.x=r[b+0],v.y=r[b+1],v.z=r[b+2];let M=m(v)/2/Math.PI+.5,w=g(v)/Math.PI+.5;a.push(M,1-w)}p(),u()}function u(){for(let v=0;v<a.length;v+=6){let b=a[v+0],M=a[v+2],w=a[v+4],T=Math.max(b,M,w),_=Math.min(b,M,w);T>.9&&_<.1&&(b<.2&&(a[v+0]+=1),M<.2&&(a[v+2]+=1),w<.2&&(a[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,b){let M=v*3;b.x=t[M+0],b.y=t[M+1],b.z=t[M+2]}function p(){let v=new L,b=new L,M=new L,w=new L,T=new dt,_=new dt,x=new dt;for(let C=0,A=0;C<r.length;C+=9,A+=6){v.set(r[C+0],r[C+1],r[C+2]),b.set(r[C+3],r[C+4],r[C+5]),M.set(r[C+6],r[C+7],r[C+8]),T.set(a[A+0],a[A+1]),_.set(a[A+2],a[A+3]),x.set(a[A+4],a[A+5]),w.copy(v).add(b).add(M).divideScalar(3);let I=m(w);y(T,A+0,v,I),y(_,A+2,b,I),y(x,A+4,M,I)}}function y(v,b,M,w){w<0&&v.x===1&&(a[b]=v.x-1),M.x===0&&M.z===0&&(a[b]=w/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.detail)}};var Rl=new L,Cl=new L,pu=new L,Pl=new Hi,na=class extends Ze{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let s=Math.pow(10,4),r=Math.cos(Gr*e),a=t.getIndex(),o=t.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),d=new Map,f=[];for(let p=0;p<c;p+=3){a?(l[0]=a.getX(p),l[1]=a.getX(p+1),l[2]=a.getX(p+2)):(l[0]=p,l[1]=p+1,l[2]=p+2);let{a:y,b:m,c:g}=Pl;if(y.fromBufferAttribute(o,l[0]),m.fromBufferAttribute(o,l[1]),g.fromBufferAttribute(o,l[2]),Pl.getNormal(pu),u[0]=`${Math.round(y.x*s)},${Math.round(y.y*s)},${Math.round(y.z*s)}`,u[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[2]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let v=0;v<3;v++){let b=(v+1)%3,M=u[v],w=u[b],T=Pl[h[v]],_=Pl[h[b]],x=`${M}_${w}`,C=`${w}_${M}`,A=d.get(C);A?(pu.dot(A.normal)<=r&&(f.push(T.x,T.y,T.z),f.push(_.x,_.y,_.z)),d.set(C,null)):d.has(x)||d.set(x,{index0:l[v],index1:l[b],normal:pu.clone()})}}for(let p of d.values())if(p){let{index0:y,index1:m}=p;Rl.fromBufferAttribute(o,y),Cl.fromBufferAttribute(o,m),f.push(Rl.x,Rl.y,Rl.z),f.push(Cl.x,Cl.y,Cl.z)}this.setAttribute("position",new he(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},li=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){te("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=i[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===a)return s/(r-1);let h=i[s],d=i[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new dt:new L);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new L,s=[],r=[],a=[],o=new L,c=new oe;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,i.set(1,0,0)),u<=l&&(l=u,i.set(0,1,0)),d<=l&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(fe(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(fe(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},ia=class extends li{constructor(t=0,e=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new dt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ec=class extends ia{constructor(t,e,i,s,r,a){super(t,e,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function od(){let n=0,t=0,e=0,i=0;function s(r,a,o,c){n=r,t=o,e=-3*r+3*a-2*o-c,i=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let d=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return n+t*r+e*a+i*o}}}var Qf=new L,tp=new L,mu=new od,gu=new od,_u=new od,sa=class extends li{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new L){let i=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(tp.subVectors(s[0],s[1]).add(s[0]),l=tp);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Qf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Qf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),p<1e-4&&(p=y),m<1e-4&&(m=y),mu.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,p,y,m),gu.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,p,y,m),_u.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,p,y,m)}else this.curveType==="catmullrom"&&(mu.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),gu.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),_u.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return i.set(mu.calc(c),gu.calc(c),_u.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new L().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function ep(n,t,e,i,s){let r=(i-t)*.5,a=(s-e)*.5,o=n*n,c=n*o;return(2*e-2*i+r+a)*c+(-3*e+3*i-2*r-a)*o+r*n+e}function Og(n,t){let e=1-n;return e*e*t}function Bg(n,t){return 2*(1-n)*n*t}function kg(n,t){return n*n*t}function Ya(n,t,e,i){return Og(n,t)+Bg(n,e)+kg(n,i)}function zg(n,t){let e=1-n;return e*e*e*t}function Hg(n,t){let e=1-n;return 3*e*e*n*t}function Gg(n,t){return 3*(1-n)*n*n*t}function Vg(n,t){return n*n*n*t}function Za(n,t,e,i,s){return zg(n,t)+Hg(n,e)+Gg(n,i)+Vg(n,s)}var uo=class extends li{constructor(t=new dt,e=new dt,i=new dt,s=new dt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new dt){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Za(t,s.x,r.x,a.x,o.x),Za(t,s.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nc=class extends li{constructor(t=new L,e=new L,i=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new L){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Za(t,s.x,r.x,a.x,o.x),Za(t,s.y,r.y,a.y,o.y),Za(t,s.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},fo=class extends li{constructor(t=new dt,e=new dt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new dt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new dt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ic=class extends li{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},po=class extends li{constructor(t=new dt,e=new dt,i=new dt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new dt){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(Ya(t,s.x,r.x,a.x),Ya(t,s.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},sc=class extends li{constructor(t=new L,e=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new L){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(Ya(t,s.x,r.x,a.x),Ya(t,s.y,r.y,a.y),Ya(t,s.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},mo=class extends li{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new dt){let i=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(ep(o,c.x,l.x,h.x,u.x),ep(o,c.y,l.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new dt().fromArray(s))}return this}},bu=Object.freeze({__proto__:null,ArcCurve:ec,CatmullRomCurve3:sa,CubicBezierCurve:uo,CubicBezierCurve3:nc,EllipseCurve:ia,LineCurve:fo,LineCurve3:ic,QuadraticBezierCurve:po,QuadraticBezierCurve3:sc,SplineCurve:mo}),rc=class extends li{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new bu[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(new bu[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},go=class extends rc{constructor(t){super(),this.type="Path",this.currentPoint=new dt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new fo(this.currentPoint.clone(),new dt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){let r=new po(this.currentPoint.clone(),new dt(t,e),new dt(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,a){let o=new uo(this.currentPoint.clone(),new dt(t,e),new dt(i,s),new dt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new mo(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,i,s,r,a),this}absarc(t,e,i,s,r,a){return this.absellipse(t,e,i,i,s,r,a),this}ellipse(t,e,i,s,r,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,i,s,r,a,o,c),this}absellipse(t,e,i,s,r,a,o,c){let l=new ia(t,e,i,s,r,a,o,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},ar=class extends go{constructor(t){super(t),this.uuid=ms(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(new go().fromJSON(s))}return this}};function Wg(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,r=jp(n,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(i&&(r=Jg(n,t,r,e)),n.length>80*e){o=n[0],c=n[1];let h=o,u=c;for(let d=e;d<s;d+=e){let f=n[d],p=n[d+1];f<o&&(o=f),p<c&&(c=p),f>h&&(h=f),p>u&&(u=p)}l=Math.max(h-o,u-c),l=l!==0?32767/l:0}return _o(r,a,e,o,c,l,0),a}function jp(n,t,e,i,s){let r;if(s===a_(n,t,e,i)>0)for(let a=t;a<e;a+=i)r=np(a/i|0,n[a],n[a+1],r);else for(let a=e-i;a>=t;a-=i)r=np(a/i|0,n[a],n[a+1],r);return r&&ra(r,r.next)&&(yo(r),r=r.next),r}function or(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(ra(e,e.next)||$e(e.prev,e,e.next)===0)){if(yo(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function _o(n,t,e,i,s,r,a){if(!n)return;!a&&r&&t_(n,i,s,r);let o=n;for(;n.prev!==n.next;){let c=n.prev,l=n.next;if(r?qg(n,i,s,r):Xg(n)){t.push(c.i,n.i,l.i),yo(n),n=l.next,o=l.next;continue}if(n=l,n===o){a?a===1?(n=Yg(or(n),t),_o(n,t,e,i,s,r,2)):a===2&&Zg(n,t,e,i,s,r):_o(or(n),t,e,i,s,r,1);break}}}function Xg(n){let t=n.prev,e=n,i=n.next;if($e(t,e,i)>=0)return!1;let s=t.x,r=e.x,a=i.x,o=t.y,c=e.y,l=i.y,h=Math.min(s,r,a),u=Math.min(o,c,l),d=Math.max(s,r,a),f=Math.max(o,c,l),p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Wa(s,o,r,c,a,l,p.x,p.y)&&$e(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function qg(n,t,e,i){let s=n.prev,r=n,a=n.next;if($e(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,h=s.y,u=r.y,d=a.y,f=Math.min(o,c,l),p=Math.min(h,u,d),y=Math.max(o,c,l),m=Math.max(h,u,d),g=Eu(f,p,t,e,i),v=Eu(y,m,t,e,i),b=n.prevZ,M=n.nextZ;for(;b&&b.z>=g&&M&&M.z<=v;){if(b.x>=f&&b.x<=y&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&Wa(o,h,c,u,l,d,b.x,b.y)&&$e(b.prev,b,b.next)>=0||(b=b.prevZ,M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==a&&Wa(o,h,c,u,l,d,M.x,M.y)&&$e(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;b&&b.z>=g;){if(b.x>=f&&b.x<=y&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&Wa(o,h,c,u,l,d,b.x,b.y)&&$e(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;M&&M.z<=v;){if(M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==a&&Wa(o,h,c,u,l,d,M.x,M.y)&&$e(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Yg(n,t){let e=n;do{let i=e.prev,s=e.next.next;!ra(i,s)&&tm(i,e,e.next,s)&&xo(i,s)&&xo(s,i)&&(t.push(i.i,e.i,s.i),yo(e),yo(e.next),e=n=s),e=e.next}while(e!==n);return or(e)}function Zg(n,t,e,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&i_(a,o)){let c=em(a,o);a=or(a,a.next),c=or(c,c.next),_o(a,t,e,i,s,r,0),_o(c,t,e,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Jg(n,t,e,i){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,c=r<a-1?t[r+1]*i:n.length,l=jp(n,o,c,i,!1);l===l.next&&(l.steiner=!0),s.push(n_(l))}s.sort(Kg);for(let r=0;r<s.length;r++)e=$g(s[r],e);return e}function Kg(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function $g(n,t){let e=jg(n,t);if(!e)return t;let i=em(e,n);return or(i,i.next),or(e,e.next)}function jg(n,t){let e=t,i=n.x,s=n.y,r=-1/0,a;if(ra(n,e))return e;do{if(ra(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,c=a.x,l=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=c&&i!==e.x&&Qp(s<l?i:r,s,c,l,s<l?r:i,s,e.x,e.y)){let u=Math.abs(s-e.y)/(i-e.x);xo(e,n)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Qg(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Qg(n,t){return $e(n.prev,n,t.prev)<0&&$e(t.next,n,n.next)<0}function t_(n,t,e,i){let s=n;do s.z===0&&(s.z=Eu(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,e_(s)}function e_(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,e*=2}while(t>1);return n}function Eu(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function n_(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Qp(n,t,e,i,s,r,a,o){return(s-a)*(t-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(i-o)}function Wa(n,t,e,i,s,r,a,o){return!(n===a&&t===o)&&Qp(n,t,e,i,s,r,a,o)}function i_(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!s_(n,t)&&(xo(n,t)&&xo(t,n)&&r_(n,t)&&($e(n.prev,n,t.prev)||$e(n,t.prev,t))||ra(n,t)&&$e(n.prev,n,n.next)>0&&$e(t.prev,t,t.next)>0)}function $e(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function ra(n,t){return n.x===t.x&&n.y===t.y}function tm(n,t,e,i){let s=Ll($e(n,t,e)),r=Ll($e(n,t,i)),a=Ll($e(e,i,n)),o=Ll($e(e,i,t));return!!(s!==r&&a!==o||s===0&&Il(n,e,t)||r===0&&Il(n,i,t)||a===0&&Il(e,n,i)||o===0&&Il(e,t,i))}function Il(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function Ll(n){return n>0?1:n<0?-1:0}function s_(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&tm(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function xo(n,t){return $e(n.prev,n,n.next)<0?$e(n,t,n.next)>=0&&$e(n,n.prev,t)>=0:$e(n,t,n.prev)<0||$e(n,n.next,t)<0}function r_(n,t){let e=n,i=!1,s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function em(n,t){let e=wu(n.i,n.x,n.y),i=wu(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function np(n,t,e,i){let s=wu(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function yo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function wu(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function a_(n,t,e,i){let s=0;for(let r=t,a=e-i;r<e;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Tu=class{static triangulate(t,e,i=2){return Wg(t,e,i)}},Wi=class n{static area(t){let e=t.length,i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],r=[];ip(t),sp(i,t);let a=t.length;e.forEach(ip);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,sp(i,e[c]);let o=Tu.triangulate(i,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function ip(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function sp(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}var aa=class n extends Ze{constructor(t=new ar([new dt(.5,.5),new dt(-.5,.5),new dt(-.5,-.5),new dt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,s=[],r=[];for(let o=0,c=t.length;o<c;o++){let l=t[o];a(l)}this.setAttribute("position",new he(s,3)),this.setAttribute("uv",new he(r,2)),this.computeVertexNormals();function a(o){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:o_,b,M=!1,w,T,_,x;if(g){b=g.getSpacedPoints(h),M=!0,d=!1;let z=g.isCatmullRomCurve3?g.closed:!1;w=g.computeFrenetFrames(h,z),T=new L,_=new L,x=new L}d||(m=0,f=0,p=0,y=0);let C=o.extractPoints(l),A=C.shape,I=C.holes;if(!Wi.isClockWise(A)){A=A.reverse();for(let z=0,et=I.length;z<et;z++){let Q=I[z];Wi.isClockWise(Q)&&(I[z]=Q.reverse())}}function H(z){let Q=10000000000000001e-36,at=z[0];for(let pt=1;pt<=z.length;pt++){let Ut=pt%z.length,vt=z[Ut],Kt=vt.x-at.x,jt=vt.y-at.y,re=Kt*Kt+jt*jt,N=Math.max(Math.abs(vt.x),Math.abs(vt.y),Math.abs(at.x),Math.abs(at.y)),K=Q*N*N;if(re<=K){z.splice(Ut,1),pt--;continue}at=vt}}H(A),I.forEach(H);let P=I.length,B=A;for(let z=0;z<P;z++){let et=I[z];A=A.concat(et)}function V(z,et,Q){return et||ie("ExtrudeGeometry: vec does not exist"),z.clone().addScaledVector(et,Q)}let G=A.length;function ft(z,et,Q){let at,pt,Ut,vt=z.x-et.x,Kt=z.y-et.y,jt=Q.x-z.x,re=Q.y-z.y,N=vt*vt+Kt*Kt,K=vt*re-Kt*jt;if(Math.abs(K)>Number.EPSILON){let gt=Math.sqrt(N),xt=Math.sqrt(jt*jt+re*re),st=et.x-Kt/gt,Vt=et.y+vt/gt,Ct=Q.x-re/xt,Ht=Q.y+jt/xt,R=((Ct-st)*re-(Ht-Vt)*jt)/(vt*re-Kt*jt);at=st+vt*R-z.x,pt=Vt+Kt*R-z.y;let S=at*at+pt*pt;if(S<=2)return new dt(at,pt);Ut=Math.sqrt(S/2)}else{let gt=!1;vt>Number.EPSILON?jt>Number.EPSILON&&(gt=!0):vt<-Number.EPSILON?jt<-Number.EPSILON&&(gt=!0):Math.sign(Kt)===Math.sign(re)&&(gt=!0),gt?(at=-Kt,pt=vt,Ut=Math.sqrt(N)):(at=vt,pt=Kt,Ut=Math.sqrt(N/2))}return new dt(at/Ut,pt/Ut)}let Z=[];for(let z=0,et=B.length,Q=et-1,at=z+1;z<et;z++,Q++,at++)Q===et&&(Q=0),at===et&&(at=0),Z[z]=ft(B[z],B[Q],B[at]);let nt=[],ht,rt=Z.concat();for(let z=0,et=P;z<et;z++){let Q=I[z];ht=[];for(let at=0,pt=Q.length,Ut=pt-1,vt=at+1;at<pt;at++,Ut++,vt++)Ut===pt&&(Ut=0),vt===pt&&(vt=0),ht[at]=ft(Q[at],Q[Ut],Q[vt]);nt.push(ht),rt=rt.concat(ht)}let zt;if(m===0)zt=Wi.triangulateShape(B,I);else{let z=[],et=[];for(let Q=0;Q<m;Q++){let at=Q/m,pt=f*Math.cos(at*Math.PI/2),Ut=p*Math.sin(at*Math.PI/2)+y;for(let vt=0,Kt=B.length;vt<Kt;vt++){let jt=V(B[vt],Z[vt],Ut);Zt(jt.x,jt.y,-pt),at===0&&z.push(jt)}for(let vt=0,Kt=P;vt<Kt;vt++){let jt=I[vt];ht=nt[vt];let re=[];for(let N=0,K=jt.length;N<K;N++){let gt=V(jt[N],ht[N],Ut);Zt(gt.x,gt.y,-pt),at===0&&re.push(gt)}at===0&&et.push(re)}}zt=Wi.triangulateShape(z,et)}let j=zt.length,Mt=p+y;for(let z=0;z<G;z++){let et=d?V(A[z],rt[z],Mt):A[z];M?(_.copy(w.normals[0]).multiplyScalar(et.x),T.copy(w.binormals[0]).multiplyScalar(et.y),x.copy(b[0]).add(_).add(T),Zt(x.x,x.y,x.z)):Zt(et.x,et.y,0)}for(let z=1;z<=h;z++)for(let et=0;et<G;et++){let Q=d?V(A[et],rt[et],Mt):A[et];M?(_.copy(w.normals[z]).multiplyScalar(Q.x),T.copy(w.binormals[z]).multiplyScalar(Q.y),x.copy(b[z]).add(_).add(T),Zt(x.x,x.y,x.z)):Zt(Q.x,Q.y,u/h*z)}for(let z=m-1;z>=0;z--){let et=z/m,Q=f*Math.cos(et*Math.PI/2),at=p*Math.sin(et*Math.PI/2)+y;for(let pt=0,Ut=B.length;pt<Ut;pt++){let vt=V(B[pt],Z[pt],at);Zt(vt.x,vt.y,u+Q)}for(let pt=0,Ut=I.length;pt<Ut;pt++){let vt=I[pt];ht=nt[pt];for(let Kt=0,jt=vt.length;Kt<jt;Kt++){let re=V(vt[Kt],ht[Kt],at);M?Zt(re.x,re.y+b[h-1].y,b[h-1].x+Q):Zt(re.x,re.y,u+Q)}}}Bt(),Gt();function Bt(){let z=s.length/3;if(d){let et=0,Q=G*et;for(let at=0;at<j;at++){let pt=zt[at];W(pt[2]+Q,pt[1]+Q,pt[0]+Q)}et=h+m*2,Q=G*et;for(let at=0;at<j;at++){let pt=zt[at];W(pt[0]+Q,pt[1]+Q,pt[2]+Q)}}else{for(let et=0;et<j;et++){let Q=zt[et];W(Q[2],Q[1],Q[0])}for(let et=0;et<j;et++){let Q=zt[et];W(Q[0]+G*h,Q[1]+G*h,Q[2]+G*h)}}i.addGroup(z,s.length/3-z,0)}function Gt(){let z=s.length/3,et=0;Et(B,et),et+=B.length;for(let Q=0,at=I.length;Q<at;Q++){let pt=I[Q];Et(pt,et),et+=pt.length}i.addGroup(z,s.length/3-z,1)}function Et(z,et){let Q=z.length;for(;--Q>=0;){let at=Q,pt=Q-1;pt<0&&(pt=z.length-1);for(let Ut=0,vt=h+m*2;Ut<vt;Ut++){let Kt=G*Ut,jt=G*(Ut+1),re=et+at+Kt,N=et+pt+Kt,K=et+pt+jt,gt=et+at+jt;J(re,N,K,gt)}}}function Zt(z,et,Q){c.push(z),c.push(et),c.push(Q)}function W(z,et,Q){O(z),O(et),O(Q);let at=s.length/3,pt=v.generateTopUV(i,s,at-3,at-2,at-1);Y(pt[0]),Y(pt[1]),Y(pt[2])}function J(z,et,Q,at){O(z),O(et),O(at),O(et),O(Q),O(at);let pt=s.length/3,Ut=v.generateSideWallUV(i,s,pt-6,pt-3,pt-2,pt-1);Y(Ut[0]),Y(Ut[1]),Y(Ut[3]),Y(Ut[1]),Y(Ut[2]),Y(Ut[3])}function O(z){s.push(c[z*3+0]),s.push(c[z*3+1]),s.push(c[z*3+2])}function Y(z){r.push(z.x),r.push(z.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return l_(e,i,t)}static fromJSON(t,e){let i=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];i.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new bu[s.type]().fromJSON(s)),new n(i,t.options)}},o_={generateTopUV:function(n,t,e,i,s){let r=t[e*3],a=t[e*3+1],o=t[i*3],c=t[i*3+1],l=t[s*3],h=t[s*3+1];return[new dt(r,a),new dt(o,c),new dt(l,h)]},generateSideWallUV:function(n,t,e,i,s,r){let a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[s*3],f=t[s*3+1],p=t[s*3+2],y=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new dt(a,1-c),new dt(l,1-u),new dt(d,1-p),new dt(y,1-g)]:[new dt(o,1-c),new dt(h,1-u),new dt(f,1-p),new dt(m,1-g)]}};function l_(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var oa=class n extends tc{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}},lr=class n extends Ze{constructor(t=[new dt(0,-.5),new dt(.5,0),new dt(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=fe(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/e,u=new L,d=new dt,f=new L,p=new L,y=new L,m=0,g=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:m=t[v+1].x-t[v].x,g=t[v+1].y-t[v].y,f.x=g*1,f.y=-m,f.z=g*0,y.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:y.normalize(),c.push(y.x,y.y,y.z);break;default:m=t[v+1].x-t[v].x,g=t[v+1].y-t[v].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),c.push(f.x,f.y,f.z),y.copy(p)}for(let v=0;v<=e;v++){let b=i+v*h*s,M=Math.sin(b),w=Math.cos(b);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*M,u.y=t[T].y,u.z=t[T].x*w,a.push(u.x,u.y,u.z),d.x=v/e,d.y=T/(t.length-1),o.push(d.x,d.y);let _=c[3*T+0]*M,x=c[3*T+1],C=c[3*T+0]*w;l.push(_,x,C)}}for(let v=0;v<e;v++)for(let b=0;b<t.length-1;b++){let M=b+v*t.length,w=M,T=M+t.length,_=M+t.length+1,x=M+1;r.push(w,T,x),r.push(_,x,T)}this.setIndex(r),this.setAttribute("position",new he(a,3)),this.setAttribute("uv",new he(o,2)),this.setAttribute("normal",new he(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.points,t.segments,t.phiStart,t.phiLength)}};var us=class n extends Ze{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),c=Math.floor(s),l=o+1,h=c+1,u=t/o,d=e/c,f=[],p=[],y=[],m=[];for(let g=0;g<h;g++){let v=g*d-a;for(let b=0;b<l;b++){let M=b*u-r;p.push(M,-v,0),y.push(0,0,1),m.push(b/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let v=0;v<o;v++){let b=v+l*g,M=v+l*(g+1),w=v+1+l*(g+1),T=v+1+l*g;f.push(b,M,T),f.push(M,w,T)}this.setIndex(f),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(y,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var Is=class n extends Ze{constructor(t=new ar([new dt(0,.5),new dt(-.5,-.5),new dt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],s=[],r=[],a=[],o=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(o,c,h),o+=c,c=0;this.setIndex(i),this.setAttribute("position",new he(s,3)),this.setAttribute("normal",new he(r,3)),this.setAttribute("uv",new he(a,2));function l(h){let u=s.length/3,d=h.extractPoints(e),f=d.shape,p=d.holes;Wi.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){let v=p[m];Wi.isClockWise(v)===!0&&(p[m]=v.reverse())}let y=Wi.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){let v=p[m];f=f.concat(v)}for(let m=0,g=f.length;m<g;m++){let v=f[m];s.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let m=0,g=y.length;m<g;m++){let v=y[m],b=v[0]+u,M=v[1]+u,w=v[2]+u;i.push(b,M,w),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return c_(e,t)}static fromJSON(t,e){let i=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];i.push(a)}return new n(i,t.curveSegments)}};function c_(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){let s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}var jn=class n extends Ze{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new L,d=new L,f=[],p=[],y=[],m=[];for(let g=0;g<=i;g++){let v=[],b=g/i,M=a+b*o,w=t*Math.cos(M),T=Math.sqrt(t*t-w*w),_=0;g===0&&a===0?_=.5/e:g===i&&c===Math.PI&&(_=-.5/e);for(let x=0;x<=e;x++){let C=x/e,A=s+C*r;u.x=-T*Math.cos(A),u.y=w,u.z=T*Math.sin(A),p.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),m.push(C+_,1-b),v.push(l++)}h.push(v)}for(let g=0;g<i;g++)for(let v=0;v<e;v++){let b=h[g][v+1],M=h[g][v],w=h[g+1][v],T=h[g+1][v+1];(g!==0||a>0)&&f.push(b,M,T),(g!==i-1||c<Math.PI)&&f.push(M,w,T)}this.setIndex(f),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(y,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var vo=class n extends Ze{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let c=[],l=[],h=[],u=[],d=new L,f=new L,p=new L;for(let y=0;y<=i;y++){let m=a+y/i*o;for(let g=0;g<=s;g++){let v=g/s*r;f.x=(t+e*Math.cos(m))*Math.cos(v),f.y=(t+e*Math.cos(m))*Math.sin(v),f.z=e*Math.sin(m),l.push(f.x,f.y,f.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(y/i)}}for(let y=1;y<=i;y++)for(let m=1;m<=s;m++){let g=(s+1)*y+m-1,v=(s+1)*(y-1)+m-1,b=(s+1)*(y-1)+m,M=(s+1)*y+m;c.push(g,v,M),c.push(v,b,M)}this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function mr(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(rp(s))s.isRenderTargetTexture?(te("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(rp(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function Fn(n){let t={};for(let e=0;e<n.length;e++){let i=mr(n[e]);for(let s in i)t[s]=i[s]}return t}function rp(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function h_(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function ld(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Te.workingColorSpace}var nm={clone:mr,merge:Fn},u_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,d_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,qi=class extends Ci{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=u_,this.fragmentShader=d_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=mr(t.uniforms),this.uniformsGroups=h_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new se().setHex(s.value);break;case"v2":this.uniforms[i].value=new dt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new L().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Ye().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ae().fromArray(s.value);break;case"m4":this.uniforms[i].value=new oe().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ac=class extends qi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Se=class extends Ci{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new se(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bo,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Mo=class extends Ci{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bo,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.combine=Mc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},oc=class extends Ci{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},lc=class extends Ci{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function kr(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Dl(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Ls=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},cc=class extends Ls{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vu,endingEnd:vu}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Mu:r=t,o=2*e-i;break;case Su:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Mu:a=t,c=2*i-e;break;case Su:a=1,c=i+s[1]-s[0];break;default:a=t-1,c=e}let l=(i-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-e)/(s-e),y=p*p,m=y*p,g=-d*m+2*d*y-d*p,v=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*p+1,b=(-1-f)*m+(1.5+f)*y+.5*p,M=f*m-f*y;for(let w=0;w!==o;++w)r[w]=g*a[h+w]+v*a[l+w]+b*a[c+w]+M*a[u+w];return r}},hc=class extends Ls{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(i-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},uc=class extends Ls{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},dc=class extends Ls{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(s-e),y=1-p;for(let m=0;m!==o;++m)r[m]=a[l+m]*y+a[c+m]*p;return r}let d=o*2,f=t-1;for(let p=0;p!==o;++p){let y=a[l+p],m=a[c+p],g=f*d+p*2,v=u[g],b=u[g+1],M=t*d+p*2,w=h[M],T=h[M+1],_=p_(i,e,v,w,s);r[p]=im(_,y,b,T,m)}return r}};function im(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function f_(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function p_(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=im(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let c=f_(r,t,e,i,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var ci=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=kr(e,this.TimeBufferType),this.values=kr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:kr(t.times,Array),values:kr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),Dl(t.settings)&&(i.settings={inTangents:kr(t.settings.inTangents,Array),outTangents:kr(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new uc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new hc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new cc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new dc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ja:e=this.InterpolantFactoryMethodDiscrete;break;case ql:e=this.InterpolantFactoryMethodLinear;break;case Fl:e=this.InterpolantFactoryMethodSmooth;break;case yu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return te("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ja;case this.InterpolantFactoryMethodLinear:return ql;case this.InterpolantFactoryMethodSmooth:return Fl;case this.InterpolantFactoryMethodBezier:return yu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;Dl(this.settings)&&(ap(this.settings.inTangents,t),ap(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;Dl(this.settings)&&(op(this.settings.inTangents,t),op(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ie("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ie("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){ie("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){ie("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&ng(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){ie("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Fl,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(s)c=!0;else{let u=o*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let y=e[u+p];if(y!==e[d+p]||y!==e[f+p]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,c=a*i,l=0;l!==i;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,Dl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function ap(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function op(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}ci.prototype.ValueTypeName="";ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=ql;var Ds=class extends ci{constructor(t,e,i){super(t,e,i)}};Ds.prototype.ValueTypeName="bool";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=Ja;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;var fc=class extends ci{constructor(t,e,i,s){super(t,e,i,s)}};fc.prototype.ValueTypeName="color";var pc=class extends ci{constructor(t,e,i,s){super(t,e,i,s)}};pc.prototype.ValueTypeName="number";var mc=class extends Ls{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-e)/(s-e),l=t*o;for(let h=l+o;l!==h;l+=4)vn.slerpFlat(r,0,a,l-o,a,l,c);return r}},So=class extends ci{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new mc(this.times,this.values,this.getValueSize(),t)}};So.prototype.ValueTypeName="quaternion";So.prototype.InterpolantFactoryMethodSmooth=void 0;var Ns=class extends ci{constructor(t,e,i){super(t,e,i)}};Ns.prototype.ValueTypeName="string";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=Ja;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var gc=class extends ci{constructor(t,e,i,s){super(t,e,i,s)}};gc.prototype.ValueTypeName="vector";var _c=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],p=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},sm=new _c,xc=class{constructor(t){this.manager=t!==void 0?t:sm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};xc.DEFAULT_MATERIAL_NAME="__DEFAULT";var cr=class extends je{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new se(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},bo=class extends cr{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(je.DEFAULT_UP),this.updateMatrix(),this.groundColor=new se(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},xu=new oe,lp=new L,cp=new L,la=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new dt(512,512),this.mapType=Qn,this.map=null,this.mapPass=null,this.matrix=new oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cs,this._frameExtents=new dt(1,1),this._viewportCount=1,this._viewports=[new Ye(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;lp.setFromMatrixPosition(t.matrixWorld),e.position.copy(lp),cp.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(cp),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){xu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(xu,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Xr||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(xu)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Nl=new L,Ul=new vn,zi=new L,Eo=class extends je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new oe,this.projectionMatrix=new oe,this.projectionMatrixInverse=new oe,this.coordinateSystem=xi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Nl,Ul,zi),zi.x===1&&zi.y===1&&zi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Nl,Ul,zi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Nl,Ul,zi),zi.x===1&&zi.y===1&&zi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Nl,Ul,zi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},As=new L,hp=new dt,up=new dt,xn=class extends Eo{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=sr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Gr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return sr*2*Math.atan(Math.tan(Gr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){As.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(As.x,As.y).multiplyScalar(-t/As.z),As.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(As.x,As.y).multiplyScalar(-t/As.z)}getViewSize(t,e){return this.getViewBounds(t,hp,up),e.subVectors(up,hp)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Gr*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Au=class extends la{constructor(){super(new xn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,i=sr*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(i!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=i,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},wo=class extends cr{constructor(t,e,i=0,s=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(je.DEFAULT_UP),this.updateMatrix(),this.target=new je,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Au}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Ru=class extends la{constructor(){super(new xn(90,1,.5,500)),this.isPointLightShadow=!0}},Us=class extends cr{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Ru}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},To=class extends Eo{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Cu=class extends la{constructor(){super(new To(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ao=class extends cr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(je.DEFAULT_UP),this.updateMatrix(),this.target=new je,this.shadow=new Cu}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var zr=-90,Hr=1,ca=class extends je{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new xn(zr,Hr,t,e);s.layers=this.layers,this.add(s);let r=new xn(zr,Hr,t,e);r.layers=this.layers,this.add(r);let a=new xn(zr,Hr,t,e);a.layers=this.layers,this.add(a);let o=new xn(zr,Hr,t,e);o.layers=this.layers,this.add(o);let c=new xn(zr,Hr,t,e);c.layers=this.layers,this.add(c);let l=new xn(zr,Hr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===xi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.mipmapsAutoUpdate=y,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},yc=class extends xn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var cd="\\[\\]\\.:\\/",m_=new RegExp("["+cd+"]","g"),hd="[^"+cd+"]",g_="[^"+cd.replace("\\.","")+"]",__=/((?:WC+[\/:])*)/.source.replace("WC",hd),x_=/(WCOD+)?/.source.replace("WCOD",g_),y_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",hd),v_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",hd),M_=new RegExp("^"+__+x_+y_+v_+"$"),S_=["material","materials","bones","map"],Pu=class{constructor(t,e,i){let s=i||qe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},qe=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(m_,"")}static parseTrackName(t){let e=M_.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);S_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=i(o.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){te("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ie("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ie("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ie("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){ie("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){ie("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;ie("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};qe.Composite=Pu;qe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};qe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};qe.prototype.GetterByBindingType=[qe.prototype._getValue_direct,qe.prototype._getValue_array,qe.prototype._getValue_arrayElement,qe.prototype._getValue_toArray];qe.prototype.SetterByBindingTypeAndVersioning=[[qe.prototype._setValue_direct,qe.prototype._setValue_direct_setNeedsUpdate,qe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_array,qe.prototype._setValue_array_setNeedsUpdate,qe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_arrayElement,qe.prototype._setValue_arrayElement_setNeedsUpdate,qe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_fromArray,qe.prototype._setValue_fromArray_setNeedsUpdate,qe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ab=new Float32Array(1);var dp=new oe,Ro=class{constructor(t,e,i=0,s=1/0){this.ray=new Rs(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new Zr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ie("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return dp.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(dp),this}intersectObject(t,e=!0,i=[]){return Iu(t,this,i,e),i.sort(fp),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Iu(t[s],this,i,e);return i.sort(fp),i}};function fp(n,t){return n.distance-t.distance}function Iu(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)Iu(r[a],t,e,!0)}}var ha=class{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=fe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(fe(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var gd=class gd{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};gd.prototype.isMatrix2=!0;var Lu=gd;var Co=class extends Ri{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function ud(n,t,e,i){let s=b_(i);switch(e){case Ju:return n*t;case Rc:return n*t/s.components*s.byteLength;case Cc:return n*t/s.components*s.byteLength;case ks:return n*t*2/s.components*s.byteLength;case Pc:return n*t*2/s.components*s.byteLength;case Ku:return n*t*3/s.components*s.byteLength;case Li:return n*t*4/s.components*s.byteLength;case Ic:return n*t*4/s.components*s.byteLength;case Lo:case Do:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case No:case Uo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Dc:case Uc:return Math.max(n,16)*Math.max(t,8)/4;case Lc:case Nc:return Math.max(n,8)*Math.max(t,8)/2;case Fc:case Oc:case kc:case zc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Bc:case Fo:case Hc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Gc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Vc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Wc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Xc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case qc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Yc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Zc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Jc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Kc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case $c:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case jc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Qc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case th:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case eh:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case nh:case ih:case sh:return Math.ceil(n/4)*Math.ceil(t/4)*16;case rh:case ah:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Oo:case oh:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function b_(n){switch(n){case Qn:case Xu:return{byteLength:1,components:1};case ma:case qu:case Ii:return{byteLength:2,components:1};case Tc:case Ac:return{byteLength:2,components:4};case Pi:case wc:case yi:return{byteLength:4,components:1};case Yu:case Zu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?te("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Tm(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function w_(n){let t=new WeakMap;function e(o,c){let l=o.array,h=o.usage,u=l.byteLength,d=n.createBuffer();n.bindBuffer(c,d),n.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=n.SHORT;else if(l instanceof Uint32Array)f=n.UNSIGNED_INT;else if(l instanceof Int32Array)f=n.INT;else if(l instanceof Int8Array)f=n.BYTE;else if(l instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,c,l){let h=c.array,u=c.updateRanges;if(n.bindBuffer(l,o),u.length===0)n.bufferSubData(l,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],y=u[f];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let y=u[f];n.bufferSubData(l,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(n.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var T_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,A_=`#ifdef USE_ALPHAHASH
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
#endif`,R_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,C_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,P_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,I_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,L_=`#ifdef USE_AOMAP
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
#endif`,D_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,N_=`#ifdef USE_BATCHING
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
#endif`,U_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,F_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,O_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,B_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,k_=`#ifdef USE_IRIDESCENCE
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
#endif`,z_=`#ifdef USE_BUMPMAP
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
#endif`,H_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,G_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,V_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,W_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,X_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,q_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Y_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Z_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,J_=`#define PI 3.141592653589793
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
} // validated`,K_=`vec3 transformedNormal = objectNormal;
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
#endif`,$_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,j_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Q_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ex="gl_FragColor = linearToOutputTexel( gl_FragColor );",nx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ix=`#ifdef USE_ENVMAP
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
#endif`,sx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,rx=`#ifdef USE_ENVMAP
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
#endif`,ax=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ox=`#ifdef USE_ENVMAP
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
#endif`,lx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ux=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dx=`#ifdef USE_GRADIENTMAP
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
}`,fx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,px=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,_x=`#ifdef USE_ENVMAP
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
#endif`,xx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sx=`PhysicalMaterial material;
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
#endif`,bx=`uniform sampler2D dfgLUT;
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
}`,Ex=`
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
#endif`,wx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Tx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ax=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Rx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Px=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ix=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ux=`#if defined( USE_POINTS_UV )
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
#endif`,Fx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ox=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,kx=`#if defined( USE_MORPHCOLORS )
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
#endif`,zx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hx=`#ifdef USE_MORPHTARGETS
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
#endif`,Gx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Wx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Xx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Zx=`#ifdef USE_NORMALMAP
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
#endif`,Jx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Kx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$x=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ty=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ey=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ny=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,iy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ry=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ay=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,oy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ly=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,hy=`float getShadowMask() {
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
}`,uy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dy=`#ifdef USE_SKINNING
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
#endif`,fy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,py=`#ifdef USE_SKINNING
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
#endif`,my=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_y=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,yy=`#ifdef USE_TRANSMISSION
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
#endif`,vy=`#ifdef USE_TRANSMISSION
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
#endif`,My=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,by=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ey=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ty=`uniform sampler2D t2D;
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
}`,Ay=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ry=`uniform float backgroundBlurriness;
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
}`,Cy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Py=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Iy=`#include <common>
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
}`,Ly=`#if DEPTH_PACKING == 3200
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
}`,Dy=`#define DISTANCE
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
}`,Ny=`#define DISTANCE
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
}`,Uy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Oy=`uniform float scale;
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
}`,By=`uniform vec3 diffuse;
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
}`,ky=`#include <common>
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
}`,zy=`uniform vec3 diffuse;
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
}`,Hy=`#define LAMBERT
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
}`,Gy=`#define LAMBERT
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
}`,Vy=`#define MATCAP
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
}`,Wy=`#define MATCAP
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
}`,Xy=`#define NORMAL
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
}`,qy=`#define NORMAL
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
}`,Yy=`#define PHONG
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
}`,Zy=`#define PHONG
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
}`,Jy=`#define STANDARD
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
}`,Ky=`#define STANDARD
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
}`,$y=`#define TOON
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
}`,jy=`#define TOON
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
}`,Qy=`uniform float size;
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
}`,tv=`uniform vec3 diffuse;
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
}`,ev=`#include <common>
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
}`,nv=`uniform vec3 color;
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
}`,iv=`uniform float rotation;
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
}`,sv=`uniform vec3 diffuse;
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
}`,xe={alphahash_fragment:T_,alphahash_pars_fragment:A_,alphamap_fragment:R_,alphamap_pars_fragment:C_,alphatest_fragment:P_,alphatest_pars_fragment:I_,aomap_fragment:L_,aomap_pars_fragment:D_,batching_pars_vertex:N_,batching_vertex:U_,begin_vertex:F_,beginnormal_vertex:O_,bsdfs:B_,iridescence_fragment:k_,bumpmap_pars_fragment:z_,clipping_planes_fragment:H_,clipping_planes_pars_fragment:G_,clipping_planes_pars_vertex:V_,clipping_planes_vertex:W_,color_fragment:X_,color_pars_fragment:q_,color_pars_vertex:Y_,color_vertex:Z_,common:J_,defaultnormal_vertex:K_,displacementmap_pars_vertex:$_,displacementmap_vertex:j_,emissivemap_fragment:Q_,emissivemap_pars_fragment:tx,colorspace_fragment:ex,colorspace_pars_fragment:nx,envmap_fragment:ix,envmap_common_pars_fragment:sx,envmap_pars_fragment:rx,envmap_pars_vertex:ax,envmap_physical_pars_fragment:_x,envmap_vertex:ox,fog_vertex:lx,fog_pars_vertex:cx,fog_fragment:hx,fog_pars_fragment:ux,gradientmap_pars_fragment:dx,lightmap_pars_fragment:fx,lights_lambert_fragment:px,lights_lambert_pars_fragment:mx,lights_pars_begin:gx,lights_toon_fragment:xx,lights_toon_pars_fragment:yx,lights_phong_fragment:vx,lights_phong_pars_fragment:Mx,lights_physical_fragment:Sx,lights_physical_pars_fragment:bx,lights_fragment_begin:Ex,lights_fragment_maps:wx,lights_fragment_end:Tx,lightprobes_pars_fragment:Ax,logdepthbuf_fragment:Rx,logdepthbuf_pars_fragment:Cx,logdepthbuf_pars_vertex:Px,logdepthbuf_vertex:Ix,map_fragment:Lx,map_pars_fragment:Dx,map_particle_fragment:Nx,map_particle_pars_fragment:Ux,metalnessmap_fragment:Fx,metalnessmap_pars_fragment:Ox,morphinstance_vertex:Bx,morphcolor_vertex:kx,morphnormal_vertex:zx,morphtarget_pars_vertex:Hx,morphtarget_vertex:Gx,normal_fragment_begin:Vx,normal_fragment_maps:Wx,normal_pars_fragment:Xx,normal_pars_vertex:qx,normal_vertex:Yx,normalmap_pars_fragment:Zx,clearcoat_normal_fragment_begin:Jx,clearcoat_normal_fragment_maps:Kx,clearcoat_pars_fragment:$x,iridescence_pars_fragment:jx,opaque_fragment:Qx,packing:ty,premultiplied_alpha_fragment:ey,project_vertex:ny,dithering_fragment:iy,dithering_pars_fragment:sy,roughnessmap_fragment:ry,roughnessmap_pars_fragment:ay,shadowmap_pars_fragment:oy,shadowmap_pars_vertex:ly,shadowmap_vertex:cy,shadowmask_pars_fragment:hy,skinbase_vertex:uy,skinning_pars_vertex:dy,skinning_vertex:fy,skinnormal_vertex:py,specularmap_fragment:my,specularmap_pars_fragment:gy,tonemapping_fragment:_y,tonemapping_pars_fragment:xy,transmission_fragment:yy,transmission_pars_fragment:vy,uv_pars_fragment:My,uv_pars_vertex:Sy,uv_vertex:by,worldpos_vertex:Ey,background_vert:wy,background_frag:Ty,backgroundCube_vert:Ay,backgroundCube_frag:Ry,cube_vert:Cy,cube_frag:Py,depth_vert:Iy,depth_frag:Ly,distance_vert:Dy,distance_frag:Ny,equirect_vert:Uy,equirect_frag:Fy,linedashed_vert:Oy,linedashed_frag:By,meshbasic_vert:ky,meshbasic_frag:zy,meshlambert_vert:Hy,meshlambert_frag:Gy,meshmatcap_vert:Vy,meshmatcap_frag:Wy,meshnormal_vert:Xy,meshnormal_frag:qy,meshphong_vert:Yy,meshphong_frag:Zy,meshphysical_vert:Jy,meshphysical_frag:Ky,meshtoon_vert:$y,meshtoon_frag:jy,points_vert:Qy,points_frag:tv,shadow_vert:ev,shadow_frag:nv,sprite_vert:iv,sprite_frag:sv},Ot={common:{diffuse:{value:new se(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ae}},envmap:{envMap:{value:null},envMapRotation:{value:new ae},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ae},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new se(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new se(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0},uvTransform:{value:new ae}},sprite:{diffuse:{value:new se(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}}},Ji={basic:{uniforms:Fn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.fog]),vertexShader:xe.meshbasic_vert,fragmentShader:xe.meshbasic_frag},lambert:{uniforms:Fn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new se(0)},envMapIntensity:{value:1}}]),vertexShader:xe.meshlambert_vert,fragmentShader:xe.meshlambert_frag},phong:{uniforms:Fn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new se(0)},specular:{value:new se(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:xe.meshphong_vert,fragmentShader:xe.meshphong_frag},standard:{uniforms:Fn([Ot.common,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.roughnessmap,Ot.metalnessmap,Ot.fog,Ot.lights,{emissive:{value:new se(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:xe.meshphysical_vert,fragmentShader:xe.meshphysical_frag},toon:{uniforms:Fn([Ot.common,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.gradientmap,Ot.fog,Ot.lights,{emissive:{value:new se(0)}}]),vertexShader:xe.meshtoon_vert,fragmentShader:xe.meshtoon_frag},matcap:{uniforms:Fn([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,{matcap:{value:null}}]),vertexShader:xe.meshmatcap_vert,fragmentShader:xe.meshmatcap_frag},points:{uniforms:Fn([Ot.points,Ot.fog]),vertexShader:xe.points_vert,fragmentShader:xe.points_frag},dashed:{uniforms:Fn([Ot.common,Ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:xe.linedashed_vert,fragmentShader:xe.linedashed_frag},depth:{uniforms:Fn([Ot.common,Ot.displacementmap]),vertexShader:xe.depth_vert,fragmentShader:xe.depth_frag},normal:{uniforms:Fn([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,{opacity:{value:1}}]),vertexShader:xe.meshnormal_vert,fragmentShader:xe.meshnormal_frag},sprite:{uniforms:Fn([Ot.sprite,Ot.fog]),vertexShader:xe.sprite_vert,fragmentShader:xe.sprite_frag},background:{uniforms:{uvTransform:{value:new ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:xe.background_vert,fragmentShader:xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ae}},vertexShader:xe.backgroundCube_vert,fragmentShader:xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:xe.cube_vert,fragmentShader:xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:xe.equirect_vert,fragmentShader:xe.equirect_frag},distance:{uniforms:Fn([Ot.common,Ot.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:xe.distance_vert,fragmentShader:xe.distance_frag},shadow:{uniforms:Fn([Ot.lights,Ot.fog,{color:{value:new se(0)},opacity:{value:1}}]),vertexShader:xe.shadow_vert,fragmentShader:xe.shadow_frag}};Ji.physical={uniforms:Fn([Ji.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ae},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ae},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ae},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ae},sheen:{value:0},sheenColor:{value:new se(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ae},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ae},attenuationDistance:{value:0},attenuationColor:{value:new se(0)},specularColor:{value:new se(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ae},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ae}}]),vertexShader:xe.meshphysical_vert,fragmentShader:xe.meshphysical_frag};var ch={r:0,b:0,g:0},rv=new oe,Am=new ae;Am.set(-1,0,0,0,1,0,0,0,1);function av(n,t,e,i,s,r){let a=new se(0),o=s===!0?0:1,c,l,h=null,u=0,d=null;function f(v){let b=v.isScene===!0?v.background:null;if(b&&b.isTexture){let M=v.backgroundBlurriness>0;b=t.get(b,M)}return b}function p(v){let b=!1,M=f(v);M===null?m(a,o):M&&M.isColor&&(m(M,1),b=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(v,b){let M=f(b);M&&M.isCubeTexture?(l===void 0&&(l=new Me(new tn(1,1,1),new qi({name:"BackgroundCubeMaterial",uniforms:mr(Ji.backgroundCube.uniforms),vertexShader:Ji.backgroundCube.vertexShader,fragmentShader:Ji.backgroundCube.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(w,T,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(rv.makeRotationFromEuler(b.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Am),l.material.toneMapped=Te.getTransfer(M.colorSpace)!==Ne,(h!==M||u!==M.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Me(new us(2,2),new qi({name:"BackgroundMaterial",uniforms:mr(Ji.background.uniforms),vertexShader:Ji.background.vertexShader,fragmentShader:Ji.background.fragmentShader,side:Bs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=Te.getTransfer(M.colorSpace)!==Ne,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function m(v,b){v.getRGB(ch,ld(n)),e.buffers.color.setClear(ch.r,ch.g,ch.b,b,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,b=1){a.set(v),o=b,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(v){o=v,m(a,o)},render:p,addToRenderList:y,dispose:g}}function ov(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(I,U,H,P,B){let V=!1,G=u(I,P,H,U);r!==G&&(r=G,l(r.object)),V=f(I,P,H,B),V&&p(I,P,H,B),B!==null&&t.update(B,n.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,M(I,U,H,P),B!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return n.createVertexArray()}function l(I){return n.bindVertexArray(I)}function h(I){return n.deleteVertexArray(I)}function u(I,U,H,P){let B=P.wireframe===!0,V=i[U.id];V===void 0&&(V={},i[U.id]=V);let G=I.isInstancedMesh===!0?I.id:0,ft=V[G];ft===void 0&&(ft={},V[G]=ft);let Z=ft[H.id];Z===void 0&&(Z={},ft[H.id]=Z);let nt=Z[B];return nt===void 0&&(nt=d(c()),Z[B]=nt),nt}function d(I){let U=[],H=[],P=[];for(let B=0;B<e;B++)U[B]=0,H[B]=0,P[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:H,attributeDivisors:P,object:I,attributes:{},index:null}}function f(I,U,H,P){let B=r.attributes,V=U.attributes,G=0,ft=H.getAttributes();for(let Z in ft)if(ft[Z].location>=0){let ht=B[Z],rt=V[Z];if(rt===void 0&&(Z==="instanceMatrix"&&I.instanceMatrix&&(rt=I.instanceMatrix),Z==="instanceColor"&&I.instanceColor&&(rt=I.instanceColor)),ht===void 0||ht.attribute!==rt||rt&&ht.data!==rt.data)return!0;G++}return r.attributesNum!==G||r.index!==P}function p(I,U,H,P){let B={},V=U.attributes,G=0,ft=H.getAttributes();for(let Z in ft)if(ft[Z].location>=0){let ht=V[Z];ht===void 0&&(Z==="instanceMatrix"&&I.instanceMatrix&&(ht=I.instanceMatrix),Z==="instanceColor"&&I.instanceColor&&(ht=I.instanceColor));let rt={};rt.attribute=ht,ht&&ht.data&&(rt.data=ht.data),B[Z]=rt,G++}r.attributes=B,r.attributesNum=G,r.index=P}function y(){let I=r.newAttributes;for(let U=0,H=I.length;U<H;U++)I[U]=0}function m(I){g(I,0)}function g(I,U){let H=r.newAttributes,P=r.enabledAttributes,B=r.attributeDivisors;H[I]=1,P[I]===0&&(n.enableVertexAttribArray(I),P[I]=1),B[I]!==U&&(n.vertexAttribDivisor(I,U),B[I]=U)}function v(){let I=r.newAttributes,U=r.enabledAttributes;for(let H=0,P=U.length;H<P;H++)U[H]!==I[H]&&(n.disableVertexAttribArray(H),U[H]=0)}function b(I,U,H,P,B,V,G){G===!0?n.vertexAttribIPointer(I,U,H,B,V):n.vertexAttribPointer(I,U,H,P,B,V)}function M(I,U,H,P){y();let B=P.attributes,V=H.getAttributes(),G=U.defaultAttributeValues;for(let ft in V){let Z=V[ft];if(Z.location>=0){let nt=B[ft];if(nt===void 0&&(ft==="instanceMatrix"&&I.instanceMatrix&&(nt=I.instanceMatrix),ft==="instanceColor"&&I.instanceColor&&(nt=I.instanceColor)),nt!==void 0){let ht=nt.normalized,rt=nt.itemSize,zt=t.get(nt);if(zt===void 0)continue;let j=zt.buffer,Mt=zt.type,Bt=zt.bytesPerElement,Gt=Mt===n.INT||Mt===n.UNSIGNED_INT||nt.gpuType===wc;if(nt.isInterleavedBufferAttribute){let Et=nt.data,Zt=Et.isInterleavedBuffer===!0?Et.stride:Et.itemSize,W=nt.offset;if(Et.isInstancedInterleavedBuffer||Et.isInstancedBufferAttribute){for(let J=0;J<Z.locationSize;J++)g(Z.location+J,Et.meshPerAttribute);I.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Et.meshPerAttribute*Et.count)}else for(let J=0;J<Z.locationSize;J++)m(Z.location+J);n.bindBuffer(n.ARRAY_BUFFER,j);for(let J=0;J<Z.locationSize;J++)b(Z.location+J,rt/Z.locationSize,Mt,ht,Zt*Bt,(W+rt/Z.locationSize*J)*Bt,Gt)}else{if(nt.isInstancedBufferAttribute){for(let Et=0;Et<Z.locationSize;Et++)g(Z.location+Et,nt.meshPerAttribute);I.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let Et=0;Et<Z.locationSize;Et++)m(Z.location+Et);n.bindBuffer(n.ARRAY_BUFFER,j);for(let Et=0;Et<Z.locationSize;Et++)b(Z.location+Et,rt/Z.locationSize,Mt,ht,rt*Bt,rt/Z.locationSize*Et*Bt,Gt)}}else if(G!==void 0){let ht=G[ft];if(ht!==void 0)switch(ht.length){case 2:n.vertexAttrib2fv(Z.location,ht);break;case 3:n.vertexAttrib3fv(Z.location,ht);break;case 4:n.vertexAttrib4fv(Z.location,ht);break;default:n.vertexAttrib1fv(Z.location,ht)}}}}v()}function w(){C();for(let I in i){let U=i[I];for(let H in U){let P=U[H];for(let B in P){let V=P[B];for(let G in V)h(V[G].object),delete V[G];delete P[B]}}delete i[I]}}function T(I){if(i[I.id]===void 0)return;let U=i[I.id];for(let H in U){let P=U[H];for(let B in P){let V=P[B];for(let G in V)h(V[G].object),delete V[G];delete P[B]}}delete i[I.id]}function _(I){for(let U in i){let H=i[U];for(let P in H){let B=H[P];if(B[I.id]===void 0)continue;let V=B[I.id];for(let G in V)h(V[G].object),delete V[G];delete B[I.id]}}}function x(I){for(let U in i){let H=i[U],P=I.isInstancedMesh===!0?I.id:0,B=H[P];if(B!==void 0){for(let V in B){let G=B[V];for(let ft in G)h(G[ft].object),delete G[ft];delete B[V]}delete H[P],Object.keys(H).length===0&&delete i[U]}}}function C(){A(),a=!0,r!==s&&(r=s,l(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfObject:x,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:m,disableUnusedAttributes:v}}function lv(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function a(c,l,h){h!==0&&(n.drawArraysInstanced(i,c,l,h),e.update(l,i,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,h);let d=0;for(let f=0;f<h;f++)d+=l[f];e.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function cv(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Li&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let x=_===Ii&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Qn&&_!==yi&&!x&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(te("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&te("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&te("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=n.getParameter(n.MAX_SAMPLES),T=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:b,maxFragmentUniforms:M,maxSamples:w,samples:T}}function hv(n){let t=this,e=null,i=0,s=!1,r=!1,a=new ai,o=new ae,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,g=n.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):l();else{let v=r?0:i,b=v*4,M=g.clippingState||null;c.value=M,M=h(p,d,b,f);for(let w=0;w!==b;++w)M[w]=e[w];g.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,p){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=c.value,p!==!0||m===null){let g=f+y*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let b=0,M=f;b!==y;++b,M+=4)a.copy(u[b]).applyMatrix4(v,o),a.normal.toArray(m,M),m[M+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}var Ho=class extends oi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new lo(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new tn(5,5,5),r=new qi({name:"CubemapFromEquirect",uniforms:mr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:An,blending:ur});r.uniforms.tEquirect.value=e;let a=new Me(s,r),o=e.minFilter;return e.minFilter===ds&&(e.minFilter=Yn),new ca(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},rm=256,uv=3,dv=20,Rm=256,Cm=16,fv=3,pv=new L,mv=new se,_a=class n{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ca(1,10,null),this._boxMesh=new Me(new tn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=pv}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,d=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,y=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(t.background=c.getClearColor(mv));let m=new ca(i,s,h);return m.position.copy(o),m.update(c,t),c.autoClear=u,c.autoClearColor=d,c.autoClearDepth=f,c.autoClearStencil=p,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=lm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=om(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(rm,id(t))}_fromTexture(t,e){t.mapping===fr||t.mapping===pa?this._setSize(t.image.length===0?rm:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=am(t,!1,!1),i=Math.log2(t)-uv;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=am(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===fr||t.mapping===pa?(this._cubemapMaterial===null&&(this._cubemapMaterial=lm()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=om()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=gv(),this._integrationMaterial=_v());let e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Cm);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-fv)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(Rm*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=xv());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,i),s.envMap.value=t.texture,this._renderCube(r,0,i)}};function am(n,t,e){return new Ho(n,{minFilter:ds,generateMipmaps:t,type:Ii,colorSpace:Ka,depthBuffer:e})}function Go(n,t,e){return new qi({name:n,uniforms:t,vertexShader:xe.cube_vert,fragmentShader:e,side:An,blending:ur,depthTest:!1,depthWrite:!1})}function gv(){return Go("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Rm}u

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
	`)}function _v(){return Go("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Cm}},`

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
	`)}function xv(){return Go("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${dv}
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
	`)}function om(){return Go("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function lm(){return Go("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function yv(n){let t=new WeakMap,e=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Sc||f===bc)if(t.has(d)){let p=t.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let y=new Ho(p.height);return y.fromEquirectangularTexture(n,d),t.set(d,y),d.addEventListener("dispose",l),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Sc||f===bc,y=f===fr||f===pa;if(p||y){let m=e.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new _a(n)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let v=d.image;return p&&v&&v.height>0||y&&v&&c(v)?(i===null&&(i=new _a(n)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,f){return f===Sc?d.mapping=fr:f===bc&&(d.mapping=pa),d}function c(d){let f=0,p=6;for(let y=0;y<p;y++)d[y]!==void 0&&f++;return f===p}function l(d){let f=d.target;f.removeEventListener("dispose",l);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function vv(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Xa("WebGLRenderer: "+i+" extension not supported."),s}}}function Mv(n,t,e,i){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let y=r.get(p);y&&(t.remove(y),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(p){let y=p.attributes;for(let m in y)t.update(y[m],n.ARRAY_BUFFER)}function u(p){let y=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=y!==null?y.array.length:m.array.length/3-1,b=m.count>=65535?io:no,M=new b(Math.ceil(v/3)*6,1),w=M.array;if(y!==null){let _=y.array;g=y.version;for(let x=0,C=0;x<v;x+=3){let A=_[x+0],I=_[x+1],U=_[x+2];w[C++]=A,w[C++]=I,w[C++]=I,w[C++]=U,w[C++]=U,w[C++]=A}}else{g=m.version;for(let _=0,x=0;_<v;_+=3){let C=_+0,A=_+1,I=_+2;w[x++]=C,w[x++]=A,w[x++]=A,w[x++]=I,w[x++]=I,w[x++]=C}}M.version=g;let T=r.get(p);T&&t.remove(T),r.set(p,M)}function d(p){let y=r.get(p);if(y){let m=p.index;m!==null&&y.version<m.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in s){let y=s[p].deref();y!==void 0&&c(y)}}return{get:l,update:h,getWireframeAttribute:d,dispose:f}}function Sv(n,t,e){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function c(u,d){n.drawElements(i,d,r,u*a),e.update(d,i,1)}function l(u,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,u*a,f),e.update(d,i,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let y=0;for(let m=0;m<f;m++)y+=d[m];e.update(y,i,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function bv(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:ie("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Ev(n,t,e){let i=new WeakMap,s=new Ye;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let C=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],b=0;f===!0&&(b=1),p===!0&&(b=2),y===!0&&(b=3);let M=o.attributes.position.count*b,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let T=new Float32Array(M*w*4*u),_=new to(T,M,w,u);_.type=yi,_.needsUpdate=!0;let x=b*4;for(let A=0;A<u;A++){let I=m[A],U=g[A],H=v[A],P=M*w*4*A;for(let B=0;B<I.count;B++){let V=B*x;f===!0&&(s.fromBufferAttribute(I,B),T[P+V+0]=s.x,T[P+V+1]=s.y,T[P+V+2]=s.z,T[P+V+3]=0),p===!0&&(s.fromBufferAttribute(U,B),T[P+V+4]=s.x,T[P+V+5]=s.y,T[P+V+6]=s.z,T[P+V+7]=0),y===!0&&(s.fromBufferAttribute(H,B),T[P+V+8]=s.x,T[P+V+9]=s.y,T[P+V+10]=s.z,T[P+V+11]=H.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new dt(M,w)},i.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<l.length;y++)f+=l[y];let p=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(n,"morphTargetBaseInfluence",p),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function wv(n,t,e,i,s){let r=new WeakMap;function a(l){let h=s.render.frame,u=l.geometry,d=t.get(l,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Tv={[Bu]:"LINEAR_TONE_MAPPING",[ku]:"REINHARD_TONE_MAPPING",[zu]:"CINEON_TONE_MAPPING",[Hu]:"ACES_FILMIC_TONE_MAPPING",[Vu]:"AGX_TONE_MAPPING",[Po]:"NEUTRAL_TONE_MAPPING",[Gu]:"CUSTOM_TONE_MAPPING"};function Av(n,t,e,i,s,r){let a=new oi(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new Ze;h.setAttribute("position",new he([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new he([0,2,0,0,2,0],2));let u=new ac({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Me(h,u),f=new To(-1,1,1,-1,0,1),p=null,y=null,m=!1,g,v=null,b=[],M=!1;this.setSize=function(w,T){a.setSize(w,T),o!==null&&o.setSize(w,T),c!==null&&c.setSize(w,T);for(let _=0;_<b.length;_++){let x=b[_];x.setSize&&x.setSize(w,T)}},this.setEffects=function(w){b=w,M=b.length>0&&b[0].isRenderPass===!0;let T=a.width,_=a.height;b.length>0&&o===null&&(o=new oi(T,_,{type:Ii,depthBuffer:!1,stencilBuffer:!1}),c=new oi(T,_,{type:Ii,depthBuffer:!1,stencilBuffer:!1}));let x=s===!0&&b.some(C=>C.needsDepthTexture===!0);x!==(a.depthTexture!==null)&&(x===!0&&l===null&&(l=new hs(T,_),r===!0&&(l.format=fs,l.type=pr)),a.dispose(),a.depthTexture=x?l:null,a.resolveDepthBuffer=x,a.storeMultisampledDepthBuffer=x);for(let C=0;C<b.length;C++){let A=b[C];A.setSize&&A.setSize(T,_),x&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(l)}},this.begin=function(w,T){if(m||w.toneMapping===Yi&&b.length===0)return!1;if(v=T,T!==null){let _=T.width,x=T.height;(a.width!==_||a.height!==x)&&this.setSize(_,x)}return M===!1&&w.setRenderTarget(a),g=w.toneMapping,w.toneMapping=Yi,!0},this.hasRenderPass=function(){return M},this.end=function(w,T){w.toneMapping=g,m=!0;let _=a,x=o;for(let C=0;C<b.length;C++){let A=b[C];A.enabled!==!1&&(A.render(w,x,_,T),A.needsSwap!==!1&&(_=x,x=x===o?c:o))}if(p!==w.outputColorSpace||y!==w.toneMapping){p=w.outputColorSpace,y=w.toneMapping,u.defines={},Te.getTransfer(p)===Ne&&(u.defines.SRGB_TRANSFER="");let C=Tv[y];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,w.setRenderTarget(v),w.render(d,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Pm=new Tn,Im=new hs(1,1),Lm=new co(1),Dm=new to,Nm=new Jl,Um=new lo,cm=[],hm=[],um=new Float32Array(16),dm=new Float32Array(9),fm=new Float32Array(4);function xa(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=cm[s];if(r===void 0&&(r=new Float32Array(s),cm[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function cn(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function hn(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function dh(n,t){let e=hm[t];e===void 0&&(e=new Int32Array(t),hm[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Rv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Cv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;n.uniform2fv(this.addr,t),hn(e,t)}}function Pv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(cn(e,t))return;n.uniform3fv(this.addr,t),hn(e,t)}}function Iv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;n.uniform4fv(this.addr,t),hn(e,t)}}function Lv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(cn(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,i))return;fm.set(i),n.uniformMatrix2fv(this.addr,!1,fm),hn(e,i)}}function Dv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(cn(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,i))return;dm.set(i),n.uniformMatrix3fv(this.addr,!1,dm),hn(e,i)}}function Nv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(cn(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,i))return;um.set(i),n.uniformMatrix4fv(this.addr,!1,um),hn(e,i)}}function Uv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Fv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;n.uniform2iv(this.addr,t),hn(e,t)}}function Ov(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(cn(e,t))return;n.uniform3iv(this.addr,t),hn(e,t)}}function Bv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;n.uniform4iv(this.addr,t),hn(e,t)}}function kv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function zv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;n.uniform2uiv(this.addr,t),hn(e,t)}}function Hv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(cn(e,t))return;n.uniform3uiv(this.addr,t),hn(e,t)}}function Gv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;n.uniform4uiv(this.addr,t),hn(e,t)}}function fh(n){return n.version===0&&(n.compareFunction=Qu,n.needsUpdate=!0),n}function Vv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=fh(Im):r=Pm,e.setTexture2D(t||r,s)}function Wv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Nm,s)}function Xv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=fh(Lm):r=Um,e.setTextureCube(t||r,s)}function qv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Dm,s)}function Yv(n){switch(n){case 5126:return Rv;case 35664:return Cv;case 35665:return Pv;case 35666:return Iv;case 35674:return Lv;case 35675:return Dv;case 35676:return Nv;case 5124:case 35670:return Uv;case 35667:case 35671:return Fv;case 35668:case 35672:return Ov;case 35669:case 35673:return Bv;case 5125:return kv;case 36294:return zv;case 36295:return Hv;case 36296:return Gv;case 35678:case 36198:case 36298:case 36306:case 35682:return Vv;case 35679:case 36299:case 36307:return Wv;case 35680:case 36300:case 36308:case 36293:return Xv;case 36289:case 36303:case 36311:case 36292:return qv}}function Zv(n,t){n.uniform1fv(this.addr,t)}function Jv(n,t){let e=xa(t,this.size,2);n.uniform2fv(this.addr,e)}function Kv(n,t){let e=xa(t,this.size,3);n.uniform3fv(this.addr,e)}function $v(n,t){let e=xa(t,this.size,4);n.uniform4fv(this.addr,e)}function jv(n,t){let e=xa(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Qv(n,t){let e=xa(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function tM(n,t){let e=xa(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function eM(n,t){n.uniform1iv(this.addr,t)}function nM(n,t){n.uniform2iv(this.addr,t)}function iM(n,t){n.uniform3iv(this.addr,t)}function sM(n,t){n.uniform4iv(this.addr,t)}function rM(n,t){n.uniform1uiv(this.addr,t)}function aM(n,t){n.uniform2uiv(this.addr,t)}function oM(n,t){n.uniform3uiv(this.addr,t)}function lM(n,t){n.uniform4uiv(this.addr,t)}function cM(n,t,e){let i=this.cache,s=t.length,r=dh(e,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=fh(Im):a=Pm;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function hM(n,t,e){let i=this.cache,s=t.length,r=dh(e,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Nm,r[a])}function uM(n,t,e){let i=this.cache,s=t.length,r=dh(e,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=fh(Lm):a=Um;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function dM(n,t,e){let i=this.cache,s=t.length,r=dh(e,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Dm,r[a])}function fM(n){switch(n){case 5126:return Zv;case 35664:return Jv;case 35665:return Kv;case 35666:return $v;case 35674:return jv;case 35675:return Qv;case 35676:return tM;case 5124:case 35670:return eM;case 35667:case 35671:return nM;case 35668:case 35672:return iM;case 35669:case 35673:return sM;case 5125:return rM;case 36294:return aM;case 36295:return oM;case 36296:return lM;case 35678:case 36198:case 36298:case 36306:case 35682:return cM;case 35679:case 36299:case 36307:return hM;case 35680:case 36300:case 36308:case 36293:return uM;case 36289:case 36303:case 36311:case 36292:return dM}}var yd=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Yv(e.type)}},vd=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=fM(e.type)}},Md=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},_d=/(\w+)(\])?(\[|\.)?/g;function pm(n,t){n.seq.push(t),n.map[t.id]=t}function pM(n,t,e){let i=n.name,s=i.length;for(_d.lastIndex=0;;){let r=_d.exec(i),a=_d.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){pm(e,l===void 0?new yd(o,n,t):new vd(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new Md(o),pm(e,u)),e=u}}}var ga=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);pM(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function mm(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var mM=37297,gM=0;function _M(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var gm=new ae;function xM(n){Te._getMatrix(gm,Te.workingColorSpace,n);let t=`mat3( ${gm.elements.map(e=>e.toFixed(4))} )`;switch(Te.getTransfer(n)){case $a:return[t,"LinearTransferOETF"];case Ne:return[t,"sRGBTransferOETF"];default:return te("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function _m(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+_M(n.getShaderSource(t),o)}else return r}function yM(n,t){let e=xM(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var vM={[Bu]:"Linear",[ku]:"Reinhard",[zu]:"Cineon",[Hu]:"ACESFilmic",[Vu]:"AgX",[Po]:"Neutral",[Gu]:"Custom"};function MM(n,t){let e=vM[t];return e===void 0?(te("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var hh=new L;function SM(){Te.getLuminanceCoefficients(hh);let n=hh.x.toFixed(4),t=hh.y.toFixed(4),e=hh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function bM(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(zo).join(`
`)}function EM(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function wM(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function zo(n){return n!==""}function xm(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ym(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var TM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Sd(n){return n.replace(TM,AM)}function AM(n,t){let e=xe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Sd(e)}var RM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vm(n){return n.replace(RM,CM)}function CM(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Mm(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}var PM={[hr]:"SHADOWMAP_TYPE_PCF",[ua]:"SHADOWMAP_TYPE_VSM"};function IM(n){return PM[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var LM={[pa]:"ENVMAP_MODE_REFRACTION"};function DM(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":LM[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var NM={[Mc]:"ENVMAP_BLENDING_MULTIPLY",[Up]:"ENVMAP_BLENDING_MIX",[Fp]:"ENVMAP_BLENDING_ADD"};function UM(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":NM[n.combine]||"ENVMAP_BLENDING_NONE"}function FM(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=IM(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=DM(e),u=UM(e),d=bM(e),f=EM(r),p=s.createProgram(),y,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(zo).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(zo).join(`
`),m.length>0&&(m+=`
`)):(y=[Mm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(zo).join(`
`),m=[Mm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yi?"#define TONE_MAPPING":"",e.toneMapping!==Yi?xe.tonemapping_pars_fragment:"",e.toneMapping!==Yi?MM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",xe.colorspace_pars_fragment,yM("linearToOutputTexel",e.outputColorSpace),SM(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(zo).join(`
`)),a=Sd(a),a=xm(a,e),a=ym(a,e),o=Sd(o),o=xm(o,e),o=ym(o,e),a=vm(a),o=vm(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",e.glslVersion===ed?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ed?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+y+a,b=g+m+o,M=mm(s,s.VERTEX_SHADER,v),w=mm(s,s.FRAGMENT_SHADER,b);s.attachShader(p,M),s.attachShader(p,w),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(A){if(n.debug.checkShaderErrors){let I=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(M)||"",H=s.getShaderInfoLog(w)||"",P=I.trim(),B=U.trim(),V=H.trim(),G=!0,ft=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(G=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,M,w);else{let Z=_m(s,M,"vertex"),nt=_m(s,w,"fragment");ie("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+P+`
`+Z+`
`+nt)}else P!==""?te("WebGLProgram: Program Info Log:",P):(B===""||V==="")&&(ft=!1);ft&&(A.diagnostics={runnable:G,programLog:P,vertexShader:{log:B,prefix:y},fragmentShader:{log:V,prefix:m}})}s.deleteShader(M),s.deleteShader(w),_=new ga(s,p),x=wM(s,p)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let x;this.getAttributes=function(){return x===void 0&&T(this),x};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(p,mM)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=gM++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=w,this}var OM=0,bd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Ed(t),e.set(t,i)),i}},Ed=class{constructor(t){this.id=OM++,this.code=t,this.usedTimes=0}};function BM(n){return n===ks||n===Fo||n===Oo}function kM(n,t,e,i,s,r){let a=new Zr,o=new bd,c=new Set,l=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,x,C,A,I,U){let H=A.fog,P=I.geometry,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,V=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,G=t.get(_.envMap||B,V),ft=d[_.type],Z=i.precision;_.precision!==null&&(Z=i.getMaxPrecision(_.precision),Z!==_.precision&&te("WebGLProgram.getParameters:",_.precision,"not supported, using",Z,"instead."));let nt=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,ht=nt!==void 0?nt.length:0,rt=0;P.morphAttributes.position!==void 0&&(rt=1),P.morphAttributes.normal!==void 0&&(rt=2),P.morphAttributes.color!==void 0&&(rt=3);let zt,j,Mt,Bt;if(ft){let Ft=Ji[ft];zt=Ft.vertexShader,j=Ft.fragmentShader}else{zt=_.vertexShader,j=_.fragmentShader;let Ft=o.getVertexShaderStage(_),Ue=o.getFragmentShaderStage(_);o.update(_,Ft,Ue),Mt=Ft.id,Bt=Ue.id}let Gt=n.getRenderTarget(),Et=n.state.buffers.depth.getReversed(),Zt=I.isInstancedMesh===!0,W=I.isBatchedMesh===!0,J=!!_.map,O=!!_.matcap,Y=!!G,z=Y&&G.isPMREMTexture===!0,et=!!_.aoMap,Q=!!_.lightMap,at=!!_.bumpMap&&_.wireframe===!1,pt=!!_.normalMap,Ut=!!_.displacementMap,vt=!!_.emissiveMap,Kt=!!_.metalnessMap,jt=!!_.roughnessMap,re=_.anisotropy>0,N=_.clearcoat>0,K=_.diffuseRoughness>0,gt=_.dispersion>0,xt=_.retroreflectivity>0,st=_.iridescence>0,Vt=_.sheen>0,Ct=_.transmission>0,Ht=re&&!!_.anisotropyMap,R=N&&!!_.clearcoatMap,S=N&&!!_.clearcoatNormalMap,k=N&&!!_.clearcoatRoughnessMap,_t=K&&!!_.diffuseRoughnessMap,ut=st&&!!_.iridescenceMap,wt=st&&!!_.iridescenceThicknessMap,It=Vt&&!!_.sheenColorMap,it=Vt&&!!_.sheenRoughnessMap,ot=!!_.specularMap,At=!!_.specularColorMap,D=!!_.specularIntensityMap,lt=Ct&&!!_.transmissionMap,tt=Ct&&!!_.thicknessMap,Rt=!!_.gradientMap,St=!!_.alphaMap,Tt=_.alphaTest>0,$t=!!_.alphaHash,_e=!!_.extensions,yt=Yi;_.toneMapped&&(Gt===null||Gt.isXRRenderTarget===!0)&&(yt=n.toneMapping);let Qt=z?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,de={shaderID:ft,shaderType:_.type,shaderName:_.name,vertexShader:zt,fragmentShader:j,defines:_.defines,customVertexShaderID:Mt,customFragmentShaderID:Bt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:Z,batching:W,batchingColor:W&&I._colorsTexture!==null,instancing:Zt,instancingColor:Zt&&I.instanceColor!==null,instancingMorph:Zt&&I.morphTexture!==null,outputColorSpace:Gt===null?n.outputColorSpace:Gt.isXRRenderTarget===!0?Gt.texture.colorSpace:Te.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:J,matcap:O,envMap:Y,envMapMode:Y&&G.mapping,envMapPMREM:z,envMapMaxLod:z?Qt.length-1:null,envMapSize:z?Qt[0].width:null,aoMap:et,lightMap:Q,bumpMap:at,normalMap:pt,displacementMap:Ut,emissiveMap:vt,normalMapObjectSpace:pt&&_.normalMapType===kp,normalMapTangentSpace:pt&&_.normalMapType===Bo,packedNormalMap:pt&&_.normalMapType===Bo&&BM(_.normalMap.format),metalnessMap:Kt,roughnessMap:jt,anisotropy:re,anisotropyMap:Ht,clearcoat:N,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:k,diffuseRoughness:K,diffuseRoughnessMap:_t,dispersion:gt,retroreflection:xt,iridescence:st,iridescenceMap:ut,iridescenceThicknessMap:wt,sheen:Vt,sheenColorMap:It,sheenRoughnessMap:it,specularMap:ot,specularColorMap:At,specularIntensityMap:D,transmission:Ct,transmissionMap:lt,thicknessMap:tt,gradientMap:Rt,opaque:_.transparent===!1&&_.blending===da&&_.alphaToCoverage===!1,alphaMap:St,alphaTest:Tt,alphaHash:$t,combine:_.combine,mapUv:J&&f(_.map.channel),aoMapUv:et&&f(_.aoMap.channel),lightMapUv:Q&&f(_.lightMap.channel),bumpMapUv:at&&f(_.bumpMap.channel),normalMapUv:pt&&f(_.normalMap.channel),displacementMapUv:Ut&&f(_.displacementMap.channel),emissiveMapUv:vt&&f(_.emissiveMap.channel),metalnessMapUv:Kt&&f(_.metalnessMap.channel),roughnessMapUv:jt&&f(_.roughnessMap.channel),anisotropyMapUv:Ht&&f(_.anisotropyMap.channel),clearcoatMapUv:R&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:_t&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:ut&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:wt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:It&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:it&&f(_.sheenRoughnessMap.channel),specularMapUv:ot&&f(_.specularMap.channel),specularColorMapUv:At&&f(_.specularColorMap.channel),specularIntensityMapUv:D&&f(_.specularIntensityMap.channel),transmissionMapUv:lt&&f(_.transmissionMap.channel),thicknessMapUv:tt&&f(_.thicknessMap.channel),alphaMapUv:St&&f(_.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(pt||re),vertexNormals:!!P.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!P.attributes.uv&&(J||St),fog:!!H,useFog:_.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||P.attributes.normal===void 0&&pt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Et,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:ht,morphTextureStride:rt,numSunLights:x.sun.length,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numSunLightShadows:x.sunShadowMap.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numLightProbeGrids:U.filter(Ft=>Ft.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:yt,decodeVideoTexture:J&&_.map.isVideoTexture===!0&&Te.getTransfer(_.map.colorSpace)===Ne,decodeVideoTextureEmissive:vt&&_.emissiveMap.isVideoTexture===!0&&Te.getTransfer(_.emissiveMap.colorSpace)===Ne,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Un,flipSided:_.side===An,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:_e&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_e&&_.extensions.multiDraw===!0||W)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return de.vertexUv1s=c.has(1),de.vertexUv2s=c.has(2),de.vertexUv3s=c.has(3),c.clear(),de}function y(_){let x=[];if(_.shaderID?x.push(_.shaderID):(x.push(_.customVertexShaderID),x.push(_.customFragmentShaderID)),_.defines!==void 0)for(let C in _.defines)x.push(C),x.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(m(x,_),g(x,_),x.push(n.outputColorSpace)),x.push(_.customProgramCacheKey),x.join()}function m(_,x){_.push(x.precision),_.push(x.outputColorSpace),_.push(x.envMapMode),_.push(x.envMapPMREM),_.push(x.envMapMaxLod),_.push(x.envMapSize),_.push(x.mapUv),_.push(x.alphaMapUv),_.push(x.lightMapUv),_.push(x.aoMapUv),_.push(x.bumpMapUv),_.push(x.normalMapUv),_.push(x.displacementMapUv),_.push(x.emissiveMapUv),_.push(x.metalnessMapUv),_.push(x.roughnessMapUv),_.push(x.anisotropyMapUv),_.push(x.clearcoatMapUv),_.push(x.clearcoatNormalMapUv),_.push(x.clearcoatRoughnessMapUv),_.push(x.diffuseRoughnessMapUv),_.push(x.iridescenceMapUv),_.push(x.iridescenceThicknessMapUv),_.push(x.sheenColorMapUv),_.push(x.sheenRoughnessMapUv),_.push(x.specularMapUv),_.push(x.specularColorMapUv),_.push(x.specularIntensityMapUv),_.push(x.transmissionMapUv),_.push(x.thicknessMapUv),_.push(x.combine),_.push(x.fogExp2),_.push(x.sizeAttenuation),_.push(x.morphTargetsCount),_.push(x.numSunLights),_.push(x.numDirLights),_.push(x.numPointLights),_.push(x.numSpotLights),_.push(x.numSpotLightMaps),_.push(x.numHemiLights),_.push(x.numRectAreaLights),_.push(x.numSunLightShadows),_.push(x.numDirLightShadows),_.push(x.numPointLightShadows),_.push(x.numSpotLightShadows),_.push(x.numSpotLightShadowsWithMaps),_.push(x.numLightProbes),_.push(x.numLightProbeGrids),_.push(x.shadowMapType),_.push(x.toneMapping),_.push(x.numClippingPlanes),_.push(x.numClipIntersection),_.push(x.depthPacking)}function g(_,x){a.disableAll(),x.instancing&&a.enable(0),x.instancingColor&&a.enable(1),x.instancingMorph&&a.enable(2),x.matcap&&a.enable(3),x.envMap&&a.enable(4),x.normalMapObjectSpace&&a.enable(5),x.normalMapTangentSpace&&a.enable(6),x.clearcoat&&a.enable(7),x.iridescence&&a.enable(8),x.alphaTest&&a.enable(9),x.vertexColors&&a.enable(10),x.vertexAlphas&&a.enable(11),x.vertexUv1s&&a.enable(12),x.vertexUv2s&&a.enable(13),x.vertexUv3s&&a.enable(14),x.vertexTangents&&a.enable(15),x.anisotropy&&a.enable(16),x.alphaHash&&a.enable(17),x.batching&&a.enable(18),x.dispersion&&a.enable(19),x.retroreflection&&a.enable(24),x.diffuseRoughness&&a.enable(25),x.batchingColor&&a.enable(20),x.gradientMap&&a.enable(21),x.packedNormalMap&&a.enable(22),x.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reversedDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),x.numLightProbeGrids>0&&a.enable(22),x.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function v(_){let x=d[_.type],C;if(x){let A=Ji[x];C=nm.clone(A.uniforms)}else C=_.uniforms;return C}function b(_,x){let C=h.get(x);return C!==void 0?++C.usedTimes:(C=new FM(n,x,_,s),l.push(C),h.set(x,C)),C}function M(_){if(--_.usedTimes===0){let x=l.indexOf(_);l[x]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function w(_){o.remove(_)}function T(){o.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:v,acquireProgram:b,releaseProgram:M,releaseShaderCache:w,programs:l,dispose:T}}function zM(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function HM(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Sm(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function bm(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,y,m,g){let v=n[t];return v===void 0?(v={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:m,group:g},n[t]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=p,v.materialVariant=a(d),v.groupOrder=y,v.renderOrder=d.renderOrder,v.z=m,v.group=g),t++,v}function c(d,f,p,y,m,g,v){v.reversedDepth===!0&&(m=-m);let b=o(d,f,p,y,m,g);p.transmission>0?i.push(b):p.transparent===!0?s.push(b):e.push(b)}function l(d,f,p,y,m,g){let v=o(d,f,p,y,m,g);p.transmission>0?i.unshift(v):p.transparent===!0?s.unshift(v):e.unshift(v)}function h(d,f){e.length>1&&e.sort(d||HM),i.length>1&&i.sort(f||Sm),s.length>1&&s.sort(f||Sm)}function u(){for(let d=t,f=n.length;d<f;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function GM(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new bm,n.set(i,[a])):s>=r.length?(a=new bm,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function VM(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new L,color:new se};break;case"SpotLight":e={position:new L,direction:new L,color:new se,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new se,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new se,groundColor:new se};break;case"RectAreaLight":e={color:new se,position:new L,halfWidth:new L,halfHeight:new L};break}return n[t.id]=e,e}}}function WM(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var XM=0;function qM(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function YM(n){let t=new VM,e=WM(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new L);let s=new L,r=new oe,a=new oe;function o(l){let h=0,u=0,d=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let f=0,p=0,y=0,m=0,g=0,v=0,b=0,M=0,w=0,T=0,_=0,x=0,C=0,A=0;l.sort(qM);for(let U=0,H=l.length;U<H;U++){let P=l[U],B=P.color,V=P.intensity,G=P.distance,ft=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ks?ft=P.shadow.map.texture:ft=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=B.r*V,u+=B.g*V,d+=B.b*V;else if(P.isLightProbe){for(let Z=0;Z<9;Z++)i.probe[Z].addScaledVector(P.sh.coefficients[Z],V);A++}else if(P.isSunLight){let Z=t.get(P);if(Z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let nt=P.shadow,ht=e.get(P);ht.shadowIntensity=nt.intensity,ht.shadowBias=nt.bias,ht.shadowNormalBias=nt.normalBias,ht.shadowRadius=nt.radius,ht.shadowMapSize.copy(nt.mapSize).multiply(nt.getFrameExtents()),i.sunShadow[p]=ht,i.sunShadowMap[p]=ft;let rt=nt.getViewportCount();for(let zt=0;zt<rt;zt++)i.sunShadowMatrix[y+zt]=nt.getMatrix(zt),i.sunShadowCascade[y+zt]=nt._cascadeData[zt];y+=rt,p++}i.sun[f]=Z,f++}else if(P.isDirectionalLight){let Z=t.get(P);if(Z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let nt=P.shadow,ht=e.get(P);ht.shadowIntensity=nt.intensity,ht.shadowBias=nt.bias,ht.shadowNormalBias=nt.normalBias,ht.shadowRadius=nt.radius,ht.shadowMapSize=nt.mapSize,i.directionalShadow[m]=ht,i.directionalShadowMap[m]=ft,i.directionalShadowMatrix[m]=P.shadow.matrix,w++}i.directional[m]=Z,m++}else if(P.isSpotLight){let Z=t.get(P);Z.position.setFromMatrixPosition(P.matrixWorld),Z.color.copy(B).multiplyScalar(V),Z.distance=G,Z.coneCos=Math.cos(P.angle),Z.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Z.decay=P.decay,i.spot[v]=Z;let nt=P.shadow;if(P.map&&(i.spotLightMap[x]=P.map,x++,nt.updateMatrices(P),P.castShadow&&C++),i.spotLightMatrix[v]=nt.matrix,P.castShadow){let ht=e.get(P);ht.shadowIntensity=nt.intensity,ht.shadowBias=nt.bias,ht.shadowNormalBias=nt.normalBias,ht.shadowRadius=nt.radius,ht.shadowMapSize=nt.mapSize,i.spotShadow[v]=ht,i.spotShadowMap[v]=ft,_++}v++}else if(P.isRectAreaLight){let Z=t.get(P);Z.color.copy(B).multiplyScalar(V),Z.halfWidth.set(P.width*.5,0,0),Z.halfHeight.set(0,P.height*.5,0),i.rectArea[b]=Z,b++}else if(P.isPointLight){let Z=t.get(P);if(Z.color.copy(P.color).multiplyScalar(P.intensity),Z.distance=P.distance,Z.decay=P.decay,P.castShadow){let nt=P.shadow,ht=e.get(P);ht.shadowIntensity=nt.intensity,ht.shadowBias=nt.bias,ht.shadowNormalBias=nt.normalBias,ht.shadowRadius=nt.radius,ht.shadowMapSize=nt.mapSize,ht.shadowCameraNear=nt.camera.near,ht.shadowCameraFar=nt.camera.far,i.pointShadow[g]=ht,i.pointShadowMap[g]=ft,i.pointShadowMatrix[g]=P.shadow.matrix,T++}i.point[g]=Z,g++}else if(P.isHemisphereLight){let Z=t.get(P);Z.skyColor.copy(P.color).multiplyScalar(V),Z.groundColor.copy(P.groundColor).multiplyScalar(V),i.hemi[M]=Z,M++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ot.LTC_FLOAT_1,i.rectAreaLTC2=Ot.LTC_FLOAT_2):(i.rectAreaLTC1=Ot.LTC_HALF_1,i.rectAreaLTC2=Ot.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let I=i.hash;(I.sunLength!==f||I.directionalLength!==m||I.pointLength!==g||I.spotLength!==v||I.rectAreaLength!==b||I.hemiLength!==M||I.numSunShadows!==p||I.numDirectionalShadows!==w||I.numPointShadows!==T||I.numSpotShadows!==_||I.numSpotMaps!==x||I.numLightProbes!==A)&&(i.sun.length=f,i.directional.length=m,i.spot.length=v,i.rectArea.length=b,i.point.length=g,i.hemi.length=M,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+x-C,i.spotLightMap.length=x,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=A,I.sunLength=f,I.directionalLength=m,I.pointLength=g,I.spotLength=v,I.rectAreaLength=b,I.hemiLength=M,I.numSunShadows=p,I.numDirectionalShadows=w,I.numPointShadows=T,I.numSpotShadows=_,I.numSpotMaps=x,I.numLightProbes=A,i.version=XM++)}function c(l,h){let u=0,d=0,f=0,p=0,y=0,m=0,g=h.matrixWorldInverse;for(let v=0,b=l.length;v<b;v++){let M=l[v];if(M.isSunLight){let w=i.sun[u];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),u++}else if(M.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),d++}else if(M.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let w=i.rectArea[y];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),y++}else if(M.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let w=i.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:i}}function Em(n){let t=new YM(n),e=[],i=[],s=[];function r(u){h.camera=u,e.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function o(u){i.push(u)}function c(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function ZM(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Em(n),t.set(s,[o])):r>=a.length?(o=new Em(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var JM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,KM=`uniform sampler2D shadow_pass;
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
}`,$M=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],jM=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],wm=new oe,ko=new L,xd=new L;function QM(n,t,e){let i=new Cs,s=new dt,r=new dt,a=new Ye,o=new oc,c=new lc,l={},h=e.maxTextureSize,u={[Bs]:An,[An]:Bs,[Un]:Un},d=new qi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:JM,fragmentShader:KM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ze;p.setAttribute("position",new wn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Me(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hr;let g=this.type;this.render=function(T,_,x){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===gp&&(te("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=hr);let C=n.getRenderTarget(),A=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),U=n.state;U.setBlending(ur),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let H=g!==this.type;H&&_.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(B=>B.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,B=T.length;P<B;P++){let V=T[P],G=V.shadow;if(G===void 0){te("WebGLShadowMap:",V,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ft=G.getFrameExtents();s.multiply(ft),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ft.x),s.x=r.x*ft.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ft.y),s.y=r.y*ft.y,G.mapSize.y=r.y));let Z=n.state.buffers.depth.getReversed();if(G.camera._reversedDepth=Z,G.map===null||H===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===ua){if(V.isPointLight){te("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new oi(s.x,s.y,{format:ks,type:Ii,minFilter:Yn,magFilter:Yn,generateMipmaps:!1}),G.map.texture.name=V.name+".shadowMap",G.map.depthTexture=new hs(s.x,s.y,yi),G.map.depthTexture.name=V.name+".shadowMapDepth",G.map.depthTexture.format=ls,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=yn,G.map.depthTexture.magFilter=yn}else V.isPointLight?(G.map=new Ho(s.x),G.map.depthTexture=new co(s.x,Pi)):(G.map=new oi(s.x,s.y),G.map.depthTexture=new hs(s.x,s.y,Pi)),G.map.depthTexture.name=V.name+".shadowMap",G.map.depthTexture.format=ls,this.type===hr?(G.map.depthTexture.compareFunction=Z?ju:$u,G.map.depthTexture.minFilter=Yn,G.map.depthTexture.magFilter=Yn):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=yn,G.map.depthTexture.magFilter=yn);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let nt=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();V.isPointLight!==!0&&G.updateMatrices(V,x);let ht=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:x.layers;for(let rt=0;rt<nt;rt++){let zt=G.getCamera(rt);if(V.isPointLight){let j=G.camera,Mt=G.matrix,Bt=V.distance||j.far;Bt!==j.far&&(j.far=Bt,j.updateProjectionMatrix()),ko.setFromMatrixPosition(V.matrixWorld),j.position.copy(ko),xd.copy(j.position),xd.add($M[rt]),j.up.copy(jM[rt]),j.lookAt(xd),j.updateMatrixWorld(),Mt.makeTranslation(-ko.x,-ko.y,-ko.z),wm.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),G._frustum.setFromProjectionMatrix(wm,j.coordinateSystem,j.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)n.setRenderTarget(G.map,rt),n.clear();else{rt===0&&(n.setRenderTarget(G.map),n.clear());let j=G.getViewport(rt);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),U.viewport(a)}i=G.getFrustum(rt),M(_,x,zt,V,ht,this.type)}G.isPointLightShadow!==!0&&this.type===ua&&v(G,x),G.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(C,A,I)};function v(T,_){let x=t.update(y);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new oi(s.x,s.y,{format:ks,type:Ii}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(_,null,x,d,y,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(_,null,x,f,y,null)}function b(T,_,x,C){let A=null,I=x.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(I!==void 0)A=I;else if(A=x.isPointLight===!0?c:o,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let U=A.uuid,H=_.uuid,P=l[U];P===void 0&&(P={},l[U]=P);let B=P[H];B===void 0&&(B=A.clone(),P[H]=B,_.addEventListener("dispose",w)),A=B}if(A.visible=_.visible,A.wireframe=_.wireframe,C===ua?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,x.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let U=n.properties.get(A);U.light=x}return A}function M(T,_,x,C,A,I){if(T.visible===!1)return;if(T.layers.test(A)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&I===ua)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,T.matrixWorld);let P=t.update(T),B=T.material;if(Array.isArray(B)){let V=P.groups;for(let G=0,ft=V.length;G<ft;G++){let Z=V[G],nt=B[Z.materialIndex];if(nt&&nt.visible){let ht=b(T,nt,C,I);T.onBeforeShadow(n,T,_,x,P,ht,Z),n.renderBufferDirect(x,null,P,ht,T,Z),T.onAfterShadow(n,T,_,x,P,ht,Z)}}}else if(B.visible){let V=b(T,B,C,I);T.onBeforeShadow(n,T,_,x,P,V,null),n.renderBufferDirect(x,null,P,V,T,null),T.onAfterShadow(n,T,_,x,P,V,null)}}let H=T.children;for(let P=0,B=H.length;P<B;P++)M(H[P],_,x,C,A,I)}function w(T){T.target.removeEventListener("dispose",w);for(let x in l){let C=l[x],A=T.target.uuid;A in C&&(C[A].dispose(),delete C[A])}}}function t1(n,t){function e(){let D=!1,lt=new Ye,tt=null,Rt=new Ye(0,0,0,0);return{setMask:function(St){tt!==St&&!D&&(n.colorMask(St,St,St,St),tt=St)},setLocked:function(St){D=St},setClear:function(St,Tt,$t,_e,yt){yt===!0&&(St*=_e,Tt*=_e,$t*=_e),lt.set(St,Tt,$t,_e),Rt.equals(lt)===!1&&(n.clearColor(St,Tt,$t,_e),Rt.copy(lt))},reset:function(){D=!1,tt=null,Rt.set(-1,0,0,0)}}}function i(){let D=!1,lt=!1,tt=null,Rt=null,St=null;return{setReversed:function(Tt){if(lt!==Tt){let $t=t.get("EXT_clip_control");Tt?$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.ZERO_TO_ONE_EXT):$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.NEGATIVE_ONE_TO_ONE_EXT),lt=Tt;let _e=St;St=null,this.setClear(_e)}},getReversed:function(){return lt},setTest:function(Tt){Tt?Et(n.DEPTH_TEST):Zt(n.DEPTH_TEST)},setMask:function(Tt){tt!==Tt&&!D&&(n.depthMask(Tt),tt=Tt)},setFunc:function(Tt){if(lt&&(Tt=Jp[Tt]),Rt!==Tt){switch(Tt){case Bl:n.depthFunc(n.NEVER);break;case kl:n.depthFunc(n.ALWAYS);break;case zl:n.depthFunc(n.LESS);break;case Wr:n.depthFunc(n.LEQUAL);break;case Hl:n.depthFunc(n.EQUAL);break;case Gl:n.depthFunc(n.GEQUAL);break;case Vl:n.depthFunc(n.GREATER);break;case Wl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Rt=Tt}},setLocked:function(Tt){D=Tt},setClear:function(Tt){St!==Tt&&(St=Tt,lt&&(Tt=1-Tt),n.clearDepth(Tt))},reset:function(){D=!1,tt=null,Rt=null,St=null,lt=!1}}}function s(){let D=!1,lt=null,tt=null,Rt=null,St=null,Tt=null,$t=null,_e=null,yt=null;return{setTest:function(Qt){D||(Qt?Et(n.STENCIL_TEST):Zt(n.STENCIL_TEST))},setMask:function(Qt){lt!==Qt&&!D&&(n.stencilMask(Qt),lt=Qt)},setFunc:function(Qt,de,Ft){(tt!==Qt||Rt!==de||St!==Ft)&&(n.stencilFunc(Qt,de,Ft),tt=Qt,Rt=de,St=Ft)},setOp:function(Qt,de,Ft){(Tt!==Qt||$t!==de||_e!==Ft)&&(n.stencilOp(Qt,de,Ft),Tt=Qt,$t=de,_e=Ft)},setLocked:function(Qt){D=Qt},setClear:function(Qt){yt!==Qt&&(n.clearStencil(Qt),yt=Qt)},reset:function(){D=!1,lt=null,tt=null,Rt=null,St=null,Tt=null,$t=null,_e=null,yt=null}}}let r=new e,a=new i,o=new s,c={},l=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],y=null,m=!1,g=null,v=null,b=null,M=null,w=null,T=null,_=null,x=new se(0,0,0),C=0,A=!1,I=null,U=null,H=null,P=null,B=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,ft=0,Z=n.getParameter(n.VERSION);Z.indexOf("WebGL")!==-1?(ft=parseFloat(/^WebGL (\d)/.exec(Z)[1]),G=ft>=1):Z.indexOf("OpenGL ES")!==-1&&(ft=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),G=ft>=2);let nt=null,ht={},rt=n.getParameter(n.SCISSOR_BOX),zt=n.getParameter(n.VIEWPORT),j=new Ye().fromArray(rt),Mt=new Ye().fromArray(zt);function Bt(D,lt,tt,Rt){let St=new Uint8Array(4),Tt=n.createTexture();n.bindTexture(D,Tt),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let $t=0;$t<tt;$t++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(lt,0,n.RGBA,1,1,Rt,0,n.RGBA,n.UNSIGNED_BYTE,St):n.texImage2D(lt+$t,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,St);return Tt}let Gt={};Gt[n.TEXTURE_2D]=Bt(n.TEXTURE_2D,n.TEXTURE_2D,1),Gt[n.TEXTURE_CUBE_MAP]=Bt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Gt[n.TEXTURE_2D_ARRAY]=Bt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Gt[n.TEXTURE_3D]=Bt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Et(n.DEPTH_TEST),a.setFunc(Wr),at(!1),pt(Du),Et(n.CULL_FACE),et(ur);function Et(D){h[D]!==!0&&(n.enable(D),h[D]=!0)}function Zt(D){h[D]!==!1&&(n.disable(D),h[D]=!1)}function W(D,lt){return d[D]!==lt?(n.bindFramebuffer(D,lt),d[D]=lt,D===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=lt),D===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=lt),!0):!1}function J(D,lt){let tt=p,Rt=!1;if(D){tt=f.get(lt),tt===void 0&&(tt=[],f.set(lt,tt));let St=D.textures;if(tt.length!==St.length||tt[0]!==n.COLOR_ATTACHMENT0){for(let Tt=0,$t=St.length;Tt<$t;Tt++)tt[Tt]=n.COLOR_ATTACHMENT0+Tt;tt.length=St.length,Rt=!0}}else tt[0]!==n.BACK&&(tt[0]=n.BACK,Rt=!0);Rt&&n.drawBuffers(tt)}function O(D){return y!==D?(n.useProgram(D),y=D,!0):!1}let Y={[dr]:n.FUNC_ADD,[xp]:n.FUNC_SUBTRACT,[yp]:n.FUNC_REVERSE_SUBTRACT};Y[vp]=n.MIN,Y[Mp]=n.MAX;let z={[Sp]:n.ZERO,[bp]:n.ONE,[Ep]:n.SRC_COLOR,[Fu]:n.SRC_ALPHA,[Pp]:n.SRC_ALPHA_SATURATE,[Rp]:n.DST_COLOR,[Tp]:n.DST_ALPHA,[wp]:n.ONE_MINUS_SRC_COLOR,[Ou]:n.ONE_MINUS_SRC_ALPHA,[Cp]:n.ONE_MINUS_DST_COLOR,[Ap]:n.ONE_MINUS_DST_ALPHA,[Ip]:n.CONSTANT_COLOR,[Lp]:n.ONE_MINUS_CONSTANT_COLOR,[Dp]:n.CONSTANT_ALPHA,[Np]:n.ONE_MINUS_CONSTANT_ALPHA};function et(D,lt,tt,Rt,St,Tt,$t,_e,yt,Qt){if(D===ur){m===!0&&(Zt(n.BLEND),m=!1);return}if(m===!1&&(Et(n.BLEND),m=!0),D!==_p){if(D!==g||Qt!==A){if((v!==dr||w!==dr)&&(n.blendEquation(n.FUNC_ADD),v=dr,w=dr),Qt)switch(D){case da:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fa:n.blendFunc(n.ONE,n.ONE);break;case Nu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Uu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ie("WebGLState: Invalid blending: ",D);break}else switch(D){case da:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Nu:ie("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Uu:ie("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ie("WebGLState: Invalid blending: ",D);break}b=null,M=null,T=null,_=null,x.set(0,0,0),C=0,g=D,A=Qt}return}St=St||lt,Tt=Tt||tt,$t=$t||Rt,(lt!==v||St!==w)&&(n.blendEquationSeparate(Y[lt],Y[St]),v=lt,w=St),(tt!==b||Rt!==M||Tt!==T||$t!==_)&&(n.blendFuncSeparate(z[tt],z[Rt],z[Tt],z[$t]),b=tt,M=Rt,T=Tt,_=$t),(_e.equals(x)===!1||yt!==C)&&(n.blendColor(_e.r,_e.g,_e.b,yt),x.copy(_e),C=yt),g=D,A=!1}function Q(D,lt){D.side===Un?Zt(n.CULL_FACE):Et(n.CULL_FACE);let tt=D.side===An;lt&&(tt=!tt),at(tt),D.blending===da&&D.transparent===!1?et(ur):et(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let Rt=D.stencilWrite;o.setTest(Rt),Rt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),vt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?Et(n.SAMPLE_ALPHA_TO_COVERAGE):Zt(n.SAMPLE_ALPHA_TO_COVERAGE)}function at(D){I!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),I=D)}function pt(D){D!==pp?(Et(n.CULL_FACE),D!==U&&(D===Du?n.cullFace(n.BACK):D===mp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Zt(n.CULL_FACE),U=D}function Ut(D){D!==H&&(G&&n.lineWidth(D),H=D)}function vt(D,lt,tt){D?(Et(n.POLYGON_OFFSET_FILL),(P!==lt||B!==tt)&&(P=lt,B=tt,a.getReversed()&&(lt=-lt,tt=-tt),n.polygonOffset(lt,tt))):Zt(n.POLYGON_OFFSET_FILL)}function Kt(D){D?Et(n.SCISSOR_TEST):Zt(n.SCISSOR_TEST)}function jt(D){D===void 0&&(D=n.TEXTURE0+V-1),nt!==D&&(n.activeTexture(D),nt=D)}function re(D,lt,tt){tt===void 0&&(nt===null?tt=n.TEXTURE0+V-1:tt=nt);let Rt=ht[tt];Rt===void 0&&(Rt={type:void 0,texture:void 0},ht[tt]=Rt),(Rt.type!==D||Rt.texture!==lt)&&(nt!==tt&&(n.activeTexture(tt),nt=tt),n.bindTexture(D,lt||Gt[D]),Rt.type=D,Rt.texture=lt)}function N(){let D=ht[nt];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function K(){try{n.compressedTexImage2D(...arguments)}catch(D){ie("WebGLState:",D)}}function gt(){try{n.compressedTexImage3D(...arguments)}catch(D){ie("WebGLState:",D)}}function xt(){try{n.texSubImage2D(...arguments)}catch(D){ie("WebGLState:",D)}}function st(){try{n.texSubImage3D(...arguments)}catch(D){ie("WebGLState:",D)}}function Vt(){try{n.compressedTexSubImage2D(...arguments)}catch(D){ie("WebGLState:",D)}}function Ct(){try{n.compressedTexSubImage3D(...arguments)}catch(D){ie("WebGLState:",D)}}function Ht(){try{n.texStorage2D(...arguments)}catch(D){ie("WebGLState:",D)}}function R(){try{n.texStorage3D(...arguments)}catch(D){ie("WebGLState:",D)}}function S(){try{n.texImage2D(...arguments)}catch(D){ie("WebGLState:",D)}}function k(){try{n.texImage3D(...arguments)}catch(D){ie("WebGLState:",D)}}function _t(D){return u[D]!==void 0?u[D]:n.getParameter(D)}function ut(D,lt){u[D]!==lt&&(n.pixelStorei(D,lt),u[D]=lt)}function wt(D){j.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),j.copy(D))}function It(D){Mt.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),Mt.copy(D))}function it(D,lt){let tt=l.get(lt);tt===void 0&&(tt=new WeakMap,l.set(lt,tt));let Rt=tt.get(D);Rt===void 0&&(Rt=n.getUniformBlockIndex(lt,D.name),n.uniformBlockBinding(lt,Rt,Rt),tt.set(D,Rt))}function ot(D,lt,tt){let St=l.get(lt).get(D);c[St]!==tt&&(n.bindBufferBase(n.UNIFORM_BUFFER,St,tt),c[St]=tt)}function At(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},nt=null,ht={},d={},c={},f=new WeakMap,p=[],y=null,m=!1,g=null,v=null,b=null,M=null,w=null,T=null,_=null,x=new se(0,0,0),C=0,A=!1,I=null,U=null,H=null,P=null,B=null,j.set(0,0,n.canvas.width,n.canvas.height),Mt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Et,disable:Zt,bindFramebuffer:W,drawBuffers:J,useProgram:O,setBlending:et,setMaterial:Q,setFlipSided:at,setCullFace:pt,setLineWidth:Ut,setPolygonOffset:vt,setScissorTest:Kt,activeTexture:jt,bindTexture:re,unbindTexture:N,compressedTexImage2D:K,compressedTexImage3D:gt,texImage2D:S,texImage3D:k,pixelStorei:ut,getParameter:_t,updateUBOMapping:it,uniformBlockBinding:ot,texStorage2D:Ht,texStorage3D:R,texSubImage2D:xt,texSubImage3D:st,compressedTexSubImage2D:Vt,compressedTexSubImage3D:Ct,scissor:wt,viewport:It,reset:At}}function e1(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new dt,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,y=new FinalizationRegistry(R=>p.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,S){return m?new OffscreenCanvas(R,S):ja("canvas")}function v(R,S,k){let _t=1,ut=Ht(R);if((ut.width>k||ut.height>k)&&(_t=k/Math.max(ut.width,ut.height)),_t<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let wt=Math.floor(_t*ut.width),It=Math.floor(_t*ut.height);d===void 0&&(d=g(wt,It));let it=S?g(wt,It):d;return it.width=wt,it.height=It,it.getContext("2d").drawImage(R,0,0,wt,It),te("WebGLRenderer: Texture has been resized from ("+ut.width+"x"+ut.height+") to ("+wt+"x"+It+")."),it}else return"data"in R&&te("WebGLRenderer: Image in DataTexture is too big ("+ut.width+"x"+ut.height+")."),R;return R}function b(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function w(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(R,S,k,_t,ut,wt=!1){if(R!==null){if(n[R]!==void 0)return n[R];te("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let It;_t&&(It=t.get("EXT_texture_norm16"),It||te("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=S;if(S===n.RED&&(k===n.FLOAT&&(it=n.R32F),k===n.HALF_FLOAT&&(it=n.R16F),k===n.UNSIGNED_BYTE&&(it=n.R8),k===n.UNSIGNED_SHORT&&It&&(it=It.R16_EXT),k===n.SHORT&&It&&(it=It.R16_SNORM_EXT)),S===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(it=n.R8UI),k===n.UNSIGNED_SHORT&&(it=n.R16UI),k===n.UNSIGNED_INT&&(it=n.R32UI),k===n.BYTE&&(it=n.R8I),k===n.SHORT&&(it=n.R16I),k===n.INT&&(it=n.R32I)),S===n.RG&&(k===n.FLOAT&&(it=n.RG32F),k===n.HALF_FLOAT&&(it=n.RG16F),k===n.UNSIGNED_BYTE&&(it=n.RG8),k===n.UNSIGNED_SHORT&&It&&(it=It.RG16_EXT),k===n.SHORT&&It&&(it=It.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(it=n.RG8UI),k===n.UNSIGNED_SHORT&&(it=n.RG16UI),k===n.UNSIGNED_INT&&(it=n.RG32UI),k===n.BYTE&&(it=n.RG8I),k===n.SHORT&&(it=n.RG16I),k===n.INT&&(it=n.RG32I)),S===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(it=n.RGB8UI),k===n.UNSIGNED_SHORT&&(it=n.RGB16UI),k===n.UNSIGNED_INT&&(it=n.RGB32UI),k===n.BYTE&&(it=n.RGB8I),k===n.SHORT&&(it=n.RGB16I),k===n.INT&&(it=n.RGB32I)),S===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(it=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(it=n.RGBA16UI),k===n.UNSIGNED_INT&&(it=n.RGBA32UI),k===n.BYTE&&(it=n.RGBA8I),k===n.SHORT&&(it=n.RGBA16I),k===n.INT&&(it=n.RGBA32I)),S===n.RGB&&(k===n.UNSIGNED_SHORT&&It&&(it=It.RGB16_EXT),k===n.SHORT&&It&&(it=It.RGB16_SNORM_EXT),k===n.UNSIGNED_INT_5_9_9_9_REV&&(it=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(it=n.R11F_G11F_B10F)),S===n.RGBA){let ot=wt?$a:Te.getTransfer(ut);k===n.FLOAT&&(it=n.RGBA32F),k===n.HALF_FLOAT&&(it=n.RGBA16F),k===n.UNSIGNED_BYTE&&(it=ot===Ne?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT&&It&&(it=It.RGBA16_EXT),k===n.SHORT&&It&&(it=It.RGBA16_SNORM_EXT),k===n.UNSIGNED_SHORT_4_4_4_4&&(it=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(it=n.RGB5_A1)}return(it===n.R16F||it===n.R32F||it===n.RG16F||it===n.RG32F||it===n.RGBA16F||it===n.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function _(R,S){let k;return R?S===null||S===Pi||S===pr?k=n.DEPTH24_STENCIL8:S===yi?k=n.DEPTH32F_STENCIL8:S===ma&&(k=n.DEPTH24_STENCIL8,te("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Pi||S===pr?k=n.DEPTH_COMPONENT24:S===yi?k=n.DEPTH_COMPONENT32F:S===ma&&(k=n.DEPTH_COMPONENT16),k}function x(R,S){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==yn&&R.minFilter!==Yn?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function C(R){let S=new WeakRef(R);i.get(R).__ref=S,p.add(S),y.register(R,S,S)}function A(R){let S=i.get(R).__ref;S!==void 0&&(p.delete(S),y.unregister(S))}function I(R){H(R.target)}function U(R){P(R.target)}function H(R){R.removeEventListener("dispose",I),A(R),V(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function P(R){R.removeEventListener("dispose",U),A(R),ft(R)}function B(){for(let R of p){let S=R.deref();S!==void 0&&(S.isRenderTarget===!0?P(S):H(S))}p.clear(),u.clear()}function V(R){let S=i.get(R);if(S.__webglInit===void 0)return;let k=R.source,_t=f.get(k);if(_t){let ut=_t[S.__cacheKey];ut.usedTimes--,ut.usedTimes===0&&G(R),Object.keys(_t).length===0&&f.delete(k)}i.remove(R)}function G(R){let S=i.get(R);n.deleteTexture(S.__webglTexture);let k=R.source,_t=f.get(k);delete _t[S.__cacheKey],a.memory.textures--}function ft(R){let S=i.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();let k=R.depthTexture;if(k&&k.renderTarget===R&&H(k),R.isWebGLCubeRenderTarget)for(let ut=0;ut<6;ut++){if(Array.isArray(S.__webglFramebuffer[ut]))for(let wt=0;wt<S.__webglFramebuffer[ut].length;wt++)n.deleteFramebuffer(S.__webglFramebuffer[ut][wt]);else n.deleteFramebuffer(S.__webglFramebuffer[ut]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[ut])}else{if(Array.isArray(S.__webglFramebuffer))for(let ut=0;ut<S.__webglFramebuffer.length;ut++)n.deleteFramebuffer(S.__webglFramebuffer[ut]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let ut=0;ut<S.__webglColorRenderbuffer.length;ut++)S.__webglColorRenderbuffer[ut]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[ut]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let _t=R.textures;for(let ut=0,wt=_t.length;ut<wt;ut++){let It=i.get(_t[ut]);It.__webglTexture&&(n.deleteTexture(It.__webglTexture),a.memory.textures--),i.remove(_t[ut])}i.remove(R)}let Z=0;function nt(){Z=0}function ht(){return Z}function rt(R){Z=R}function zt(){let R=Z;return R>=s.maxTextures&&te("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),Z+=1,R}function j(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function Mt(R,S){let k=i.get(R);if(R.isVideoTexture&&Vt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){let _t=R.image;if(_t===null)te("WebGLRenderer: Texture marked for update but no image data found.");else if(_t.complete===!1)te("WebGLRenderer: Texture marked for update but image is incomplete");else{Q(k,R,S);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+S)}function Bt(R,S){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){Q(k,R,S);return}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+S)}function Gt(R,S){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){Q(k,R,S);return}e.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+S)}function Et(R,S){let k=i.get(R);if(R.version>0&&k.__version!==R.version){at(k,R,S);return}e.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+S)}let Zt={[ir]:n.REPEAT,[Gi]:n.CLAMP_TO_EDGE,[Xl]:n.MIRRORED_REPEAT},W={[yn]:n.NEAREST,[Op]:n.NEAREST_MIPMAP_NEAREST,[Io]:n.NEAREST_MIPMAP_LINEAR,[Yn]:n.LINEAR,[Ec]:n.LINEAR_MIPMAP_NEAREST,[ds]:n.LINEAR_MIPMAP_LINEAR},J={[Hp]:n.NEVER,[Qu]:n.ALWAYS,[Gp]:n.LESS,[$u]:n.LEQUAL,[Vp]:n.EQUAL,[ju]:n.GEQUAL,[Wp]:n.GREATER,[Xp]:n.NOTEQUAL};function O(R,S){if(S.type===yi&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Yn||S.magFilter===Ec||S.magFilter===Io||S.magFilter===ds||S.minFilter===Yn||S.minFilter===Ec||S.minFilter===Io||S.minFilter===ds)&&te("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,Zt[S.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,Zt[S.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,Zt[S.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,W[S.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,W[S.minFilter]),S.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,J[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===yn||S.minFilter!==Io&&S.minFilter!==ds||S.type===yi&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let k=t.get("EXT_texture_filter_anisotropic");n.texParameterf(R,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Y(R,S){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",I),C(S));let _t=S.source,ut=f.get(_t);ut===void 0&&(ut={},f.set(_t,ut));let wt=j(S);if(wt!==R.__cacheKey){ut[wt]===void 0&&(ut[wt]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,k=!0),ut[wt].usedTimes++;let It=ut[R.__cacheKey];It!==void 0&&(ut[R.__cacheKey].usedTimes--,It.usedTimes===0&&G(S)),R.__cacheKey=wt,R.__webglTexture=ut[wt].texture}return k}function z(R,S,k){return Math.floor(Math.floor(R/k)/S)}function et(R,S,k,_t){let wt=R.updateRanges;if(wt.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,k,_t,S.data);else{wt.sort((D,lt)=>D.start-lt.start);let It=0;for(let D=1;D<wt.length;D++){let lt=wt[It],tt=wt[D],Rt=lt.start+lt.count,St=z(tt.start,S.width,4),Tt=z(lt.start,S.width,4);tt.start<=Rt+1&&St===Tt&&z(tt.start+tt.count-1,S.width,4)===St?lt.count=Math.max(lt.count,tt.start+tt.count-lt.start):(++It,wt[It]=tt)}wt.length=It+1;let it=e.getParameter(n.UNPACK_ROW_LENGTH),ot=e.getParameter(n.UNPACK_SKIP_PIXELS),At=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let D=0,lt=wt.length;D<lt;D++){let tt=wt[D],Rt=Math.floor(tt.start/4),St=Math.ceil(tt.count/4),Tt=Rt%S.width,$t=Math.floor(Rt/S.width),_e=St,yt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,Tt),e.pixelStorei(n.UNPACK_SKIP_ROWS,$t),e.texSubImage2D(n.TEXTURE_2D,0,Tt,$t,_e,yt,k,_t,S.data)}R.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,it),e.pixelStorei(n.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(n.UNPACK_SKIP_ROWS,At)}}function Q(R,S,k){let _t=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(_t=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(_t=n.TEXTURE_3D);let ut=Y(R,S),wt=S.source;e.bindTexture(_t,R.__webglTexture,n.TEXTURE0+k);let It=i.get(wt);if(wt.version!==It.__version||ut===!0){if(e.activeTexture(n.TEXTURE0+k),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let yt=Te.getPrimaries(Te.workingColorSpace),Qt=S.colorSpace===ps?null:Te.getPrimaries(S.colorSpace),de=S.colorSpace===ps||yt===Qt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,de)}e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let ot=v(S.image,!1,s.maxTextureSize);ot=Ct(S,ot);let At=r.convert(S.format,S.colorSpace),D=r.convert(S.type),lt=T(S.internalFormat,At,D,S.normalized,S.colorSpace,S.isVideoTexture);O(_t,S);let tt,Rt=S.mipmaps,St=S.isVideoTexture!==!0,Tt=It.__version===void 0||ut===!0,$t=wt.dataReady,_e=x(S,ot);if(S.isDepthTexture)lt=_(S.format===fs,S.type),Tt&&(St?e.texStorage2D(n.TEXTURE_2D,1,lt,ot.width,ot.height):e.texImage2D(n.TEXTURE_2D,0,lt,ot.width,ot.height,0,At,D,null));else if(S.isDataTexture)if(Rt.length>0){St&&Tt&&e.texStorage2D(n.TEXTURE_2D,_e,lt,Rt[0].width,Rt[0].height);for(let yt=0,Qt=Rt.length;yt<Qt;yt++)tt=Rt[yt],St?$t&&e.texSubImage2D(n.TEXTURE_2D,yt,0,0,tt.width,tt.height,At,D,tt.data):e.texImage2D(n.TEXTURE_2D,yt,lt,tt.width,tt.height,0,At,D,tt.data);S.generateMipmaps=!1}else St?(Tt&&e.texStorage2D(n.TEXTURE_2D,_e,lt,ot.width,ot.height),$t&&et(S,ot,At,D)):e.texImage2D(n.TEXTURE_2D,0,lt,ot.width,ot.height,0,At,D,ot.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){St&&Tt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,_e,lt,Rt[0].width,Rt[0].height,ot.depth);for(let yt=0,Qt=Rt.length;yt<Qt;yt++)if(tt=Rt[yt],S.format!==Li)if(At!==null)if(St){if($t)if(S.layerUpdates.size>0){let de=ud(tt.width,tt.height,S.format,S.type);for(let Ft of S.layerUpdates){let Ue=tt.data.subarray(Ft*de/tt.data.BYTES_PER_ELEMENT,(Ft+1)*de/tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,yt,0,0,Ft,tt.width,tt.height,1,At,Ue)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,yt,0,0,0,tt.width,tt.height,ot.depth,At,tt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,yt,lt,tt.width,tt.height,ot.depth,0,tt.data,0,0);else te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else St?$t&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,yt,0,0,0,tt.width,tt.height,ot.depth,At,D,tt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,yt,lt,tt.width,tt.height,ot.depth,0,At,D,tt.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{St&&Tt&&e.texStorage2D(n.TEXTURE_2D,_e,lt,Rt[0].width,Rt[0].height);for(let yt=0,Qt=Rt.length;yt<Qt;yt++)tt=Rt[yt],S.format!==Li?At!==null?St?$t&&e.compressedTexSubImage2D(n.TEXTURE_2D,yt,0,0,tt.width,tt.height,At,tt.data):e.compressedTexImage2D(n.TEXTURE_2D,yt,lt,tt.width,tt.height,0,tt.data):te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):St?$t&&e.texSubImage2D(n.TEXTURE_2D,yt,0,0,tt.width,tt.height,At,D,tt.data):e.texImage2D(n.TEXTURE_2D,yt,lt,tt.width,tt.height,0,At,D,tt.data)}else if(S.isDataArrayTexture)if(St){if(Tt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,_e,lt,ot.width,ot.height,ot.depth),$t)if(S.layerUpdates.size>0){let yt=ud(ot.width,ot.height,S.format,S.type);for(let Qt of S.layerUpdates){let de=ot.data.subarray(Qt*yt/ot.data.BYTES_PER_ELEMENT,(Qt+1)*yt/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Qt,ot.width,ot.height,1,At,D,de)}S.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,At,D,ot.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,lt,ot.width,ot.height,ot.depth,0,At,D,ot.data);else if(S.isData3DTexture)St?(Tt&&e.texStorage3D(n.TEXTURE_3D,_e,lt,ot.width,ot.height,ot.depth),$t&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,At,D,ot.data)):e.texImage3D(n.TEXTURE_3D,0,lt,ot.width,ot.height,ot.depth,0,At,D,ot.data);else if(S.isFramebufferTexture){if(Tt)if(St)e.texStorage2D(n.TEXTURE_2D,_e,lt,ot.width,ot.height);else{let yt=ot.width,Qt=ot.height;for(let de=0;de<_e;de++)e.texImage2D(n.TEXTURE_2D,de,lt,yt,Qt,0,At,D,null),yt>>=1,Qt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in n){let yt=n.canvas;if(yt.hasAttribute("layoutsubtree")||yt.setAttribute("layoutsubtree","true"),ot.parentNode!==yt){yt.appendChild(ot),u.add(S),yt.onpaint=Qt=>{let de=Qt.changedElements;for(let Ft of u)de.includes(Ft.image)&&(Ft.needsUpdate=!0)},yt.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ot);else{let de=n.RGBA,Ft=n.RGBA,Ue=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,de,Ft,Ue,ot)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Rt.length>0){if(St&&Tt){let yt=Ht(Rt[0]);e.texStorage2D(n.TEXTURE_2D,_e,lt,yt.width,yt.height)}for(let yt=0,Qt=Rt.length;yt<Qt;yt++)tt=Rt[yt],St?$t&&e.texSubImage2D(n.TEXTURE_2D,yt,0,0,At,D,tt):e.texImage2D(n.TEXTURE_2D,yt,lt,At,D,tt);S.generateMipmaps=!1}else if(St){if(Tt){let yt=Ht(ot);e.texStorage2D(n.TEXTURE_2D,_e,lt,yt.width,yt.height)}$t&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,At,D,ot)}else e.texImage2D(n.TEXTURE_2D,0,lt,At,D,ot);b(S)&&S.mipmapsAutoUpdate===!0&&M(_t),It.__version=wt.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function at(R,S,k){if(S.image.length!==6)return;let _t=Y(R,S),ut=S.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+k);let wt=i.get(ut);if(ut.version!==wt.__version||_t===!0){e.activeTexture(n.TEXTURE0+k);let It=Te.getPrimaries(Te.workingColorSpace),it=S.colorSpace===ps?null:Te.getPrimaries(S.colorSpace),ot=S.colorSpace===ps||It===it?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ot);let At=S.isCompressedTexture||S.image[0].isCompressedTexture,D=S.image[0]&&S.image[0].isDataTexture,lt=[];for(let Ft=0;Ft<6;Ft++)!At&&!D?lt[Ft]=v(S.image[Ft],!0,s.maxCubemapSize):lt[Ft]=D?S.image[Ft].image:S.image[Ft],lt[Ft]=Ct(S,lt[Ft]);let tt=lt[0],Rt=r.convert(S.format,S.colorSpace),St=r.convert(S.type),Tt=T(S.internalFormat,Rt,St,S.normalized,S.colorSpace),$t=S.isVideoTexture!==!0,_e=wt.__version===void 0||_t===!0,yt=ut.dataReady,Qt=x(S,tt);O(n.TEXTURE_CUBE_MAP,S);let de;if(S.isDepthTexture){if(Tt=_(S.format===fs,S.type),_e)if($t)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,Tt,tt.width,tt.height);else for(let Ft=0;Ft<6;Ft++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Tt,tt.width,tt.height,0,Rt,St,null)}else if(At){$t&&_e&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Qt,Tt,tt.width,tt.height);for(let Ft=0;Ft<6;Ft++){de=lt[Ft].mipmaps;for(let Ue=0;Ue<de.length;Ue++){let mn=de[Ue];S.format!==Li?Rt!==null?$t?yt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue,0,0,mn.width,mn.height,Rt,mn.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue,Tt,mn.width,mn.height,0,mn.data):te("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):$t?yt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue,0,0,mn.width,mn.height,Rt,St,mn.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue,Tt,mn.width,mn.height,0,Rt,St,mn.data)}}}else{if(de=S.mipmaps,$t&&_e){de.length>0&&Qt++;let Ft=Ht(lt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Qt,Tt,Ft.width,Ft.height)}for(let Ft=0;Ft<6;Ft++)if(D){$t?yt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,0,0,lt[Ft].width,lt[Ft].height,Rt,St,lt[Ft].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Tt,lt[Ft].width,lt[Ft].height,0,Rt,St,lt[Ft].data);for(let Ue=0;Ue<de.length;Ue++){let Ms=de[Ue].image[Ft].image;$t?yt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue+1,0,0,Ms.width,Ms.height,Rt,St,Ms.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue+1,Tt,Ms.width,Ms.height,0,Rt,St,Ms.data)}}else{$t?yt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,0,0,Rt,St,lt[Ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Tt,Rt,St,lt[Ft]);for(let Ue=0;Ue<de.length;Ue++){let mn=de[Ue];$t?yt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue+1,0,0,Rt,St,mn.image[Ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ue+1,Tt,Rt,St,mn.image[Ft])}}}b(S)&&S.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),wt.__version=ut.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function pt(R,S,k,_t,ut,wt){let It=r.convert(k.format,k.colorSpace),it=r.convert(k.type),ot=T(k.internalFormat,It,it,k.normalized,k.colorSpace),At=i.get(S),D=i.get(k);if(D.__renderTarget=S,!At.__hasExternalTextures){let lt=Math.max(1,S.width>>wt),tt=Math.max(1,S.height>>wt);ut===n.TEXTURE_3D||ut===n.TEXTURE_2D_ARRAY?e.texImage3D(ut,wt,ot,lt,tt,S.depth,0,It,it,null):e.texImage2D(ut,wt,ot,lt,tt,0,It,it,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),st(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,_t,ut,D.__webglTexture,0,xt(S)):(ut===n.TEXTURE_2D||ut>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ut<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,_t,ut,D.__webglTexture,wt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Ut(R,S,k){if(n.bindRenderbuffer(n.RENDERBUFFER,R),S.depthBuffer){let _t=S.depthTexture,ut=_t&&_t.isDepthTexture?_t.type:null,wt=_(S.stencilBuffer,ut),It=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;st(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xt(S),wt,S.width,S.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,xt(S),wt,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,wt,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,It,n.RENDERBUFFER,R)}else{let _t=S.textures;for(let ut=0;ut<_t.length;ut++){let wt=_t[ut],It=r.convert(wt.format,wt.colorSpace),it=r.convert(wt.type),ot=T(wt.internalFormat,It,it,wt.normalized,wt.colorSpace);st(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xt(S),ot,S.width,S.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,xt(S),ot,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,ot,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function vt(R,S,k){let _t=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ut=i.get(S.depthTexture);ut.__renderTarget=S;let wt=_t?S.depthTexture.image[0]:S.depthTexture.image;(!ut.__webglTexture||wt.width!==S.width||wt.height!==S.height)&&(wt.width=S.width,wt.height=S.height,S.depthTexture.needsUpdate=!0),_t?Et(S.depthTexture,0):Mt(S.depthTexture,0);let It=ut.__webglTexture,it=xt(S),ot=_t?n.TEXTURE_CUBE_MAP_POSITIVE_X+k:n.TEXTURE_2D,At=S.depthTexture.format===fs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===ls)st(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,At,ot,It,0,it):n.framebufferTexture2D(n.FRAMEBUFFER,At,ot,It,0);else if(S.depthTexture.format===fs)st(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,At,ot,It,0,it):n.framebufferTexture2D(n.FRAMEBUFFER,At,ot,It,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Kt(R){let S=i.get(R),k=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let _t=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),_t){let ut=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,_t.removeEventListener("dispose",ut)};_t.addEventListener("dispose",ut),S.__depthDisposeCallback=ut}S.__boundDepthTexture=_t}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(k)for(let _t=0;_t<6;_t++)vt(S.__webglFramebuffer[_t],R,_t);else R.texture.mipmaps.length>0?vt(S.__webglFramebuffer[0],R,0):vt(S.__webglFramebuffer,R,0);else if(k){S.__webglDepthbuffer=[];for(let _t=0;_t<6;_t++)if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[_t]),S.__webglDepthbuffer[_t]===void 0)S.__webglDepthbuffer[_t]=n.createRenderbuffer(),Ut(S.__webglDepthbuffer[_t],R,!1);else{let ut=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,wt=S.__webglDepthbuffer[_t];n.bindRenderbuffer(n.RENDERBUFFER,wt),n.framebufferRenderbuffer(n.FRAMEBUFFER,ut,n.RENDERBUFFER,wt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),Ut(S.__webglDepthbuffer,R,!1);else{let ut=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,wt=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,wt),n.framebufferRenderbuffer(n.FRAMEBUFFER,ut,n.RENDERBUFFER,wt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function jt(R,S,k){let _t=i.get(R);S!==void 0&&pt(_t.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&Kt(R)}function re(R){let S=R.texture,k=i.get(R),_t=i.get(S);R.addEventListener("dispose",U),C(R);let ut=R.textures,wt=R.isWebGLCubeRenderTarget===!0,It=ut.length>1;if(It||(_t.__webglTexture===void 0&&(_t.__webglTexture=n.createTexture()),_t.__version=S.version,a.memory.textures++),wt){k.__webglFramebuffer=[];for(let it=0;it<6;it++)if(S.mipmaps.length>0){k.__webglFramebuffer[it]=[];for(let ot=0;ot<S.mipmaps.length;ot++)k.__webglFramebuffer[it][ot]=n.createFramebuffer()}else k.__webglFramebuffer[it]=n.createFramebuffer()}else{if(S.mipmaps.length>0){k.__webglFramebuffer=[];for(let it=0;it<S.mipmaps.length;it++)k.__webglFramebuffer[it]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(It)for(let it=0,ot=ut.length;it<ot;it++){let At=i.get(ut[it]);At.__webglTexture===void 0&&(At.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&st(R)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let it=0;it<ut.length;it++){let ot=ut[it];k.__webglColorRenderbuffer[it]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[it]);let At=r.convert(ot.format,ot.colorSpace),D=r.convert(ot.type),lt=T(ot.internalFormat,At,D,ot.normalized,ot.colorSpace,R.isXRRenderTarget===!0),tt=xt(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,tt,lt,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+it,n.RENDERBUFFER,k.__webglColorRenderbuffer[it])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),Ut(k.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(wt){e.bindTexture(n.TEXTURE_CUBE_MAP,_t.__webglTexture),O(n.TEXTURE_CUBE_MAP,S);for(let it=0;it<6;it++)if(S.mipmaps.length>0)for(let ot=0;ot<S.mipmaps.length;ot++)pt(k.__webglFramebuffer[it][ot],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+it,ot);else pt(k.__webglFramebuffer[it],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);b(S)?M(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(It){for(let it=0,ot=ut.length;it<ot;it++){let At=ut[it],D=i.get(At),lt=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(lt=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(lt,D.__webglTexture),O(lt,At),pt(k.__webglFramebuffer,R,At,n.COLOR_ATTACHMENT0+it,lt,0),b(At)&&M(lt)}e.unbindTexture()}else{let it=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(it=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(it,_t.__webglTexture),O(it,S),S.mipmaps.length>0)for(let ot=0;ot<S.mipmaps.length;ot++)pt(k.__webglFramebuffer[ot],R,S,n.COLOR_ATTACHMENT0,it,ot);else pt(k.__webglFramebuffer,R,S,n.COLOR_ATTACHMENT0,it,0);b(S)?M(it):S.mipmaps.length>0&&n.texParameteri(it,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&Kt(R)}function N(R){let S=R.textures;for(let k=0,_t=S.length;k<_t;k++){let ut=S[k];if(b(ut)&&ut.mipmapsAutoUpdate===!0){let wt=w(R),It=i.get(ut).__webglTexture;e.bindTexture(wt,It),M(wt),e.unbindTexture()}}}let K=[];function gt(R){if(R.samples>0){if(st(R)===!1){let S=R.textures,k=R.width,_t=R.height,ut=n.COLOR_BUFFER_BIT,wt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,It=i.get(R),it=S.length>1;if(it)for(let At=0;At<S.length;At++)e.bindFramebuffer(n.FRAMEBUFFER,It.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,It.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let At=0;At<S.length;At++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ut|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ut|=n.STENCIL_BUFFER_BIT)),it){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,It.__webglColorRenderbuffer[At]);let D=i.get(S[At]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,D,0)}n.blitFramebuffer(0,0,k,_t,0,0,k,_t,ut,n.NEAREST),c===!0&&(K.length=0,K.push(n.COLOR_ATTACHMENT0+At),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&K.push(wt),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,K))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),it)for(let At=0;At<S.length;At++){e.bindFramebuffer(n.FRAMEBUFFER,It.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.RENDERBUFFER,It.__webglColorRenderbuffer[At]);let D=i.get(S[At]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,It.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.TEXTURE_2D,D,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&c){let S=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function xt(R){return Math.min(s.maxSamples,R.samples)}function st(R){let S=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Vt(R){let S=a.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function Ct(R,S){let k=R.colorSpace,_t=R.format,ut=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==Ka&&k!==ps&&(Te.getTransfer(k)===Ne?(_t!==Li||ut!==Qn)&&te("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ie("WebGLTextures: Unsupported texture color space:",k)),S}function Ht(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=zt,this.resetTextureUnits=nt,this.getTextureUnits=ht,this.setTextureUnits=rt,this.setTexture2D=Mt,this.setTexture2DArray=Bt,this.setTexture3D=Gt,this.setTextureCube=Et,this.rebindTextures=jt,this.setupRenderTarget=re,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=Kt,this.setupFrameBufferTexture=pt,this.useMultisampledRTT=st,this.dispose=B}function n1(n,t){function e(i,s=ps){let r,a=Te.getTransfer(s);if(i===Qn)return n.UNSIGNED_BYTE;if(i===Tc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Ac)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Yu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Zu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Xu)return n.BYTE;if(i===qu)return n.SHORT;if(i===ma)return n.UNSIGNED_SHORT;if(i===wc)return n.INT;if(i===Pi)return n.UNSIGNED_INT;if(i===yi)return n.FLOAT;if(i===Ii)return n.HALF_FLOAT;if(i===Ju)return n.ALPHA;if(i===Ku)return n.RGB;if(i===Li)return n.RGBA;if(i===ls)return n.DEPTH_COMPONENT;if(i===fs)return n.DEPTH_STENCIL;if(i===Rc)return n.RED;if(i===Cc)return n.RED_INTEGER;if(i===ks)return n.RG;if(i===Pc)return n.RG_INTEGER;if(i===Ic)return n.RGBA_INTEGER;if(i===Lo||i===Do||i===No||i===Uo)if(a===Ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Lo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Do)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===No)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Uo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Lo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Do)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===No)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Uo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Lc||i===Dc||i===Nc||i===Uc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Lc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Dc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Nc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Uc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Fc||i===Oc||i===Bc||i===kc||i===zc||i===Fo||i===Hc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Fc||i===Oc)return a===Ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Bc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===kc)return r.COMPRESSED_R11_EAC;if(i===zc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Fo)return r.COMPRESSED_RG11_EAC;if(i===Hc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Gc||i===Vc||i===Wc||i===Xc||i===qc||i===Yc||i===Zc||i===Jc||i===Kc||i===$c||i===jc||i===Qc||i===th||i===eh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Gc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Vc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Wc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Xc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Yc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Zc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Jc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Kc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===$c)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===jc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Qc)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===th)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===eh)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===nh||i===ih||i===sh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===nh)return a===Ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ih)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===sh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===rh||i===ah||i===Oo||i===oh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===rh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ah)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Oo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===oh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===pr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var i1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,s1=`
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

}`,wd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new ho(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new qi({vertexShader:i1,fragmentShader:s1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Me(new us(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Td=class extends Ri{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,p=null,y=typeof XRWebGLBinding<"u",m=new wd,g={},v=e.getContextAttributes(),b=null,M=null,w=[],T=[],_=new dt,x=null,C=null,A=new xn;A.viewport=new Ye;let I=new xn;I.viewport=new Ye;let U=[A,I],H=new yc,P=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let Mt=w[j];return Mt===void 0&&(Mt=new Jr,w[j]=Mt),Mt.getTargetRaySpace()},this.getControllerGrip=function(j){let Mt=w[j];return Mt===void 0&&(Mt=new Jr,w[j]=Mt),Mt.getGripSpace()},this.getHand=function(j){let Mt=w[j];return Mt===void 0&&(Mt=new Jr,w[j]=Mt),Mt.getHandSpace()};function V(j){let Mt=T.indexOf(j.inputSource);if(Mt===-1)return;let Bt=w[Mt];Bt!==void 0&&(Bt.update(j.inputSource,j.frame,l||a),Bt.dispatchEvent({type:j.type,data:j.inputSource}))}function G(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",ft);for(let j=0;j<w.length;j++){let Mt=T[j];Mt!==null&&(T[j]=null,w[j].disconnect(Mt))}P=null,B=null,m.reset();for(let j in g)delete g[j];if(t.setRenderTarget(b),f=null,d=null,u=null,s=null,M=null,zt.stop(),i.isPresenting=!1,t.setPixelRatio(x),t.setSize(_.width,_.height,!1),C!==null){let j=C.camera;j.fov=C.fov,j.zoom=C.zoom,j.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&te("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,i.isPresenting===!0&&te("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",G),s.addEventListener("inputsourceschange",ft),v.xrCompatible!==!0&&await e.makeXRCompatible(),x=t.getPixelRatio(),t.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Bt=null,Gt=null,Et=null;v.depth&&(Et=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Bt=v.stencil?fs:ls,Gt=v.stencil?pr:Pi);let Zt={colorFormat:e.RGBA8,depthFormat:Et,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Zt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new oi(d.textureWidth,d.textureHeight,{format:Li,type:Qn,depthTexture:new hs(d.textureWidth,d.textureHeight,Gt,void 0,void 0,void 0,void 0,void 0,void 0,Bt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Bt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Bt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new oi(f.framebufferWidth,f.framebufferHeight,{format:Li,type:Qn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),zt.setContext(s),zt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ft(j){for(let Mt=0;Mt<j.removed.length;Mt++){let Bt=j.removed[Mt],Gt=T.indexOf(Bt);Gt>=0&&(T[Gt]=null,w[Gt].disconnect(Bt))}for(let Mt=0;Mt<j.added.length;Mt++){let Bt=j.added[Mt],Gt=T.indexOf(Bt);if(Gt===-1){for(let Zt=0;Zt<w.length;Zt++)if(Zt>=T.length){T.push(Bt),Gt=Zt;break}else if(T[Zt]===null){T[Zt]=Bt,Gt=Zt;break}if(Gt===-1)break}let Et=w[Gt];Et&&Et.connect(Bt)}}function Z(j,Mt){Mt===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(Mt.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let Mt=j.near,Bt=j.far;m.texture!==null&&(m.depthNear>0&&(Mt=m.depthNear),m.depthFar>0&&(Bt=m.depthFar)),H.near=I.near=A.near=Mt,H.far=I.far=A.far=Bt,(P!==H.near||B!==H.far)&&(s.updateRenderState({depthNear:H.near,depthFar:H.far}),P=H.near,B=H.far),H.layers.mask=j.layers.mask|6,A.layers.mask=H.layers.mask&-5,I.layers.mask=H.layers.mask&-3;let Gt=j.parent,Et=H.cameras;Z(H,Gt);for(let Zt=0;Zt<Et.length;Zt++)Z(Et[Zt],Gt);H.projectionMatrix.copy(A.projectionMatrix),H.projectionMatrixInverse.copy(A.projectionMatrixInverse),C===null&&j.isPerspectiveCamera&&(C={camera:j,fov:j.fov,zoom:j.zoom}),nt(j,H,Gt)};function nt(j,Mt,Bt){Bt===null?j.matrix.copy(Mt.matrixWorld):(j.matrix.copy(Bt.matrixWorld),j.matrix.invert(),j.matrix.multiply(Mt.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(Mt.projectionMatrix),j.projectionMatrixInverse.copy(Mt.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=sr*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return H},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(j){c=j,d!==null&&(d.fixedFoveation=j),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(H)},this.getCameraTexture=function(j){return g[j]};let ht=null;function rt(j,Mt){if(h=Mt.getViewerPose(l||a),p=Mt,h!==null){let Bt=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Gt=!1;Bt.length!==H.cameras.length&&(H.cameras.length=0,Gt=!0);for(let J=0;J<Bt.length;J++){let O=Bt[J],Y=null;if(f!==null)Y=f.getViewport(O);else{let et=u.getViewSubImage(d,O);Y=et.viewport,J===0&&(t.setRenderTargetTextures(M,et.colorTexture,et.depthStencilTexture),t.setRenderTarget(M))}let z=U[J];z===void 0&&(z=new xn,z.layers.enable(J),z.viewport=new Ye,U[J]=z),z.matrix.fromArray(O.transform.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale),z.projectionMatrix.fromArray(O.projectionMatrix),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.viewport.set(Y.x,Y.y,Y.width,Y.height),J===0&&(H.matrix.copy(z.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale)),Gt===!0&&H.cameras.push(z)}let Et=s.enabledFeatures;if(Et&&Et.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let J=u.getDepthInformation(Bt[0]);J&&J.isValid&&J.texture&&m.init(J,s.renderState)}if(Et&&Et.includes("camera-access")&&y){t.state.unbindTexture(),u=i.getBinding();for(let J=0;J<Bt.length;J++){let O=Bt[J].camera;if(O){let Y=g[O];Y||(Y=new ho,g[O]=Y);let z=u.getCameraImage(O);Y.sourceTexture=z}}}}for(let Bt=0;Bt<w.length;Bt++){let Gt=T[Bt],Et=w[Bt];Gt!==null&&Et!==void 0&&Et.update(Gt,Mt,l||a)}ht&&ht(j,Mt),Mt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Mt}),p=null}let zt=new Tm;zt.setAnimationLoop(rt),this.setAnimationLoop=function(j){ht=j},this.dispose=function(){}}},r1=new oe,Fm=new ae;Fm.set(-1,0,0,0,1,0,0,0,1);function a1(n,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,ld(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,b,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),y(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,v,b):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===An&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===An&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=t.get(g),b=v.envMap,M=v.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(r1.makeRotationFromEuler(M)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Fm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,v,b){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=b*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===An&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function y(m,g){let v=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function o1(n,t,e,i){let s={},r={};function a(v,b){let M=b.program;i.uniformBlockBinding(v,M,s[v.id])}function o(v,b){let M=s[v.id];M===void 0&&(p(v),M=c(v),s[v.id]=M,v.addEventListener("dispose",m));let w=b.program;i.updateUBOMapping(v,w);let T=t.render.frame;r[v.id]!==T&&(l(v),r[v.id]=T)}function c(v){let b=n.createBuffer(),M=v.__size,w=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,M,w),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function l(v){let b=s[v.id],M=v.uniforms,w=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let T=0,_=M.length;T<_;T++){let x=M[T];if(Array.isArray(x))for(let C=0,A=x.length;C<A;C++)h(x[C],T,C,w);else h(x,T,0,w)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,b,M,w){if(d(v,b,M,w)===!0){let T=v.__offset,_=v.value;if(Array.isArray(_)){let x=0;for(let C=0;C<_.length;C++){let A=_[C],I=y(A,!0);u(A,v.__data,x),x+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,T,v.__data)}}function u(v,b,M){typeof v=="number"||typeof v=="boolean"?b[M]=v:v.isMatrix3?(b[M]=v.elements[0],b[M+1]=v.elements[1],b[M+2]=v.elements[2],b[M+3]=0,b[M+4]=v.elements[3],b[M+5]=v.elements[4],b[M+6]=v.elements[5],b[M+7]=0,b[M+8]=v.elements[6],b[M+9]=v.elements[7],b[M+10]=v.elements[8],b[M+11]=0):ArrayBuffer.isView(v)?b.set(v.subarray(0,b.length-M),M):v.toArray(b,M)}function d(v,b,M,w){let T=v.value,_=b+"_"+M;if(Array.isArray(T)){w[_]===void 0&&(w[_]=[]);let x=w[_],C=!1;for(let A=0;A<T.length;A++)f(T[A],x,A)===!0&&(C=!0);return C}return f(T,w,_)}function f(v,b,M){if(b[M]===void 0)return typeof v=="number"||typeof v=="boolean"?b[M]=v:ArrayBuffer.isView(v)?b[M]=v.slice():b[M]=v.clone(),!0;{let w=b[M];if(typeof v=="number"||typeof v=="boolean"){if(w!==v)return b[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(w.equals(v)===!1)return w.copy(v),!0}}return!1}function p(v){let b=v.uniforms,M=0,w=16;for(let _=0,x=b.length;_<x;_++){let C=Array.isArray(b[_])?b[_]:[b[_]];for(let A=0,I=C.length;A<I;A++){let U=C[A],H=Array.isArray(U.value)?U.value:[U.value],P=Array.isArray(b[_])||Array.isArray(U.value),B=M;for(let G=0,ft=H.length;G<ft;G++){let Z=H[G],nt=y(Z,P),ht=M%w,rt=ht%nt.boundary,zt=ht+rt;M+=rt,zt!==0&&w-zt<nt.storage&&(M+=w-zt),G===0&&(B=M),M+=nt.storage}let V=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new V((M-B)/Float32Array.BYTES_PER_ELEMENT),U.__offset=B}}let T=M%w;return T>0&&(M+=w-T),v.__size=M,v.__cache={},this}function y(v,b){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?te("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):te("WebGLRenderer: Unsupported uniform value type.",v),b===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(v){let b=v.target;b.removeEventListener("dispose",m),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(let v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:g}}var l1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Zi=null;function c1(){return Zi===null&&(Zi=new ao(l1,16,16,ks,Ii),Zi.name="DFG_LUT",Zi.minFilter=Yn,Zi.magFilter=Yn,Zi.wrapS=Gi,Zi.wrapT=Gi,Zi.generateMipmaps=!1,Zi.needsUpdate=!0),Zi}var uh=class{constructor(t={}){let{canvas:e=qp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Qn}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let y=f,m=new Set([Ic,Pc,Cc]),g=new Set([Qn,Pi,ma,pr,Tc,Ac]),v=new Uint32Array(4),b=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},w=null,T=null,_=[],x=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,I=!1,U=null,H=null,P=null,B=null;this._outputColorSpace=Nn;let V=0,G=0,ft=null,Z=-1,nt=null,ht=new Ye,rt=new Ye,zt=null,j=new se(0),Mt=0,Bt=e.width,Gt=e.height,Et=1,Zt=null,W=null,J=new Ye(0,0,Bt,Gt),O=new Ye(0,0,Bt,Gt),Y=!1,z=new Cs,et=new $l,Q=!1,at=!1,pt=new oe,Ut=new L,vt=new Ye,Kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},jt=!1;function re(){return ft===null?Et:1}let N=i;function K(E,F){return e.getContext(E,F)}let gt,xt,st,Vt,Ct,Ht,R,S,k,_t,ut,wt,It,it,ot,At,D,lt,tt,Rt,St,Tt,$t;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Qt,!1),e.addEventListener("webglcontextrestored",de,!1),e.addEventListener("webglcontextcreationerror",Ft,!1),N===null){let F="webgl2";if(N=K(F,E),N===null)throw K(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}_e()}catch(E){throw e.removeEventListener("webglcontextlost",Qt,!1),e.removeEventListener("webglcontextrestored",de,!1),e.removeEventListener("webglcontextcreationerror",Ft,!1),ie("WebGLRenderer: "+E.message),E}function _e(){gt=new vv(N),gt.init(),St=new n1(N,gt),xt=new cv(N,gt,t,St),st=new t1(N,gt),xt.reversedDepthBuffer&&d&&st.buffers.depth.setReversed(!0),H=N.createFramebuffer(),P=N.createFramebuffer(),B=N.createFramebuffer(),Vt=new bv(N),Ct=new zM,Ht=new e1(N,gt,st,Ct,xt,St,Vt),R=new yv(A),S=new w_(N),Tt=new ov(N,S),k=new Mv(N,S,Vt,Tt),_t=new wv(N,k,S,Tt,Vt),lt=new Ev(N,xt,Ht),ot=new hv(Ct),ut=new kM(A,R,gt,xt,Tt,ot),wt=new a1(A,Ct),It=new GM,it=new ZM(gt),D=new av(A,R,st,_t,p,c),At=new QM(A,_t,xt),$t=new o1(N,Vt,xt,st),tt=new lv(N,gt,Vt),Rt=new Sv(N,gt,Vt),Vt.programs=ut.programs,A.capabilities=xt,A.extensions=gt,A.properties=Ct,A.renderLists=It,A.shadowMap=At,A.state=st,A.info=Vt}y!==Qn&&(C=new Av(y,e.width,e.height,o,s,r));let yt=new Td(A,N);this.xr=yt,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let E=gt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=gt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return Et},this.setPixelRatio=function(E){E!==void 0&&(Et=E,this.setSize(Bt,Gt,!1))},this.getSize=function(E){return E.set(Bt,Gt)},this.setSize=function(E,F,$=!0){if(yt.isPresenting){te("WebGLRenderer: Can't change size while VR device is presenting.");return}Bt=E,Gt=F,e.width=Math.floor(E*Et),e.height=Math.floor(F*Et),$===!0&&(e.style.width=E+"px",e.style.height=F+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(Bt*Et,Gt*Et).floor()},this.setDrawingBufferSize=function(E,F,$){Bt=E,Gt=F,Et=$,e.width=Math.floor(E*$),e.height=Math.floor(F*$),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(y===Qn){ie("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){te("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(ht)},this.getViewport=function(E){return E.copy(J)},this.setViewport=function(E,F,$,X){E.isVector4?J.set(E.x,E.y,E.z,E.w):J.set(E,F,$,X),st.viewport(ht.copy(J).multiplyScalar(re()).round())},this.getScissor=function(E){return E.copy(O)},this.setScissor=function(E,F,$,X){E.isVector4?O.set(E.x,E.y,E.z,E.w):O.set(E,F,$,X),st.scissor(rt.copy(O).multiplyScalar(re()).round())},this.getScissorTest=function(){return Y},this.setScissorTest=function(E){st.setScissorTest(Y=E)},this.setOpaqueSort=function(E){Zt=E},this.setTransparentSort=function(E){W=E},this.getClearColor=function(E){return E.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,$=!0){let X=0;if(E){let q=!1;if(ft!==null){let Lt=ft.texture.format;q=m.has(Lt)}if(q){let Lt=ft.texture.type,Wt=g.has(Lt),Pt=D.getClearColor(),kt=D.getClearAlpha(),Jt=Pt.r,ce=Pt.g,Ee=Pt.b;Wt?(v[0]=Jt,v[1]=ce,v[2]=Ee,v[3]=kt,N.clearBufferuiv(N.COLOR,0,v)):(b[0]=Jt,b[1]=ce,b[2]=Ee,b[3]=kt,N.clearBufferiv(N.COLOR,0,b))}else X|=N.COLOR_BUFFER_BIT}F&&(X|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(X|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&N.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),U=E},this.dispose=function(){e.removeEventListener("webglcontextlost",Qt,!1),e.removeEventListener("webglcontextrestored",de,!1),e.removeEventListener("webglcontextcreationerror",Ft,!1),D.dispose(),It.dispose(),it.dispose(),Ht.dispose(),Ct.dispose(),R.dispose(),_t.dispose(),k.dispose(),Tt.dispose(),$t.dispose(),ut.dispose(),yt.dispose(),yt.removeEventListener("sessionstart",_f),yt.removeEventListener("sessionend",xf),Ks.stop()};function Qt(E){E.preventDefault(),Qa("WebGLRenderer: Context Lost."),I=!0}function de(){Qa("WebGLRenderer: Context Restored."),I=!1;let E=Vt.autoReset,F=At.enabled,$=At.autoUpdate,X=At.needsUpdate,q=At.type;_e(),Vt.autoReset=E,At.enabled=F,At.autoUpdate=$,At.needsUpdate=X,At.type=q}function Ft(E){ie("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Ue(E){let F=E.target;F.removeEventListener("dispose",Ue),mn(F)}function mn(E){Ms(E),Ct.remove(E)}function Ms(E){let F=Ct.get(E).programs;F!==void 0&&(F.forEach(function($){ut.releaseProgram($)}),E.isShaderMaterial&&ut.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,$,X,q,Lt){F===null&&(F=Kt);let Wt=q.isMesh&&q.matrixWorld.determinantAffine()<0,Pt=j0(E,F,$,X,q);st.setMaterial(X,Wt);let kt=$.index,Jt=1;if(X.wireframe===!0){if(kt=k.getWireframeAttribute($),kt===void 0)return;Jt=2}let ce=$.drawRange,Ee=$.attributes.position,qt=ce.start*Jt,we=(ce.start+ce.count)*Jt;Lt!==null&&(qt=Math.max(qt,Lt.start*Jt),we=Math.min(we,(Lt.start+Lt.count)*Jt)),kt!==null?(qt=Math.max(qt,0),we=Math.min(we,kt.count)):Ee!=null&&(qt=Math.max(qt,0),we=Math.min(we,Ee.count));let nn=we-qt;if(nn<0||nn===1/0)return;Tt.setup(q,X,Pt,$,kt);let We,ze=tt;if(kt!==null&&(We=S.get(kt),ze=Rt,ze.setIndex(We)),q.isMesh)X.wireframe===!0?(st.setLineWidth(X.wireframeLinewidth*re()),ze.setMode(N.LINES)):ze.setMode(N.TRIANGLES);else if(q.isLine){let Pn=X.linewidth;Pn===void 0&&(Pn=1),st.setLineWidth(Pn*re()),q.isLineSegments?ze.setMode(N.LINES):q.isLineLoop?ze.setMode(N.LINE_LOOP):ze.setMode(N.LINE_STRIP)}else q.isPoints?ze.setMode(N.POINTS):q.isSprite&&ze.setMode(N.TRIANGLES);if(q.isBatchedMesh)if(gt.get("WEBGL_multi_draw"))ze.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let Pn=q._multiDrawStarts,Yt=q._multiDrawCounts,Xn=q._multiDrawCount,Pe=kt?S.get(kt).bytesPerElement:1,$s=Ct.get(X).currentProgram.getUniforms();for(let In=0;In<Xn;In++)$s.setValue(N,"_gl_DrawID",In),ze.render(Pn[In]/Pe,Yt[In])}else if(q.isInstancedMesh)ze.renderInstances(qt,nn,q.count);else if($.isInstancedBufferGeometry){let Pn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Yt=Math.min($.instanceCount,Pn);ze.renderInstances(qt,nn,Yt)}else ze.render(qt,nn)};function gf(E,F,$,X){U!==null&&E.isNodeMaterial&&U.setObject(X,E),Q===!0&&ot.setState(E,$,!1),E.transparent===!0&&E.side===Un&&E.forceSinglePass===!1?(E.side=An,E.needsUpdate=!0,Da(E,F,X),E.side=Bs,E.needsUpdate=!0,Da(E,F,X),E.side=Un):Da(E,F,X)}this.compile=function(E,F,$=null){$===null&&($=E),U!==null&&U.renderStart(E,F,$),T=it.get($),T.init(F),x.push(T),$.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(T.pushLight(q),q.castShadow&&T.pushShadow(q))}),E!==$&&E.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(T.pushLight(q),q.castShadow&&T.pushShadow(q))}),T.setupLights(),U!==null&&U.updateLights(T.state.lightsArray),at=this.localClippingEnabled,Q=ot.init(this.clippingPlanes,at),Q===!0&&ot.setGlobalState(this.clippingPlanes,F),U!==null&&At.render(T.state.shadowsArray,$,F);let X=new Set;return E.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let Lt=q.material;if(Lt)if(Array.isArray(Lt))for(let Wt=0;Wt<Lt.length;Wt++){let Pt=Lt[Wt];gf(Pt,$,F,q),X.add(Pt)}else gf(Lt,$,F,q),X.add(Lt)}),T=x.pop(),U!==null&&U.renderEnd(),X},this.compileAsync=function(E,F,$=null){let X=this.compile(E,F,$);return new Promise(q=>{function Lt(){if(X.forEach(function(Wt){let kt=Ct.get(Wt).currentProgram;(kt===void 0||kt.isReady())&&X.delete(Wt)}),X.size===0){q(E);return}setTimeout(Lt,10)}gt.get("KHR_parallel_shader_compile")!==null?Lt():setTimeout(Lt,10)})};let Xh=null;function K0(E){Xh&&Xh(E)}function _f(){Ks.stop()}function xf(){Ks.start()}let Ks=new Tm;Ks.setAnimationLoop(K0),typeof self<"u"&&Ks.setContext(self),this.setAnimationLoop=function(E){Xh=E,yt.setAnimationLoop(E),E===null?Ks.stop():Ks.start()},yt.addEventListener("sessionstart",_f),yt.addEventListener("sessionend",xf),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){ie("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;U!==null&&U.renderStart(E,F);let $=yt.enabled===!0&&yt.isPresenting===!0,X=C!==null&&(ft===null||$)&&C.begin(A,ft);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(F),F=yt.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,F,ft),T=it.get(E,x.length),T.init(F),T.state.textureUnits=Ht.getTextureUnits(),x.push(T),pt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?et.setFromArrayCamera(F):z.setFromProjectionMatrix(pt,xi,F.reversedDepth),at=this.localClippingEnabled,Q=ot.init(this.clippingPlanes,at),w=It.get(E,_.length),w.init(),_.push(w),this.info.render.frame++,yt.enabled===!0&&yt.isPresenting===!0){let Wt=A.xr.getDepthSensingMesh();Wt!==null&&qh(Wt,F,-1/0,A.sortObjects)}qh(E,F,0,A.sortObjects),w.finish(),U!==null&&U.updateLights(T.state.lightsArray),A.sortObjects===!0&&w.sort(Zt,W),jt=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1,jt&&D.addToRenderList(w,E),this.info.autoReset===!0&&this.info.reset(),Q===!0&&ot.beginShadows();let q=T.state.shadowsArray;if(At.render(q,E,F),Q===!0&&ot.endShadows(),(X&&C.hasRenderPass())===!1){let Wt=w.opaque,Pt=w.transmissive;if(T.setupLights(),F.isArrayCamera){let kt=F.cameras;if(Pt.length>0)for(let Jt=0,ce=kt.length;Jt<ce;Jt++){let Ee=kt[Jt];vf(Wt,Pt,E,Ee)}jt&&D.render(E);for(let Jt=0,ce=kt.length;Jt<ce;Jt++){let Ee=kt[Jt];yf(w,E,Ee,Ee.viewport)}}else Pt.length>0&&vf(Wt,Pt,E,F),jt&&D.render(E),yf(w,E,F)}ft!==null&&G===0&&(Ht.updateMultisampleRenderTarget(ft),Ht.updateRenderTargetMipmap(ft)),X&&C.end(A),E.isScene===!0&&E.onAfterRender(A,E,F),Tt.resetDefaultState(),Z=-1,nt=null,x.pop(),x.length>0?(T=x[x.length-1],Ht.setTextureUnits(T.state.textureUnits),Q===!0&&ot.setGlobalState(A.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?w=_[_.length-1]:w=null,U!==null&&U.renderEnd()};function qh(E,F,$,X){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)T.pushLight(E),E.castShadow&&T.pushShadow(E);else if(E.isSprite){let Wt=F.isArrayCamera?et:z;if(!E.frustumCulled||E.intersectsFrustum(Wt)){X&&vt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(pt);let Pt=_t.update(E),kt=E.material;kt.visible&&w.push(E,Pt,kt,$,vt.z,null,F)}}else if(E.isMesh||E.isLine||E.isPoints){let Wt=F.isArrayCamera?et:z;if(!E.frustumCulled||E.intersectsFrustum(Wt)){let Pt=_t.update(E),kt=E.material;if(X&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),vt.copy(E.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),vt.copy(Pt.boundingSphere.center)),vt.applyMatrix4(E.matrixWorld).applyMatrix4(pt)),Array.isArray(kt)){let Jt=Pt.groups;for(let ce=0,Ee=Jt.length;ce<Ee;ce++){let qt=Jt[ce],we=kt[qt.materialIndex];we&&we.visible&&w.push(E,Pt,we,$,vt.z,qt,F)}}else kt.visible&&w.push(E,Pt,kt,$,vt.z,null,F)}}}let Lt=E.children;for(let Wt=0,Pt=Lt.length;Wt<Pt;Wt++)qh(Lt[Wt],F,$,X)}function yf(E,F,$,X){let{opaque:q,transmissive:Lt,transparent:Wt}=E;T.setupLightsView($),Q===!0&&ot.setGlobalState(A.clippingPlanes,$),X&&st.viewport(ht.copy(X)),q.length>0&&il(q,F,$),Lt.length>0&&il(Lt,F,$),Wt.length>0&&il(Wt,F,$),st.buffers.depth.setTest(!0),st.buffers.depth.setMask(!0),st.buffers.color.setMask(!0),st.setPolygonOffset(!1)}function vf(E,F,$,X){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[X.id]===void 0){let qt=gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[X.id]=new oi(1,1,{generateMipmaps:!0,type:qt?Ii:Qn,minFilter:ds,samples:Math.max(4,xt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Te.workingColorSpace})}let Lt=T.state.transmissionRenderTarget[X.id],Wt=X.viewport||ht;Lt.setSize(Wt.z*A.transmissionResolutionScale,Wt.w*A.transmissionResolutionScale);let Pt=A.getRenderTarget(),kt=A.getActiveCubeFace(),Jt=A.getActiveMipmapLevel();A.setRenderTarget(Lt),A.getClearColor(j),Mt=A.getClearAlpha(),Mt<1&&A.setClearColor(16777215,.5),A.clear(),jt&&D.render($);let ce=A.toneMapping;A.toneMapping=Yi;let Ee=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),T.setupLightsView(X),Q===!0&&ot.setGlobalState(A.clippingPlanes,X),il(E,$,X),Ht.updateMultisampleRenderTarget(Lt),Ht.updateRenderTargetMipmap(Lt),gt.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let we=0,nn=F.length;we<nn;we++){let We=F[we],{object:ze,geometry:Pn,material:Yt,group:Xn}=We;if(Yt.side===Un&&ze.layers.test(X.layers)){let Pe=Yt.side;Yt.side=An,Yt.needsUpdate=!0,Mf(ze,$,X,Pn,Yt,Xn),Yt.side=Pe,Yt.needsUpdate=!0,qt=!0}}qt===!0&&(Ht.updateMultisampleRenderTarget(Lt),Ht.updateRenderTargetMipmap(Lt))}A.setRenderTarget(Pt,kt,Jt),A.setClearColor(j,Mt),Ee!==void 0&&(X.viewport=Ee),A.toneMapping=ce}function il(E,F,$){let X=F.isScene===!0?F.overrideMaterial:null;for(let q=0,Lt=E.length;q<Lt;q++){let Wt=E[q],{object:Pt,geometry:kt,group:Jt}=Wt,ce=Wt.material;ce.allowOverride===!0&&X!==null&&(ce=X),Pt.layers.test($.layers)&&Mf(Pt,F,$,kt,ce,Jt)}}function Mf(E,F,$,X,q,Lt){U!==null&&q.isNodeMaterial&&U.setObject(E,q),E.onBeforeRender(A,F,$,X,q,Lt),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),q.onBeforeRender(A,F,$,X,E,Lt),q.transparent===!0&&q.side===Un&&q.forceSinglePass===!1?(q.side=An,q.needsUpdate=!0,A.renderBufferDirect($,F,X,q,E,Lt),q.side=Bs,q.needsUpdate=!0,A.renderBufferDirect($,F,X,q,E,Lt),q.side=Un):A.renderBufferDirect($,F,X,q,E,Lt),E.onAfterRender(A,F,$,X,q,Lt)}function Sf(E){let F=0;for(let $ of E)$.texture!==null&&F++;return F}function Da(E,F,$){F.isScene!==!0&&(F=Kt);let X=Ct.get(E),q=T.state.lights,Lt=T.state.shadowsArray,Wt=q.state.version,Pt=ut.getParameters(E,q.state,Lt,F,$,T.state.lightProbeGridArray),kt=ut.getProgramCacheKey(Pt),Jt=X.programs;X.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,X.fog=F.fog;let ce=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;X.envMap=R.get(E.envMap||X.environment,ce),X.envMapRotation=X.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Jt===void 0&&(E.addEventListener("dispose",Ue),Jt=new Map,X.programs=Jt,X.programVariants=new Map);let Ee=Jt.get(kt);if(Ee!==void 0){if(X.currentProgram===Ee&&X.lightsStateVersion===Wt)return Ef(E,Pt),Ee}else Pt.uniforms=ut.getUniforms(E),U!==null&&E.isNodeMaterial&&U.build(E,$,Pt),E.onBeforeCompile(Pt,A),Ee=ut.acquireProgram(Pt,kt),Jt.set(kt,Ee),X.uniforms=Pt.uniforms;let qt=X.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(qt.clippingPlanes=ot.uniform),Ef(E,Pt),X.needsLights=tg(E),X.lightsStateVersion=Wt,X.needsLights&&(qt.ambientLightColor.value=q.state.ambient,qt.lightProbe.value=q.state.probe,qt.sunLights.value=q.state.sun,qt.sunLightShadows.value=q.state.sunShadow,qt.directionalLights.value=q.state.directional,qt.directionalLightShadows.value=q.state.directionalShadow,qt.spotLights.value=q.state.spot,qt.spotLightShadows.value=q.state.spotShadow,qt.rectAreaLights.value=q.state.rectArea,qt.ltc_1.value=q.state.rectAreaLTC1,qt.ltc_2.value=q.state.rectAreaLTC2,qt.pointLights.value=q.state.point,qt.pointLightShadows.value=q.state.pointShadow,qt.hemisphereLights.value=q.state.hemi,qt.sunShadowMatrix.value=q.state.sunShadowMatrix,qt.sunShadowCascade.value=q.state.sunShadowCascade,qt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,qt.spotLightMatrix.value=q.state.spotLightMatrix,qt.spotLightMap.value=q.state.spotLightMap,qt.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=Sf(T.state.lightProbeGridArray),X.currentProgram=Ee,X.uniformsList=null,Ee}function $0(E,F,$,X,q){let Lt=Ct.get(E),Wt=Lt.currentProgram.id+","+X+","+q,Pt=Lt.programVariants.get(Wt);return Pt===void 0?(Pt=Da(E,F,$),Lt.programVariants.set(Wt,Pt)):(Lt.currentProgram=Pt,Lt.uniformsList=null,Lt.outputColorSpace=X,Lt.toneMapping=q),Pt}function bf(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=ga.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function Ef(E,F){let $=Ct.get(E);$.outputColorSpace=F.outputColorSpace,$.batching=F.batching,$.batchingColor=F.batchingColor,$.instancing=F.instancing,$.instancingColor=F.instancingColor,$.instancingMorph=F.instancingMorph,$.skinning=F.skinning,$.morphTargets=F.morphTargets,$.morphNormals=F.morphNormals,$.morphColors=F.morphColors,$.morphTargetsCount=F.morphTargetsCount,$.numClippingPlanes=F.numClippingPlanes,$.numIntersection=F.numClipIntersection,$.vertexAlphas=F.vertexAlphas,$.vertexTangents=F.vertexTangents,$.toneMapping=F.toneMapping}function j0(E,F,$,X,q){F.isScene!==!0&&(F=Kt),Ht.resetTextureUnits();let Lt=F.fog,Wt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?F.environment:null,Pt=ft===null?A.outputColorSpace:ft.isXRRenderTarget===!0?ft.texture.colorSpace:Te.workingColorSpace,kt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Jt=R.get(X.envMap||Wt,kt),ce=X.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ee=!!$.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),qt=!!$.morphAttributes.position,we=!!$.morphAttributes.normal,nn=!!$.morphAttributes.color,We=Yi;X.toneMapped&&(ft===null||ft.isXRRenderTarget===!0)&&(We=A.toneMapping);let ze=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Pn=ze!==void 0?ze.length:0,Yt=Ct.get(X),Xn=T.state.lights;if(Q===!0&&(at===!0||E!==nt)){let Ke=E===nt&&X.id===Z;ot.setState(X,E,Ke)}let Pe=!1,$s=!1;X.version===Yt.__version?Yt.needsLights&&Yt.lightsStateVersion!==Xn.state.version||q.isBatchedMesh&&Yt.batching===!1||!q.isBatchedMesh&&Yt.batching===!0||q.isBatchedMesh&&Yt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Yt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Yt.instancing===!1||!q.isInstancedMesh&&Yt.instancing===!0||q.isSkinnedMesh&&Yt.skinning===!1||!q.isSkinnedMesh&&Yt.skinning===!0||q.isInstancedMesh&&Yt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Yt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Yt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Yt.instancingMorph===!1&&q.morphTexture!==null||Yt.envMap!==Jt||X.fog===!0&&Yt.fog!==Lt||Yt.numClippingPlanes!==void 0&&(Yt.numClippingPlanes!==ot.numPlanes||Yt.numIntersection!==ot.numIntersection)||Yt.vertexAlphas!==ce||Yt.vertexTangents!==Ee||Yt.morphTargets!==qt||Yt.morphNormals!==we||Yt.morphColors!==nn||Yt.morphTargetsCount!==Pn||Yt.numLightProbeGrids!==Sf(T.state.lightProbeGridArray)?Pe=!0:(Yt.outputColorSpace!==Pt||Yt.toneMapping!==We)&&($s=!0):(Pe=!0,Yt.__version=X.version);let In=Yt.currentProgram;(Pe===!0||$s===!0)&&(In=$s===!0?$0(X,F,q,Pt,We):Da(X,F,q),U&&X.isNodeMaterial&&U.onUpdateProgram(X,In,Yt));let sl=!1,Ss=!1,js=!1,Re=In.getUniforms(),En=Yt.uniforms;if(st.useProgram(In.program)&&(sl=!0,Ss=!0,js=!0),X.id!==Z&&(Z=X.id,Ss=!0),sl||nt!==E){st.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Re.setValue(N,"projectionMatrix",E.projectionMatrix),Re.setValue(N,"viewMatrix",E.matrixWorldInverse);let gn=Re.map.cameraPosition;gn!==void 0&&gn.setValue(N,Ut.setFromMatrixPosition(E.matrixWorld)),xt.logarithmicDepthBuffer&&Re.setValue(N,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Re.setValue(N,"isOrthographic",E.isOrthographicCamera===!0),nt!==E&&(nt=E,Ss=!0,js=!0)}if(Yt.needsLights&&(Xn.state.sunShadowMap.length>0&&Re.setValue(N,"sunShadowMap",Xn.state.sunShadowMap,Ht),Xn.state.directionalShadowMap.length>0&&Re.setValue(N,"directionalShadowMap",Xn.state.directionalShadowMap,Ht),Xn.state.spotShadowMap.length>0&&Re.setValue(N,"spotShadowMap",Xn.state.spotShadowMap,Ht),Xn.state.pointShadowMap.length>0&&Re.setValue(N,"pointShadowMap",Xn.state.pointShadowMap,Ht)),q.isSkinnedMesh){Re.setOptional(N,q,"bindMatrix"),Re.setOptional(N,q,"bindMatrixInverse");let Ke=q.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),Re.setValue(N,"boneTexture",Ke.boneTexture,Ht))}q.isBatchedMesh&&(Re.setOptional(N,q,"batchingTexture"),Re.setValue(N,"batchingTexture",q._matricesTexture,Ht),Re.setOptional(N,q,"batchingIdTexture"),Re.setValue(N,"batchingIdTexture",q._indirectTexture,Ht),Re.setOptional(N,q,"batchingColorTexture"),q._colorsTexture!==null&&Re.setValue(N,"batchingColorTexture",q._colorsTexture,Ht));let Ei=$.morphAttributes;if((Ei.position!==void 0||Ei.normal!==void 0||Ei.color!==void 0)&&lt.update(q,$,In),(Ss||Yt.receiveShadow!==q.receiveShadow)&&(Yt.receiveShadow=q.receiveShadow,Re.setValue(N,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&F.environment!==null&&(En.envMapIntensity.value=F.environmentIntensity),En.dfgLUT!==void 0&&(En.dfgLUT.value=c1()),Ss){if(Re.setValue(N,"toneMappingExposure",A.toneMappingExposure),Yt.needsLights&&Q0(En,js),Lt&&X.fog===!0&&wt.refreshFogUniforms(En,Lt),wt.refreshMaterialUniforms(En,X,Et,Gt,T.state.transmissionRenderTarget[E.id]),Yt.needsLights&&Yt.numLightProbeGrids>0){let Ke=M,gn=0;for(let es of T.state.lightProbeGridArray)es.texture!==null&&(Ke.textures[gn]=es.texture,Ke.min[gn]=es.boundingBox.min,Ke.max[gn]=es.boundingBox.max,Ke.resolution[gn]=es.resolution,gn++);for(let es in Ke)Ke[es].length=gn;En.probesSH.value=Ke.textures,En.probesMin.value=Ke.min,En.probesMax.value=Ke.max,En.probesResolution.value=Ke.resolution}ga.upload(N,bf(Yt),En,Ht)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(ga.upload(N,bf(Yt),En,Ht),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Re.setValue(N,"center",q.center),Re.setValue(N,"modelViewMatrix",q.modelViewMatrix),Re.setValue(N,"normalMatrix",q.normalMatrix),Re.setValue(N,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){let Ke=X.uniformsGroups;for(let gn=0,es=Ke.length;gn<es;gn++){let Tf=Ke[gn];$t.update(Tf,In),$t.bind(Tf,In)}}return In}function Q0(E,F){E.ambientLightColor.needsUpdate=F,E.lightProbe.needsUpdate=F,E.sunLights.needsUpdate=F,E.sunLightShadows.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function tg(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return ft},this.setRenderTargetTextures=function(E,F,$){let X=Ct.get(E);X.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Ct.get(E.texture).__webglTexture=F,Ct.get(E.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:$,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){let $=Ct.get(E);$.__webglFramebuffer=F,$.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,$=0){ft=E,V=F,G=$;let X=null,q=!1,Lt=!1;if(E){let Pt=Ct.get(E);if(Pt.__useDefaultFramebuffer!==void 0){st.bindFramebuffer(N.FRAMEBUFFER,Pt.__webglFramebuffer),ht.copy(E.viewport),rt.copy(E.scissor),zt=E.scissorTest,st.viewport(ht),st.scissor(rt),st.setScissorTest(zt),Z=-1;return}else if(Pt.__webglFramebuffer===void 0)Ht.setupRenderTarget(E);else if(Pt.__hasExternalTextures)Ht.rebindTextures(E,Ct.get(E.texture).__webglTexture,Ct.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let ce=E.depthTexture;if(Pt.__boundDepthTexture!==ce){if(ce!==null&&Ct.has(ce)&&(E.width!==ce.image.width||E.height!==ce.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(E)}}let kt=E.texture;(kt.isData3DTexture||kt.isDataArrayTexture||kt.isCompressedArrayTexture)&&(Lt=!0);let Jt=Ct.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Jt[F])?X=Jt[F][$]:X=Jt[F],q=!0):E.samples>0&&Ht.useMultisampledRTT(E)===!1?X=Ct.get(E).__webglMultisampledFramebuffer:Array.isArray(Jt)?X=Jt[$]:X=Jt,ht.copy(E.viewport),rt.copy(E.scissor),zt=E.scissorTest}else ht.copy(J).multiplyScalar(Et).floor(),rt.copy(O).multiplyScalar(Et).floor(),zt=Y;if($!==0&&(X=H),st.bindFramebuffer(N.FRAMEBUFFER,X)&&st.drawBuffers(E,X),st.viewport(ht),st.scissor(rt),st.setScissorTest(zt),q){let Pt=Ct.get(E.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+F,Pt.__webglTexture,$)}else if(Lt){let Pt=F;for(let kt=0;kt<E.textures.length;kt++){let Jt=Ct.get(E.textures[kt]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+kt,Jt.__webglTexture,$,Pt)}}else if(E!==null&&$!==0){let Pt=Ct.get(E.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Pt.__webglTexture,$)}Z=-1};function wf(E){let F=Ct.get(E);return(F.__readFormat!==E.format||F.__readType!==E.type)&&(F.__readFormat=E.format,F.__readType=E.type,F.__formatReadable=xt.textureFormatReadable(E.format),F.__typeReadable=xt.textureTypeReadable(E.type)),F}this.readRenderTargetPixels=function(E,F,$,X,q,Lt,Wt,Pt=0){if(!(E&&E.isWebGLRenderTarget)){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let kt=Ct.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Wt!==void 0&&(kt=kt[Wt],Array.isArray(kt)&&(kt=kt[0])),kt){st.bindFramebuffer(N.FRAMEBUFFER,kt);try{let Jt=E.textures[Pt],ce=Jt.format,Ee=Jt.type;E.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pt);let qt=wf(Jt);if(qt.__formatReadable===!1){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(qt.__typeReadable===!1){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-X&&$>=0&&$<=E.height-q&&N.readPixels(F,$,X,q,St.convert(ce),St.convert(Ee),Lt)}finally{let Jt=ft!==null?Ct.get(ft).__webglFramebuffer:null;st.bindFramebuffer(N.FRAMEBUFFER,Jt)}}},this.readRenderTargetPixelsAsync=async function(E,F,$,X,q,Lt,Wt,Pt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let kt=Ct.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Wt!==void 0&&(kt=kt[Wt],Array.isArray(kt)&&(kt=kt[0])),kt)if(F>=0&&F<=E.width-X&&$>=0&&$<=E.height-q){st.bindFramebuffer(N.FRAMEBUFFER,kt);let Jt=E.textures[Pt],ce=Jt.format,Ee=Jt.type;E.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pt);let qt=wf(Jt);if(qt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(qt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let we=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,we),N.bufferData(N.PIXEL_PACK_BUFFER,Lt.byteLength,N.STREAM_READ),N.readPixels(F,$,X,q,St.convert(ce),St.convert(Ee),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null);let nn=ft!==null?Ct.get(ft).__webglFramebuffer:null;st.bindFramebuffer(N.FRAMEBUFFER,nn);let We=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Zp(N,We,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,we),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,Lt),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(we),N.deleteSync(We),Lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,$=0){let X=Math.pow(2,-$),q=Math.floor(E.image.width*X),Lt=Math.floor(E.image.height*X),Wt=F!==null?F.x:0,Pt=F!==null?F.y:0;Ht.setTexture2D(E,0),N.copyTexSubImage2D(N.TEXTURE_2D,$,0,0,Wt,Pt,q,Lt),st.unbindTexture()},this.copyTextureToTexture=function(E,F,$=null,X=null,q=0,Lt=0){let Wt,Pt,kt,Jt,ce,Ee,qt,we,nn,We=E.isCompressedTexture?E.mipmaps[Lt]:E.image;if($!==null)Wt=$.max.x-$.min.x,Pt=$.max.y-$.min.y,kt=$.isBox3?$.max.z-$.min.z:1,Jt=$.min.x,ce=$.min.y,Ee=$.isBox3?$.min.z:0;else{let Re=Math.pow(2,-q);Wt=Math.floor(We.width*Re),Pt=Math.floor(We.height*Re),E.isDataArrayTexture?kt=We.depth:E.isData3DTexture?kt=Math.floor(We.depth*Re):kt=1,Jt=0,ce=0,Ee=0}X!==null?(qt=X.x,we=X.y,nn=X.z):(qt=0,we=0,nn=0);let ze=St.convert(F.format),Pn=St.convert(F.type),Yt;F.isData3DTexture?(Ht.setTexture3D(F,0),Yt=N.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ht.setTexture2DArray(F,0),Yt=N.TEXTURE_2D_ARRAY):(Ht.setTexture2D(F,0),Yt=N.TEXTURE_2D),st.activeTexture(N.TEXTURE0),st.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,F.flipY),st.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),st.pixelStorei(N.UNPACK_ALIGNMENT,F.unpackAlignment);let Xn=st.getParameter(N.UNPACK_ROW_LENGTH),Pe=st.getParameter(N.UNPACK_IMAGE_HEIGHT),$s=st.getParameter(N.UNPACK_SKIP_PIXELS),In=st.getParameter(N.UNPACK_SKIP_ROWS),sl=st.getParameter(N.UNPACK_SKIP_IMAGES);st.pixelStorei(N.UNPACK_ROW_LENGTH,We.width),st.pixelStorei(N.UNPACK_IMAGE_HEIGHT,We.height),st.pixelStorei(N.UNPACK_SKIP_PIXELS,Jt),st.pixelStorei(N.UNPACK_SKIP_ROWS,ce),st.pixelStorei(N.UNPACK_SKIP_IMAGES,Ee);let Ss=E.isDataArrayTexture||E.isData3DTexture,js=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){let Re=Ct.get(E),En=Ct.get(F),Ei=Ct.get(Re.__renderTarget),Ke=Ct.get(En.__renderTarget);st.bindFramebuffer(N.READ_FRAMEBUFFER,Ei.__webglFramebuffer),st.bindFramebuffer(N.DRAW_FRAMEBUFFER,Ke.__webglFramebuffer);for(let gn=0;gn<kt;gn++)Ss&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ct.get(E).__webglTexture,q,Ee+gn),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ct.get(F).__webglTexture,Lt,nn+gn)),N.blitFramebuffer(Jt,ce,Jt+Wt,ce+Pt,qt,we,qt+Wt,we+Pt,N.DEPTH_BUFFER_BIT,N.NEAREST);st.bindFramebuffer(N.READ_FRAMEBUFFER,null),st.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(q!==0||E.isRenderTargetTexture||Ct.has(E)){let Re=Ct.get(E),En=Ct.get(F);st.bindFramebuffer(N.READ_FRAMEBUFFER,P),st.bindFramebuffer(N.DRAW_FRAMEBUFFER,B);for(let Ei=0;Ei<kt;Ei++)Ss?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Re.__webglTexture,q,Ee+Ei):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Re.__webglTexture,q),js?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,En.__webglTexture,Lt,nn+Ei):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,En.__webglTexture,Lt),q!==0?N.blitFramebuffer(Jt,ce,Jt+Wt,ce+Pt,qt,we,qt+Wt,we+Pt,N.COLOR_BUFFER_BIT,N.NEAREST):js?N.copyTexSubImage3D(Yt,Lt,qt,we,nn+Ei,Jt,ce,Wt,Pt):N.copyTexSubImage2D(Yt,Lt,qt,we,Jt,ce,Wt,Pt);st.bindFramebuffer(N.READ_FRAMEBUFFER,null),st.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else js?E.isDataTexture||E.isData3DTexture?N.texSubImage3D(Yt,Lt,qt,we,nn,Wt,Pt,kt,ze,Pn,We.data):F.isCompressedArrayTexture?N.compressedTexSubImage3D(Yt,Lt,qt,we,nn,Wt,Pt,kt,ze,We.data):N.texSubImage3D(Yt,Lt,qt,we,nn,Wt,Pt,kt,ze,Pn,We):E.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,Lt,qt,we,Wt,Pt,ze,Pn,We.data):E.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,Lt,qt,we,We.width,We.height,ze,We.data):N.texSubImage2D(N.TEXTURE_2D,Lt,qt,we,Wt,Pt,ze,Pn,We);st.pixelStorei(N.UNPACK_ROW_LENGTH,Xn),st.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Pe),st.pixelStorei(N.UNPACK_SKIP_PIXELS,$s),st.pixelStorei(N.UNPACK_SKIP_ROWS,In),st.pixelStorei(N.UNPACK_SKIP_IMAGES,sl),Lt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&N.generateMipmap(Yt),st.unbindTexture()},this.initRenderTarget=function(E){Ct.get(E).__webglFramebuffer===void 0&&Ht.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Ht.setTextureCube(E,0):E.isData3DTexture?Ht.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Ht.setTexture2DArray(E,0):Ht.setTexture2D(E,0),st.unbindTexture()},this.resetState=function(){V=0,G=0,ft=null,st.reset(),Tt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Te._getDrawingBufferColorSpace(t),e.unpackColorSpace=Te._getUnpackColorSpace()}};var Om={type:"change"},Rd={type:"start"},km={type:"end"},ph=new Rs,Bm=new ai,u1=Math.cos(70*ad.DEG2RAD),un=new L,ti=2*Math.PI,Ie={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ad=1e-6,mh=class extends Co{constructor(t,e=null){super(t,e),this.state=Ie.NONE,this.target=new L,this.cursor=new L,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fs.ROTATE,MIDDLE:Fs.DOLLY,RIGHT:Fs.PAN},this.touches={ONE:Os.ROTATE,TWO:Os.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new L,this._lastQuaternion=new vn,this._lastTargetPosition=new L,this._quat=new vn().setFromUnitVectors(t.up,new L(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ha,this._sphericalDelta=new ha,this._scale=1,this._panOffset=new L,this._rotateStart=new dt,this._rotateEnd=new dt,this._rotateDelta=new dt,this._panStart=new dt,this._panEnd=new dt,this._panDelta=new dt,this._dollyStart=new dt,this._dollyEnd=new dt,this._dollyDelta=new dt,this._dollyDirection=new L,this._mouse=new dt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=f1.bind(this),this._onPointerDown=d1.bind(this),this._onPointerUp=p1.bind(this),this._onContextMenu=M1.bind(this),this._onMouseWheel=_1.bind(this),this._onKeyDown=x1.bind(this),this._onTouchStart=y1.bind(this),this._onTouchMove=v1.bind(this),this._onMouseDown=m1.bind(this),this._onMouseMove=g1.bind(this),this._interceptControlDown=S1.bind(this),this._interceptControlUp=b1.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Ie.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Om),this.update(),this.state=Ie.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;un.copy(e).sub(this.target),un.applyQuaternion(this._quat),this._spherical.setFromVector3(un),this.autoRotate&&this.state===Ie.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=ti:i>Math.PI&&(i-=ti),s<-Math.PI?s+=ti:s>Math.PI&&(s-=ti),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(un.setFromSpherical(this._spherical),un.applyQuaternion(this._quatInverse),e.copy(this.target).add(un),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=un.length();a=this._clampDistance(o*this._scale);let c=o-a;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let o=new L(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new L(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=un.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(ph.origin.copy(this.object.position),ph.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ph.direction))<u1?this.object.lookAt(this.target):(Bm.setFromNormalAndCoplanarPoint(this.object.up,this.target),ph.intersectPlane(Bm,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Ad||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ad||this._lastTargetPosition.distanceToSquared(this.target)>Ad?(this.dispatchEvent(Om),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?ti/60*this.autoRotateSpeed*t:ti/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){un.setFromMatrixColumn(e,0),un.multiplyScalar(-t),this._panOffset.add(un)}_panUp(t,e){this.screenSpacePanning===!0?un.setFromMatrixColumn(e,1):(un.setFromMatrixColumn(e,0),un.crossVectors(this.object.up,un)),un.multiplyScalar(t),this._panOffset.add(un)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;un.copy(s).sub(this.target);let r=un.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,r=e-i.top,a=i.width,o=i.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(ti*this._rotateDelta.x/e.clientHeight),this._rotateUp(ti*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(ti*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-ti*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(ti*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-ti*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(ti*this._rotateDelta.x/e.clientHeight),this._rotateUp(ti*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new dt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function d1(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function f1(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function p1(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(km),this.state=Ie.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function m1(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Fs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=Ie.DOLLY;break;case Fs.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=Ie.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=Ie.ROTATE}break;case Fs.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=Ie.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=Ie.PAN}break;default:this.state=Ie.NONE}this.state!==Ie.NONE&&this.dispatchEvent(Rd)}function g1(n){switch(this.state){case Ie.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case Ie.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case Ie.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function _1(n){this.enabled===!1||this.enableZoom===!1||this.state!==Ie.NONE||(n.preventDefault(),this.dispatchEvent(Rd),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(km))}function x1(n){this.enabled!==!1&&this._handleKeyDown(n)}function y1(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Os.ROTATE:if(this.enableRotate===!1){this.state=Ie.NONE;break}this._handleTouchStartRotate(n),this.state=Ie.TOUCH_ROTATE;break;case Os.PAN:if(this.enablePan===!1){this.state=Ie.NONE;break}this._handleTouchStartPan(n),this.state=Ie.TOUCH_PAN;break;default:this.state=Ie.NONE}break;case 2:switch(this.touches.TWO){case Os.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=Ie.TOUCH_DOLLY_PAN;break;case Os.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=Ie.TOUCH_DOLLY_ROTATE;break;default:this.state=Ie.NONE}break;default:this.state=Ie.NONE}this.state!==Ie.NONE&&this.dispatchEvent(Rd)}function v1(n){switch(this._trackPointer(n),this.state){case Ie.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case Ie.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case Ie.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case Ie.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=Ie.NONE}}function M1(n){this.enabled!==!1&&n.preventDefault()}function S1(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function b1(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var gh=class extends rr{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new tn;t.deleteAttribute("uv");let e=new Se({side:An}),i=new Se,s=new Us(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Me(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new rn(t,i,6),o=new je;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new Me(t,ya(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new Me(t,ya(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let h=new Me(t,ya(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new Me(t,ya(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Me(t,ya(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Me(t,ya(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function ya(n){return new Mo({color:0,emissive:16777215,emissiveIntensity:n})}var bt=JSON.parse(document.getElementById("fpdata").textContent),Dt=n=>document.getElementById(n),on=Dt("stage"),E1="https://bharataiinnovation.com",el=/(^|\.)bharataiinnovation\.com$/.test(location.hostname),Jd=el?"":E1,m0=on.dataset.price!=="0",Ca=on.dataset.assets||"",ln=matchMedia("(prefers-reduced-motion: reduce)").matches,Hh=matchMedia("(pointer: coarse)").matches,bn=Hh||Math.min(screen.width,screen.height)<700,Oi="Manrope, system-ui, sans-serif",Vn='"Space Grotesk", Manrope, system-ui, sans-serif',Sn=8.5,Pa=1.65,vs=new URLSearchParams(location.search),g0=on.dataset.evening==="off",Ae=!g0&&(vs.has("evening")||on.dataset.evening==="1"&&!vs.has("day")),Od=!1,Ih=bn||vs.has("lite"),Ia=!1,Oe=n=>String(n).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),_0=n=>"\u20B9"+Number(n).toLocaleString("en-IN"),Aa=n=>(Math.round(n*100)/100).toLocaleString("en-IN",{maximumFractionDigits:2}),Kd=(n,t)=>Aa(n)+" \xD7 "+Aa(t)+" m ("+Math.round(n*32.8084)/10+" \xD7 "+Math.round(t*32.8084)/10+" ft), "+Aa(n*t)+" sq m ("+Math.round(n*t*10.7639).toLocaleString("en-IN")+" sq ft)",$d=n=>n.fr==="E"||n.fr==="W"?[n.h,n.w]:[n.w,n.h],w1=n=>[n.h,n.w],ct=n=>new se(n),_h=()=>new Promise(n=>requestAnimationFrame(()=>n())),Qi=(n,t,e)=>Math.max(t,Math.min(e,n)),Cd=20270728,mt=()=>(Cd=Cd*1664525+1013904223>>>0,Cd/4294967296),pe=n=>n[Math.floor(mt()*n.length)];function gr(n,t){Dt("loadmsg").textContent=n,Dt("loadbar").style.width=t+"%"}var en=bt.pk,Wn=bt.booths,Bi={};Wn.forEach((n,t)=>{n.i=t,Bi[n.c]=n,n.status="available"});var ts=bt.zones,dn={};ts.forEach(n=>{dn[n.id]=n});Ae&&(Object.assign(dn.CAFE,{n:"Cocktail evening",cap:"Bar, DJ and dance floor",d:"In the evening the caf\xE9 becomes a cocktail bar, with a DJ, a lit dance floor and tall tables under string lights."}),bt.banners.forEach(n=>{n[0]==="Caf\xE9"&&(n[0]="Cocktail evening")}));var ii={N:[0,0,-1],S:[0,0,1],W:[-1,0,0],E:[1,0,0]},Si=[Math.min(...bt.outline.map(n=>n[0])),Math.max(...bt.outline.map(n=>n[0]))],$n=[Math.min(...bt.outline.map(n=>n[1])),Math.max(...bt.outline.map(n=>n[1]))],Le=bt.foy,Fe=Le.wall;function jd(n,t,e){let i=!1;for(let s=0,r=n.length-1;s<n.length;r=s++){let a=n[s][0],o=n[s][1],c=n[r][0],l=n[r][1];o>e!=l>e&&t<(c-a)*(e-o)/(l-o)+a&&(i=!i)}return i}function Lh(n,t){let e=new ar;return n.forEach((i,s)=>{let r=t?-i[1]:i[1];s?e.lineTo(i[0],r):e.moveTo(i[0],r)}),e}var Qd={N:"S",S:"N",W:"E",E:"W"},ge=class{constructor(){this.p=[],this.n=[],this.c=[],this.u=[]}quad(t,e,i,s,r,a,o){let c=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],l=[i[0]-t[0],i[1]-t[1],i[2]-t[2]],h=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]],u=[t,e,i,s],d=o||[[0,0],[1,0],[1,1],[0,1]];h[0]*r[0]+h[1]*r[1]+h[2]*r[2]<0&&(u=[t,s,i,e],d=[d[0],d[3],d[2],d[1]]);for(let f of[0,1,2,0,2,3])this.p.push(u[f][0],u[f][1],u[f][2]),this.n.push(r[0],r[1],r[2]),this.c.push(a.r,a.g,a.b),this.u.push(d[f][0],d[f][1])}box(t,e,i,s,r,a,o,c){t>s&&([t,s]=[s,t]),e>r&&([e,r]=[r,e]),i>a&&([i,a]=[a,i]);let l=(h,u,d,f,p)=>this.quad(h,u,d,f,p,o);l([t,r,i],[s,r,i],[s,r,a],[t,r,a],[0,1,0]),c&&l([t,e,i],[s,e,i],[s,e,a],[t,e,a],[0,-1,0]),l([t,e,a],[s,e,a],[s,r,a],[t,r,a],[0,0,1]),l([t,e,i],[s,e,i],[s,r,i],[t,r,i],[0,0,-1]),l([s,e,i],[s,e,a],[s,r,a],[s,r,i],[1,0,0]),l([t,e,i],[t,e,a],[t,r,a],[t,r,i],[-1,0,0])}face(t,e,i,s,r,a,o,c,l){let h=l||.006,u=[i[2],0,-i[0]],d=s/2,f=t+i[0]*h,p=e+i[2]*h,y=[f-u[0]*d,r,p-u[2]*d],m=[f+u[0]*d,r,p+u[2]*d],g=[m[0],a,m[2]],v=[y[0],a,y[2]],b=o?[[o[0],o[1]],[o[2],o[1]],[o[2],o[3]],[o[0],o[3]]]:null;this.quad(y,m,g,v,i,c||Xt,b)}mesh(t,e){if(!this.p.length)return null;let i=new Ze;i.setAttribute("position",new he(this.p,3)),i.setAttribute("normal",new he(this.n,3)),i.setAttribute("color",new he(this.c,3)),i.setAttribute("uv",new he(this.u,2)),i.computeBoundingSphere();let s=new Me(i,t);return e&&(s.castShadow=e.cast,s.receiveShadow=e.recv),s}},Xt=new se(1,1,1),ke,x0=4;function Je(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,[e,e.getContext("2d")]}function pn(n,t){let e=new Qr(n);return e.colorSpace=Nn,e.anisotropy=Math.min(8,x0),t&&(e.wrapS=e.wrapT=ir),e}function Ko(n,t,e,i,s,r){n.beginPath(),n.moveTo(t+r,e),n.arcTo(t+i,e,t+i,e+s,r),n.arcTo(t+i,e+s,t,e+s,r),n.arcTo(t,e+s,t,e,r),n.arcTo(t,e,t+i,e,r),n.closePath()}function Cn(n,t,e,i,s,r){n.font=`${s} ${i}px ${r}`;let a=n.measureText(t).width;return a>e&&(i=Math.max(8,i*e/a),n.font=`${s} ${i}px ${r}`),i}function Sr(n,t,e,i,s,r){let a=[];for(let o=0;o<i;o++)a.push([mt()*t,mt()*e]);n.strokeStyle=s,n.lineWidth=Math.max(1,t/400);for(let o=0;o<i;o++)for(let c=o+1;c<i;c++){let l=a[o][0]-a[c][0],h=a[o][1]-a[c][1];l*l+h*h<(t*.28)**2&&(n.beginPath(),n.moveTo(a[o][0],a[o][1]),n.lineTo(a[c][0],a[c][1]),n.stroke())}n.fillStyle=r,a.forEach(o=>{n.beginPath(),n.arc(o[0],o[1],t/120+mt()*t/160,0,7),n.fill()})}var pi=null,wa=null,bh={"D3-01":["Aegis School of Data Science and AI","house-d3-01.webp"],"D3-03":["Assessfy","house-d3-03.webp"],"D3-04":["Aegis Super Intelligence Lab","house-d3-04.webp"]};function y0(){Object.keys(bh).forEach(n=>{let t=Bi[n];t&&(t.status="confirmed",t.company=bh[n][0],t.logo=Ca+bh[n][1],t.house=!0)})}async function T1(){let n=Wn.filter(t=>t.status==="confirmed"&&t.logo);await Promise.race([Promise.all(n.map(t=>new Promise(e=>{let i=new Image;i.onload=()=>{i.width>4&&i.height>4&&(t.logoImg=i),e()},i.onerror=()=>e(),i.src=t.logo}))),new Promise(t=>setTimeout(t,3e3))])}function tf(n,t,e,i,s,r,a){let o=n.status==="confirmed"&&n.logoImg;if(!o)return R1(t,e,i,s,r,a);let c=Math.round((a||40)*1.8),l=Math.max(16,Math.min(2e3,Math.round(e/i*c)));return v0(l,c,h=>{h.fillStyle=s,h.fillRect(0,0,l,c);let u=Math.min(Math.min(l*.42,c*2.6)/o.width,c*.74/o.height),d=o.width*u,f=o.height*u,p=c*.2+d+c*.22,y=l-p-c*.2;if(y<c*1.4){h.drawImage(o,(l-d)/2,(c-f)/2,d,f);return}h.drawImage(o,c*.2,(c-f)/2,d,f),h.fillStyle=r,Cn(h,t,y,c*.46,800,Oi),h.textAlign="center",h.textBaseline="middle",h.fillText(t,p+y/2,c/2+1)})}function br(n,t,e,i,s){if(s&&wa){let a=i*wa.width/wa.height;n.drawImage(wa,t-a/2,e-i/2,a,i);return}if(!pi){n.fillStyle="#fff",Cn(n,"Bharat AI Innovation",i*5,i*.42,800,Vn),n.textAlign="center",n.textBaseline="middle",n.fillText("Bharat AI Innovation",t,e);return}let r=i*pi.width/pi.height;n.drawImage(pi,t-r/2,e-i/2,r,i)}var Be={W:2048,H:2048,x:0,y:0,row:0};function A1(){[Be.c,Be.g]=Je(Be.W,Be.H)}function v0(n,t,e){if(Be.x+n>Be.W&&(Be.x=0,Be.y+=Be.row+4,Be.row=0),Be.y+t>Be.H)return[0,0,.001,.001];let i=Be.x,s=Be.y;return Be.g.save(),Be.g.translate(i,s),e(Be.g,n,t),Be.g.restore(),Be.x+=n+4,Be.row=Math.max(Be.row,t),[(i+.5)/Be.W,1-(s+t-.5)/Be.H,(i+n-.5)/Be.W,1-(s+.5)/Be.H]}function R1(n,t,e,i,s,r){let a=r||40,o=Math.max(16,Math.min(2e3,Math.round(t/e*a)));return v0(o,a,c=>{c.fillStyle=i,c.fillRect(0,0,o,a),c.fillStyle=s,Cn(c,n,o-a*.3,a*.62,800,Oi),c.textAlign="center",c.textBaseline="middle",c.fillText(n,o/2,a/2+1)})}var Ce={},zm=[["#1A237E","#C84F00"],["#0d1b4c","#2e7cf6"],["#3a1a78","#c2185b"],["#004d40","#1aa69a"],["#1a1a2e","#7c4dff"],["#6d1b00","#f5a623"]];function Hm(n,t,e){let i=n.createLinearGradient(0,0,512,512);i.addColorStop(0,t[0]),i.addColorStop(1,t[1]),n.fillStyle=i,n.fillRect(0,0,512,512),Sr(n,512,512,16,"rgba(255,255,255,.2)","rgba(255,255,255,.5)"),n.strokeStyle="rgba(255,255,255,.85)",n.lineWidth=12,n.beginPath(),n.moveTo(360,70),n.lineTo(470,256),n.lineTo(360,442),n.stroke(),e&&(n.fillStyle="rgba(255,255,255,.95)",n.textAlign="center",n.textBaseline="middle",Cn(n,"Your brand here",400,62,800,Vn),n.fillText("Your brand here",236,226),n.fillRect(96,272,280,5),n.fillStyle="rgba(255,255,255,.8)",Cn(n,"Delhi 2027",300,34,700,Oi),n.fillText("Delhi 2027",236,316))}function Gm(n,t,e){let i=Math.round(512*t),s=512,[r,a]=Je(i,s),o=a.createLinearGradient(0,0,i,s);o.addColorStop(0,"#0b1b3f"),o.addColorStop(.55,"#12306e"),o.addColorStop(1,"#1a4fa0"),a.fillStyle=o,a.fillRect(0,0,i,s),Sr(a,i,s,Math.round(14*t),"rgba(120,170,255,.18)","rgba(170,210,255,.55)");let c=s*.045;[["#FF9933",0],["#FFFFFF",1],["#138808",2]].forEach(([h,u])=>{a.fillStyle=h,a.fillRect(0,s-c*(3-u),i,c)});let l=(h,u,d)=>{if(pi){let f=d*pi.width/pi.height;a.drawImage(pi,h-f/2,u-d/2,f,d)}else a.fillStyle="#fff",Cn(a,"Bharat AI Innovation",i*.8,d*.5,800,Vn),a.textAlign="center",a.textBaseline="middle",a.fillText("Bharat AI Innovation",h,u)};if(!e)l(i/2,s*.38,Math.min(s*.2,i*.3)),a.fillStyle="rgba(255,255,255,.9)",a.textAlign="center",a.textBaseline="middle",Cn(a,"Delhi 2027",i*.7,s*.08,700,Oi),a.fillText("Delhi 2027",i/2,s*.6);else{l(i/2,s*.15,s*.13);let h=Math.min(i*.62,s*1.5),u=s*.5,d=(i-h)/2,f=s*.28;a.fillStyle="#ffffff",Ko(a,d,f,h,u,s*.03),a.fill();let p=e.logoImg;if(p){let y=Math.min(h*.8/p.width,u*.52/p.height);a.drawImage(p,i/2-p.width*y/2,f+u*.1,p.width*y,p.height*y)}a.fillStyle="#1A237E",a.textAlign="center",a.textBaseline="middle",Cn(a,e.company,h*.9,u*.13,800,Vn),a.fillText(e.company,i/2,f+u*(p?.8:.5))}n.drawImage(r,0,0,i,s,0,0,512,512)}function C1(){let[n,t]=Je(2048,2048),e=(r,a)=>{t.save(),t.translate(r%4*512,Math.floor(r/4)*512),a(),t.restore()};zm.forEach((r,a)=>e(a,()=>Hm(t,r,!1))),e(6,()=>{t.fillStyle="#0a1530",t.fillRect(0,0,512,512),t.fillStyle="rgba(90,180,255,.35)",Ko(t,30,40,200,120,14),t.fill(),t.fillStyle="rgba(255,255,255,.18)",Ko(t,260,40,220,120,14),t.fill(),t.strokeStyle="#3ee7f0",t.lineWidth=8,t.beginPath(),t.moveTo(40,420);for(let r=1;r<=9;r++)t.lineTo(40+r*48,420-(Math.sin(r*1.3)*.5+.5)*180-r*12);t.stroke()}),e(7,()=>{let r=t.createRadialGradient(256,256,40,256,256,360);r.addColorStop(0,"#1e4fd6"),r.addColorStop(1,"#04102e"),t.fillStyle=r,t.fillRect(0,0,512,512),t.strokeStyle="#43d9ff",t.lineWidth=12;for(let a=0;a<10;a++){let o=a*.63;t.beginPath(),t.arc(256,256,150,o,o+.38),t.stroke()}t.lineWidth=4,t.strokeStyle="rgba(67,217,255,.5)",t.beginPath(),t.arc(256,256,190,0,7),t.stroke(),Sr(t,512,512,12,"rgba(120,200,255,.25)","rgba(160,230,255,.8)")}),[0,1,2,4].forEach((r,a)=>e(8+a,()=>Hm(t,zm[r],!0)));let i=Object.keys(bh).map(r=>Bi[r]).filter(r=>r&&r.house).slice(0,3);e(12,()=>Gm(t,.86,null)),i.forEach((r,a)=>e(13+a,()=>{let o=Qd[r.fr],c=o==="N"||o==="S"?r.w:r.h;Gm(t,Math.max(.8,(c-.1)/2.37),r)}));let s=r=>{let a=r%4*512,o=Math.floor(r/4)*512;return[(a+2)/2048,1-(o+510)/2048,(a+510)/2048,1-(o+2)/2048]};Ce.cells=[0,1,2,3,4,5].map(s),Ce.brand=[8,9,10,11].map(s),Ce.screen=s(6),Ce.led=s(7),Ce.house=s(12),Ce.houseFor={},i.forEach((r,a)=>{Ce.houseFor[r.c]=s(13+a)}),Ce.tex=pn(n)}function P1(){let[n,t]=Je(320,640),e=320,i=640,s=o=>{t.beginPath(),t.moveTo(o,20+o*.4),t.lineTo(e*.7-o*.3,o),t.lineTo(e-o,i*.55),t.lineTo(e*.7-o*.3,i-o),t.lineTo(o,i-o),t.closePath()};t.fillStyle="#ffffff",s(0),t.fill(),t.save(),s(16),t.clip();let r=t.createLinearGradient(0,0,e*.4,i);return r.addColorStop(0,"#1A237E"),r.addColorStop(.55,"#5b2a9c"),r.addColorStop(1,"#C84F00"),t.fillStyle=r,t.fillRect(0,0,e,i),Sr(t,e,i,14,"rgba(255,255,255,.18)","rgba(255,255,255,.5)"),t.restore(),pn(n)}var Nt,ye,kn,Ve=new L(...bt.views.centre),ef=[],nf=[],sf=[],rf=[],Vs,Bd=null;function kd(n){return Lh(bt.outline,n)}function Ui(n,t){return jd(bt.outline,n,t)}function M0(n,t,e){let[i,s]=Je(256,256);s.fillStyle=n,s.fillRect(0,0,256,256);for(let a=0;a<2600;a++)s.fillStyle=pe(t),s.fillRect(mt()*256,mt()*256,1+mt()*2,1+mt()*2);let r=pn(i,!0);return r.repeat.set(1/e,1/e),r}function Vm(){let[n,t]=Je(256,1024);t.fillStyle="#5f6267",t.fillRect(0,0,256,1024),t.fillStyle="rgba(0,0,0,.08)",t.fillRect(0,0,3,1024);let e=Math.round(1024*2.1/Sn);return t.fillStyle="#e6dfcf",t.fillRect(0,1024-e,128,e),t.fillStyle="#5b4636",t.fillRect(128,1024-e,128,e),t.fillStyle="rgba(0,0,0,.25)",t.fillRect(0,1024-e-6,256,6),pn(n,!0)}function S0(){let[n,t]=Je(512,512);t.fillStyle="#cbbda5",t.fillRect(0,0,512,512);for(let e=0;e<4;e++)for(let i=0;i<2;i++)t.fillStyle=`rgba(${120+mt()*40},${100+mt()*30},${70+mt()*30},${.08+mt()*.08})`,t.fillRect(i*256+e%2*128,e*128,256,128);t.strokeStyle="rgba(80,66,48,.35)",t.lineWidth=3;for(let e=0;e<=4;e++)t.beginPath(),t.moveTo(0,e*128),t.lineTo(512,e*128),t.stroke();for(let e=0;e<4;e++)for(let i=0;i<=2;i++){let s=i*256+e%2*128;t.beginPath(),t.moveTo(s,e*128),t.lineTo(s,e*128+128),t.stroke()}return pn(n,!0)}function I1(){let n=new Me(new aa(kd(!0),{depth:1.2,bevelEnabled:!1}),new Se({color:"#a65a40",roughness:.9}));n.geometry.rotateX(-Math.PI/2),n.geometry.translate(0,-1.21,0),Nt.add(n);let t=new Me(new aa(Lh([[0,Le.span[0]],[0,Le.span[1]]].concat(Le.floor.slice(2)),!0),{depth:1.2,bevelEnabled:!1}),n.material);t.geometry.rotateX(-Math.PI/2),t.geometry.translate(0,-1.21,0),Nt.add(t);let e=new Is(kd(!0));e.rotateX(-Math.PI/2);let i=new Me(e,new Se({map:M0("#24428f",["#2f53ad","#1b3576","#3a61c0","#152c63"],2),roughness:.95}));i.receiveShadow=!0,Nt.add(i),sf.push(i);let s=new ge,r=ct("#de5a24"),a=ct("#3a3f4b");bt.runs.forEach(x=>s.box(x[0],0,x[1],x[2],.014,x[3],r)),bt.aisles.forEach(x=>s.box(x[0],0,x[1],x[2],.01,x[3],a));let o=s.mesh(new Se({vertexColors:!0,roughness:.95}),{recv:!0});Nt.add(o);let c=new ge,l=bt.outline;for(let x=0;x<l.length;x++){let C=l[x],A=l[(x+1)%l.length];if(C[0]===0&&A[0]===0)continue;let I=A[0]-C[0],U=A[1]-C[1],H=Math.hypot(I,U),P=[U/H,0,-I/H],B=(C[0]+A[0])/2,V=(C[1]+A[1])/2;Ui(B+P[0]*.4,V+P[2]*.4)||(P=[-P[0],0,-P[2]]);let G=(C[0]+C[1])/1.6,ft=G+H/1.6;c.quad([C[0],0,C[1]],[A[0],0,A[1]],[A[0],Sn,A[1]],[C[0],Sn,C[1]],P,Xt,[[G,0],[ft,0],[ft,1],[G,1]])}Nt.add(c.mesh(new Se({map:Vm(),roughness:.9})));let h=bt.foyerDoors,[u,d]=Le.span,f=[],p=$n[0];h.forEach(x=>{f.push([p,x[0]]),p=x[1]}),f.push([p,$n[1]]);let y=new ge,m=new ge,g=new ge;f.forEach(x=>{let C=x[0]/1.6,A=x[1]/1.6;y.quad([0,0,x[0]],[0,0,x[1]],[0,Sn,x[1]],[0,Sn,x[0]],[1,0,0],Xt,[[C,0],[A,0],[A,1],[C,1]]);let I=Math.max(x[0],u),U=Math.min(x[1],d);U>I&&m.quad([Fe,0,U],[Fe,0,I],[Fe,6,I],[Fe,6,U],[-1,0,0],Xt,[[U/2.4,0],[I/2.4,0],[I/2.4,6/2.4],[U/2.4,6/2.4]]),x[0]<u&&g.box(Fe,0,x[0],0,Sn,Math.min(x[1],u),ct("#4a4c50")),x[1]>d&&g.box(Fe,0,Math.max(x[0],d),0,Sn,x[1],ct("#4a4c50"))}),g.box(Fe,6,u,0,Sn,d,ct("#4a4c50")),h.forEach(x=>{let C=x[0]/1.6,A=x[1]/1.6,I=3/Sn;y.quad([0,3,x[0]],[0,3,x[1]],[0,Sn,x[1]],[0,Sn,x[0]],[1,0,0],Xt,[[C,I],[A,I],[A,1],[C,1]]),m.quad([Fe,3,x[1]],[Fe,3,x[0]],[Fe,6,x[0]],[Fe,6,x[1]],[-1,0,0],Xt,[[x[1]/2.4,1.25],[x[0]/2.4,1.25],[x[0]/2.4,2.5],[x[1]/2.4,2.5]]),g.box(Fe,2.95,x[0],0,3.05,x[1],ct("#3a3c40"),!0),g.box(Fe,0,x[0]-.02,0,3,x[0],ct("#8d7354")),g.box(Fe,0,x[1],0,3,x[1]+.02,ct("#8d7354"))}),bt.wallDoors.forEach(x=>g.box(x[0],0,x[1],x[2],2.6,x[3],ct("#5a4632"))),(bt.stacks||[]).forEach(x=>g.box(x[0],0,x[1],x[2],6.2,x[3],ct("#8f8a80")));let v=new Se({map:Vm(),roughness:.9});Nt.add(y.mesh(v)),Vs=new Vi,Vs.add(m.mesh(new Se({map:S0(),roughness:.8})));let b=new ge;h.forEach(x=>{let C=ct("#a7825a");b.box(Fe-.12,0,x[0]-.14,Fe+.02,3.12,x[0],C),b.box(Fe-.12,0,x[1],Fe+.02,3.12,x[1]+.14,C),b.box(Fe-.12,3,x[0]-.14,Fe+.02,3.14,x[1]+.14,C)}),Vs.add(b.mesh(new Se({vertexColors:!0,roughness:.6}))),Nt.add(g.mesh(new Se({vertexColors:!0,roughness:.9})));let M=new ge,w=new ge,T=b0();bt.columns.forEach(x=>{let[C,A,I,U]=x;M.box(C,0,A,I,Sn,U,ct("#6f7378")),M.box(C-.03,0,A-.03,I+.03,2.2,U+.03,ct("#e6dfcf")),M.box(C-.035,0,(A+U)/2-.2,I+.035,2.2,(A+U)/2+.2,ct("#5b4636")),M.box((C+I)/2-.2,0,A-.035,(C+I)/2+.2,2.2,U+.035,ct("#5b4636"));let H=(C+I)/2,P=(A+U)/2,B=(I-C)/2;[["N",H,A,I-C],["S",H,U,I-C],["W",C,P,U-A],["E",I,P,U-A]].forEach(V=>w.face(V[1],V[2],ii[V[0]],V[3]+.02,3.4,6.4,null,Xt,.012+B*0))});let _=M.mesh(new Se({vertexColors:!0,roughness:.8}),{cast:!0,recv:!0});Nt.add(_),Nt.add(w.mesh(new Se({map:T,roughness:.6}))),L1(),F1()}function b0(){let[n,t]=Je(256,640),e=t.createLinearGradient(0,0,0,640);return e.addColorStop(0,"#10165a"),e.addColorStop(1,"#1A237E"),t.fillStyle=e,t.fillRect(0,0,256,640),t.fillStyle="#C84F00",t.fillRect(0,0,256,18),t.fillRect(0,622,256,18),br(t,128,150,96),t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",Cn(t,"Delhi 2027",220,54,700,Vn),t.fillText("Delhi 2027",128,330),t.fillStyle="#cfd5ff",Cn(t,"28\u201329 July",220,34,700,Oi),t.fillText("28\u201329 July",128,400),Cn(t,"Bharat Mandapam",220,28,600,Oi),t.fillText("Bharat Mandapam",128,450),pn(n)}function L1(){let n=new Is(kd(!1));n.rotateX(Math.PI/2),n.translate(0,Sn,0),Nt.add(new Me(n,new ve({color:"#2a2c30"})));let t=new us(1,1);t.rotateX(Math.PI/2);let e=[],i=(Si[0]+Si[1])/2,s=($n[0]+$n[1])/2;for(let M=Si[0]+6;M<Si[1];M+=12)e.push([M,s,.5,$n[1]-$n[0]]);for(let M=$n[0]+6;M<$n[1];M+=12)e.push([i,M,Si[1]-Si[0],.5]);let r=new rn(t,new ve({color:"#17181b"}),e.length),a=new oe;e.forEach((M,w)=>{a.makeScale(M[2],1,M[3]),a.setPosition(M[0],Sn-.35,M[1]),r.setMatrixAt(w,a)}),Nt.add(r);let o=[],c=[],l=[];for(let M=Si[0]+4;M<Si[1];M+=9)for(let w=$n[0]+4;w<$n[1];w+=9){if(!Ui(M,w)||!Ui(M+3,w+3))continue;let T=5+Math.floor(mt()*6);for(let _=0;_<T;_++)o.push([M+mt()*4-2,Sn-.55-mt()*.3,w+mt()*4-2,.6+mt()*.7,mt()*.3]);mt()<.7&&c.push([M+mt()*3-1.5,Sn-.5,w+mt()*3-1.5,.5+mt()*.3]),l.push([M+4.5,w+4.5])}let h=new ve({color:"#e9e6df"}),u=new rn(t,h,o.length),d=new vn,f=new Zn,p=new L,y=new L;o.forEach((M,w)=>{f.set(0,M[4],0),d.setFromEuler(f),a.compose(y.set(M[0],M[1],M[2]),d,p.set(M[3],1,M[3])),u.setMatrixAt(w,a)}),Nt.add(u);let m=new ta(1,20);m.rotateX(Math.PI/2);let g=new rn(m,h,c.length);c.forEach((M,w)=>{a.makeScale(M[3],1,M[3]),a.setPosition(M[0],M[1],M[2]),g.setMatrixAt(w,a)}),Nt.add(g);let v=new ta(.16,10);v.rotateX(Math.PI/2);let b=new rn(v,new ve({color:"#fff4d8"}),l.length);l.forEach((M,w)=>{a.makeTranslation(M[0],Sn-.04,M[1]),b.setMatrixAt(w,a)}),Nt.add(b)}function E0(n,t,e){let[i,s]=Je(n,t),r=s.createLinearGradient(0,0,n,0);r.addColorStop(0,"#0b1440"),r.addColorStop(.5,"#1A237E"),r.addColorStop(1,"#0b1440"),s.fillStyle=r,s.fillRect(0,0,n,t),Sr(s,n,t,Math.round(n/60),"rgba(120,170,255,.22)","rgba(170,210,255,.6)");let a=n/e.length;return e.forEach((o,c)=>{let l=a*(c+.5);o==="#logo"?br(s,l,t/2,t*.78):(s.fillStyle="#fff",Cn(s,o,a*.9,t*.38,700,Vn),s.textAlign="center",s.textBaseline="middle",s.fillText(o,l,t/2+2))}),pn(i)}var zn={band:null,pil:null,c:null,g:null,bg:null,last:0};function D1(n,t,e){let[i,s]=Je(n,t),r=s.createLinearGradient(0,0,n,0);[[0,"#1c2fe0"],[.25,"#5b2ee6"],[.5,"#a12bd8"],[.75,"#5b2ee6"],[1,"#1c2fe0"]].forEach(l=>r.addColorStop(l[0],l[1])),s.fillStyle=r,s.fillRect(0,0,n,t);let a=s.createLinearGradient(0,0,0,t);a.addColorStop(0,"rgba(8,10,60,.55)"),a.addColorStop(.5,"rgba(8,10,60,0)"),a.addColorStop(1,"rgba(8,10,60,.45)"),s.fillStyle=a,s.fillRect(0,0,n,t);let o=[];for(let l=0;l<n/34;l++)o.push([mt()*n,mt()*t,1.5+mt()*4]);s.strokeStyle="rgba(200,215,255,.22)",s.lineWidth=1.5,o.forEach((l,h)=>o.forEach((u,d)=>{d>h&&(l[0]-u[0])**2+(l[1]-u[1])**2<36100&&(s.beginPath(),s.moveTo(l[0],l[1]),s.lineTo(u[0],u[1]),s.stroke())})),s.fillStyle="rgba(235,240,255,.75)",o.forEach(l=>{s.beginPath(),s.arc(l[0],l[1],l[2],0,7),s.fill()});let c=n/e.length;return e.forEach((l,h)=>{let u=c*(h+.5);l==="#logo"?br(s,u,t/2,t*.8):(s.fillStyle="#fff",Cn(s,l,c*.88,t*.36,700,Vn),s.textAlign="center",s.textBaseline="middle",s.fillText(l,u,t/2+2))}),pn(i)}function N1(){[zn.c,zn.g]=Je(320,560);let[e,i]=Je(320,560),s=i.createLinearGradient(0,0,0,560);s.addColorStop(0,"#1428c8"),s.addColorStop(.55,"#4a2be0"),s.addColorStop(1,"#c02bd0"),i.fillStyle=s,i.fillRect(0,0,320,560),Sr(i,320,560,26,"rgba(190,210,255,.22)","rgba(235,240,255,.7)"),zn.bg=e,zn.pil=pn(zn.c),w0(0)}function w0(n){let t=zn.g,e=320,i=560;t.globalAlpha=1,t.drawImage(zn.bg,0,0),t.save(),t.translate(e/2,i+30);for(let u=0;u<12;u++){let d=-Math.PI/2+(u-5.5)*.2+Math.sin(n*.6+u)*.06;t.fillStyle=u%2?"rgba(255,255,255,.07)":"rgba(160,200,255,.09)",t.beginPath(),t.moveTo(0,0),t.lineTo(Math.cos(d-.045)*700,Math.sin(d-.045)*700),t.lineTo(Math.cos(d+.045)*700,Math.sin(d+.045)*700),t.fill()}t.restore();let s=ln?.3:Math.sin(n*.9)*1.05,r=Math.cos(s),a=Math.sin(s),o=236+(ln?0:Math.sin(n*1.3)*8),c=118,l=pi?c*pi.width/pi.height:280,h=Math.min(1,296/l);t.save(),t.translate(e/2,o);for(let u=9;u>=0;u--)t.save(),t.translate(-a*u*2.2,u*.6),t.scale(r*h,h),t.globalAlpha=u?.16:1,u||(t.shadowColor="rgba(150,190,255,.9)",t.shadowBlur=26),br(t,0,0,c),t.restore();t.restore(),t.globalAlpha=1,t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",t.font=`700 40px ${Vn}`,t.fillText("Delhi 2027",e/2,392),t.font=`600 22px ${Oi}`,t.fillStyle="rgba(255,255,255,.9)",t.fillText("28\u201329 July 2027",e/2,432),zn.pil.needsUpdate=!0}function U1(n){ln||!zn.pil||!Vs.visible||ye.position.x>40||(zn.band.offset.x=n*11e-6%1,n-zn.last>66&&(zn.last=n,w0(n/1e3)))}function F1(){let n=new Is(Lh(Le.floor,!0));n.rotateX(-Math.PI/2),n.translate(0,.01,0);{let _=n.attributes.position,x=n.attributes.uv;for(let C=0;C<_.count;C++)x.setXY(C,_.getX(C),_.getZ(C))}let t=new Me(n,new Se({map:M0("#24428f",["#2f53ad","#1b3576","#3a61c0"],2),roughness:.95}));t.receiveShadow=!0,Nt.add(t),sf.push(t);let e=new ge,i=ct("#de5a24");Le.run.forEach(_=>e.box(_[0],0,_[1],_[2],.016,_[3],i)),Nt.add(e.mesh(new Se({vertexColors:!0,roughness:.95}),{recv:!0})),zn.band=D1(4096,322,["#logo","Bharat AI Innovation","Delhi 2027","28\u201329 July 2027","#logo","Bharat Mandapam, New Delhi","Exhibition and conference"]),zn.band.wrapS=ir;let s=new ge;Le.led.forEach(_=>s.face(Fe,(_[0]+_[1])/2,[-1,0,0],_[1]-_[0],3.45,5.65,[0,0,(_[1]-_[0])/28,1],Xt,.03)),Vs.add(s.mesh(new ve({map:zn.band,toneMapped:!1}))),N1();let r=new ge;Le.pil.forEach(_=>r.face(Fe,_[0],[-1,0,0],_[1],.05,3.38,[0,0,1,1],Xt,.03)),Vs.add(r.mesh(new ve({map:zn.pil,toneMapped:!1}))),Nt.add(Vs);let[a,o]=Je(512,512);o.fillStyle="#f1eee8",o.fillRect(0,0,512,512),o.strokeStyle="#d3cdc2",o.lineWidth=18,o.strokeRect(0,0,512,512);let c=new Is(Lh(Le.floor,!1));c.rotateX(Math.PI/2),c.translate(0,6,0);{let _=c.attributes.position,x=c.attributes.uv;for(let C=0;C<_.count;C++)x.setXY(C,_.getX(C)/2.4,_.getZ(C)/2.4)}Nt.add(new Me(c,new ve({map:pn(a,!0)})));let l=new He(.06,.06,2.8,8);l.rotateZ(Math.PI/2);let h=[];Le.tubes.forEach(_=>{for(let x=0;x<4;x++)h.push([_[0]+mt()*.6,4.9+x*.12,_[1]+mt()*.6,x*.8+mt()*.3])});let u=new rn(l,new ve({color:"#fffdf4"}),h.length),d=new oe,f=new vn,p=new Zn,y=new L(1,1,1),m=new L;h.forEach((_,x)=>{p.set(0,_[3],.08),f.setFromEuler(p),d.compose(m.set(_[0],_[1],_[2]),f,y),u.setMatrixAt(x,d)}),Nt.add(u);let g=new Me(new vo(.75,.035,8,40),u.material);Le.rings.forEach(_=>{let x=g.clone();x.rotation.x=Math.PI/2,x.position.set(_[0],5,_[1]),Nt.add(x)});let v=(_,x)=>{let C=(_[0]+x[0])/2,A=(_[1]+x[1])/2,I=x[0]-_[0],U=x[1]-_[1],H=Math.hypot(I,U),P=[U/H,0,-I/H];return jd(Le.floor,C+P[0]*.3,A+P[2]*.3)||(P=[-P[0],0,-P[2]]),P},b=new ge;Le.walls.forEach(([_,x])=>{let C=v(_,x),A=Math.hypot(x[0]-_[0],x[1]-_[1]);b.quad([_[0],0,_[1]],[x[0],0,x[1]],[x[0],6,x[1]],[_[0],6,_[1]],C,Xt,[[0,0],[A/2.4,0],[A/2.4,2.5],[0,2.5]])}),Nt.add(b.mesh(new Se({map:S0(),roughness:.8})));let M=new ge,w=new ge,T=Le.glass;for(let _=0;_+1<T.length;_++){let x=T[_],C=T[_+1],A=Math.hypot(C[0]-x[0],C[1]-x[1]),I=v(x,C);M.quad([x[0],0,x[1]],[C[0],0,C[1]],[C[0],6,C[1]],[x[0],6,x[1]],I,Xt);for(let U=0,H=Math.max(1,Math.round(A/3));U<=H;U++){let P=x[0]+(C[0]-x[0])*U/H,B=x[1]+(C[1]-x[1])*U/H;w.box(P-.06,0,B-.06,P+.06,6,B+.06,ct("#42586a"))}}Le.glassCols.forEach(_=>w.box(_[0]-.45,0,_[1]-.45,_[0]+.45,6,_[1]+.45,ct("#3f5a6e"))),Nt.add(M.mesh(new Se({color:"#bcd3e6",transparent:!0,opacity:.16,roughness:.05,metalness:.1,side:Un,depthWrite:!1}))),Nt.add(w.mesh(new Se({vertexColors:!0,roughness:.5,metalness:.2}),{cast:!0}))}async function O1(){try{let n=new Image;n.src=Ca+"venue-outside.webp",await n.decode();let t=new Tn(n);t.colorSpace=Nn,t.needsUpdate=!0,t.repeat.set(1,.5),t.offset.set(0,.25);let e=new Me(new us(150,56),new ve({map:t,fog:!1}));e.rotation.y=Math.PI/2,e.position.set(Le.back[0],-.5,Le.back[1]),e.visible=!1,Nt.add(e),Bd=e}catch{}}var hi=new ge,$o=new ge,Xs=new ge,ne=new ge,bi=new ge,zd=[],yr=[],af=["#8d5524","#c68642","#a0663d","#e0ac69","#7a4a2a","#b07a4f","#9c6b43"],of=["#141110","#1d1612","#2a1d15","#141110","#33241a"],lf={southAsian:[.45,af,of],white:[.2,["#f3d5c0","#eec1a2","#f6dccb","#e9b996","#f1cbb0","#e4b08d"],["#d9b46f","#c79a5a","#8a5a33","#5e3b22","#3b2618","#a14a24","#e2c48a"]],eastAsian:[.11,["#f3d3b0","#eec59f","#e8bc92","#f0caa2"],["#141110","#1d1612","#2a1d15"]],southeastAsian:[.07,["#d9a36b","#cf9762","#e0ae7a","#c68a58"],["#141110","#1d1612"]],arab:[.09,["#dcae80","#cf9f73","#e3b98f","#c99468"],["#141110","#1d1612","#2a1d15"]],black:[.08,["#5c3a26","#4a2d1d","#6e4630","#3e271a","#7a5038"],["#141110","#1d1612"]]},B1=Object.keys(lf);function k1(){let n=mt();for(let t of B1)if(n-=lf[t][0],n<0)return t;return"southAsian"}var z1=["#1f2a44","#2b2e35","#16181d","#3c4a63","#5a5f6b","#c2b59b","#1f2a44"],H1=["#ffffff","#f4f6f8","#cfe0f5","#b9d3ee","#f2d7da"],G1=["#ffffff","#cfe0f5","#8fb3d9","#3b5b8c","#6b7a5a","#2b2e35","#7a1f2b","#d8d2c4","#5e6f80","#f4f6f8"],Pd=["#1f2a44","#16181d","#2b2e35","#4a5160","#b5a183","#3d5a80"],Wm=["#ffffff","#f3ead7","#f2b705","#e07a1f","#7a1f2b","#8fb3d9","#2e7d6b"],Xm=["#b0175d","#0f6f8a","#e07a1f","#1f7a4d","#7b2d8b","#c2185b","#d4a017","#283593"],V1=["#ffffff","#e8746a","#1aa69a","#d4a017","#b39ddb","#16181d","#f4f6f8","#4a6fa5"],qm=["#16181d","#1f2a44","#2b2e35","#5a5f6b","#7a1f2b","#c2b59b","#f4f6f8","#3c4a63","#8b5e83","#b08968"],Id=["#ffffff","#f4f6f8","#f2d7da","#e8d9c4","#cfe0f5","#16181d"],W1=["#16181d","#1f2a44","#7a1f2b","#2e7d6b","#4a6fa5","#b0175d","#5a5f6b","#c2185b"],X1=["#C84F00","#C84F00","#1A237E","#b8902f"],va="#f4f6f8";function Dh(){let n=k1(),t=lf[n],e=pe(t[1]),i=mt()<.52,s={skin:e,shoe:"#151515",lan:pe(X1),hair:mt()<.1?pe(["#8a8a8a","#5f5f5f","#b9b9b9"]):pe(t[2]),long:!1,tie:null,front:null,skirt:null,kurta:null,drape:null,s:.97+mt()*.08},r=()=>{let h=pe(z1);Object.assign(s,{top:h,arm:h,fore:h,legs:mt()<.75?h:pe(Pd),front:pe(H1),tie:mt()<.5?pe(["#7a1f2b","#1A237E","#C84F00","#1f4d3a","#3a3c40"]):null,shoe:mt()<.7?"#151515":"#3b2414"})},a=()=>{let h=pe(G1);Object.assign(s,{top:h,arm:h,fore:mt()<.4?e:h,legs:pe(Pd),shoe:pe(["#151515","#3b2414","#e9e9e9","#151515"])})};if(!i){let h=mt();if(n==="arab"&&h<.5)Object.assign(s,{top:va,arm:va,fore:va,skirt:va,legs:va,hair:va,long:!0,shoe:"#8a5a2b"});else if(n==="southAsian"&&h>.82){let u=pe(Wm);Object.assign(s,{top:u,arm:u,fore:u,kurta:u,legs:pe(["#ffffff","#f3ead7"]),shoe:pe(["#3b2414","#8a5a2b"])})}else h<(n==="southAsian"?Ae?.74:.52:Ae?.86:.68)?r():a();return s}s.long=!0,s.s=.91+mt()*.06,s.shoe=pe(["#151515","#151515","#7a1f2b","#d9c2a5","#3b2414"]);let o=mt();if(n==="arab"&&o<.45)return Object.assign(s,{top:"#16181d",arm:"#16181d",fore:"#16181d",skirt:"#16181d",legs:"#16181d",hair:"#16181d",shoe:"#151515"}),s;if(n==="southAsian"&&o>.55){if(o<.83){let h=pe(Xm),u=mt()<.5?h:pe(["#d4a017","#16181d","#f4f6f8"]);Object.assign(s,{top:u,arm:u,fore:e,skirt:h,drape:h,legs:h})}else{let h=pe(Xm.concat(Wm));Object.assign(s,{top:h,arm:h,fore:mt()<.5?h:e,kurta:h,legs:pe(["#ffffff","#16181d","#f3ead7"]),drape:mt()<.5?pe(["#ffffff","#d4a017","#f2d7da"]):null})}return s}let c=mt(),l=mt()<.5?e:"#2b2427";if(c<(Ae?.26:.38)){let h=pe(qm);Object.assign(s,{top:h,arm:h,fore:h,front:pe(Id),legs:mt()<.7?h:pe(Pd)})}else if(c<(Ae?.84:.7)){let h=mt()<(Ae?.75:.5),u=pe(h?W1:qm),d=h||mt()<.7?u:pe(["#16181d","#1f2a44","#5a5f6b"]);Object.assign(s,{top:u,arm:u,fore:h&&mt()<.5?e:u,front:h?null:pe(Id),kurta:d,legs:l})}else{let h=pe(V1.concat(Id));Object.assign(s,{top:h,arm:h,fore:mt()<.5?e:h,legs:pe(["#16181d","#1f2a44","#c8b79a","#f4f6f8","#5a5f6b"])})}return s}function Ki(n){return{skin:pe(af),hair:pe(of),long:!!n,top:"#16181d",arm:"#f4f6f8",fore:"#f4f6f8",legs:"#16181d",front:"#f4f6f8",tie:"#7a1f2b",shoe:"#151515",skirt:null,kurta:null,drape:null,lan:null,staff:!0,s:n?.94:1}}function q1(n){let t=pe(af);return{skin:t,hair:pe(of),long:!!n,top:"#C84F00",arm:"#C84F00",fore:t,legs:"#16181d",front:null,tie:null,shoe:"#151515",skirt:null,kurta:null,drape:null,lan:"#16181d",s:n?.94:1}}var le=(n,t)=>Math.atan2(-n,-t),Gs=[[.06,.18,.06,.18],[.06,.18,.06,.18],[.28,1.15,.28,1.15],[.06,.2,.32,1.45],[.3,1.3,.06,.2],[.1,.5,.1,.5]];function me(n,t,e,i,s){let r=Object.assign({x:n,z:t,rot:e||0,seat:!!i,y0:0,o:null,arms:i?[.42,.95,.42,.95]:pe(Gs),yaw:i?(mt()-.5)*.3:(mt()-.5)*.6},s||{});return Od&&!r.eve&&(i||mt()>.2)||Ih&&!Ae&&!s&&mt()<(i?.45:.2)||(r.o||(r.o=Dh()),zd.push(r)),r}function Y1(){let n=Nh.reduce((e,i)=>e+i.attributes.position.count,0),t=new Ze;return["position","normal","color"].forEach(e=>{let i=new Float32Array(n*3),s=0;Nh.forEach(r=>{i.set(r.attributes[e].array,s),s+=r.attributes[e].array.length}),t.setAttribute(e,new wn(i,3))}),t}var Nh=[],T0=[];function Ge(n,t,e,i,s){n.translate(e,i,s);let r=n.index?n.toNonIndexed():n,a=r.attributes.position.count,o=ct(t),c=new Float32Array(a*3);for(let l=0;l<a;l++)c[l*3]=o.r,c[l*3+1]=o.g,c[l*3+2]=o.b;r.setAttribute("color",new wn(c,3)),Nh.push(r)}function xr(n,t){return t==="N"?[n.x+n.w/2,n.y,n.w]:t==="S"?[n.x+n.w/2,n.y+n.h,n.w]:t==="W"?[n.x,n.y+n.h/2,n.h]:[n.x+n.w,n.y+n.h/2,n.h]}function Eh(n,t,e,i,s,r,a){let o=t.x,c=t.y,l=t.x+t.w,h=t.y+t.h;e==="N"?n.box(o,s,c,l,r,c+i,a):e==="S"?n.box(o,s,h-i,l,r,h,a):e==="W"?n.box(o,s,c,o+i,r,h,a):n.box(l-i,s,c,l,r,h,a)}function Uh(n){let t=ii[n];return[-t[0],0,-t[2]]}function Xo(n){let t=7;for(let e of n)t=t*31+e.charCodeAt(0)>>>0;return t}var wh=vs.has("debug")?vs.get("plate"):null,Ld;function cf(n){return Wn.filter(t=>t.p===n&&!t.h3&&!t.col&&t.status!=="confirmed"&&t.status!=="held").sort((t,e)=>e.o-t.o||t.ph-e.ph)[0]}function hf(n){let t=n.status==="confirmed"&&n.company?n.company:"";return wh?(Ld===void 0&&(Ld=Wn.find(e=>e.c===wh)||cf(wh)||null),n===Ld?"Your company name":t):t||n.c}function Z1(n,t,e,i,s,r){let[a,o]=xr(n,t),c=Uh(t),l=a+c[0]*(.4+i/2),h=o+c[2]*(.4+i/2),u=Math.abs(c[2])*e/2+Math.abs(c[0])*i/2,d=Math.abs(c[0])*e/2+Math.abs(c[2])*i/2;return ne.box(l-u,0,h-d,l+u,s,h+d,r||Xt),Xs.face(l-c[0]*i/2,h-c[2]*i/2,[-c[0],0,-c[2]],e-.08,.08,s-.1,n.house?Ce.house:Ce.cells[Xo(n.c+"k")%6],Xt,.004),[l+c[0]*(i/2+.4),h+c[2]*(i/2+.4),Math.atan2(-c[0],-c[2])]}var A0=new ge;function Ym(n,t){ne.box(n-.18,0,t-.18,n+.18,.03,t+.18,ct("#c9ccd1")),ne.box(n-.025,.03,t-.025,n+.025,.72,t+.025,ct("#c9ccd1")),ne.box(n-.2,.72,t-.2,n+.2,.78,t+.2,Xt)}function J1(n){let t=Qd[n.fr],[e,i,s]=xr(n,t),r=Uh(t),a=[r[2],0,-r[0]],o=e+r[0]*.1,c=i+r[2]*.1;hi.box(n.x+.05,0,n.y+.05,n.x+n.w-.05,.02,n.y+n.h-.05,ct("#9ea3ab")),A0.face(o,c,r,1.35,0,2.75,[0,0,1,1],Xt,0);let l=.9;$o.face(o-a[0]*.14,c-a[2]*.14,r,l,2.22,2.5,tf(n,hf(n),l,.28,"#ffffff","#1A237E"),Xt,.006),ne.box(o-Math.abs(a[0])*.45+r[0]*.01-a[0]*.14,1.4,c-Math.abs(a[2])*.45+r[2]*.01-a[2]*.14,o+Math.abs(a[0])*.45+r[0]*.06-a[0]*.14,1.95,c+Math.abs(a[2])*.45+r[2]*.06-a[2]*.14,ct("#111317")),Xs.face(o+r[0]*.06-a[0]*.14,c+r[2]*.06-a[2]*.14,r,.84,1.43,1.92,Ce.screen,Xt,.003);let h=o+r[0]*.62-a[0]*.14,u=c+r[2]*.62-a[2]*.14,d=Math.abs(r[0])*.48+Math.abs(a[0])*.24,f=Math.abs(r[2])*.48+Math.abs(a[2])*.24;ne.box(h-d,0,u-f,h+d,.95,u+f,Xt),Ym(h+a[0]*.5,u+a[2]*.5),Ym(h-a[0]*.5,u-a[2]*.5),mt()<.7&&me(h+a[0]*.55+r[0]*.2,u+a[2]*.55+r[2]*.2,le(r[0],r[2]))}function K1(n){let t=en[n.p],e=new Set(n.op.split("")),i=ct(t.color),s=n.x,r=n.y,a=n.x+n.w,o=n.y+n.h;if(n.p==="mega")return $1(n,Ce.cells[Xo(n.c)%6]);if(n.p==="pod")return J1(n);hi.box(s+.02,0,r+.02,a-.02,.03,o-.02,ct("#b4b8bf"));let c=Qd[n.fr],l=n.status==="confirmed",h=ct("#f4f4f4");["N","S","E","W"].forEach(_=>{let[x,C,A]=xr(n,_),I=Uh(_);if(!e.has(_)){Eh(hi,n,_,.04,0,2.5,Xt);let U=n.house?_===c&&Ce.houseFor[n.c]||Ce.house:_===c&&!l?Ce.brand[Xo(n.c)%4]:Ce.cells[Xo(n.c+_)%6];Xs.face(x+I[0]*.04,C+I[2]*.04,I,A-.1,.05,2.42,U,Xt,.004)}e.has(_)||Eh(hi,n,_,.05,2.45,2.52,h),Eh(hi,n,_,.05,2.98,3.05,h)}),[[s,r],[a,r],[s,o],[a,o]].forEach(_=>hi.box(_[0]-.03,0,_[1]-.03,_[0]+.03,3.05,_[1]+.03,h));let[u,d,f]=xr(n,n.fr),p=ii[n.fr],y=Math.max(.9,Math.min(f*.6,2.4,f-.3)),m=u-p[0]*.025,g=d-p[2]*.025,v=Math.abs(p[2]),b=Math.abs(p[0]);hi.box(m-v*y/2-b*.02,2.5,g-b*y/2-v*.02,m+v*y/2+b*.02,2.92,g+b*y/2+v*.02,ct("#f7f7f5")),hi.box(m-v*y/2-b*.022,2.5,g-b*y/2-v*.022,m+v*y/2+b*.022,2.55,g+b*y/2+v*.022,i),[-1,1].forEach(_=>{let x=m+v*_*y*.38,C=g+b*_*y*.38;hi.box(x-.006,2.92,C-.006,x+.006,2.98,C+.006,ct("#888c94"))});let M=tf(n,hf(n),y-.08,.32,"#f7f7f5","#1A237E");if($o.face(m+p[0]*.02,g+p[2]*.02,p,y-.08,2.57,2.89,M,Xt,.004),$o.face(m-p[0]*.02,g-p[2]*.02,[-p[0],0,-p[2]],y-.08,2.57,2.89,M,Xt,.004),!e.has(c)){let[_,x,C]=xr(n,c),A=Uh(c),I=[A[2],0,-A[0]],U=C>3.5?3:2;for(let H=0;H<U;H++){let P=(H-(U-1)/2)*(C/U),B=_+I[0]*P+A[0]*.35,V=x+I[2]*P+A[2]*.35;ne.box(Math.min(_+I[0]*P,B)-.02,2.5,Math.min(x+I[2]*P,V)-.02,Math.max(_+I[0]*P,B)+.02,2.54,Math.max(x+I[2]*P,V)+.02,h),ne.box(B-.07,2.36,V-.07,B+.07,2.52,V+.07,h)}if(C>=2){let H=_+A[0]*.55+I[0]*C*.22,P=x+A[2]*.55+I[2]*C*.22;ne.box(H-.025,0,P-.025,H+.025,1.3,P+.025,ct("#2b2e35")),ne.box(H-.28,0,P-.28,H+.28,.03,P+.28,ct("#2b2e35"));let B=Math.min(1.1,C*.4),V=Math.abs(A[2])*B/2+Math.abs(A[0])*.03,G=Math.abs(A[0])*B/2+Math.abs(A[2])*.03;ne.box(H-V,1.3,P-G,H+V,1.3+B*.58,P+G,ct("#111317")),Xs.face(H-A[0]*.03,P-A[2]*.03,[-A[0],0,-A[2]],B-.05,1.32,1.28+B*.58,Ce.screen,Xt,.003)}}let w=Z1(n,n.fr,Math.min(1.1,f-.5),.5,1),T=[p[2],0,-p[0]];Fh(w[0]-T[0]*.4,w[1]-T[2]*.4,w[2]+Math.PI,4),me(w[0]+T[0]*.35,w[1]+T[2]*.35,le(p[0],p[2])),n.w*n.h>=8&&mt()<.6&&me(w[0]+T[0]*.35-p[0]*1.6,w[1]+T[2]*.35-p[2]*1.6,le(p[0],p[2])+(mt()-.5)),mt()<.4&&me(w[0]-T[0]*.15+p[0]*.95,w[1]-T[2]*.15+p[2]*.95,le(-p[0],-p[2]),!1,{arms:Gs[2+Math.floor(mt()*3)]})}function $1(n,t){let e=n.x,i=n.y,s=n.x+n.w,r=n.y+n.h,a=(e+s)/2,o=(i+r)/2;hi.box(e+.05,0,i+.05,s-.05,.16,r-.05,ct("#d6c3a0"));let c=ct("#3ee7f0");bi.box(e,.02,i,s,.07,i+.05,c),bi.box(e,.02,r-.05,s,.07,r,c),bi.box(e,.02,i,e+.05,.07,r,c),bi.box(s-.05,.02,i,s,.07,r,c);let l=n.isl?"W":"S",h={W:Math.PI/2,S:Math.PI}[l],u=new He(2.6,2.6,3.2,28,1,!0,h-1.15,2.3),d=Ce.ledTex,f=new Me(u,new ve({map:d,side:Un,toneMapped:!1})),p=ii[l],y=n.isl?.9:.6;if(f.position.set(a-p[0]*y,1.76,o-p[2]*y),Nt.add(f),!n.isl){Eh(hi,n,"N",.1,0,4,Xt);let[v,b,M]=xr(n,"N");Xs.face(v,b+.1,[0,0,1],M-.6,.4,3.7,t,Xt,.004)}hi.box(a-1.5,4.5,o-1.5,a+1.5,5.2,o+1.5,Xt);let m=tf(n,wh?hf(n):n.status==="confirmed"&&n.company?n.company:n.c+" \xB7 Mega Pavilion",3,.62,"#ffffff","#C84F00",64);[["N",a,o-1.5],["S",a,o+1.5],["W",a-1.5,o],["E",a+1.5,o]].forEach(v=>$o.face(v[1],v[2],ii[v[0]],2.9,4.54,5.16,m,Xt,.006)),ne.box(a-.03,5.2,o-.03,a+.03,Sn-.4,o+.03,ct("#222"));let g=ii[l];[[-1.8,1],[1.8,1]].forEach(v=>{let b=a+g[0]*2.2+g[2]*v[0],M=o+g[2]*2.2+g[0]*v[0];ne.box(b-.6,0,M-.6,b+.6,1,M+.6,Xt),me(b+g[0]*-.9,M+g[2]*-.9,le(g[0],g[2])),me(b+g[0]*.9+(mt()-.5),M+g[2]*.9+(mt()-.5),le(-g[0],-g[2]))}),[[1,1],[-1,-1]].forEach(v=>{let b=a+g[2]*2.8*v[0]-g[0]*.4,M=o+g[0]*2.8*v[1]-g[2]*.4;ne.box(b-.3,0,M-.3,b+.3,.2,M+.3,ct("#222")),ne.box(b-.04,.2,M-.04,b+.04,1,M+.04,ct("#222"));let w=[g[0],0,g[2]];ne.box(b-.45*Math.abs(w[2])-.03,1,M-.45*Math.abs(w[0])-.03,b+.45*Math.abs(w[2])+.03,2.4,M+.45*Math.abs(w[0])+.03,ct("#16181d")),Xs.face(b+w[0]*.04,M+w[2]*.04,w,.84,1.05,2.35,Ce.screen,Xt,.01)})}function jo(n,t,e){let i=n.x,s=n.y,r=n.x+n.w,a=n.y+n.h,o={N:[i,r],S:[i,r],W:[s,a],E:[s,a]};Object.keys(o).forEach(c=>{let[l,h]=o[c],u=(n.doors||[]).filter(p=>p[0]===c).map(p=>[p[1],p[2]]).sort((p,y)=>p[0]-y[0]),d=(p,y,m)=>{y-p<.01||e(c==="N"?[p,s,y,s+t]:c==="S"?[p,a-t,y,a]:c==="W"?[i,p,i+t,y]:[r-t,p,r,y],m)},f=l;u.forEach(p=>{d(f,p[0],!1),d(p[0],p[1],!0),f=p[1]}),d(f,h,!1)})}function Wo(n,t,e,i,s,r){jo(t,i,(a,o)=>{o?r&&n.box(a[0],r,a[1],a[2],e,a[3],s):n.box(a[0],0,a[1],a[2],e,a[3],s)})}function Th(n,t,e,i){n.box(t.x+.02,0,t.y+.02,t.x+t.w-.02,i||.025,t.y+t.h-.02,e)}function j1(n){let t=new ge;return t.box(-.22,.42,-.2,.22,.5,.2,n),t.box(-.22,.5,.16,.22,.98,.22,n),t.box(-.2,0,-.18,-.16,.42,-.14,n),t.box(.16,0,-.18,.2,.42,-.14,n),t.box(-.2,0,.14,-.16,.42,.18,n),t.box(.16,0,.14,.2,.42,.18,n),t.mesh(new Se({vertexColors:!0,roughness:.8})).geometry}var Hd=[];function Fh(n,t,e,i){Hd.push([n,t,e,i||0])}function Q1(n,t,e,i,s){let[r,a]=Je(1024,Math.round(1024*s/i)),o=r.height;return a.fillStyle="#10165a",a.fillRect(0,0,1024,o),a.fillStyle="#C84F00",a.beginPath(),a.arc(o*.55,o/2,o*.36,0,7),a.fill(),a.fillStyle="#fff",a.textAlign="center",a.textBaseline="middle",a.font=`800 ${o*.5}px ${Vn}`,a.fillText(String(n),o*.55,o/2+2),a.textAlign="left",Cn(a,t,1024-o*1.2-20,o*.42,700,Vn),a.fillText(t,o*1.05,o*.4),a.fillStyle="#cfd5ff",Cn(a,e,1024-o*1.2,o*.26,600,Oi),a.fillText(e,o*1.05,o*.78),pn(r)}function Zm(n,t,e){let[i,s]=Je(n,t),r=s.createLinearGradient(0,0,n,t);return r.addColorStop(0,"#0b1240"),r.addColorStop(.6,"#1A237E"),r.addColorStop(1,"#4a1d7a"),s.fillStyle=r,s.fillRect(0,0,n,t),Sr(s,n,t,Math.round(n/40),"rgba(140,180,255,.25)","rgba(200,220,255,.7)"),e&&br(s,n/2,t*.46,t*.56),pn(i)}function tS(){let n=new ge,t=new ge,e=[],i=ct("#1A237E"),s=ct("#1b1c21");Object.entries(bt.halls).forEach(([r,a])=>{let o=dn[r],c=r==="HJB";a.open||(Wo(n,o,4,.15,s,2.7),jo(o,.16,(O,Y)=>{Y||n.box(O[0],3.84,O[1],O[2],4,O[3],i)})),Th(t,o,ct("#1f3f9e"));let l=a.face==="N"||a.face==="S",h=a.face==="N"||a.face==="W"?1:-1,[u,d,f,p]=a.stage,y=l?u:d,m=l?u+f:d+p,g=l?d:u,v=l?d+p:u+f,b=(O,Y)=>l?[O,Y]:[Y,O],M=(O,Y,z,et,Q,at,pt,Ut)=>{let[vt,Kt]=b(Math.min(Y,et),Math.min(z,Q)),[jt,re]=b(Math.max(Y,et),Math.max(z,Q));O.box(vt,at,Kt,jt,pt,re,Ut)},w=(O,Y)=>l?le(O,Y):le(Y,O),T=l?[0,0,h]:[h,0,0],_=m-y,x=(g+v)/2,C=h>0?v:g;M(t,y,g,m,v,0,.6,ct("#2a2c33")),M(t,y+_*.3,C,y+_*.7,C+h*.35,0,.4,ct("#33363e")),M(t,y+_*.3,C+h*.35,y+_*.7,C+h*.7,0,.2,ct("#3b3e47"));let A=a.lw||4.6,I=a.led?a.led[0]+a.led[1]/2:(y+m)/2,U=h>0?g+.12:v-.12,[H,P]=b(I,U),B=Zm(1024,Math.round(1024*2.7/A),!0),V=new ge;V.face(H,P,T,A,.75,c?3.75:3.1,[0,0,1,1],Xt,.01),Nt.add(V.mesh(new ve({map:B,toneMapped:!1})));let G=Zm(256,512,!1),ft=new ge,Z=c?2.2:1.3,nt=c?4:3.4;[-1,1].forEach(O=>{let Y=I+O*A/2,z=Y+O*Z*Math.cos(.45),et=U+h*Z*Math.sin(.45),Q=b(Y,U),at=b(z,et);ft.quad([Q[0],.6,Q[1]],[at[0],.6,at[1]],[at[0],nt,at[1]],[Q[0],nt,Q[1]],T,Xt)}),Nt.add(ft.mesh(new ve({map:G,side:Un,toneMapped:!1}))),[y-.55,m+.2].forEach(O=>{let Y=h>0?v+.15:g-.5;M(t,O,Y,O+.35,Y+.35,0,4.6,ct("#202228")),M(t,O-.15,Y-.15,O+.5,Y+.5,4.6,4.75,ct("#202228"))}),M(t,m-1.4,x-.3,m-.8,x+.3,.6,1.75,Xt);let ht=c?5:3;for(let O=0;O<ht;O++){let[Y,z]=b((y+m)/2+(O-(ht-1)/2)*1.2,x+h*.3);Fh(Y,z,w(0,h),2),me(Y,z,w(0,h),!0,{y0:.6})}{let[O,Y]=b(m-1.1,x-h*.62);me(O,Y,w(-.2,h),!1,{y0:.6,arms:Gs[4]})}let rt=w(0,-h),zt=b(0,-h*.02);if(a.seats.forEach(O=>{Fh(O[0],O[1],rt,0),mt()<.68&&me(O[0]+zt[0],O[1]+zt[1],rt,!0)}),a.back&&t.box(a.back[0],0,a.back[1],a.back[0]+a.back[2],3.9,a.back[1]+a.back[3],ct("#131418")),a.desk){let[O,Y,z,et]=a.desk;t.box(O,0,Y,O+z,1,Y+et,ct("#2a2c33"));let Q=l?O:Y,at=l?Y:O,pt=l?Y+et:O+z,Ut=h>0?pt+.2:at-.2;[1,3].forEach(vt=>{let[Kt,jt]=b(Q+vt,Ut);me(Kt,jt,rt)})}if(a.open)return;let j=a.sign||"S",Mt=j==="N"||j==="S",Bt=Mt?o.w:o.h,Gt=Math.min(c?9:6.2,Bt-.6),Et=j==="W"?o.x:j==="E"?o.x+o.w:o.x+o.w/2,Zt=j==="N"?o.y:j==="S"?o.y+o.h:o.y+o.h/2,W=Q1(o.no,o.n,c?"Main conference hall":"Conference theatre",Gt,.95),J=new ge;J.face(Et,Zt,ii[j],Gt,2.95,3.9,[0,0,1,1],Xt,.02),e.push(J.mesh(new ve({map:W,toneMapped:!1})))}),Nt.add(n.mesh(new Se({vertexColors:!0,roughness:.7}),{cast:!0,recv:!0})),Nt.add(t.mesh(new Se({vertexColors:!0,roughness:.85}),{cast:!0,recv:!0})),e.forEach(r=>Nt.add(r))}function Ah(n,t,e,i,s){let[r,a]=Je(1024,Math.round(1024*e/t));return a.fillStyle=i,a.fillRect(0,0,r.width,r.height),a.fillStyle=s,Cn(a,n,r.width*.9,r.height*.55,700,Vn),a.textAlign="center",a.textBaseline="middle",a.fillText(n,r.width/2,r.height/2+2),pn(r)}function eS(){let n=new ge,t=dn.VIP,e=bt.vip;Wo(n,t,1.1,.12,ct("#f3ede1")),Th(n,t,ct("#8c7860")),jo(t,.12,(W,J)=>{J||n.box(W[0]-.02,1.1,W[1]-.02,W[2]+.02,1.16,W[3]+.02,ct("#b8902f"))});let[i,s,r,a]=e.bar,o=i+r/2;n.box(i,0,s,i+r,.9,s+a,ct("#fbfaf7")),n.box(i-.012,.62,s-.012,i+r+.012,.68,s+a+.012,ct("#b8902f"));let c=a>=6?[0,.62,1.24]:[0,.45,.9];c.forEach(W=>{Ge(new He(.13,.13,.42,18),"#c9ccd1",o+.05,1.11,s+.4+W),Ge(new He(.05,.13,.07,18),"#9aa0a6",o+.05,1.355,s+.4+W),Ge(new tn(.1,.03,.03),"#2b2e35",o-.12,.99,s+.4+W)});let l=s+.4+c[2]+.4,h=a>=6?10:6;for(let W=0;W<h;W++)Ge(new He(.04,.032,.085,10),"#ffffff",o-.14+W%2*.22,.943,l+Math.floor(W/2)*.13);let u=l+Math.ceil(h/2)*.13+.35;if([["#c98a3d"],["#e3b96a"],["#efe2c0"],["#b5651d"]].slice(0,Math.max(1,Math.floor((s+a-.7-u)/.75)+1)).forEach((W,J)=>{let O=u+J*.75;Ge(new He(.22,.22,.02,22),"#ffffff",o,.91,O);for(let Y=0;Y<7;Y++){let z=Y*.9+J;Ge(new jn(.048,8,6).scale(1,.62,1),W[0],o+Math.cos(z)*(Y?.12:0),.95,O+Math.sin(z)*(Y?.12:0))}}),a>=6){Ge(new He(.17,.17,.015,20),"#ffffff",o,.93,s+6.2),Ge(new He(.12,.12,.015,20),"#ffffff",o,1.12,s+6.2),Ge(new He(.012,.012,.34,8),"#b8902f",o,1.07,s+6.2);for(let W=0;W<6;W++)Ge(new jn(.035,8,6),W%2?"#e8a0a8":"#f2c14e",o+Math.cos(W)*.11,.97,s+6.2+Math.sin(W)*.11);for(let W=0;W<4;W++)Ge(new jn(.03,8,6),"#7b3f1d",o+Math.cos(W*1.6)*.07,1.155,s+6.2+Math.sin(W*1.6)*.07)}Ge(new He(.06,.045,.24,12),"#efebe4",o,1.02,s+a-.3),Ge(new oa(.15,1),"#e8891c",o,1.24,s+a-.3),me(i+r+.36,s+a*.2,le(-1,0),!1,{o:Ki(),arms:[.28,1.15,.28,1.15],yaw:0}),me(i+r+.36,s+a*.72,le(-1,0),!1,{o:Ki(!0),arms:[.06,.2,.3,1.3],yaw:.2}),me(i-.75,s+a*.18,le(1,.1),!1,{arms:[.06,.2,.32,1.45]}),me(i-.8,s+a*.6,le(1,-.2),!1,{arms:[.3,1.3,.06,.2]});let f=Math.min(4.2,a+.4);n.box(t.x+t.w-.2,0,s-.3,t.x+t.w,2.75,s+a+.3,ct("#f3ede1")),n.box(t.x+t.w-.22,2.75,s-.32,t.x+t.w+.02,2.81,s+a+.32,ct("#b8902f"));let p=new ge;p.face(t.x+t.w-.2,s+a/2,[-1,0,0],f,1.8,2.42,[0,0,1,1],Xt,.012),Nt.add(p.mesh(new ve({map:Ah("Tea \xB7 Coffee \xB7 Snacks",f,.62,"#2b2416","#e5c46a"),toneMapped:!1})));let[y,m,g,v]=e.host;if(n.box(y,0,m,y+g,1.05,m+v,ct("#b8902f")),n.box(y-.03,1.05,m-.03,y+g+.03,1.09,m+v+.03,ct("#fbfaf7")),e.hostAt){let W=ii[e.hostAt[2]];me(e.hostAt[0],e.hostAt[1],le(W[0]+.3*W[2],W[2]+.3*W[0]),!1,{o:Ki(!0),arms:[.28,1.15,.28,1.15],yaw:0})}else me(y+g/2,m-.42,le(-.3,1),!1,{o:Ki(!0),arms:[.28,1.15,.28,1.15],yaw:0});if(e.room){let W={x:e.room[0],y:e.room[1],w:e.room[2],h:e.room[3],doors:[["S",e.room[0]+1.4,e.room[0]+2.4]]};Wo(n,W,3,.1,ct("#f6f0e2"),2.5)}let b=ct("#f8f7f3"),M=ct("#dedbd2"),w=ct("#333a5c"),T=ct("#2b2e35"),_=[ct("#C84F00"),ct("#1A237E"),ct("#b8902f")],x=(W,J,O,Y,z)=>{let et=J-.425,Q=J+.425,at=Y>0?et:Q;ne.box(W-O/2+.04,0,et+.04,W+O/2-.04,.07,Q-.04,T),ne.box(W-O/2,.07,et,W+O/2,.42,Q,b),ne.box(W-O/2,.42,at,W+O/2,.84,at+Y*.2,b),ne.box(W-O/2,.42,et,W-O/2+.16,.62,Q,b),ne.box(W+O/2-.16,.42,et,W+O/2,.62,Q,b);let pt=Math.round((O-.32)/.58);for(let Ut=1;Ut<pt;Ut++){let vt=W-O/2+.16+Ut*(O-.32)/pt;ne.box(vt-.006,.42,at+Y*.2,vt+.006,.424,at+Y*.85,M)}z&&ne.box(W-O/2+.18,.44,at+Y*.2,W-O/2+.5,.74,at+Y*.3,z)};e.lounge.forEach((W,J)=>{let[O,Y]=W;ne.box(O-1.25,0,Y-1.6,O+1.25,.04,Y+1.6,w),x(O,Y-1.025,2,1,_[J%3]),x(O-.55,Y+1.025,.84,-1),x(O+.55,Y+1.025,.84,-1),ne.box(O-.42,0,Y-.2,O+.42,.37,Y+.2,ct("#5b3d27")),ne.box(O-.5,.37,Y-.28,O+.5,.41,Y+.28,ct("#f1ede6")),[[-.25,.08],[.2,-.1],[.32,.12]].forEach(z=>{mt()<.75&&(Ge(new He(.06,.06,.008,12),"#ffffff",O+z[0],.414,Y+z[1]),Ge(new He(.034,.028,.06,10),"#ffffff",O+z[0],.448,Y+z[1]))}),Ge(new He(.1,.1,.012,14),"#ffffff",O-.02,.416,Y-.02);for(let z=0;z<4;z++)Ge(new jn(.03,8,6).scale(1,.6,1),"#c98a3d",O-.02+Math.cos(z*1.6)*.045,.44,Y-.02+Math.sin(z*1.6)*.045);[-.62,0,.62].forEach(z=>{mt()<.62&&me(O+z,Y-.98,Math.PI,!0,{y0:-.08})}),[-.55,.55].forEach(z=>{mt()<.62&&me(O+z,Y+.98,0,!0,{y0:-.08})}),Ge(new He(.006,.006,1.1,6),"#3a3c40",O,2.75,Y),Ge(new He(.12,.24,.2,20,1,!0),"#d9b65a",O,2.1,Y),bi.box(O-.09,2,Y-.09,O+.09,2.02,Y+.09,ct("#fff1c9")),T0.push([O-1.05,Y-1.5,O+1.05,Y+1.5])});{let W=e.lounge[2]||e.lounge[0];me(W[0]+1.2,W[1]-.1,le(-1,.1),!1,{o:Ki(),arms:[.1,.5,.3,1.3],yaw:.1})}e.lounge.length>1&&Oh(1,(e.lounge[0][0]+e.lounge[1][0])/2,e.lounge[0][1]-1.2,e.lounge[e.lounge.length-1][1]+1.3,.5,{o:Ki(),tray:!0});let[C,A]=Je(2048,540),I=A.createLinearGradient(0,0,2048,0);I.addColorStop(0,"#fbf6ea"),I.addColorStop(1,"#f1e6cf"),A.fillStyle=I,A.fillRect(0,0,2048,540),A.fillStyle="#b8902f",A.fillRect(0,0,2048,10),A.fillRect(0,530,2048,10),br(A,520,270,250,!0),A.fillStyle="#b8902f",A.fillRect(1010,150,4,240),A.fillStyle="#1A237E",A.textAlign="left",A.textBaseline="middle",A.font=`700 132px ${Vn}`,A.fillText("VIP Lounge",1080,232),A.fillStyle="#8a6a1c",A.font=`600 60px ${Oi}`,A.fillText("Delhi 2027",1084,352);{let W=e.name||"W",J=ii[W],O=W==="N"||W==="S",Y=Math.min(8.4,(O?t.w:t.h)-2.4),z=W==="W"?t.x+.08:W==="E"?t.x+t.w-.08:t.x+t.w/2,et=W==="N"?t.y+.08:W==="S"?t.y+t.h-.08:t.y+t.h/2,Q=O?Y/2:.08,at=O?.08:Y/2;n.box(z-Q,0,et-at,z+Q,2.9,et+at,ct("#f3ede1")),n.box(z-Q-.02,2.9,et-at-.02,z+Q+.02,2.96,et+at+.02,ct("#b8902f"));let pt=new ge;pt.face(z+J[0]*.08,et+J[2]*.08,J,Y,.45,2.75,[0,0,1,1],Xt,.012),pt.face(z-J[0]*.08,et-J[2]*.08,[-J[0],0,-J[2]],Y,.45,2.75,[0,0,1,1],Xt,.012),Nt.add(pt.mesh(new Se({map:pn(C),roughness:.7})))}{let W=e.gate||"S",J=(t.doors||[]).find(Kt=>Kt[0]===W)||[W,t.x+4,t.x+6],O=W==="N"||W==="S",Y=W==="S"?t.y+t.h-.06:W==="N"?t.y+.06:W==="E"?t.x+t.w-.06:t.x+.06,z=(J[1]+J[2])/2,et=J[2]-J[1],Q=(Kt,jt,re,N,K,gt)=>O?n.box(Kt,re,Y-K,jt,N,Y+K,gt):n.box(Y-K,re,Kt,Y+K,N,jt,gt);Q(J[1]-.14,J[1],0,2.95,.08,ct("#b8902f")),Q(J[2],J[2]+.14,0,2.95,.08,ct("#b8902f")),Q(J[1]-.14,J[2]+.14,2.3,2.95,.09,ct("#2b2416"));let at=new ge,pt=O?[0,0,1]:[1,0,0],[Ut,vt]=O?[z,Y]:[Y,z];at.face(Ut+pt[0]*.09,vt+pt[2]*.09,pt,et,2.34,2.91,[0,0,1,1],Xt,.006),at.face(Ut-pt[0]*.09,vt-pt[2]*.09,[-pt[0],0,-pt[2]],et,2.34,2.91,[0,0,1,1],Xt,.006),Nt.add(at.mesh(new ve({map:Ah("VIP Lounge",et,.57,"#2b2416","#e5c46a"),toneMapped:!1})))}let U=dn.MZ,H=bt.mz;if(Wo(n,U,1.1,.08,ct("#0E6F68")),Th(n,U,ct("#c9d6d3")),H.tables.forEach(W=>{let[,J,O]=W,Y=!!H.alongZ,z=Y?.4:.6,et=Y?.6:.4;ne.box(J-z,.72,O-et,J+z,.76,O+et,Xt),ne.box(J-.05,0,O-.05,J+.05,.72,O+.05,ct("#888")),[-.3,.3].forEach(Q=>[-1,1].forEach(at=>{let pt=Y?J+at*.84:J+Q,Ut=Y?O+Q:O+at*.84,vt=Y?le(-at,0):le(0,-at);Fh(pt,Ut,vt,3),mt()<.6&&me(pt,Ut,vt,!0)}))}),H.desk){let[W,J,O,Y]=H.desk;n.box(W,0,J,W+O,1,J+Y,Xt),me(W-.45,J+1.5,le(-1,0))}ts.filter(W=>W.k==="service").forEach(W=>{Wo(n,W,3,.1,ct("#d6d8dc"),2.5),Th(n,W,ct("#b9bcc2"))});let P=dn.MEDIA;if(P)for(let W=0;W<Math.floor((P.w-.6)/1.3);W++)ne.box(P.x+.6+W*1.3,0,P.y+1,P.x+1.6+W*1.3,.76,P.y+1.7,Xt),me(P.x+1.1+W*1.3,P.y+2.15,0,!0);["SPK","DIG","GRN"].forEach(W=>{let J=dn[W];if(!J)return;let O=Math.min(2.8,J.w-1.2);ne.box(J.x+.6,0,J.y+.6,J.x+.6+O,.45,J.y+1.4,ct("#2b2e35")),ne.box(J.x+.6,0,J.y+J.h-1.4,J.x+.6+O,.45,J.y+J.h-.6,ct("#2b2e35"))}),["BOH","STORE","KST1","KST3"].forEach(W=>{let J=dn[W];if(J)for(let O=0;O<Math.floor((J.w-.5)/1.4);O++)ne.box(J.x+.5+O*1.4,0,J.y+.5,J.x+1.5+O*1.4,.9+O%3*.4,J.y+1.5,ct("#b08a5a"))});{let W=dn.OFF;W&&(ne.box(W.x+1,0,W.y+1,W.x+2.6,.76,W.y+W.h-1,Xt),me(W.x+3.1,W.y+W.h/2,le(-1,0),!0))}if(["AID","AID3"].forEach(W=>{let J=dn[W];J&&ne.box(J.x+.8,0,J.y+.5,J.x+2.7,.6,J.y+1.3,ct("#e9eef2"))}),Ae)xS(n);else{let W=dn.CAFE,J=bt.cafe;ts.filter(O=>O.k==="cafe").forEach(O=>n.box(O.x+.02,0,O.y+.02,O.x+O.w-.02,.03,O.y+O.h-.02,ct("#b48a5f"))),J.counters.forEach(([O,Y,z,et,Q])=>{n.box(O,0,Y,O+z,1,Y+et,ct("#6b4423")),n.box(O-.06,1,Y-.06,O+z+.06,1.06,Y+et+.06,Xt);let at=ii[Q],pt=at[0]!==0?et:z,Ut=Math.max(2,Math.floor(pt/2.2));for(let vt=0;vt<Ut;vt++){let Kt=(vt+.5)/Ut,jt=at[0]?O+z/2:O+Kt*z,re=at[0]?Y+Kt*et:Y+et/2,N=at[0]?z/2:et/2;me(jt+at[0]*(N+.45),re+at[2]*(N+.45),le(-at[0],-at[2]),!1,{o:Ki(vt%2===1),arms:[.28,1.15,.28,1.15]}),mt()<.7&&me(jt-at[0]*(N+.55)+(mt()-.5)*.4*at[2],re-at[2]*(N+.55)+(mt()-.5)*.4*at[0],le(at[0],at[2]),!1,{arms:Gs[2+Math.floor(mt()*3)]})}}),J.tables.forEach(O=>{ne.box(O[0]-.36,1.02,O[1]-.36,O[0]+.36,1.06,O[1]+.36,Xt),ne.box(O[0]-.04,0,O[1]-.04,O[0]+.04,1.02,O[1]+.04,ct("#9aa0a6"));let Y=mt();Y<.7&&(me(O[0]-.65,O[1]+(mt()-.5)*.3,le(1,0),!1,{arms:Gs[2]}),Y<.45&&me(O[0]+.65,O[1],le(-1,0),!1,{arms:Gs[3]}))})}let B=dn.GOV,V=bt.gov,G=V.axis==="z";n.box(B.x+.02,0,B.y+.02,B.x+B.w-.02,.06,B.y+B.h-.02,ct("#efe9e1"));let ft=G?B.y+.3:B.x+.3,Z=G?B.y+B.h-.3:B.x+B.w-.3,nt=Z-ft;G?n.box(V.at-.12,0,ft,V.at+.12,3.4,Z,Xt):n.box(ft,0,V.at-.12,Z,3.4,V.at+.12,Xt);let ht=(W,J)=>{let[O,Y]=Je(2048,Math.round(6963.2/nt)),z=O.height,et=Y.createLinearGradient(0,0,2048,0);et.addColorStop(0,"#fff4e8"),et.addColorStop(1,"#ffffff"),Y.fillStyle=et,Y.fillRect(0,0,2048,z),Y.fillStyle="#C84F00",Y.fillRect(0,0,2048,16),Y.fillStyle="#1A237E",Y.textAlign="center",Y.textBaseline="middle",Cn(Y,"Government AI Showcase",1600,110,700,Vn),Y.fillText("Government AI Showcase",1024,z*.3);let Q=[J[2],0,-J[0]],at=G?[V.at,(ft+Z)/2]:[(ft+Z)/2,V.at];return W.forEach(pt=>{let Ut=dn[pt],vt=Ut.x+Ut.w/2,Kt=Ut.y+Ut.h/2,jt=.5+((vt-at[0])*Q[0]+(Kt-at[1])*Q[2])/nt;Y.font=`800 84px ${Oi}`,Y.fillStyle="#C84F00",Y.fillText(Ut.n,jt*2048,z*.72)}),pn(O)};[[V.neg,-1],[V.pos,1]].forEach(([W,J])=>{let O=G?[J,0,0]:[0,0,J],Y=new ge;Y.face(G?V.at+J*.12:(ft+Z)/2,G?(ft+Z)/2:V.at+J*.12,O,nt,0,3.4,[0,0,1,1],Xt,.004),Nt.add(Y.mesh(new Se({map:ht(W,O),roughness:.7}))),W.forEach(z=>{let et=dn[z],Q=O,at=[Q[2],0,Q[0]],pt=G?et.w/2:et.h/2,Ut=et.x+et.w/2+Q[0]*(pt-1.6),vt=et.y+et.h/2+Q[2]*(pt-1.6),Kt=Math.abs(Q[0])*.3+Math.abs(Q[2])*.9,jt=Math.abs(Q[2])*.3+Math.abs(Q[0])*.9;ne.box(Ut-Kt,0,vt-jt,Ut+Kt,1,vt+jt,Xt);let re=Ut+at[0]*1.65,N=vt+at[2]*1.65;ne.box(re-.25,0,N-.25,re+.25,2.2,N+.25,ct("#16181d")),Xs.face(re+Q[0]*.25,N+Q[2]*.25,Q,.44,1,2.15,Ce.screen,Xt,.006),me(Ut-Q[0]*.6,vt-Q[2]*.6,le(Q[0],Q[2])),me(Ut+Q[0]*.8-at[0]*.5,vt+Q[2]*.8-at[2]*.5,le(-Q[0],-Q[2]))})});let rt=bt.reg,zt=rt.h/rt.n;for(let W=0;W<rt.n;W++){let J=rt.y+W*zt+.08,O=rt.y+(W+1)*zt-.08;n.box(rt.x,0,J,rt.x+rt.w,1.05,O,ct("#1A237E")),n.box(rt.x-.04,1.05,J-.04,rt.x+rt.w+.04,1.1,O+.04,Xt),me(rt.x-.5,(J+O)/2,le(1,0));let Y=1+Math.floor(mt()*4);for(let z=0;z<Y;z++)me(rt.x+rt.w+.8+z*.9,(J+O)/2+(mt()-.5)*.3,le(-1,0))}let j=rt.x-.25,Mt=rt.x+rt.w+.15;n.box(j,2.95,rt.y-.3,j+.1,3.05,rt.y+rt.h+.3,ct("#3a3c40")),n.box(Mt-.1,2.95,rt.y-.3,Mt,3.05,rt.y+rt.h+.3,ct("#3a3c40"));for(let W=rt.y-.3;W<=rt.y+rt.h+.31;W+=zt*2)n.box(j,0,W-.05,j+.1,3.05,W+.05,ct("#3a3c40")),n.box(Mt-.1,0,W-.05,Mt,3.05,W+.05,ct("#3a3c40"));rt.hoods.forEach(W=>{let J=rt.y+(W[0]-1)*zt+.05,O=rt.y+W[1]*zt-.05;n.box(rt.x-.2,2.45,J,rt.x+rt.w+.2,2.95,O,ct("#10165a"));let Y=Ah(W[2],O-J,.5,"#10165a","#ffffff"),z=new ge;z.face(rt.x+rt.w+.2,(J+O)/2,[1,0,0],O-J-.1,2.47,2.93,[0,0,1,1],Xt,.01),Nt.add(z.mesh(new ve({map:Y,toneMapped:!1})))});for(let W=0;W<=rt.n;W+=2)n.box(rt.x+rt.w+1.2,.9,rt.y+W*zt-.03,rt.x+rt.w+4.4,.96,rt.y+W*zt+.03,ct("#c9ccd1"));let Bt=rt.x-3.25,Gt=rt.h+4;n.box(Bt,0,rt.y+rt.h/2-Gt/2,Bt+.2,3.6,rt.y+rt.h/2+Gt/2,ct("#10165a"));let Et=E0(2048,Math.round(2048*3.6/Gt),["#logo","Registration & badges","Delhi 2027"]),Zt=new ge;if(Zt.face(Bt+.2,rt.y+rt.h/2,[1,0,0],Gt,0,3.6,[0,0,1,1],Xt,.01),Nt.add(Zt.mesh(new ve({map:Et,toneMapped:!1}))),bt.foyerDoors.forEach((W,J)=>{let O=(W[0]+W[1])/2;me(Fe-1.25,O+.78,le(-.7,-.9),!1,{o:q1(J%2===1),arms:[.06,.2,.3,1.3],phone:!0,yaw:0}),J%3!==2&&me(Fe-1.95,O-.12,le(.7,.9),!1,{arms:Gs[2],yaw:0})}),Nh.length){let W=new Me(Y1(),new Se({vertexColors:!0,roughness:.4,metalness:.15}));W.castShadow=!bn,Nt.add(W)}Nt.add(n.mesh(new Se({vertexColors:!0,roughness:.8}),{cast:!0,recv:!0}))}var zs=[];function nS(){Wn.filter(o=>o.p==="mega").forEach(o=>[[.5,.5],[o.w-.5,.5],[.5,o.h-.5],[o.w-.5,o.h-.5]].forEach(c=>zs.push([o.x+c[0],o.y+c[1],1]))),bt.plants.forEach(o=>zs.push(o)),(bt.vip.plants||[]).forEach(o=>zs.push([o[0],o[1],1.1])),Le.plants.forEach(o=>zs.push([o[0],o[1],1.2]));let n=new He(.26,.2,.5,14);n.translate(0,.25,0);let t=new oa(.48,1);t.translate(0,1,0);let e=new rn(n,new Se({color:"#f2f2f2",roughness:.5}),zs.length),i=new rn(t,new Se({color:"#2f7d3a",roughness:.9,flatShading:!0}),zs.length),s=new oe;zs.forEach((o,c)=>{s.makeTranslation(o[0],0,o[1]),e.setMatrixAt(c,s),s.makeScale(o[2],o[2]*(1+c%3*.12),o[2]),s.setPosition(o[0],0,o[1]),i.setMatrixAt(c,s)}),e.castShadow=i.castShadow=!bn,Nt.add(e,i);let r=new ge,a=new ge;Le.stand.forEach(o=>{a.box(o[0]-.25,0,o[1]-.55,o[0]+.25,.06,o[1]+.55,ct("#2b2e35")),r.face(o[0],o[1],[1,0,0],1,.06,2.56,[0,0,1,1],Xt,.02),r.face(o[0],o[1],[-1,0,0],1,.06,2.56,[0,0,1,1],Xt,.02),Qe.push([o[0]-.3,o[1]-.6,o[0]+.3,o[1]+.6])}),Nt.add(r.mesh(new ve({map:b0(),toneMapped:!1}))),Nt.add(a.mesh(new Se({vertexColors:!0}))),zs.forEach(o=>Qe.push([o[0]-.3,o[1]-.3,o[0]+.3,o[1]+.3]))}function iS(){let n=[ct("#f1f1f4"),ct("#e9dcc0"),ct("#2b2e35"),ct("#0E6F68"),ct("#1c1d22")],t=j1(Xt),e=new rn(t,new Se({roughness:.8}),Hd.length),i=new oe,s=new vn,r=new Zn,a=new L(1,1,1),o=new L;Hd.forEach((c,l)=>{r.set(0,c[2],0),s.setFromEuler(r),i.compose(o.set(c[0],c[3]===2?.6:0,c[1]),s,a),e.setMatrixAt(l,i),e.setColorAt(l,n[c[3]])}),e.castShadow=!bn,e.receiveShadow=!0,Nt.add(e)}var Kn={hip:.92,sh:1.39,th:.44,sn:.41,ua:.29,fa:.25},Ta=["pelvis","torso","neck","head","hair","long","skirt","kurta","front","tie","badge","lan","drape","thigh","shin","shoe","uarm","farm","hand","tray","phone","glass"],di={},Gd={},sS={lathe:8,hw:10,hh:7,hairH:4,leg:6,arm:5,neck:6,hand:[5,3]},rS={lathe:7,hw:8,hh:5,hairH:3,leg:5,arm:4,neck:5,hand:[4,3]};function xh(n,t,e){let i=new lr(n.map(s=>new dt(s[0],s[1])),e);return i.scale(1,1,t),i}function R0(n){let t=n?rS:sS,e={},i=(r,a,o,c)=>new He(r,a,o,c||7);e.pelvis=xh([[0,.83],[.14,.83],[.158,.9],[.16,1],[0,1]],.68,t.lathe),e.torso=xh([[0,.97],[.158,.97],[.163,1.07],[.176,1.2],[.196,1.33],[.19,1.41],[.15,1.455],[.07,1.48],[0,1.48]],.62,t.lathe),e.neck=i(.045,.05,.1,t.neck).translate(0,1.5,0),e.head=new jn(.1,t.hw,t.hh).scale(.9,1.13,1).translate(0,1.615,-.005),e.hair=new jn(.108,t.hw,t.hairH,0,Math.PI*2,0,Math.PI*.5).scale(.95,1.12,1.1).rotateX(.5).translate(0,1.622,.012),e.long=new tn(.18,.25,.06).translate(0,1.535,.088),e.skirt=xh([[0,.05],[.25,.05],[.235,.3],[.2,.62],[.165,.96],[0,.96]],.82,t.lathe),e.kurta=xh([[0,.5],[.2,.5],[.182,.7],[.166,.9],[.162,1.02],[0,1.02]],.72,t.lathe),e.front=new tn(.07,.15,.01).translate(0,1.325,-.121),e.tie=new tn(.034,.24,.012).translate(0,1.27,-.127),e.badge=new tn(.075,.1,.008).translate(0,1.17,-.137);let s=new ge;return s.quad([-.07,1.45,-.095],[-.05,1.45,-.095],[-.008,1.22,-.134],[-.028,1.22,-.134],[0,0,-1],Xt),s.quad([.05,1.45,-.095],[.07,1.45,-.095],[.028,1.22,-.134],[.008,1.22,-.134],[0,0,-1],Xt),e.lan=s.mesh(new ve).geometry,e.drape=new tn(.11,.64,.014).rotateZ(-.62).translate(.02,1.17,-.119),e.thigh=i(.074,.056,Kn.th,t.leg).translate(0,-Kn.th/2,0),e.shin=i(.054,.04,Kn.sn,t.leg).translate(0,-Kn.sn/2,0),e.shoe=new tn(.09,.06,.23).translate(0,-Kn.sn-.04,-.055),e.uarm=i(.052,.044,Kn.ua,t.arm).translate(0,-Kn.ua/2,0),e.farm=i(.043,.034,Kn.fa,t.arm).translate(0,-Kn.fa/2,0),e.hand=new jn(.043,t.hand[0],t.hand[1]).scale(.75,1.2,.55).translate(0,-Kn.fa-.045,0),e.tray=i(.17,.17,.015,18).translate(.21,1.15,-.36),e.phone=new tn(.075,.15,.012).rotateX(-.35).translate(.225,1.2,-.4),e.glass=Vd(),e}function aS(n){let t=n.o,e=["pelvis","torso","neck","head","hair","shoe","shoe","uarm","uarm","farm","farm","hand","hand"];return t.skirt&&!n.seat||e.push("thigh","thigh","shin","shin"),t.long&&e.push("long"),t.skirt&&!n.seat&&e.push("skirt"),t.kurta&&!n.seat&&e.push("kurta"),t.front&&e.push("front"),t.tie&&e.push("tie"),t.drape&&e.push("drape"),t.staff||e.push("badge","lan"),n.tray&&e.push("tray"),n.phone&&e.push("phone"),n.glass&&e.push("glass"),e}function oS(n,t){let e=n.o;switch(t){case"pelvis":return e.skirt||(e.kurta&&!n.seat?e.kurta:e.legs);case"torso":return e.top;case"neck":case"head":case"hand":return e.skin;case"hair":case"long":return e.hair;case"thigh":return n.seat&&(e.skirt||e.kurta)?e.skirt||e.kurta:e.legs;case"shin":return n.seat&&e.skirt?e.skirt:e.legs;case"uarm":return e.arm;case"farm":return e.fore;case"badge":return"#ffffff";case"tray":return"#c9ccd1";case"phone":return"#111317";case"glass":return n.drink||"#f0a030";default:return e[t==="lan"?"lan":t]}}var Jm=new oe,Km=new oe,Ma=new oe,Jn=new oe,_r=new oe,Sa=new oe,Dd=new vn,$m=new Zn,yh=new L,jm=new L,lS=["pelvis","torso","neck","skirt","kurta","front","tie","badge","lan","drape","tray","phone"];function Di(n,t,e,i){let s=n.slots[t];s&&s[e]!==void 0&&di[t].setMatrixAt(s[e],i)}function Qo(n,t,e,i,s,r){let a=n.o.s;$m.set(0,n.rot,0),Dd.setFromEuler($m),Km.compose(yh.set(n.x,n.y0+t,n.z),Dd,jm.set(a,a,a)),Ma.copy(Km),n.seat&&Ma.multiply(_r.makeTranslation(0,-.34,.03));for(let o of lS)Di(n,o,0,Ma);Jn.copy(Ma).multiply(_r.makeTranslation(0,1.5,0)).multiply(Sa.makeRotationY(n.yaw)).multiply(_r.makeTranslation(0,-1.5,0)),Di(n,"head",0,Jn),Di(n,"hair",0,Jn),Di(n,"long",0,Jn);for(let o=0;o<2;o++){let c=o?1:-1;Jn.copy(Ma).multiply(_r.makeTranslation(c*.09,Kn.hip,0)).multiply(Sa.makeRotationX(e[o])),Di(n,"thigh",o,Jn),Jn.multiply(_r.makeTranslation(0,-Kn.th,0)).multiply(Sa.makeRotationX(i[o])),Di(n,"shin",o,Jn),Di(n,"shoe",o,Jn),Jn.copy(Ma).multiply(_r.makeTranslation(c*.2,Kn.sh,0)).multiply(Sa.makeRotationZ(c*.07)).multiply(Sa.makeRotationX(s[o])),Di(n,"uarm",o,Jn),Jn.multiply(_r.makeTranslation(0,-Kn.ua,0)).multiply(Sa.makeRotationX(r[o])),Di(n,"farm",o,Jn),Di(n,"hand",o,Jn),o&&n.glass&&(yh.set(0,-Kn.fa-.045,0).applyMatrix4(Jn),yh.y-=.07*a,Jm.compose(yh,Dd,jm.set(a,a,a)),Di(n,"glass",0,Jm))}}var Qm=[0,0],cS=[1.35,1.35],hS=[-1.35,-1.35];function uS(n){let t=n.arms;n.seat?Qo(n,0,cS,hS,[t[0],t[2]],[t[1],t[3]]):Qo(n,0,Qm,Qm,[t[0],t[2]],[t[1],t[3]])}function Oh(n,t,e,i,s,r){let a=Object.assign({x:0,z:0,rot:0,seat:!1,y0:0,o:null,arms:null,yaw:0},r||{});a.o||(a.o=Dh()),yr.push({p:a,ax:n,c:t,a:e,b:i,t:e+mt()*(i-e),sp:s})}function dS(){let n=(u,d)=>I0(u,d,.45)||ES(u,d)||Ae&&gS(u,d),t=0,e=0,i=Ae?bn?24:56:bn?110:230;for(;e<i&&t++<9e3;){let u=Si[0]+1+mt()*(Si[1]-Si[0]-2),d=$n[0]+1+mt()*($n[1]-$n[0]-2);if(!Ui(u,d)||n(u,d))continue;let f=mt(),p=mt()*6.28,y=u+Math.cos(p)*.7,m=d+Math.sin(p)*.7;if(f<.45&&Ui(y,m)&&!n(y,m)){me(u,d,le(y-u,m-d)),me(y,m,le(u-y,d-m)),e+=2;let g=(u+y)/2-Math.sin(p)*.65,v=(d+m)/2+Math.cos(p)*.65;f<.14&&Ui(g,v)&&!n(g,v)&&(me(g,v,le((u+y)/2-g,(d+m)/2-v)),e++)}else me(u,d,mt()*6.28),e++}for(let u=0;u<(Ae?6:13);u++){let d=Le.crowd[0]+mt()*(Le.crowd[2]-Le.crowd[0]),f=Le.crowd[1]+mt()*(Le.crowd[3]-Le.crowd[1]),p=mt()*6.28;me(d,f,le(Math.cos(p),Math.sin(p))),me(d+Math.cos(p)*.7,f+Math.sin(p)*.7,le(-Math.cos(p),-Math.sin(p)))}let s=bt.lanes,r=Ae?bn?10:24:bn?30:72;for(let u=0;u<r;u++){let d=s[u%s.length];Oh(d[0],d[1]+(mt()-.5)*1.7,d[2],d[3],(mt()<.5?-1:1)*(.85+mt()*.45))}let a=yr.map(u=>u.p).concat(zd),o={};Ta.forEach(u=>{o[u]=0}),a.forEach((u,d)=>{u.slots={},aS(u).forEach(f=>{(u.slots[f]=u.slots[f]||[]).push(o[f]++)}),d===yr.length-1&&Ta.forEach(f=>{Gd[f]=o[f]})});let c=R0(Ih),l=new Se({roughness:.8}),h=new se;Ta.forEach(u=>{if(!o[u])return;let d=new rn(c[u],l,o[u]);d.frustumCulled=!1,d.castShadow=!bn&&["pelvis","torso","head","skirt","kurta"].includes(u),di[u]=d,Nt.add(d)}),a.forEach(u=>Object.keys(u.slots).forEach(d=>u.slots[d].forEach(f=>di[d].setColorAt(f,h.set(oS(u,d)))))),zd.forEach(uS),C0(0),Ta.forEach(u=>{di[u]&&(di[u].instanceMatrix.needsUpdate=!0,di[u].instanceColor.needsUpdate=!0)})}var gs=[0,0],_s=[0,0],ei=[0,0],ni=[0,0];function C0(n){for(let t of yr){if(t.dance){yS(t);continue}ln||(t.t+=t.sp*n,t.t>t.b&&(t.t=t.b,t.sp=-t.sp),t.t<t.a&&(t.t=t.a,t.sp=-t.sp));let e=t.p,i=t.sp>0?1:-1;e.x=t.ax?t.c:t.t,e.z=t.ax?t.t:t.c,e.rot=t.ax?le(0,i):le(i,0);let s=e.o.skirt?.26:.42,r=t.t*4.49*i,a=ln?0:Math.sin(r),o=ln?0:Math.cos(r);gs[0]=s*a,gs[1]=-s*a,_s[0]=-(.06+.7*Math.max(0,o))*(ln?0:1),_s[1]=-(.06+.7*Math.max(0,-o))*(ln?0:1),ei[0]=-.32*a,ei[1]=.32*a,ni[0]=.22+.2*Math.max(0,-a),ni[1]=.22+.2*Math.max(0,a),e.tray&&(ei[1]=.2,ni[1]=1.4),Qo(e,-.85*(1-Math.cos(s*a)),gs,_s,ei,ni)}}function fS(n){if(!(!di.torso||!yr.length)){C0(n);for(let t of Ta){let e=di[t];!e||!Gd[t]||(e.instanceMatrix.clearUpdateRanges(),e.instanceMatrix.addUpdateRange(0,Gd[t]*16),e.instanceMatrix.needsUpdate=!0)}}}var Xe={bpm:122,riser:bt.eve.riser,floor:bt.eve.floor,truss:bt.eve.truss,tables:bt.eve.tables,lanes:bt.eve.lanes,solid:[],beat:0},vh=["#f0a030","#e85a8a","#c8e07a","#f6e7b0","#8a1f2b","#dfe8f0","#ff7a45","#f4d35e"],pS=["#3d6b2a","#7a4a14","#d9e6ee","#5a1f1f","#c8a24a","#2a4a7a","#e8e2c8"],t0=["#ff8a2a","#3f63ff","#9b4dff","#ff8a2a","#2fc6c0","#3f63ff"],Bh=["#7b5cff","#ff4fa3","#3fa9ff","#ffb347","#38e0c8"].map(n=>new se(n)),fn={led:null,lg:null,fl:null,fg:null,heads:[],last:0,q:-1,still:!1},Rh=new L,mS=new L(0,-1,0),gS=(n,t)=>{let e=dn.CAFE;return n>e.x-.3&&n<e.x+e.w+.3&&t>e.y-.3&&t<e.y+e.h+.3},_S=[[0,0],[.03,0],[.03,.006],[.006,.014],[.005,.085],[.022,.095],[.042,.15],[.04,.152],[0,.13]],Vd=()=>new lr(_S.map(n=>new dt(n[0],n[1])),8);function xS(n){let t=dn.CAFE,[e,i,s,r]=bt.eve.bar,a=bt.columns.find(K=>K[0]>e&&K[2]<e+s&&K[1]>i&&K[3]<i+r),o=a||[e+s/2-.55,i+r/2-.55,e+s/2+.55,i+r/2+.55];a||ne.box(o[0],0,o[1],o[2],2.95,o[3],ct("#1b1c20")),n.box(t.x+.02,0,t.y+.02,t.x+t.w-.02,.03,t.y+t.h-.02,ct("#3b2a1f"));let c=.6,l=ct("#17181d");[[e,i,e+s,i+c],[e,i+r-c,e+s,i+r],[e,i+c,e+c,i+r-c],[e+s-c,i+c,e+s,i+r-c]].forEach(K=>{ne.box(K[0],0,K[1],K[2],1.05,K[3],l),ne.box(K[0]-.05,1.05,K[1]-.05,K[2]+.05,1.1,K[3]+.05,ct("#0d0e12"))});let h=ct("#ffae4d"),u=ct("#ff6a00");[[e,i-.012,e+s,i],[e,i+r,e+s,i+r+.012],[e-.012,i,e,i+r],[e+s,i,e+s+.012,i+r]].forEach(K=>{bi.box(K[0],.14,K[1],K[2],.98,K[3],h),bi.box(K[0],.03,K[1],K[2],.08,K[3],u)}),bi.box(o[0]-.012,1.2,o[1]-.012,o[2]+.012,2.75,o[3]+.012,ct("#ffe2b8")),[1.42,1.88,2.34].forEach(K=>{ne.box(o[0]-.2,K,o[1]-.2,o[2]+.2,K+.03,o[3]+.2,ct("#0d0e12"));let gt=(xt,st,Vt,Ct)=>{for(let Ht=0;Ht<7;Ht++){let R=(Ht+.5)/7,S=xt+(Vt-xt)*R,k=st+(Ct-st)*R,_t=pe(pS);Ge(new He(.033,.033,.2,8),_t,S,K+.13,k),Ge(new He(.011,.015,.08,6),_t,S,K+.27,k)}};gt(o[0]-.1,o[1]-.1,o[2]+.1,o[1]-.1),gt(o[0]-.1,o[3]+.1,o[2]+.1,o[3]+.1),gt(o[0]-.1,o[1],o[0]-.1,o[3]),gt(o[2]+.1,o[1],o[2]+.1,o[3])});for(let K=0;K<16;K++){let gt=K%4,xt=.12+mt()*.76,st=gt<2?e+xt*s:gt===2?e+.25:e+s-.25,Vt=gt<2?gt?i+r-.25:i+.25:i+xt*r;Ge(Vd(),pe(vh),st,1.1,Vt)}let d=e+.35,f=e+s-.35,p=i+.35,y=i+r-.35,m=new ge,g=Ah("Cocktail bar",2.9,.55,"#10165a","#ffffff");n.box(d,3.3,p,f,3.9,y,ct("#10165a")),m.face((d+f)/2,p,[0,0,-1],f-d-.08,3.32,3.88,[0,0,1,1],Xt,.01),m.face((d+f)/2,y,[0,0,1],f-d-.08,3.32,3.88,[0,0,1,1],Xt,.01),m.face(d,(p+y)/2,[-1,0,0],y-p-.08,3.32,3.88,[0,0,1,1],Xt,.01),m.face(f,(p+y)/2,[1,0,0],y-p-.08,3.32,3.88,[0,0,1,1],Xt,.01),Nt.add(m.mesh(new ve({map:g,toneMapped:!1}))),[[(e+c+o[0])/2,(o[1]+o[3])/2,-1,0],[(o[2]+e+s-c)/2,(o[1]+o[3])/2-.3,1,0],[(o[0]+o[2])/2+.2,(o[3]+i+r-c)/2,0,1],[(o[0]+o[2])/2-.25,(i+c+o[1])/2,0,-1]].forEach((K,gt)=>me(K[0],K[1],le(K[2],K[3]),!1,{o:Ki(gt%2===0),arms:[.3,1.2,.3,1.3],yaw:(mt()-.5)*.4,eve:1}));let[v,b,M,w]=Xe.riser;ne.box(v,0,b,v+M,.45,b+w,ct("#141519")),bi.box(v-.015,.36,b,v,.42,b+w,ct("#7b5cff")),Xe.solid.push([v,b,v+M,b+w]);let T=v+.3,_=b+1.25,x=b+w-1.25,C=(_+x)/2;ne.box(T,.45,_,T+.62,1.42,x,ct("#0f1014"));let A=new ge;A.face(T,C,[-1,0,0],x-_-.06,.5,1.36,[0,0,1,1],Xt,.008),Nt.add(A.mesh(new ve({map:E0(1024,330,["#logo"]),toneMapped:!1,color:"#d6d6d6"}))),[_+.45,x-.45].forEach(K=>{Ge(new He(.16,.16,.03,20),"#1b1c20",T+.31,1.44,K),Ge(new He(.13,.13,.005,20),"#3a3c44",T+.31,1.458,K)}),Ge(new tn(.32,.05,.36),"#24262c",T+.31,1.445,C),bi.box(T+.2,1.47,C-.12,T+.42,1.475,C+.12,ct("#38e0c8"));let I=v+M-.12,U=w-.2,H=b+w/2;ne.box(I,.45,b+.1,I+.1,3.85,b+w-.1,ct("#0b0b0e"));{let[K,gt]=Je(1024,688);fn.lg=gt,fn.led=pn(K);let xt=new ge;xt.face(I,H,[-1,0,0],U-.1,.5,3.8,[0,0,1,1],Xt,.01),Nt.add(xt.mesh(new ve({map:fn.led,toneMapped:!1})))}[b-.95,b+w+.2].forEach(K=>{ne.box(v+.1,0,K,v+.85,2.1,K+.75,ct("#111216")),[[.5,.17],[1.1,.17],[1.62,.09]].forEach(([gt,xt])=>Ge(new He(xt,xt*.8,.03,18).rotateZ(Math.PI/2),"#2b2d33",v+.09,gt,K+.375)),Xe.solid.push([v+.1,K,v+.85,K+.75])});let P=Xe.truss,B=b-.5,V=b+w+.5,G=ct("#9a9da3");[B,V].forEach(K=>{ne.box(P-.14,0,K-.14,P+.14,4.45,K+.14,G),Xe.solid.push([P-.2,K-.2,P+.2,K+.2])}),ne.box(P-.14,4.2,B-.14,P+.14,4.48,V+.14,G);let ft=(()=>{let[K,gt]=Je(4,128),xt=gt.createLinearGradient(0,0,0,128);return xt.addColorStop(0,"#fff"),xt.addColorStop(.7,"#444"),xt.addColorStop(1,"#111"),gt.fillStyle=xt,gt.fillRect(0,0,4,128),new Qr(K)})(),Z=new ea(.95,5.4,24,1,!0);Z.translate(0,-2.7,0);for(let K=0;K<4;K++){let gt=b+.6+K*(w-1.2)/3;ne.box(P-.12,3.88,gt-.12,P+.12,4.2,gt+.12,ct("#0b0b0e"));let xt=new Me(Z,new ve({color:Bh[K],alphaMap:ft,transparent:!0,opacity:.14,blending:fa,depthWrite:!1,side:Un,toneMapped:!1}));xt.position.set(P,3.86,gt),xt.renderOrder=2,xt.frustumCulled=!1,Nt.add(xt);let st={m:xt,sp:null};if(K!==1&&(!bn||K===0)){let Vt=new wo(Bh[K],70,16,.36,.55,1.4);Vt.position.copy(xt.position),Nt.add(Vt,Vt.target),st.sp=Vt}fn.heads.push(st)}let[nt,ht,rt,zt]=Xe.floor;ne.box(nt-.06,0,ht-.06,nt+rt+.06,.032,ht+zt+.06,ct("#0b0b0e"));{let[K,gt]=Je(320,384);fn.fg=gt,fn.fl=pn(K);let xt=new Me(new us(rt,zt).rotateX(-Math.PI/2),new ve({map:fn.fl,toneMapped:!1,color:"#bdbdbd"}));xt.position.set(nt+rt/2,.036,ht+zt/2),Nt.add(xt)}let j=(K,gt,xt,st,Vt)=>{let Ct=new Us("#ffc27a",st,Vt,1.5);Ct.position.set(K,gt,xt),Nt.add(Ct)};if(j(e+s/2,3,i+r/2,34,12),j(bt.eve.warm[0][0],bt.eve.warm[0][1],bt.eve.warm[0][2],26,11),!bn){j(bt.eve.warm[1][0],bt.eve.warm[1][1],bt.eve.warm[1][2],14,8);let K=new Us("#7b5cff",18,9,1.5);K.position.set(I-1.2,2.2,H),Nt.add(K)}let Mt=[],Bt=[],Gt=t.y+.08,Et=t.y+t.h-.08,Zt=(Gt+Et)/2,W=(Et-Gt)/2;bt.eve.poles.forEach(K=>{[Gt,Et].forEach(xt=>{ne.box(K-.03,0,xt-.03,K+.03,4.62,xt+.03,ct("#1b1c20")),Xe.solid.push([K-.1,xt-.1,K+.1,xt+.1])});let gt=[];for(let xt=Gt;xt<=Et+.001;xt+=.42){let st=(xt-Zt)/W,Vt=4.58-.8*(1-st*st);gt.push(new L(K,Vt,xt)),Mt.push([K,Vt-.07,xt])}Bt.push(gt)});let J=new oe,O=new rn(new jn(.05,8,6),new ve({color:"#ffd08a",toneMapped:!1}),Mt.length),Y=new rn(new jn(.16,10,8),new ve({color:"#ff9a3c",transparent:!0,opacity:.16,blending:fa,depthWrite:!1,toneMapped:!1}),Mt.length);Mt.forEach((K,gt)=>{J.makeTranslation(K[0],K[1],K[2]),O.setMatrixAt(gt,J),Y.setMatrixAt(gt,J)}),Y.renderOrder=2,Nt.add(O,Y);let z=new Ps({color:"#262626"});Bt.forEach(K=>Nt.add(new $r(new Ze().setFromPoints(K),z)));let et=[[.3,0],[.31,.015],[.2,.2],[.075,.55],[.14,.85],[.37,1.07],[.37,1.1],[0,1.1]],Q=[];Xe.tables.forEach((K,gt)=>{let xt=new lr(et.map(k=>new dt(k[0],k[1])),20).toNonIndexed(),st=xt.attributes.position,Vt=st.count,Ct=new Float32Array(Vt*3),Ht=ct(t0[gt%t0.length]),R=Ht.clone().lerp(Xt,.6).multiplyScalar(.9),S=new se;for(let k=0;k<Vt;k++)S.copy(Ht).lerp(R,Math.pow(Math.min(1,st.getY(k)/1.1),.7)),Ct[k*3]=S.r,Ct[k*3+1]=S.g,Ct[k*3+2]=S.b;xt.setAttribute("color",new wn(Ct,3)),xt.translate(K[0],0,K[1]),Q.push(xt),bi.box(K[0]-.03,1.1,K[1]-.03,K[0]+.03,1.15,K[1]+.03,ct("#ffcf7a"));for(let k=0;k<2+gt%2;k++){let _t=k*2.1+gt;Ge(Vd(),pe(vh),K[0]+Math.cos(_t)*.2,1.1,K[1]+Math.sin(_t)*.2)}});{let K=Q.reduce((xt,st)=>xt+st.attributes.position.count,0),gt=new Ze;["position","color"].forEach(xt=>{let st=new Float32Array(K*3),Vt=0;Q.forEach(Ct=>{st.set(Ct.attributes[xt].array,Vt),Vt+=Ct.attributes[xt].array.length}),gt.setAttribute(xt,new wn(st,3))}),Nt.add(new Me(gt,new ve({vertexColors:!0,toneMapped:!1})))}let at=[],pt=Xe.solid.concat([[e,i,e+s,i+r],[nt-.3,ht-.3,nt+rt+.3,ht+zt+.3]],Xe.tables.map(K=>[K[0]-.45,K[1]-.45,K[0]+.45,K[1]+.45])),Ut=(K,gt,xt,st)=>K>t.x+.3&&K<t.x+t.w-.3&&gt>t.y+.3&&gt<t.y+t.h-.3&&!at.some(Vt=>(Vt[0]-K)**2+(Vt[1]-gt)**2<xt*xt)&&!(st?Xe.solid:pt).some(Vt=>K>Vt[0]-.22&&K<Vt[2]+.22&&gt>Vt[1]-.22&&gt<Vt[3]+.22),vt=(K,gt,xt,st)=>{at.push([K,gt]);let Vt=mt()<(st===void 0?.8:st);return me(K,gt,xt,!1,{eve:1,glass:Vt,drink:pe(vh),arms:Vt?[mt()<.5?.06:.28,mt()<.5?.2:1.1,.3,1.38]:pe(Gs),yaw:(mt()-.5)*.6})};Xe.tables.forEach(K=>{let gt=2+Math.floor(mt()*3),xt=mt()*6.28;for(let st=0;st<gt;st++){let Vt=xt+st*6.28/gt+(mt()-.5)*.4,Ct=K[0]+Math.cos(Vt)*.64,Ht=K[1]+Math.sin(Vt)*.64;Ut(Ct,Ht,.5,!0)&&vt(Ct,Ht,le(K[0]-Ct,K[1]-Ht))}});let Kt=(K,gt,xt,st,Vt,Ct)=>{let Ht=Math.hypot(xt-K,st-gt),R=Math.floor(Ht/.62);for(let S=0;S<R;S++){if(mt()>.75)continue;let k=(S+.5)/R,_t=K+(xt-K)*k,ut=gt+(st-gt)*k;Ut(_t,ut,.5,!0)&&vt(_t,ut,le(Vt,Ct)+(mt()-.5)*.5,.55)}};Kt(e+.2,i-.42,e+s-.2,i-.42,0,1),Kt(e+.2,i+r+.42,e+s-.2,i+r+.42,0,-1),Kt(e-.42,i+.2,e-.42,i+r-.2,1,0),Kt(e+s+.42,i+.2,e+s+.42,i+r-.2,-1,0);for(let K=0,gt=0;gt<(bn?8:15)&&K<900;K++){let xt=t.x+.6+mt()*(t.w-1.2),st=t.y+.6+mt()*(t.h-1.2);if(xt>nt-.4||Xe.lanes.some(k=>Math.abs(st-k)<.5)||!Ut(xt,st,.9))continue;let Vt=mt()*6.28,Ct=xt+Math.cos(Vt)*.72,Ht=st+Math.sin(Vt)*.72;if(Xe.lanes.some(k=>Math.abs(Ht-k)<.5)||!Ut(Ct,Ht,.5))continue;vt(xt,st,le(Ct-xt,Ht-st)),vt(Ct,Ht,le(xt-Ct,st-Ht)),gt++;let R=(xt+Ct)/2-Math.sin(Vt)*.62,S=(st+Ht)/2+Math.cos(Vt)*.62;mt()<.45&&Ut(R,S,.5)&&vt(R,S,le((xt+Ct)/2-R,(st+Ht)/2-S))}let jt=[],re=bn?10:18;for(let K=0;jt.length<re&&K<500;K++){let gt=nt+.4+mt()*(rt-.8),xt=ht+.4+mt()*(zt-.8);if(jt.some(Ct=>(Ct[0]-gt)**2+(Ct[1]-xt)**2<.45))continue;jt.push([gt,xt]);let st=mt()<.3,Vt={x:gt,z:xt,rot:0,seat:!1,y0:.036,o:Dh(),arms:null,yaw:(mt()-.5)*.4,eve:1,glass:st,drink:pe(vh)};yr.push({p:Vt,dance:{st:st?2:mt()<.45?0:1,rot:le(1,(mt()-.5)*1.1),sw:.18+mt()*.35,ph:mt()*6.28,off:mt()*.1},ax:0,c:0,a:0,b:0,t:0,sp:0})}let N=Dh();Object.assign(N,{top:"#16181d",arm:"#16181d",fore:N.skin,front:null,tie:null,staff:!0}),yr.push({p:{x:v+1.25,z:C,rot:le(-1,0),seat:!1,y0:.45,o:N,arms:null,yaw:0,eve:1},dance:{dj:1,rot:le(-1,0),off:0},ax:0,c:0,a:0,b:0,t:0,sp:0}),Oh(0,Xe.lanes[0],t.x+.8,e+s+.5,.7,{o:Ki(!1),tray:!0,eve:1}),Oh(0,Xe.lanes[1],t.x+.8,nt+1.4,-.65,{o:Ki(!0),tray:!0,eve:1})}function yS(n){let t=n.p,e=n.dance,i=ln?0:Xe.beat+e.off,s=i*Math.PI*2,r=.5+.5*Math.cos(s);if(e.dj){let o=Math.floor(i/8)%2;t.rot=e.rot+(ln?0:Math.sin(s/4)*.1),gs[0]=gs[1]=.08*r,_s[0]=_s[1]=-.2*r,ei[0]=.62,ni[0]=1+.08*Math.sin(s*2),ei[1]=o?2.25:.62+.1*Math.sin(s),ni[1]=o?2.35:1.05,Qo(t,-.025*r,gs,_s,ei,ni);return}t.rot=e.rot+(ln?0:Math.sin(s/2+e.ph)*e.sw);let a=ln?0:Math.sin(s/2+e.ph);if(gs[0]=.12*r+.06*a,gs[1]=.12*r-.06*a,_s[0]=_s[1]=-.3*r,e.st===0){let o=Math.floor(i/4+e.ph)%2===0;ei[0]=o?2.65+.18*Math.sin(s):.55+.3*a,ni[0]=o?.25:1.45,ei[1]=o?2.65+.18*Math.sin(s+1.2):.55-.3*a,ni[1]=o?.25:1.45}else e.st===1?(ei[0]=.5+.35*a,ei[1]=.5-.35*a,ni[0]=ni[1]=1.5):(ei[0]=.5+.35*a,ni[0]=1.4,ei[1]=.3,ni[1]=1.38);Qo(t,-.05*r,gs,_s,ei,ni)}function vS(n){let t=ee.ctx;return ee.on&&t&&ee.dj&&t.state==="running"?Math.max(0,t.currentTime-ee.t0-(t.outputLatency||.03))*Xe.bpm/60:n/1e3*Xe.bpm/60}function e0(n){let t=fn.lg,e=1024,i=688,s=n*Math.PI*2,r=.5+.5*Math.cos(s),a=40*Math.sin(n/16),o=t.createLinearGradient(0,0,e,i);o.addColorStop(0,`hsl(${235+a},78%,${16+r*9}%)`),o.addColorStop(1,`hsl(${285+a},74%,${13+r*7}%)`),t.fillStyle=o,t.fillRect(0,0,e,i);let c=n-Math.floor(n);t.strokeStyle=`rgba(255,255,255,${.32*(1-c)})`,t.lineWidth=10,t.beginPath(),t.arc(e/2,i*.38,130+c*520,0,7),t.stroke();let l=32,h=e/l;for(let u=0;u<l;u++){let d=.2+.5*Math.abs(Math.sin(n*1.7+u*.55))*(.5+.5*r)+.2*Math.abs(Math.sin(u*1.3+n*.4)),f=d*190;t.fillStyle=`hsl(${200+u*3.5+30*Math.sin(n/8)},90%,62%)`,t.fillRect(u*h+4,i-14-f,h-8,f)}br(t,e/2,i*.33,170),t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",t.font=`700 66px ${Vn}`,t.fillText("Cocktail evening",e/2,i*.6),t.font=`600 32px ${Oi}`,t.fillStyle="rgba(255,255,255,.86)",t.fillText("Delhi 2027 \xB7 Bharat Mandapam",e/2,i*.6+58),fn.led.needsUpdate=!0}function n0(n){let t=fn.fg,e=10,i=12,s=32,r=Math.floor(n),a=Math.floor(n/16)%4,o=(e-1)/2,c=(i-1)/2;t.fillStyle="#050608",t.fillRect(0,0,e*s,i*s);for(let l=0;l<e;l++)for(let h=0;h<i;h++){let u=Math.hypot(l-o,h-c),d,f;if(a===0)d=(u*28+n*40)%360,f=22+34*Math.max(0,Math.cos(u*.9-n*Math.PI));else if(a===1){let p=(l+h+r)%2;d=p?285:215,f=p?55:16}else if(a===2)d=((l-h+r*2)*25%360+360)%360,f=((l-h+r)%4+4)%4===0?60:20;else{let p=Xo(l+","+h+","+r)%100;d=p*3.6,f=p<28?60:15}t.fillStyle=`hsl(${d},85%,${f}%)`,t.fillRect(l*s+2,h*s+2,s-4,s-4)}fn.fl.needsUpdate=!0}function MS(n){if(!Ae||!fn.led)return;let t=Xe.beat=vS(n);if(ln){fn.still||(fn.still=!0,e0(0),n0(0),i0(0,0));return}if(ye.position.distanceTo(Rh.set(...bt.eve.centre))>80)return;i0(n/1e3,t),n-fn.last>50&&(fn.last=n,e0(t));let e=Math.floor(t*2);e!==fn.q&&(fn.q=e,n0(t))}function i0(n,t){let e=.5+.5*Math.cos(t*Math.PI*2);fn.heads.forEach((i,s)=>{let r=Math.PI+Math.sin(n*.55+s*1.3)*.75,a=.55+Math.sin(n*.8+s*2.1)*.28;Rh.set(Math.sin(a)*Math.cos(r),-Math.cos(a),Math.sin(a)*Math.sin(r)),i.m.quaternion.setFromUnitVectors(mS,Rh);let o=Bh[(Math.floor(t/8)+s)%Bh.length];i.m.material.color.copy(o),i.m.material.opacity=.08+.08*e,i.sp&&(i.sp.color.copy(o),i.sp.target.position.copy(i.m.position).addScaledVector(Rh,5),i.sp.target.updateMatrixWorld())})}var SS=[{t:"The cocktail evening",p:"In the evening the caf\xE9 in the middle of the hall becomes a cocktail bar, with a DJ, a dance floor and tall tables under string lights.",c:[12,15,52],g:[29.5,0,38]},{t:"The bar",p:"A lit bar with a back bar in its middle, and a bartender on each of its four sides.",c:[21.2,2.3,44.2],g:[24.8,1.3,38.6]},{t:"The DJ",p:"The DJ plays from a riser at the end of the caf\xE9, under moving lights, with an LED wall behind. Turn the music on at the top left.",c:[28.2,2.6,44.6],g:[35.5,1.7,39.1]},{t:"The dance floor",p:"A lit floor in front of the DJ. Its tiles change colour with the beat.",c:[31.3,6.4,48.5],g:[31.3,.3,39.1]},{t:"Tall tables to meet at",p:"Exhibitors, speakers, delegates and buyers meet over a drink under the string lights.",c:[23.4,2.2,32.2],g:[28,1.1,37]},{t:"From the cross avenue",p:"The caf\xE9 opens onto the cross avenue, so guests walk in from across the hall.",c:[31.5,3.3,29.4],g:[30.5,1.1,39]},{t:"The floor at night",p:"The rest of the hall stays dim while the evening goes on. Tap Day, above the view, to see the floor during the show.",c:[10,62,98],g:[30,0,35]}],Qe=[],P0=[];function bS(){Wn.forEach(t=>Qe.push([t.x,t.y,t.x+t.w,t.y+t.h])),ts.forEach(t=>{["room","plot"].includes(t.k)&&Qe.push([t.x,t.y,t.x+t.w,t.y+t.h]),["hall","vip","meet","service"].includes(t.k)&&(P0.push([t.x,t.y,t.x+t.w,t.y+t.h]),jo(t,.15,(e,i)=>{i||Qe.push(e)}))});let n=bt.vip;n.room&&jo({x:n.room[0],y:n.room[1],w:n.room[2],h:n.room[3],doors:[["S",n.room[0]+1.4,n.room[0]+2.4]]},.12,(t,e)=>{e||Qe.push(t)}),[n.bar,n.host,bt.mz.desk].concat(Ae?[bt.eve.bar]:bt.cafe.counters).filter(Boolean).forEach(t=>Qe.push([t[0],t[1],t[0]+t[2],t[1]+t[3]])),T0.forEach(t=>Qe.push(t)),bt.mz.tables.forEach(t=>Qe.push(bt.mz.alongZ?[t[1]-.4,t[2]-.6,t[1]+.4,t[2]+.6]:[t[1]-.6,t[2]-.4,t[1]+.6,t[2]+.4])),(Ae?Xe.tables:bt.cafe.tables).forEach(t=>Qe.push([t[0]-.36,t[1]-.36,t[0]+.36,t[1]+.36])),Ae&&Xe.solid.forEach(t=>Qe.push(t)),Object.values(bt.halls).forEach(t=>{let[e,i,s,r]=t.stage;Qe.push([e,i,e+s,i+r]),t.back&&Qe.push([t.back[0],t.back[1],t.back[0]+t.back[2],t.back[1]+t.back[3]]),t.desk&&Qe.push([t.desk[0],t.desk[1],t.desk[0]+t.desk[2],t.desk[1]+t.desk[3]]),t.seats.forEach(a=>Qe.push([a[0]-.22,a[1]-.2,a[0]+.22,a[1]+.2]))}),ts.filter(t=>t.k==="service").forEach(t=>Qe.push([t.x+.3,t.y+.3,t.x+t.w-.3,t.y+t.h-.3])),bt.columns.forEach(t=>Qe.push(t)),(bt.stacks||[]).forEach(t=>Qe.push(t)),Qe.push([bt.reg.x,bt.reg.y,bt.reg.x+bt.reg.w,bt.reg.y+bt.reg.h]);{let t=bt.reg,e=t.h+4;Qe.push([t.x-3.3,t.y+t.h/2-e/2,t.x-3,t.y+t.h/2+e/2])}{let t=dn.GOV,e=bt.gov.at;Qe.push(bt.gov.axis==="z"?[e-.2,t.y,e+.2,t.y+t.h]:[t.x,e-.2,t.x+t.w,e+.2])}}var ES=(n,t)=>P0.some(e=>n>e[0]-.5&&n<e[2]+.5&&t>e[1]-.5&&t<e[3]+.5);function I0(n,t,e){for(let i of Qe)if(n>i[0]-e&&n<i[2]+e&&t>i[1]-e&&t<i[3]+e)return!0;return!1}function Ra(n,t){return I0(n,t,.28)?!1:n>=.3&&Ui(n,t)&&Ui(n+.3,t)&&Ui(n,t+.3)&&Ui(n,t-.3)&&Ui(n-.3,t)||n<Fe-.3&&[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].every(e=>jd(Le.floor,n+e[0],t+e[1]))?!0:n>=Fe-.3&&n<.3?bt.foyerDoors.some(e=>t>e[0]+.3&&t<e[1]-.3):!1}function wS(){let n=new ve({visible:!1}),t=new tn(1,1,1),e=new rn(t,n,Wn.length),i=new oe;Wn.forEach((a,o)=>{i.makeScale(a.w,3,a.h),i.setPosition(a.x+a.w/2,1.5,a.y+a.h/2),e.setMatrixAt(o,i)}),e.computeBoundingSphere(),e.computeBoundingBox(),Nt.add(e),ef.push(e);let s=ts.filter(a=>!["plot","room"].includes(a.k)),r=new rn(t,n,s.length);s.forEach((a,o)=>{let c=a.k==="hall"?4:2.5;i.makeScale(a.w,c,a.h),i.setPosition(a.x+a.w/2,c/2,a.y+a.h/2),r.setMatrixAt(o,i)}),r.userData.list=s,r.computeBoundingSphere(),r.computeBoundingBox(),Nt.add(r),nf.push(r)}function Mh(n,t,e,i,s,r){let o=`700 52px ${Vn}`,[c,l]=Je(8,8);l.font=o;let h=l.measureText(n).width,u=30,d=t?84:0,f=Math.ceil(h+u*2+d),[p,y]=Je(f,96);y.fillStyle="rgba(255,255,255,.95)",Ko(y,2,2,f-4,92,18),y.fill(),y.strokeStyle=t?"#1A237E":"rgba(20,22,27,.18)",y.lineWidth=t?5:3,Ko(y,2,2,f-4,92,18),y.stroke(),t&&(y.fillStyle="#C84F00",y.beginPath(),y.arc(u+30,96/2,32,0,7),y.fill(),y.fillStyle="#fff",y.font=`800 44px ${Vn}`,y.textAlign="center",y.textBaseline="middle",y.fillText(String(t),u+30,96/2+2)),y.fillStyle="#14161b",y.font=o,y.textAlign="left",y.textBaseline="middle",y.fillText(n,u+d,96/2+3);let m=new ro(new Kr({map:pn(p),transparent:!0,depthWrite:!1}));m.userData.base=[f/96*r,r],m.position.set(e,s,i),m.renderOrder=5,Nt.add(m),rf.push(m)}function TS(){bt.banners.forEach(n=>Mh(n[0],0,n[1],n[2],6.4,.85)),ts.filter(n=>n.no).forEach(n=>Mh(n.n,n.no,n.x+n.w/2,n.y+n.h/2,7.2,1.15)),Mh("Registration",0,bt.reg.x-1.1,bt.reg.y+bt.reg.h/2,4.8,.8),xs&&Mh(xs.sign[1]+": "+xs.sign[2],0,xs.sign[0][0],xs.sign[0][1],8.2,1.3)}function AS(){let n=ye.position.distanceTo(Ve),t=Qi(n/45,.9,2.4),e=ye.position.y<3;rf.forEach(i=>{let s=e?.5:t;i.scale.set(i.userData.base[0]*s,i.userData.base[1]*s,1)})}var ki,vr,Hn,ys,$i=null,On=null,Fi=null;function RS(){let n=new tn(1,1,1);ki=new Me(n,new ve({color:"#C84F00",transparent:!0,opacity:.16,depthWrite:!1})),vr=new jr(new na(n),new Ps({color:"#C84F00"})),ys=new jr(new na(n),new Ps({color:"#ffffff"})),Hn=new Vi;let t=new Me(new ea(.45,1.1,20),new Se({color:"#C84F00",emissive:"#7a2c00",roughness:.4}));t.rotation.x=Math.PI,Hn.add(t);let e=new Me(new jn(.5,20,14),t.material);e.position.y=.75,Hn.add(e),[ki,vr,ys,Hn].forEach(i=>{i.visible=!1,Nt.add(i)})}function qs(n,t,e,i,s,r){n.position.set(t+i/2,r/2,e+s/2),n.scale.set(i+.08,r,s+.08),n.visible=!0}function L0(){Dt("cap-t").textContent="Explore",Dt("cap-p").textContent=Hh?"Drag to turn, pinch to zoom, two fingers to move. Tap a booth for its details.":"Drag to turn, scroll to zoom, right-drag to move. Click a booth for its details."}function qo(n){if(On=n===On?null:n,$i&&(Nt.remove($i),$i.dispose(),$i=null),document.querySelectorAll("#chips button, #plegend button").forEach(s=>s.setAttribute("aria-pressed",s.dataset.k===On?"true":"false")),!On){Yo(),be==="explore"&&L0();return}let t=D0(On),e=Wn.filter(s=>t?s.pv===t:s.p===On);if(!Nt||Ia){Yo();return}$i=new rn(new tn(1,1,1),new ve({color:t?"#C84F00":en[On].color,transparent:!0,opacity:.3,depthWrite:!1}),e.length);let i=new oe;if(e.forEach((s,r)=>{i.makeScale(s.w-.1,3.4,s.h-.1),i.setPosition(s.x+s.w/2,1.7,s.y+s.h/2),$i.setMatrixAt(r,i)}),Nt.add($i),Yo(),be!=="plan"){if(gi("explore",!0),t){let s=e.map(u=>u.x+u.w/2),r=e.map(u=>u.y+u.h/2),a=Math.min(...s),o=Math.max(...s),c=Math.min(...r),l=Math.max(...r),h=Math.max(o-a,l-c);mi([(a+o)/2-4,14+h*.75,l+10+h*.45],[(a+o)/2,0,(c+l)/2])}else mi(bt.views.over[0],bt.views.over[1]);Dt("cap-t").textContent=t||"Every "+en[On].name,Dt("cap-p").textContent=(t?"Every booth in this area is highlighted. ":"Highlighted on the floor. ")+"Tap one to see where it is and how to apply."}}function D0(n){return n&&n.startsWith("pv:")?n.slice(3):""}var Wd=[...new Set(Wn.map(n=>n.pv))],an={built:!1,zoom:1,svg:null,moved:!1},fi=bt.plan.vb,xs=bt.hall3,CS={hall:["#1A237E","#fff"],stage:["#3949AB","#fff"],vip:["#b8902f","#fff"],meet:["#0E6F68","#fff"],govt:["#f6e7d3","#5a3200"],cafe:["#c9a77e","#3a2411"],service:["#c9ccd3","#2b2e35"],foyer:["#2f6b47","#fff"],room:["#d9cdb8","#3a2f1c"],plot:["#fbf3e8","#8a4a00"]};function N0(){if(an.built)return;an.built=!0;let n=(l,h,u,d,f,p)=>'<rect x="'+l+'" y="'+h+'" width="'+u+'" height="'+d+'" fill="'+f+'"'+(p||"")+"/>",t=(l,h,u,d,f,p)=>'<text x="'+l+'" y="'+h+'" font-size="'+d.toFixed(2)+'" fill="'+f+'" font-weight="700" text-anchor="middle" dominant-baseline="central"'+(p||"")+">"+Oe(u)+"</text>",e='<svg id="plansvg" xmlns="http://www.w3.org/2000/svg" viewBox="'+fi.join(" ")+'" role="group" aria-label="Floor plan of the exhibition. Tap a booth or a room for its details.">';e+='<polygon points="'+Le.floor.map(l=>l[0]+","+l[1]).join(" ")+'" style="fill:var(--pl-foyer)"/>',e+='<polygon points="'+bt.outline.map(l=>l[0]+","+l[1]).join(" ")+'" style="fill:var(--pl-floor);stroke:var(--pl-wall)" stroke-width=".4" stroke-linejoin="round"/>',e+='<text x="'+Le.label[0]+'" y="'+Le.label[1]+'" font-size="1.1" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Foyer</text>',ts.forEach(l=>{let h=CS[l.k]||["#d5d8e0","#14161b"],u=l.k==="plot",d=bt.halls[l.id];e+='<g class="pz" data-z="'+l.id+'" tabindex="0" role="button" aria-label="'+Oe(l.n)+'">'+n(l.x,l.y,l.w,l.h,h[0],' rx=".25" stroke="'+(u?"#c9a06a":"rgba(0,0,0,.25)")+'" stroke-width=".08"'+(u?' stroke-dasharray=".4 .25"':"")),d&&(e+=n(d.stage[0],d.stage[1],d.stage[2],d.stage[3],"rgba(255,255,255,.92)",' rx=".15"')+t(d.stage[0]+d.stage[2]/2,d.stage[1]+d.stage[3]/2,"Stage",.7,"#1A237E"));let f=l.x,p=l.y,y=l.w,m=l.h;if(d){let[_,x,C,A]=d.stage;if(A>=m*.5&&C<y*.5){let I=_-f,U=f+y-_-C;I>=U?y=I:(f=_+C,y=U)}else if(C>=y*.5&&A<m*.5){let I=x-p,U=p+m-x-A;I>=U?m=I:(p=x+A,m=U)}}let g=m>y*1.6,v=g?m:y,b=g?y:m,M=u?.8:Math.min(1.2,v*.9/(l.n.length*.56),b*.4),w=f+y/2,T=p+m/2+(l.k==="govt"?-5:0);M>=.34&&l.k!=="govt"&&(l.no&&(e+='<circle cx="'+w+'" cy="'+(T-1.45)+'" r=".85" fill="#C84F00"/>'+t(w,T-1.45,l.no,1.05,"#fff")),e+=t(w,T+(l.no?.15:0),l.n,M,h[1],g?' transform="rotate(-90 '+w+" "+T+')"':"")),e+="</g>"});let i=dn.GOV;if(i&&(e+=t(i.x+i.w/2,i.y+i.h/2,i.n,.78,"#5a3200",' pointer-events="none" paint-order="stroke" stroke="#fbf3e8" stroke-width=".22"')),bt.columns.forEach(l=>{e+=n(l[0],l[1],l[2]-l[0],l[3]-l[1],"#6f747d")}),Wn.forEach(l=>{let h=en[l.p],u=l.status==="confirmed",d=l.status==="held";e+='<g class="pb" data-b="'+l.c+'" data-k="'+l.p+'" tabindex="0" role="button" aria-label="'+Oe(l.c+", "+h.name+(u?", booked":l.h3?", Hall 3, booking opens in Phase 3":""))+'">'+n(l.x+.05,l.y+.05,l.w-.1,l.h-.1,u?"#a3a8b3":h.color,' rx=".12"'+(d?' stroke="#14161b" stroke-width=".1" stroke-dasharray=".3 .2"':"")+(l.h3?' fill-opacity=".72"':""))+t(l.x+l.w/2,l.y+l.h/2,l.c,l.p==="mega"?1.1:Math.min(l.w,l.h)<2?.36:.52,h.light||u?"#14161b":"#fff")+"</g>"}),bt.foyerDoors.forEach(l=>{let h=(l[0]+l[1])/2;e+='<path d="M'+(Fe-1.9)+" "+(h-.5)+"L"+(Fe-.5)+" "+h+"L"+(Fe-1.9)+" "+(h+.5)+'z" fill="#C84F00"/>'}),xs){bt.wallDoors.filter(p=>p[0]===0&&p[1]<-12&&p[3]-p[1]>4).forEach(p=>{let y=(p[1]+p[3])/2;e+='<path d="M-1.9 '+(y-.5)+"L-.5 "+y+"L-1.9 "+(y+.5)+'z" fill="#2E8B83"/>'});let[l,h]=xs.plan.t,[u,d]=xs.plan.h2,f=' style="fill:var(--pl-ink)"';e+='<g pointer-events="none"><text x="'+l+'" y="'+(h-2.6)+'" font-size="3.2" font-weight="800" text-anchor="middle"'+f+'>Hall 3</text><text x="'+l+'" y="'+(h+.6)+'" font-size="1.15" font-weight="700" text-anchor="middle"'+f+'>Booking opens in Phase 3,</text><text x="'+l+'" y="'+(h+2.2)+'" font-size="1.15" font-weight="700" text-anchor="middle"'+f+'>from 1 April 2027</text><text x="'+l+'" y="'+(h+4.6)+'" font-size=".95" text-anchor="middle"'+f+'>Entry from Foyer 3F</text><text x="'+u+'" y="'+d+'" font-size="3.2" font-weight="800" text-anchor="middle"'+f+'>Hall 2</text><text x="'+u+'" y="'+(d+2.8)+'" font-size="1.15" font-weight="700" text-anchor="middle"'+f+">Booking open now</text></g>"}Le.entry.forEach(l=>{e+='<text x="'+l[0]+'" y="'+l[1]+'" font-size=".95" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Entry</text>'}),e+="</svg>";let s=Dt("planin"),r=Dt("plan");s.innerHTML=e,an.svg=s.firstChild;let a=l=>{let h=l.closest&&l.closest("[data-b],[data-z]");h&&(h.dataset.b?Zs(Bi[h.dataset.b],!1):df(dn[h.dataset.z],!1))};s.addEventListener("click",l=>{an.moved||a(l.target)}),s.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),a(l.target))});let o=null;r.addEventListener("pointerdown",l=>{l.pointerType!=="mouse"||l.button||(o=[l.clientX,l.clientY,r.scrollLeft,r.scrollTop],an.moved=!1)}),r.addEventListener("pointermove",l=>{if(!o)return;let h=l.clientX-o[0],u=l.clientY-o[1];Math.abs(h)+Math.abs(u)>5&&(an.moved=!0),r.scrollLeft=o[2]-h,r.scrollTop=o[3]-u}),window.addEventListener("pointerup",()=>{o&&(o=null,setTimeout(()=>{an.moved=!1},0))}),r.addEventListener("wheel",l=>{!l.ctrlKey&&!l.metaKey||(l.preventDefault(),Ea(an.zoom*(l.deltaY<0?1.2:1/1.2),l))},{passive:!1}),Dt("pz-in").onclick=()=>Ea(an.zoom*1.5),Dt("pz-out").onclick=()=>Ea(an.zoom/1.5),Dt("pz-fit").onclick=()=>Ea(1),Dt("plegend").innerHTML=["pod","sbo","exp","inn","ent","acc","flag","mega"].concat(en.cst?["cst"]:[]).map(l=>'<button type="button" data-k="'+l+'" aria-pressed="'+(l===On)+'"><i style="background:'+en[l].color+'"></i>'+Oe(en[l].name)+"</button>").join(""),Dt("plegend").addEventListener("click",l=>{let h=l.target.closest("button");h&&qo(h.dataset.k)});let c=Math.min(r.clientWidth-20,(r.clientHeight-20)*fi[2]/fi[3]);Ea(bn?Qi((r.clientHeight-20)/(c*fi[3]/fi[2]),1,2.4):1),r.scrollLeft=0}function Ea(n,t){let e=Dt("plan"),i=an.svg;if(!i)return;n=Qi(n,1,7);let s=Math.max(200,Math.min(e.clientWidth-20,(e.clientHeight-20)*fi[2]/fi[3])),r=e.getBoundingClientRect(),a=t?t.clientX-r.left:e.clientWidth/2,o=t?t.clientY-r.top:e.clientHeight/2,c=i.getBoundingClientRect(),l=c.width?(a-(c.left-r.left))/c.width:.5,h=c.height?(o-(c.top-r.top))/c.height:.5;an.zoom=n,i.style.width=Math.round(s*n)+"px",i.style.height=Math.round(s*n*fi[3]/fi[2])+"px";let u=i.getBoundingClientRect();e.scrollLeft+=u.left-r.left+l*u.width-a,e.scrollTop+=u.top-r.top+h*u.height-o,Dt("pz-out").disabled=n<=1,Dt("pz-in").disabled=n>=7}function uf(n,t){if(!an.svg)return;Ea(Math.max(an.zoom,2.6));let e=Dt("plan"),i=an.svg.getBoundingClientRect(),s=e.getBoundingClientRect();e.scrollLeft+=i.left-s.left+(n-fi[0])/fi[2]*i.width-e.clientWidth/2,e.scrollTop+=i.top-s.top+(t-fi[1])/fi[3]*i.height-e.clientHeight/2}function La(){if(!an.svg||(an.svg.querySelectorAll(".on").forEach(t=>t.classList.remove("on")),!Fi))return;let n=an.svg.querySelector(Fi.type==="b"?'[data-b="'+Fi.b.c+'"]':'[data-z="'+Fi.z.id+'"]');n&&n.classList.add("on")}function Yo(){if(!an.svg)return;let n=D0(On);an.svg.querySelectorAll(".pb").forEach(t=>t.classList.toggle("dim",!!On&&(n?Bi[t.dataset.b].pv!==n:t.dataset.k!==On)))}var Ys={},tl=[],vi=null,PS=0;function U0(){vi=new xn(46,4/3,.1,300),tl=["pod","sbo","exp","inn","ent","acc","flag","mega"].map(n=>({k:n,b:cf(n)||Wn.find(t=>t.p===n)})).filter(n=>n.b)}function IS(){let n=tl.shift();if(!n)return;let t=Xd(n,560,420,.84);if(!t){tl=[];return}Ys[n.k]=t,document.querySelectorAll('img[data-smp="'+n.k+'"]').forEach(e=>{e.src=Ys[n.k]})}function Xd(n,t,e,i){if(vi||U0(),n.view)vi.position.set(n.view[0][0],n.view[0][1],n.view[0][2]),vi.lookAt(n.view[1][0],n.view[1][1],n.view[1][2]);else{let f=n.b,p=f.p==="mega",y=ii[f.fr],m=f.x+f.w/2,g=f.y+f.h/2,v=y[0]?f.h:f.w,b=[y[2],0,-y[0]],M=w=>w[0]>0?"E":w[0]<0?"W":w[2]>0?"S":"N";if(!f.op.includes(M(b))&&f.op.includes(M([-b[0],0,-b[2]]))&&(b=[-b[0],0,-b[2]]),p){let w=ii[f.isl?"W":f.fr];vi.position.set(Math.max(1,m+w[0]*7.2+w[2]*8),7.6,g+w[2]*7.2+Math.abs(w[0])*8),vi.lookAt(m,1.8,g)}else{let w=Math.max(4.4,v*1.5+1.7)*(n.dk||1);vi.position.set(m+y[0]*w*.87+b[0]*w*.5,3.15+v*.12,g+y[2]*w*.87+b[2]*w*.5),vi.lookAt(m,1.25,g)}}let s=t>ke.domElement.width,r=s?[ke.domElement.width,ke.domElement.height,ke.getPixelRatio()]:null;s&&(ke.setPixelRatio(1),ke.setSize(t,e,!1));let a=ke.domElement,o=a.width/a.height;vi.aspect=o,vi.fov=o>=4/3?46:2*Math.atan(Math.tan(23*Math.PI/180)*(4/3)/o)*180/Math.PI,vi.updateProjectionMatrix();let c=[ki,vr,Hn,ys,$i].concat(rf).filter(f=>f&&f.visible);c.forEach(f=>{f.visible=!1}),ke.render(Nt,vi),c.forEach(f=>{f.visible=!0});let[l,h]=Je(t,e),u=a.width,d=a.height;o>t/e?u=d*t/e:d=u*e/t,h.drawImage(a,(a.width-u)/2,(a.height-d)/2,u,d,0,0,t,e),s&&(ke.setPixelRatio(r[2]),ke.setSize(r[0]/r[2],r[1]/r[2],!1));try{return l.toDataURL("image/jpeg",i||.84)}catch{return""}}var ee={ctx:null,on:!1,out:null,bus:null,timer:0},De={timer:0,step:0,t0:0,bpm:96,mel:74,line:null,comp:null,phrase:!1},ba=[0,2,4,5,7,9,11],qd=[{r:38,ct:[38,41,45,48],v:[53,57,60,64],sc:ba,mt:[2,5,9,0,4]},{r:43,ct:[43,47,50,41],v:[53,57,59,64],sc:ba,mt:[7,11,2,5,4]},{r:36,ct:[36,40,43,47],v:[52,55,59,62],sc:ba,mt:[0,4,7,11,2]},{r:45,ct:[45,48,40,43],v:[55,59,60,64],sc:ba,mt:[9,0,4,7,11]},{r:38,ct:[38,41,45,48],v:[53,57,60,64],sc:ba,mt:[2,5,9,0,4]},{r:43,ct:[43,47,50,41],v:[53,57,59,64],sc:ba,mt:[7,11,2,5,4]},{r:40,ct:[40,43,47,50],v:[55,59,62,66],sc:[4,6,7,9,11,0,2],mt:[4,7,11,2,6]},{r:45,ct:[45,49,52,43],v:[55,58,61,65],sc:[9,10,1,2,4,5,7],mt:[9,1,7,10,5]}],LS=[[0,3],[1,4],[2,5],[0,4],[3,6],[1,5],[0,3,6]],F0=n=>440*Math.pow(2,(n-69)/12),kh=n=>n[Math.floor(Math.random()*n.length)];function DS(){let n=ee.ctx;if(ee.jz)return;let t=n.createDynamicsCompressor();t.threshold.value=-18,t.ratio.value=3,t.attack.value=.01,t.release.value=.25;let e=ee.jz=n.createGain();e.gain.value=.9,e.connect(t),t.connect(ee.out);let i=ee.room=n.createGain(),s=n.createDelay(1),r=n.createGain();s.delayTime.value=.17,r.gain.value=.2,i.gain.value=.22,i.connect(s),s.connect(r),r.connect(s),s.connect(e);let a=n.createBuffer(1,n.sampleRate,n.sampleRate),o=a.getChannelData(0);for(let c=0;c<o.length;c++)o[c]=Math.random()*2-1;De.noise=a}function Vo(n,t,e,i,s,r,a){let o=ee.ctx,c=o.createBufferSource(),l=o.createBiquadFilter(),h=o.createGain();c.buffer=De.noise,l.type=i,l.frequency.value=s,l.Q.value=r||.7,h.gain.setValueAtTime(0,n),h.gain.linearRampToValueAtTime(e,n+(a||.003)),h.gain.exponentialRampToValueAtTime(.001,n+t),c.connect(l),l.connect(h),h.connect(ee.jz),c.start(n,Math.random()*.5),c.stop(n+t+.02)}function NS(n,t,e){let i=ee.ctx,s=i.createOscillator(),r=i.createOscillator(),a=i.createBiquadFilter(),o=i.createGain();s.type="sine",r.type="triangle",s.frequency.value=r.frequency.value=F0(t),r.detune.value=3,a.type="lowpass",a.frequency.value=900;let c=i.createGain();c.gain.value=.55,o.gain.setValueAtTime(0,n),o.gain.linearRampToValueAtTime(.3,n+.008),o.gain.exponentialRampToValueAtTime(.09,n+.18),o.gain.exponentialRampToValueAtTime(.001,n+e),s.connect(a),r.connect(c),c.connect(a),a.connect(o),o.connect(ee.jz),s.start(n),r.start(n),s.stop(n+e+.05),r.stop(n+e+.05)}function s0(n,t,e,i){let s=ee.ctx,r=F0(t),a=s.createOscillator(),o=s.createOscillator(),c=s.createGain(),l=s.createGain();a.type="sine",a.frequency.value=r,o.type="sine",o.frequency.value=r,c.gain.setValueAtTime(r*1.6,n),c.gain.exponentialRampToValueAtTime(r*.08,n+.35),o.connect(c),c.connect(a.frequency);let h=Math.min(.5,e);l.gain.setValueAtTime(0,n),l.gain.linearRampToValueAtTime(i,n+.006),l.gain.exponentialRampToValueAtTime(i*.35,n+h),e>h&&l.gain.setValueAtTime(i*.35,n+e),l.gain.exponentialRampToValueAtTime(.001,n+e+.3),a.connect(l),l.connect(ee.jz),l.connect(ee.room),a.start(n),o.start(n),a.stop(n+e+.35),o.stop(n+e+.35)}function US(n){let t=qd[n%8],e=qd[(n+1)%8].r,i=kh(t.ct.slice(1)),s=kh(t.ct.filter(a=>a!==i)),r=e+(Math.random()<.5?1:-1);return r===s&&(r=e+7>50?e-5:e+7),[t.r,i,s,r].map(a=>a<33?a+12:a>52?a-12:a)}function FS(n,t){let e=t?n.mt:n.sc,i=[];for(let o=67;o<=81;o++)e.includes((o%12+12)%12)&&i.push(o);let s=i.filter(o=>o!==De.mel&&Math.abs(o-De.mel)<=(t?4:3)),r=De.mel>77?-1:De.mel<70?1:0,a=s.filter(o=>!r||Math.sign(o-De.mel)===r);return De.mel=kh(a.length?a:s.length?s:i),De.mel}function OS(n,t){let e=n%8,i=Math.floor(n/8),s=qd[i%8],r=60/De.bpm,a=e%2===0;if(e===0){De.line=US(i),De.comp=kh(LS);let o=Math.floor(i/8);De.phrase=o>0&&i%4<2==(o%2===1)}if(a&&NS(t,De.line[e/2],r*.95),a&&Vo(t,.55,e===2||e===6?.075:.058,"bandpass",7600,1.6),(e===3||e===7)&&Vo(t,.3,.045,"bandpass",7600,1.6),(e===2||e===6)&&(Vo(t,.06,.045,"highpass",7e3),Vo(t,.22,.03,"bandpass",2200,.6,.03)),!a&&Math.random()<.12&&Vo(t,.12,.014,"bandpass",1900,.7),De.comp.includes(e)&&s.v.forEach((o,c)=>s0(t+c*.008,o,a?r*.8:r*.3,.05)),De.phrase&&Math.random()<(a?.72:.6)){let o=i%2===1&&e>=4;o&&e>4||s0(t,FS(s,a),o?r*1.4:a?r*.5:r*.28,.09)}}function Nd(n){return De.t0+Math.floor(n/2)*60/De.bpm+(n%2?.64*60/De.bpm:0)}function r0(){let n=ee.ctx;if(!(!n||n.state!=="running")){for(;Nd(De.step)<n.currentTime;)De.step++;for(;Nd(De.step)<n.currentTime+.3;)OS(De.step,Nd(De.step)),De.step++}}function BS(){DS(),De.step=0,De.t0=ee.ctx.currentTime+.1,De.mel=74,clearInterval(De.timer),De.timer=setInterval(r0,25),r0()}var Rn={noise:null,timer:0,step:0,next:0},kS=[110,87.31,130.81,98],a0=[[220,261.63,329.63],[174.61,220,261.63],[196,261.63,329.63],[196,246.94,293.66]],o0=[0,3,6,8,11,14];function zS(){let n=ee.ctx;if(ee.dj)return;let t=n.createDynamicsCompressor();t.threshold.value=-16,t.ratio.value=4,t.attack.value=.004,t.release.value=.2;let e=ee.dj=n.createGain();e.gain.value=.8,e.connect(t),t.connect(ee.out);let i=ee.pad=n.createGain(),s=n.createBiquadFilter();i.gain.value=1,s.type="lowpass",s.frequency.value=1400,s.Q.value=.6,i.connect(s),s.connect(e);let r=n.createDelay(1),a=n.createGain(),o=ee.echo=n.createGain();r.delayTime.value=60/Xe.bpm*.75,a.gain.value=.3,o.gain.value=.5,o.connect(r),r.connect(a),a.connect(r),r.connect(e);let c=n.createBuffer(1,n.sampleRate,n.sampleRate),l=c.getChannelData(0);for(let h=0;h<l.length;h++)l[h]=Math.random()*2-1;Rn.noise=c}function HS(n){let t=ee.ctx,e=t.createOscillator(),i=t.createGain();e.frequency.setValueAtTime(150,n),e.frequency.exponentialRampToValueAtTime(46,n+.12),i.gain.setValueAtTime(.9,n),i.gain.exponentialRampToValueAtTime(.001,n+.36),e.connect(i),i.connect(ee.dj),e.start(n),e.stop(n+.4)}function Sh(n,t,e,i,s,r){let a=ee.ctx,o=a.createBufferSource(),c=a.createBiquadFilter(),l=a.createGain();o.buffer=Rn.noise,c.type=i,c.frequency.value=s,c.Q.value=r||.7,l.gain.setValueAtTime(e,n),l.gain.exponentialRampToValueAtTime(.001,n+t),o.connect(c),c.connect(l),l.connect(ee.dj),o.start(n,Math.random()*.5),o.stop(n+t+.02)}function Ud(n,t,e,i,s,r,a){let o=ee.ctx,c=o.createOscillator(),l=o.createGain();c.type=s,c.frequency.value=t,l.gain.setValueAtTime(0,n),l.gain.linearRampToValueAtTime(i,n+.01),l.gain.exponentialRampToValueAtTime(.001,n+e);let h=c;if(a){let u=o.createBiquadFilter();u.type="lowpass",u.frequency.value=a,c.connect(u),h=u}h.connect(l),l.connect(r||ee.dj),c.start(n),c.stop(n+e+.05)}function GS(n,t){let e=n%16,i=Math.floor(n/16),s=i%32,r=i%4,a=60/Xe.bpm,o=s<24||s>=28,c=s>=4,l=s>=16;if(o&&e%4===0&&HS(t),c&&o&&(e===4||e===12)&&(Sh(t,.16,.32,"bandpass",1400,.9),Sh(t+.012,.12,.2,"bandpass",1700,.9)),e%4===2?Sh(t,.13,s<24||s>=28?.09:.05,"highpass",6500):e%2===1&&Sh(t,.035,.045,"highpass",8500),o&&e%4===2&&Ud(t,kS[r],.2,.2,"sawtooth",null,520),c&&e===0&&a0[r].forEach(h=>[-6,6].forEach(u=>{let d=ee.ctx,f=d.createOscillator(),p=d.createGain();f.type="sawtooth",f.frequency.value=h,f.detune.value=u,p.gain.setValueAtTime(0,t),p.gain.linearRampToValueAtTime(.028,t+.25),p.gain.setValueAtTime(.028,t+a*3.6),p.gain.linearRampToValueAtTime(0,t+a*4),f.connect(p),p.connect(ee.pad),f.start(t),f.stop(t+a*4+.05)})),c&&o&&e%4===0){let h=ee.pad.gain;h.setValueAtTime(.25,t),h.linearRampToValueAtTime(1,t+a*.55)}if(l&&o0.includes(e)){let h=a0[r],u=h[(o0.indexOf(e)+i)%h.length]*2;Ud(t,u,.16,.05,"triangle",ee.echo),Ud(t,u,.16,.04,"triangle")}}function l0(){let n=ee.ctx,t=60/Xe.bpm/4;if(!(!n||n.state!=="running")){for(;Rn.next<n.currentTime;)Rn.next+=t,Rn.step++;for(;Rn.next<n.currentTime+.12;)GS(Rn.step,Rn.next),Rn.step++,Rn.next+=t}}function VS(){zS(),Rn.step=0,Rn.next=ee.ctx.currentTime+.1,ee.t0=Rn.next,clearInterval(Rn.timer),Rn.timer=setInterval(l0,25),l0()}function WS(n){let t=window.AudioContext||window.webkitAudioContext,e=Dt("snd");if(!t){e.hidden=!0;return}if(n&&!ee.ctx){let r=ee.ctx=new t,a=ee.out=r.createGain(),o=ee.bus=r.createBiquadFilter(),c=r.createDelay(1),l=r.createGain();a.gain.value=0,o.type="lowpass",o.frequency.value=1300,o.Q.value=.3,c.delayTime.value=.42,l.gain.value=.3,o.connect(a),o.connect(c),c.connect(l),l.connect(c),c.connect(a),a.connect(r.destination)}if(ee.on=n,clearInterval(De.timer),clearInterval(Rn.timer),e.setAttribute("aria-pressed",n?"true":"false"),e.textContent=(Ae?"DJ music ":"Music ")+(n?"on":"off"),!ee.ctx)return;let i=ee.out.gain,s=ee.ctx.currentTime;i.cancelScheduledValues(s),i.setValueAtTime(i.value,s),n?(Gn("music"),ee.ctx.resume(),i.linearRampToValueAtTime(Ae?.55:.7,s+(Ae?.4:1.2)),Ae?VS():BS()):(i.linearRampToValueAtTime(0,s+.6),setTimeout(()=>{ee.on||ee.ctx.suspend()},900))}Dt("snd").onclick=()=>WS(!ee.on);document.addEventListener("visibilitychange",()=>{ee.on&&ee.ctx&&(document.hidden?ee.ctx.suspend():ee.ctx.resume())});var Gh=Dt("panel"),Vh=Dt("pbody"),Zo={pod:"startup-pod",sbo:"startup-booth",exp:"explorer-booth",inn:"innovator-booth",ent:"enterprise-booth",acc:"accelerator-booth",flag:"flagship-pavilion",mega:"mega-pavilion"};function c0(n){return Zo[n.p]?Jd+"/images/booths/"+Zo[n.p]+"-2d.svg":""}function XS(n){return Jd+"/delhi-exhibit?booth="+encodeURIComponent(en[n.p].name)+"&source=3d#apply"}function O0(n){return n.o===4?"Island, open on all 4 sides":n.o===3?"Open on 3 sides":n.o===2?"Corner, open on 2 sides":"Open on 1 side"}function Zs(n,t){Fi&&Fi.type==="b"&&Fi.b===n||(Gn("booth"),Gn("booth_"+n.p)),Fi={type:"b",b:n};let e=en[n.p],i=n.status==="confirmed",s=n.status==="held";if(n.h3)return qS(n,t,e);let r=i?"Booked"+(n.company?" by "+n.company:""):s?"Not available just now":"Available";Vh.innerHTML='<div class="p-code">'+Oe(n.c)+'</div><div class="p-kind"><i style="background:'+e.color+'"></i>'+Oe(e.name)+"</div>"+(Ys[n.p]?'<img class="p-img" data-smp="'+n.p+'" width="560" height="420" alt="A sample '+Oe(e.name)+' as built in the 3D model" src="'+Ys[n.p]+'">':"")+"<dl><dt>Size</dt><dd>"+Kd(...$d(n))+"</dd><dt>Frontage</dt><dd>"+O0(n)+"</dd><dt>Area</dt><dd>"+Oe(n.pv)+"</dd><dt>Includes</dt><dd>"+(e.kit?Oe(e.kit)+", ":"")+e.passes+" exhibitor pass"+(e.passes>1?"es":"")+(e.tk?", "+Oe(e.tk):e.talk?", a "+e.talk+"-minute Innovation Talk":"")+"</dd>"+(m0?"<dt>Price</dt><dd>"+_0(e.price)+" + GST</dd>":"")+'<dt>Status</dt><dd class="'+(i||s?"st-x":"st-ok")+'">'+Oe(r)+"</dd></dl>"+(n.col?'<p class="p-note">A 1.2 m column stands at the back of this booth.</p>':"")+(c0(n)?'<p class="p-note"><a target="_blank" rel="noopener" href="'+Oe(c0(n))+'">See the plan with sizes</a></p>':"")+(i?"":'<a class="btn" target="_blank" rel="noopener" href="'+Oe(XS(n))+'">Apply for this size</a>')+'<div class="p-row">'+(Ia?"":'<button type="button" id="p-walk">'+(be==="plan"?"See it in 3D":"Walk to it")+"</button>")+`<button type="button" id="p-copy">Copy link</button></div><p class="p-hint">You book a booth size. Booth numbers and places are fixed with the venue's final layout and can change until then. We review every application and reply within 2 working days.</p>`,Gh.hidden=!1,Dt("p-walk")&&(Dt("p-walk").onclick=()=>{be==="plan"?(gi("explore",!0,!0),zh(n),Zs(n,!1)):pf(n)}),Dt("p-copy").onclick=a=>ff(n.c,a.currentTarget),ki&&(qs(ki,n.x,n.y,n.w,n.h,3.1),qs(vr,n.x,n.y,n.w,n.h,3.1),Hn.visible=!0,Hn.position.set(n.x+n.w/2,n.p==="mega"?6.6:4.4,n.y+n.h/2)),Wh(n.c),La(),t&&(be==="plan"?uf(n.x+n.w/2,n.y+n.h/2):zh(n))}function qS(n,t,e){let i=n.w*n.h,s=n.ps||e.passes,r=n.tk||e.talk,a=n.p==="cst"?"undecided":encodeURIComponent(e.name);Vh.innerHTML='<div class="p-code">'+Oe(n.c)+'</div><div class="p-kind"><i style="background:'+e.color+'"></i>'+Oe(e.name)+", Hall 3</div>"+(n.p!=="cst"&&Ys[n.p]?'<img class="p-img" data-smp="'+n.p+'" width="560" height="420" alt="A sample '+Oe(e.name)+' as built in the 3D model" src="'+Ys[n.p]+'">':"")+"<dl><dt>Size</dt><dd>"+Kd(...$d(n))+"</dd><dt>Frontage</dt><dd>"+O0(n)+"</dd><dt>Area</dt><dd>"+Oe(n.pv)+"</dd><dt>Includes</dt><dd>"+(e.kit?Oe(e.kit)+", ":"")+s+" exhibitor passes"+(r?", a "+r+"-minute Innovation Talk":"")+"</dd><dt>Status</dt><dd>Booking opens in Phase 3, from 1 April 2027</dd></dl>"+(n.p==="cst"?'<p class="p-note">A custom stand is priced by its area. Stands side by side can be joined into one.</p>':"")+(n.col?'<p class="p-note">A 1.2 m column stands at the back of this stand.</p>':"")+'<a class="btn" target="_blank" rel="noopener" href="'+Oe(Jd+"/delhi-exhibit?booth="+a+"&source=3d-hall3#apply")+'">'+(n.p==="cst"?"Book a booth in Hall 2 now":"Book this size in Hall 2 now")+'</a><div class="p-row">'+(Ia?"":'<button type="button" id="p-walk">'+(be==="plan"?"See it in 3D":"Walk to it")+"</button>")+'<button type="button" id="p-copy">Copy link</button></div><p class="p-hint">Hall 3 opens through the partition from Hall 2, so the two halls are one floor. Its booths and stands are booked from Phase 3, once Hall 2 is filling. Every size in Hall 2 can be booked today.</p>',Gh.hidden=!1,Dt("p-walk")&&(Dt("p-walk").onclick=()=>{be==="plan"?(gi("explore",!0,!0),zh(n),Zs(n,!1)):pf(n)}),Dt("p-copy").onclick=o=>ff(n.c,o.currentTarget),ki&&(qs(ki,n.x,n.y,n.w,n.h,3.1),qs(vr,n.x,n.y,n.w,n.h,3.1),Hn.visible=!0,Hn.position.set(n.x+n.w/2,4.4,n.y+n.h/2)),Wh(n.c),La(),t&&(be==="plan"?uf(n.x+n.w/2,n.y+n.h/2):zh(n))}function df(n,t){Fi={type:"z",z:n},Vh.innerHTML='<div class="p-code">'+Oe(n.n)+'</div><div class="p-kind">'+(n.no?'<b class="no">'+n.no+"</b>Conference hall "+n.no+" of 4":"")+(n.cap?(n.no?", ":"")+Oe(n.cap):"")+"</div><dl><dt>Size</dt><dd>"+Kd(...w1(n))+"</dd></dl><p>"+Oe(n.d)+'</p><div class="p-row"><button type="button" id="p-copy">Copy link</button></div>',Gh.hidden=!1,Dt("p-copy").onclick=e=>ff(n.id,e.currentTarget),ki&&(qs(ki,n.x,n.y,n.w,n.h,n.k==="hall"?4.2:3.3),qs(vr,n.x,n.y,n.w,n.h,n.k==="hall"?4.2:3.3),Hn.visible=!1),Wh(n.id),La(),t&&be==="plan"?uf(n.x+n.w/2,n.y+n.h/2):t&&mi([n.x+n.w/2,16,n.y+n.h+12],[n.x+n.w/2,0,n.y+n.h/2])}function B0(){Gh.hidden=!0,Fi=null,ki&&(ki.visible=vr.visible=Hn.visible=!1),Wh(""),La()}document.addEventListener("click",n=>{let t=n.target.closest&&n.target.closest('a[href*="delhi-exhibit"]');t&&(Gn(Vh.contains(t)?"apply":"apply_page"),nl())});Dt("pclose").onclick=B0;function Wh(n){try{history.replaceState(null,"",n?"#"+n:location.pathname+location.search)}catch{}}async function ff(n,t){let e=(el?location.origin+location.pathname:location.href.split("#")[0])+"#"+n;try{await navigator.clipboard.writeText(e),t.textContent="Link copied",Gn("copy")}catch{t.textContent="Copy failed"}setTimeout(()=>{t.textContent="Copy link"},2200)}var be="tour",Bn=null,Mn={yaw:0,pitch:0},YS=n=>n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2;function mi(n,t,e,i){let s=ye.position.clone(),r=Ve.clone(),a=new L(...n),o=new L(...t),c=s.distanceTo(a);if(ln||c<.05){ye.position.copy(a),Ve.copy(o),ye.lookAt(Ve),e&&e();return}let l=s.clone().lerp(a,.5);Math.min(s.y,a.y)<5&&c>12&&(l.y=Math.max(l.y,Math.min(32,9+c*.3))),Bn={c:new sa([s,l,a]),a:r,b:o,s:performance.now(),d:i||Qi(c/13,1.6,5)*1e3,done:e},kn.enabled=!1}function ZS(n){if(!Bn)return;let t=Qi((n-Bn.s)/Bn.d,0,1),e=YS(t);if(ye.position.copy(Bn.c.getPoint(e)),Ve.lerpVectors(Bn.a,Bn.b,e),ye.lookAt(Ve),t>=1){let i=Bn;Bn=null,be==="explore"&&(kn.target.copy(Ve),kn.enabled=!0),be==="walk"&&k0(),i.done&&i.done()}}function k0(){let n=Ve.clone().sub(ye.position);Mn.yaw=Math.atan2(n.z,n.x),Mn.pitch=Math.atan2(n.y,Math.hypot(n.x,n.z))}var Ws=[{t:"Delhi 2027 at Bharat Mandapam",p:"Halls 2 and 3 on the first floor, opened into one floor: booths of every size, four conference halls, a VIP Lounge with its own meeting room, a caf\xE9, and an open Innovation Stage in Hall 3. 28 and 29 July 2027.",c:[6,60,100],g:[30,0,35]},{t:"Registration in the foyer",p:"The registration counters face the doors into the hall. Visitors collect their badges here, and volunteers scan each pass at the doors.",c:[-3.4,3.4,42],g:[-14,1.4,30]},{t:"Mega Pavilions on the entrance avenue",p:"The first thing visitors see through the doors: Mega Pavilions, 7.7 \xD7 7 m, open on all four sides.",c:[1.2,Pa,21.2],g:[9.5,1.9,24.2]},{t:"Government AI Showcase",p:"Government pavilions face the foyer doors, on the path of everyone who walks in.",c:[.6,9,40],g:[10,0,38]},{t:"The cross avenues",p:"Two cross avenues run the width of the hall. The caf\xE9 opens onto both, and the main hall\u2019s doors are a few steps from the upper one.",c:[38.5,Pa,2.5],g:[38.5,1.7,40]},{t:"Homi J. Bhabha Hall",p:"Conference hall 1, the main hall: keynotes and panels on an 8.5 m stage with an LED wall.",c:[36,15,38.75],g:[53,0,38.75]},{t:"Kalam, Raman and Aryabhata",p:"Conference halls 2, 3 and 4 each have a block of their own, away from the main hall and from each other, so no session hears another. Kalam is at the top of the hall; Raman and Aryabhata are between the cross avenues.",c:[41,14,11],g:[58,0,24]},{t:"VIP Lounge",p:"For VIP Pass holders, hosted buyers and speakers, and where they hold their meetings. Across the top aisle from the lift lobby.",c:[44,12,66],g:[56,0,54]},{t:"The meeting room",p:"It opens off the VIP Lounge: numbered tables of four for the meetings booked in the app.",c:[40,9,62],g:[47,0,54]},{t:"Caf\xE9 and networking",p:"Breakfast, lunch, tea and standing networking in the middle of the hall, between the two cross avenues.",c:[15,10,48],g:[29.5,0,38]},{t:"Startup Pavilion",p:"Two ways in for a startup: a walled Startup Booth, 1.5 \xD7 1.5 m, or an open Startup Pod with a branded panel, a screen, a desk and two stools.",c:[16.5,7,12.5],g:[27,0,23.5]},{t:"Global Pavilion",p:"Rows of booths for companies and delegations from outside India, round Aryabhata Theatre and beside the Startup Pavilion.",c:[27,14,-5],g:[27,0,11]},{t:"Generative AI & Agents",p:"Accelerator, Flagship, Innovator and Explorer booths round Raman Theatre, between the caf\xE9 and the far wall.",c:[27,13,74],g:[27,0,54]},{t:"Cloud, Compute & Chips",p:"Booths for infrastructure, cloud and chip companies, below Kalam Theatre on the conference side of the hall.",c:[50,14,-5],g:[50,0,11]},{t:"Hall 3, through the partition",p:"The partition between the halls is opened, so Hall 3 is part of the same floor: large custom stands, an open Innovation Stage and a coffee point. Its booths and stands open for booking in Phase 3, from 1 April 2027.",c:[-6,48,-36],g:[36,0,-35]},{t:"Choose your booth size",p:"Tap any booth to see its size, what it includes and how to apply. Or walk the floor yourself.",c:[8,72,100],g:[30,0,35]}];Ae&&Ws.splice(0,Ws.length,...SS);var ue={i:0,playing:!ln,until:1/0,arrived:0,base:null};function Mr(n,t){ue.i=Qi(n,0,Ws.length-1);let e=Ws[ue.i];Dt("cap-n").textContent=ue.i+1+" / "+Ws.length,Dt("cap-t").textContent=e.t,Dt("cap-p").textContent=e.p,ue.until=1/0,ue.base=null,ji.hidden=!0,ys&&(ys.visible=!1);let i=()=>{ue.arrived=performance.now(),ue.until=ue.arrived+(ue.i===0?5200:6800),ue.base=ye.position.clone()};t?(ye.position.set(...e.c),Ve.set(...e.g),ye.lookAt(Ve),i()):mi(e.c,e.g,i),Js()}function JS(n){if(!(Bn||!ue.base)){if(!ln){let t=Math.sin((n-ue.arrived)/5200)*.06,e=ue.base.clone().sub(Ve);e.applyAxisAngle(new L(0,1,0),t),ye.position.copy(Ve).add(e),ye.lookAt(Ve)}ue.playing&&n>ue.until&&(ue.i<Ws.length-1?Mr(ue.i+1):(ue.playing=!1,Js(),Gn("tour_end")))}}function Js(){let n=Dt("cap-play");n.textContent=ue.playing?"Pause":ue.i>=Ws.length-1?"Replay":"Play",n.setAttribute("aria-pressed",ue.playing?"true":"false")}function gi(n,t,e){if(n===be&&!t)return;let i=be;if(be=n,["tour","explore","walk","plan"].forEach(s=>Dt("m-"+s).setAttribute("aria-pressed",s===n?"true":"false")),on.dataset.mode=n,["plan","ptools","plegend"].forEach(s=>{Dt(s).hidden=n!=="plan"}),n==="plan"){kn&&(kn.enabled=!1),ue.playing=!1,ue.base=null,Js(),ji.hidden=!0,N0(),La(),Yo();return}if(kn.enabled=n==="explore"&&!Bn,n!=="tour"&&(ue.playing=!1,ue.base=null,Js()),n==="tour"){Dt("cap").classList.remove("hint"),ue.playing=!ln,Mr(ue.i);return}if(Dt("cap").classList.add("hint"),n==="explore"&&(Dt("cap-n").textContent="",t||L0(),kn.target.copy(Ve),ye.position.y<4&&!e&&mi([Ve.x-10,22,Ve.z+18],[Ve.x,0,Ve.z])),n==="walk"){Dt("cap-n").textContent="",Dt("cap-t").textContent="Walk",Dt("cap-p").textContent=Hh?"Drag to look around. Tap the floor to walk there. Tap a booth for its details.":"Drag to look around. Click the floor to walk there, or use the arrow keys or W A S D.";let s=Ve.x,r=Ve.z;if(ye.position.y>3){if(Ra(s,r)){let a=ye.position.clone().sub(Ve);a.y=0,a.setLength(4);let o=s+a.x,c=r+a.z;if(Ra(o,c)){mi([o,Pa,c],[s,1.5,r]);return}}Ae?mi(bt.eve.walk[0],bt.eve.walk[1]):mi(bt.views.walk[0],bt.views.walk[1])}else k0()}}["tour","explore","walk","plan"].forEach(n=>{Dt("m-"+n).onclick=()=>{n!==be&&Gn("mode_"+n),gi(n)}});(()=>{let n=Dt("cap"),t=Dt("cap-min"),e="floorCapMin",i=r=>{n.classList.toggle("min",r),t.textContent=r?"Show text":"Hide text",t.setAttribute("aria-expanded",r?"false":"true");try{localStorage.setItem(e,r?"1":"0")}catch{}},s=!1;try{s=localStorage.getItem(e)==="1"}catch{}i(s),t.onclick=()=>i(!n.classList.contains("min"))})();Dt("cap-prev").onclick=()=>{be!=="tour"&&gi("tour"),ue.playing=!1,Mr(ue.i-1)};Dt("cap-next").onclick=()=>{be!=="tour"&&gi("tour"),ue.playing=!1,Mr(ue.i+1)};Dt("cap-play").onclick=()=>{if(be!=="tour"){gi("tour");return}if(!ue.playing&&ue.i>=Ws.length-1){ue.playing=!0,Mr(0);return}ue.playing=!ue.playing,ue.playing&&(ue.until=performance.now()+600),Js()};function zh(n){(be==="tour"||be==="plan")&&gi("explore",!0,!0);let t=ii[n.fr==="S"&&n.p==="mega"&&n.isl?"W":n.fr],e=n.x+n.w/2,i=n.y+n.h/2;if(be==="walk"){pf(n);return}mi([e+t[0]*9+t[2]*3,8.5,i+t[2]*9+t[0]*3],[e,.8,i])}function pf(n){let t=n.p==="mega"&&n.isl?"W":n.fr,e=ii[t],[i,s]=xr(n,t),r=i+e[0]*2.6,a=s+e[2]*2.6;for(let o=0;o<6&&!Ra(r,a);o++)r+=e[0]*.5,a+=e[2]*.5;be!=="walk"&&gi("walk",!0),mi([r,Pa,a],[n.x+n.w/2,1.5,n.y+n.h/2])}var Mi=new Set,Hs=null;addEventListener("keydown",n=>{if(n.target.closest&&n.target.closest("input,textarea"))return;if(n.key==="Escape"){B0();return}if(be!=="walk")return;let t=n.key.toLowerCase();["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(t)&&(Mi.add(t),t.startsWith("arrow")&&n.preventDefault(),Hs=null)});addEventListener("keyup",n=>Mi.delete(n.key.toLowerCase()));addEventListener("blur",()=>Mi.clear());function h0(n,t){let e=ye.position;return Ra(n,t)?(e.x=n,e.z=t,!0):Ra(n,e.z)?(e.x=n,!0):Ra(e.x,t)?(e.z=t,!0):!1}function KS(n){let t=[Math.cos(Mn.yaw),Math.sin(Mn.yaw)],e=[-Math.sin(Mn.yaw),Math.cos(Mn.yaw)],i=0,s=0;(Mi.has("w")||Mi.has("arrowup"))&&(i+=t[0],s+=t[1]),(Mi.has("s")||Mi.has("arrowdown"))&&(i-=t[0],s-=t[1]),Mi.has("d")&&(i+=e[0],s+=e[1]),Mi.has("a")&&(i-=e[0],s-=e[1]),Mi.has("arrowleft")&&(Mn.yaw-=1.8*n),Mi.has("arrowright")&&(Mn.yaw+=1.8*n);let r=Mi.has("shift")?6:3;if(i||s){let o=Math.hypot(i,s);h0(ye.position.x+i/o*r*n,ye.position.z+s/o*r*n)}else if(Hs){let o=Hs[0]-ye.position.x,c=Hs[1]-ye.position.z,l=Math.hypot(o,c);if(l<.25)Hs=null;else{let h=Math.min(l,4*n);h0(ye.position.x+o/l*h,ye.position.z+c/l*h)||(Hs=null);let u=Math.atan2(c,o)-Mn.yaw;u=Math.atan2(Math.sin(u),Math.cos(u)),Mn.yaw+=u*Math.min(1,n*3)}}ye.position.y=Pa;let a=Math.cos(Mn.pitch);Ve.set(ye.position.x+Math.cos(Mn.yaw)*a*5,Pa+Math.sin(Mn.pitch)*5,ye.position.z+Math.sin(Mn.yaw)*a*5),ye.lookAt(Ve)}var u0=new Ro,d0=new dt,Ni=null,Yd=!1,z0=null,ji=Dt("tip");function Zd(n,t){let e=ke.domElement.getBoundingClientRect();return d0.set((n-e.left)/e.width*2-1,-((t-e.top)/e.height)*2+1),u0.setFromCamera(d0,ye),u0.intersectObjects([...ef,...nf,...sf],!1)[0]||null}function H0(n){return n?ef.includes(n.object)?{b:Wn[n.instanceId]}:nf.includes(n.object)?{z:n.object.userData.list[n.instanceId]}:{p:n.point}:null}var Ch=()=>ke.domElement;function $S(n){Ni={x:n.clientX,y:n.clientY,t:performance.now(),yaw:Mn.yaw,pitch:Mn.pitch,moved:!1},be==="walk"&&Ch().setPointerCapture(n.pointerId)}function jS(n){if(Ni){let t=n.clientX-Ni.x,e=n.clientY-Ni.y;Math.hypot(t,e)>6&&(Ni.moved=!0),be==="walk"&&Ni.moved&&!Bn&&(Mn.yaw=Ni.yaw-t*.0045,Mn.pitch=Qi(Ni.pitch+e*.0035,-1.1,.9),Hs=null);return}Hh||(z0=n,Yd||(Yd=!0,requestAnimationFrame(QS)))}function QS(){Yd=!1;let n=z0;if(!n)return;let t=H0(Zd(n.clientX,n.clientY)),e=on.getBoundingClientRect();if(t&&t.b){let i=t.b;qs(ys,i.x,i.y,i.w,i.h,3),ji.hidden=!1,ji.textContent=i.c+" \xB7 "+en[i.p].name+(i.status==="confirmed"?" \xB7 Booked":""),ji.style.transform=`translate(${n.clientX-e.left+14}px, ${n.clientY-e.top+14}px)`,Ch().style.cursor="pointer"}else if(t&&t.z){let i=t.z;qs(ys,i.x,i.y,i.w,i.h,i.k==="hall"?4.1:3.2),ji.hidden=!1,ji.textContent=i.n,ji.style.transform=`translate(${n.clientX-e.left+14}px, ${n.clientY-e.top+14}px)`,Ch().style.cursor="pointer"}else ys.visible=!1,ji.hidden=!0,Ch().style.cursor=be==="walk"?"crosshair":""}function tb(n){let t=Ni;if(Ni=null,!t||t.moved||performance.now()-t.t>600)return;let e=H0(Zd(n.clientX,n.clientY));if(e){if(e.b){be==="tour"&&(ue.playing=!1,Js()),Zs(e.b,!1);return}if(e.z&&be!=="walk"){be==="tour"&&(ue.playing=!1,Js()),df(e.z,!1);return}if(be==="walk"&&(e.p||e.z)){let i=e.p||Zd(n.clientX,n.clientY).point;Hs=[i.x,i.z]}}}function G0(){let n=["pod","sbo","exp","inn","ent","acc","flag","mega"];Dt("chips").innerHTML=n.map(t=>{let e=en[t];return'<button type="button" data-k="'+t+'" aria-pressed="false"><img data-smp="'+t+'" width="560" height="420" alt="A sample '+Oe(e.name)+' as built in the 3D model" src="'+(Ys[t]||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==")+'"><i style="background:'+e.color+'"></i><b>'+Oe(e.name)+"</b><span>"+Aa(e.w)+" \xD7 "+Aa(e.d)+" m ("+Math.round(e.w*e.d*10.7639)+" sq ft)"+(m0?" \xB7 "+_0(e.price)+" + GST":"")+"</span><span>"+e.passes+" exhibitor pass"+(e.passes>1?"es":"")+"</span></button>"}).join(""),Dt("chips").addEventListener("click",t=>{let e=t.target.closest("button");e&&(Gn("chip"),qo(e.dataset.k),on.scrollIntoView({behavior:ln?"auto":"smooth",block:"start"}))})}function mf(n){if(n=String(n||"").trim(),!n)return!1;let t=()=>{On&&qo(On)},e=n.toUpperCase().replace(/\s+/g,"").match(/^([A-HJK])([1-5])-?(\d{1,2})$/);if(e){let l=e[1]+e[2]+"-"+e[3].padStart(2,"0");if(Bi[l])return t(),Zs(Bi[l],!0),!0}let i=n.toLowerCase(),s=ts.find(l=>l.n.toLowerCase().includes(i)||l.id.toLowerCase()===i);if(s)return t(),be==="tour"&&gi("explore",!0),df(s,!0),!0;let r=l=>l.length===1?l[0]:null,a=Object.keys(en).find(l=>en[l].name.toLowerCase()===i)||r(Object.keys(en).filter(l=>en[l].name.toLowerCase().includes(i)));if(a)return On!==a&&qo(a),Dt("findmsg").textContent="Every "+en[a].name+" is highlighted.",!0;let o=Wd.find(l=>l.toLowerCase()===i)||r(Wd.filter(l=>l.toLowerCase().includes(i)));if(o)return On!=="pv:"+o&&qo("pv:"+o),Dt("findmsg").textContent="Every booth in "+o+" is highlighted.",!0;let c=i.length>2&&Wn.find(l=>l.company&&l.company.toLowerCase().includes(i));return c?(t(),Zs(c,!0),!0):!1}Dt("findlist").innerHTML=Object.keys(en).map(n=>en[n].name).concat(Wd,ts.filter(n=>n.k==="hall"||n.k==="vip"||n.k==="meet").map(n=>n.n)).map(n=>'<option value="'+Oe(n)+'"></option>').join("");Dt("findf").addEventListener("submit",n=>{n.preventDefault(),Dt("findmsg").textContent="";let t=mf(Dt("find").value);Gn(t?"find":"find_miss"),t||(Dt("findmsg").textContent="Nothing called \u201C"+Dt("find").value.trim()+"\u201D. Try a booth number like B4-05, a size like Startup Pod, or an area like Global Pavilion.")});document.querySelectorAll("[data-view]").forEach(n=>n.addEventListener("click",()=>{let t=n.dataset.view;on.scrollIntoView({behavior:ln?"auto":"smooth",block:"start"}),gi("walk",!0),t==="hall"&&mi(bt.views.hall[0],bt.views.hall[1]),t==="foyer"&&mi(bt.views.foyer[0],bt.views.foyer[1])}));async function V0(){if(el)try{let n=new AbortController,t=setTimeout(()=>n.abort(),3500),e=await fetch("/api/events/2/booths",{headers:{Accept:"application/json"},signal:n.signal});if(clearTimeout(t),!e.ok)return;let i=await e.json();if(!i||!Array.isArray(i.booths))return;i.booths.forEach(s=>{let r=Bi[String(s.code||"").toUpperCase()];if(r&&s.status){let a=String(s.status);r.status=a==="sold"?"confirmed":a==="held"||a==="blocked"?"held":"available",r.company=a==="sold"&&s.company?String(s.company):"",r.logo=a==="sold"&&/^\/[a-z0-9]/i.test(String(s.logo||""))?String(s.logo):""}}),y0()}catch{}}function W0(){Object.keys(Zo).forEach(n=>{Ys[n]=el||Ca.charAt(0)==="/"?"/images/booths/"+Zo[n]+"-3d-600.jpg?v=20261215b":Ca+"booth-"+Zo[n]+".jpg"})}async function Ph(n){if(Ia)return;Ia=!0,await V0().catch(()=>{}),on.classList.add("no3d","ready"),["load","cap","snd","tip","when"].forEach(i=>{Dt(i)&&(Dt(i).hidden=!0)}),["tour","explore","walk"].forEach(i=>{let s=Dt("m-"+i);s.disabled=!0,s.title="Needs 3D, which this browser cannot show"});let t=document.createElement("p");t.className="no3d-note",t.setAttribute("role","status"),t.textContent=n||"This browser cannot show the 3D view, so here is the floor as a 2D plan. Tap a booth or a room for its details.",on.parentNode.insertBefore(t,on),W0(),be="plan",on.dataset.mode="plan",["tour","explore","walk","plan"].forEach(i=>Dt("m-"+i).setAttribute("aria-pressed",i==="plan"?"true":"false")),["plan","ptools","plegend"].forEach(i=>{Dt(i).hidden=!1}),N0(),La(),Yo(),Dt("chips").children.length||G0();let e=String(vs.get("booth")||decodeURIComponent((location.hash||"").slice(1)));e&&!Fi&&mf(e),Y0("no3d")}var ui={n:0,t:0,from:1/0,done:Ih||vs.has("full"),on:Ih};function eb(n,t){t<ui.from||tl.length||n>250||(ui.n++,ui.t+=n,!(ui.n<90)&&(ui.done=!0,ui.t/ui.n>42&&X0()))}function X0(){if(ui.on||!ke)return;ui.on=ui.done=!0;let n=R0(!0);Ta.forEach(t=>{let e=di[t];!e||!n[t]||(e.geometry.dispose(),e.geometry=n[t],e.castShadow=!1)}),ke.shadowMap.enabled=!1,Nt.traverse(t=>{t.isLight&&(t.castShadow=!1),t.material&&[].concat(t.material).forEach(e=>{e.needsUpdate=!0})}),ke.setPixelRatio(Math.min(devicePixelRatio||1,1.25)),Gn("lite"),nl()}function nb(){let n=Dt("blistin");if(!n||n.dataset.built)return;n.dataset.built="1";let t=e=>e.h3?"Hall 3, booking opens 1 April 2027":e.status==="confirmed"?"Booked"+(e.company?" by "+e.company:""):e.status==="held"?"Not available just now":"Available";n.innerHTML=Object.keys(en).map(e=>{let i=Wn.filter(s=>s.p===e).sort((s,r)=>s.c.localeCompare(r.c,"en",{numeric:!0}));return i.length?'<h3><i style="background:'+en[e].color+'"></i>'+Oe(en[e].name)+"</h3><ul>"+i.map(s=>'<li><button type="button" data-b="'+s.c+'">'+Oe(s.c)+"<span>"+Oe(s.pv)+" \xB7 "+$d(s).map(Aa).join(" \xD7 ")+" m \xB7 "+Oe(t(s))+"</span></button></li>").join("")+"</ul>":""}).join(""),n.addEventListener("click",e=>{let i=e.target.closest("button[data-b]");i&&(Gn("list_booth"),on.scrollIntoView({behavior:ln?"auto":"smooth",block:"start"}),Zs(Bi[i.dataset.b],!0),Dt("pclose").focus({preventScroll:!0}))})}Dt("blist").addEventListener("toggle",()=>{Dt("blist").open&&(nb(),Gn("list"))});Dt("skipplan").addEventListener("click",n=>{n.preventDefault(),Dt("blist").open=!0,Dt("blist").querySelector("summary").focus()});var Jo={},q0=el&&!vs.has("debug");function Gn(n){q0&&(Jo[n]=(Jo[n]||0)+1)}function nl(){let n=Object.keys(Jo);if(!q0||!n.length)return;let t=JSON.stringify(Jo);n.forEach(e=>{delete Jo[e]});try{navigator.sendBeacon&&navigator.sendBeacon("/api/floor3d/use",new Blob([t],{type:"application/json"}))||fetch("/api/floor3d/use",{method:"POST",headers:{"Content-Type":"application/json"},body:t,keepalive:!0}).catch(()=>{})}catch{}}var f0=!1;function Y0(n){if(Gn(n),!f0){f0=!0,Gn(bn?"phone":"desktop"),Ae&&Gn("evening");let t=document.referrer||"";Gn(vs.get("from")==="delhi-app"?"from_app":/\/exhibition/.test(t)?"from_exhibition":/bharataiinnovation\.com/.test(t)?"from_site":"from_outside")}nl()}addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&nl()});addEventListener("pagehide",nl);var Z0=!0,p0=performance.now();function ib(){if(Ae)return"#0a0d1c";let n=getComputedStyle(on).backgroundColor;return/^rgb/.test(n)?n:"#dfe5ec"}function Fd(){let n=ct(ib());Nt.background=n,Nt.fog.color=n}function J0(n){if(Ia)return;requestAnimationFrame(J0);let t=n-p0,e=Math.min(.05,t/1e3);p0=n,!(!Z0||document.hidden||be==="plan")&&(ZS(n),be==="explore"&&!Bn&&(kn.update(),Ve.copy(kn.target)),be==="walk"&&!Bn&&KS(e),be==="tour"&&JS(n),MS(n),fS(e),AS(),U1(n),Hn.visible&&(Hn.position.y+=Math.sin(n/320)*.12-(Hn.userData.o||0),Hn.userData.o=Math.sin(n/320)*.12,Hn.rotation.y=n/900),$i&&($i.material.opacity=.22+Math.sin(n/260)*.1),Vs.visible=ye.position.y<9.5,Bd&&(Bd.visible=ye.position.y<9.5&&ye.position.x<4),tl.length&&!Bn&&PS++%3===0&&IS(),ke.render(Nt,ye),ui.done||eb(t,n))}function sb(){let n=Dt("when");if(n)if(g0)n.hidden=!0;else{Dt("t-day").setAttribute("aria-pressed",Ae?"false":"true"),Dt("t-eve").setAttribute("aria-pressed",Ae?"true":"false");let i=s=>{if(s===Ae)return;let r=new URL(location.href);r.searchParams.delete("evening"),r.searchParams.delete("day"),r.searchParams.set(s?"evening":"day","1"),location.href=r.toString()};Dt("t-day").onclick=()=>i(!1),Dt("t-eve").onclick=()=>i(!0)}if(!Ae)return;on.style.background="#0a0d1c",Dt("snd").textContent="DJ music off";let t=document.querySelector(".head h1"),e=document.querySelector(".head p");t&&(t.textContent="The cocktail evening on the Delhi 2027 floor"),e&&(e.textContent="On the evening of Day 1, Wednesday 28 July 2027, the caf\xE9 in the middle of the hall becomes a cocktail bar, with a DJ, a lit dance floor and tall tables under string lights. The drinks will be announced. Take the tour, look around freely or walk in at eye level. The DJ\u2019s music plays only when you turn it on, at the top left of the view."),document.title="The Delhi 2027 cocktail evening in 3D"}async function rb(){sb(),gr("Starting the 3D view",4);try{ke=new uh({canvas:Dt("c3d"),antialias:!0,powerPreference:"high-performance"})}catch{Ph();return}x0=ke.capabilities.getMaxAnisotropy(),ke.setPixelRatio(Math.min(devicePixelRatio||1,bn?1.5:2)),ke.toneMapping=Po,ke.shadowMap.enabled=!bn,ke.shadowMap.type=hr,ke.domElement.addEventListener("webglcontextlost",c=>{c.preventDefault(),Ph("The 3D view stopped because this device ran short of graphics memory, so here is the floor as a 2D plan. Reload the page to try the 3D again.")}),Nt=new rr,Nt.fog=new eo("#dfe5ec",160,420),ye=new xn(48,1,.1,900);let n=new _a(ke);Nt.environment=n.fromScene(new gh,.04).texture,Nt.environmentIntensity=.5;let t=new bo("#ffffff","#5f5a55",1.25);Nt.add(t);let e=new Ao("#fff6ea",1.6);e.position.set(bt.views.centre[0]-24,80,bt.views.centre[2]-18),e.target.position.set(...bt.views.centre),bn||(e.castShadow=!0,e.shadow.mapSize.set(4096,4096),Object.assign(e.shadow.camera,xs?{left:-105,right:105,top:90,bottom:-90,near:10,far:230}:{left:-72,right:72,top:62,bottom:-62,near:10,far:160}),e.shadow.bias=-4e-4,e.shadow.normalBias=.03),Nt.add(e,e.target),Ae&&(t.color.set("#8796c8"),t.groundColor.set("#231d28"),t.intensity=.3,e.color.set("#9fb2ff"),e.intensity=.3,Nt.environmentIntensity=.14),Fd(),new MutationObserver(Fd).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),matchMedia("(prefers-color-scheme: dark)").addEventListener("change",Fd),gr("Loading fonts and the logo",12),await Promise.race([Promise.all([document.fonts.load("800 40px Manrope"),document.fonts.load('700 40px "Space Grotesk"')]),new Promise(c=>setTimeout(c,2500))]).catch(()=>{});try{let c=new Image;c.src=Ca+"logo-dark.webp",await c.decode(),pi=c}catch{pi=null}try{let c=new Image;c.src=Ca+"logo-nav.webp",await c.decode(),wa=c}catch{wa=null}y0(),await V0(),await T1(),gr("Building the hall",24),await _h(),A1(),C1(),Ce.ledTex=Ce.tex.clone(),Ce.ledTex.repeat.set(Ce.led[2]-Ce.led[0],Ce.led[3]-Ce.led[1]),Ce.ledTex.offset.set(Ce.led[0],Ce.led[1]),Ce.ledTex.needsUpdate=!0,I1(),O1(),gr("Placing the booths",46),await _h(),Od=Ae,Wn.forEach(K1);let i=new Se({vertexColors:!0,roughness:.75});Nt.add(hi.mesh(i,{cast:!0,recv:!0})),Be.tex=pn(Be.c),Nt.add($o.mesh(new Se({map:Be.tex,roughness:.6}))),Nt.add(Xs.mesh(new ve({map:Ce.tex,toneMapped:!1,color:Ae?"#8c8c8c":"#e6e6e6"}))),Nt.add(A0.mesh(new ve({map:P1(),alphaTest:.5,side:Un,toneMapped:!1,color:Ae?"#949494":"#ececec"}))),gr("Building the four halls, the lounge and the meeting room",64),await _h(),tS(),eS(),Od=!1,Nt.add(ne.mesh(new Se({vertexColors:!0,roughness:.55}),{cast:!0,recv:!0})),Nt.add(bi.mesh(new ve({vertexColors:!0,toneMapped:!1}))),iS(),gr("Bringing in the visitors",82),await _h(),W0(),bS(),nS(),dS(),wS(),TS(),RS(),G0(),Ae&&Dt("chips").querySelectorAll("img").forEach(c=>c.addEventListener("error",()=>{c.style.visibility="hidden"})),kn=new mh(ye,ke.domElement),Object.assign(kn,{enabled:!1,enableDamping:!0,dampingFactor:.08,maxPolarAngle:1.47,minDistance:3,maxDistance:190,screenSpacePanning:!1}),kn.target.copy(Ve),kn.addEventListener("change",()=>{let c=kn.target;c.x=Qi(c.x,-26,Si[1]+6),c.z=Qi(c.z,$n[0]-6,$n[1]+6),c.y=Qi(c.y,0,6)});let s=ke.domElement;s.addEventListener("pointerdown",$S),s.addEventListener("pointermove",jS),s.addEventListener("pointerup",tb),s.addEventListener("pointercancel",()=>{Ni=null}),s.addEventListener("pointerleave",()=>{ji.hidden=!0,ys.visible=!1});let r=()=>{be==="tour"&&(Bn=null,gi("explore",!1,!0),kn.target.copy(Ve),kn.enabled=!0)};s.addEventListener("pointerdown",r,!0),s.addEventListener("wheel",r,{passive:!0,capture:!0});let a=()=>{let c=on.clientWidth,l=on.clientHeight;ke.setSize(c,l,!1),ye.aspect=c/l,ye.fov=c<l?62:48,ye.updateProjectionMatrix()};new ResizeObserver(a).observe(on),a(),new IntersectionObserver(c=>{Z0=c[0].isIntersecting}).observe(on),gr("Ready",100);let o=String(new URLSearchParams(location.search).get("booth")||decodeURIComponent((location.hash||"").slice(1)));Mr(0,!0),Dt("load").hidden=!0,on.classList.add("ready"),ui.from=performance.now()+2500,Y0("open"),o&&!mf(o)||o&&(ue.playing=!1,Js()),location.search.includes("debug")&&(window.__w={view:(c,l,h,u)=>Xd({view:[c,l]},h||1200,u||800),goStop:Mr,setMode:gi,flyTo:mi,booth:c=>Zs(Bi[c],!0),cam:()=>[ye.position.toArray(),Ve.toArray()],dj:()=>[Rn.step,Xe.beat],info:()=>ke.info.render,lite:()=>ui.on,liteNow:X0,planOnly:Ph,weight:()=>{let c={};return Nt.traverse(l=>{if(!l.isMesh||!l.visible)return;let h=l.geometry,u=(h.index?h.index.count:h.attributes.position.count)/3*(l.isInstancedMesh?l.count:1),d=l.isInstancedMesh?Object.keys(di).find(f=>di[f]===l)?"person:"+Object.keys(di).find(f=>di[f]===l):"inst:"+l.count:"mesh";c[d]=(c[d]||0)+Math.round(u)}),c},sample:(c,l,h,u,d)=>{let f=u?Bi[u]:cf(c);return f?Xd({k:c,b:f,dk:d},l||1200,h||900,.92):""}}),Ae||setTimeout(U0,1800),requestAnimationFrame(J0)}rb().catch(n=>{console.error(n),Ph("The 3D view could not start in this browser, so here is the floor as a 2D plan.")});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
