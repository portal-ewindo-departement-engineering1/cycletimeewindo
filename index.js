import {core} from './core.js';
import {connect} from './fb.js';
const cfg=window.FB_CONFIG;
if(cfg&&cfg.apiKey&&!/GANTI/.test(cfg.apiKey)){
  document.head.insertAdjacentHTML('beforeend','<style>#net{display:flex;align-items:center;gap:6px;font:800 12px Manrope,sans-serif;color:var(--mu);border:0;background:none;padding:0}#net i{width:9px;height:9px;border-radius:50%;background:var(--n)}#net.ok i{background:var(--g)}#net.off i{background:var(--y)}@media(max-width:480px){#net span{display:none}}#lgn{position:fixed;inset:0;z-index:99;background:rgba(10,12,16,.92);display:none;place-items:center;padding:20px}#lgn.on{display:grid}#lgn div{background:var(--cd);color:var(--tx);border-radius:24px;padding:24px;width:100%;max-width:380px}#lgn p{margin:0 0 12px;color:var(--mu)}</style>');
  const net=document.createElement('button');net.id='net';net.innerHTML='<i></i><span>Menyambung</span>';document.getElementById('live').before(net);
  const box=document.createElement('div');box.id='lgn';box.innerHTML='<div><h2>Masuk ke Cycle Time Ewindo</h2><p>Masukkan kata sandi tim agar data tersinkron di semua perangkat.</p><input id=lpw type=password placeholder="Kata sandi" autocomplete=current-password><p id=lerr style="color:var(--r);margin:8px 0 0"></p><button class="btn" id=lok>Masuk</button><button class="btn n" id=lcl>Pakai tanpa sinkron</button></div>';document.body.append(box);
  const st=(ok,t)=>{net.className=ok?'ok':'off';net.lastChild.textContent=t||(ok?'Sinkron':'Offline')};
  const c=connect(cfg,api=>core(api),st,()=>box.classList.add('on'));
  net.onclick=()=>{if(net.lastChild.textContent=='Masuk')box.classList.add('on')};
  document.getElementById('lcl').onclick=()=>box.classList.remove('on');
  const go=async()=>{const e=document.getElementById('lerr');e.textContent='';try{await c.login(document.getElementById('lpw').value);box.classList.remove('on')}catch(x){e.textContent='Kata sandi salah atau tidak ada koneksi.'}};
  document.getElementById('lok').onclick=go;document.getElementById('lpw').onkeydown=e=>{if(e.key=='Enter')go()};
  addEventListener('offline',()=>st(false));addEventListener('online',()=>st(true));
}
