// Every sound of the gallery's soundboards, made here from sines, saws and noise: no recordings.
// node synth.mjs <gallery folder>
import fs from 'node:fs';
const R=22050,out=process.argv[2];
let seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**31-1};
const len=s=>new Float32Array(Math.round(s*R));
const T=2*Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const note=n=>440*2**((n-69)/12);
/** Add a voice to `b` at `at` s: f(t) in Hz, env(t), wave. */
function voice(b,at,dur,f,env,wave='sine'){let p=0;const o=Math.round(at*R);for(let i=0;i<dur*R&&o+i<b.length;i++){const t=i/R,hz=typeof f==='function'?f(t):f;p+=hz/R;const x=p%1;
 let v=0;if(wave==='sine')v=Math.sin(T*x);else{const n=Math.min(40,Math.floor(R*.45/hz));for(let k=1;k<=n;k++){if(wave==='square'&&k%2===0)continue;if(wave==='tri'){if(k%2===0)continue;v+=Math.sin(T*k*x)/(k*k)*(k%4===1?1:-1);}else v+=Math.sin(T*k*x)/k;}v*=wave==='tri'?.8:.6;}
 b[o+i]+=v*env(t);}}
/** Noise through a band around f(t), q wide. */
function noise(b,at,dur,f,q,env){let l=0,d=0;const o=Math.round(at*R);for(let i=0;i<dur*R&&o+i<b.length;i++){const t=i/R,hz=Math.min(R*.22,typeof f==='function'?f(t):f),k=2*Math.sin(Math.PI*hz/R);const h=rnd()-l-q*d;d+=k*h;l+=k*d;b[o+i]+=d*env(t);}}
const ad=(a,d,g=1)=>t=>g*(t<a?t/a:Math.exp(-(t-a)/d));
const adsr=(a,s,r,g=1)=>t=>g*(t<a?t/a:t<s?1:cl(1-(t-s)/r));
/** A little room, so it doesn't sound dry. */
function room(b,wet=.18){for(const [ms,g] of [[29.7,.72],[37.1,.7],[41.1,.68],[43.7,.66]]){const n=Math.round(ms*R/1000),c=new Float32Array(b.length);for(let i=0;i<b.length;i++)c[i]=b[i]+(i>=n?c[i-n]*g*.8:0);for(let i=n;i<b.length;i++)b[i]+=c[i-n]*wet*.25;}return b}
const S={reactions:{},'game-moments':{},'stream-sounds':{},'rust-sounds':{}};
const bell=(b,at,n,g=.5,d=.5)=>{const f=note(n);voice(b,at,d*5,f,ad(.003,d,g));voice(b,at,d*4,f*2.756,ad(.002,d*.5,g*.35));voice(b,at,d*2,f*5.4,ad(.001,d*.2,g*.18));};
const brass=(b,at,dur,f,g=.35)=>{for(const x of [-.004,0,.005])voice(b,at,dur+.12,typeof f==='function'?t=>f(t)*(1+x):f*(1+x),adsr(.03,dur,.12,g/2.2),'saw');};
const kick=(b,at,g=.9)=>voice(b,at,.35,t=>50+110*Math.exp(-t*30),ad(.002,.09,g));
const snare=(b,at,g=.5)=>{noise(b,at,.25,1900,.9,ad(.001,.05,g*1.6));voice(b,at,.15,t=>190-60*t,ad(.001,.04,g*.7));};
const crash=(b,at,g=.4,d=.45)=>{noise(b,at,d*4,4400,.5,ad(.002,d,g*1.3));for(const f of [3170,4210,5290])voice(b,at,d*2,f,ad(.002,d*.5,g*.06));};
const r=S.reactions,gm=S['game-moments'],st=S['stream-sounds'],ru=S['rust-sounds'];
{const b=len(3);for(let i=0;i<620;i++){const at=Math.abs(rnd())*2.85,e=cl(at/.35)*cl((2.95-at)/1.1);noise(b,at,.03,900+900*Math.abs(rnd()),.7,ad(.0008,.006,e*(.25+.3*Math.abs(rnd()))));}r.applause=room(b,.3);}
{const b=len(1.8);kick(b,0);kick(b,.0,.3);snare(b,0,.35);voice(b,.22,.3,t=>120+40*Math.exp(-t*20),ad(.002,.09,.8));kick(b,.5,.8);crash(b,.5,.55,.35);r['ba-dum-tss']=room(b);}
{const b=len(3);for(let c=0;c<4;c++)for(let p=0;p<3;p++){const at=.15+c*.72+p*.055;voice(b,at,.05,4300+rnd()*60,t=>.4*Math.sin(Math.PI*cl(t/.045))**2*(.6+.4*Math.sin(T*90*t)));}r.crickets=room(b,.35);}
{const b=len(1.7);for(const [a,d] of [[0,.16],[.24,.16],[.48,.9]])for(const f of [466,470,587,592,698])voice(b,a,d+.08,t=>f*(1-.05*Math.exp(-t*40)),adsr(.008,d,.07,.17),'saw');r['air-horn']=room(b,.25);}
{const b=len(2.7);const m=[[0,.36,62],[.42,.36,61],[.84,.36,60],[1.26,1.1,59]];for(const [a,d,n] of m){const f=note(n-5);brass(b,a,d,t=>f*(d>1?(1-.012*t)*(1+.022*Math.sin(T*5.5*t)*cl(t*3)):1),.5);}r['sad-trombone']=room(b);}
{const b=len(1.9);for(const n of [60,64,67])brass(b,0,.12,note(n),.3);for(const n of [60,64,67,72,76])brass(b,.2,.95,note(n),.3);crash(b,.2,.25,.4);r['ta-da']=room(b,.3);}
{const b=len(1.1);voice(b,0,1.05,t=>150+130*Math.exp(-t*3)*(1+.55*Math.sin(T*(17-6*t)*t)),ad(.004,.28,.8),'tri');r.boing=room(b,.1);}
{const b=len(1);for(const f of [118,121,178])voice(b,0,.85,f,adsr(.005,.8,.05,.32),'square');r.buzzer=b;}
{const b=len(1.6);bell(b,0,88,.6,.35);bell(b,.13,93,.5,.4);r.ding=room(b);}

