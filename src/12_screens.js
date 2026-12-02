
/* ================= v0.10.52 화면: 로그인 → 로비 → 모닥불 클래스 선택 → 잿불 야영지 =================
   세계관 「꺼진 태양」(세계관-스토리-바이블 v0.3 3·4·7장), 아트 규칙(해·파란 하늘 금지, 붉은색은 적 공격 전용).
   화면마다 클래스 하나(Screen: enter·exit·update·draw·key·pointer), 화면 관리자 Screens가 바꾼다. */
const CAMP=BALANCE.CAMP;
const CLS_ORDER=['warrior','ranger','mage'];
/* v0.10.62 UI 문구 원칙: 서술형 안내 금지 · 개조식 태그 · 숫자 태그 · 레이아웃으로 전달 */
const CLASS_LORE={
 warrior:{org:'잿빛 성채령',q:'방패는 내가 든다.',tags:[['+','체력 · 방어 최상'],['+','받는 피해 최저'],['−','스킬 거리 짧음']]},
 ranger:{org:'바람길 유랑민',q:'느리면 먹힌다.',tags:[['+','이동 · 치명타'],['+','보스 피해'],['−','주변 공격 좁음']]},
 mage:{org:'등불 학원',q:'빛에도 값이 있지.',tags:[['+','공격 범위 최대'],['+','마력 보호막'],['−','체력 낮음']]}};
const WORLD=[['지상',['태양 낙하 · 수백 년','룬 등불 고갈 · 나라들의 흥망']],['심연',['겹겹이 묻힌 고대 왕국','깊을수록 강한 룬 · 뒤틀린 생명']],['룬 방랑자',['살아남기 위한 하강','룬을 찾아 귀환 · 다시 하강']]];
const worldH=()=>'<p class="tagline">꺼진 태양 아래, 룬을 찾아 심연으로</p>';
const tagsH=(a,cls)=>`<span class="tagRow${cls?' '+cls:''}">${a.map(([k,v])=>`<span class="tg"><em>${escH(k)}</em>${escH(v)}</span>`).join('')}</span>`;
const escH=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SC_COL={ember:'#e8843a',gold:'#f2c66d',warm:'#ffcf7a',ash:'#0b0a0d',eye:'#d9c27a'};
/* 저장: 고른 클래스·무기·성별(외형 그림은 준비 전이라 성별은 기록만) */
function selSave(){meta.set.cls=selCls;meta.set.wt=selWT;saveMeta();}
{const s=meta.set||{};if(s.cls&&CLASSES[s.cls])selCls=s.cls;if(s.wt&&CLS_WT[selCls].includes(s.wt))selWT=s.wt;else selWT=CLS_WT[selCls][0];if(!s.gen)s.gen={};}

/* ---------- 공용 그림 ---------- */
const scFx={embers:Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:rand(.03,.09),r:rand(.8,2.4),w:rand(0,TAU)}))};
function scSky(g,w,h,t){/* 잿빛 황혼: 해·노을·파란 하늘 없음 */
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0e0d11');gr.addColorStop(.55,'#24211f');gr.addColorStop(1,'#141113');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.globalAlpha=.035;for(let i=0;i<5;i++){g.fillStyle='#9a948a';g.beginPath();g.ellipse(w*(.15+i*.2)+Math.sin(t*.05+i)*30,h*(.18+(i%2)*.08),w*.22,h*.035,0,0,TAU);g.fill();}g.globalAlpha=1;}
function scRuins(g,w,h,base,col,seed){/* 멀리 무너진 성채·등탑 실루엣 */
 g.fillStyle=col;g.beginPath();g.moveTo(0,h);let x=0,k=seed;const rn=()=>{k=(k*9301+49297)%233280;return k/233280;};
 while(x<w){const bw=30+rn()*90,bh=h*base*(0.3+rn()*.9);g.lineTo(x,h-bh);if(rn()<.3){g.lineTo(x+bw*.4,h-bh-h*.06);g.lineTo(x+bw*.5,h-bh-h*.02);}g.lineTo(x+bw,h-bh*(0.7+rn()*.3));x+=bw;}g.lineTo(w,h);g.closePath();g.fill();}
function scEmbers(g,w,h,dt,cx,cy,spread){for(const e of scFx.embers){e.y-=e.v*dt;e.w+=dt*1.3;if(e.y<0){e.y=1;e.x=Math.random();}
 const x=cx!=null?cx+(e.x-.5)*spread+Math.sin(e.w)*10:e.x*w,y=cy!=null?cy-(1-e.y)*spread*1.2:e.y*h;g.globalAlpha=(cy!=null?e.y:.3+e.y*.5)*.8;g.fillStyle=e.r>1.8?SC_COL.gold:SC_COL.ember;g.beginPath();g.arc(x,y,e.r,0,TAU);g.fill();}g.globalAlpha=1;}
function scFire(g,x,y,s,t){/* 장작 + 불꽃(주황~금, 적색 금지) */
 g.save();g.translate(x,y);g.fillStyle='#3a2a1e';for(const a of[-.35,.35,0]){g.save();g.rotate(a);g.fillRect(-26*s,-4*s,52*s,8*s);g.restore();}
 g.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const fl=Math.sin(t*9+i*1.7)*.12+Math.sin(t*13+i)*.08,hh=(34-i*6)*s*(1+fl),ww=(18-i*3)*s;
  g.fillStyle=['rgba(232,132,58,.55)','rgba(240,150,60,.6)','rgba(242,198,109,.65)','rgba(255,236,190,.8)'][i];
  g.beginPath();g.moveTo(-ww,0);g.quadraticCurveTo(-ww*.6,-hh*.6,Math.sin(t*7+i)*4*s,-hh);g.quadraticCurveTo(ww*.6,-hh*.6,ww,0);g.closePath();g.fill();}
 g.restore();}
