/* Minhas Finanças — Eventos de clique, zoom/largura, visual do celular, arrastar e inicialização.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
document.addEventListener('click',async e=>{
const t=e.target.closest('[data-a]');
if(!t){if(menuOpen){menuOpen=null;rr()}return}
const a=t.dataset.a,id=t.dataset.id;
if(a!=='menu'&&menuOpen){menuOpen=null}
try{
if(a==='menu'){menuOpen=menuOpen===id?null:id;rr();e.stopPropagation()}
else if(a==='prelist'){preList(id)}
else if(a==='accsel'){if(accOpen&&accSel===id){accOpen=false;accSel=null}else{accOpen=true;accSel=id}}
else if(a==='tog'){const _r=t.dataset.k==='model'?month(curKey).model.find(z=>z.id===id):null;if(_r&&_r.card&&!_r.paid){try{payRowModal(_r)}catch(er){t.classList.toggle('on');await toggle(t.dataset.k,id)}}else{t.classList.toggle('on');await toggle(t.dataset.k,id)}}
else if(a==='edit')detailModal(t.dataset.k,id)
else if(a==='newentry')entryModal(null);
else if(a==='early')anteModal();
else if(a==='newbuy')buyModal(null);
else if(a==='anted'){const z=entries.find(x=>x.id===id);if(z)entryModal(z)}
else if(a==='editbuy')buyModal(purchases.find(x=>x.id===id));
else if(a==='delbuy'){const p=purchases.find(x=>x.id===id);if(p)await saveMany(entries.filter(z=>z.link===id).map(x=>['entries/'+x.id,undefined]).concat([['purchases/'+id,undefined]]))}
else if(a==='payone'){const _m=month(curKey),_it=_m.items.find(z=>z.p.id===id),_cd=_it&&_m.cards.find(c=>c.name===_it.p.card);if(_cd&&_cd.pagoAntes>0.005&&_cd.fatura-_it.value<_cd.pagoAntes-0.005){t.classList.remove('on');payCoveredModal(id,_cd)}else{t.classList.add('on');await pay(id,'prepaid')}}
else if(a==='paydisc')payDiscModal(id)
else if(a==='payoff')await pay(id,'payoff');
else if(a==='undo'){t.classList.remove('on');await undo(id)}
else if(a==='goals')goalsModal();
else if(a==='myr'){mmYear+=+id}
else if(a==='mhoje'){const k=todayIso().slice(0,7),i=KEYS.indexOf(k);if(i>=0&&!isHid(k)){cur=i;curKey=KEYS[cur];mmYear=null;document.getElementById('mmenu').style.display='none'}else toast('O mês de hoje não está na lista.')}
else if(a==='yres'){document.getElementById('mmenu').style.display='none';yearModal(mmYear)}
else if(a==='copym'){document.getElementById('mmenu').style.display='none';copyMonth()}
else if(a==='mgr'){document.getElementById('mmenu').style.display='none';monthsModal()}
else if(a==='gom'){cur=+id;curKey=KEYS[cur];mmYear=null;document.getElementById('mmenu').style.display='none'}
else if(a==='addnext'||a==='addprev'){const r=Object.assign({from:KEYS[0],to:KEYS[KEYS.length-1]},cfg.range||{});const c=JSON.parse(JSON.stringify(cfg));const[y,mo]=ym(a==='addnext'?r.to:r.from);const t=y*12+mo-1+(a==='addnext'?1:-1);const nk=Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0');c.range=a==='addnext'?{from:r.from,to:nk}:{from:nk,to:r.to};await save('config/main',c);if(a==='addprev'){curKey=nk}else curKey=nk;}
else if(a==='reordL'){reordL=!reordL}
else if(a==='reordB'){reordB=!reordB}
else if(a==='reordC'){reordC=!reordC}
else if(a==='venc'){vencOpen=!vencOpen}
else if(a==='vitem'){vencOpen=false;const pp=id.split('|');const vk=pp[0],vkind=pp[1],vid=pp.slice(2).join('|');const vi=KEYS.indexOf(vk);if(vi>=0){cur=vi;curKey=vk;render();detailModal(vkind,vid)}}
else if(a==='bknow'){await backupNow()}
else if(a==='bkx'){bkQ++;try{await saveCfgPatch(c=>{c.bkHide=new Date().toISOString()})}finally{bkQ--}}
else if(a==='contas')contasModal();
else if(a==='comp')compModal();
else if(a==='pie'){if(id==='grp'){pieG=pieG==='item'?'cat':'item';pieSel=null}else if(id.startsWith('sel:')){const n=+id.slice(4);pieSel=pieSel===n?null:n}else{pieV=id;pieSel=null}}
else if(a==='proj')projModal();
else if(a==='flt'){flOpen=!flOpen}
else if(a==='flf'){flPan=!flPan}
else if(a==='bsr'){bfOpen=!bfOpen}
else if(a==='bfl'){bfPan=!bfPan}
else if(a==='bf'){const g=t.dataset.g;bf[g]=(id===''||bf[g]===id)?'':id}
else if(a==='bfclr'){bf={q:'',sit:'',tipo:''}}
else if(a==='flmore'){flMore=!flMore}
else if(a==='flclr'){fl={q:'',acc:'',tipo:'',forma:'',cat:'',card:'',sit:''}}
else if(a==='fl'){const g=t.dataset.g;fl[g]=(id===''||fl[g]===id)?'':id}
else if(a==='newcard')cardModal();
else if(a==='filt'){filt=id||''}
else if(a==='enter'||a==='unenter'){const p=purchases.find(x=>x.id===id);if(p){const n={...p};delete n.id;n.ok={...(p.ok||{})};n.st={...(p.st||{})};n.st[KEYS[cur]]=a==='enter'?'ok':'pend';if(a==='enter')n.ok[KEYS[cur]]=true;else delete n.ok[KEYS[cur]];await save('purchases/'+id,n)}}
rr()}catch(err){console.error(err);window.__lastFail=Date.now();try{toast(/fetch|network|JWT|PGRST|row-level|permission|timeout|Failed|violates|rls/i.test(String(err&&(err.message||err.code)||err))?'Não consegui salvar. Confira a internet e tente de novo.':'Não foi possível concluir essa ação. Tente de novo.')}catch(x){}}});
document.getElementById('prev').onclick=()=>{const j=nextVis(-1);if(j>=0){cur=j;curKey=KEYS[cur];rr()}};
document.getElementById('next').onclick=()=>{const j=nextVis(1);if(j>=0){cur=j;curKey=KEYS[cur];rr()}};
const WS=[['1100px','400px'],['1360px','460px'],['1800px','580px']];let view={w:1,z:100};
try{const v=JSON.parse(localStorage.getItem('view')||'null');if(v&&v.w>=0&&v.w<3&&v.z>=70&&v.z<=140)view=v}catch(e){}
/* Tela larga (tela cheia): as três colunas crescem juntas de 1500 até 1900 px (g e k são os dois trechos) e param. Abaixo de 1500, igual a sempre. Compacto não cresce */
function applyView(save){const r=document.documentElement;const ew=window.innerWidth/(view.z/100),av=ew-60-320-440,t=a=>view.w?Math.max(0,Math.min(1,(ew-a)/200)):0,g=t(1500),k=t(1700),L=view.w===2;r.style.setProperty('--mw',parseInt(WS[view.w][0])+Math.round(L?280*k:340*g+190*k)+'px');r.style.setProperty('--c1',320+Math.round(70*g+40*k)+'px');r.style.setProperty('--cg',14+Math.round(4*g)+'px');r.style.setProperty('--c3',Math.max(340,Math.min(parseInt(WS[view.w][1])+Math.round((L?0:100*g)+60*k),av))+'px');document.body.style.zoom=view.z/100;r.classList.toggle('nr',av<340);document.getElementById('vmenu').style.zoom=100/view.z;document.getElementById('mmenu').style.zoom=1;document.getElementById('zv').textContent=view.z+'%';document.getElementById('zr').value=view.z;document.querySelectorAll('#wsel button').forEach(b=>b.classList.toggle('on',+b.dataset.w===view.w));if(save){try{localStorage.setItem('view',JSON.stringify(view))}catch(e){}}}
applyView(false);window.addEventListener('resize',()=>{const h=document.documentElement.classList,a=h.contains('nr');applyView(false);if(a!==h.contains('nr')&&cfg)try{render()}catch(e){console.error(e)}});/* passou de estreita para larga (ou o contrário): redesenha, senão ficam os textos curtos do celular */
document.getElementById('wsel').onclick=e=>{const b=e.target.closest('button');if(b){view.w=+b.dataset.w;applyView(true)}};
const setZ=z=>{view.z=Math.max(70,Math.min(140,z));applyView(true)};
document.getElementById('zr').oninput=e=>{document.getElementById('zv').textContent=e.target.value+'%'};document.getElementById('zr').onchange=e=>setZ(+e.target.value);
document.getElementById('zm').onclick=()=>setZ(view.z-5);document.getElementById('zp').onclick=()=>setZ(view.z+5);document.getElementById('zreset').onclick=()=>setZ(100);
document.getElementById('ttlb').onclick=e=>{e.stopPropagation();const m=document.getElementById('mmenu');m.style.display=m.style.display==='none'?'block':'none';if(m.style.display==='block'){m.style.transform='';{const r=m.getBoundingClientRect(),W=document.documentElement.clientWidth,sh=r.left<8?8-r.left:(r.right>W-8?W-8-r.right:0);if(sh)m.style.transform='translateX(calc(-50% + '+Math.round(sh)+'px))'}const c=m.querySelector('.cur');if(c)m.scrollTop=Math.max(0,c.offsetTop-60);mmUpd()}};document.getElementById('mmenu').addEventListener('scroll',mmUpd);
document.addEventListener('click',e=>{const m=document.getElementById('mmenu');if(m&&m.style.display!=='none'&&!e.target.closest('[data-a="gom"]')&&!e.target.closest('[data-a^="add"]')&&!e.target.closest('#ttlb')&&!e.target.closest('#mmenu'))m.style.display='none'});
const EYE2=o=>o?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18"/><path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 7.6A16.7 16.7 0 0 0 2 12s3.6 6 10 6c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const paintEye=()=>{const b=document.getElementById('eye');if(b){b.innerHTML=EYE2(!hideV);b.setAttribute('aria-pressed',String(hideV));b.title=hideV?'Mostrar valores':'Ocultar valores';b.setAttribute('aria-label',b.title)}};
document.addEventListener('click',e=>{if(!e.target.closest('#eye'))return;hideV=!hideV;try{localStorage.setItem('hv',hideV?'1':'0')}catch(x){}paintEye();bump();render()});
paintEye();

