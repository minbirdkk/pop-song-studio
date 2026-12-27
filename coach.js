// 발음 피드백: 음성 인식이 들은 말을 가사와 소리 단위로 견줘서 고칠 점을 고른다
const Coach=(()=>{
const base=p=>p.replace(/\d/,''),VOW=new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' ')),isV=p=>VOW.has(p)
const NUM={0:'zero',1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten'}
const SAME={cause:'because',"'cause":'because',cuz:'because',"'til":'until',til:'until',"'em":'them',ok:'okay',ooh:'oh',yea:'yeah'}
const FILL=/^(oh+|ooh+|o|yeah|ya|hey|ah+|uh+|na|la|mm+|whoa|woah)$/
// 음성 인식 결과를 단어로
const words=t=>t.toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9' ]/g,' ').split(/\s+/).map(w=>NUM[w]||w).filter(w=>/[a-z]/.test(w))
const canon=k=>SAME[k]||k.replace(/in'$/,'ing')
// 줄임말은 풀어 쓴 말과 같은 것으로 본다
const LONG={gonna:'going to',wanna:'want to',gotta:'got to',"can't":'can not',cannot:'can not',"won't":'will not',"let's":'let us'}
const full=k=>(LONG[k]||canon(k).replace(/n't$/,' not').replace(/'m$/,' am').replace(/'re$/,' are').replace(/'ll$/,' will').replace(/'ve$/,' have').replace(/'s$/,' is')).replace(/ /g,'')
const phones=k=>(Engine.look(k)||'').split(' ').filter(Boolean).map(base)
const NEAR=['R L','F P','V B','TH S','TH T','TH F','DH D','DH Z','Z S','Z JH','S SH','CH T','D T','G K','B P','N NG','M N','V F','JH CH','V W','D JH'].flatMap(s=>{const[a,b]=s.split(' ');return[a+' '+b,b+' '+a]}),near=new Set(NEAR)
const sub=(a,b)=>a===b?0:near.has(a+' '+b)?.5:isV(a)&&isV(b)?.5:1
const gap=p=>p==='AH'?.7:1
// 두 소리열의 거리와 달라진 자리
function compare(a,b){
 const n=a.length,m=b.length,D=Array.from({length:n+1},()=>Array(m+1).fill(0))
 for(let i=1;i<=n;i++)D[i][0]=D[i-1][0]+gap(a[i-1])
 for(let j=1;j<=m;j++)D[0][j]=D[0][j-1]+gap(b[j-1])
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j-1]+sub(a[i-1],b[j-1]),D[i-1][j]+gap(a[i-1]),D[i][j-1]+gap(b[j-1]))
 const ops=[];let i=n,j=m
 while(i||j){
  if(i&&j&&D[i][j]===D[i-1][j-1]+sub(a[i-1],b[j-1])){if(a[i-1]!==b[j-1])ops.unshift({t:a[i-1],h:b[j-1],at:i-1});i--;j--}
  else if(i&&D[i][j]===D[i-1][j]+gap(a[i-1])){ops.unshift({t:a[i-1],h:'',at:i-1});i--}
  else{ops.unshift({t:'',h:b[j-1],at:i});j--}}
 return{d:n||m?D[n][m]/Math.max(n,m):1,ops}}
const cost=(a,b)=>{if(a.map(full).join('')===b.map(full).join(''))return 0
 const pa=a.flatMap(phones),pb=b.flatMap(phones);if(!a.every(k=>phones(k).length)||!b.every(k=>phones(k).length))return 1
 return compare(pa,pb).d}
// 가사 단어 하나하나가 무엇으로 들렸는지. 두 단어가 한 단어로(또는 반대로) 적힌 경우도 맞춰 본다
function align(T,H){
 const n=T.length,m=H.length,D=Array.from({length:n+1},()=>Array(m+1).fill(Infinity)),B=Array.from({length:n+1},()=>Array(m+1).fill(null));D[0][0]=0
 const step=(i,j,a,b,c)=>{if(D[i-a]?.[j-b]+c<D[i][j]-1e-9){D[i][j]=D[i-a][j-b]+c;B[i][j]=[a,b]}}
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  if(i&&j){const c=cost([T[i-1]],[H[j-1]]);step(i,j,1,1,c>.67?2.1:c*2)}
  if(i>1&&j){const c=cost(T.slice(i-2,i),[H[j-1]]);if(c<=.15)step(i,j,2,1,c*2+.1)}
  if(i&&j>1){const c=cost([T[i-1]],H.slice(j-2,j));if(c<=.15)step(i,j,1,2,c*2+.1)}
  if(i)step(i,j,1,0,1)
  if(j)step(i,j,0,1,1)}
 const out=Array.from({length:n},()=>({s:'miss',heard:'',ops:[]}));let i=n,j=m
 while(i||j){const[a,b]=B[i][j],t=T.slice(i-a,i),h=H.slice(j-b,j)
  if(a&&b){const c=cost(t,h),heard=h.join(' ');for(let x=i-a;x<i;x++)out[x]=c<.01?{s:'ok',heard,ops:[]}:{s:'near',heard,ops:a===1?compare(phones(T[x]),h.flatMap(phones)).ops:[]}}
  i-=a;j-=b}
 return out}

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
 'W V':'W는 이가 입술에 닿지 않아요. 입술을 ‘우’로 모았다가 펴요.','V W':'V는 윗니가 아랫입술에 닿아야 해요.'}