{const b=len(1.5);[67,71,74,79,83,86].forEach((n,i)=>voice(b,i*.075,.5,note(n),ad(.004,i===5?.32:.09,.42),'square'));gm['level-up']=room(b);}
{const b=len(.8);voice(b,0,.07,note(83),adsr(.002,.065,.01,.45),'square');voice(b,.075,.7,note(88),ad(.002,.19,.45),'square');gm.coin=b;}
{const b=len(2.6);[[0,.13,67],[.16,.13,67],[.32,.13,67],[.48,.36,72],[.9,.2,69],[1.14,1,74]].forEach(([a,d,n])=>{for(const k of [0,-5,-8])brass(b,a,d,note(n+k),.28);});kick(b,0,.6);kick(b,.48,.7);kick(b,1.14,.8);crash(b,1.14,.3,.5);gm.victory=room(b,.25);}
{const b=len(2.4);[[0,.4,67],[.45,.4,63],[.9,1.2,60]].forEach(([a,d,n])=>{for(const k of [0,-9,-12])brass(b,a,d,t=>note(n+k-5)*(d>1?1-.02*t:1),.28);});kick(b,.9,.7);gm.defeat=room(b,.3);}
{const b=len(1.2);voice(b,0,1,t=>180*2**(t*2.6),t=>.4*cl(t/.02)*cl((1-t)/.12)*(.65+.35*Math.sin(T*16*t)),'square');gm['power-up']=room(b);}
{const b=len(.7);voice(b,0,.5,t=>180+2400*Math.exp(-t*13),ad(.001,.11,.6),'saw');voice(b,.16,.5,t=>160+2000*Math.exp(-t*13),ad(.001,.11,.5),'saw');gm.laser=room(b,.12);}
{const b=len(2.2);noise(b,0,2.2,t=>2400*Math.exp(-t*5)+90,.8,ad(.002,.4,1.5));voice(b,0,1.2,t=>38+60*Math.exp(-t*9),ad(.003,.33,1.1));noise(b,.05,1.6,260,.6,ad(.02,.5,.8));gm.explosion=room(b,.3);}
{const b=len(2);for(let i=0;i<4;i++)for(const f of [i%2?622:830,i%2?624:833])voice(b,i*.48,.46,f,adsr(.01,.4,.05,.3),'square');gm.alarm=b;}
{const b=len(2);for(let i=0;i<3;i++){voice(b,i*.5,.2,880,adsr(.004,.12,.05,.5),'tri');}voice(b,1.5,.5,1760,adsr(.004,.32,.12,.5),'tri');gm['get-ready']=room(b,.1);}