function scGlow(g,x,y,R,a,col){const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,col||`rgba(232,132,58,${a})`);gr.addColorStop(1,'rgba(232,132,58,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();}
function scDark(g,w,h,cx,cy,R,a){/* 빛의 원 바깥 어둠(완전 검정 금지) */
 const gr=g.createRadialGradient(cx,cy,R*.55,cx,cy,R*1.35);gr.addColorStop(0,'rgba(11,10,13,0)');gr.addColorStop(.6,`rgba(11,10,13,${a*.6})`);gr.addColorStop(1,`rgba(11,10,13,${a})`);g.fillStyle=gr;g.fillRect(0,0,w,h);}
const scEyes=Array.from({length:9},(_,i)=>({a:i/9*TAU+rand(-.2,.2),d:rand(1.12,1.4),ph:rand(0,9),bl:rand(3,7)}));
function scDrawEyes(g,cx,cy,R,t,sx){for(const e of scEyes){const a=e.a+Math.sin(t*.07+e.ph)*.05,x=cx+Math.cos(a)*R*e.d*(sx||1),y=cy+Math.sin(a)*R*e.d*.62;const k=(t+e.ph)%e.bl;if(k<.18)continue;
 g.globalAlpha=.55+.25*Math.sin(t*2+e.ph);g.fillStyle=SC_COL.eye;g.beginPath();g.arc(x-5,y,1.8,0,TAU);g.arc(x+5,y,1.8,0,TAU);g.fill();}g.globalAlpha=1;}
/* 캐릭터 그림(대기·달리기). 그림이 아직 안 불렸으면 false */
function scChar(g,cls,anim,fr,ang,x,y,H,alpha){const n=cls+'_'+anim,M=ATL_M[n];if(!M)return false;return drawAtl(n,fr%M.f,ang,x,y,H,{alpha:alpha==null?1:alpha,full:1});}

/* ---------- 화면 틀 ---------- */
class Screen{
 constructor(name,elId){this.name=name;this.elId=elId;this.t=0;}
 enter(){this.t=0;if(this.elId)show(this.elId);}
 exit(){if(this.elId)hide(this.elId);}
 update(dt){this.t+=dt;}
 draw(g,w,h,dt){}
 key(e){return false;}
 pointer(x,y,e){return false;}
}
const Screens={map:{},cur:null,
 add(s){this.map[s.name]=s;return s;},
 go(n,o){if(this.cur)this.cur.exit();this.cur=this.map[n]||null;if(this.cur)this.cur.enter(o);},
 leave(){if(this.cur)this.cur.exit();this.cur=null;},
 get name(){return this.cur?this.cur.name:null;},
 frame(dt){if(!this.cur)return false;this.cur.update(dt);hudSpace(true);try{this.cur.draw(ctx,RVW,RVH,dt);}finally{hudSpace(false);}return true;},
 /* 계정 상태가 바뀌면(로그인·로그아웃) 알맞은 화면으로 */
 acctChanged(){if(state!=='menu')return;const need=acctOnline()&&!ACCT.a;if(need&&this.name!=='login')this.go('login');else if(!need&&this.name==='login')this.go('lobby');else if(this.cur&&this.cur.refresh)this.cur.refresh();}};

/* 타이틀 배경(로그인·로비 공용): 잿빛 하늘, 무너진 성채, 저 멀리 심연 가장자리의 야영지 불빛 */
/* v0.10.63 반실사 배경(컨셉 시안 파이프라인 · ComfyUI SDXL, AI 사용 기록): 그림이 없으면 코드 그림으로 대신함 */
const UIIMG={};function uiImg(n){let a=UIIMG[n];if(!a){a=UIIMG[n]={img:new Image(),ok:false};a.img.onload=()=>{a.ok=true;};a.img.src='spr/'+n+'.webp';}return a.ok?a.img:null;}
function drawPlace(g,img,w,h,ix,iy,sx,sy,zoom,free){/* 그림 속 점(ix,iy: 0~1)을 화면 (sx,sy)에 오게, 화면을 다 덮게 놓음 */
 const s=Math.max(w/img.width,h/img.height)*(zoom||1),dw=img.width*s,dh=img.height*s;let ox=sx-ix*dw,oy=sy-iy*dh;if(free){g.fillStyle='#050404';g.fillRect(0,0,w,h);}else{ox=Math.min(0,Math.max(w-dw,ox));oy=Math.min(0,Math.max(h-dh,oy));}
 g.drawImage(img,ox,oy,dw,dh);return{s,ox,oy,dw,dh};}
/* v1.00 움직이는 안개: 부드러운 덩어리 여러 장을 천천히 흘림 */
const FOG=[];function drawFog(g,w,h,t,m){const F=flmSpr();if(!FOG.length)for(let i=0;i<14;i++)FOG.push([Math.random(),.45+Math.random()*.5,.18+Math.random()*.25,.004+Math.random()*.008,Math.random()*9]);
 g.save();for(const f of FOG){const x=((f[0]+t*f[3])%1.3-.15)*w,y=f[1]*h+Math.sin(t*.2+f[4])*h*.01,r=f[2]*w;g.globalAlpha=.10+.05*Math.sin(t*.3+f[4]);
  const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(150,145,140,.55)');gr.addColorStop(1,'rgba(150,145,140,0)');g.fillStyle=gr;g.fillRect(x-r,y-r*.5,r*2,r);}g.restore();}
function drawTitleBg(g,w,h,t,dt,key){/* v1.11 key = 'title'(로그인) / 'lobby'(로비) */const L=BALANCE.UI_ART[key||'title']||BALANCE.UI_ART.title,im=uiImg(L.img||'ui_title');
 if(im){m=drawPlace(g,im,w,h,.5,.5,w*.5,h*.5,1.02);const fx=m.ox+L.fire[0]*m.dw,fy=m.oy+L.fire[1]*m.dh;
  for(const L2 of (L.lights||[])){const lx=m.ox+L2[0]*m.dw,ly=m.oy+L2[1]*m.dh;runeLight(g,lx,ly,m.s*L2[2],t,lx,(L.cols||[])[(L.lights||[]).indexOf(L2)]||'255,170,80');}
  drawFog(g,w,h,t,m);scEmbers(g,w,h,dt);
  const v=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,w,h);return;}
 scSky(g,w,h,t);scRuins(g,w,h*.78,.22,'#1a1719',7);
 const fx=w*.5,fy=h*.8;scGlow(g,fx,fy,Math.max(w,h)*.34,.32);/* v0.10.58 가운데 구도: 화면 전체를 쓰는 배경 */
 g.fillStyle='#0d0b0d';g.beginPath();g.ellipse(fx,fy+h*.07,w*.34,h*.06,0,0,TAU);g.fill();/* 심연의 구멍 */
 scGlow(g,fx,fy+h*.08,w*.2,.12,'rgba(150,70,30,.25)');
 scRuins(g,w,h,.12,'#100e10',31);scFire(g,fx,fy,.9,t);scEmbers(g,w,h,dt);
 const v=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=v;g.fillRect(0,0,w,h);}

/* ---------- 1. 로그인 ---------- */
class LoginScreen extends Screen{
 constructor(){super('login','scrLogin');}
 enter(){super.enter();$('acctOv').classList.add('gate');show('acctOv');$('acctLocal').style.display=acctOnline()?'none':'';
  try{acctPane(/[?&]join\b/.test(location.search)?'sign':'login');}catch(e){}}
 exit(){super.exit();$('acctOv').classList.remove('gate');hide('acctOv');}
 draw(g,w,h,dt){drawTitleBg(g,w,h,this.t,dt);}
}
/* ---------- 2. 로비: 캐릭터 슬롯(v0.10.59) ----------
   meta.slots[i] = {cls,wt,gen,souls,up,runs,best:[막,스테이지],t} 또는 null(빈 슬롯). meta.slot = 들어간 슬롯(-1 = 없음).
   진행 중인 값(meta.souls·meta.up·meta.set.cls/wt)은 들어간 슬롯의 사본이고, saveMeta 때 slotSync()가 슬롯에 되돌려 쓴다.
   도감(meta.codex)·화면·소리 설정은 계정·기기 공용. */
const SLOT_N=Math.max(BALANCE.SLOTS.min,Math.min(BALANCE.SLOTS.max,BALANCE.SLOTS.n|0));
const slotUpSum=u=>{let n=0;for(const m of META)n+=(u&&u[m.id])|0;return n;};
function slotNorm(x){if(!x||typeof x!=='object'||!CLASSES[x.cls])return null;const up={};for(const m of META)up[m.id]=Math.max(0,Math.min(m.max,(x.up&&x.up[m.id])|0));
 return{cls:x.cls,wt:CLS_WT[x.cls].includes(x.wt)?x.wt:CLS_WT[x.cls][0],gen:x.gen==='f'?'f':'m',souls:Math.max(0,x.souls|0),up,on:oathPick(up,x.on),runs:Math.max(0,x.runs|0),best:Array.isArray(x.best)?[x.best[0]|0,x.best[1]|0]:[0,0],t:Number(x.t)||Date.now()};}
function slotLoad(i){/* 슬롯 → 진행 값 */const x=meta.slots[i];meta.slot=x?i:-1;meta.souls=x?x.souls:0;for(const m of META)meta.up[m.id]=x?x.up[m.id]|0:0;meta.on=x?oathPick(meta.up,x.on):[];
 if(x){meta.set.cls=x.cls;meta.set.wt=x.wt;meta.set.gen[x.cls]=x.gen;selCls=x.cls;selWT=x.wt;}}
function slotSync(){/* 진행 값 → 들어간 슬롯 */if(!Array.isArray(meta.slots))return;const i=meta.slot,x=meta.slots[i];if(i==null||i<0||!x)return;
 x.souls=Math.max(0,meta.souls|0);for(const m of META)x.up[m.id]=meta.up[m.id]|0;x.on=(meta.on||[]).slice();if(CLASSES[meta.set.cls]){x.cls=meta.set.cls;x.wt=meta.set.wt||x.wt;x.gen=(meta.set.gen||{})[x.cls]||x.gen;}}
function slotsFromSave(d){/* 계정·게스트 저장을 불러올 때. 슬롯이 없던 예전 저장은 그 진행을 1번 슬롯으로 옮긴다 */
 if(d&&Array.isArray(d.slots)){meta.slots=d.slots.slice(0,SLOT_N).map(slotNorm);while(meta.slots.length<SLOT_N)meta.slots.push(null);const i=d.slot|0;slotLoad(meta.slots[i]?i:-1);if(meta.slot<0){const k=meta.slots.findIndex(x=>x);if(k>=0)slotLoad(k);}return;}
 slotsMigrate(true);}
function slotsMigrate(force){if(Array.isArray(meta.slots)&&!force){meta.slots=meta.slots.slice(0,SLOT_N).map(slotNorm);while(meta.slots.length<SLOT_N)meta.slots.push(null);if(meta.slot==null||!meta.slots[meta.slot])meta.slot=meta.slots.findIndex(x=>x);return;}
 meta.slots=Array(SLOT_N).fill(null);const prog=meta.souls>0||META.some(m=>meta.up[m.id]>0);
 if(prog||CLASSES[meta.set.cls]){const c=CLASSES[meta.set.cls]?meta.set.cls:'warrior';meta.slots[0]=slotNorm({cls:c,wt:meta.set.wt,gen:(meta.set.gen||{})[c],souls:meta.souls,up:meta.up,on:meta.on});meta.slot=0;}else meta.slot=-1;}
slotsMigrate(false);if(meta.slot>=0)slotLoad(meta.slot);store.set('abyss_meta_v2',meta);
const SLOT_UI={pending:-1,ask:null};
function slotEnter(i){const x=meta.slots[i];if(!x){slotNew(i);return;}saveMeta();slotLoad(i);saveMeta();SFX('ui');Screens.go('camp',{from:'lobby'});}
function slotNew(i){saveMeta();SLOT_UI.pending=i;meta.slot=-1;meta.souls=0;for(const m of META)meta.up[m.id]=0;meta.on=[];SFX('ui');Screens.go('select',{slot:i});}
function slotCreate(){/* 선택 화면에서 확정 → 그 슬롯에 새 룬 방랑자 */const i=SLOT_UI.pending;if(i<0)return;
 meta.slots[i]=slotNorm({cls:selCls,wt:selWT,gen:(meta.set.gen||{})[selCls],souls:0,up:{},runs:0,best:[0,0],t:Date.now()});SLOT_UI.pending=-1;meta.slot=i;meta.set.cls=selCls;meta.set.wt=selWT;saveMeta();}
function slotReset(i){if(meta.slots[i]&&meta.slot===i){meta.slot=-1;meta.souls=0;for(const m of META)meta.up[m.id]=0;meta.on=[];}meta.slots[i]=null;saveMeta();}
function slotCardH(i){const x=meta.slots[i],no=`<span class="slNo">${i+1}</span>`;
 if(!x)return`<div class="slot empty"><button type="button" class="slotMain" data-slot="${i}">${no}<span class="slPlus">+</span><span class="slEmpty">빈 슬롯</span><span class="tagRow"><span class="tg">새 룬 방랑자</span></span></button></div>`;
 const c=CLASSES[x.cls],L=CLASS_LORE[x.cls];
 return`<div class="slot${meta.slot===i?' cur':''}"><button type="button" class="slotMain" data-slot="${i}">${no}${svg(c.w,c.color,'rgba(255,255,255,.04)')}<b class="slName">${c.name}</b>
  <span class="tagRow"><span class="tg">${L.org}</span><span class="tg">${WTYPES[x.wt].n}</span><span class="tg">${x.gen==='f'?'여':'남'}</span></span>
  <span class="slStats"><span><em>잿불</em><b>${x.souls}</b></span><span><em>맹세</em><b>${slotUpSum(x.up)}</b></span><span><em>원정</em><b>${x.runs}</b></span><span><em>최고</em><b>${x.best[0]?x.best[0]+'막 '+x.best[1]:'−'}</b></span></span>
  <span class="slGo">입장 ▶</span></button>
  <div class="slotTools"><button type="button" class="btn ghost sm" data-sreset="${i}">초기화</button><button type="button" class="btn ghost sm" data-snew="${i}">새로 만들기</button></div></div>`;}
function slotAsk(kind,i){const x=meta.slots[i];if(!x)return;SLOT_UI.ask={kind,i};const c=CLASSES[x.cls];
 $('slotAskT').textContent=`슬롯 ${i+1} · ${kind==='new'?'새로 만들기':'초기화'}`;
 $('slotAskB').innerHTML=`<div class="askLose"><span class="tg warn">삭제</span>${tagsH([[c.name,CLASS_LORE[x.cls].org],['잿불',x.souls],['맹세',slotUpSum(x.up)],['원정',x.runs]])}</div>${tagsH([['복구','불가']],'warnRow')}`;
 $('slotAskGo').textContent=kind==='new'?'삭제 후 새로 만들기':'초기화';show('slotOv');}
function slotAskDo(){const a=SLOT_UI.ask;hide('slotOv');SLOT_UI.ask=null;if(!a)return;slotReset(a.i);SFX('ui');if(a.kind==='new')slotNew(a.i);else Screens.cur&&Screens.cur.refresh&&Screens.cur.refresh();}
class LobbyScreen extends Screen{
 constructor(){super('lobby','scrLobby');}
 enter(){super.enter();SLOT_UI.pending=-1;this.refresh();}
 refresh(){acctUI();sndLabels();$('slotRow').innerHTML=meta.slots.map((_,i)=>slotCardH(i)).join('');$('slotRow').style.setProperty('--n',SLOT_N);$('slotKeys').innerHTML=`<kbd>1</kbd> ~ <kbd>${SLOT_N}</kbd> 입장`;}
 key(e){if($('setOv').classList.contains('on')){if(e.code==='Escape'){hide('setOv');return true;}return false;}
  if($('slotOv').classList.contains('on')){if(e.code==='Escape'){hide('slotOv');SLOT_UI.ask=null;return true;}if(e.code==='Enter'){slotAskDo();return true;}return false;}
  const m=/^Digit([1-9])$/.exec(e.code);if(m&&+m[1]<=SLOT_N){slotEnter(+m[1]-1);return true;}
  if(e.code==='Enter'&&meta.slot>=0&&meta.slots[meta.slot]){slotEnter(meta.slot);return true;}return false;}
 draw(g,w,h,dt){drawTitleBg(g,w,h,this.t,dt,'lobby');}
}
/* ---------- 3. 모닥불 클래스 선택 ---------- */
/* v1.00 실시간 불꽃: 부드러운 입자 스프라이트를 더하기 합성으로 쌓아 장작에서 타오르는 불(모든 배경 공용) */
const FLM={};function flmSpr(){if(FLM.ok)return FLM;const mk=(c0,c1)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.45,c1);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c;};
 FLM.core=mk('rgba(255,250,225,1)','rgba(255,214,140,.55)');FLM.mid=mk('rgba(255,196,90,.95)','rgba(240,120,40,.45)');FLM.out=mk('rgba(235,110,35,.8)','rgba(150,40,15,.3)');FLM.smk=mk('rgba(40,34,32,.5)','rgba(30,26,25,.2)');FLM.ok=1;return FLM;}
