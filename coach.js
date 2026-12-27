// 발음 피드백: 귀(ear/ear.js)가 소리마다 매긴 결과를 받아서 고칠 점을 고른다.
// 기준값은 한국인과 원어민이 같은 문장을 읽은 녹음을 비교해서 정했다.
const Coach=(()=>{
const base=p=>p.replace(/\d/,''),VOW=new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' ')),isV=p=>VOW.has(p)
const PH='AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ')
const TIP={
 'R L':'R은 혀끝이 입천장에 닿으면 L이 돼요. 입술을 ‘우’처럼 모으고 혀를 뒤로 당긴 채 시작하세요.',
 'L R':'L은 혀끝을 윗니 바로 뒤에 꼭 붙였다가 떼세요. 혀가 떠 있으면 R로 들려요.',
 'F P':'F는 두 입술을 다물지 마세요. 윗니를 아랫입술에 살짝 얹고 바람만 길게 내보내요.',
 'P F':'P는 두 입술을 완전히 다물었다가 바람과 함께 터뜨려요.',
 'V B':'V는 입술을 다물지 말고, 윗니를 아랫입술에 얹은 채 목을 울려요.',
 'B V':'B는 두 입술을 꼭 다물었다가 떼면서 내요.',
 'TH S':'TH는 혀끝을 이 사이로 살짝 내밀고 바람을 내보내요. 혀가 안에 있으면 S로 들려요.',
 'TH T':'TH는 터뜨리는 소리가 아니에요. 혀끝을 이 사이에 두고 바람을 길게 흘려요.',
 'TH F':'TH는 입술이 아니라 혀끝이 이에 닿아야 해요. 혀끝을 이 사이로 살짝 내밀어요.',
 'DH D':'혀끝을 이 사이에 살짝 대고 목을 울려요. ‘ㄷ’처럼 입천장을 막으면 D가 돼요.',
 'DH Z':'혀끝을 이 사이까지 내밀고 목을 울려요. 혀가 안에 있으면 Z로 들려요.',
 'Z JH':'Z는 ‘ㅈ’처럼 막았다 떼지 말고, ‘ㅅ’ 자리에서 목을 울리며 길게 내요.',
 'Z S':'Z는 목이 울려야 해요. 목에 손을 대고 떨리는지 확인하면서 앞 모음도 조금 길게 끌어요.',
 'S SH':'S는 입술을 옆으로 편 채 내요. 입술을 오므리면 SH로 들려요.',
 'SH S':'SH는 입술을 둥글게 내밀고 ‘쉬’처럼 바람을 넓게 내보내요.',
 'IY IH':'길게 당기는 ‘이’예요. 입꼬리를 옆으로 당기고 충분히 끌어 주세요.',
 'IH IY':'짧고 힘 뺀 ‘이’예요. ‘이’와 ‘에’의 중간쯤으로 툭 내고 끝내세요.',
 'AE EH':'턱을 더 내리고 입을 옆으로 크게 벌려요. 지금은 입이 덜 열려 ‘에’로 들려요.',
 'EH AE':'입을 조금만 벌리고 짧게 ‘에’ 하세요. 지금은 입이 너무 크게 열렸어요.',
 'UW UH':'입술을 동그랗게 내밀고 ‘우’를 길게 끌어요.',
 'UH UW':'입술에 힘을 빼고 짧게 ‘으’와 ‘우’의 중간쯤으로 내요.',
 'OW AO':'‘오’에서 멈추지 말고 끝에 입술을 모아 ‘오우’로 미끄러뜨려요.',
 'AO OW':'입을 크게 연 채로 ‘어’와 ‘오’의 중간 소리를 유지해요. 끝을 ‘우’로 모으지 마세요.',
 'AH AA':'입을 조금만 벌리고 힘을 빼서 짧게 ‘어’ 하세요.',
 'AA AH':'입을 세로로 크게 벌리고 ‘아’에 가깝게 내요.',
 'N NG':'혀끝을 윗니 뒤에 붙이면서 끝내요.','NG N':'혀끝은 내려 두고 혀 뒤쪽으로 막아 받침 ‘ㅇ’처럼 끝내요.',
 'V F':'V는 목이 울려야 해요. 윗니를 아랫입술에 얹고, 목에 손을 댔을 때 떨리게 내세요.','P B':'P는 목을 울리지 말고 바람을 세게 터뜨려요.','JH ZH':'혀를 입천장에 한 번 댔다가 떼면서 짧게 내세요.','ZH SH':'목을 울리면서 내요. 목에 손을 대면 떨려야 해요.','ER AH':'‘어’에서 끝내지 말고 혀를 뒤로 말아 R 소리까지 이어 주세요.',
 'W V':'W는 이가 입술에 닿지 않아요. 입술을 ‘우’로 모았다가 펴요.','V W':'V는 윗니가 아랫입술에 닿아야 해요.'}