const UNDOI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
function uBadge(){const b=document.getElementById('undo');if(!b)return;if(document.getElementById('upanel')&&UH.length)uPanel();b.style.display=UH.length?'':'none';b.innerHTML=UNDOI+'<i class="ubd">'+UH.length+'</i>';if(!UH.length)uClose()}
function uClose(){const p=document.getElementById('upanel');if(p)p.remove()}
function uAgo(t){const m=Math.max(0,Math.round((Date.now()-t)/60000));if(m<1)return'agora';if(m<60)return'há '+m+' min';const h=Math.round(m/60);if(h<24)return'há '+h+' h';return'há '+Math.round(h/24)+' d'}
let uConf=null;
function uPanel(){let p=document.getElementById('upanel');if(!p){p=document.createElement('div');p.id='upanel';document.body.appendChild(p)}
p.innerHTML='<div class="uh"><b>Desfazer</b><span class="hint" style="margin:0">últimas ações</span></div>'+(UH.length?UH.slice().reverse().map((a,i)=>`<div class="ur"><div class="ut"><div class="un">${esc(a.lb)}</div><div class="hint us">${esc(a.n||'')}${a.v!=null?' · '+money(a.v):''}${a.n||a.v!=null?' · ':''}${uAgo(a.t)}</div>${uConf===a.id?'<div class="hint" style="margin:3px 0 0;color:#A32D2D">Este item mudou depois. Desfazer mesmo assim?</div>':''}</div><button class="btn sm2 ${i===0?'pri':''}" data-ud="${a.id}">${uConf===a.id?'Sim, desfazer':'Desfazer'}</button></div>`).join(''):'<div class="hint">Nada para desfazer.</div>')+'<div class="hint" style="margin:8px 0 0">Desfazer volta só aquela ação. As ações ficam guardadas por 7 dias.</div>'}
document.addEventListener('click',async e=>{
if(e.target.closest('#undo')){if(document.getElementById('upanel')){uClose()}else{uConf=null;uPanel()}return}
const d=e.target.closest('[data-ud]');if(d){const id=d.dataset.ud;const r=await undoAct(id,uConf===id);if(r==='conflict'){uConf=id}else{uConf=null}if(UH.length&&document.getElementById('upanel'))uPanel();else uClose();if(r==='ok')toast('Ação desfeita.');return}
if(!e.target.closest('#upanel'))uClose()});
uBadge();
document.addEventListener('click',async e=>{if(!e.target.closest('#dbtn'))return;const dk=document.documentElement.dataset.mode==='dark';const nt=Object.assign({mode:'auto',ac:'#3B6D11'},(cfg&&cfg.theme)||theme||{},{mode:dk?'light':'dark'});ov=nt.mode;try{localStorage.setItem('dm',ov)}catch(e){}if(cfg)cfg=T({...cfg,theme:nt});applyTheme(nt);try{if(cfg)await save('config/main',JSON.parse(JSON.stringify(cfg)))}catch(err){console.error(err)}});
document.getElementById('vbtn').onclick=e=>{e.stopPropagation();const m=document.getElementById('vmenu');m.style.display=m.style.display==='none'?'block':'none'};
document.addEventListener('click',e=>{const m=document.getElementById('vmenu');if(m.style.display!=='none'&&!e.target.closest('#vmenu')&&!e.target.closest('#vbtn'))m.style.display='none'});
document.getElementById('gear').onclick=()=>{if(cfg)cfgModal()};
const verH=()=>`<div class="verb">Versão ${APP_VER.v}<br>${APP_VER.d} às ${APP_VER.h}</div>`;
window.addEventListener('unhandledrejection',e=>{const r=e.reason||{};const t=String(r.message||r.code||r);if(/fetch|network|JWT|PGRST|row-level|permission|timeout|Failed|violates/i.test(t)){try{toast('Não consegui salvar. Confira a internet e tente de novo.')}catch(x){}}});
let nrF='all',nrC='mes';
const isNr=()=>document.documentElement.classList.contains('nr');const isMob=()=>isNr()&&window.matchMedia('(max-width:640px)').matches;
const CASHI=c=>`<svg width="20" height="18" viewBox="0 0 24 24" fill="none" stroke="${esc(c)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>`;
function bankSq(k){if(k==='_none')return esc(bName(k));const c=bColor(k);const g=(k==='dinheiro'||k==='99')?CASHI(c):bankGlyph(c);return `<span class="bsq" style="background:color-mix(in srgb,${esc(c)} 20%,transparent)">${g}</span><span class="bsn">${esc(bName(k))}</span>`}
const CATI=n=>/saldo/i.test(n)?['◎','#378ADD']:/quitar/i.test(n)?['✓','#639922']:/fatura/i.test(n)?['▭','#7F77DD']:/renda.*recor/i.test(n)?['↑','#3B6D11']:/renda/i.test(n)?['+','#639922']:/despesas.*recor/i.test(n)?['↻','#D33B37']:/despesas/i.test(n)?['★','#EF9F27']:['•','#888'];
function catIc(r){return'';if(!isNr()||r.tr)return'';const c=CATI(r.cat||'');return `<span class="cic" style="background:color-mix(in srgb,${c[1]} 20%,transparent);color:color-mix(in srgb,${c[1]} 40%,var(--tx))">${c[0]}</span>`}
function vBadge(d,late){const n=Math.round((Date.parse(d)-Date.parse(todayIso()))/864e5);const u=n<=1?['#FCEBEB','#A32D2D']:n<=2?['#FAEEDA','#854F0B']:['#E6F1FB','#185FA5'];return `<span class="rdt" style="background:${u[0]};color:${u[1]};margin-right:8px">${late?'venceu ':''}${esc(sd(d))}</span>`}
function nrAccs(m){if(!isNr())return'';const ord=bOrder();const rows=ord.filter(k=>Math.abs(m.acc[k]||0)>0.004);if(!rows.length)return'';return `<div class="nra"><div class="nrah"><b>Contas</b><button type="button" class="btn sm2" data-a="contas">Ver todas ›</button></div>${rows.map(k=>`<div class="nrar"><span>${bankSq(k)}</span><b>${money(m.acc[k])}</b></div>`).join('')}</div>`}
function cardSkin(n){return cardSkinX((cfg&&cfg.cards.find(x=>x.name===n))||{},colorOf(n))}
function cardSkinX(cd,c){const q=hex2hsl(c);const dark=q[2]<22,light=q[2]>72;const c2=hsl2hex(q[0],q[1],dark?Math.min(q[2]+10,30):Math.max(q[2]-16,8));const st=cd.stripe||(dark?'#ffffff':light?'#1d1d1b':'#161616');return{c:c,bg:'linear-gradient(135deg,'+c+','+c2+')',fg:cd.fg||(light?'#1d1d1b':onC(c)),st:st,stt:onC(st),chip:cd.chip||(dark?'#9a9a9a':'#EF9F27')}}
function cardTile(c){const s=cardSkin(c.name);const pct=c.limit?Math.min(100,Math.max(0,c.usado/c.limit*100)):0;return `<button type="button" class="ctile" data-n="cardsel" data-id="${esc(c.name)}" style="background-color:${esc(s.c)};background-image:${esc(s.bg)};color:${esc(s.fg)}"><span class="cts" style="background:${esc(s.st)};color:${esc(s.stt)}">${esc(c.name)}</span><b>${money(c.fatura)}</b>${c.limit==null?'<small>Sem limite</small>':`<span class="ctb"><i style="width:${pct}%;background:${esc(s.fg)}"></i></span><small>Livre ${money(c.livre)}</small>`}</button>`}
function cardHead(c){const s=cardSkin(c.name);const pct=c.limit?Math.min(100,Math.max(0,c.usado/c.limit*100)):0;const md=cfg.model.find(y=>y.card===c.name);return `<div class="chead" style="background-color:${esc(s.c)};background-image:${esc(s.bg)};color:${esc(s.fg)}"><div class="cts" style="background:${esc(s.st)};color:${esc(s.stt)}"><span>${esc(c.name)}</span><span>${md&&md.day?'vence dia '+md.day:''}</span></div><div class="cbd"><div><small>Fatura do mês</small><b>${money(c.fatura)}</b></div><span class="cchip" style="background:${esc(s.chip)}"></span></div>${c.limit==null?'<div class="cgr"><span>Sem limite</span></div>':`<span class="ctb"><i style="width:${pct}%;background:${esc(s.fg)}"></i></span><div class="cgr"><span>Gasto ${money(c.usado)}</span><span>Livre ${money(c.livre)}</span><span>Limite ${money(c.limit)}</span></div>`}</div>`}
function nrBuyHead(m){if(!isNr())return'';
if(isMob()){const chips=`<div class="cchips"><button type="button" data-n="cardall" class="${filt?'':'on'}">Todos</button>${m.cards.map(c=>{const s=cardSkin(c.name);return `<button type="button" data-n="cardsel" data-id="${esc(c.name)}" class="${filt===c.name?'on':''}" style="--cc:${esc(s.c)}"><i></i>${esc(c.name)}</button>`}).join('')}</div>`;
if(filt){const c=m.cards.find(x=>x.name===filt);return chips+(c?cardHead(c):'')}
const tu=m.cards.reduce((a,c)=>a+(c.usado||0),0);return chips+`<div class="cchsum"><span>${m.cards.length} ${m.cards.length===1?'cartão':'cartões'}</span><span>Usado nos cartões <b>${money(tu)}</b></span></div><div class="seg">${[['mes','Este mês'],['parc','Parceladas'],['todas','Todas']].map(o=>`<button type="button" class="${nrC===o[0]?'on':''}" data-n="cs" data-id="${o[0]}">${o[1]}</button>`).join('')}</div>`}
if(filt){const c=m.cards.find(x=>x.name===filt);if(!c)return'';return `<div class="cback"><button type="button" class="btn sm2" data-n="cardall">‹ Todos</button></div>${cardHead(c)}`}return `<div class="ccar">${m.cards.map(cardTile).join('')}</div><div class="seg">${[['mes','Este mês'],['parc','Parceladas'],['todas','Todas']].map(o=>`<button type="button" class="${nrC===o[0]?'on':''}" data-n="cs" data-id="${o[0]}">${o[1]}</button>`).join('')}</div>`}
const TABI=['<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></svg>','<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>','<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/></svg>'];
function mobilePost(){const h=document.documentElement;h.dataset.p=String(panel);document.querySelectorAll('#tabs button').forEach((b,i)=>{if(!b.querySelector('svg'))b.insertAdjacentHTML('afterbegin',TABI[i]||'')});const f=document.getElementById('fab');if(f)f.dataset.a=panel===2?'newbuy':'newentry';if(isNr()&&cfg&&cfg.theme)applyTheme(cfg.theme)}
function rdetModal(){const mk=KEYS[cur];modal('<div id="rdb"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';const body=mm.querySelector('#rdb');const m=month(mk);const L=vencList();const tv=L.reduce((a,x)=>a+x.value,0);const pd=pieData(m);
const urg=x=>{const d=Math.round((Date.parse(x.date)-Date.parse(todayIso()))/864e5);return d<=2?['#FCEBEB','#A32D2D']:d<=6?['#FAEEDA','#854F0B']:['#E6F1FB','#185FA5']};
const big=m.cards.slice().sort((a,b)=>b.fatura-a.fatura).slice(0,2);
const maiores=m.model.concat(m.free).filter(r=>!r.tr&&r.type!=='Entrada'&&r.value>0&&!r.card).sort((a,b)=>b.value-a.value).slice(0,2);
body.innerHTML=`<h3>Resumo de ${esc(MLONG[ym(mk)[1]-1])}</h3><div class="rdg"><div><small>Entrou</small><b style="color:#2f8a3a">${money(m.inn)}</b></div><div><small>Saiu</small><b style="color:#D33B37">${money(m.out)}</b></div></div><div class="rdh"><small>Restante do mês</small><b>${money(m.restante)}</b></div>${pieHtml(m)}
${L.length?`<details class="rdd"><summary><span>${L.length} ${L.length===1?'vence':'vencem'} em até 3 dias · <b>${money(tv)}</b></span></summary>${L.map(x=>{const u=urg(x);return `<div class="rdv"><span class="rdt" style="background:${u[0]};color:${u[1]}">${esc(sd(x.date))}</span><span class="rdn">${esc(x.name)}</span><b>${money(x.value)}</b></div>`}).join('')}</details>`:''}
<div class="rdl"><button type="button" class="btn sm2" data-n="rdgo" data-id="proj">Projeção ›</button><button type="button" class="btn sm2" data-n="rdgo" data-id="goals">Metas ›</button><button type="button" class="btn sm2" data-n="rdgo" data-id="comp">Comparar ›</button></div>
${big.length||maiores.length?`<div class="hint" style="margin:10px 0 4px">Maiores gastos</div>${big.map(c=>`<div class="rdv"><span class="rdn">${esc(c.name)} (fatura)</span><b>${money(c.fatura)}</b></div>`).join('')}${maiores.map(r=>`<div class="rdv"><span class="rdn">${esc(r.name)}</span><b>${money(r.value)}</b></div>`).join('')}`:''}
<div class="btns"><button class="btn" id="rdx">Fechar</button></div>`;
body.querySelector('#rdx').onclick=close;body.addEventListener('click',e=>{const t=e.target.closest('[data-n="rdgo"]');if(!t)return;close();setTimeout(()=>{const b=document.createElement('button');b.dataset.a=t.dataset.id;b.style.display='none';document.body.appendChild(b);b.click();b.remove()},60)})})}
document.addEventListener('click',e=>{const t=e.target.closest('[data-n]');if(!t)return;const n=t.dataset.n;if(n==='cardsel'){filt=t.dataset.id;rr()}else if(n==='cardall'){filt='';rr()}else if(n==='rdet'){rdetModal()}else if(n==='lf'){nrF=t.dataset.id;rr()}else if(n==='cs'){nrC=t.dataset.id;rr()}});
document.getElementById('tabs').onclick=e=>{const b=e.target.closest('button');if(b){if(panel!==+b.dataset.p)window.scrollTo(0,0);panel=+b.dataset.p;rr()}};