const HOW={R:TIP['R L'],L:TIP['L R'],F:TIP['F P'],V:TIP['V B'],TH:TIP['TH S'],DH:TIP['DH D'],Z:TIP['Z JH'],SH:TIP['SH S'],P:'P는 두 입술을 다물었다가 바람을 세게 터뜨려요.',B:TIP['B V'],
 T:'T는 혀끝을 윗니 뒤에 댔다가 바람을 터뜨려요.',D:'D는 혀끝을 윗니 뒤에 댔다가 목을 울리며 떼요.',K:'K는 혀 뒤쪽을 막았다가 바람을 터뜨려요.',G:'G는 혀 뒤쪽을 막았다가 목을 울리며 떼요.',W:TIP['W V'],Y:'‘이’ 입 모양에서 바로 다음 모음으로 미끄러져요.',HH:'목에서 바람을 ‘하’ 하고 충분히 내보내요.',CH:'혀를 입천장에 댔다가 ‘취’처럼 짧게 터뜨려요.',JH:'입술을 살짝 내밀고 ‘쥐’처럼 목을 울려요.',NG:TIP['NG N'],N:TIP['N NG'],M:'두 입술을 끝까지 다물어요.',S:TIP['S SH'],
 AE:TIP['AE EH'],IY:TIP['IY IH'],IH:TIP['IH IY'],EH:TIP['EH AE'],UW:TIP['UW UH'],UH:TIP['UH UW'],OW:TIP['OW AO'],AO:TIP['AO OW'],AH:TIP['AH AA'],AA:TIP['AA AH'],ER:'입을 다물지 말고 혀를 뒤로 말아 ‘얼’처럼 끝까지 이어요.',EY:'‘에’에서 ‘이’로 미끄러지듯 이어요.',AY:'‘아’를 크게 열고 ‘이’로 미끄러져요.',AW:'‘아’를 크게 열고 입술을 모으며 ‘우’로 끝내요.',OY:'‘오’에서 ‘이’로 미끄러져요.'}
const VOICE=new Set(['D T','B P','G K','JH CH','V F'])
const HARD=['TH','R','L','V','F','Z','DH','AE','ER','SH','IY','IH','OW']
function tip(k,ops,ph){
 const last=ph.length-1,score=o=>TIP[o.t+' '+o.h]?0:!o.t&&isV(o.h)?1:!o.h?2:o.t&&!isV(o.t)?3:4,o=[...ops].sort((a,b)=>score(a)-score(b))[0]
 if(!o){const h=HARD.find(p=>ph.includes(p))||ph.find(isV);return h?HOW[h]:''}
 if(TIP[o.t+' '+o.h])return TIP[o.t+' '+o.h]
 if(!o.t&&isV(o.h))return'자음 뒤에 ‘으’나 ‘이’ 같은 모음을 덧붙이지 마세요. 자음은 소리만 내고 바로 다음으로 넘어가요.'
 if(!o.h&&o.at===last&&!isV(o.t))return'마지막 자음이 들리지 않았어요. '+HOW[o.t]
 if(VOICE.has(o.t+' '+o.h)&&o.at===last)return'끝소리를 세게 터뜨리지 말고, 바로 앞 모음을 더 길게 끌어요. 길이 차이로 구별되는 소리예요.'
 return o.t?HOW[o.t]||'':'들어 있지 않은 소리가 섞였어요. 천천히 듣고 그대로 따라 해 보세요.'}

// alts: 음성 인식이 내놓은 후보 문장들. 첫째가 가장 그럴듯한 것
function judge(A,alts){
 const T=A.words.map(w=>w.k),rows=alts.slice(0,5).map(a=>align(T,words(a))),top=rows[0]||T.map(()=>({s:'miss',heard:'',ops:[]}))
 const W=A.words.map((w,i)=>{const r={...top[i],i,text:w.text,light:FILL.test(w.k)||w.weak||!(w.ph||[]).some(p=>/1/.test(p))};if(r.s!=='ok')r.close=rows.some(x=>x[i].s==='ok');return r})
 const main=W.filter(w=>!w.light),good=main.filter(w=>w.s==='ok').length
 const fixes=main.filter(w=>w.s!=='ok').sort((a,b)=>(a.s==='miss')-(b.s==='miss')||!!a.close-!!b.close||a.i-b.i).map(w=>({...w,tip:tip(T[w.i],w.ops,phones(T[w.i]))}))
 return{words:W,total:main.length,good,fixes,lost:main.length>3&&good<main.length*.34}}

// 녹음의 소리 크기만으로 보는 흐름. want: 가수가 부르는 데 걸린 시간(초), 없으면 0
function flow(x,sr,want,commas){
 const n=Math.floor(sr*.02),E=[];for(let i=0;i+n<=x.length;i+=n){let s=0;for(let k=i;k<i+n;k++)s+=x[k]*x[k];E.push(Math.sqrt(s/n))}
 if(E.length<10)return{quiet:true}
 const S=[...E].sort((a,b)=>a-b),peak=S[Math.floor(S.length*.97)],floor=S[Math.floor(S.length*.1)]
 if(peak<.012)return{quiet:true}
 const th=Math.max(peak*.07,Math.min(floor*2.5,peak*.3)),on=E.map(e=>e>th),a=on.indexOf(true),b=on.lastIndexOf(true)
 let breaks=0,run=0;for(let i=a;i<=b;i++){if(on[i])run=0;else if(++run===18)breaks++}
 const dur=(b-a+1)*.02,cut=b>=E.length-6
 return{dur,breaks:Math.max(0,breaks-commas),slow:want>0&&(cut&&dur>want||dur>want*1.25),fast:want>1&&dur<want*.5}}
return{judge,flow,words,align}
})()
if(typeof module!=='undefined')module.exports=Coach
