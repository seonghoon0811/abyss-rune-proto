/* ===== 조작 시험판(LAB) — 2026. 12. 2. =====
   목적: "자동 스킬 샤워에 손이 할 일을 얼마나 얹어야 재미가 나는가"를 직접 비교.
   기본값은 전부 끔 → 꺼져 있으면 게임·봇 결과가 그대로다. 설정 창: F2 (주소 끝에 ?lab 이면 시험 기본값으로 시작) */
const LAB=(()=>{let s=null;try{s=JSON.parse(localStorage.getItem('abyss_lab')||'null');}catch(e){}
 const q=typeof location!=='undefined'&&/[?&]lab\b/.test(location.search||'');
 const d=q&&!s?{aim:1,baMul:2,man:2,cap:9,tele:1}:{aim:0,baMul:1,man:0,cap:12,tele:0};
 return Object.assign({mx:0,my:0,fire:false,cd:[0,0],teleT:2,open:q},d,s||{});})();
function labSave(){try{localStorage.setItem('abyss_lab',JSON.stringify({aim:LAB.aim,baMul:LAB.baMul,man:LAB.man,cap:LAB.cap,tele:LAB.tele}));}catch(e){}}
function labAng(){return Math.atan2(LAB.my-RVH/2,LAB.mx-RVW/2);}
/* 기본 공격 조준: undefined = 자동(가장 가까운 적) / 0 = 지금은 공격 안 함 / {a} = 이 방향으로 공격 */
function labAim(range){if(!LAB.aim)return undefined;if(LAB.aim===2)return LAB.fire?{a:labAng()}:0;return nearest(P.x,P.y,range+260)?{a:labAng()}:0;}
function labCap(base){return Math.min(base,LAB.cap||base);}
const LAB_SK=[{n:'강타',cd:4},{n:'돌파',cd:8}];
function labSkill(i){if(state!=='play'||LAB.man<i+1||LAB.cd[i]>0||P.leap)return;const W=WTYPES[curWT()];if(!W)return;const b=W.ba,st=P.stats,it=P.gear.weapon,dm=b.dmg*(1+(it?it.il*.06:0)),a=labAng(),col=CLASSES[P.cls].color;
 LAB.cd[i]=LAB_SK[i].cd*st.cd;P.atkT=S.t;P.atkA=a;
 if(b.k==='melee'||b.k==='spin'){
  if(i===0){/* 강타: 넓고 긴 한 번 */
   const L=b.len*st.area*1.7,arc=b.k==='spin'?TAU:Math.min(TAU,b.arc*1.5),half=arc/2;
   query(P.x,P.y,L+40,e=>{const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>L+e.r)return;if(arc<TAU){const da=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);if(da>half&&d>e.r+P.r)return;}hit(e,dm*5,{kb:b.kb*2.2});});
   S.fx.push({k:'slash',x:P.x,y:P.y,a,len:L,arc:arc>=TAU?TAU*.96:arc,life:.3,max:.3,color:'#ffd080'});S.shake=Math.min(14,S.shake+5);SFX('heavy');}
  else{/* 돌파: 조준 방향으로 짧게 돌진하며 베고, 도착 지점 충격 */
   const p=arenaPt(P.x+Math.cos(a)*230,P.y+Math.sin(a)*230,P.r);
   P.leap={t:0,d:.2,sx:P.x,sy:P.y,tx:p.x,ty:p.y,low:1,path:dm*3,ph:new Set(),aoe:120*st.area,dmg:dm*5,col:'#ffd080',kb:320};SFX('heavy');}
 }else{
  if(i===0){/* 강타(원거리): 관통 일제 사격 */
   for(let k=0;k<7;k++){const aa=a+(k-3)*.09;S.proj.push({k:'shot',look:b.look,col:'#ffd080',x:P.x,y:P.y,vx:Math.cos(aa)*b.spd*1.25,vy:Math.sin(aa)*b.spd*1.25,r:b.look==='orb'?11:6,dmg:dm*2.5,pierce:99,hit:new Set(),life:(b.life||1.1)*1.1,slow:0,boom:0,zap:0,zr:70,zt:0,home:0,basic:1});}
   SFX(b.look==='arrow'?'arrow':b.look==='bolt'?'bolt':'magic');S.shake=Math.min(10,S.shake+3);}
  else{/* 돌파(원거리): 조준 지점 폭발 + 뒤로 물러남 */
   const d=Math.min(300,Math.hypot(LAB.mx-RVW/2,LAB.my-RVH/2)/ZOOM),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,R=150*st.area;
   explode(x,y,R,dm*8,'#ffd080',{kb:240});S.fx.push({k:'slam',x,y,R,life:.5,max:.5,color:'#ffd080'});S.shake=Math.min(16,S.shake+7);SFX('heavy');
   const p=arenaPt(P.x-Math.cos(a)*130,P.y-Math.sin(a)*130,P.r);P.x=p.x;P.y=p.y;P.iframe=Math.max(P.iframe,.25);}
 }labHud();}
