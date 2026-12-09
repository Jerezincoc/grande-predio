// ===== mini motor de pixel art (código) =====
const mixc=(()=>{const m={};return(a,b,t)=>{const k=a+b+t;if(m[k])return m[k];const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return m[k]='#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}})();
class Buf{constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(null)}
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this.d[y*this.w+x]=c}
 get(x,y){if(x<0||y<0||x>=this.w||y>=this.h)return null;return this.d[y*this.w+x]}
 rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c)}
 line(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){this.set(x0,y0,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
 disc(cx,cy,r,c){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6)this.set(cx+i,cy+j,c)}
 blit(s,ox,oy,flip){for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const c=s.d[j*s.w+i];if(c)this.set(ox+(flip?s.w-1-i:i),oy+j,c)}}
 outline(k=.62,ink="#1c1218"){const add=[];for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){if(this.get(i,j))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=this.get(i+dx,j+dy);if(c){add.push([i,j,mixc(c,ink,k)]);break}}}add.forEach(a=>this.set(a[0],a[1],a[2]))}
 draw(ctx){ctx.clearRect(0,0,this.w,this.h);for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const c=this.d[j*this.w+i];if(c){ctx.fillStyle=c;ctx.fillRect(i,j,1,1)}}}}
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
// iluminação: luzes {x,y,r1,r2,col}; fora do alcance vira ambiente (rampa escura); borda em dithering
function light(b,lights,amb,ambk){for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++){const c=b.d[j*b.w+i];if(!c)continue;let L=0,lc=null;for(const l of lights){const d=Math.hypot(i-l.x,(j-l.y)*1.15);let v=d<=l.r1?1:d>=l.r2?0:1-(d-l.r1)/(l.r2-l.r1);if(v>L){L=v;lc=l.col}}const th=(BAYER[j%4][i%4]+.5)/16;b.d[j*b.w+i]=L>th?mixc(c,lc||"#fff1c0",.14*L):mixc(c,amb,ambk)}}
// ===== personagens: esqueleto + sombreamento + contorno colorido =====
const SK=[["#f3c9a0","#e0a67a","#b47a56"],["#d99a70","#b87a54","#8a5638"],["#a86a44","#85502f","#5e3820"],["#f6d8bc","#e8b898","#c08a6c"]];
function limb(b,ox,oy,j,c1,c2,hand,foot){ // j=[ex,ey,hx,hy]
 const ex=ox+j[0],ey=oy+j[1],hx=ox+j[2],hy=oy+j[3];
 for(const[off,k]of[[0,1],[1,0]]){b.line(ox+off,oy,ex+off,ey,k?c1[2]:c1[1]);b.line(ex+off,ey,hx+off,hy,k?c2[2]:c2[1])}
 if(hand){b.rect(hx,hy,2,2,hand[1]);b.set(hx,hy,hand[2])}
 if(foot){b.rect(hx,hy,3,1,foot);b.set(hx+2,hy+1,foot)}
}
function person(st,pose){
 const b=new Buf(26,32),cx=11,hy=pose.hy??17,lean=pose.lean||0;
 const top=st.top,pant=st.pant,sk=SK[st.skin],hc=[cx+lean+(pose.hd?pose.hd[0]:0),hy-10+(pose.hd?pose.hd[1]:0)];
 const sx=cx+lean,sy=hy-6;
 const arm=(j,ox)=>limb(b,sx+ox,sy+1,j,st.sleeve||top,sk,sk);
 const leg=(j,ox)=>limb(b,cx+ox,hy,j,pant,pant,null,st.shoe||"#2a1f22");
 if(pose.aB)arm(pose.aB,-2); if(pose.lB)leg(pose.lB,-1);
 // tronco
 for(let r=0;r<7;r++){const y=hy-6+r,shift=Math.round(lean*(6-r)/6);
  for(let i=0;i<6;i++){const x=cx-3+shift+i+(r>5?0:0);let c=i==0?top[2]:(r==0?top[0]:top[1]);if(r>=5)c=i==0?pant[2]:pant[1];b.set(x,y,c)}}
 if(st.garment=="apron"){for(let r=2;r<7;r++)for(let i=1;i<5;i++)b.set(cx-3+Math.round(lean*(6-r)/6)+i,hy-6+r,i==1?"#cfc8b8":"#f2eee0");b.set(cx-2+Math.round(lean*.8),hy-6+1,"#f2eee0")}
 if(st.garment=="vest"){for(let r=0;r<5;r++){const s=Math.round(lean*(6-r)/6);b.set(cx-3+s+1,hy-6+r,"#e8742c");b.set(cx-3+s+4,hy-6+r,"#e8742c");}for(let i=1;i<5;i++)b.set(cx-3+Math.round(lean*.5)+i,hy-3,"#e8e0a0")}
 if(st.garment=="hood"){for(let i=0;i<6;i++)b.set(cx-3+Math.round(lean)+i,hy-6,top[0]);b.set(cx-1+lean,hy-4,top[2]);b.set(cx+lean,hy-3,top[2])}
 if(st.belt)b.set(cx-3,hy-1,st.belt),b.set(cx+2,hy-1,st.belt);
 if(pose.lF)leg(pose.lF,1);
 // pescoço + cabeça
 b.set(hc[0]-1,hc[1]+3,sk[2]);b.set(hc[0],hc[1]+3,sk[2]);
 const H=(i,j,c)=>b.set(hc[0]-3+i,hc[1]-3+j,c);
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){if((j==0||j==5)&&(i==0||i==5))continue;H(i,j,i==0||j==5?sk[2]:sk[1])}
 H(4,1,sk[0]);H(5,3,sk[0]);H(6,3,sk[1]);H(1,4,sk[1]);
 b.set(hc[0]-3,hc[1],sk[2]);
 const ey=pose.eyes||st.eyes||"open";
 if(ey=="open"){H(2,2,"#1c1218");H(4,2,"#1c1218")}else if(ey=="shut"){H(2,2,sk[2]);H(3,2,sk[2]);H(4,2,sk[2])}else if(ey=="side"){H(3,2,"#1c1218");H(5,2,"#1c1218")}
 if(st.brow){H(2,1,st.hair);H(3,1,st.hair);H(4,1,st.hair)}
 const mo=pose.mouth||"flat";if(mo=="flat"){H(3,4,"#7a3a30");H(4,4,"#7a3a30")}else if(mo=="open"){H(3,4,"#4a1a1a");H(4,4,"#4a1a1a");H(3,5,"#4a1a1a")}else if(mo=="smile"){H(2,4,"#7a3a30");H(3,5,"#7a3a30");H(4,4,"#7a3a30")}
 if(st.mustache)H(3,3,st.hair),H(4,3,st.hair),H(5,4,st.hair);
 if(st.glasses){for(let i=2;i<6;i++)H(i,2,"#2a2a3a");H(2,1,"#cfe6e8")}
 const hr=st.hair;
 if(st.style=="short"){for(let i=1;i<5;i++)H(i,0,hr);for(let i=0;i<6;i++)H(i,1,i==5?sk[1]:hr);H(0,2,hr);H(0,3,hr)}
 if(st.style=="curly"){for(let i=0;i<6;i++)H(i,-1,hr);for(let i=-1;i<7;i++)H(i,0,hr);for(let i=0;i<6;i++)H(i,1,hr);H(0,2,hr);H(0,3,hr);H(-1,1,hr);H(1,-2,hr);H(3,-2,hr)}
 if(st.style=="bun"){for(let i=1;i<5;i++)H(i,0,hr);for(let i=0;i<5;i++)H(i,1,hr);H(0,2,hr);H(0,3,hr);H(0,4,hr);b.rect(hc[0]-4,hc[1]-4,2,2,hr)}
 if(st.style=="bald"){H(2,0,sk[0]);H(3,0,sk[0])}
 if(st.style=="white"){for(let i=1;i<5;i++)H(i,0,"#e8e4e0");for(let i=0;i<5;i++)H(i,1,"#cfc8c4");H(0,2,"#cfc8c4");H(0,3,"#cfc8c4");}
 if(st.hat){const hc2=st.hat;for(let i=1;i<5;i++)H(i,-1,hc2[0]);for(let i=0;i<6;i++)H(i,0,hc2[1]);for(let i=-1;i<8;i++)H(i,1,hc2[2]);H(2,-1,hc2[0]);H(3,-1,"#fff6d0");H(5,-1,hc2[1])}
 if(pose.aF)arm(pose.aF,1);
 b.outline();return b;
}
// ===== poses (frame f) =====
const P={
 stand:f=>({lean:0,hd:[0,f%2],aB:[0,3,-1,6],aF:[0,3,1,6],lB:[0,4,-1,7],lF:[0,4,1,7]}),
 walk:f=>{const p=f/4*Math.PI*2,s=Math.sin(p),c=Math.cos(p),L=(v)=>Math.round(v*3),lift=q=>Math.max(0,-q)*2;
  return{lean:1,hy:17+(f%2?0:0),hd:[0,f%2],aB:[Math.round(-s*1.5),3,Math.round(-s*3),6],aF:[Math.round(s*1.5),3,Math.round(s*3),6],
   lB:[Math.round(-s*1.5),4,L(-s),7-Math.round(lift(-c))],lF:[Math.round(s*1.5),4,L(s),7-Math.round(lift(c))]}},
 trowel:f=>{const hx=[6,7,7,7][f],hyy=[-6,-2,1,-2][f];return{lean:2,hd:[1,1],aF:[4,[-3,-1,0,-1][f],hx,hyy],aB:[2,2,4,0],lB:[-1,4,-2,7],lF:[1,4,3,7],mouth:"flat"}},
 phone:f=>({lean:0,hd:[-1,1],aF:[3,-1,2,-8+(f%2)],aB:[-1,2,-3,2],lB:[0,4,-1,7],lF:[1,4,2,7],mouth:f%2?"open":"flat",eyes:"side"}),
 measure:f=>({lean:1,hd:[1,0],aF:[4,-4,[6,8][f%2],-9+(f%2)*0],aB:[1,3,3,5],lB:[0,4,-1,7],lF:[1,4,2,7]}),
 cross:f=>({lean:0,hd:[1,f%2*0],aF:[1,2,3,-1],aB:[-1,2,2,-2],lB:[0,4,-2,7],lF:[0,4,2,7],eyes:"side"}),
 knead:f=>({lean:2,hd:[1,1],aF:[3,2,5,[3,4,3,2][f]],aB:[2,2,4,[2,3,4,3][f]],lB:[0,4,-1,7],lF:[1,4,2,7]}),
 coins:f=>({lean:0,hd:[1,0],aF:[3,[0,-2,-3,-2][f],[3,4,4,4][f],[-1,-5,-4,-5][f]],aB:[-1,3,-2,6],lB:[0,4,-1,7],lF:[1,4,2,7],mouth:"flat"}),
 sit:f=>({hy:19,lean:0,hd:[0,f%2],aF:[3,2,6,[3,4][f%2]],aB:[2,3,5,[4,3][f%2]],lB:[4,0,4,6],lF:[5,0,5,6]})
};
// ===== objetos recorrentes =====
function cat(b,x,y,f,mode,col="#d89a5c",dk="#a8683a"){ // 12x9, gato de lado
 b.rect(x,y+3,8,4,col);b.rect(x,y+6,8,1,dk);b.rect(x+1,y+7,2,2,col);b.rect(x+6,y+7,2,2,col);
 const hy=mode=="eat"?y+3+[0,1,2,1][f%4]:y+(mode=="sleep"?4:1);
 b.rect(x+7,hy,4,4,col);b.set(x+7,hy-1,dk);b.set(x+9,hy-1,dk);b.set(x+10,hy,col);
 if(mode=="sleep"){b.set(x+8,hy+1,"#1c1218");b.set(x+9,hy+1,"#1c1218")}else{b.set(x+8,hy+1,"#9be07a");b.set(x+10,hy+1,"#9be07a")}
 b.set(x+10,hy+2,"#e8a0a0");
 const t=[[-1,3],[-2,2],[-2,1],[-2,2]][f%4];b.set(x+t[0],y+t[1]+1,col);b.set(x+t[0]-1,y+t[1],col);b.set(x-1,y+4,col);
 for(let i=0;i<3;i++)b.set(x+1+i*2,y+3,dk);
}
function steam(b,x,y,f,c="#e8e4e0"){for(let i=0;i<4;i++){const k=(f+i)%4;b.set(x+(k%2),y-i*2,mixc(c,"#000000",.0));if(i>1)b.set(x+((k+1)%2),y-i*2-1,c)}}