{const b=len(2.6);noise(b,0,.55,t=>300+5000*t*1.6,.35,t=>.5*cl(t/.5)**2);kick(b,.55,1);for(const n of [45,52,57,61,64])voice(b,.55,1.9,note(n+12),ad(.01,.6,.16),'saw');bell(b,.55,93,.25,.5);crash(b,.55,.25,.5);st.intro=room(b,.35);}
{const b=len(3);let at=0,i=0;while(at<2.4){snare(b,at,.12+.3*cl(at/2.3)**2);at+=.036+.004*(i++%2);}kick(b,2.45,1);snare(b,2.45,.5);crash(b,2.45,.45,.25);st['drum-roll']=room(b,.2);}
{const b=len(1.1);noise(b,0,1.05,t=>350+3600*Math.sin(Math.PI*cl(t/1.0))**2,.32,t=>.95*Math.sin(Math.PI*cl(t/1.02))**2);st.whoosh=b;}
{const b=len(2);[76,81,85,88].forEach((n,i)=>bell(b,i*.1,n,.4,.4));st['new-follower']=room(b,.3);}
{const b=len(.9);let p=0;for(const [a,d,u] of [[0,.16,1],[.17,.13,-1],[.31,.24,1]])noise(b,a,d,t=>u>0?500+3000*t/d:3500-3000*t/d,.22,t=>.9*Math.sin(Math.PI*cl(t/d)));for(const [a,d,u] of [[0,.16,1],[.17,.13,-1],[.31,.24,1]])voice(b,a,d,t=>u>0?180+900*t/d:1000-800*t/d,t=>.3*Math.sin(Math.PI*cl(t/d)),'saw');st['record-scratch']=b;}
{const b=len(.45);noise(b,0,.06,3400,.5,ad(.0005,.012,1.1));noise(b,.02,.05,1500,.6,ad(.0005,.01,.8));noise(b,.13,.08,2600,.5,ad(.0005,.018,.95));st.shutter=b;}
{const b=len(1.3);bell(b,0,84,.5,.35);bell(b,.24,79,.5,.45);st.doorbell=room(b,.25);}
const boom=(b,at,g=1)=>{noise(b,at,2.2,t=>2600*Math.exp(-t*6)+80,.75,ad(.002,.38,1.6*g));voice(b,at,1.2,t=>36+70*Math.exp(-t*10),ad(.003,.34,1.2*g));noise(b,at+.06,1.6,240,.6,ad(.02,.5,.8*g));};
{const b=len(5.2);let at=0,gap=.62;while(at<3.05){voice(b,at,.07,1850,adsr(.002,.06,.01,.3),'square');at+=gap;gap=Math.max(.075,gap*.84);}boom(b,3.15);ru['fuse-and-boom']=room(b,.3);}
{const b=len(3);noise(b,0,.9,t=>900+1500*t,.35,t=>.75*cl(t/.05)*cl((.9-t)/.05)*(1-.4*t));voice(b,0,.9,t=>900-420*t,t=>.12*cl(t/.1)*cl((.9-t)/.05),'saw');boom(b,.9);ru.rocket=room(b,.3);}
{const b=len(3);for(const [f,x] of [[1,0],[1.5,.3]])voice(b,0,3,t=>f*(310+330*Math.sin(Math.PI*cl(t/3))**1.2),t=>(.42-x*.7)*cl(t/.15)*cl((3-t)/.4),'saw');ru['raid-siren']=room(b,.35);}
{const b=len(1.5);for(const at of [0,.27,.54,.95]){voice(b,at,.25,t=>95+70*Math.exp(-t*45),ad(.001,.05,.9));noise(b,at,.1,620,.5,ad(.0008,.02,1.2));}ru['door-knock']=room(b,.35);}
{const b=len(.9);for(const at of [0,.14])voice(b,at,.09,1250,adsr(.002,.075,.015,.4),'tri');voice(b,.3,.4,1870,adsr(.003,.22,.12,.4),'tri');ru['code-right']=b;}
{const b=len(1);for(const at of [0,.2,.4])voice(b,at,.15,205,adsr(.002,.13,.02,.35),'square');for(let i=0;i<6;i++)noise(b,.62+i*.045+.01*rnd(),.04,3800,.4,ad(.0005,.008,.9));ru['code-wrong']=room(b,.12);}
{const b=len(1.4);for(const [at,g] of [[0,.7],[.42,.75],[.84,1]]){for(const [f,d] of [[2140,.09],[3390,.06],[5120,.035]])voice(b,at,.4,f*(at>.8?1.12:1),ad(.0008,d*(at>.8?1.9:1),.3*g));noise(b,at,.12,1500,.6,ad(.0006,.022,1.1*g));for(let i=0;i<5;i++)noise(b,at+.05+Math.abs(rnd())*.16,.02,2600,.5,ad(.0005,.005,.5*g));}ru['mining-hit']=room(b,.2);}
{const b=len(3);let at=.02;while(at<2.9){noise(b,at,.012,3900,.35,ad(.0003,.0025,1.1));const near=Math.sin(Math.PI*cl(at/2.9));at+=-Math.log(1-Math.abs(rnd())*.98)*(.11-.095*near)+.004;}ru.radiation=b;}
// Loops: 8 beats that end where they begin, whatever still rings wrapping round to the start.
const loop=(sec,make)=>{const n=Math.round(sec*R),b=len(sec*2);make(b);const o=new Float32Array(n);for(let i=0;i<b.length;i++)o[i%n]+=b[i];return o};
st['waiting-loop']=loop(8*.6*2,b=>{const ch=[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,65]];ch.forEach((c,k)=>{const at=k*2.4;for(const n of c){voice(b,at,3.4,note(n),t=>.1*cl(t/.25)*cl((3.3-t)/1),'tri');voice(b,at,3.4,note(n)*1.004,t=>.07*cl(t/.4)*cl((3.3-t)/1));}voice(b,at,2.2,note(c[0]-24),ad(.02,.8,.32),'tri');for(let i=0;i<8;i++)bell(b,at+i*.3,c[[0,2,1,3,2,3,1,2][i]]+12,.1,.22);});});
st['suspense-loop']=loop(6.4,b=>{for(let i=0;i<8;i++){const at=i*.8;kick(b,at,.75);kick(b,at+.24,.45);for(const n of i<4?[38,39]:[38,41])voice(b,at,.75,note(n),adsr(.03,.6,.12,.17),'saw');if(i%2)bell(b,at+.4,i%4===1?86:87,.09,.4);}noise(b,0,6.4,t=>420+160*Math.sin(T*t/6.4),.18,()=>.05);});
ru['helicopter-loop']=loop(4,b=>{for(let i=0;i<44;i++){const at=i/11;noise(b,at,.085,t=>700-4500*t,.5,ad(.006,.022,1.25));voice(b,at,.09,t=>72-200*t,ad(.004,.03,.9));}voice(b,0,4,t=>232+4*Math.sin(T*t/2),()=>.055,'saw');});
let total=0;
for(const [id,set] of Object.entries(S)){fs.mkdirSync(`${out}/sounds/${id}`,{recursive:true});for(const [name,b] of Object.entries(set)){
 const isLoop=name.endsWith('loop');let m=0,ms=0;for(const v of b)m=Math.max(m,Math.abs(v));
 // Soft limit, then the same loudness for all: their loudest tenth of a second alike.
 let w=0;for(let i=0;i+2205<=b.length;i+=1102){let e=0;for(let k=0;k<2205;k++)e+=b[i+k]**2;w=Math.max(w,Math.sqrt(e/2205));}
 const g=Math.min((isLoop?.13:.24)/w,3/m);const d=Buffer.alloc(44+b.length*2);let pk=0;
 for(let i=0;i<b.length;i++){let v=Math.tanh(b[i]*g*1.15)/1.0;if(!isLoop)v*=cl((b.length-i)/(R*.02));pk=Math.max(pk,Math.abs(v));d.writeInt16LE(Math.round(cl(v,-1,1)*31000),44+i*2);}
 d.write('RIFF',0);d.writeUInt32LE(36+b.length*2,4);d.write('WAVEfmt ',8);d.writeUInt32LE(16,16);d.writeUInt16LE(1,20);d.writeUInt16LE(1,22);d.writeUInt32LE(R,24);d.writeUInt32LE(R*2,28);d.writeUInt16LE(2,32);d.writeUInt16LE(16,34);d.write('data',36);d.writeUInt32LE(b.length*2,40);
 fs.writeFileSync(`${out}/sounds/${id}/${name}.wav`,d);total+=d.length;
 console.log(id.padEnd(14),name.padEnd(16),(b.length/R).toFixed(1)+' s','peak '+pk.toFixed(2),(d.length/1024|0)+' KB',b.some(Number.isNaN)?'BROKEN':'');
}}console.log((total/1024|0)+' KB in all');
