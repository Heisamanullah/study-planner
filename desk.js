/* Dirasa desk: a small 3D scene (WebGL 2, no library). Each stack is a day, each book a course, and its thickness is time.
   The canvas is made once and moved into the page each time Stats is drawn, so no graphics memory is wasted. */
(()=>{
const VS=`#version 300 es
in vec3 p,n,c;in vec2 u;in vec3 m;uniform mat4 V,L;uniform vec2 off;uniform float T,hov;uniform bool sh;
out vec3 wp,wn,col;out vec2 uv;out vec4 lp;flat out float kind;flat out float hi;
void main(){vec3 q=p;float t=(T-m.z)/.5;bool hid=m.z>=0.&&t<0.;if(m.z>=0.&&t<1.)q.y+=2.4*(1.-t*t);else if(m.z>=0.&&t<1.34){float b=(t-1.)/.34;q.y+=.07*4.*b*(1.-b);}
 hi=(m.y>=0.&&abs(m.y-hov)<.5)?1.:0.;wp=q;wn=n;col=c;uv=u;kind=m.x;lp=L*vec4(q,1);vec4 g=sh?lp:V*vec4(q,1);if(!sh)g.xy+=off*g.w;gl_Position=hid?vec4(2,2,2,1):g;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 wp,wn,col;in vec2 uv;in vec4 lp;flat in float kind;flat in float hi;uniform sampler2D tx;uniform sampler2DShadow sm;uniform vec3 eye,lamp;uniform float on,wood,dirx;uniform bool sh;out vec4 o;
float sha(){vec3 q=lp.xyz/lp.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(sm,vec3(q.xy+vec2(i,j)*1.3/2048.,q.z-.0016));return s/25.;}
void main(){if(sh){o=vec4(1);return;}
 vec3 N=normalize(wn),a=pow(col,vec3(2.2)),E=normalize(eye-wp);float g=.16,sp=34.;
 if(kind>.5&&kind<1.5){a*=.8+.2*smoothstep(-.3,.5,sin(wp.y*190.));g=0.;}
 if(kind>1.5&&kind<2.5){float t=texture(tx,uv).a;if(t<.02)discard;o=vec4(1,1,1,t*.96);return;}
 if(kind>2.5&&kind<3.5){o=vec4(col,1);return;}
 if(kind>3.5&&kind<4.5){o=vec4(mix(col*.45,vec3(1.,.9,.66),on),1);return;}
 if(kind>4.5){g=.07;sp=18.;if(wood>.5){float x=wp.x*.9+20.,b=floor(wp.z/1.15);x+=b*3.7;float n=sin(wp.z*9.+sin(x*.8)*2.2+b)*.5+sin(wp.z*31.+sin(x*1.7+b)*3.)*.28+sin(wp.z*83.+x*2.)*.14;a*=.84+.17*n+.1*sin(b*12.9);a*=1.-.45*smoothstep(.985,1.,abs(fract(wp.z/1.15)*2.-1.));}}
 if(kind<.5)a*=.9+.1*smoothstep(0.,.1,wp.y);
 vec3 K=normalize(vec3(-.45,1.,.62));float d=max(dot(N,K),0.)*sha();vec3 H=normalize(K+E);
 vec3 l=mix(vec3(.10,.13,.17),vec3(.34,.37,.42),N.y*.5+.5)*1.15+vec3(1.,.96,.9)*d*1.15+vec3(.2,.24,.3)*max(dot(N,normalize(vec3(.3,.1,1.))),0.);
 vec3 r=lamp-wp;float q=length(r);r/=q;float cone=smoothstep(.12,.85,dot(-r,normalize(vec3(-.62*dirx,-1.,.16))));vec3 w=vec3(1.,.66,.26)*on*cone*17./(1.+q*q*.34);l*=1.-.16*on;l+=w*(max(dot(N,r),0.)*.85+.15);if(kind>.5&&kind<1.5)l+=.25;
 vec3 f=a*l+g*pow(max(dot(N,H),0.),sp)*d+g*w*pow(max(dot(N,normalize(r+E)),0.),sp);
 if(hi>.5)f=f*1.25+a*.16;f=f/(1.+f*.22)*1.1;o=vec4(pow(f,vec3(1./2.2)),1);}`;
const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t,up=[0,1,0])=>{const z=nrm(sub(e,t)),x=nrm(crs(up,z)),y=crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const orth=(x,y,n,f)=>new Float32Array([1/x,0,0,0,0,1/y,0,0,0,0,2/(n-f),0,0,0,(n+f)/(n-f),1]);
const rgb=h=>{const n=parseInt(String(h).replace('#','').slice(0,6),16)||0;return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
/* mesh pieces: everything goes into one list of numbers and is drawn in one go */
function Mesh(){const v=[],put=(p,n,c,k,id,dl,u)=>v.push(...p,...n,...c,u?u[0]:0,u?u[1]:0,k,id,dl);
 const box=(C,h,bv,ry,col,k=0,id=-1,dl=-1)=>{const cs=Math.cos(ry),sn=Math.sin(ry),R=a=>[a[0]*cs+a[2]*sn,a[1],-a[0]*sn+a[2]*cs],P=(s,ax)=>{const q=[0,1,2].map(i=>s[i]*(h[i]-(i===ax?0:bv)));return R(q).map((t,i)=>t+C[i])},N=(s,ax)=>R([0,1,2].map(i=>i===ax?s[i]:0));
  const V=(s,ax)=>put(P(s,ax),N(s,ax),col,k,id,dl),tri=(a,b,c)=>{V(...a);V(...b);V(...c)},S=[-1,1];
  for(let ax=0;ax<3;ax++)for(const s of S){const a=(ax+1)%3,b=(ax+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const t=[0,0,0];t[ax]=s;t[a]=i;t[b]=j;return [t,ax]});tri(q[0],q[1],q[2]);tri(q[0],q[2],q[3])}
  for(let ax=0;ax<3;ax++){const a=(ax+1)%3,b=(ax+2)%3;for(const i of S)for(const j of S){const t0=[0,0,0];t0[a]=i;t0[b]=j;const t1=[...t0];t0[ax]=-1;t1[ax]=1;tri([t0,a],[t1,a],[t1,b]);tri([t0,a],[t1,b],[t0,b])}}
  for(const x of S)for(const y of S)for(const z of S){const t=[x,y,z];tri([t,0],[t,1],[t,2])}};
 const quad=(a,b,c,d,n,u)=>[a,b,c,a,c,d].forEach((p,i)=>put(p,n,[1,1,1],2,u.id,u.dl,[[u.a,u.y1],[u.b,u.y1],[u.b,u.y0],[u.a,u.y1],[u.b,u.y0],[u.a,u.y0]][i]));
 /* a shape turned around an axis, from point o along direction d; prof = [[radius, distance]…] */
 const turn=(o,d,prof,col,k=0,seg=36,flip=0)=>{const w=nrm(d),t=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],x=nrm(crs(t,w)),y=crs(w,x),at=(i,a)=>{const [r,h]=prof[i],c=Math.cos(a)*r,s=Math.sin(a)*r;return o.map((v,j)=>v+w[j]*h+x[j]*c+y[j]*s)};
  for(let i=0;i<prof.length-1;i++){const dr=prof[i+1][0]-prof[i][0],dh=prof[i+1][1]-prof[i][1],N=a=>nrm(w.map((v,j)=>((x[j]*Math.cos(a)+y[j]*Math.sin(a))*dh-v*dr)*(flip?-1:1)));for(let s=0;s<seg;s++){const a=s/seg*6.28319,b=(s+1)/seg*6.28319;[[i,a],[i,b],[i+1,b],[i,a],[i+1,b],[i+1,a]].forEach(([j,g])=>put(at(j,g),N(g),col,k,-1,-1))}}};
 return {v,box,quad,turn}}
let gl,cv,pr,buf,vao,tex,smT,smF,U={},cur=null,raf=0,seenKey='',dead=false;
function init(){if(gl||dead)return !dead;cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl){dead=true;return false}
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}catch(e){console.warn('desk',e);dead=true;gl=null;return false}
 ['V','L','off','T','hov','sh','tx','sm','eye','lamp','on','wood','dirx'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 buf=gl.createBuffer();vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);let o=0;[['p',3],['n',3],['c',3],['u',2],['m',3]].forEach(([k,n])=>{const l=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,56,o);o+=n*4});
 smT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smT);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));
 smF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex=gl.createTexture();
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;const h=cur&&cur.host;cur=null;if(h&&h.isConnected&&api.lost)api.lost()});return true}
/* book names, drawn once into a picture and stuck on the spines */
function names(list){const a=document.createElement('canvas'),H=64;a.width=1024;a.height=Math.max(64,Math.min(2048,list.length*H));const x=a.getContext('2d');x.fillStyle='#fff';x.textBaseline='middle';x.font='700 44px ui-sans-serif,system-ui,"Segoe UI",Roboto,Arial,sans-serif';const o={};
 list.forEach((t,i)=>{if((i+1)*H>a.height)return;let s=t;while(s.length>1&&x.measureText(s).width>1000)s=s.slice(0,-1);x.fillText(s,8,i*H+H/2+2);o[t]={w:Math.min(1016,x.measureText(s).width+16),y:i*H/a.height,h:H/a.height}});
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return o}
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function build(o){const M=Mesh(),nm=names([...new Set(o.stacks.flatMap(s=>s.books.map(b=>b.label)))]),glue=[];let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9,top=o.goal||.6,n=0;
 const many=o.stacks.length;
 o.stacks.forEach((s,i)=>{X0=Math.min(X0,s.x-s.w/2);X1=Math.max(X1,s.x+s.w/2);Z0=Math.min(Z0,s.z-s.d/2);Z1=Math.max(Z1,s.z+s.d/2);let y=0;
  s.books.forEach((b,j)=>{const r=rnd(i*13+j*7+1),r2=rnd(i*5+j*17+3),t=Math.max(.05,b.t),w=s.w*(.9+.1*r),d=s.d*(.9+.1*r2),ry=(r-.5)*.2,cx=s.x+(r2-.5)*.06,cz=s.z+(s.d-d)/2,cb=Math.min(.035,t*.2),col=rgb(b.color),dl=o.fresh?i*Math.min(.09,1.1/many)+j*.11:-1,B=Math.min(.014,cb*.45),cs=Math.cos(ry),sn=Math.sin(ry),at=(x,yy,z)=>[cx+x*cs+z*sn,yy,cz-x*sn+z*cs];
   M.box(at(0,y+cb/2,0),[w/2,cb/2,d/2],B,ry,col,0,i,dl);M.box(at(0,y+t-cb/2,0),[w/2,cb/2,d/2],B,ry,col,0,i,dl);M.box(at(0,y+t/2,d/2-.03),[w/2,t/2-.002,.03],Math.min(.025,t*.2),ry,col,0,i,dl);
   M.box(at(0,y+t/2,-.03),[w/2-.045,t/2-cb*.8,d/2-.045],.004,ry,[.97,.94,.86],1,i,dl);
   const L=nm[b.label];if(L&&t>.085&&!o.small){const h=Math.min(o.lh||.2,t*.66),W=Math.min(w-.14,h*L.w/64),z=d/2+.004,x=-w/2+.09,yy=y+t/2;glue.push([at(x,yy-h/2,z),at(x+W,yy-h/2,z),at(x+W,yy+h/2,z),at(x,yy+h/2,z),[sn,0,cs],{id:i,dl,a:0,b:W/h*64/1024,y0:L.y,y1:L.y+L.h}])}
   y+=t});s.top=y;top=Math.max(top,y);
  if(s.mark&&s.books.length){const dl=o.fresh?i*Math.min(.09,1.1/many)+s.books.length*.11:-1,g=rgb(o.pop),bx=s.x+s.w*.27;M.box([bx,y+.006,s.z+.02],[s.w*.06,.006,s.d/2+.03],.002,0,g,0,i,dl);M.box([bx,y-Math.min(.3,y*.4)/2+.01,s.z+s.d/2+.045],[s.w*.06,Math.min(.3,y*.4)/2,.006],.002,0,g,0,i,dl)}});
 const mid=(X0+X1)/2,dk=rgb(o.desk);const zb=Z0-(o.row?1.25:.95),zf=Z1+8;M.box([mid,-.14,(zb+zf)/2],[40,.14,(zf-zb)/2],.05,0,dk,5);
 if(o.goal&&o.row){const z=Z0-.16,g=rgb(o.pop);M.box([mid,o.goal,z],[(X1-X0)/2+.25,.014,.014],.004,0,g,3);[X0-.25,X1+.25].forEach(x=>M.box([x,o.goal/2,z],[.016,o.goal/2,.016],.004,0,g,3))}
 /* the lamp */
 const k=o.small?.9:1,hT=o.row?Math.max(top+.55,2.6):2.1,sd=o.rtl?-1:1,bx=(sd>0?X1:X0)+sd*(o.tight?.1:o.small?1.15:1.2)*k,bz=o.tight?Z0-(o.row?.75:.5):o.row?Z0+.1:Z0+.35,lc=rgb(o.lampc),p0=[bx,.05,bz],p1=[bx+sd*.18,hT*.62,bz-.1],p2=[bx-sd*.62*k,hT,bz+.28];
 M.turn([bx,0,bz],[0,1,0],[[0.001,.09],[.3*k,.085],[.36*k,.06],[.37*k,0]].reverse(),lc);const rod=(a,b,r)=>M.turn(a,sub(b,a),[[r,0],[r,Math.hypot(...sub(b,a))]],lc,0,14);rod(p0,p1,.035*k);rod(p1,p2,.032*k);M.turn(sub(p1,[0,0,.07]),[0,0,1],[[.001,0],[.07*k,0],[.07*k,.14],[.001,.14]],lc,0,20);
 const ax=nrm([-.42*sd,-1,.12]),hp=p2;M.turn(hp,ax,[[.001,-.1],[.09*k,-.09],[.12*k,.02],[.22*k,.16],[.44*k,.44]],lc,0,44);M.turn(hp,ax,[[.1*k,.03],[.21*k,.17],[.43*k,.44]],[1,.86,.6],4,44,1);M.turn(hp,ax,[[.001,.4*k],[.1*k,.36*k],[.13*k,.27*k],[.08*k,.14*k]].reverse(),[1,.95,.8],4,24);
 const solid=M.v.length/14;glue.forEach(g=>M.quad(...g));
 const arr=new Float32Array(M.v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);n=arr.length/14;
 const sp=o.tight?.3:1.6*k,ext=[X0-(o.rtl?sp:.2),X1+(o.rtl?.2:sp)];Object.assign(o,{solid,n,X0,X1,Z0,Z1,top,lamp:hp.map((v,i)=>v+ax[i]*.3),mid,pts:[[ext[0],0,Z1],[ext[1],0,Z1],[X0,top,Z0],[X1,top,Z0],[X0,0,Z1+.35],[X1,0,Z1+.35]]});
 o.end=o.fresh?Math.max(0,...o.stacks.map((s,i)=>i*Math.min(.09,1.1/many)+s.books.length*.11))+.8:0}