const HOW={R:TIP['R L'],L:TIP['L R'],F:TIP['F P'],V:TIP['V B'],TH:TIP['TH S'],DH:TIP['DH D'],Z:TIP['Z JH'],SH:TIP['SH S'],P:'P는 두 입술을 다물었다가 바람을 세게 터뜨려요.',B:TIP['B V'],
 T:'T는 혀끝을 윗니 뒤에 댔다가 바람을 터뜨려요.',D:'D는 혀끝을 윗니 뒤에 댔다가 목을 울리며 떼요.',K:'K는 혀 뒤쪽을 막았다가 바람을 터뜨려요.',G:'G는 혀 뒤쪽을 막았다가 목을 울리며 떼요.',W:TIP['W V'],Y:'‘이’ 입 모양에서 바로 다음 모음으로 미끄러져요.',HH:'목에서 바람을 ‘하’ 하고 충분히 내보내요.',CH:'혀를 입천장에 댔다가 ‘취’처럼 짧게 터뜨려요.',JH:'입술을 살짝 내밀고 ‘쥐’처럼 목을 울려요.',NG:TIP['NG N'],N:TIP['N NG'],M:'두 입술을 끝까지 다물어요.',S:TIP['S SH'],
 AE:TIP['AE EH'],IY:TIP['IY IH'],IH:TIP['IH IY'],EH:TIP['EH AE'],UW:TIP['UW UH'],UH:TIP['UH UW'],OW:TIP['OW AO'],AO:TIP['AO OW'],AH:TIP['AH AA'],AA:TIP['AA AH'],ER:'입을 다물지 말고 혀를 뒤로 말아 ‘얼’처럼 끝까지 이어요.',EY:'‘에’에서 ‘이’로 미끄러지듯 이어요.',AY:'‘아’를 크게 열고 ‘이’로 미끄러져요.',AW:'‘아’를 크게 열고 입술을 모으며 ‘우’로 끝내요.',OY:'‘오’에서 ‘이’로 미끄러져요.'}
const VOICE=new Set(['D T','B P','G K','JH CH'])
const SOUND={TH:'th',DH:'th(목을 울리는)',HH:'H',JH:'J',NG:'ng',SH:'sh',CH:'ch',ZH:'목을 울리는 sh',IY:'긴 ‘이’',IH:'짧은 ‘이’',AE:'크게 벌린 ‘애’',EH:'짧은 ‘에’',AA:'‘아’',AO:'‘어’와 ‘오’ 사이',OW:'‘오우’',UW:'긴 ‘우’',UH:'짧은 ‘우’',ER:'‘얼’(er)',EY:'‘에이’',AY:'‘아이’',AW:'‘아우’',OY:'‘오이’',AH:'‘어’'},name=p=>SOUND[p]||p
// 노래에서 원래 흐려지거나, 시험에서 자주 잘못 짚은 소리는 말하지 않는다
const SKIP=new Set(['T','D','AH','HH']),SHAKY=new Set(['JH CH','OW AO','EY EH','V ','IH ','K ','JH ','L ','L W'])
function tip(o,last,afterV){const k=o.t+' '+o.h
 if(o.t==='R'&&!o.h&&afterV)return'모음 뒤의 R이 빠졌어요. 모음에서 끝내지 말고 혀를 뒤로 말아 R까지 이어 주세요.'
 if(TIP[k])return TIP[k]
 if(VOICE.has(k)&&last)return'끝소리를 세게 터뜨리지 말고, 바로 앞 모음을 더 길게 끌어요. 길이 차이로 구별되는 소리예요.'
 return(o.h?'':last&&!isV(o.t)?'마지막 자음까지 소리를 내 주세요. ':'')+(HOW[o.t]||'')}
