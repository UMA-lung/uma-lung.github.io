import * as THREE from 'three';
import {closedWall} from './closed-wall.js';
const V=(...a)=>new THREE.Vector3(...a), smooth=THREE.MathUtils.smoothstep;
function skin(paths,vessel=false,shell=null){
 const step=shell?.bounds ? .027 : shell ? .041 : vessel ? .052 : .027,box=new THREE.Box3();
 for(const p of paths)for(const v of p.cl)box.expandByPoint(v);
 if(shell?.bounds)box.copy(shell.bounds);else if(shell)box.set(V(-2.35,-6.6,-1.73),V(3.36,.54,4.34));else box.expandByScalar(Math.max(1.06,...paths.map(p=>Math.max(...p.rs)+.36)));
 const [nx,ny,nz]=box.getSize(V()).toArray().map(v=>Math.ceil(v/step)+1);
 const origin=box.min,plane=nx*ny,grid=p=>p.clone().sub(origin).divideScalar(step);
 const field=new Float32Array(2*plane).fill(1),temp=new Float32Array(plane).fill(1);
 const ids=new Int32Array(plane*2).fill(-1),pos=[],idx=[],touched=new Uint32Array(plane);
 function fill(z,base){shell(z,base,origin,step,nx,ny,field)}
  // 同一の格子面で内外が市松状に並ぶと4枚の面が1辺を共有する。
  // 外側2点のうち等値面に近い方をわずかに内側へ。変更は単調に限定し、
  // スライスを再利用する前に影響が隣の面まで伝わったか再走査する。
  const corrections=new Set();
  function resolve(){
    let changed=false;
    for(let z=0;z<nz;z++){
      const base=(z%2)*plane, prev=plane-base;
      fill(z,base);
      for(const key of corrections) if(Math.floor(key/plane)===z) field[base+key%plane]=-0.00001;
      function check(i,j,k,l){
        const a=field[i]<0,b=field[j]<0;
        if(a===b||(field[k]<0)!==b||(field[l]<0)!==a) return;
        const pair=a?[j,k]:[i,l];
        const q=field[pair[0]]<field[pair[1]]?pair[0]:pair[1];
        const key=(q>=base&&q<base+plane?z:z-1)*plane+q%plane;
        corrections.add(key); field[q]=-0.00001; changed=true;
      }
      for(let i=0;i<plane-nx-1;i++){
        const p=base+i;
        if(field[p]===1) continue;
        check(p,p+1,p+nx,p+nx+1);
        if(z){const q=prev+i;check(p,p+1,q,q+1);check(p,p+nx,q,q+nx);}
      }
    }
    return changed;
  }
  for(let pass=0;pass<5&&resolve();pass++) {}
  function slice(z,base){
    fill(z,base);
    for(const key of corrections) if(Math.floor(key/plane)===z) field[base+key%plane]=-0.00001;
  }
  // 格子を横断する辺ごとに四角形を張り、隣接セルの頂点を共有する。
  slice(0,0);
  for(let z=0;z<nz-1;z++){
    const base=(z%2)*plane, next=plane-base, dz=next-base;
    slice(z+1,next);
    ids.fill(-1,base,base+plane);
    const strides=[1,nx,dz],offsets=[0,1,nx,nx+1,dz,dz+1,dz+nx,dz+nx+1];
    for(let y=1;y<ny-1;y++) for(let x=1;x<nx-1;x++) {
      const k=base+y*nx+x;
      if(!shell&&field[k]===1)continue;
      let mask=0;
      for(let c=0;c<8;c++) if(field[k+offsets[c]]<0) mask|=1<<c;
      if(!mask||mask===255) continue;
      let sx=0,sy=0,sz=0,count=0;
      for(let c=0;c<8;c++) for(let axis=0;axis<3;axis++){
        const bit=1<<axis;
        if(c&bit) continue;
        const u=field[k+offsets[c]],v=field[k+offsets[c|bit]];
        if((u<0)===(v<0)) continue;
        const t=u/(u-v);
        sx+=(c&1)+(axis===0?t:0);sy+=((c>>1)&1)+(axis===1?t:0);sz+=(c>>2)+(axis===2?t:0);
        count++;
      }
      const a=ids[k]=pos.length/3;
      pos.push(origin.x+step*(x+sx/count),origin.y+step*(y+sy/count),origin.z+step*(z+sz/count));
      for(let axis=0;axis<3;axis++) {
        if((field[k]<0)===(field[k+strides[axis]]<0)) continue;
        const u=strides[(axis+1)%3],v=strides[(axis+2)%3];
        const du=Math.abs(u)===plane?u:-u,dv=Math.abs(v)===plane?v:-v; const b=ids[k+du],c=ids[k+du+dv],d=ids[k+dv];
        if(Math.min(b,c,d)<0) throw new Error('Incomplete mesh '+[x,y,z,axis]);
        if(field[k]<0) idx.push(a,b,c,a,c,d); else idx.push(a,d,c,a,c,b);
      }
    }
  }
  // Paired smoothing passes limit grid ripples and preserve the caliber.
  const sum=new Float64Array(pos.length),degree=new Uint16Array(pos.length/3);
  const edges=new Map();
  for(let i=0;i<idx.length;i++){
    const a=idx[i],b=idx[i%3===2?i-2:i+1];
    const key=Math.min(a,b)*degree.length+Math.max(a,b);
    edges.set(key,(edges.get(key)||0)+1); degree[a]++;
  }
  const bad=[...edges.values()].filter(n=>n!==2).length;
  const euler=degree.length-edges.size+idx.length/3;
  console.log(shell?'心嚢外形':vessel?paths[0].title:'[気管支樹]', {vertices:degree.length,triangles:idx.length/3,badEdges:bad,euler});
  if(bad || (!shell&&euler!==2)) console.warn(shell?'心嚢外形':vessel?paths[0].title:'気管支の接続を要確認', {bad,euler});
  for(const factor of [0.48,-0.50,0.48,-0.50,0.48,-0.50,0.48,-0.50,0.46,0.42,0.32]){
    sum.fill(0);
    for(let i=0;i<idx.length;i++){
      const a=3*idx[i],b=3*idx[i%3===2?i-2:i+1];
      for(let j=0;j<3;j++) sum[a+j]+=pos[b+j];
    }
    for(let i=0;i<pos.length;i++) pos[i]+=factor*(sum[i]/degree[Math.floor(i/3)]-pos[i]);
  }

 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}

