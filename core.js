// Logika sinkronisasi: menggabungkan data aplikasi (D) dengan penyimpanan bersama lewat objek api.
export function core(api){
const h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x.toString(36)},
hm=m=>{const{u,ph,r,sy,...x}=m;return h(JSON.stringify(x))},J=o=>JSON.parse(o.d),
typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
let dev;try{dev=localStorage.getItem('ct_dev');if(!dev){dev=uid()+uid();localStorage.setItem('ct_dev',dev)}}catch(e){dev=uid()+uid()}
let OPS='',LV={},LT={},wasLive=false;const busy=new Set();
const keep=()=>{if(V.tab=='sesi'&&D.cur)return;const a=document.activeElement,tg=a&&a.tagName;if(!/INPUT|TEXTAREA|SELECT/.test(tg||'')){render();return}const all=[...document.querySelectorAll('input,textarea,select')],i=all.indexOf(a),s=a.selectionStart,e=a.selectionEnd;render();const n=document.querySelectorAll('input,textarea,select')[i];if(n&&n.tagName==tg){n.focus();try{n.setSelectionRange(s,e)}catch(x){}}};
const fin=ch=>{if(!ch)return;D.ms.sort((a,b)=>a.name.localeCompare(b.name,'id',{numeric:true}));D.ss.sort((a,b)=>a.start<b.start?1:-1);if(!D.ms.some(m=>m.id==D.mid)&&D.ms[0])D.mid=D.ms[0].id;save();keep()};
const LAST={};
const applyM=d=>{const m=J(d),i=D.ms.findIndex(x=>x.id==m.id),l=D.ms[i];m.u=d.u;m.ph=hm(m);if(i>=0&&JSON.stringify(l)==JSON.stringify(m))return 0;i<0?D.ms.push(m):D.ms[i]=m;return 1};
api.onM(cs=>{let ch=0;cs.forEach(c=>{if(c.type=='remove'){delete LAST[c.id];const n=D.ms.length;D.ms=D.ms.filter(m=>m.id!=c.id);if(D.ms.length!=n)ch=1;return}
  LAST[c.id]=c.data;const l=D.ms.find(x=>x.id==c.id);if(l&&l.ph!==undefined&&hm(l)!=l.ph)return;if(applyM(c.data))ch=1});fin(ch)});
api.onS(cs=>{let ch=0;cs.forEach(c=>{if(c.type=='remove')return;const o=c.data;
  if(o.del){const n=D.ss.length;D.ss=D.ss.filter(x=>x.id!=c.id);if(D.ss.length!=n)ch=1;return}
  if((D.ds||[]).includes(c.id)||D.ss.some(x=>x.id==c.id))return;const s=J(o);s.sy=1;D.ss.push(s);ch=1});fin(ch)});
api.onOps(l=>{let ch=0;l.forEach(o=>{if(!D.ops.some(x=>x.toLowerCase()==o.toLowerCase())){D.ops.push(o);ch=1}});if(ch)save()});
api.onL(cs=>{cs.forEach(c=>{if(c.type=='remove'||!c.data.d){delete LV[c.id];delete LT[c.id]}else{LV[c.id]=J(c.data);LT[c.id]=Date.now()}});if(V.tab=='home')keep()});
const once=(k,p,f)=>{if(busy.has(k))return;busy.add(k);p().then(()=>{f&&f();busy.delete(k)}).catch(()=>busy.delete(k))};
const dM=A.delM,dS=A.delSes;
A.delM=function(){const id=D.mid,n=D.ms.length;dM.apply(A,arguments);if(D.ms.length<n){(D.dm=D.dm||[]).push(id);save()}};
A.delSes=function(id){const n=D.ss.length;dS.apply(A,arguments);if(D.ss.length<n){(D.ds=D.ds||[]).push(id);save()}};
const push=()=>{
  D.ms.forEach(m=>{const hv=hm(m);if(m.ph===undefined||hv!=m.ph)once('m'+m.id+hv,()=>{m.u=Date.now();const o={...m};delete o.ph;delete o.sy;return api.setM(m.id,o)},()=>{m.ph=hv;const t=LAST[m.id];if(t&&hm(J(t))!=hv)fin(applyM(t));else save()})});
  D.ss.filter(s=>!s.sy).forEach(s=>once('s'+s.id,()=>{const o={...s};delete o.sy;return api.setS(s.id,o)},()=>{s.sy=1;save()}));
  (D.dm||[]).forEach(id=>once('dm'+id,()=>api.delM(id),()=>{D.dm=D.dm.filter(x=>x!=id);save()}));
  (D.ds||[]).forEach(id=>once('ds'+id,()=>api.delS(id),()=>{D.ds=D.ds.filter(x=>x!=id);save()}));
  const oh=h(JSON.stringify(D.ops));if(oh!=OPS&&D.ops.length)once('o'+oh,()=>api.ops(D.ops),()=>{OPS=oh})};
const beat=()=>{const c=D.cur;if(c){const all=subsOf(c),run=all.find(b=>R[b.id]!=null),act=run||all.find(b=>b.id==c.active);
  once('live',()=>api.setL(dev,{dev,machine:c.machine,op:c.op,shift:c.shift,total:all.reduce((a,b)=>a+el(b.id),0),sub:act?act.name:'',run:!!run,done:all.filter(b=>c.t[b.id].done).length,n:all.length}));wasLive=true}
  else if(wasLive){wasLive=false;once('livedel',()=>api.delL(dev))}};
liveHTML=()=>{const l=Object.values(LV).filter(x=>Date.now()-LT[x.dev]<60000);return l.length?`<div class=card><h3>Sedang diukur sekarang</h3>${L(l,x=>`<div class=li><span class=dot style="background:var(--g)"></span><div><b>${esc(x.machine)}${x.dev==dev?' (Anda)':''}</b><small>${esc(x.op||'Tanpa nama')} · Shift ${esc(x.shift)} · ${x.run?'Berjalan':'Jeda'}: ${esc(x.sub||'-')} · ${x.done}/${x.n} sub</small></div><span class=t data-lv="${x.dev}">${FS(x.total+(x.run?Date.now()-LT[x.dev]:0))}</span></div>`)}</div>`:''};
setInterval(()=>{if(api.ready())push()},1000);setInterval(()=>{if(api.ready())beat();if(V.tab=='home')keep()},15000);
setInterval(()=>document.querySelectorAll('[data-lv]').forEach(e=>{const x=LV[e.dataset.lv];if(x)e.textContent=FS(x.total+(x.run?Date.now()-LT[x.dev]:0))}),1000);
return{push,beat}}