// 가사 한 줄에서 기대하는 소리열. at[k]=그 소리가 속한 단어
function target(A){const s=[],at=[];A.words.forEach((w,i)=>{for(const x of w.weak?w.ph||[]:(Engine.look(w.k)||'').split(' ')){const p=base(x)==='DX'?'T':base(x),n=PH.indexOf(p);if(n>=0){s.push(n);at.push(i)}}});return{s,at}}
// 크기 20ms 간격. 녹음이 너무 작으면 null
function trim(x){const n=320,E=[];for(let i=0;i+n<=x.length;i+=n){let s=0;for(let k=i;k<i+n;k++)s+=x[k]*x[k];E.push(Math.sqrt(s/n))}
 if(E.length<15)return null;const S=[...E].sort((a,b)=>a-b),pk=S[Math.floor(S.length*.95)],fl=S[Math.floor(S.length*.1)];if(pk<.006)return null
 const th=Math.max(pk*.06,Math.min(fl*2,pk*.25)),a=E.findIndex(e=>e>th),b=E.findLastIndex(e=>e>th),lo=Math.max(0,a-12),hi=Math.min(E.length,b+13);return{x:x.slice(lo*n,hi*n),E:E.slice(lo,hi),th,dur:(b-a+1)*.02,cut:b>=E.length-4}}
const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1]
function judge(A,R,{at},C,want){
 if(R.off>3.5)return{lost:true}
 const W=A.words.map((w,i)=>({i,text:w.text,weak:!!w.weak,light:w.weak||!(w.ph||[]).some(p=>/1/.test(p)),un:w.un,bad:null})),good=new Map()
 R.ph.forEach((r,k)=>{const w=W[at[k]],t=PH[R.s[k]],h=r.as==='*'?'?':r.as,first=at[k-1]!==at[k],last=at[k+1]!==at[k]
  if(r.bad<.15&&/^(R|L|F|V|TH|DH|Z|AE|SH)$/.test(t))good.set(t,(good.get(t)||0)+1)
  if(r.bad<.5||SKIP.has(t)||SHAKY.has(t+' '+h)||(w.light&&t!=='DH'))return
  if(!w.bad||r.bad>w.bad.p)w.bad={p:r.bad,t,h,tip:tip({t,h},last,!first&&isV(PH[R.s[k-1]]))}})
 const dh=W.filter(w=>w.bad?.t==='DH').sort((a,b)=>b.bad.p-a.bad.p)[0];for(const w of W)if(w.light&&w.bad&&w!==dh)w.bad=null // the, that의 th는 한 번만
 const all=W.filter(w=>w.bad).sort((a,b)=>b.bad.p-a.bad.p),fixes=[] // 같은 실수는 한 번만 설명하고 나머지 단어는 곁들인다
 for(const w of all){const f=fixes.find(f=>f.bad.t===w.bad.t&&f.bad.h===w.bad.h);if(f)f.also.push(w.text);else if(fixes.length<3)fixes.push({...w,also:[]})}
 // 이어 읽기: 단어 사이 0.16초 넘는 빈 곳
 const breaks=[];for(let i=0;i<W.length-1;i++){const a=at.lastIndexOf(i),b=at.indexOf(i+1);if(a<0||b<0||/[,.;!?—:]/.test(A.words[i].post))continue;let run=0,m=0;for(let t=Math.floor(R.ph[a].at);t<=R.ph[b].at&&t<C.E.length;t++)if(C.E[t]<C.th)m=Math.max(m,++run);else run=0;if(m>=8)breaks.push({i,join:!!A.joins[i]})}
 // 강세와 박자: 흘려야 할 단어의 모음이 힘줄 모음보다 긴지, 센지
 const L=[],S=[];R.ph.forEach((r,k)=>{if(!isV(PH[R.s[k]]))return;const w=W[at[k]];let e=0;for(let t=r.lo;t<=r.hi;t++)e=Math.max(e,C.E[t]||0);const v={d:r.hi-r.lo+1,e,i:w.i};if(w.weak)L.push(v);else if(!w.light)S.push(v)})
 let heavy=null;if(L.length>1&&S.length>1){const d=median(L.map(v=>v.d))/median(S.map(v=>v.d)),e=median(L.map(v=>v.e))/median(S.map(v=>v.e));if(d>1.1||e>1.35)heavy={long:d>1.1,words:[...new Set(L.sort((a,b)=>b.d*b.e-a.d*a.e).slice(0,2).map(v=>W[v.i].text.toLowerCase()))]}}
 return{words:W,all:all.length,fixes,good:[...good].filter(([t])=>!all.some(w=>w.bad.t===t)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t])=>name(t)),breaks,heavy,rhythm:L.length>1&&S.length>1,slow:want>0&&(C.cut&&C.dur>want||C.dur>want*1.25),fast:want>1&&C.dur<want*.5}}
return{judge,target,trim,name,PH}
})()
if(typeof module!=='undefined')module.exports=Coach