function camera(o,W,H){const a=W/H,el=o.el,yw=o.yaw+o.px*.1,tg=[(o.pts[0][0]+o.pts[1][0])/2,o.top*.35,(o.Z0+o.Z1)/2],F=.5,P=persp(F,a,.5,120);let lo=3,hi=70,V,eye,b;const box=[o.pad.l/W*2-1,1-o.pad.r/W*2,o.pad.b/H*2-1,1-o.pad.t/H*2];
 const at=d=>{eye=[tg[0]+Math.sin(yw)*Math.cos(el)*d,tg[1]+Math.sin(el)*d,tg[2]+Math.cos(yw)*Math.cos(el)*d];V=mul(P,look(eye,tg));b=[1e9,-1e9,1e9,-1e9];for(const p of o.pts){const q=prj(V,p);b[0]=Math.min(b[0],q[0]);b[1]=Math.max(b[1],q[0]);b[2]=Math.min(b[2],q[1]);b[3]=Math.max(b[3],q[1])}};
 for(let i=0;i<22;i++){const m=(lo+hi)/2;at(m);if(b[1]-b[0]>box[1]-box[0]||b[3]-b[2]>box[3]-box[2])lo=m;else hi=m}at(hi);
 return {V,eye,off:[(box[0]+box[1]-b[0]-b[1])/2,box[2]-b[2]]}}