let drag=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest('.hnd');if(!h)return;const row=h.closest('[data-grp]');if(!row)return;drag={grp:row.dataset.grp,row};row.classList.add('dragging');e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();const el=document.elementFromPoint(e.clientX,e.clientY);const t=el&&el.closest('[data-grp="'+drag.grp+'"]');if(t&&t!==drag.row&&t.parentNode===drag.row.parentNode){const r=t.getBoundingClientRect();const grid=r.width<drag.row.parentNode.getBoundingClientRect().width*.8;const after=grid&&Math.abs(e.clientY-(r.top+r.height/2))<r.height/2?e.clientX>r.left+r.width/2:e.clientY>r.top+r.height/2;drag.row.parentNode.insertBefore(drag.row,after?t.nextSibling:t)}},{passive:false});
document.addEventListener('pointerup',async()=>{if(!drag)return;const d=drag;drag=null;d.row.classList.remove('dragging');const ids=[...d.row.parentNode.querySelectorAll('[data-grp="'+d.grp+'"]')].map(x=>x.dataset.id);try{await persistOrder(d.grp,ids)}catch(e){console.error(e)}rr()});
async function persistOrder(grp,ids){
if(grp==='model'){const idx=ids.map(id=>+id.split('-').pop());if(idx.every((v,i)=>v===i))return;
const perm={};idx.forEach((o,n)=>perm[o]=n);const c=JSON.parse(JSON.stringify(cfg));c.model=idx.map(i=>cfg.model[i]);
const nm={};Object.keys(ovr).forEach(k=>{const p=k.split('-');const o=+p.pop();nm[p.join('-')+'-'+perm[o]]=ovr[k]});
const L=[['config/main',c]];for(const k of Object.keys(ovr))if(!(k in nm))L.push(['ovr/'+k,undefined]);for(const k of Object.keys(nm))if(!ovr[k]||sk(ovr[k])!==sk(nm[k]))L.push(['ovr/'+k,nm[k]]);await saveMany(L)}
else if(grp==='free')await saveMany(ordList('entries',entries,ids))
else if(grp==='card'){const c=JSON.parse(JSON.stringify(cfg));c.cards=ids.map(n=>c.cards.find(x=>x.name===n)).filter(Boolean);await save('config/main',c)}
else if(grp==='buy')await saveMany(ordList('purchases',purchases,ids))}
function ordList(col,arr,ids){const L=[];ids.forEach((id,i)=>{const e=arr.find(x=>x.id===id);if(e&&e.ord!==i+1){const n={...e,ord:i+1};delete n.id;L.push([col+'/'+id,n])}});return L}

