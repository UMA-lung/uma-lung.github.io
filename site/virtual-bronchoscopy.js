/*
LungAtlas | Chest CT and derived anatomy data. Educational model. Do not use for diagnosis or surgical planning.
Source credits for this viewer (licenses apply to the respective source materials)
- S. G. Armato III et al. (2015). Data From LIDC-IDRI. The Cancer Imaging Archive.
  https://doi.org/10.7937/K9/TCIA.2015.LO9QL9SX | CC BY 3.0 https://creativecommons.org/licenses/by/3.0/
- B. van Ginneken and C. Jacobs (2019). LUNA16 Part 1/2, v3. Zenodo. Reformatted CT.
  https://doi.org/10.5281/zenodo.3723295 | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
- J. Liu, Z. Zhang, B. Niu, S. Kang, J. Ren, L. Wang and K. Xu. AirRC Dataset v6. Figshare. Annotations.
  https://doi.org/10.6084/m9.figshare.26878867.v6 | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
LungAtlas. Source headers removed. Bronchial and vascular anatomy, local CT values, surfaces, paths and labels modified for teaching. CT near B6b adjusted for the simulated branch. Mucosal appearance simulated.
Attribution, modifications and reuse notices in lung-ct.html#data-sources
Do not identify or contact participants. Follow the applicable licenses, privacy obligations and law.
https://www.cancerimagingarchive.net/data-usage-policies-and-restrictions/
*/
'use strict';
const $=id=>document.getElementById(id);
const data=JSON.parse($('model').textContent);
const {nodes}=data;
let path,forward,up,ijk,steps,stages,current,at=0,goal=0,manual=null,playing=false,timer,history=[],pickTree,ownerTree,ctMap,ctBox,spots=[],fullRoute=[],lastBar='',notice='';
const route=k=>{const a=[];while(k){a.unshift(k);k=nodes[k].parent}return a};
const name=k=>nodes[k].name;
const short=k=>nodes[k].tier==='末梢'||k===10102?nodes[k].brief:[10003,10186].includes(k)?name(k):name(k).replace(/^[左右]/,'');
const phase=()=>steps[at].id;
function build(k){
 current=k;stages=route(k);steps=[];
 for(const id of stages){
  const {frames,base,parent}=nodes[id];
  frames.forEach((a,j)=>{if(j||!parent)steps.push({a,id:j<=base&&parent?parent:id,stop:j===frames.length-1?id:0})});
 }
 path=steps.map(x=>x.a.slice(0,3));forward=steps.map(x=>x.a.slice(3,6));up=steps.map(x=>x.a.slice(6,9));
 ijk=path.map(p=>p.map((v,j)=>Math.round(v/(j===2?.699999988079071:310/512))));
 $('track').max=steps.length-1;
}
const poseName=()=>phase()===10000&&!steps[at].stop?'気管':name(phase());
function setGoal(k){
 pause();
 goal=k;notice='';$('goal').value=k||'';$('go').disabled=!k;
 fullRoute=route(k).flatMap(id=>nodes[id].frames.map(a=>a.slice(0,3)));
 lastBar='';paintTree();paintCT();controls()
}
function pick(k){
 pause();
 if(k&&nodes[k])setGoal(k);
 else{notice='この位置に選択できる枝はありません';controls()}
}
function pause(){clearTimeout(timer);playing=false;$('play').textContent='再生'}
function move(k,auto=false){if(!auto)pause();manual=null;at=clamp(k,0,steps.length-1);notice='';schedule()}
function tick(){
 if(!playing)return;
 if(at>=steps.length-1){pause();return}
 let j=at+1;
 while(j<steps.length-1&&!steps[j].stop&&j-at<3&&Math.hypot(...sub(path[j],path[at]))<.82)j++;
 move(j,true);timer=setTimeout(tick,steps[j].stop?580:65)
}
function play(){
 if(playing){pause();return}
 if(at===steps.length-1){if(at===0)return;move(0)}
 playing=true;$('play').textContent='停止';timer=setTimeout(tick,90)
}
function jump(k){
 history=[];pan=tilt=roll=0;build(k||10000);move(k?steps.length-1:0)
}
function enter(k){
 const id=steps[at].stop;
 if(!id||!nodes[id].children.includes(k))return;
 history=history.filter(s=>s.at<at);
 history.push({at,id,pan,tilt,roll});
 build(k);pan=tilt=roll=0;move(at);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)move(steps.length-1);else play()
}
function previous(){
 let i=at-1;while(i>0&&!steps[i].stop)i--;
 if(i<0)return;
 let state=history.find(s=>s.at===i);
 history=history.filter(s=>s.at<i);
 build(steps[i].stop||10000);
 pan=state?.pan||0;tilt=state?.tilt||0;roll=state?.roll||0;move(i)
}

const plus=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]), sub=(a,b)=>plus(a,b,-1);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], unit=a=>a.map(x=>x/Math.hypot(...a));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const mix=(a,b,t)=>a.map((x,i)=>x*Math.cos(t)+b[i]*Math.sin(t));
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
let P,N,T,xyz,light;
let pan=0,tilt=0,roll=0,orbit=0,elev=0,zoom=1,show=true,ctScale=1.65;
let pending=0,settle=0,scopeDepth,scopeProj,ctImage,treeBase,treeProj;
const unpack=async (key,Type)=>{
 const h=data[key].join('');
 const bytes=new Uint8Array(h.length/2);
 const digits=new Uint8Array(128);
 for(let i=0;i<16;i++)digits['0123456789abcdef'.charCodeAt(i)]=i;
 for(let i=0;i<bytes.length;i++)bytes[i]=(digits[h.charCodeAt(i*2)]<<4)|digits[h.charCodeAt(i*2+1)];
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Type(await new Response(stream).arrayBuffer());
};
// 固定シードの微細な枝分かれと色むら。資料画像や実在の血管走行は使用しない。
function tissueMap(){
  let seed=31021
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const n=1024,canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.fillStyle='black';ctx.fillRect(0,0,n,n)
  ctx.lineCap=ctx.lineJoin='round'
  function sprout(x,y,angle,length,width,depth){
    const count=Math.ceil(length/4)
    let bend=0
    const drift=(random()-.5)*.045
    for(let i=0;i<count;i++){
      const t=i/count
      bend=.72*bend+.135*(random()-.5)
      angle+=bend+drift+(random()-.5)*.25
      const X=x+4*Math.cos(angle),Y=y+4*Math.sin(angle)
      const w=width*(1-.74*t)
      const k=.25+.52*Math.min(1,w/2)
      for(const a of [-n,0,n])for(const b of [-n,0,n]){
        if(x+a < -12||x+a > n+12||y+b < -12||y+b>n+12)continue
        ctx.beginPath();ctx.moveTo(x+a,y+b);ctx.lineTo(X+a,Y+b)
        ctx.strokeStyle='rgba(255,255,255,'+(k*.22)+')';ctx.lineWidth=w*2.65;ctx.stroke()
        ctx.strokeStyle='rgba(255,255,255,'+k+')';ctx.lineWidth=w;ctx.stroke()
      }
      if(depth&&i>3&&random()<.091){
        const a=angle+(random()>.5?1:-1)*(.38+random()*.85)
        sprout(X,Y,a,length*(.24+.36*random()),w*.71,depth-1)
      }
      x=X;y=Y
    }
  }
  for(let i=0;i<95;i++)sprout(random()*n,random()*n,random()*Math.PI*2,65+random()*203,.68+random()*2.05,3)
  const data=ctx.getImageData(0,0,n,n).data
  // 周期境界のある濃淡場を別チャンネルに格納。画面に固定された模様を避ける。
  const plane=new Float32Array(n*n)
  function octave(size,amp){
    const grid=Float32Array.from({length:size*size},()=>random()-.5)
    const cell=n/size
    const ease=t=>t*t*(3-2*t)
    for(let y=0;y<n;y++){
      const j=Math.floor(y/cell),q=ease(y/cell-j),a=j*size,b=(j+1)%size*size
      for(let x=0;x<n;x++){
        const i=Math.floor(x/cell),m=(i+1)%size,s=ease(x/cell-i)
        plane[y*n+x]+=amp*((1-q)*((1-s)*grid[a+i]+s*grid[a+m])+q*((1-s)*grid[b+i]+s*grid[b+m]))
      }
    }
  }
  octave(8,.64);octave(16,.49);octave(32,.29);octave(64,.16);octave(128,.09)
  for(let i=0;i<plane.length;i++)data[i*4+1]=128+plane[i]*206
  plane.fill(0)
  octave(64,.64);octave(128,.46);octave(256,.42);octave(512,.32)
  for(let i=0;i<plane.length;i++){
    data[i*4+2]=128+plane[i]*191
    data[i*4+3]=255*random()
  }
  // A diffuse component of the same branching map beneath the clear film.
  // The separable kernel wraps at the tile seam. Leave the grain map intact.
  const layer=new Float32Array(n*n),soft=new Uint8Array(n*n);
  for(let i=0;i<n*n;i++){
    const row=i&~1023;
    let val=0;
    for(let j=-4;j<=4;j++)val+=(5-Math.abs(j))*data[(row+((i+j)&1023))*4];
    layer[i]=val/25;
  }
  for(let i=0;i<n*n;i++){
    let val=0;
    for(let j=-4;j<=4;j++)val+=(5-Math.abs(j))*layer[(i+j*n)&(n*n-1)];
    soft[i]=Math.round(val/25);
  }
  plexus=soft;
  return data
}
let plexus,tissue,fibre,bend,aux,wall,central,wallsOn=false;
function sample(u,v,channel){
  let a=Math.floor(u),b=Math.floor(v),x=u-a,y=v-b;
  if(channel===4){
    const j=(b&1023)<<10,l=((b+1)&1023)<<10,i=a&1023,h=(a+1)&1023;
    return ((plexus[j+i]*(1-x)+plexus[j+h]*x)*(1-y)+(plexus[l+i]*(1-x)+plexus[l+h]*x)*y)/255;
  }
  let j=(b&1023)<<12,l=((b+1)&1023)<<12,i=((a&1023)<<2)+channel,h=(((a+1)&1023)<<2)+channel;
  return ((tissue[j+i]*(1-x)+tissue[j+h]*x)*(1-y)+(tissue[l+i]*(1-x)+tissue[l+h]*x)*y)/255;
}
function tile(a,b,c,A,B,C,ch){
  return sample(c,b,ch)*A+sample(a,c,ch)*B+sample(a,b,ch)*C;
}
function illumination(x,y,z,dx,dy,d,amount){
  const length=Math.sqrt(dx*dx+dy*dy+1);
  const spec=clamp((x*dx+y*dy+z)/length,0,1);
  return (28*Math.pow(spec,14)+97*Math.pow(spec,98)+amount*Math.pow(spec,512))/(.84+.42*d*d);
}