/* 피해야 하는 적 공격(시험): 가까운 일반 몹이 플레이어 자리에 예고 원을 찍음. 예고 0.85초 → 걸어서 피할 수 있음 */
function labTick(dt){for(let i=0;i<2;i++)if(LAB.cd[i]>0){LAB.cd[i]=Math.max(0,LAB.cd[i]-dt);if(LAB.cd[i]===0||((LAB.cd[i]*10|0)!==((LAB.cd[i]+dt)*10|0)))labHud();}
 if(!LAB.tele||state!=='play')return;LAB.teleT-=dt;if(LAB.teleT>0)return;LAB.teleT=1.6+VR()*1.2;
 let c=null,n=0;for(const e of S.enemies){if(e.dead||e.boss)continue;const d2=(e.x-P.x)**2+(e.y-P.y)**2;if(d2<430*430&&d2>60*60){n++;if(VR()<1/n)c=e;}}
 if(!c||S.estrikes.filter(q=>q.lab).length>=3)return;
 const k=VR(),dmg=c.dmg*1.6;
 if(k<.6)S.estrikes.push({x:P.x,y:P.y,t:.85,max:.85,R:86,dmg,mob:1,lab:1});
 else{const a0=VR()*TAU;for(let j=0;j<3;j++){const a=a0+j*TAU/3;S.estrikes.push({x:P.x+Math.cos(a)*70,y:P.y+Math.sin(a)*70,t:.95+j*.12,max:1.1,R:70,dmg:dmg*.8,mob:1,lab:1});}}}
/* ---- 화면: 아래 가운데 기술 표시 + F2 설정 창 ---- */
function labHud(){if(typeof document==='undefined'||!document.body)return;let h=document.getElementById('labHud');if(!h){h=document.createElement('div');h.id='labHud';h.style.cssText='position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:30;display:flex;gap:8px;pointer-events:none;font:700 12px "Noto Sans KR",sans-serif;color:#e6dccb';document.body.appendChild(h);}
 const on=LAB.aim||LAB.man||LAB.tele||LAB.cap<12;h.style.display=(on&&state==='play')?'flex':'none';if(!on)return;
 const chip=(k,t,cd)=>`<span style="padding:5px 9px;border:1px solid ${cd>0?'#4a4038':'#b99254'};background:rgba(12,9,9,.82);opacity:${cd>0?.55:1}"><kbd style="margin-right:5px">${k}</kbd>${t}${cd>0?' '+cd.toFixed(1):''}</span>`;
 let s='';if(LAB.aim)s+=chip(LAB.aim===2?'좌클릭':'마우스',LAB.aim===2?'공격':'조준',0);
 if(LAB.man>=1)s+=chip('우클릭·F',LAB_SK[0].n,LAB.cd[0]);if(LAB.man>=2)s+=chip('C',LAB_SK[1].n,LAB.cd[1]);
 s+=chip('F2','시험 설정',0);h.innerHTML=s;}
function labPanel(show){if(typeof document==='undefined'||!document.body)return;let p=document.getElementById('labPanel');
 if(!p){p=document.createElement('div');p.id='labPanel';p.className='rp';p.style.cssText='position:fixed;right:14px;top:60px;z-index:60;width:290px;padding:14px 16px;font:500 13px "Noto Sans KR",sans-serif;color:#e6dccb;display:none';document.body.appendChild(p);
  p.addEventListener('pointerdown',e=>e.stopPropagation());
  p.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;LAB[k]=+e.target.value;labSave();labHud();});}
 if(show===undefined)show=p.style.display==='none';p.style.display=show?'block':'none';if(!show)return;
 const sel=(k,o)=>`<select data-k="${k}" style="width:100%;margin:3px 0 10px;padding:5px;background:#120e0e;color:#e6dccb;border:1px solid #4a4038">${o.map(([v,t])=>`<option value="${v}"${LAB[k]==v?' selected':''}>${t}</option>`).join('')}</select>`;
 p.innerHTML=`<div class="rpEyebrow">조작 시험판</div><div style="margin:6px 0 10px;color:#a39a8c;font-size:12px">F2 닫기 · 바로 적용</div>
 기본 공격${sel('aim',[[0,'자동(가장 가까운 적)'],[1,'마우스 방향 · 자동 연속'],[2,'마우스 방향 · 좌클릭 누르는 동안']])}
 직접 조준 기본 공격 피해${sel('baMul',[[1,'×1'],[1.5,'×1.5'],[2,'×2'],[3,'×3']])}
 직접 쓰는 기술${sel('man',[[0,'없음'],[1,'1개 (우클릭·F)'],[2,'2개 (+ C)']])}
 자동 스킬 칸${sel('cap',[[12,'12'],[9,'9'],[6,'6']])}
 피해야 하는 적 공격${sel('tele',[[0,'지금 그대로'],[1,'예고 원 추가']])}
 <div style="color:#a39a8c;font-size:12px">칸 수는 새 스킬을 고를 때부터 적용</div>`;}
if(typeof addEventListener!=='undefined'){
 addEventListener('pointermove',e=>{LAB.mx=e.clientX;LAB.my=e.clientY;});
 addEventListener('pointerdown',e=>{LAB.mx=e.clientX;LAB.my=e.clientY;if(e.pointerType!=='mouse')return;if(e.button===0)LAB.fire=true;else if(e.button===2&&state==='play'&&LAB.man>=1)labSkill(0);});
 addEventListener('pointerup',e=>{if(e.button===0)LAB.fire=false;});
 addEventListener('contextmenu',e=>{if(LAB.man>=1&&state==='play')e.preventDefault();});
 addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;
  if(e.code==='F2'){e.preventDefault();if(!e.repeat)labPanel();}
  else if(e.code==='KeyF'){if(!e.repeat)labSkill(0);}else if(e.code==='KeyC'){if(!e.repeat)labSkill(1);}});
 if(LAB.open)setTimeout(()=>{try{labPanel(true);}catch(e){}},1500);
 setInterval(()=>{try{labHud();}catch(e){}},500);}
