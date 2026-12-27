// 귀: 녹음(16kHz)과 기대하는 소리열을 받아, 소리마다 어디에 있고 얼마나 다르게 났는지 돌려준다.
// 웹 워커에서 돈다. 녹음은 이 브라우저 밖으로 나가지 않는다.
const PH='AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' '),V=43,BLANK=40,H=768,D=807
// 확률표에서 소리열이 지나간 자리 찾기. seg[k]=[첫 칸,끝 칸]
function trace(L,T,s){const n=s.length*2+1,B=new Uint8Array(T*n);let P=new Float64Array(n).fill(-Infinity),Q=new Float64Array(n);P[0]=L[BLANK];P[1]=L[s[0]]
 for(let t=1;t<T;t++){for(let j=0;j<n;j++){let v=P[j],b=0;if(j&&P[j-1]>v){v=P[j-1];b=1}if(j>2&&j%2&&s[j>>1]!==s[(j>>1)-1]&&P[j-2]>v){v=P[j-2];b=2}Q[j]=v+L[t*V+(j%2?s[j>>1]:BLANK)];B[t*n+j]=b}[P,Q]=[Q,P]}
 let j=P[n-1]>P[n-2]?n-1:n-2;const score=P[j],seg=s.map(()=>[-1,-1]);for(let t=T-1;t>=0;t--){if(j%2){const g=seg[j>>1];g[0]=t;if(g[1]<0)g[1]=t}j-=B[t*n+j]}
 return{seg,score}}
function logits(L,T){let free=0;for(let t=0;t<T;t++){let m=-Infinity,z=0;for(let i=0;i<V;i++)m=Math.max(m,L[t*V+i]);for(let i=0;i<V;i++)z+=Math.exp(L[t*V+i]-m);z=m+Math.log(z);free+=m-z;for(let i=0;i<V;i++)L[t*V+i]-=z}return free}
function score(L,M,T,s,heads){const free=logits(L,T),{seg,score}=trace(L,T,s),f=new Float32Array(D)
 const ph=s.map((k,x)=>{const[a,b]=seg[x],lo=Math.min(a,x?Math.floor((seg[x-1][1]+a)/2)+1:Math.max(0,a-3)),hi=Math.max(b,x+1<s.length?Math.floor((b+seg[x+1][0])/2):Math.min(T-1,b+3));f.fill(0)
  for(let t=lo;t<=hi;t++)for(let i=0;i<H;i++)f[i]+=M[t*H+i];for(let i=0;i<H;i++)f[i]/=hi-lo+1
  for(let i=0;i<39;i++){let m=-Infinity;for(let t=lo;t<=hi;t++)m=Math.max(m,L[t*V+i]);f[H+i]=m}
  const h=heads[k],z=h.cl.map((_,c)=>{let v=h.b[c];const w=h.w[c];for(let i=0;i<D;i++)v+=w[i]*f[i];return v}),m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),sum=e.reduce((a,b)=>a+b),p=e.map(v=>v/sum)
  let bad=0,as=null,top=-1;h.cl.forEach((q,c)=>{if(q===k)return;bad+=p[c];if(p[c]>top){top=p[c];as=q}})
  return{lo,hi,at:(a+b)/2,bad,as:as===-1?'':PH[as]||'*'}})
 return{ph,off:(free-score)/s.length}}
function readHeads(meta,buf){const q=new Int16Array(buf);let r=0;return meta.map(m=>({...m,w:m.cl.map((_,c)=>{const o=new Float32Array(D);for(let i=0;i<D;i++)o[i]=q[r*D+i]*m.s[c];r++;return o})}))}
function norm(x){let m=0,v=0;for(const a of x)m+=a;m/=x.length;for(const a of x)v+=(a-m)*(a-m);v=Math.sqrt(v/x.length)+1e-7;return x.map(a=>(a-m)/v)}
if(typeof module!=='undefined')module.exports={PH,score,readHeads,norm}

if(typeof importScripts==='function'){
 const MODEL='https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx/resolve/f3bb2cd6e990ec859a9a2f7bb5e29d083893dd41/hubert_phoneme_emb.onnx',SIZE=121952194,SHA='de142bc9db527a97ec61d2e8b42722acb78d20c28ee046d2a3e0d95cfbb49f74'
 importScripts('ort.wasm.min.js');ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
 let ready=null
 const fetchModel=async()=>{let store=null;try{store=await caches.open('popsong-ear');const hit=await store.match(MODEL);if(hit)return hit.arrayBuffer()}catch{}
  const r=await fetch(MODEL,{referrerPolicy:'no-referrer'});if(!r.ok)throw Error('download');const out=new Uint8Array(SIZE),rd=r.body.getReader();let n=0,last=-1
  for(;;){const{done,value}=await rd.read();if(done)break;if(n+value.length>SIZE)throw Error('size');out.set(value,n);n+=value.length;const p=Math.floor(n/SIZE*100);if(p!==last)postMessage({progress:last=p})}
  if([...new Uint8Array(await crypto.subtle.digest('SHA-256',out))].map(b=>b.toString(16).padStart(2,'0')).join('')!==SHA)throw Error('hash')
  try{await store?.put(MODEL,new Response(out,{headers:{'content-type':'application/octet-stream'}}))}catch{}
  return out.buffer}
 const load=async()=>{const[m,meta,bin]=await Promise.all([fetchModel(),fetch('heads.json').then(r=>r.json()),fetch('heads.bin').then(r=>r.arrayBuffer())]);postMessage({progress:100});return{heads:readHeads(meta,bin),s:await ort.InferenceSession.create(m,{executionProviders:['wasm']})}}
 let queue=Promise.resolve()
 onmessage=e=>{queue=queue.then(async()=>{const{id,x,s}=e.data;try{ready??=load();const R=await ready;if(!x){postMessage({id,ok:true});return}
   const o=await R.s.run({input_values:new ort.Tensor('float32',norm(x),[1,x.length])}),T=o.logits.dims[1]
   if(T<s.length*1.6){postMessage({id,short:true});return}
   postMessage({id,T,...score(o.logits.data.slice(),o.hidden_mid.data,T,s,R.heads)})}catch(err){ready=null;postMessage({id,err:String(err?.message||err)})}})}}