function basis(){
 let f=forward[at],u=up[at],r=cross(f,u);
 let x=mix(r,u,roll),y=mix(u,r,-roll);
 let front=mix(f,x,pan),right=mix(x,f,-pan);
 return [right,mix(y,front,-tilt),mix(front,y,tilt)];
}
// Perspective correct depth and normal interpolation. Positive camera z points forward.
// Inner view only. Each parent triangle is sampled on a regular
// barycentric grid. A shared edge uses only its two endpoint normals.
// The native mesh still supplies route visibility, CT and tree picking.
function grid(count){
 const lattice=[],pieces=[];
 for(let i=0;i<=count;i++){
   const start=lattice.length;
   for(let j=0;j<=count-i;j++){
     const id=start+j,next=id+count+1-i;
     lattice.push([(count-i-j)/count,i/count,j/count]);
     if(i+j<count)pieces.push([id,next,id+1]);
     if(i+j<count-1)pieces.push([next,next+1,id+1]);
   }
 }
 return {lattice,pieces};
}
const standardGrid=grid(6),microGrid=grid(12);
// Estimate a small normal correction from immediate neighbours only.
// Subtract the curvature expected for an already smooth tube.
let drift,localNormal;
function fitLocalWall(){
 const sum=new Float32Array(P.length/3),weights=new Float32Array(sum.length);
 drift=new Float32Array(P.length);
 localNormal=new Float32Array(P.length);
 // Normals from the one-ring of incident faces keep adjacent samples
 // on the same rounded surface at highly magnified terminal bends.
 for(let j=0;j<T.length;j+=3){
   const a=3*T[j],b=3*T[j+1],c=3*T[j+2];
   const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
   const X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2];
   const U=y*Z-z*Y,V=z*X-x*Z,W=x*Y-y*X;
   const r=1/Math.sqrt(Math.sqrt(U*U+V*V+W*W)+.0001);
   for(const i of [a,b,c]){
     localNormal[i]+=U*r;localNormal[i+1]+=V*r;localNormal[i+2]+=W*r;
   }
 }
 for(let i=0;i<P.length;i+=3){
   const scale=32767/(Math.hypot(localNormal[i],localNormal[i+1],localNormal[i+2])||1);
   for(let k=i;k<i+3;k++)localNormal[k]=.81*localNormal[k]*scale+.19*N[k];
   const inv=32767/(Math.hypot(localNormal[i],localNormal[i+1],localNormal[i+2])||1);
   for(let k=i;k<i+3;k++)localNormal[k]*=inv;
 }
 function add(i,j){
   const a=3*i,b=3*j;
   let q=0;
   for(let k=0;k<3;k++)q+=(P[b+k]-P[a+k])*(.63*localNormal[a+k]+.37*localNormal[b+k])/32767;
   sum[i]+=q;weights[i]++;
 }
 for(let j=0;j<T.length;j+=3){
   const a=T[j],b=T[j+1],c=T[j+2];
   add(a,b);add(b,c);add(c,a);add(b,a);add(c,b);add(a,c);
 }
 for(let i=0;i<sum.length;i++){
   const h=clamp(.91*sum[i]/(weights[i]||1),-.096,.096)/32767;
   for(let k=i*3;k<i*3+3;k++)drift[k]=h*localNormal[k];
 }
}
// Fit an arc to the two tangent planes, limiting the lift at sharp ridges.
function edgeLift(a,b,w1,w2,out){
 const weight=Math.min(w1,w2);
 const ax=localNormal[a]/32767,ay=localNormal[a+1]/32767,az=localNormal[a+2]/32767;
 const bx=localNormal[b]/32767,by=localNormal[b+1]/32767,bz=localNormal[b+2]/32767;
 const x=P[a]-P[b]+w1*drift[a]-w2*drift[b];
 const y=P[a+1]-P[b+1]+w1*drift[a+1]-w2*drift[b+1];
 const z=P[a+2]-P[b+2]+w1*drift[a+2]-w2*drift[b+2];
 const scale=weight*clamp(1.6+ax*bx+ay*by+az*bz,0,1);
 const h=clamp(x*ax+y*ay+z*az,-.66,.66)*scale;
 const k=clamp(-x*bx-y*by-z*bz,-.66,.66)*scale;
 out[0]=h*ax;out[1]=h*ay;out[2]=h*az;
 out[3]=k*bx;out[4]=k*by;out[5]=k*bz;
}
function arcOffset(edge,i,d){
 return (.5+.5*d)*edge[i]+(.5-.5*d)*edge[i+3];
}
function raster(ctx,eye,axes,inner,scale,faceList,nativeWall=false){
 if(!inner)pickTree=new Uint16Array(ctx.canvas.width**2);
 const size=ctx.canvas.width,m=size/2,[r,u,f]=axes;
 const depth=new Float32Array(size*size), pixels=ctx.createImageData(size,size),rgba=pixels.data;
 const project=q=>{
   let v=sub(q,eye),z=dot(f,v),k=inner?scale/z:scale;
   return [m+k*dot(r,v),m-k*dot(u,v),z];
 };
 const detail=inner?clamp((3.45-reachAt(at))/1.1,0,1)*.74:0;
 for(let a=0;a<P.length;a+=3){
   let x=P[a]-eye[0],y=P[a+1]-eye[1],z=P[a+2]-eye[2];
   let w=x*f[0]+y*f[1]+z*f[2],k=inner?scale/Math.max(.03,w):scale;
   xyz[a]=m+k*(x*r[0]+y*r[1]+z*r[2]);xyz[a+1]=m-k*(x*u[0]+y*u[1]+z*u[2]);xyz[a+2]=w;
   let X=N[a]/32767,Y=N[a+1]/32767,Z=N[a+2]/32767;
   if(detail){
     X+=detail*(localNormal[a]/32767-X);
     Y+=detail*(localNormal[a+1]/32767-Y);
     Z+=detail*(localNormal[a+2]/32767-Z);
   }
   light[a]=X*r[0]+Y*r[1]+Z*r[2];light[a+1]=X*u[0]+Y*u[1]+Z*u[2];light[a+2]=X*f[0]+Y*f[1]+Z*f[2];
 }
 const lum=new Float32Array(size*size),surface=inner?new Float32Array(size*size*25):null;
 const reach=inner?reachAt(at):1;
 // Near a terminal wall the eye may be just inside the native surface.
 // Reduce the correction continuously before the tip approaches the eye.
 const strength=inner&&!nativeWall?clamp((12-reach)/4,0,1):0;
 const refine=strength>0;
 const pick=refine?new Float32Array(depth.length):null;
 const {lattice,pieces}=inner&&reach<2.85?microGrid:standardGrid;
 const local=new Float32Array(lattice.length*3),ab=[],bc=[],ca=[];
 const influence=refine?new Float32Array(P.length/3):null;
 if(refine){

   for(let i=0;i<P.length;i+=3){
     const x=P[i]-eye[0],y=P[i+1]-eye[1],z=P[i+2]-eye[2];
     const rr=x*x+y*y+z*z;
     if(rr>=196||central[i/3])continue;
     const d=clamp((196-rr)/96,0,1);
     influence[i/3]=d*d*(3-2*d)*strength;
   }
 }
 for(let j=0;j<faceList.length;j+=3){
   const a=3*faceList[j],b=3*faceList[j+1],c=3*faceList[j+2];
   if(inner&&xyz[a+2]<=0&&xyz[b+2]<=0&&xyz[c+2]<=0&&
      (!refine||Math.max(xyz[a+2],xyz[b+2],xyz[c+2])<-.33))continue;
   if(refine)draw(j,xyz,a,b,c,a,b,c,pick,true,false);
   if(!refine||!(influence[a/3]||influence[b/3]||influence[c/3])){
     draw(j,xyz,a,b,c,a,b,c,depth,false,false);continue;
   }
   // Skip only patches wholly outside the view, allowing for the
   // bounded drift and arc lift even at the edge of the field.
   const front=Math.max(xyz[a+2],xyz[b+2],xyz[c+2]);
   const margin=.34*scale+(.34+Math.max(0,front))*m;
   const za=Math.max(.03,xyz[a+2]),zb=Math.max(.03,xyz[b+2]),zc=Math.max(.03,xyz[c+2]);
   const X=(xyz[a]-m)*za,Y=(xyz[b]-m)*zb,Z=(xyz[c]-m)*zc;
   if(Math.min(X,Y,Z)>margin||Math.max(X,Y,Z)<-margin)continue;
   const U=(xyz[a+1]-m)*za,V=(xyz[b+1]-m)*zb,W=(xyz[c+1]-m)*zc;
   if(Math.min(U,V,W)>margin||Math.max(U,V,W)<-margin)continue;
   edgeLift(a,b,influence[a/3],influence[b/3],ab);
   edgeLift(b,c,influence[b/3],influence[c/3],bc);
   edgeLift(c,a,influence[c/3],influence[a/3],ca);
   for(let i=0;i<lattice.length;i++){
     const [s,t,v]=lattice[i],st=s*t,tv=t*v,vs=v*s;
     const ds=s*influence[a/3],dt=t*influence[b/3],dv=v*influence[c/3];
     const x0=P[a]*s+P[b]*t+P[c]*v-eye[0];
     const y0=P[a+1]*s+P[b+1]*t+P[c+1]*v-eye[1];
     const z0=P[a+2]*s+P[b+2]*t+P[c+2]*v-eye[2];
     // Limit the displacement per sample, including the interior of a
     // large triangle spanning the tip. Adjacent patches agree on edges.
     const rr=x0*x0+y0*y0+z0*z0;
     const q=rr>=.49?1:clamp((Math.sqrt(rr)-.095)/.345,0,1);
     const weight=q*q*(3-2*q);
     const x=x0+weight*(ds*drift[a]+dt*drift[b]+dv*drift[c]+st*arcOffset(ab,0,s-t)+tv*arcOffset(bc,0,t-v)+vs*arcOffset(ca,0,v-s));
     const y=y0+weight*(ds*drift[a+1]+dt*drift[b+1]+dv*drift[c+1]+st*arcOffset(ab,1,s-t)+tv*arcOffset(bc,1,t-v)+vs*arcOffset(ca,1,v-s));
     const z=z0+weight*(ds*drift[a+2]+dt*drift[b+2]+dv*drift[c+2]+st*arcOffset(ab,2,s-t)+tv*arcOffset(bc,2,t-v)+vs*arcOffset(ca,2,v-s));
     const w=x*f[0]+y*f[1]+z*f[2],k=scale/Math.max(.03,w);
     local[3*i]=m+k*(x*r[0]+y*r[1]+z*r[2]);local[3*i+1]=m-k*(x*u[0]+y*u[1]+z*u[2]);local[3*i+2]=w;
   }
   for(const [i,l,h] of pieces)draw(j,local,i*3,l*3,h*3,a,b,c,depth,false,true);
 }
 function draw(j,pts,a,b,c,oa,ob,oc,depth,nativeOnly,patch){
   if(inner&&pts[a+2]<=0&&pts[b+2]<=0&&pts[c+2]<=0)return;
   // A straddling face needs a true ray/triangle test. Clamping a vertex
   // behind the observer can project a false edge into a narrow lumen.
   if(inner&&(pts[a+2]<.03||pts[b+2]<.03||pts[c+2]<.03)){
     const space=i=>[(pts[i]-m)*Math.max(.03,pts[i+2])/scale,(pts[i+1]-m)*Math.max(.03,pts[i+2])/scale,pts[i+2]];
     const A=space(a),B=space(b),C=space(c),max=Math.max(A[2],B[2],C[2])*m/scale;
     if(Math.min(A[0],B[0],C[0])>max||Math.max(A[0],B[0],C[0])<-max||Math.min(A[1],B[1],C[1])>max||Math.max(A[1],B[1],C[1])<-max)return;
     const ra=cross(B,C),rb=cross(C,A),rc=cross(A,B),det=dot(A,ra);
     if(Math.abs(det)<1e-14)return;
     for(let y=0;y<size;y++)for(let x=0;x<size;x++){
       const u=(x-m)/scale,v=(y-m)/scale;
       let s=(ra[0]*u+ra[1]*v+ra[2])/det;
       if(s<-.000001)continue;
       let t=(rb[0]*u+rb[1]*v+rb[2])/det;
       if(t<-.000001)continue;
       let w=(rc[0]*u+rc[1]*v+rc[2])/det;
       if(w<-.000001)continue;
       let inv=s+t+w,idx=y*size+x;
       if(inv<=depth[idx])continue;
       depth[idx]=inv;
       if(nativeOnly)continue;
       s/=inv;t/=inv;w/=inv;
       if(patch){
         const A=lattice[a/3],B=lattice[b/3],C=lattice[c/3];
         const v=A[1]*s+B[1]*t+C[1]*w;
         w=A[2]*s+B[2]*t+C[2]*w;t=v;s=1-t-w;
       }
       const off=idx*25,U=faceList[j]*8,V=faceList[j+1]*8,W=faceList[j+2]*8;
       for(let z=0;z<8;z++)surface[off+z]=wall[U+z]*s+wall[V+z]*t+wall[W+z]*w;
       for(let z=0;z<8;z++)surface[off+z+12]=fibre[U+z]*s+fibre[V+z]*t+fibre[W+z]*w;
       for(let m0=0;m0<4;m0++)surface[off+20+m0]=(aux[(U>>1)+m0]*s+aux[(V>>1)+m0]*t+aux[(W>>1)+m0]*w)/127;
       surface[off+24]=(bend[j]*s*t+bend[j+1]*t*w+bend[j+2]*w*s)/300;
       let nx=light[oa]*s+light[ob]*t+light[oc]*w,ny=light[oa+1]*s+light[ob+1]*t+light[oc+1]*w,nz=light[oa+2]*s+light[ob+2]*t+light[oc+2]*w;
       let norm=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
       surface[off+8]=nx/norm;surface[off+9]=ny/norm;surface[off+10]=nz/norm;surface[off+11]=central[faceList[j]]*s+central[faceList[j+1]]*t+central[faceList[j+2]]*w
     }
     return;
   }
   let x=pts[a],y=pts[a+1],x1=pts[b],y1=pts[b+1],x2=pts[c],y2=pts[c+1];
   let l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),h=Math.min(size-1,Math.floor(Math.max(x,x1,x2)));
   if(l>h)return;
   let t=Math.max(0,Math.ceil(Math.min(y,y1,y2))),end=Math.min(size-1,Math.floor(Math.max(y,y1,y2)));
   if(t>end)return;
   let X=x1-x,Y=y1-y,A=x2-x,B=y2-y,det=X*B-Y*A;
   if(Math.abs(det)<.00001)return;
   let da=inner?1/Math.max(.03,pts[a+2]):400-pts[a+2],db=inner?1/Math.max(.03,pts[b+2]):400-pts[b+2],dc=inner?1/Math.max(.03,pts[c+2]):400-pts[c+2];
   for(let v=t;v<=end;v++)for(let i=l;i<=h;i++){
     let w1=((i-x)*B-(v-y)*A)/det,w2=((v-y)*X-(i-x)*Y)/det,w0=1-w1-w2;
     if(w1<-.000001||w2<-.000001||w0<-.000001)continue;
     let idx=v*size+i,inv=da*w0+db*w1+dc*w2;
     if(inv<=depth[idx])continue;
     depth[idx]=inv;
     if(nativeOnly)continue;
     if(inner){w0*=da/inv;w1*=db/inv;w2*=dc/inv}
     if(patch){
       const p=lattice[a/3],q=lattice[b/3],z=lattice[c/3];
       const v=p[1]*w0+q[1]*w1+z[1]*w2;
       w2=p[2]*w0+q[2]*w1+z[2]*w2;w1=v;w0=1-w1-w2;
     }
     let nx=light[oa]*w0+light[ob]*w1+light[oc]*w2,ny=light[oa+1]*w0+light[ob+1]*w1+light[oc+1]*w2,nz=light[oa+2]*w0+light[ob+2]*w1+light[oc+2]*w2;
     let norm=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
     if(inner){
       const offset=idx*25,U=faceList[j]*8,V=faceList[j+1]*8,W=faceList[j+2]*8;
       for(let g=0;g<8;g++)surface[offset+g]=wall[U+g]*w0+wall[V+g]*w1+wall[W+g]*w2;
       for(let g=0;g<8;g++)surface[offset+g+12]=fibre[U+g]*w0+fibre[V+g]*w1+fibre[W+g]*w2;
       for(let m0=0;m0<4;m0++)surface[offset+20+m0]=(aux[(U>>1)+m0]*w0+aux[(V>>1)+m0]*w1+aux[(W>>1)+m0]*w2)/127;
       surface[offset+24]=(bend[j]*w0*w1+bend[j+1]*w1*w2+bend[j+2]*w2*w0)/300;
       surface[offset+8]=nx/norm;surface[offset+9]=ny/norm;surface[offset+10]=nz/norm;surface[offset+11]=central[faceList[j]]*w0+central[faceList[j+1]]*w1+central[faceList[j+2]]*w2;
     }else {pickTree[idx]=ownerTree[faceList[j+(w0>=w1&&w0>=w2?0:w1>w2?1:2)]];lum[idx]=clamp((-.36*nx+.59*ny-.72*nz)/norm,0,1);}
   }
 }
 // If any previously covered ray in the circle escapes the surface,
 // render this frame on the native mesh. Never paint over a missing ray.
 if(refine){
   for(let i=0;i<depth.length;i++){
     if(depth[i]>0||!pick[i])continue;
     const x=i%size-m,y=Math.floor(i/size)-m;
     if(x*x+y*y<=m*m)return raster(ctx,eye,axes,inner,scale,faceList,true);
   }
 }
 for(let i=0;i<depth.length;i++){
   let w=depth[i];if(!w)continue;
   const k=4*i;
   if(inner){
     let x=(i%size-m)/m,y=(Math.floor(i/size)-m)/m,s=x*x+y*y;
     if(s>1)continue;
     let distance=Math.sqrt(1+s*m*m/(scale*scale))/w;
     // Local, perspective-correct triplanar material on the local display surface.
     const pos=i*25,dx=x*m/scale,dy=-y*m/scale;
     const a=eye[0]+(f[0]+dx*r[0]+dy*u[0])/w,b=eye[1]+(f[1]+dx*r[1]+dy*u[1])/w,c=eye[2]+(f[2]+dx*r[2]+dy*u[2])/w;
     let nx=surface[pos+8],ny=surface[pos+9],nz=surface[pos+10];
     const vx=nx*r[0]+ny*u[0]+nz*f[0],vy=nx*r[1]+ny*u[1]+nz*f[1],vz=nx*r[2]+ny*u[2]+nz*f[2];
     let A=Math.abs(vx*vx*vx),B=Math.abs(vy*vy*vy),C=Math.abs(vz*vz*vz);
     const sum=1/(A+B+C+.00001);A*=sum;B*=sum;C*=sum;
     const tx=56*(a+.17*b-.19*c),ty=56*(b+.23*a+.16*c),tz=56*(c+.18*a-.13*b);
     const coarse=tile(tx*.53+174,ty*.53+250,tz*.53+383,A,B,C,1)-.5;
     const ta=tx+coarse*16,tb=ty-coarse*17,tc=tz+coarse*14;
     let fine=tile(ta,tb,tc,A,B,C,2)-.5,grain=tile(ta*1.81,tb*1.81,tc*1.81,A,B,C,2)-.5;
     const hue=.58*coarse+.42*(tile(ta,tb,tc,A,B,C,1)-.5);
     const vessels=.71*tile(ta,tb,tc,A,B,C,0)+.29*tile(ta*1.47+531,tb*1.47+154,tc*1.47+81,A,B,C,0);
     const stain=tile(ta*.47+511,tb*.47+147,tc*.47+231,A,B,C,2)-.5;
     let amp=surface[pos],mem=surface[pos+2],crest=surface[pos+7];
     let ring=0,fold=0,skin=0,wetLine=0;
     if(amp>.003&&mem<.36){
       const phase=surface[pos+1]/amp;
       const offset=.062*Math.sin(.34*a+.29*b+.1*c)+.041*Math.sin(.55*b-.4*a)+.044*Math.sin(phase*2.91)+.022*coarse;
       amp*=.89+.10*Math.sin(.31*a+.14*b-.29*c)+.13*Math.sin(phase*1.59+.22*b)+.22*hue;
       const angle=(phase+offset)*6.2831853,cos=Math.cos(angle);
       // A broad ivory arc beneath the epithelium. The interspace remains warm.
       const crown=clamp(.61+.55*cos,0,1);
       skin=amp*crown*(1.51-.51*crown);
       ring=amp*(.63*cos-.09*Math.cos(2*angle));
       let bump=(.075*Math.sin(angle)-.012*Math.sin(2*angle))*(.9+.2*coarse)*amp/Math.max(.001,surface[pos]);
       let ax=surface[pos+4],ay=surface[pos+5],az=surface[pos+6];
       nx+=bump*(r[0]*ax+r[1]*ay+r[2]*az);
       ny+=bump*(u[0]*ax+u[1]*ay+u[2]*az);
       nz+=bump*(f[0]*ax+f[1]*ay+f[2]*az);
     }
     // A single continuous fold field follows parent and daughter walls, independent of camera roll.
     let fibreWhite=0,muscle=0;
     const lung=surface[pos+18];
     if(mem>.002||lung>.002){
       const p=surface[pos+12],q=surface[pos+13],base=surface[pos+15];
       const phi=Math.atan2(q,p)+surface[pos+24];
       const quality=clamp(1.08*(p*p+q*q),0,1);
       const track=surface[pos+16];
       const fade=quality*(1-.82*crest)*clamp(1.56-distance/reach*.56,0,1);
       const wobble=.17*Math.sin(.32*a+.19*b+.11*c)+.13*coarse;
       const spacing=12*phi+.38*Math.sin(3*phi+.21)+.24*Math.sin(5*phi-.4)+wobble;
       const strength=.83+.18*Math.sin(5*phi+.16*a)+.12*Math.cos(3*phi-.28*b)+.18*hue;
       const x0=.5+.5*Math.cos(spacing);
       const power=clamp(8-4.4*base-1.7*track+1.25*Math.sin(phi*4+.2*c),3,10);
       const ridge=Math.pow(x0,power);
       const shoulder=Math.sin(spacing)*Math.pow(x0,power*.68);
       const dorsal=mem;
       const pale=lung*(.61+.57*base)+.66*track;
       const relief=fade*strength;
       // Fine uneven bundles remain attached to the posterior wall through the carina.
       const backPhase=surface[pos+3]/Math.max(.001,mem)+.38*Math.sin(3*phi+.21)+.24*Math.sin(5*phi-.4)+1.15*wobble+.09*stain;
       const band=.5+.5*Math.cos(backPhase);
       const narrow=band*band*band*band, thread=narrow*narrow;
       const twin=.5+.5*Math.cos(backPhase+.94+.19*Math.sin(4*phi+.37*c));
       const pair=twin*twin*twin*twin;
       fold=dorsal*relief*(.78*thread+.14*narrow+.26*pair*pair-.166);
       fibreWhite=relief*pale*(ridge-.096);
       const bump=relief*(.090*dorsal*Math.sin(backPhase)*narrow+.125*pale*shoulder);
       const X=surface[pos+20],Y=surface[pos+21],Z=surface[pos+22];
       nx+=bump*(r[0]*X+r[1]*Y+r[2]*Z);
       ny+=bump*(u[0]*X+u[1]*Y+u[2]*Z);
       nz+=bump*(f[0]*X+f[1]*Y+f[2]*Z);
       if(lung>.02){
         const s0=surface[pos+14]/Math.max(.01,1-surface[pos+11]);
         const arc=2.46*s0+.44*Math.sin(.75*s0+2*phi)+.24*coarse;
         muscle=fade*lung*(1-.72*ridge)*Math.sin(arc);
         const pool=clamp(.33+1.25*coarse+.33*Math.sin(.61*a+.37*b-.35*c)+.68*stain,0,1);
         const edge=.5+.5*Math.cos(arc+.68+stain*.31);
         wetLine=lung*(.19+.81*pool)*Math.pow(edge,18);
       }
     }
     const ray=Math.sqrt(1+dx*dx+dy*dy),dir=(nx*dx+ny*dy+nz)>=0?1:-1;
     const mag=dir/Math.sqrt(nx*nx+ny*ny+nz*nz+.000001);
     nx*=mag;ny*=mag;nz*=mag;
     const facing=clamp((nx*dx+ny*dy+nz)/ray,0,1);
     const h=distance/reach;
     // One mucosal base, falloff and fluid film for all airway classes.
     // Structural terms still describe the rings, folds and posterior wall.
     const tangent=1-facing;
     const transmission=clamp(.48+.75*hue+.44*stain+.20*coarse,0,1);
     const lum0=.374+.685*Math.sqrt(facing+(.05+.045*transmission)*tangent);
     const wash=tile(tx*.84+550,ty*.84+97,tz*.84+232,A,B,C,1)-.5;
     const blush=(.62*wash+.38*stain);
     const hairline=tile(tx*2.18+290,ty*2.18+120,tz*2.18+110,A,B,C,0);
     let intensity=lum0*(1.297)/(1+.533*h*h)*(1-.326*s);
     intensity*=1+.042*ring+.057*fold+.051*fibreWhite+.055*muscle+.24*crest;
     const tint=93*hue+22*stain+19*fine+9*grain+30*wash+12*ring+22*fold+22*fibreWhite+11*muscle+21*crest;
     // Wall-bound colour under a variable clear coat. The deep surface is opaque.
     const halo=.71*tile(ta,tb,tc,A,B,C,4)+.29*tile(ta*1.47+531,tb*1.47+154,tc*1.47+81,A,B,C,4);
     const blood=(hairline*.31+vessels*(.63+.25*mem+.075+.15*skin+.20*stain))*(.74+.53*transmission);
     const diffuse=halo*(.66+.04+.28*transmission);
     const veil=(transmission-.45);
     const red=215+14*blush+.55*tint+11*skin+4*mem-16*blood-10*diffuse+7*veil;
     const green=140-24*blush+1.16*tint+19*skin+6*mem-59*blood-58*diffuse-21*veil;
     const blue=97-18*blush+1.02*tint+16*skin+7*mem+14*fibreWhite+12*fold-38*blood-36*diffuse-13*veil;
     const qx=nx+fine*.127,qy=ny+grain*.14,qz=nz+coarse*.048;
     let g=1/Math.sqrt(qx*qx+qy*qy+qz*qz),moist=66+358*clamp(.39+2*grain+fine,0,1);
     const shift=.104/(.28+h);
     let flash=illumination(qx*g,qy*g,qz*g,dx+shift,dy+.54*shift,h,moist)+.64*illumination(qx*g,qy*g,qz*g,dx-.89*shift,dy-.42*shift,h,moist);
     // Separate the wider moving highlight from broken specular reflections in the fluid film.
     const gloss=clamp(.43+1.27*hue+.26*fine+.34*stain,0,1);
     const wet=clamp((.58*fine+.42*grain-.188)*7,0,1);
     const coat=clamp((facing-.325)*1.79,0,1)*(1-.83*s);
     const film=tile(ta*.48+44,tb*.48+252,tc*.48+30,A,B,C,2)-.5;
     const beading=.19+.87*film+1.52*fine+.24*stain+1.95*grain;
     const glint=clamp((wetLine*beading-.17)*3.3,0,1);
     const pool=clamp(.3+1.8*film+1.4*stain+.95*wash,0,1);
     const pearl=clamp((.51*fine+.49*grain-.109)*8.1,0,1);
     const wetPeak=pool*pool*pearl*pearl*coat;
     flash=flash*.76+wetPeak*(165+138*gloss)/(1+1.56*h*h);
     flash+=((gloss*(13+20*Math.pow(facing,4))+wet*wet*(87+149*gloss)*facing*facing)+coat*((260+90*fine)*glint*glint+23*wetLine))/(1+1.25*h*h);
     const sheen=(.6+.65*transmission)*(.42+.58*gloss)/(1+1.23*h*h);
     const rim=tangent*tangent*facing*6.75;
     const fleck=clamp((film*.72+grain*.55+fine*.9-.14)*6.3,0,1);
     flash+=sheen*(rim*(6+33*fleck*fleck)+5*pool+26*wetLine*pool);
     let noise=(tile(ta,tb,tc,A,B,C,3)-.5)*7;
     if(reach<4.2){const fade=clamp((4.2-reach)/2.6,0,1);intensity*=1-.27*fade;flash*=1-.42*fade}
     // Compress the close light without erasing capillary colour.
     const close=clamp((.47-distance)/.38,0,1);
     intensity*=1-.25*close;
     flash*=1-.53*close;
     flash=flash>85?85+(flash-85)/(1+.004*(flash-85)):flash;
     // Compress bright diffuse light before adding the specular layer.
     if(intensity>.94)intensity=.94+(intensity-.94)/(1+1.5*(intensity-.94));
     const scatter=(.34+.66*transmission)*intensity*tangent;
     rgba[k]=18+red*intensity+11*scatter+flash+noise;
     rgba[k+1]=9+green*intensity+2*scatter+flash*.99+noise;
     rgba[k+2]=6+blue*intensity+flash*.9+noise;
     if(wallsOn&&surface[pos+11]>.01){
       const mix=clamp((mem-.18)/.64,0,1),falloff=clamp((h-.84)/1.07,0,1);
       const alpha=(.27+.23*mix)*surface[pos+11]*(1-falloff*falloff*(3-2*falloff));
       rgba[k]=rgba[k]*(1-alpha)+(255-248*mix)*alpha;
       rgba[k+1]=rgba[k+1]*(1-alpha)+(167+55*mix)*alpha;
       rgba[k+2]=rgba[k+2]*(1-alpha)+(33+187*mix)*alpha;
     }
   }else{
     let v=.34+.66*lum[i];rgba[k]=245*v;rgba[k+1]=238*v;rgba[k+2]=214*v;
   }
   rgba[k+3]=255;
 }
 // Small optical point spread at occluding edges only. Depth and hit tests stay exact.
 if(inner&&size>=400){
   const src=rgba.slice();
   for(let i=size+1;i<depth.length-size-1;i++){
     const k=i*4,w=depth[i];if(!src[k+3])continue;
     const contrast=Math.max(Math.abs(w-depth[i-1]),Math.abs(w-depth[i+1]),Math.abs(w-depth[i-size]),Math.abs(w-depth[i+size]))/w;
     if(contrast<.024||!src[k-1]||!src[k+7]||!src[k-4*size+3]||!src[k+4*size+3])continue;
     const strength=.17*clamp((contrast-.024)*11,0,1);
     for(let a=k;a<k+3;a++)rgba[a]+=strength*(src[a-4]+src[a+4]+src[a-size*4]+src[a+size*4]-4*src[a])
   }
 }
 // A short diffusive tail at the back of a narrow field.
 if(inner&&reach<6&&size>=280){
   const src=rgba.slice(),R=Math.ceil(size*.005),fade=clamp((6-reach)/2,0,1);
   for(let y=R;y<size-R;y++)for(let x=R;x<size-R;x++){
     const i=y*size+x,k=i*4;
     if(!src[k+3]||!depth[i])continue;
     const amount=fade*clamp(1/(depth[i]*reach)-.88,0,.67);
     if(amount<.02)continue;
     let red=0,green=0,blue=0,total=0;
     for(let j=-R;j<=R;j++)for(let l=-R;l<=R;l++){
       const t=k+4*(j*size+l),w=R*R+1-j*j-l*l;
       if(w<=0||!src[t+3])continue;
       red+=src[t]*w;green+=src[t+1]*w;blue+=src[t+2]*w;total+=w;
     }
     rgba[k]+=amount*(red/total-src[k]);
     rgba[k+1]+=amount*(green/total-src[k+1]);
     rgba[k+2]+=amount*(blue/total-src[k+2]);
   }
 }
 // At working distances below the resolved scale, spread near-wall
 // light over the entrance pupil. A sharp, more distant lumen remains in focus.
 if(inner&&reach<3.5&&size>=100){
   const radius=Math.max(1,Math.round(size*.021));
   let near=false;
   for(let i=0;i<depth.length;i++)if(depth[i]>2.15&&rgba[4*i+3]){near=true;break}
   if(near){
     const tmp=rgba.slice(),src=rgba.slice();
     // Two passes of a separable kernel, normalised over the valid disc.
     function spread(input,output,step){
       const line=step===1?size:1;
       for(let j=0;j<size;j++){
         const start=j*line;
         let red=0,green=0,blue=0,n=0;
         for(let x=-radius;x<size;x++){
           const a=4*(start+step*(x+radius)),b=4*(start+step*(x-radius-1));
           if(x+radius<size&&input[a+3]){red+=input[a];green+=input[a+1];blue+=input[a+2];n++}
           if(x>radius&&input[b+3]){red-=input[b];green-=input[b+1];blue-=input[b+2];n--}
           if(x<0||!n)continue;
           const t=4*(start+step*x);
           if(input[t+3]){output[t]=red/n;output[t+1]=green/n;output[t+2]=blue/n}
         }
       }
     }
     spread(src,tmp,1);spread(tmp,src,size);
     spread(src,tmp,1);spread(tmp,src,size);
     for(let i=0;i<depth.length;i++){
       if(!rgba[4*i+3])continue;
       const a=clamp((.465-1/depth[i])/.34,0,1),mix=a*a*(3-2*a);
       for(let k=i*4;k<i*4+3;k++)rgba[k]+=mix*(src[k]-rgba[k]);
     }
   }
 }
 ctx.putImageData(pixels,0,0);
 return [pick||depth,project,depth,nativeWall,strength];
}
function reachAt(k){return steps[k].a[9]}
function arrow(ctx,x,y,X,Y,color){
 const a=Math.atan2(Y-y,X-x);
 ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
 ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-14*Math.cos(a-.43),Y-14*Math.sin(a-.43));ctx.lineTo(X-14*Math.cos(a+.43),Y-14*Math.sin(a+.43));ctx.fill();
}
function mark(ctx,x,y){
 ctx.beginPath();ctx.arc(x,y,7,0,2*Math.PI);ctx.fillStyle='#ffe585';ctx.fill();ctx.strokeStyle='#17140d';ctx.lineWidth=2;ctx.stroke()
}
let treePoint=null,treeEnd=null;
function treePick(x,y){
 const c=$('tree'),u=x*c.width,v=y*c.height;
 if(u<0||v<0||u>=c.width||v>=c.height)return 0;
 if(treePoint&&Math.hypot(u-treePoint.x,v-treePoint.y)<=8)return treePoint.id;
 if(show&&treeEnd&&Math.abs(u-treeEnd.x)<=4&&Math.abs(v-treeEnd.y)<=4)return treeEnd.id;
 return pickTree[Math.floor(v)*c.width+Math.floor(u)];
}
function paintTree(rebuild=false){
 const c=$('tree'),ctx=c.getContext('2d');
 if(!treeBase||rebuild||zoom!==1){
   const r=[Math.cos(orbit),Math.sin(orbit),0],f=[-Math.sin(orbit)*Math.cos(elev),Math.cos(orbit)*Math.cos(elev),-Math.sin(elev)];
   const u=cross(r,f),scale=c.width*zoom/291;
   const eye=plus(zoom===1?[154,157,241]:path[at],f,-205);
   [,treeProj]=raster(ctx,eye,[r,u,f],false,scale,T);
   treeBase=ctx.getImageData(0,0,c.width,c.height);
 }
 ctx.putImageData(treeBase,0,0);
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 ctx.beginPath();
 if(fullRoute.length){
   ctx.setLineDash([10,8]);fullRoute.forEach((v,i)=>{let [x,y]=treeProj(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
   ctx.strokeStyle='#ffbe65';ctx.lineWidth=5;ctx.stroke();ctx.setLineDash([]);
   const [x,y]=treeProj(fullRoute.at(-1));ctx.beginPath();ctx.arc(x,y,12,0,7);ctx.stroke();ctx.beginPath();
 }
 path.slice(0,at+1).forEach((v,i)=>{let [x,y]=treeProj(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
 ctx.strokeStyle='#003e3c';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#4ff4d6';ctx.lineWidth=4;ctx.stroke();
 const [x,y]=treeProj(path[at]),[X,Y]=treeProj(plus(path[at],basis()[2],17));
 ctx.shadowColor='#101915';ctx.shadowBlur=4;
 treePoint={x,y,id:steps[at].stop||phase()};treeEnd=null;
 if(show&&steps[at].stop&&nodes[phase()].tip){
    let [a,b]=treeProj(nodes[phase()].tip);treeEnd={x:a,y:b,id:phase()};ctx.fillStyle='#82f4ed';ctx.fillRect(a-4,b-4,8,8)
 }
 if(Math.hypot(X-x,Y-y)>10)arrow(ctx,x,y,X,Y,'#ffcf54');mark(ctx,x,y);ctx.restore();
}
// Intersect exactly the same lumen triangles with the current CT plane.
const slices=new Map();
function wallSlice(z){
 if(slices.has(z))return slices.get(z);
 let level=z*.699999988079071,lines=[];
 for(let k=0;k<T.length;k+=3){
   let a=T[k],b=T[k+1],c=T[k+2];
   if(!central[a]&&!central[b]&&!central[c])continue;
   const A=P[3*a+2]>=level,B=P[3*b+2]>=level,C=P[3*c+2]>=level;
   if(A===B&&B===C)continue;
   function cut(i,j){
     const t=(level-P[3*i+2])/(P[3*j+2]-P[3*i+2]),s=1-t;
     return [(P[3*i]*s+P[3*j]*t)*512/310+.5,(P[3*i+1]*s+P[3*j+1]*t)*512/310+.5,wall[i*8+2]*s+wall[j*8+2]*t,central[i]*s+central[j]*t];
   }
   const v=A!==B?cut(a,b):cut(b,c),w=C!==A?cut(c,a):cut(b,c);
   if(v[3]+w[3]>1)lines.push([v,w,v[2]+w[2]>1]);
 }
 slices.set(z,lines);return lines;
}
function drawWall(ctx,z,l,t,scale){
 ctx.save();ctx.lineCap='round';ctx.lineWidth=3.4;ctx.shadowBlur=0;
 for(const [a,b,mem] of wallSlice(z)){
   ctx.strokeStyle=mem?'#36e9e1':'#ffa547';
   ctx.beginPath();ctx.moveTo((a[0]-l)*scale,(a[1]-t)*scale);ctx.lineTo((b[0]-l)*scale,(b[1]-t)*scale);ctx.stroke();
 }
 ctx.restore();
}
function compass(){
 const [r,u,f]=basis();
 const frame=$('directions');frame.replaceChildren();
 const axes=[['患者左','患者右'],['背側','腹側'],['頭側','尾側']];
 for(let i=0;i<3;i++){
   if(Math.abs(f[i])>.72)continue;
   const m=Math.hypot(r[i],u[i]);
   for(const sign of [-1,1]){
     const a=document.createElement('span');
     a.textContent=axes[i][sign===1?0:1];
     a.style.left=(50+sign*42*r[i]/m)+'%';a.style.top=(50-sign*42*u[i]/m)+'%';
     const x=parseFloat(a.style.left),y=parseFloat(a.style.top);
     const occupied=[...$('markers').children,...frame.children].some(el=>Math.abs(parseFloat(el.style.left)-x)*frame.clientWidth<6100&&Math.abs(parseFloat(el.style.top)-y)*frame.clientWidth<3500);
     if(!occupied)frame.append(a);
   }
 }
}

function paintCT(){
 const c=$('ct'),ctx=c.getContext('2d'),[i,j,z0]=ijk[at],z=manual??z0;
 if(!ctImage||ctImage.z!==z||!ctImage.width)return;
 let span=512/ctScale,l=clamp(i-span/2,0,512-span),t=clamp(j-span/2,0,512-span);
 ctBox={l,t,z,span};ctx.drawImage(ctImage,l,t,span,span,0,0,512,512);
 if(goal){
   ctx.fillStyle='#ffbe6599';
   for(const a of fullRoute)if(Math.round(a[2]/.699999988079071)===z){
      ctx.beginPath();ctx.arc((a[0]*512/310+.5-l)*ctScale,(a[1]*512/310+.5-t)*ctScale,3,0,7);ctx.fill()
   }
 }
 let x=(i+.5-l)*ctScale,y=(j+.5-t)*ctScale;
 ctx.save();ctx.shadowColor='black';ctx.shadowBlur=5;
 if(show&&nodes[phase()].tip&&steps[at].stop){
    const [a,b,d]=nodes[phase()].tip;
    if(Math.round(d/.699999988079071)===z){
      const X=(a*512/310+.5-l)*ctScale,Y=(b*512/310+.5-t)*ctScale;
      ctBox.tip={x:X,y:Y,id:phase()};
      ctx.fillStyle='#82f4ed';ctx.fillRect(X-4,Y-4,8,8);
    }
 }
 if(show&&z===z0){
   ctBox.marker={x,y,id:steps[at].stop||phase()};
   ctx.lineWidth=3;ctx.strokeStyle='#ffe585';ctx.beginPath();
   for(let a=0;a<4;a++){ctx.moveTo(x+10*Math.cos(a*Math.PI/2),y+10*Math.sin(a*Math.PI/2));ctx.lineTo(x+34*Math.cos(a*Math.PI/2),y+34*Math.sin(a*Math.PI/2))}
   ctx.stroke();ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.stroke();
 }
 if(wallsOn)drawWall(ctx,z,l,t,ctScale);
 ctx.fillStyle='#fff4bc';ctx.font='bold 22px sans-serif';ctx.textAlign='center';
 for(let [s,a,b] of [['R',19,264],['L',493,264],['A',256,25],['P',256,501]])ctx.fillText(s,a,b);
 ctx.restore();
}
// Share the thin-section CT with the anatomy viewer. Only the display values for the modeled branch differ.
const ctCorrections={"13":[[153263,54],[153264,63],[153265,59],[408217,37],[408218,39],[408728,42],[408729,42],[408730,44],[408731,36],[409240,47],[409241,45],[409242,43],[409243,39],[409244,36],[409752,47],[409753,43],[409754,41],[409755,37],[410264,48],[410265,46],[410266,41],[413872,82],[413873,104],[414380,40],[414381,42],[414382,52],[414383,67],[414384,97],[414385,126],[414386,132],[414387,130],[414892,43],[414893,44],[414894,54],[414895,101],[414896,132],[414897,139],[414898,126],[414899,125],[415404,43],[415405,53],[415406,105],[415407,136],[415408,138],[415409,125],[415411,119],[415916,71],[415917,112],[415918,138],[415919,126],[415921,118],[415922,114],[415923,114],[416428,118],[416429,138],[416430,115],[416432,114],[416434,105],[669849,39],[669850,40],[669851,40],[669852,36],[669853,34],[670360,39],[670361,32],[670362,38],[670363,43],[670364,42],[670365,39],[670366,34],[670367,27],[670871,36],[670872,35],[670873,34],[670874,42],[670875,48],[670876,45],[670877,42],[670878,39],[670879,31],[671383,39],[671384,33],[671385,36],[671386,40],[671387,42],[671388,44],[671389,45],[671390,41],[671895,41],[671896,35],[671897,36],[671898,37],[671899,35],[671900,40],[672407,41],[672408,37],[672409,36],[672410,35],[672411,34],[672412,38],[672920,41],[672921,39],[672922,36],[672923,35],[676011,36],[676012,41],[676013,50],[676014,54],[676015,83],[676016,112],[676523,39],[676524,42],[676525,35],[676526,59],[676527,106],[676528,143],[676529,134],[677034,43],[677035,45],[677036,50],[677037,49],[677038,116],[677039,146],[677040,132],[677546,54],[677547,53],[677548,75],[677549,125],[677550,146],[677551,127],[678059,94],[678060,131],[678061,145],[678062,120],[678063,78],[678571,130],[678572,143],[678573,113],[931482,42],[931483,39],[931484,39],[931486,40],[931992,40],[931993,39],[931994,34],[931995,35],[931996,35],[931997,32],[931998,34],[931999,35],[932000,31],[932503,40],[932504,35],[932505,32],[932506,32],[932507,35],[932508,38],[932510,41],[932511,42],[932512,37],[932513,30],[933015,36],[933016,34],[933017,34],[933018,35],[933019,36],[933020,39],[933021,47],[933022,53],[933023,56],[933024,48],[933025,38],[933526,41],[933527,36],[933528,39],[933529,36],[933530,33],[933531,33],[933532,36],[933533,45],[933534,53],[933535,56],[933536,50],[933537,42],[934038,41],[934039,35],[934040,34],[934041,32],[934042,32],[934043,34],[934044,35],[934045,42],[934046,45],[934047,47],[934048,46],[934551,33],[934552,30],[934553,30],[934554,32],[934555,35],[934556,36],[934557,42],[935064,36],[935065,34],[935066,31],[935067,31],[935578,37],[937642,39],[937643,48],[937644,42],[937645,41],[937646,55],[937647,89],[937648,119],[937649,146],[938153,40],[938154,46],[938155,54],[938156,43],[938157,57],[938158,42],[938159,78],[938160,137],[938161,138],[938666,44],[938667,51],[938668,41],[938669,34],[938670,79],[938671,138],[938672,139],[938673,91],[939177,51],[939178,44],[939179,43],[939180,51],[939181,90],[939182,142],[939183,133],[939184,77],[939690,50],[939691,70],[939692,108],[939693,145],[939694,126],[939695,56],[940202,108],[940203,118],[940204,146],[940205,119],[940206,41],[940213,62],[940714,134],[940715,135],[941236,101],[1193114,45],[1193115,54],[1193116,55],[1193117,44],[1193625,40],[1193626,38],[1193627,36],[1193628,34],[1193629,34],[1193630,34],[1193631,36],[1194136,39],[1194137,39],[1194138,35],[1194139,33],[1194140,29],[1194141,31],[1194142,31],[1194143,29],[1194144,35],[1194647,42],[1194648,35],[1194649,40],[1194650,40],[1194651,39],[1194652,37],[1194653,31],[1194654,30],[1194655,33],[1194656,36],[1194657,36],[1195158,50],[1195159,38],[1195160,37],[1195161,40],[1195162,44],[1195163,41],[1195164,39],[1195165,36],[1195166,34],[1195167,39],[1195168,44],[1195169,43],[1195170,37],[1195670,46],[1195671,35],[1195672,39],[1195673,41],[1195674,42],[1195675,40],[1195676,38],[1195677,37],[1195678,39],[1195679,44],[1195680,51],[1195681,54],[1195682,46],[1196183,38],[1196184,41],[1196185,39],[1196186,38],[1196187,39],[1196188,38],[1196189,36],[1196190,38],[1196191,44],[1196192,52],[1196193,60],[1196194,52],[1196695,38],[1196696,40],[1196697,35],[1196698,35],[1196700,37],[1196701,35],[1196702,33],[1196703,34],[1196704,44],[1196705,51],[1196706,47],[1197207,29],[1197208,38],[1197210,33],[1197211,34],[1197212,36],[1197216,29],[1197217,34],[1197720,31],[1197722,37],[1197723,40],[1198762,38],[1199274,47],[1199275,44],[1199276,44],[1199277,37],[1199784,46],[1199785,48],[1199786,43],[1199787,43],[1199788,43],[1199789,39],[1199790,61],[1199791,115],[1199792,139],[1200296,50],[1200297,46],[1200298,43],[1200299,54],[1200300,43],[1200301,57],[1200302,33],[1200303,83],[1200304,139],[1200305,133],[1200808,58],[1200809,47],[1200810,43],[1200811,51],[1200812,41],[1200813,35],[1200814,86],[1200815,141],[1200816,134],[1200817,72],[1201320,66],[1201321,55],[1201322,40],[1201323,54],[1201324,52],[1201325,99],[1201326,145],[1201327,127],[1201328,47],[1201833,88],[1201834,32],[1201835,67],[1201836,111],[1201837,146],[1201838,119],[1201839,26],[1202345,138],[1202346,101],[1202347,122],[1202348,146],[1202858,124],[1202859,120],[1203380,80],[1455258,49],[1455259,54],[1455260,48],[1455261,38],[1455769,38],[1455770,37],[1455771,30],[1455772,36],[1455773,32],[1455774,31],[1455775,34],[1455776,36],[1456280,33],[1456281,35],[1456282,35],[1456283,32],[1456284,27],[1456285,34],[1456286,31],[1456287,31],[1456288,28],[1456289,30],[1456791,37],[1456792,34],[1456793,36],[1456794,35],[1456795,36],[1456796,34],[1456797,32],[1456798,34],[1456799,33],[1456800,29],[1456801,28],[1456802,27],[1457303,38],[1457304,32],[1457305,32],[1457306,34],[1457307,37],[1457308,38],[1457309,36],[1457310,30],[1457311,27],[1457312,30],[1457313,32],[1457315,31],[1457815,32],[1457816,44],[1457817,42],[1457818,33],[1457819,37],[1457820,36],[1457821,33],[1457822,30],[1457823,31],[1457824,38],[1457825,44],[1457826,47],[1457827,46],[1458327,34],[1458328,31],[1458329,28],[1458330,31],[1458331,33],[1458332,32],[1458333,31],[1458334,35],[1458335,39],[1458336,43],[1458337,49],[1458338,58],[1458339,37],[1458839,38],[1458840,39],[1458841,31],[1458842,29],[1458843,34],[1458844,37],[1458845,36],[1458846,38],[1458847,38],[1458848,39],[1458849,46],[1458850,60],[1458851,37],[1459352,40],[1459353,37],[1459354,32],[1459355,34],[1459358,34],[1459359,34],[1459360,34],[1459361,40],[1459362,48],[1459873,32],[1459874,36],[1460392,45],[1460393,39],[1460394,36],[1460903,37],[1460904,53],[1460905,40],[1460906,37],[1460907,43],[1460908,38],[1461415,36],[1461416,38],[1461417,30],[1461418,43],[1461419,43],[1461420,51],[1461421,50],[1461422,49],[1461927,39],[1461928,32],[1461929,32],[1461930,30],[1461931,31],[1461932,34],[1461933,37],[1461934,55],[1461935,112],[1461936,152],[1462439,45],[1462440,36],[1462441,35],[1462442,36],[1462443,39],[1462444,41],[1462445,57],[1462446,33],[1462447,84],[1462448,165],[1462449,170],[1462951,58],[1462952,48],[1462953,39],[1462954,36],[1462955,51],[1462956,41],[1462957,34],[1462958,55],[1462959,126],[1462960,146],[1462961,117],[1463464,73],[1463465,39],[1463466,40],[1463467,33],[1463468,32],[1463469,66],[1463470,133],[1463471,144],[1463472,110],[1463976,103],[1463977,77],[1463978,30],[1463979,44],[1463980,73],[1463981,138],[1463982,140],[1463983,96],[1464489,140],[1464490,81],[1464491,97],[1464492,142],[1464493,136],[1464494,76],[1464502,161],[1465002,124],[1465003,124],[1465004,130],[1465515,73],[1717403,48],[1717404,46],[1717913,37],[1717914,46],[1717915,42],[1717916,36],[1717917,34],[1717918,34],[1717919,37],[1717920,34],[1718425,38],[1718426,40],[1718427,38],[1718428,36],[1718429,31],[1718430,28],[1718431,28],[1718432,27],[1718434,28],[1718936,34],[1718937,35],[1718938,32],[1718939,33],[1718940,33],[1718941,29],[1718942,29],[1718943,33],[1718944,27],[1718945,28],[1718946,31],[1719447,35],[1719448,32],[1719449,39],[1719450,35],[1719451,28],[1719452,28],[1719453,28],[1719454,30],[1719455,30],[1719456,32],[1719457,32],[1719458,34],[1719459,40],[1719959,33],[1719960,50],[1719961,47],[1719962,37],[1719963,32],[1719964,35],[1719965,29],[1719966,37],[1719968,39],[1719969,36],[1719970,40],[1719971,50],[1719972,48],[1720471,36],[1720472,47],[1720473,50],[1720474,42],[1720475,28],[1720476,28],[1720477,32],[1720478,39],[1720479,43],[1720480,38],[1720481,35],[1720482,45],[1720483,57],[1720484,57],[1720984,40],[1720985,45],[1720986,31],[1720987,33],[1720989,35],[1720990,38],[1720991,39],[1720992,35],[1720993,36],[1720994,45],[1720995,52],[1720996,33],[1720997,47],[1720998,38],[1721503,38],[1721504,34],[1721505,36],[1721506,38],[1721507,54],[1721508,37],[1721509,56],[1721510,48],[1722017,37],[1722018,35],[1722019,42],[1722020,39],[1722021,57],[1722022,60],[1722023,61],[1722024,51],[1722529,34],[1722530,35],[1722531,33],[1722532,40],[1722533,43],[1722534,55],[1722535,53],[1722536,42],[1722537,36],[1722538,36],[1722539,34],[1723046,48],[1723047,42],[1723048,34],[1723049,27],[1723050,31],[1723051,33],[1723052,48],[1723053,30],[1723558,46],[1723559,38],[1723560,34],[1723561,30],[1723562,30],[1723563,35],[1723564,51],[1723565,50],[1723566,46],[1724070,46],[1724071,34],[1724072,31],[1724073,32],[1724074,33],[1724075,36],[1724076,38],[1724077,36],[1724078,50],[1724583,40],[1724584,35],[1724585,34],[1724586,33],[1724587,54],[1724588,43],[1724589,33],[1724590,40],[1724591,124],[1725095,56],[1725096,43],[1725097,41],[1725098,38],[1725099,39],[1725100,32],[1725101,30],[1725102,51],[1725103,123],[1725105,174],[1725106,164],[1725607,64],[1725608,64],[1725609,44],[1725610,43],[1725611,38],[1725612,44],[1725613,52],[1725614,69],[1725615,128],[1725616,147],[1725617,143],[1725618,148],[1725619,146],[1726120,103],[1726121,77],[1726122,41],[1726123,43],[1726124,58],[1726125,87],[1726126,133],[1726127,146],[1726128,130],[1726133,150],[1726633,167],[1726634,132],[1726635,120],[1726636,104],[1726637,137],[1726638,145],[1726639,116],[1727147,122],[1727148,141],[1727149,141],[1727150,108],[1727660,125],[1727661,98],[1980059,41],[1980060,41],[1980061,38],[1980062,34],[1980063,37],[1980064,35],[1980569,28],[1980570,35],[1980571,38],[1980572,38],[1980573,33],[1980574,30],[1980575,28],[1980576,29],[1980577,30],[1981080,27],[1981081,43],[1981082,34],[1981083,38],[1981084,35],[1981085,30],[1981086,28],[1981087,33],[1981088,27],[1981089,30],[1981090,36],[1981593,29],[1981594,30],[1981595,34],[1981596,34],[1981597,34],[1981598,35],[1981599,32],[1981600,29],[1981601,28],[1981602,34],[1981603,43],[1981604,39],[1982105,45],[1982106,46],[1982107,29],[1982108,32],[1982109,35],[1982110,38],[1982111,41],[1982112,38],[1982113,35],[1982114,42],[1982116,50],[1982117,37],[1982617,38],[1982618,32],[1982619,31],[1982620,32],[1982621,33],[1982622,36],[1982623,41],[1982624,41],[1982625,37],[1982626,42],[1982627,57],[1982628,55],[1982629,36],[1982630,36],[1983131,33],[1983133,39],[1983134,37],[1983135,36],[1983136,33],[1983137,31],[1983138,36],[1983139,52],[1983140,57],[1983141,39],[1983142,33],[1983646,40],[1983647,31],[1983648,33],[1983649,35],[1983650,30],[1983651,41],[1983652,54],[1983653,52],[1983654,50],[1983655,42],[1983656,42],[1983657,34],[1984159,35],[1984160,29],[1984161,30],[1984162,28],[1984163,30],[1984164,43],[1984165,58],[1984166,31],[1984167,37],[1984168,37],[1984169,41],[1984170,37],[1984672,35],[1984673,35],[1984674,30],[1984675,47],[1984676,32],[1984677,53],[1984678,35],[1984679,33],[1984680,29],[1984681,30],[1984682,32],[1984683,34],[1985187,44],[1985188,43],[1985189,61],[1985190,33],[1985191,32],[1985192,30],[1985193,27],[1985194,28],[1985195,31],[1985196,34],[1985197,32],[1985701,52],[1985702,37],[1985703,35],[1985704,32],[1985705,30],[1985706,31],[1985707,31],[1985708,29],[1985709,45],[1986213,46],[1986214,41],[1986215,37],[1986216,35],[1986217,35],[1986218,32],[1986219,33],[1986220,36],[1986221,54],[1986222,71],[1986726,49],[1986727,39],[1986728,40],[1986729,37],[1986730,35],[1986731,35],[1986732,55],[1986733,33],[1986734,68],[1986735,158],[1987239,51],[1987240,42],[1987241,38],[1987242,38],[1987243,40],[1987244,52],[1987245,35],[1987246,113],[1987249,149],[1987250,141],[1987751,52],[1987752,58],[1987753,39],[1987754,44],[1987755,54],[1987756,34],[1987757,48],[1987758,163],[1987759,174],[1987760,150],[1987761,128],[1987762,131],[1987763,125],[1988264,102],[1988265,105],[1988266,78],[1988267,34],[1988268,61],[1988269,126],[1988270,156],[1988271,141],[1988272,140],[1988273,139],[1988274,128],[1988275,120],[1988780,168],[1988781,161],[1988782,144],[1988783,150],[1988784,155],[1988785,148],[1988786,133],[1988787,121],[1989293,168],[1989294,163],[2242719,32],[2242720,37],[2242721,40],[2243226,33],[2243227,37],[2243228,39],[2243229,39],[2243230,38],[2243231,34],[2243232,29],[2243233,31],[2243234,34],[2243235,35],[2243741,44],[2243742,44],[2243743,38],[2243744,28],[2243745,35],[2243746,31],[2243747,44],[2243748,38],[2244250,35],[2244251,32],[2244253,42],[2244254,39],[2244255,36],[2244256,32],[2244257,30],[2244258,33],[2244259,44],[2244260,42],[2244261,34],[2244765,38],[2244766,34],[2244767,32],[2244768,33],[2244769,33],[2244770,32],[2244771,41],[2244772,47],[2244773,38],[2244774,39],[2244775,40],[2245278,36],[2245279,31],[2245280,39],[2245281,47],[2245282,30],[2245283,39],[2245284,51],[2245285,54],[2245286,56],[2245287,33],[2245288,38],[2245790,37],[2245791,30],[2245792,32],[2245793,28],[2245794,32],[2245795,37],[2245796,45],[2245797,55],[2245798,32],[2245799,31],[2245800,36],[2245801,34],[2246303,35],[2246304,31],[2246305,34],[2246306,32],[2246307,30],[2246308,32],[2246309,45],[2246310,28],[2246311,35],[2246312,36],[2246313,35],[2246314,33],[2246816,35],[2246817,31],[2246819,38],[2246820,30],[2246821,51],[2246822,33],[2246823,32],[2246824,33],[2246825,30],[2246826,31],[2246827,31],[2247332,38],[2247333,34],[2247334,28],[2247335,28],[2247336,32],[2247337,33],[2247338,33],[2247339,31],[2247340,33],[2247844,50],[2247845,44],[2247846,36],[2247847,33],[2247848,33],[2247849,34],[2247850,37],[2247851,36],[2247852,33],[2247853,51],[2248357,46],[2248358,37],[2248359,37],[2248360,34],[2248361,35],[2248362,40],[2248363,42],[2248364,41],[2248365,67],[2248870,40],[2248871,34],[2248872,36],[2248873,38],[2248874,42],[2248875,45],[2248876,52],[2248877,79],[2248878,133],[2249382,46],[2249383,48],[2249384,40],[2249385,43],[2249386,48],[2249387,54],[2249388,62],[2249389,82],[2249390,138],[2249896,73],[2249897,69],[2249898,49],[2249899,57],[2249900,72],[2249901,89],[2249902,113],[2250409,142],[2250410,125],[2250411,92],[2250412,88],[2250413,89],[2505376,35],[2505886,36],[2505887,44],[2505889,38],[2505890,36],[2505891,38],[2505892,35],[2506398,40],[2506399,43],[2506400,41],[2506401,36],[2506402,34],[2506403,41],[2506404,45],[2506405,40],[2506406,38],[2506911,37],[2506912,35],[2506913,35],[2506914,35],[2506915,38],[2506916,48],[2506917,55],[2506918,58],[2506919,51],[2507422,33],[2507423,35],[2507424,32],[2507425,33],[2507426,36],[2507427,36],[2507428,44],[2507429,36],[2507430,35],[2507431,29],[2507432,52],[2507433,31],[2507935,31],[2507936,31],[2507937,35],[2507938,34],[2507939,30],[2507940,31],[2507941,47],[2507942,36],[2507943,60],[2507944,28],[2507945,32],[2507946,27],[2508447,31],[2508448,36],[2508449,39],[2508450,33],[2508451,31],[2508452,29],[2508453,37],[2508455,36],[2508456,31],[2508457,35],[2508458,33],[2508960,34],[2508961,36],[2508962,28],[2508963,36],[2508964,32],[2508965,57],[2508966,35],[2508967,35],[2508968,33],[2508969,30],[2508970,36],[2508971,30],[2509474,39],[2509475,31],[2509476,50],[2509477,32],[2509478,34],[2509479,34],[2509480,37],[2509481,38],[2509482,42],[2509483,34],[2509484,40],[2509988,43],[2509989,34],[2509990,34],[2509991,34],[2509992,41],[2509993,51],[2509994,58],[2509995,51],[2509996,60],[2510500,40],[2510501,47],[2510502,41],[2510503,50],[2510504,47],[2510505,60],[2510506,46],[2510507,43],[2510508,84],[2510509,116],[2511014,48],[2511015,62],[2511016,70],[2511017,58],[2511018,42],[2511019,49],[2511020,91],[2511021,111],[2511527,67],[2511528,77],[2511529,77],[2511530,59],[2511531,76],[2511532,84],[2512040,95],[2512041,110],[2512042,88],[2512043,69],[2768032,31],[2768033,34],[2768034,36],[2768035,36],[2768036,37],[2768544,40],[2768545,39],[2768546,36],[2768547,43],[2768548,53],[2768549,54],[2768550,52],[2769055,38],[2769056,39],[2769057,38],[2769058,33],[2769059,35],[2769060,47],[2769061,60],[2769062,39],[2769063,45],[2769567,36],[2769568,35],[2769569,38],[2769570,34],[2769571,31],[2769572,40],[2769573,36],[2769574,37],[2769575,36],[2769576,51],[2769577,30],[2770080,33],[2770081,33],[2770082,32],[2770083,32],[2770084,36],[2770085,45],[2770086,47],[2770087,38],[2770088,37],[2770592,36],[2770593,38],[2770594,36],[2770595,36],[2770596,34],[2770597,38],[2770598,41],[2770599,43],[2770600,40],[2770601,41],[2771105,43],[2771106,41],[2771107,36],[2771108,37],[2771109,51],[2771110,38],[2771111,43],[2771112,44],[2771618,40],[2771619,34],[2771620,47],[2771621,34],[2771622,34],[2771623,36],[2771624,49],[2771625,79],[2772131,43],[2772132,49],[2772133,69],[2772134,56],[2772135,57],[2772136,70],[2772651,126],[2773162,119],[2773163,90],[3030690,39],[3030691,49],[3031201,39],[3031202,51],[3031203,44],[3031204,54],[3031205,51],[3031206,48],[3031207,46],[3031713,35],[3031714,32],[3031715,33],[3031716,40],[3031717,55],[3031718,38],[3031719,37],[3032225,37],[3032226,34],[3032227,29],[3032228,33],[3032229,43],[3032230,55],[3032231,41],[3032233,55],[3032738,32],[3032739,43],[3032740,27],[3032741,33],[3032742,41],[3032743,52],[3033251,33],[3033252,33],[3033253,44],[3033254,71],[3033763,37],[3033764,44],[3033765,67],[3033766,82],[3033767,112],[3033768,133],[3034276,51],[3034278,100],[3293859,51],[3293860,54],[3293861,45],[3293862,35],[3294371,43],[3294372,42],[3294373,46],[3294374,48],[3294883,36],[3294884,34],[3294885,42],[3295395,26],[3295397,48]]};
const volumes=new Map(), incoming=new Map(), pendingCT=new Map();
const blockSize=24, planeSize=512*512;
function lungAtlasPart(id,parts){
 const block=Number(id.slice(3));
 if(id!=='raw'+block||!pendingCT.has(block)||incoming.has(block))throw Error('CTの構成を確認してください');
 incoming.set(block,parts.join(''));
}
function blockFor(block){
 if(volumes.has(block))return Promise.resolve(volumes.get(block));
 if(pendingCT.has(block))return pendingCT.get(block);
 const task=new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src='lung-ct/ct-volume-'+String(block+1).padStart(2,'0')+'.js?v=3d55907b76dd';
   el.onerror=()=>{el.remove();reject(Error('CTの読み込みに失敗しました'))};
   el.onload=async()=>{
     el.remove();
     try{
       const encoded=incoming.get(block);
       let a;
       if(typeof Uint8Array.fromHex==='function')a=Uint8Array.fromHex(encoded);
       else{
         const digits=new Uint8Array(128);
         for(let i=0;i<16;i++)digits['0123456789abcdef'.charCodeAt(i)]=i;
         a=new Uint8Array(encoded.length/2);
         for(let i=0;i<a.length;i++)a[i]=(digits[encoded.charCodeAt(i*2)]<<4)|digits[encoded.charCodeAt(i*2+1)];
       }
       const stream=new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'));
       const q=new Uint8Array(await new Response(stream).arrayBuffer());
       const n=(block===22?10:blockSize)*planeSize;
       if(q.length!==n*2)throw Error('CTのサイズが一致しません');
       const pixels=new Uint8ClampedArray(n);
       let hu=0;
       for(let i=0;i<n;i++){
         const v=q[i]+(q[i+n]<<8);
         hu+=(v>>>1)^-(v&1);
         pixels[i]=(hu+350)*255/1500+127;
       }
       for(const [i,v] of ctCorrections[block]||[])pixels[i]=v;
       volumes.set(block,pixels);
       if(volumes.size>5)volumes.delete(volumes.keys().next().value);
       resolve(pixels);
     }catch(e){reject(e)}
   };
   document.head.appendChild(el);
 }).finally(()=>{pendingCT.delete(block);incoming.delete(block)});
 pendingCT.set(block,task);
 return task;
}
let ctReady=Promise.resolve(),ctRequested=-1;
function loadCT(){
 const z=manual??ijk[at][2];
 $('follow').disabled=manual===null;$('ctUp').disabled=z===537;$('ctDown').disabled=z===0;
 $('slice').textContent=(538-z)+' / 538';
 if(ctRequested===z){paintCT();return}
 ctRequested=z;ctBox=null;ctImage=null;
 $('ctRetry').hidden=true;
 const ctx=$('ct').getContext('2d');
 ctx.clearRect(0,0,512,512);
 ctx.save();ctx.fillStyle='#dcece8';ctx.font='22px sans-serif';ctx.textAlign='center';
 ctx.fillText('CTを読み込んでいます…',256,256);ctx.restore();
 const block=Math.floor(z/blockSize);
 ctReady=blockFor(block).then(pixels=>{
   if(ctRequested!==z)return;
   const image=document.createElement('canvas');image.width=image.height=512;image.z=z;
   const c=image.getContext('2d'),frame=c.createImageData(512,512),buf=frame.data;
   const offset=(z%blockSize)*planeSize;
   for(let i=0,j=0;i<planeSize;i++,j+=4){
     buf[j]=buf[j+1]=buf[j+2]=pixels[offset+i];buf[j+3]=255;
   }
   c.putImageData(frame,0,0);ctImage=image;paintCT();
   if(playing){
     const next=ijk[Math.min(at+25,ijk.length-1)][2];
     if(Math.floor(next/blockSize)!==block)blockFor(Math.floor(next/blockSize)).catch(()=>{});
   }
 }).catch(()=>{
   if(ctRequested!==z)return;
   ctRequested=-1;ctImage=null;ctBox=null;
   pause();ctx.clearRect(0,0,512,512);$('ctRetry').hidden=false;
 });
}
$('ctRetry').onclick=loadCT;
function labels(){
 const box=$('markers'),n=$('scope').width,k=steps[at].stop;
 box.replaceChildren();spots=[];
 if(!k)return;
 const node=nodes[k],rect=box.clientWidth;
 node.targets.forEach((q,i)=>{
   const [x,y,z]=scopeProj(q),depth=scopeDepth[Math.round(y)*n+Math.round(x)];
   if(z<.1||!depth||Math.hypot(x/n-.5,y/n-.5)>.468||1/depth<z)return;
   const child=node.children[i];
   const el=document.createElement('span'),label=document.createElement('em');
   label.textContent=show?short(child):String(i+1);el.append(label);
   el.style.left=100*x/n+'%';el.style.top=100*y/n+'%';
   el.className=['','second','third'][i];
   el.onclick=()=>enter(child);box.append(el);spots.push({x:x/n,y:y/n,child})
 });
 // Keep each marker fixed on its lumen. Move only the caption.
 const tags=[...box.querySelectorAll('em')];
 const used=spots.map(a=>[a.x*rect,a.y*rect,8,8]);
 const bounds=box.getBoundingClientRect();
 for(const t of $('directions').children){
   const p=t.getBoundingClientRect();
   if(p.width)used.push([p.left-bounds.left+p.width/2,p.top-bounds.top+p.height/2,p.width/2,p.height/2])
 }
 for(const [i,t] of tags.entries()){
   const [x,y]=used[i],w=t.offsetWidth/2,h=t.offsetHeight/2,sign=y>rect*.52?1:-1;
   let best=Infinity,pos;
   for(const dy of [sign,-sign,0,2*sign,-2*sign,3*sign,-3*sign]){
    for(const dx of [0,1,-1,2,-2]){
     const u=clamp(x+dx*(w+11),w,rect-w),v=clamp(y+dy*(h+12),h,rect-h);
     const cost=used.reduce((a,[b,c,d,e])=>a+(Math.abs(b-u)<d+w+2&&Math.abs(c-v)<e+h+2?1000:0),Math.hypot(u-x,v-y));
     if(cost<best){best=cost;pos=[u,v,w,h]}
    }
   }
   used.push(pos);t.style.left=(4.5+pos[0]-x)+'px';t.style.top=(4.5+pos[1]-y)+'px'
 }
}
function addButton(box,title,act){
 const b=document.createElement('button');b.textContent=title;b.onclick=act;box.append(b);return b
}
function controls(){
 const k=steps[at].stop,s=phase(),v=nodes[s],routeNow=route(s),list=route(goal),next=list[list.indexOf(k)+1];
 $('track').value=at;$('track').setAttribute('aria-valuetext',(show?poseName():'位置')+' '+(at+1)+' / '+steps.length);
 $('return').disabled=$('back').disabled=at===0;$('next').disabled=at===steps.length-1;
 $('where').textContent=show?poseName():k?'観察位置':'移動中';
 $('count').textContent=(at+1)+' / '+steps.length;
 for(const b of $('looks').children)b.setAttribute('aria-pressed',String((k||(!k&&s===10000?0:s))===+b.dataset.k));
 const signature=[k,s,show,goal].join();
 if(signature!==lastBar){
   lastBar=signature;
   const box=$('fork'),trail=$('trail');box.replaceChildren();trail.replaceChildren();
   if(!show)trail.textContent='目印の番号を選択';
   else routeNow.forEach((id,i)=>{if(i)trail.append('›');addButton(trail,id===10000&&!i&&s===10000&&!k?'気管':name(id),()=>jump(id===10000&&s===10000&&!k?0:id)).textContent=nodes[id].tier==='末梢'?short(id):id===10000&&s===10000&&!k?'気管':name(id)});
   const note=$('explain'),owner=s===10102?v.name:v.label;
   note.replaceChildren();note.hidden=!show||!v.basis;
   if(!note.hidden){
      const fork=v.direction?v:v.generation?nodes[v.parent]:null;
      if(fork?.direction){
        const order=fork.children.slice().sort((a,b)=>nodes[a].rank-nodes[b].rank);
        const heading=document.createElement('b');
        heading.textContent=(v.direction?'次の分岐':'直前の分岐')+'　'+fork.direction;
        note.append(heading,'　'+order.map(short).join(' → '));
      }else{
        const label=document.createElement('b');label.textContent=owner;
        note.append(label,'　'+v.basis[0]+'。');
      }
   }
   $('endCT').hidden=!(k&&nodes[k].tip);
   if(k&&nodes[k].children.length){
     box.append('進路');
     nodes[k].children.forEach((c,j)=>{
       const title=show?short(c):String(j+1);
       const b=addButton(box,title,()=>enter(c));
       if(c===next&&show){b.className='aim';b.textContent='→ '+title}
     })
   }else box.textContent=k?'登録経路の末端　／　この先は案内範囲外':'経路上を移動中　／　次の観察位置で進路を選択';
 }
 let info=[];
 if(notice)info.push(notice);
 if(show&&goal)info.push('目標　'+name(goal));
 if(manual!==null)info.push('CTの断面を固定中');
 if(routeNow.some(id=>nodes[id].synthetic))info.push('教材用の合成分岐を含む');
 if(show&&s===10115)info.push('B3b・B3cへの帰属は未確定');
 if(show&&k&&v.tip)info.push('登録末端まで約'+v.endGap.toFixed(1)+' mm（直線）');
 $('status').textContent=info.join('　／　');
 $('status').hidden=!info.length;
}
function paint(fast=false){
 const c=$('scope');c.width=c.height=fast?304:800;
 const fov=steps[at].a[10];
 [scopeDepth,scopeProj]=raster(c.getContext('2d'),path[at],basis(),true,c.width/2/Math.tan(fov*Math.PI/360),T);
 controls();compass();labels();paintTree();loadCT()
}
function schedule(){
 if(!pending)pending=requestAnimationFrame(()=>{pending=0;paint(true)});
 clearTimeout(settle);settle=setTimeout(()=>paint(),155)
}
function drag(el,fn,tap){
 let point,origin;
 el.onpointerdown=e=>{if(point||e.button!==0)return;pause();el.setPointerCapture(e.pointerId);origin=point=e};
 el.onpointermove=e=>{
   if(!point||point.pointerId!==e.pointerId)return;
   if(origin&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)<5)return;
   origin=null;fn((e.clientX-point.clientX)/el.clientWidth,(e.clientY-point.clientY)/el.clientWidth);point=e;
 };
 el.onpointerup=e=>{
   if(point?.pointerId!==e.pointerId)return;
   if(origin&&tap){const b=el.getBoundingClientRect();tap((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)}
   point=origin=null
 };
 el.onlostpointercapture=()=>{point=origin=null}
}
// Unwrap the posterior phase into a single sheet through the carina. Only
// the fourth material channel is repurposed; the CT mask, positions and depth are immutable.
function posteriorChart(){
 const size=central.length, chart=new Float32Array(size), weight=new Float32Array(size);
 const edges=[], neighbours=[], factors=[], active=[];
 // Blend over the broad common cavity between the trunk and the two targets.
 const div=nodes[10186].frames[nodes[10186].base][2];
 const distal=nodes[10000].targets.reduce((s,p)=>s+p[2],0)/2;
 const z0=div+.38*(distal-div);
 for(let i=0;i<size;i++){
   const m=wall[8*i+2];if(!central[i]||m<.001)continue;
   const k=ownerTree[i],z=P[3*i+2]-z0;
   const phase=Math.atan2(fibre[8*i+1],fibre[8*i])*6/Math.PI;
   chart[i]=phase+(k===10003?2:0);
   weight[i]=m;
   if(Math.abs(z)<19)active.push(i)
 }
 for(let t=0;t<T.length;t+=3){
   for(let k=0;k<3;k++){
     const i=T[t+k],j=T[t+(k+1)%3];
     if(!weight[i]||!weight[j]||Math.abs(P[3*i+2]-z0)>=19)continue;
     const a=i*3,b=j*3,dist=(P[a]-P[b])**2+(P[a+1]-P[b+1])**2+(P[a+2]-P[b+2])**2;
     edges.push(i);neighbours.push(j);factors.push(Math.min(weight[i],weight[j])/(.17+dist));
   }
 }
 const sum=new Float32Array(size),norm=new Float32Array(size),prior=new Float32Array(size),v=chart.slice();
 for(const i of active){
   const z=P[3*i+2]-z0;
   prior[i]=weight[i]*(.021+2.3*clamp((Math.abs(z)-5.5)/7,0,1)**2);
   norm[i]=prior[i];
 }
 for(let t=0;t<edges.length;t++)norm[edges[t]]+=factors[t];
 for(let pass=0;pass<96;pass++){
   for(const i of active)sum[i]=prior[i]*chart[i];
   for(let j=0;j<edges.length;j++)sum[edges[j]]+=factors[j]*v[neighbours[j]];
   for(const i of active)v[i]=.18*v[i]+.82*sum[i]/norm[i]
 }
 for(let i=0;i<size;i++)wall[i*8+3]=weight[i]*v[i]*Math.PI*2
}

async function start(){
 tissue=tissueMap();
 [fibre,bend,aux]=await Promise.all([unpack('fibre',Float32Array),unpack('bend',Int8Array),unpack('aux',Int8Array)]);
 const [loc,own,vertices]=await Promise.all([unpack('loc',Int32Array),unpack('own',Uint16Array),unpack('vertexId',Uint16Array)]);
 ownerTree=vertices;ctMap=new Map();loc.forEach((x,i)=>ctMap.set(x,own[i]));
 [central,wall,P,N,T]=await Promise.all([unpack("central",Uint8Array),unpack('wall',Float32Array),unpack('vertices',Float32Array),unpack('normals',Int16Array),unpack('faces',Uint32Array)]);
 posteriorChart();
 fitLocalWall();xyz=new Float32Array(P.length);light=new Float32Array(P.length);
 const sorted=(a,b)=>(nodes[a].rank-nodes[b].rank)||name(a).localeCompare(name(b),'ja',{numeric:true});
 for(const [title,id] of [['中枢',0],['右上葉',10318],['右中葉',10190],['右下葉',10213],['左上葉',10097],['左下葉',10004]]){
   const opt=document.createElement('optgroup');opt.label=title;$('goal').append(opt);
   function add(k,level){
     opt.append(new Option('　'.repeat(Math.min(level,4))+name(k)+(nodes[k].tip?'  ▪':''),k));
     if(id)nodes[k].children.slice().sort(sorted).forEach(c=>add(c,level+1))
   }
   if(id)add(id,0);else [10000,10186,10187,10003].forEach(c=>add(c,0))
 }
 $('endCT').onclick=()=>{
   const n=nodes[steps[at].stop];if(!n?.tip)return;
   pause();manual=Math.round(n.tip[2]/.699999988079071);ctScale=8;$('ctZoom').textContent='全体';
   loadCT();controls()
 };
 $('goal').onchange=e=>setGoal(+e.target.value);$('go').onclick=()=>jump(goal);
 $('return').onclick=previous;$('play').onclick=play;
 $('track').oninput=e=>move(+e.target.value);
 $('back').onclick=()=>move(at-1);$('next').onclick=()=>move(at+1);
 for(const b of $('looks').children)b.onclick=()=>jump(+b.dataset.k);
 document.addEventListener('keydown',e=>{
   if(e.target.closest('input,select,button,summary')||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape'){pause();return}
   if(e.key===' '){e.preventDefault();play()}
   if(e.key==='Backspace'){e.preventDefault();previous()}
   if(['1','2','3'].includes(e.key)&&steps[at].stop){
     const child=nodes[steps[at].stop].children[+e.key-1];if(child)enter(child)
   }
 });
 $('reset').onclick=()=>{pan=tilt=roll=0;schedule()};
 $('ct').onclick=e=>{
   if(!ctBox)return;
   const {l,t,z,span}=ctBox,b=e.target.getBoundingClientRect();
   const u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;
   // Give only the painted symbols their own IDs. The rest is an exact grid pick.
   const {marker,tip}=ctBox;
   if(show&&marker&&Math.hypot(u*512-marker.x,v*512-marker.y)<=7.5)return pick(marker.id);
   if(show&&tip&&Math.abs(u*512-tip.x)<=4&&Math.abs(v*512-tip.y)<=4)return pick(tip.id);
   const [x,y]=[l+u*span,t+v*span].map(x=>Math.round((x-.5)*310/512));
   pick(ctMap.get(x+y*310+Math.round(z*.699999988079071)*96100));
 };
 for(const [id,delta] of [['ctUp',1],['ctDown',-1],['follow',0]])$(id).onclick=()=>{
   pause();manual=delta?clamp((manual??ijk[at][2])+delta,0,537):null;
   loadCT();controls()
 };
 $('ccw').onclick=()=>{roll-=Math.PI/12;schedule()};
 $('cw').onclick=()=>{roll+=Math.PI/12;schedule()};
 window.addEventListener('resize',()=>{if(steps){compass();labels()}});
 $('wallToggle').onchange=e=>{
   wallsOn=e.target.checked;$('wallLegend').hidden=!wallsOn;paint()
 };
 $('markersOn').onchange=e=>{show=e.target.checked;controls();paintTree();$('directions').hidden=!show;compass();labels();paintCT()};
 $('ctZoom').onclick=e=>{ctScale=ctScale===1.65?3.4:ctScale===3.4?8:ctScale===8?1:1.65;paintCT();e.currentTarget.textContent=ctScale===1.65?'拡大':ctScale===3.4?'局所':ctScale===8?'全体':'肺門'};
 $('treeZoom').onclick=e=>{zoom=zoom===1?2.55:1;orbit=elev=0;paintTree(true);e.currentTarget.textContent=zoom===1?'経路拡大':'全体'};
 $('front').onclick=()=>{orbit=elev=0;paintTree(true)};
 const change=(x,y)=>{pan=clamp(pan+x*1.9,-1.35,1.35);tilt=clamp(tilt-y*1.9,-1.35,1.35);schedule()};
 const turn=(x,y)=>{orbit-=x*4;elev=clamp(elev+y*4,-1.5,1.5);paintTree(true)};
 drag($('scope'),change,(x,y)=>{
   const nearest=spots.map(a=>[Math.hypot(a.x-x,a.y-y),a.child]).sort((a,b)=>a[0]-b[0])[0];
   if(nearest&&nearest[0]<.105)enter(nearest[1])
 });
 drag($('tree'),turn,(x,y)=>pick(treePick(x,y)));
 for(let [id,fn] of [['scope',change],['tree',turn]])$(id).onkeydown=e=>{
   const v={ArrowUp:[0,-.04],ArrowDown:[0,.04],ArrowRight:[.04,0],ArrowLeft:[-.04,0]}[e.key];
   if(v){e.preventDefault();fn(...v)}
 };
 $('scope').onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();move(at+Math.sign(e.deltaY))};
 function openView(){
 const key=location.hash.slice(1);
 const target=({trachea:0,carina:10000,left:10003,upper:10097,division:10099,lingula:10142})[key]??(/^\d+$/.test(key)&&Object.hasOwn(nodes,key)?+key:10000);
 build(target||10000);at=target?steps.length-1:0;
 }
 const applyView=()=>{
   pause();history=[];manual=null;notice='';roll=pan=tilt=0;
   openView();paint()
 };
 window.addEventListener('hashchange',applyView);
 openView();
 $('loading').hidden=true;$('app').hidden=false;
 paint();
}
$('nav-hamburger').onclick=e=>{
 const on=document.querySelector('.nav-links').classList.toggle('is-open');
 e.currentTarget.setAttribute('aria-expanded',String(on));e.currentTarget.classList.toggle('is-open',on);
};
start().catch(err=>{$('loading').hidden=false;$('loading').textContent='読み込みに失敗しました。最新のブラウザで開いてください。';console.error(err)});