const prj=(V,p)=>{const w=V[3]*p[0]+V[7]*p[1]+V[11]*p[2]+V[15];return [(V[0]*p[0]+V[4]*p[1]+V[8]*p[2]+V[12])/w,(V[1]*p[0]+V[5]*p[1]+V[9]*p[2]+V[13])/w]};
function draw(now){raf=0;const o=cur;if(!o||!gl||!cv.isConnected)return;const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const dp=Math.min(2,devicePixelRatio||1),w=Math.round(W*dp),h=Math.round(H*dp);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 o.pad=o.padOf(W,H);if(o.t0===undefined)o.t0=now;const T=o.still?99:(now-o.t0)/1000;let busy=T<o.end;const ease=(k,to,s)=>{const d=to-o[k];if(Math.abs(d)<.002)o[k]=to;else{o[k]+=d*s;busy=true}};if(o.still){o.lit=o.on;o.px=0}else{if(T>o.end*.5)ease('lit',o.on,.09);else busy=true;ease('px',o.tx,.12)}
 const C=camera(o,W,H),c=[o.mid,0,(o.Z0+o.Z1)/2],R=Math.max((o.X1-o.X0)/2+2.4,3.4),L=mul(orth(R,R,1,40),look([c[0]-.45*14,14,c[2]+.62*14],c));
 gl.useProgram(pr);gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.uniformMatrix4fv(U.V,false,C.V);gl.uniformMatrix4fv(U.L,false,L);gl.uniform2f(U.off,...C.off);gl.uniform1f(U.T,T);gl.uniform1f(U.hov,o.hov);gl.uniform3f(U.eye,...C.eye);gl.uniform3f(U.lamp,...o.lamp);gl.uniform1f(U.on,o.lit);gl.uniform1f(U.wood,o.wood?1:0);gl.uniform1f(U.dirx,o.rtl?-1:1);gl.uniform1i(U.tx,0);gl.uniform1i(U.sm,1);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,1);gl.drawArrays(gl.TRIANGLES,0,o.solid);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,smT);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,0);gl.drawArrays(gl.TRIANGLES,0,o.solid);
 if(o.n>o.solid){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,o.solid,o.n-o.solid)}
 const S=p=>{const q=prj(C.V,p);return [(q[0]+C.off[0]+1)/2*W,(1-q[1]-C.off[1])/2*H]};
 o.place(o.stacks.map(s=>{const a=S([s.x-s.w/2,0,s.z+s.d/2]),b=S([s.x+s.w/2,0,s.z+s.d/2]),t=S([s.x,s.top||0,s.z-s.d/2]),f=S([s.x,0,s.z+s.d/2]);return {l:Math.min(a[0],b[0]),r:Math.max(a[0],b[0]),t:t[1],b:Math.max(a[1],b[1]),x:f[0],y:f[1],c:S([s.x,s.top||0,s.z])}}),o.goal&&o.row?S([o.rtl?o.X0-.25:o.X1+.25,o.goal,o.Z0-.16]):null);
 if(busy)go()}