function drawFlame(g,x,y,H,t,seed,wid){/* x,y = 장작 위 불 바닥, H = 불꽃 높이(px), wid = 폭 배율 */const F=flmSpr(),W=(wid||1)*H*.42,N=34;
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<N;i++){const sp=.55+((i*53)%17)/17*.7,ph=((t*sp*1.15)+i*.6180339+seed*.37)%1,k=ph,
   off=((i*97)%23/23-.5)*W*(1-k*.75),sway=(Math.sin(t*5.3+i*1.9+seed)*.5+Math.sin(t*8.1+i*.7)*.3)*W*.22*k,
   px=x+off+sway,py=y-k*H*(.85+.3*((i*31)%7)/7),r=H*(.34*(1-k)+.06)*(.8+.4*((i*13)%5)/5),a=(1-k)*(k<.08?k/.08:1);
  const img=k<.32?F.core:k<.62?F.mid:F.out;g.globalAlpha=Math.min(1,a*.62);g.drawImage(img,px-r,py-r,r*2,r*2);}
 g.globalAlpha=.55+.15*Math.sin(t*11+seed);g.drawImage(F.core,x-W*.55,y-H*.22,W*1.1,H*.34);
 g.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const k=((t*.25)+i/5+seed*.1)%1,r=H*(.2+k*.5);g.globalAlpha=(1-k)*.18;g.drawImage(F.smk,x-r+Math.sin(t+i)*H*.2*k,y-H*1.1-k*H*1.4-r,r*2,r*2);}
 g.restore();}
