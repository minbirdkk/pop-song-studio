// 발음 엔진: 영어 한 줄 -> 단어별 소리, 단어 사이의 연결 규칙, 한글 소리 힌트
const Engine=(()=>{
const EXTRA={"'cause":'K AH0 Z',"'til":'T IH1 L',"'em":'AH0 M',"cuz":'K AH0 Z',"wanna":'W AA1 N AH0',"gonna":'G AH1 N AH0',"gotta":'G AA1 T AH0',"oh":'OW1',"ooh":'UW1',"yeah":'Y AE1',"hey":'HH EY1',"ye":'Y IY1',"our":'AA1 R',"every":'EH1 V R IY0',"everything":'EH1 V R IY0 TH IH2 NG',"don't":'D OW1 N T',"i":'AY1'}
// 문장 끝이 아닐 때 힘을 빼는 기능어
const WEAK={to:'T AH0',and:'AH0 N',of:'AH0 V',for:'F ER0',can:'K AH0 N',a:'AH0',an:'AH0 N',the:'DH AH0',your:'Y ER0',from:'F R AH0 M',was:'W AH0 Z',as:'AH0 Z',are:'ER0',them:'DH AH0 M',at:'AH0 T',but:'B AH0 T',that:'DH AH0 T',have:'HH AH0 V',"you":'Y UW0'}
const LIGHT=new Set("a an the to and of for can your you from was as are them at but that have has had him her his he she it is in on be been my me we us i i'm i'll i've it's or so if when with than then do does did will would could should this these our their there you're".split(' '))
const V=new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' '))
const base=p=>p.replace(/\d/,''),isV=p=>!!p&&V.has(base(p)),isC=p=>!!p&&!isV(p)
const FRONT=new Set(['IY','EY','AY','OY']),BACK=new Set(['UW','OW','AW'])
const YOU=/^(you|your|yours|yourself|you'll|you're|you'd|you've)$/
let dict=Object.create(null)
const add=list=>{for(const s of list){const i=s.indexOf(' ');dict[s.slice(0,i)]=s.slice(i+1)}}
const key=w=>w.toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z']/g,'')
function look(k){
  if(EXTRA[k])return EXTRA[k]
  if(dict[k])return dict[k]
  const t=k.replace(/^'+|'+$/g,'')
  if(EXTRA[t]||dict[t])return EXTRA[t]||dict[t]
  if(/in'$/.test(k)&&dict[k.slice(0,-1)+'g'])return dict[k.slice(0,-1)+'g'].replace(/NG$/,'N')
  if(/'s$/.test(k)){const b=dict[k.slice(0,-2)];if(b)return b+(/(S|Z|SH|CH|JH)$/.test(b)?' IH0 Z':/(P|T|K|F|TH)$/.test(b)?' S':' Z')}
  return null}
// 원문을 단어 토큰으로: {pre,text,post,k}
const split=line=>line.replace(/-/g,' ').split(/\s+/).filter(s=>/[a-z0-9]/i.test(s)).map(s=>{const m=s.match(/^([^a-z0-9'’]*)(.*?)([^a-z0-9'’]*)$/i);return{pre:m[1],text:m[2],post:m[3],k:key(m[2])}})
const lettersNeeded=text=>[...new Set((text.toLowerCase().match(/[a-z]+/g)||[]).map(w=>w[0]))]
const PAIR={'want to':['W AA1 N','AH0','wanna'],'going to':['G AH1 N','AH0','gonna'],'got to':['G AA1 T','AH0','gotta'],'have to':['HH AE1 F','T AH0','hafta']}

function analyse(line){
  const W=split(line).map(w=>({...w,ph:null,weak:false,tail:'',head:'',mid:false,un:false})),pts=[]
  W.forEach((w,i)=>{
    const end=i===W.length-1||/[,.;!?—:]/.test(w.post)
    let p=look(w.k)
    if(!p){w.un=true;return}
    if(WEAK[w.k]&&!end){w.weak=true;p=WEAK[w.k]}
    w.ph=p.split(' ').map(x=>x.replace('2','0'))
    const n=W[i+1]
    if((w.k==='the'||w.k==='to')&&!end&&n){const q=look(n.k);if(q&&isV(q.split(' ')[0]))w.ph[w.ph.length-1]=w.k==='the'?'IY0':'UW0'}
    if(LIGHT.has(w.k))w.ph=w.ph.map(x=>x.replace('1','0'))
  })
  const J=[]
  const pt=(t,i,j,x)=>pts.push({t,i,j:j??i,x:x||''})
  for(let i=0;i<W.length-1;i++){
    const A=W[i],B=W[i+1];J[i]=''
    if(!A.ph||!B.ph||!A.ph.length||/[,.;!?—:]/.test(A.post))continue
    const pair=PAIR[A.k+' '+B.k]
    if(pair){A.ph=pair[0].split(' ');B.ph=pair[1].split(' ');B.weak=true;A.tail='drop';J[i]='blend';pt('blend',i,i+1,pair[2]);if(A.k==='got'){A.ph[2]='DX'}continue}
    let p=A.ph.at(-1),q=B.ph[0];const pp=A.ph.at(-2)
    const hd=isC(p)&&(/^(him|her|his)$/.test(B.k)||(B.k==='have'&&/^(could|would|should|must|might)$/.test(A.k))||(B.k==='he'&&/^(is|was|did|does|will|has|had|could|can|would)$/.test(A.k)))
    if(hd&&q==='HH'){B.ph.shift();B.head='drop';q=B.ph[0];pt('h',i,i+1)}
    if((p==='T'||p==='D')&&YOU.test(B.k)&&q==='Y'){A.ph[A.ph.length-1]=p==='T'?'CH':'JH';B.ph.shift();if(B.ph[0]==='UW0'||B.ph[0]==='UW1')B.ph[0]='UW0';A.tail='pal';J[i]='pal';pt('pal',i,i+1,p==='T'?'츄':'쥬');continue}
    if(isC(p)&&q==='Y'&&YOU.test(B.k)&&!['L','NG','R'].includes(p)){if(p==='S'){A.ph[A.ph.length-1]='SH';B.ph.shift()}A.tail='link';J[i]='link';pt('link',i,i+1);continue}
    if(isC(p)&&base(p)===base(q)){A.ph.pop();A.tail='drop';J[i]='same';pt('same',i,i+1);continue}
    if((p==='T'||p==='D')&&isC(pp)&&pp!=='R'&&isC(q)&&!['HH','Y','W','R'].includes(q)){A.ph.pop();A.tail='drop';J[i]='';pt('drop',i,i+1,p);continue}
    if(p==='T'&&isV(pp)&&isC(q)&&q!=='Y'){A.tail='hold';pt('hold',i,i+1);continue}
    if((isC(p)||base(p)==='ER')&&isV(q)){
      if((p==='T'||p==='D')&&(isV(pp)||pp==='R')){A.ph[A.ph.length-1]='DX';A.tail='flap';J[i]='flap';pt('flap',i,i+1,p)}
      else{A.tail='link';J[i]='link';pt('link',i,i+1)}
      continue}
    if(isV(p)&&isV(q)){const b=base(p);if(FRONT.has(b)||BACK.has(b)){J[i]='glide';pt('glide',i,i+1,FRONT.has(b)?'y':'w');B.ph.unshift(FRONT.has(b)?'y':'w')}}
  }
  W.forEach((w,i)=>{if(!w.ph)return
    for(let a=1;a<w.ph.length-1;a++)if(w.ph[a]==='T'&&(isV(w.ph[a-1])||w.ph[a-1]==='R')&&isV(w.ph[a+1])&&/0/.test(w.ph[a+1])&&!(base(w.ph[a+1])==='AH'&&w.ph[a+2]==='N')){w.ph[a]='DX';w.mid=true;pt('mid',i)}
    if(w.weak&&!pts.some(p=>p.t==='blend'&&p.j===i))pt('weak',i)})
  // 이어진 단어 묶음
  const chunks=[];W.forEach((w,i)=>{if(i&&J[i-1])chunks.at(-1).push(i);else chunks.push([i])})
  return{words:W,joins:J,points:pts,chunks:chunks.map(c=>({c,ko:c.some(i=>W[i].un)?'':hangul(c.flatMap(i=>W[i].ph))}))}
}

// ---- 한글 표기 ----
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JONG=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'
const ON={B:'ㅂ',CH:'ㅊ',D:'ㄷ',DH:'ㄷ',DX:'ㄹ',F:'ㅍ',G:'ㄱ',HH:'ㅎ',JH:'ㅈ',K:'ㅋ',L:'ㄹ',M:'ㅁ',N:'ㄴ',P:'ㅍ',R:'ㄹ',S:'ㅅ',SH:'ㅅ',T:'ㅌ',TH:'ㅆ',V:'ㅂ',Z:'ㅈ',ZH:'ㅈ',NG:'ㅇ',TS:'ㅊ'}
const VO={AA:'ㅏ',AE:'ㅐ',AH:'ㅓ',AO:'ㅗ',AW:'ㅏㅜ',AY:'ㅏㅣ',EH:'ㅔ',ER:'ㅓ',EY:'ㅔㅣ',IH:'ㅣ',IY:'ㅣ',OW:'ㅗㅜ',OY:'ㅗㅣ',UH:'ㅜ',UW:'ㅜ'}
const WV={AA:'ㅘ',AE:'ㅙ',AH:'ㅝ',AO:'ㅝ',AW:'ㅘㅜ',AY:'ㅘㅣ',EH:'ㅞ',ER:'ㅝ',EY:'ㅞㅣ',IH:'ㅟ',IY:'ㅟ',OW:'ㅝㅜ',OY:'ㅝㅣ',UH:'ㅜ',UW:'ㅜ'}
const YV={AA:'ㅑ',AE:'ㅒ',AH:'ㅕ',AO:'ㅛ',AW:'ㅑㅜ',AY:'ㅑㅣ',EH:'ㅖ',ER:'ㅕ',EY:'ㅖㅣ',IH:'ㅣ',IY:'ㅣ',OW:'ㅛㅜ',OY:'ㅛㅣ',UH:'ㅠ',UW:'ㅠ'}
const SHV={...YV,IH:'ㅟ',IY:'ㅟ'}
const COD={M:'ㅁ',N:'ㄴ',NG:'ㅇ',L:'ㄹ',P:'ㅂ',T:'ㅅ',K:'ㄱ'},SON=new Set(['M','N','NG','L']),SHORT=new Set(['AA','AE','AH','EH','IH','UH'])
function hangul(src){
  let P=[];src.forEach(p=>{p=base(p);if(P.length&&((p==='S'&&P.at(-1)==='T')))P[P.length-1]='TS';else if(P.length&&p==='Z'&&P.at(-1)==='D')P[P.length-1]='JH0';else P.push(p)})
  const S=[];let last=null // S: [초,중,종,r]
  const put=(c,v)=>[...v].forEach((x,i)=>S.push([i?'ㅇ':c,x,' ',false]))
  for(let i=0;i<P.length;i++){
    let p=P[i];const n=P[i+1],n2=P[i+2]
    if(isV(p)){put('ㅇ',VO[p]);if(p==='ER'&&!isV(n)&&!SON.has(n))S.at(-1)[3]=true;last=p;continue}
    if((p==='W'||p==='w')&&isV(n)){put('ㅇ',WV[n]);if(n==='ER')S.at(-1)[3]=!P[i+2];last=n;i++;continue}
    if((p==='Y'||p==='y')&&isV(n)){put('ㅇ',YV[n]);if(n==='ER')S.at(-1)[3]=!P[i+2];last=n;i++;continue}
    const T=p==='JH0'?'JH':p,open=S.length&&S.at(-1)[2]===' '&&last
    if(isV(n)){
      if(T==='L'&&open)S.at(-1)[2]='ㄹ'
      if(T==='NG'&&open){S.at(-1)[2]='ㅇ';continue}
      if(last==='ER'&&S.length)S.at(-1)[3]=false
      put(ON[T],T==='SH'?SHV[n]:VO[n]);if(n==='ER'&&(!isV(n2)&&!SON.has(n2)))S.at(-1)[3]=true;last=n;i++;continue}
    if((n==='W')&&isV(n2)&&(T==='K'||T==='G'||T==='HH')){put(ON[T],WV[n2]);last=n2;i+=2;continue}
    if(n==='Y'&&isV(n2)){put(ON[T],YV[n2]);last=n2;i+=2;continue}
    if(T==='R'){if(open&&(!n||!SON.has(n)))S.at(-1)[3]=true;else if(!open)put('ㄹ','ㅡ');continue}
    if(COD[T]&&open&&(!'PTK'.includes(T)||(SHORT.has(last)&&!S.at(-1)[3]))&&!(T==='T'&&n==='R')){S.at(-1)[2]=COD[T];continue}
    const v=T==='SH'?'ㅟ':(T==='CH'||(T==='JH'&&p!=='JH0')||T==='ZH')?'ㅣ':'ㅡ'
    if(T==='HH')continue
    put(ON[T],v);last='_'
  }
  return S.map(([c,v,j,r])=>String.fromCharCode(0xAC00+(CHO.indexOf(c)*21+JUNG.indexOf(v))*28+JONG.indexOf(j))+(r?'r':'')).join('')
}
return{add,analyse,split,key,look,lettersNeeded,hangul,isV}
})()
if(typeof module!=='undefined')module.exports=Engine