const go=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const api=window.Desk3D={
 /* host: element to fill. o: stacks, goal, colours, place(rects, goalPoint), key (a new key plays the drop) */
 mount(host,o){if(!init())return false;const same=cur;o.fresh=!o.still&&o.key!==seenKey;seenKey=o.key;Object.assign(o,{host,hov:-1,lit:!o.fresh&&same?same.lit:0,px:0,tx:0,yaw:same&&!o.fresh?same.yaw:(o.rtl?1:-1)*(o.row?.1:.05)});build(o);cur=o;host.prepend(cv);
  let dr=null;host.addEventListener('pointerdown',e=>{dr={x:e.clientX,y:o.yaw}});host.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();if(dr){o.yaw=Math.max(-.6,Math.min(.6,dr.y-(e.clientX-dr.x)*.005));o.moved=Math.abs(e.clientX-dr.x)>5||o.moved}else if(e.pointerType==='mouse')o.tx=-((e.clientX-b.left)/b.width-.5);go()});
  const up=()=>{dr=null;setTimeout(()=>o.moved=false,0)};host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);host.addEventListener('pointerleave',()=>{dr=null;o.tx=0;go()});
  if(window.ResizeObserver)new ResizeObserver(go).observe(host);go();return true},
 hover(i){if(cur&&cur.hov!==i){cur.hov=i;go()}},moved:()=>!!(cur&&cur.moved),forget(){seenKey=''}};
})();