(async()=>{
let t=null;const armT=()=>{t=setTimeout(()=>{if(!(loaded.c&&loaded.p&&loaded.e&&loaded.o))document.getElementById('app').innerHTML='<div class="empty" style="grid-column:1/-1">Não foi possível carregar os dados. Abra de novo daqui a pouco.</div>'},10000)};
try{db=await claude.use('db')}catch(e){db=null}
armT();
if(!db){document.getElementById('app').innerHTML='<div class="empty" style="grid-column:1/-1">Entre na sua conta para ver seus dados.</div>';return}
db.doc('config/main').onSnapshot(s=>{cfg=s.exists?T(s.data()):null;buildKeys();if(!curKey){const td=todayIso().slice(0,7);curKey=KEYS.includes(td)?td:KEYS[0]}cur=Math.max(0,KEYS.indexOf(curKey));if(isHid(KEYS[cur])&&!firstLoadDone){const v=KEYS.map((k,i)=>i).filter(i=>!isHid(KEYS[i]));if(v.length){const a=v.filter(i=>i>=cur);cur=a.length?a[0]:v[v.length-1];curKey=KEYS[cur]}}firstLoadDone=true;loaded.c=true;clearTimeout(t);rr()});
db.collection('purchases').onSnapshot(s=>{purchases=s.docs.map(d=>({id:d.id,...T(d.data())}));Object.keys(shadow).forEach(k=>{if(k.startsWith('purchases/'))delete shadow[k]});s.docs.forEach(d=>{shadow['purchases/'+d.id]=T(d.data())});loaded.p=true;rr()});
db.collection('entries').onSnapshot(s=>{entries=s.docs.map(d=>({id:d.id,...T(d.data())}));Object.keys(shadow).forEach(k=>{if(k.startsWith('entries/'))delete shadow[k]});s.docs.forEach(d=>{shadow['entries/'+d.id]=T(d.data())});loaded.e=true;rr()});
db.collection('ovr').onSnapshot(s=>{ovr={};Object.keys(shadow).forEach(k=>{if(k.startsWith('ovr/'))delete shadow[k]});s.docs.forEach(d=>{ovr[d.id]=T(d.data());shadow['ovr/'+d.id]=T(d.data())});loaded.o=true;rr()});
/* ícones de aplicativo escolhidos pela pessoa: config/ic-<id> */
try{db.collection('config').onSnapshot(s=>{const D=s.docs.filter(d=>/^ic-/.test(d.id));Object.keys(shadow).forEach(k=>{if(k.startsWith('config/ic-'))delete shadow[k]});D.forEach(d=>{shadow['config/ic-'+d.id.slice(3)]=T(d.data())});icCarrega(D);rr()},()=>{})}catch(e){}
/* assinaturas: se um banco antigo recusar, o resto do app continua */
try{db.collection('subs').onSnapshot(s=>{subs=s.docs.map(d=>({id:d.id,...T(d.data())}));Object.keys(shadow).forEach(k=>{if(k.startsWith('subs/'))delete shadow[k]});s.docs.forEach(d=>{shadow['subs/'+d.id]=T(d.data())});rr()},()=>{})}catch(e){}
})();
