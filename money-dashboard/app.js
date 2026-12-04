const $ = s => document.querySelector(s);
const fmt = n => '$' + n.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});

const state = {
  balance: 92142.10, hidden: false, cur: 'USD',
  rates: {USD:{r:1,s:'$'}, IDR:{r:16000,s:'Rp '}, MYR:{r:4.4,s:'RM '}},
  spending: [
    {n:'Rent', v:500.02, c:'#b5ec6e'},
    {n:'Transport', v:217.00, c:'#d8d8d8'},
    {n:'Food', v:100.00, c:'#d8d8d8'},
    {n:'Entertainment', v:99.08, c:'#d8d8d8'},
  ],
  earning: [
    {n:'Investment', v:2000}, {n:'Salary', v:4000, hl:true},
    {n:'Freelance', v:1335.01}, {n:'Others', v:486}
  ],
  tx: [
    {n:'Salary Payment', d:'Today, 09.00 AM', v:5000, logo:'∞', col:'#1877f2'},
    {n:'Buy - Macbook Pro', d:'Yesterday, 2.30 PM', v:-4000, logo:'', col:'#111'},
    {n:'Refund - Google Pay', d:'Apr 1, 2026', v:120, logo:'G', col:'#ea4335'},
  ],
};

/* balance */
function renderBalance(){
  const {r,s} = state.rates[state.cur];
  const v = state.balance * r;
  $('#balance').textContent = state.hidden ? s + '••••••' :
    s + v.toLocaleString('en-US',{minimumFractionDigits:2, maximumFractionDigits:2});
}
$('#currency').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  document.querySelectorAll('#currency button').forEach(x=>x.classList.toggle('active', x===b));
  state.cur = b.dataset.cur; renderBalance();
});
$('#eyeBal').onclick = () => { state.hidden = !state.hidden; renderBalance(); };
$('#copyBtn').onclick = () => { navigator.clipboard?.writeText($('#acctNo').textContent); toast('Account number copied'); };

/* tabs */
$('#tabs').addEventListener('click', e=>{
  const b = e.target.closest('.tab'); if(!b) return;
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active', x===b));
});

/* spending donut */
function renderSpending(){
  const total = state.spending.reduce((a,b)=>a+b.v,0);
  const R = 80, C = 2*Math.PI*R, gap = 14;
  let off = 0;
  $('#donut').innerHTML = state.spending.map((s,i)=>{
    const len = Math.max(s.v/total*C - gap, 4);
    const el = `<circle cx="100" cy="100" r="${R}" stroke="${s.c}" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" data-i="${i}"><title>${s.n}: ${fmt(s.v)}</title></circle>`;
    off += s.v/total*C; return el;
  }).join('');
  $('#spendTotal').textContent = fmt(total);
  $('#legend').innerHTML = state.spending.map(s =>
    `<li class="${s.n==='Rent'?'':'off'}"><i style="background:${s.c==='#d8d8d8'?'#ccc':s.c}"></i>${s.n} ${fmt(s.v)}</li>`).join('');
}

/* earning */
function renderEarning(){
  const total = state.earning.reduce((a,b)=>a+b.v,0);
  $('#earnTotal').textContent = fmt(7110.12);
  $('#targetBar').style.width = '0';
  setTimeout(()=>$('#targetBar').style.width = Math.min(total/8400*100,100)+'%',100);
  $('#earnBars').innerHTML = state.earning.map(e=>{
    const p = Math.round(e.v/total*100);
    const w = e.hl ? 51 : e.v/4000*100*0.5;
    return `<div><div class="bar-top ${e.hl?'hl':''}"><span>${e.n}</span><span>${fmt(e.v)}</span></div>
      <div class="track"><div class="fill ${e.hl?'hl':''}" data-w="${w}"></div>${e.hl?`<span class="pct" data-w="${w}" style="left:0">${p}%</span>`:''}</div></div>`;
  }).join('');
  requestAnimationFrame(()=>setTimeout(()=>{
    document.querySelectorAll('.fill').forEach(f=>f.style.width=f.dataset.w+'%');
    document.querySelectorAll('.pct').forEach(f=>f.style.left=f.dataset.w+'%');
  },60));
}

/* transactions */
function renderTx(){
  $('#txList').innerHTML = state.tx.map((t,i)=>`
    <li style="animation-delay:${i*80}ms">
      <span class="logo" style="color:${t.col}">${t.logo || '<svg viewBox="0 0 24 24" style="fill:#111;stroke:none"><path d="M16.4 12.6c0-2.300 1.900-3.400 2-3.500-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.9-3.500.9s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7 2-1.100 2.800-2.200c.9-1.300 1.200-2.500 1.300-2.600-.1 0-2.500-1-2.500-3.900ZM14.200 5.800c.6-.8 1.100-1.800.9-2.800-.9 0-2 .6-2.600 1.400-.6.700-1.100 1.700-.9 2.700 1 .1 2-.5 2.600-1.300Z"/></svg>'}</span>
      <div class="info"><b>${t.n}</b><small>${t.d}</small></div>
      <span class="amt ${t.v>0?'in':'out'}">${t.v>0?'+':'-'}${fmt(Math.abs(t.v))}</span>
    </li>`).join('');
}
function addTx(name, v){
  state.tx.unshift({n:name, d:'Just now', v, logo:v>0?'↓':'↑', col:v>0?'#1a9b4a':'#e5484d'});
  state.tx = state.tx.slice(0,3);
  state.balance += v; renderBalance(); renderTx();
}
$('#okBtn').onclick = () => { $('#pending').classList.add('done'); addTx('Asivest Subscriptions', -300); toast('Payment confirmed'); };
$('#noBtn').onclick = () => { $('#pending').classList.add('done'); toast('Payment declined'); };

/* modal */
let mode = '';
document.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>{
  mode = b.dataset.modal; $('#modalTitle').textContent = mode; $('#modal').hidden = false; $('#amount').focus();
});
$('#cancel').onclick = () => $('#modal').hidden = true;
$('#modal').onclick = e => { if(e.target.id==='modal') $('#modal').hidden = true; };
$('#modalForm').onsubmit = e => {
  e.preventDefault();
  const a = parseFloat($('#amount').value); if(!(a>0)) return;
  const note = $('#note').value.trim();
  if(mode==='Transfer Balance'){
    if(a>state.balance) return toast('Insufficient balance');
    addTx(note?`Transfer - ${note}`:'Transfer', -a);
  } else addTx(note?`Request - ${note}`:'Request received', a);
  $('#modal').hidden = true; e.target.reset(); toast(mode+' successful');
};

/* month chip */
const months = ['January','February','March','April','May'];
let mi = 3;
$('#monthBtn').onclick = () => {
  mi = (mi+1)%months.length; $('#monthBtn').textContent = months[mi];
  state.spending.forEach(s=>s.v = +(s.v*(0.85+Math.random()*0.3)).toFixed(2));
  renderSpending();
};

let tt;
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),2200); }

renderBalance(); renderSpending(); renderEarning(); renderTx();