function runeLight(g,x,y,R,t,seed,col){/* 룬 빛: 느린 숨 + 드문 깜빡임 */g.save();g.globalCompositeOperation='lighter';const f=.75+.25*Math.sin(t*.9+seed)+(Math.sin(t*3.7+seed*3)>.96?.25:0),gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(${col},${.3*f})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2);g.restore();}
function fireLight(g,x,y,R,t,seed,a){g.save();g.globalCompositeOperation='lighter';const f=1+.07*Math.sin(t*7.3+seed)+.05*Math.sin(t*13.1+seed*2);const gr=g.createRadialGradient(x,y,0,x,y,R*f);
 gr.addColorStop(0,`rgba(255,170,80,${(a||.28)*f})`);gr.addColorStop(.4,`rgba(232,110,40,${(a||.28)*.45})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-R*1.2,y-R*1.2,R*2.4,R*2.4);g.restore();}
const CLASS_STAT={warrior:[['생존',5],['범위',2],['기동',3]],ranger:[['생존',2],['범위',3],['기동',5]],mage:[['생존',2],['범위',5],['기동',3]]};
class SelectScreen extends Screen{
 constructor(){super('select','scrSelect');this.pos={};this.hit=[];this.lit={};}
 enter(){super.enter();this.render();}
 setCls(c){if(!CLASSES[c])return;if(selCls!==c){selCls=c;selWT=CLS_WT[c].includes(meta.set.wt)?meta.set.wt:CLS_WT[c][0];this.pick=this.t;}this.render();}
 render(){const c=CLASSES[selCls],L=CLASS_LORE[selCls],gen=meta.set.gen[selCls]||'m';
  $('selTabs').innerHTML=CLS_ORDER.map((k,i)=>`<button type="button" class="ctab${k===selCls?' on':''}" data-scls="${k}"><b>${['Ⅰ','Ⅱ','Ⅲ'][i]}</b>${CLASSES[k].name}</button>`).join('');
  $('selSlot').textContent=SLOT_UI.pending>=0?`슬롯 ${SLOT_UI.pending+1} · 새 룬 방랑자`:meta.slot>=0?`슬롯 ${meta.slot+1} · 룬 방랑자 바꾸기`:'';
  $('selName').textContent=c.name;$('selOrg').textContent=L.org;$('selQuote').textContent=`“${L.q}”`;
  $('selStat').innerHTML=CLASS_STAT[selCls].map(([n,v])=>`<div class="stRow"><span>${n}</span><span class="stPips">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span><b></b></div>`).join('')+`<div class="stRow"><span>체력</span><span></span><b>${c.hp}</b></div><div class="stRow"><span>이동기</span><span></span><b>${DASH[selCls].n}</b></div>`;
  $('selDesc').innerHTML=L.tags.map(([k,v])=>`<li class="${k==='+'?'p':'n'}"><em>${k==='+'?'+':'−'}</em>${escH(v)}</li>`).join('');
  $('selGen').innerHTML=[['m','남'],['f','여']].map(([k,n])=>`<button type="button" class="${k===gen?'on':''}" data-gen="${k}">${n}</button>`).join('');
  $('selWT').innerHTML=CLS_WT[selCls].map(x=>{const W=WTYPES[x],u=ultInfo(x);return`<button type="button" class="wcard${x===selWT?' sel':''}" data-swt="${x}">${svg(x,x===selWT?'#f0d49a':'#9b907f','transparent')}<b>${W.n}</b><small>${W.ba.nm}</small><small class="u">${u.n}</small></button>`;}).join('');}
 confirm(){selSave();if(SLOT_UI.pending>=0)slotCreate();else saveMeta();SFX('ui');Screens.go('camp',{from:'select'});}
 key(e){const i=CLS_ORDER.indexOf(selCls);
  if(/^Digit[1-3]$/.test(e.code)){this.setCls(CLS_ORDER[+e.code.slice(5)-1]);return true;}
  if(e.code==='ArrowLeft'||e.code==='KeyA'){this.setCls(CLS_ORDER[(i+2)%3]);return true;}
  if(e.code==='ArrowRight'||e.code==='KeyD'){this.setCls(CLS_ORDER[(i+1)%3]);return true;}
  if(e.code==='Enter'){this.confirm();return true;}if(e.code==='Escape'){this.back();return true;}return false;}
 back(){if(SLOT_UI.pending<0&&meta.slot>=0&&meta.slots[meta.slot]){selCls=meta.slots[meta.slot].cls;selWT=meta.slots[meta.slot].wt;Screens.go('camp');}else Screens.go('lobby');}
 pointer(x,y){for(const b of this.hit)if(x>b.x-b.w/2&&x<b.x+b.w/2&&y>b.y-b.h&&y<b.y){this.setCls(b.cls);return true;}return false;}
 litOf(name,im,side){/* 인물 그림에 장면의 빛을 입힘(불 쪽은 따뜻하게, 반대쪽·위쪽은 어둠) — 한 번만 만듦 */
  const key=name+side;if(this.lit[key])return this.lit[key];
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');
  if(side>0){x.translate(c.width,0);x.scale(-1,1);}x.drawImage(im,0,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';
  x.fillStyle='rgba(8,5,4,.22)';x.fillRect(0,0,c.width,c.height);
  if(side){const g1=x.createLinearGradient(side<0?0:c.width,0,side<0?c.width:0,0);g1.addColorStop(0,'rgba(4,3,3,.62)');g1.addColorStop(.55,'rgba(4,3,3,.12)');g1.addColorStop(1,'rgba(255,128,48,.16)');x.fillStyle=g1;x.fillRect(0,0,c.width,c.height);}
  const g2=x.createLinearGradient(0,0,0,c.height);g2.addColorStop(0,'rgba(4,3,3,.42)');g2.addColorStop(.5,'rgba(4,3,3,.1)');g2.addColorStop(1,side?'rgba(4,3,3,.2)':'rgba(255,128,48,.2)');x.fillStyle=g2;x.fillRect(0,0,c.width,c.height);
  return this.lit[key]=c;}
 draw(g,w,h,dt){const t=this.t,wide=w>900,L=BALANCE.UI_ART.select,img=uiImg('ui_select');
  /* v1.07 넓은 시점의 한 장면: 작은 모닥불이 가운데, 세 룬 방랑자가 불을 향해 둘러 서 있음. 배경·인물 = 그림(같은 시점·같은 빛), 불·빛·그림자·숨쉬기 = 코드 */
  g.fillStyle='#050404';g.fillRect(0,0,w,h);this.hit=[];if(!img)return;
  const rw=wide?w-(Math.min(440,w-20)+Math.max(14,Math.min(40,w*.03))+10):w,rh=wide?h:h*.44;
  const s=wide?Math.max(rw/(img.width*L.view),h/img.height*L.minH):Math.max(rw/(img.width*.8),rh/img.height),dw=img.width*s,dh=img.height*s,ox=rw/2-dw*L.fire[0],oy=wide?(dh<h?(h-dh)*L.down:(h-dh)/2):rh*.56-dh*L.fire[1];
  const X=u=>ox+u*dw,Y=v=>oy+v*dh,fx=X(L.fire[0]),fy=Y(L.fire[1]),fH=dh*L.flameH,fl=.92+.08*Math.sin(t*9.1)*Math.sin(t*5.3+1);
  g.imageSmoothingQuality='high';g.drawImage(img,ox,oy,dw,dh);fireLight(g,fx,fy-fH*.4,fH*4,t,1,.16);
  const list=CLS_ORDER.map((k,i)=>({k,i,c:L.slots[i],sel:k===selCls})).sort((a,b)=>a.c.y-b.c.y);let fired=false;
  const flame=()=>{if(fired)return;fired=true;drawFlame(g,fx,fy,fH,t,1,L.flameW);};
  for(const o of list){const c=o.c,k=o.k,p=this.pos[k]||(this.pos[k]={k:o.sel?1:0});p.k+=((o.sel?1:0)-p.k)*Math.min(1,dt*6);
   if(c.y>L.fire[1])flame();
   const gk=meta.set.gen[k]||'m',nm0=`full_${k}_${gk}`,im=uiImg(nm0),x=X(c.x),y=Y(c.y),H=dh*c.h*(1+.03*p.k),side=c.lit==='r'?-1:c.lit==='l'?1:0;
   /* 바닥 그림자: 불 반대쪽으로 길게 */
   g.save();g.translate(x-side*H*.02,y);g.scale(H*(side?.34:.2),H*.06);g.translate(side?-side*.45:0,side?0:-.5);const sh=g.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'rgba(0,0,0,.8)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore();
   if(p.k>.02){g.save();g.globalAlpha=p.k*.85;g.strokeStyle='#e8b062';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,H*.2,H*.045,0,0,TAU);g.stroke();g.restore();}
   if(im){const lc=this.litOf(nm0,im,side),W=H*lc.width/lc.height,a=L.breath*(.5+.5*Math.sin(t*1.5+o.i*2.1));
    g.save();g.filter=`brightness(${((.6+.4*p.k)*fl).toFixed(3)})`;g.drawImage(lc,x-W/2,y-H*(1+a)*.99,W,H*(1+a));g.restore();}
   const ly=y-H*1.07,fs=Math.round(Math.max(13,dh*.027));g.textAlign='center';g.textBaseline='alphabetic';g.font=`800 ${fs}px "Nanum Myeongjo",serif`;g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.9)';
   const nm=CLASSES[k].name,tw=g.measureText(nm).width,ks=fs*1.15,tx=x+ks*.6;g.strokeText(nm,tx,ly);g.fillStyle=o.sel?'#f0d49a':'rgba(230,220,203,.5)';g.fillText(nm,tx,ly);
   const kx=tx-tw/2-ks*.85;g.fillStyle='rgba(10,8,8,.85)';g.fillRect(kx-ks/2,ly-ks*.82,ks,ks);g.strokeStyle=o.sel?'#f0d49a':'#6b5a45';g.lineWidth=1;g.strokeRect(kx-ks/2+.5,ly-ks*.82+.5,ks-1,ks-1);
   g.font=`800 ${Math.round(fs*.7)}px "Noto Sans KR",sans-serif`;g.fillStyle=o.sel?'#f0d49a':'#a39a8c';g.fillText(String(o.i+1),kx,ly-ks*.82+ks*.72);
   this.hit.push({cls:k,x,y:y+H*.04,w:H*.45,h:H*1.2});}
  flame();scEmbers(g,w,h,dt,fx,fy-fH*.5,fH*1.8);
  for(const [y0,y1] of [[oy,oy+dh*.1],[oy+dh,oy+dh*.92]]){const e=g.createLinearGradient(0,y0,0,y1);e.addColorStop(0,'#050404');e.addColorStop(1,'rgba(5,4,4,0)');g.fillStyle=e;g.fillRect(0,Math.min(y0,y1)-1,w,Math.abs(y1-y0)+2);}
  for(const [x0,x1] of [[ox,ox+dw*.08],[ox+dw,ox+dw*.9]]){const e=g.createLinearGradient(x0,0,x1,0);e.addColorStop(0,'#050404');e.addColorStop(1,'rgba(5,4,4,0)');g.fillStyle=e;g.fillRect(Math.min(x0,x1)-1,0,Math.abs(x1-x0)+2,h);}
  const v=g.createRadialGradient(fx,fy-dh*.1,Math.min(rw,dh)*.42,fx,fy-dh*.1,Math.max(rw,dh)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=v;g.fillRect(0,0,w,h);}
}
/* ---------- 4. 잿불 야영지 (걸어 다니는 메뉴) ---------- */
class CampScreen extends Screen{
 constructor(){super('camp','scrCamp');this.p={x:CAMP.fac[1].x+40,y:CAMP.fac[1].y+60,ang:Math.PI/2,mv:false,ph:0};this.goal=null;this.near=null;this.panel=null;}
 get stage(){return Math.max(1,Math.min(CAMP.stages.length,CAMP.stage|0));}
 get lightR(){return CAMP.lightR[this.stage-1];}
 enter(o){super.enter();if(o&&o.from==='run'){slotBest();const f=this.fac('torch');this.p.x=f.x;this.p.y=f.y+110;}else if(o&&o.from==='lobby'){const f=this.fac('torch');this.p.x=f.x+40;this.p.y=f.y+120;}else if(o&&o.from==='select'){const f=this.fac('fire');this.p.x=f.x+50;this.p.y=f.y+70;}
  this.goal=null;this.closePanel();this.refresh();}
 exit(){super.exit();this.closePanel();}
 refresh(){$('campWho').innerHTML=tagsH([['슬롯',meta.slot>=0?meta.slot+1:'−'],[CLASSES[selCls].name,CLASS_LORE[selCls].org],['무기',WTYPES[selWT].n]]);$('campEmber').innerHTML=`<span class="tg big"><em>잿불</em>${meta.souls}</span>`;
  $('campStage').innerHTML=tagsH([['빛',this.stage+'/'+CAMP.stages.length],['단계',CAMP.stages[this.stage-1]]]);}
 fac(id){return CAMP.fac.find(f=>f.id===id);}
 open(id){const f=this.fac(id);if(!f)return;this.goal=null;
  if(f.st>this.stage){toast(`<b>${f.n}</b> · 잠김 · 빛 ${f.st}단계`);return;}
  if(id==='fire'){Screens.go('select');return;}
  if(id==='torch')this.showPanel('룬 비석 · 룬 새기기',tagsH([['바침','잿불'],['효과','영구 강화']],'plain'),'torch');
  else if(id==='exit')this.showPanel('요새 문 · 원정','','exit');}
 showPanel(title,sub,kind){this.panel=kind;$('campPTitle').textContent=title;$('campPSub').innerHTML=sub;
  $('campPTorch').style.display=kind==='torch'?'':'none';$('campPStairs').style.display=kind==='exit'?'':'none';
  if(kind==='exit'){const rg=[['s','지상'],['u','지하'],['a','심연']].map(([k,n],j)=>{const acts=REG.map.map((r,i)=>r===k?i+1:0).filter(x=>x);
    return`<div class="rtStep${j===0?' on':''}"><span class="rtNo">${j+1}</span><b>${n}</b><small>${acts.length>4?acts[0]+'~'+acts[acts.length-1]+'막':acts.join('·')+'막'}</small></div>`;}).join('<span class="rtArr">▶</span>');
   $('campGoTxt').innerHTML=`<div class="route"><div class="rtStep base"><span class="rtNo">0</span><b>야영지</b><small>현재</small></div><span class="rtArr">▶</span>${rg}</div>`+tagsH([[CLASSES[selCls].name,CLASS_LORE[selCls].org],['무기',WTYPES[selWT].n],['궁극기',ultInfo(selWT).n],['시작 스킬','3택1']],'plain');}
  if(kind==='torch')renderMenu();show('campPanel');}
 closePanel(){this.panel=null;hide('campPanel');}
 key(e){if(this.panel){if(e.code==='Escape'){this.closePanel();return true;}if(this.panel==='exit'&&e.code==='Enter'){startExpedition();return true;}return false;}
  if(e.code==='KeyE'&&this.near){this.open(this.near.id);return true;}/* v0.10.57 상호작용은 E 하나(Space·Enter 제외) */
  if(e.code==='Escape'){Screens.go('lobby');return true;}return false;}
 toWorld(x,y){return{x:(x-this.vw/2)/this.sc+this.cx,y:(y-this.vh/2)/this.sc+this.cy};}
 pointer(x,y){if(this.panel)return false;const p=this.toWorld(x,y);
  const f=CAMP.fac.find(f=>Math.hypot(f.x-p.x,f.y-p.y)<f.r+26);
  if(f){if(f.st>this.stage){this.open(f.id);return true;}this.goal={x:f.x,y:f.y+f.r+30,fac:f.id};}else this.goal={x:p.x,y:p.y};return true;}
 solid(x,y){const T=CAMP.torch,Wk=CAMP.walk;if(Wk?((x-Wk[0])/Wk[2])**2+((y-Wk[1])/Wk[3])**2>1:Math.hypot(x-T[0],y-T[1])>CAMP.walkR)return true;for(const f of CAMP.fac){if(f.st>this.stage)continue;if(Math.hypot(x-f.x,(y-f.y)*1.4)<f.r*.8)return true;}return false;}
 update(dt){super.update(dt);const p=this.p;let mx=0,my=0;
  if(!this.panel){if(keys.has('KeyW')||keys.has('ArrowUp'))my--;if(keys.has('KeyS')||keys.has('ArrowDown'))my++;if(keys.has('KeyA')||keys.has('ArrowLeft'))mx--;if(keys.has('KeyD')||keys.has('ArrowRight'))mx++;}
  if(mx||my)this.goal=null;else if(this.goal){const dx=this.goal.x-p.x,dy=this.goal.y-p.y,l=Math.hypot(dx,dy);if(l<8){const g=this.goal;this.goal=null;if(g.fac)this.open(g.fac);}else{mx=dx/l;my=dy/l;}}
  const l=Math.hypot(mx,my);p.mv=l>0;if(l>0){mx/=l;my/=l;p.ang=Math.atan2(my,mx);const sp=CAMP.speed*dt;
   /* 막히면 옆으로 돌아감(±45°·±90°), 그래도 막히면 축별로 미끄러짐 */
   let moved=false;for(const da of[0,.79,-.79,1.57,-1.57]){const c=Math.cos(da),sn=Math.sin(da),dx=mx*c-my*sn,dy=mx*sn+my*c;if(!this.solid(p.x+dx*sp,p.y+dy*sp)){p.x+=dx*sp;p.y+=dy*sp;p.ang=Math.atan2(dy,dx);moved=true;break;}}
   if(!moved){if(!this.solid(p.x+mx*sp,p.y))p.x+=mx*sp;else if(!this.solid(p.x,p.y+my*sp))p.y+=my*sp;else if(this.goal)this.goal=null;}p.ph=(p.ph+dt*12)%8;}
  this.near=null;let bd=1e9;for(const f of CAMP.fac){const d=Math.hypot(f.x-p.x,f.y-p.y)-f.r;if(d<70&&d<bd){bd=d;this.near=f;}}}
 draw(g,w,h,dt){const t=this.t,p=this.p,T=CAMP.torch,sc=Math.max(.6,Math.min(1.5,Math.min(w/980,h/700)));this.sc=sc;this.vw=w;this.vh=h;
  this.cx=clamp(p.x,w/2/sc,CAMP.W-w/2/sc);this.cy=clamp(p.y-40,h/2/sc,CAMP.H-h/2/sc);if(w/sc>CAMP.W)this.cx=CAMP.W/2;if(h/sc>CAMP.H)this.cy=CAMP.H/2;
  g.fillStyle='#0f0d0e';g.fillRect(0,0,w,h);
  g.save();g.translate(w/2,h/2);g.scale(sc,sc);g.translate(-this.cx,-this.cy);
  const cim=uiImg(CAMP.img);this.painted=!!cim;if(cim){g.drawImage(cim,0,0,CAMP.W,CAMP.H);}else{
  /* v0.10.61 땅: 폐허 요새 안뜰 — 깨진 판석 원 + 다진 흙·재, 시설로 가는 판석 길(천막촌 아님, 아트 규칙 0-5) */
  const gr=g.createRadialGradient(T[0],T[1],0,T[0],T[1],CAMP.walkR*1.5);gr.addColorStop(0,'#38302a');gr.addColorStop(.6,'#272220');gr.addColorStop(1,'#141112');g.fillStyle=gr;g.fillRect(0,0,CAMP.W,CAMP.H);
  if(!this.flag){this.flag=[];let k=17;const rn=()=>{k=(k*9301+49297)%233280;return k/233280;};
   for(let ring=0;ring<11;ring++){const r0=70+ring*42,n=Math.round(r0*TAU/46);for(let q=0;q<n;q++){if(rn()<.05+ring*.035)continue;const a=(q+.5)/n*TAU,rr=r0;
     this.flag.push([T[0]+Math.cos(a)*rr,T[1]+Math.sin(a)*rr*.8,r0*TAU/n*.9,36,a+Math.PI/2+(rn()-.5)*.06,rn()]);}}
   this.dirt=[];for(let q=0;q<380;q++)this.dirt.push([rn()*CAMP.W,rn()*CAMP.H,rn()*2.4+.6,rn()]);
   this.rubble=[];for(let q=0;q<70;q++){const a=rn()*TAU,rr=CAMP.walkR*(.55+rn()*.5);this.rubble.push([T[0]+Math.cos(a)*rr,T[1]+Math.sin(a)*rr*.8,6+rn()*14,rn()*3]);}}
  for(const f of this.flag){g.save();g.translate(f[0],f[1]);g.scale(1,.8);g.rotate(f[4]);g.fillStyle=f[5]<.33?'#36302b':f[5]<.66?'#322b26':'#2d2722';g.fillRect(-f[2]/2,-f[3]/2,f[2],f[3]);
   g.strokeStyle='rgba(12,10,10,.5)';g.lineWidth=1.5;g.strokeRect(-f[2]/2,-f[3]/2,f[2],f[3]);if(f[5]>.85){g.beginPath();g.moveTo(-f[2]/2+4,-4);g.lineTo(f[2]*.1,f[3]/2-2);g.stroke();}g.restore();}
  for(const d of this.dirt){g.fillStyle=d[3]<.5?'rgba(0,0,0,.25)':'rgba(120,100,80,.12)';g.fillRect(d[0],d[1],d[2],d[2]);}
  g.strokeStyle='rgba(70,60,52,.35)';g.lineWidth=30;g.lineCap='round';for(const f of CAMP.fac){if(f.id==='torch')continue;g.beginPath();g.moveTo(T[0],T[1]);g.lineTo(f.x,f.y);g.stroke();}
  for(const r of this.rubble){g.fillStyle='#2f2925';g.beginPath();g.ellipse(r[0],r[1],r[2],r[2]*.6,r[3],0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.ellipse(r[0]-2,r[1]-2,r[2]*.5,r[2]*.25,r[3],0,TAU);g.fill();}
  /* 바깥 성벽: 무너진 돌담 + 목재로 메운 틈 + 돌 망루 4곳 */
  const WR=CAMP.walkR+50,ex=this.fac('exit');for(let i=0;i<56;i++){const a=i/56*TAU,x=T[0]+Math.cos(a)*WR,y=T[1]+Math.sin(a)*WR*.8;
   if(ex&&Math.hypot(x-ex.x,y-ex.y)<ex.r*1.3)continue;
   if(i%7===3){g.fillStyle='#2a1f18';g.fillRect(x-14,y-26,28,26);g.strokeStyle='#3b2c21';g.lineWidth=3;g.beginPath();g.moveTo(x-14,y-18);g.lineTo(x+14,y-18);g.moveTo(x-14,y-8);g.lineTo(x+14,y-8);g.stroke();continue;}
   const hgt=18+((i*37)%11);g.fillStyle='#2f2823';g.fillRect(x-17,y-hgt,34,hgt);g.fillStyle='#3e3530';g.fillRect(x-17,y-hgt,34,5);
   g.strokeStyle='rgba(10,8,8,.6)';g.lineWidth=1.5;g.strokeRect(x-17,y-hgt,34,hgt);g.beginPath();g.moveTo(x-17,y-hgt/2);g.lineTo(x+17,y-hgt/2);g.moveTo(x,y-hgt);g.lineTo(x,y-hgt/2);g.stroke();}
  for(const a of[.6,2.55,3.75,5.65]){const x=T[0]+Math.cos(a)*WR,y=T[1]+Math.sin(a)*WR*.8;g.fillStyle='#2c2521';g.fillRect(x-24,y-74,48,74);g.fillStyle='#3a312b';for(let q=0;q<4;q++)g.fillRect(x-24+q*13,y-84,8,12);
   g.fillStyle='#120f0f';g.fillRect(x-5,y-56,10,16);scGlow(g,x,y-62,40,.25);g.fillStyle='rgba(255,207,122,.8)';g.fillRect(x-2,y-52,4,6);}
  /* 화로·상자·통: 사람이 사는 흔적 */
  for(const [px,py,i,hh] of [[690,560,10,34],[925,575,8,30],[948,600,9,26],[975,860,8,28],[520,690,9,26],[1060,640,10,32]])drawProp('grave',i,px,py,hh);
  for(const [bx,by] of [[620,470],[985,470],[640,905],[970,920]]){g.fillStyle='#2a2320';g.fillRect(bx-9,by-22,18,22);g.fillStyle='#3a302a';g.fillRect(bx-13,by-26,26,6);scGlow(g,bx,by-30,60,.3);scFire(g,bx,by-26,.45,t+bx);}
  }
  /* 시설: 그리는 순서는 y 기준 */
  const items=CAMP.fac.map(f=>({y:f.y,f}));items.push({y:p.y,me:1});items.sort((a,b)=>a.y-b.y);
  for(const it of items){if(it.me)this.drawMe(g,t);else this.drawFac(g,it.f,t);}
  scEmbers(g,w,h,dt,T[0],T[1]-40,260);
  /* 어둠: 빛 단계 반지름 밖 */
  g.restore();
  const sx=(T[0]-this.cx)*sc+w/2,sy=(T[1]-this.cy)*sc+h/2,R=this.lightR*sc;
  scDark(g,w,h,sx,sy,R*1.25,.5);
  /* 잠긴 시설 이름은 어둠 위에 흐리게 */
  g.textAlign='center';for(const f of CAMP.fac){const x=(f.x-this.cx)*sc+w/2,y=(f.y-this.cy)*sc+h/2,lock=f.st>this.stage,nr=this.near===f;
   g.font=`${nr?800:700} ${Math.round(15*Math.max(.9,sc))}px "Noto Sans KR",sans-serif`;g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.85)';
   const y0=y-(f.ly||{torch:178,fire:86,exit:150,gate:165,archive:178}[f.id]||150)*sc;const t1=lock?`🔒 ${f.n}`:f.n,t2=lock?`빛 ${f.st}단계`:nr?`[E] ${f.sub}`:f.sub;
   g.globalAlpha=lock?.45:1;g.strokeText(t1,x,y0);g.fillStyle=lock?'#a39a8c':nr?SC_COL.warm:'#e8dcc4';g.fillText(t1,x,y0);
   g.font=`600 ${Math.round(12*Math.max(.9,sc))}px "Noto Sans KR",sans-serif`;g.strokeText(t2,x,y0+17);g.fillStyle=nr?SC_COL.gold:'#a39a8c';g.fillText(t2,x,y0+17);g.globalAlpha=1;}
  if(this.goal){const gx=(this.goal.x-this.cx)*sc+w/2,gy=(this.goal.y-this.cy)*sc+h/2;g.globalAlpha=.6;g.strokeStyle=SC_COL.gold;g.lineWidth=2;g.beginPath();g.ellipse(gx,gy,14,6,0,0,TAU);g.stroke();g.globalAlpha=1;}}
 drawMe(g,t){const p=this.p,H=selCls==='warrior'?84:selCls==='mage'?68:72;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(p.x,p.y+2,18,7,0,0,TAU);g.fill();
  g.shadowColor='rgba(255,226,190,.55)';g.shadowBlur=7;const ok=scChar(g,selCls,p.mv?'run':'idle',p.mv?Math.floor(p.ph):Math.floor(t*6),p.ang,p.x,p.y,H);g.shadowBlur=0;g.shadowColor='transparent';
  if(!ok){g.fillStyle='#8a7a66';g.fillRect(p.x-9,p.y-H*.8,18,H*.8);}}
 drawFac(g,f,t){const x=f.x,y=f.y,lock=f.st>this.stage;g.save();if(lock)g.globalAlpha=.75;
  if(this.painted){/* 그림 위에는 움직이는 빛만 얹는다 */const A=(CAMP.anim||{})[f.id];if(A&&!lock){g.restore();fireLight(g,x+A[0],y-A[1]-A[2]*.3,A[2]*3.2,t,x,.3);drawFlame(g,x+A[0],y-A[1],A[2],t,x*.01,A[3]);return;}g.restore();return;}
  const stone=(x0,y0,w0,h0,top)=>{/* 돌벽 덩어리: 윗선이 무너진 모양 */g.fillStyle='#2e2723';g.beginPath();g.moveTo(x0,y0+h0);g.lineTo(x0,y0);const n=6;for(let q=1;q<=n;q++)g.lineTo(x0+w0*q/n,y0+((q*53+top)%3)*7);g.lineTo(x0+w0,y0+h0);g.closePath();g.fill();
   g.strokeStyle='rgba(10,8,8,.55)';g.lineWidth=1.5;for(let yy=y0+14;yy<y0+h0;yy+=14){g.beginPath();g.moveTo(x0,yy);g.lineTo(x0+w0,yy);g.stroke();}
   g.fillStyle='rgba(255,236,200,.05)';g.fillRect(x0,y0,w0,6);};
  if(f.id==='torch'){scGlow(g,x,y-70,170,.45);g.fillStyle='#3d3530';g.beginPath();g.ellipse(x,y,f.r,f.r*.45,0,0,TAU);g.fill();g.fillStyle='#4d433b';g.fillRect(x-20,y-80,40,80);g.fillStyle='#2e2723';g.fillRect(x-30,y-92,60,14);
   scFire(g,x,y-92,1.7,t);const pu=.7+.3*Math.sin(t*2.2);g.strokeStyle=`rgba(242,198,109,${pu})`;g.lineWidth=2.5;g.beginPath();g.moveTo(x,y-70);g.lineTo(x,y-18);g.moveTo(x,y-50);g.lineTo(x-9,y-40);g.moveTo(x,y-38);g.lineTo(x+9,y-28);g.stroke();g.fillStyle=`rgba(255,246,220,${pu})`;g.beginPath();g.arc(x,y-60,4,0,TAU);g.fill();}
  else if(f.id==='fire'){g.fillStyle='#2c241e';for(let i=0;i<3;i++){const a=i/3*TAU-.6;g.save();g.translate(x+Math.cos(a)*62,y+Math.sin(a)*30);g.rotate(a+Math.PI/2);g.fillRect(-28,-7,56,14);g.restore();}
   g.fillStyle='#3a312a';g.beginPath();g.ellipse(x,y,36,15,0,0,TAU);g.fill();g.strokeStyle='#4a3f37';g.lineWidth=5;g.beginPath();g.ellipse(x,y,36,15,0,0,TAU);g.stroke();scGlow(g,x,y-14,110,.35);scFire(g,x,y-4,1.1,t);}
  else if(f.id==='exit'){/* 요새 문: 두 돌 망루 + 아치 + 열린 나무 문 + 밖으로 나가는 길(지상) */
   g.fillStyle='#1b1716';g.beginPath();g.moveTo(x-40,y-30);g.lineTo(x+40,y-30);g.lineTo(x+20,y-180);g.lineTo(x-20,y-180);g.closePath();g.fill();
   stone(x-110,y-120,56,120,1);stone(x+54,y-120,56,120,4);g.fillStyle='#352d28';for(let q=0;q<3;q++){g.fillRect(x-110+q*20,y-132,12,14);g.fillRect(x+54+q*20,y-132,12,14);}
   g.fillStyle='#2e2723';g.fillRect(x-54,y-112,108,22);g.strokeStyle='#3e3530';g.lineWidth=10;g.beginPath();g.arc(x,y-60,48,Math.PI,0);g.stroke();
   g.fillStyle='#3b2c21';g.save();g.translate(x-48,y);g.transform(1,0,-.35,1,0,0);g.fillRect(0,-58,18,58);g.restore();g.save();g.translate(x+30,y);g.transform(1,0,.35,1,0,0);g.fillRect(0,-58,18,58);g.restore();
   for(const sx of[-82,82]){scGlow(g,x+sx,y-98,46,.35);scFire(g,x+sx,y-96,.5,t+sx);}
   g.globalAlpha=(lock?.75:1)*(.5+.2*Math.sin(t*1.3));g.fillStyle='#9a948a';g.font='600 13px "Noto Sans KR",sans-serif';g.textAlign='center';g.fillText('▲ 지상',x,y-196);g.globalAlpha=lock?.75:1;}
  else if(f.id==='forge'){stone(x-60,y-70,120,70,2);g.fillStyle='#2a221e';g.fillRect(x+26,y-120,26,52);g.fillStyle='#3a302a';g.fillRect(x+22,y-126,34,8);
   g.fillStyle='#120f0f';g.fillRect(x-40,y-46,34,46);scGlow(g,x-23,y-20,60,.4);g.fillStyle='rgba(232,132,58,.65)';g.fillRect(x-36,y-28,26,26);
   g.fillStyle='#4a423d';g.fillRect(x+4,y-16,40,10);g.fillRect(x+16,y-6,16,8);}
  else if(f.id==='archive'){stone(x-46,y-130,92,130,5);g.fillStyle='#120f0f';g.fillRect(x-12,y-40,24,40);g.fillRect(x-8,y-96,16,22);
   g.fillStyle='#2e2723';g.beginPath();g.moveTo(x-46,y-130);g.lineTo(x-20,y-150);g.lineTo(x+4,y-136);g.lineTo(x+30,y-158);g.lineTo(x+46,y-130);g.closePath();g.fill();}
  else if(f.id==='merchant'){stone(x-70,y-60,30,60,3);g.strokeStyle='#3e3530';g.lineWidth=9;g.beginPath();g.arc(x-10,y-58,58,Math.PI,Math.PI*1.55);g.stroke();
   g.fillStyle='#3b2c21';g.fillRect(x-30,y-38,70,26);g.fillStyle='#2a1f18';g.fillRect(x-26,y-50,20,12);g.fillRect(x+6,y-48,26,10);
   g.strokeStyle='#2a1f18';g.lineWidth=4;for(const wx of[-18,28]){g.beginPath();g.arc(x+wx,y-10,11,0,TAU);g.stroke();}g.beginPath();g.moveTo(x+40,y-25);g.lineTo(x+70,y-18);g.stroke();}
  else{/* 순례자의 문: 홀로 선 돌 아치 */stone(x-56,y-110,26,110,6);stone(x+30,y-110,26,110,7);g.strokeStyle='#3e3530';g.lineWidth=14;g.beginPath();g.arc(x,y-108,43,Math.PI,0);g.stroke();
   g.fillStyle='rgba(95,208,214,.06)';g.beginPath();g.ellipse(x,y-50,26,50,0,0,TAU);g.fill();}
  g.restore();}
}
function slotBest(){const x=meta.slots[meta.slot];if(!x||typeof S==='undefined'||!S)return;const a=S.act|0,st=S.stage|0;if(a>x.best[0]||(a===x.best[0]&&st>x.best[1]))x.best=[a,st];saveMeta();}
function startExpedition(){const x=meta.slots[meta.slot];if(x)x.runs++;selSave();Screens.leave();newRun(selCls,selWT);hide('menu');$('touch').classList.add('show');state='play';openStartPick();}

Screens.add(new LoginScreen());Screens.add(new LobbyScreen());Screens.add(new SelectScreen());const CAMP_SCR=Screens.add(new CampScreen());
/* 화면 버튼 연결 */
$('slotRow').addEventListener('click',e=>{const r=e.target.closest('[data-sreset]'),n=e.target.closest('[data-snew]'),m=e.target.closest('[data-slot]');
 if(r)slotAsk('reset',+r.dataset.sreset);else if(n)slotAsk('new',+n.dataset.snew);else if(m)slotEnter(+m.dataset.slot);});
$('slotAskGo').addEventListener('click',slotAskDo);$('slotAskNo').addEventListener('click',()=>{hide('slotOv');SLOT_UI.ask=null;});
$('lbSetBtn').addEventListener('click',()=>{sndLabels();show('setOv');});$('setClose').addEventListener('click',()=>hide('setOv'));
$('acctLocal').addEventListener('click',()=>Screens.go('lobby'));
$('scrSelect').addEventListener('click',e=>{const sc=Screens.map.select,c=e.target.closest('[data-scls]'),gb=e.target.closest('[data-gen]'),wb=e.target.closest('[data-swt]');
 if(c)sc.setCls(c.dataset.scls);else if(gb){meta.set.gen[selCls]=gb.dataset.gen;saveMeta();sc.render();}else if(wb){selWT=wb.dataset.swt;sc.render();}
 else if(e.target.closest('#selGo'))sc.confirm();else if(e.target.closest('#selBack'))sc.back();});
$('campLobby').addEventListener('click',()=>Screens.go('lobby'));
$('campClose').addEventListener('click',()=>CAMP_SCR.closePanel());
$('campGo').addEventListener('click',()=>startExpedition());
addEventListener('keydown',e=>{if(state!=='menu'||!Screens.cur)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;if(Screens.cur.key(e))e.preventDefault();});
cv.addEventListener('pointerdown',e=>{if(state!=='menu'||!Screens.cur)return;if(Screens.cur.pointer(e.clientX,e.clientY,e))e.preventDefault();});
/* 계정 화면 안의 '로그인 후' 알림, 원정 뒤 야영지로 */
setTimeout(()=>{try{$('menu').classList.remove('on');$('loginLog').innerHTML=worldH();$('lobbyLog').innerHTML=worldH();$('lbVer').textContent=$('verTag').textContent;$('lbAcct').appendChild($('acctRow'));$('campPTorch').appendChild($('soulTxt'));$('campPTorch').appendChild($('shop'));
 if(matchMedia('(pointer:coarse)').matches)$('campHint').innerHTML='<kbd>터치</kbd> 이동 · 시설 터치 = 열기';
 Screens.go(acctOnline()&&!ACCT.a?'login':'lobby');}catch(e){logErr('screens',e);}},0);
window.__abyss.Screens=Screens;window.__abyss.startExpedition=startExpedition;window.__abyss.CAMP_SCR=CAMP_SCR;
}