// 閉鎖壁の水平断面を各方向の支持線から復元。頭側は個別の血管鞘に移行。
function contours(){
 const g=closedWall(),p=g.attributes.position;
 const directions=Array.from({length:48},(_,j)=>[Math.cos(j*Math.PI/24),Math.sin(j*Math.PI/24)]);
 const rings=Array.from({length:70},()=>new Float32Array(48).fill(-10));
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),j=Math.round(-10*p.getY(i));
   if(j<10||j>64)continue;
   const r=rings[j];
   for(let a=0;a<48;a++)r[a]=Math.max(r[a],directions[a][0]*x+directions[a][1]*z);
 }
 g.dispose();
 return y=>{
  if(y> -1.45||y< -6.33)return null;
  const t=Math.min(62,-10*y),j=Math.floor(t),u=t-j;
  const w=smooth(-y,1.45,3.75),k=Math.sqrt(smooth(-y,1.45,2.45))*(.60+.40*w)*Math.sqrt(smooth(y,-6.33,-5.97));
  return directions.map(([x,z],i)=>{
    const at=n=>(rings[n-1][i]+2*rings[n][i]+rings[n+1][i])/4;
    const center=x*.55*w+z*1.65;
    return [x,z,center+k*(at(j)*(1-u)+at(j+1)*u-center)];
  });
 };
}
// 左房後壁から肺静脈口へ連続する外面。軸と径は図に合わせた模式値。
export function atrialDistance(x,y,z){
 const a=(x-.22)/1.298, b=(y+2.865-.065*a)/1.013;
 const c=(z-.137-.064*b-.041*a)/.737;
 if(Math.abs(a)>1.6||Math.abs(b)>1.6)return 1;
 const u=a*a+b*b;
 return .76*(Math.sqrt(u-.39*a*a*b*b+c*c*(1-.08*Math.min(u,1)))-1);
}
export function fittedWall(lines,pa,rspv){
 const blend=(a,b,w)=>Math.min(a,b)-Math.max(0,w-Math.abs(a-b))**2/(4*w);
 const paths=[];
 function route(pts,radius,margin,limit,lip,space=0){
   const seg=[];
   for(let i=1;i<pts.length;i++){
     const p=pts[i-1],d=pts[i].clone().sub(p);
     seg.push({p,d,inv:1/d.lengthSq(),r:radius[i-1],dr:radius[i]-radius[i-1]});
   }
   paths.push({seg,margin,limit,lip,space});
 }
 function fromLine(f,margin,limit,lip){
   const p=lines.find(o=>o.family===f);
   const stop=f===0?p.cl.findIndex(v=>v.x>.85):-1;route(stop>1?p.cl.slice(0,stop):p.cl,p.rs,margin,limit,lip);
 }
 // 上行大動脈と肺動脈幹は同じ心膜の袖に入る。
 // 分岐と血管径を基準にする。係数は描画上の補間値。
 const archRoot=lines.find(p=>p.title==='腕頭動脈').cl[0];
 const aorta=lines.find(p=>p.family===0);
 const cava=lines.find(p=>p.title==='上大静脈');
 const height=archRoot.y-(pa?.42:.48)*aorta.rs[0];
 const svHeight=Math.min(archRoot.y-(pa?.42:.79)*aorta.rs[0]-.32,cava.cl[0].y-2.55*cava.rs[0]);
 function rim(path,y){
  const i=path.cl.findIndex((v,j)=>j>0&&(v.y-y)*(path.cl[j-1].y-y)<=0);
  const a=path.cl[i-1],b=path.cl[i];
  return a.clone().lerp(b,(y-a.y)/(b.y-a.y));
 }
 const ao=rim(aorta,height),sv=rim(cava,svHeight);
 function arterialEdge(x,y,z){
  const dx=x-ao.x,dz=z-ao.z;
  const clearance=.25*smooth(x-archRoot.x,-.55,0);
  return Math.max(y-archRoot.y+clearance,y-height+.24*dx+.10*dz+.07*dx*dx);
 }
 fromLine(0,.105,arterialEdge,true);
 fromLine(3,.115,()=>-1,false);
 function venousEdge(x,y,z){
  return y-svHeight-.16*(x-sv.x)-.13*(z-sv.z);
 }
 fromLine(1,.067,venousEdge,true);
 fromLine(2,.065,(x,y,z)=>-y-5.75,true);
 if(pa){
  for(const p of lines.filter(p=>[4,5,6].includes(p.family)))route(p.cl,p.rs,.084,()=>-1,false);
  route(pa.cl,pa.rs,.072,(x,y,z)=>-x-1.34+.16*(z-.6),true);
  route(rspv,rspv.map((_,i)=>.319-.067*i/(rspv.length-1)),.078,(x,y,z)=>-x-.81-.17*(z-.59),true);
 }else{
  for(const p of lines.filter(p=>p.family>=3&&p.family<=7&&p.title!=='肺動脈幹')){
   const side=p.title.startsWith('右')?-1:1;
   const end=p.family===3?(side===1?1.02:1.34):[.975,.958,1.548,1.522][p.family-4];
   if(p.family===3&&side===1){
    // 前面を残し、上面は動脈管索の付着部より中枢で止める。
    route(p.cl,p.rs,.073,(x,y,z)=>Math.max(y+.289,x-end-.24*(z-.52)+.32*(y+.24)),true);
   }else route(p.cl,p.rs,.078,(x,y,z)=>side*x-end,true);
  }
 }
 const coordinates=a=>a.map(p=>V(...p));
 // 横洞の右入口から動脈根部の後方へ続く隙間を心膜の輪郭内に収める。
 // 上行大動脈と肺動脈幹の腹側を一つの鞘で覆う。
 route(coordinates([[.12,-1.12,1.52],[.38,-1.31,1.64],[.45,-1.50,1.84],[.45,-2.16,1.93],[.32,-2.80,1.98]]),
 [.34,.48,.57,.69,.84],.04,()=>-1,false);
 const section=contours();
 let baked;
 function fillSlice(iz,base,origin,step,nx,ny,field){
   // 一度計算した距離場を格子面の整合性検査と三角形化で共有する。
   if(!baked){
     const nz=Math.ceil((4.34-origin.z)/step)+1,N=nx*ny*nz;
     baked=new Float32Array(N).fill(1);
     const tmp=new Float32Array(N).fill(1);
     const ring=Array.from({length:ny},(_,i)=>section(origin.y+i*step));
     for(let k=0;k<nz;k++)for(let j=0;j<ny;j++){
       const q=ring[j];if(!q)continue;
       for(let i=0;i<nx;i++){
         const x=origin.x+i*step,z=origin.z+k*step;
         let d=Math.max(origin.y+j*step+1.45,-6.33-origin.y-j*step);
         for(let a=0;a<q.length;a++){
          const h=q[a];d=Math.max(d,x*h[0]+z*h[1]-h[2]);
          if(d>.32)break;
         }
         const y=origin.y+j*step;
         if(Math.abs(y+2.86)<1.45&&Math.abs(x-.22)<1.64&&Math.abs(z-.14)<1.19)
          d=blend(d,atrialDistance(x,y,z)-.092,.19);
         baked[(k*ny+j)*nx+i]=d;
       }
     }
     const touched=[];
     for(const {seg,margin,limit,lip} of paths){
       for(const {p,d,inv,r,dr} of seg){
         const pad=Math.max(r,r+dr)+margin+.29;
         const end=p.clone().add(d);
         const lo=p.clone().min(end).addScalar(-pad).sub(origin).divideScalar(step).floor().max(V());
         const hi=p.clone().max(end).addScalar(pad).sub(origin).divideScalar(step).ceil().min(V(nx-1,ny-1,nz-1));
         for(let k=lo.z;k<=hi.z;k++)for(let j=lo.y;j<=hi.y;j++)for(let i=lo.x;i<=hi.x;i++){
           const x=origin.x+i*step-p.x,y=origin.y+j*step-p.y,z=origin.z+k*step-p.z;
           const t=Math.min(1,Math.max(0,(x*d.x+y*d.y+z*d.z)*inv));
           const sd=Math.sqrt((x-d.x*t)**2+(y-d.y*t)**2+(z-d.z*t)**2)-r-dr*t;
           const id=(k*ny+j)*nx+i;
           if(sd>=tmp[id]||sd>margin+.28)continue;
           if(tmp[id]===1)touched.push(id);
           tmp[id]=sd;
         }
       }
       for(const id of touched){
         const x=origin.x+step*(id%nx),y=origin.y+step*(Math.floor(id/nx)%ny),z=origin.z+step*Math.floor(id/(nx*ny));
         const cut=limit(x,y,z),sd=tmp[id];tmp[id]=1;
         // 上縁に近づくほど壁を薄くして血管表面へ連続させる。
         const taper=limit===arterialEdge||limit===venousEdge;
         const thickness=taper?margin*(1-smooth(cut,-.42,.04)):margin*(1-.55*smooth(y,-1.5,-.62)*(1-smooth(z,.16,.66)));
         const sleeve=-blend(thickness-sd,-cut,taper?.082:.115);
         baked[id]=blend(baked[id],sleeve,.18);

       }
       touched.length=0;
     }
     // 格子間隔以下の凹凸をならしてから表面を取り出す。
     for(let pass=0;pass<2;pass++)for(const stride of [1,nx,nx*ny]){
       for(let i=stride;i<N-stride;i++)tmp[i]=.25*(baked[i-stride]+2*baked[i]+baked[i+stride]);
       baked.set(tmp.subarray(stride,N-stride),stride);
     }
   }
   field.set(baked.subarray(iz*nx*ny,(iz+1)*nx*ny),base);
 }
 const outer=skin([],true,fillSlice);
 baked=null;

 // 左上肺静脈の心膜袖の背側だけを浅くし、左主気管支の前面と離す。
 // 限局した滑らかな変位で、静脈口の形状とメッシュの接続を維持する。
 const pos=outer.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const u=((x-1.398)/.36)**2+((y+1.5)/.375)**2+((z+.116)/.286)**2;
   if(u<1)pos.setZ(i,z+.053*(1-u)**3*(1-smooth(x,1.398,1.58)));
 }
 outer.computeVertexNormals();
 return outer;
}
