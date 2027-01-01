/* Minhas Finanças — Vencimentos, filtros, duplicar, Contas, Comparar e Projeção.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
/* ===== v48: vencimentos, backup, filtros, duplicar, contas, comparar, projeção ===== */
function pad2(n){return String(n).padStart(2,'0')}
function todayIso(){const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function addDays(iso,n){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function norm(x){return String(x==null?'':x).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function toast(msg,act,fn){const el=document.getElementById('toast');el.innerHTML='<span>'+esc(msg)+'</span>'+(act?'<button type="button" id="toastb">'+esc(act)+'</button>':'');el.className='on';clearTimeout(toastT);if(act)el.querySelector('#toastb').onclick=async()=>{el.className='';clearTimeout(toastT);try{await fn()}catch(e){console.error(e)}};toastT=setTimeout(()=>{el.className=''},7000)}
function vencList(){const t=todayIso(),lim=addDays(t,3),h=addDays(t,1);const out=[];[t.slice(0,7),addM(t.slice(0,7),1)].filter(k=>KEYS.indexOf(k)>=0).forEach(k=>{const m=month(k);m.model.concat(m.free).forEach(r=>{if(r.tr||r.type==='Entrada'||r.paid||r.cat==='Saldo mês anterior'||!(r.value>0))return;if(r.date>=t&&r.date<=lim)out.push({mk:k,kind:r.kind,id:r.id,name:r.name,date:r.date,value:r.value,hot:r.date<=h});else if(r.date<t&&k===t.slice(0,7))out.push({mk:k,kind:r.kind,id:r.id,name:r.name,date:r.date,value:r.value,hot:true,late:true})})});return out.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name))}
/* 1.2.0: contagem de alterações desde o último backup (por aparelho), data do último backup, janela Exportar e confirmação ao restaurar */
let bkN=0,bkQ=0;const BK_LIM=30;try{bkN=+localStorage.getItem('bkn')||0}catch(e){}
function bkSet(n){bkN=n;try{localStorage.setItem('bkn',String(n))}catch(e){}}
function bkCnt(p,d){if(bkQ)return;if(!/^(entries|purchases|ovr|subs|config)\//.test(p))return;if(p!=='config/main'){const b=shadow[p];if(b===undefined&&d===undefined)return;if(b!==undefined&&d!==undefined&&sk(b)===sk(d))return}bkSet(bkN+1)}
function bkFmt(iso){const d=new Date(iso);if(isNaN(d))return '';return pad2(d.getDate())+'/'+pad2(d.getMonth()+1)+'/'+d.getFullYear()+' às '+pad2(d.getHours())+':'+pad2(d.getMinutes())}
function bkChg(){return bkN===1?'1 alteração desde o último backup':bkN+' alterações desde o último backup'}
function bkInfoHtml(){const t=cfg&&cfg.lastBackup;if(!t||isNaN(Date.parse(t)))return 'Nenhum backup feito ainda';return 'Último: '+esc(bkFmt(t))+'<br>'+esc(bkChg())}
function bkRefresh(){const x=document.getElementById('bkinfo');if(x)x.innerHTML=bkInfoHtml()}
function bkText(){const d=bkDays();if(d==null)return 'Você ainda não fez backup';if(bkN>=BK_LIM)return bkChg();return 'Último backup há '+d+(d===1?' dia':' dias')}
function bkWin(html){const o0=document.getElementById('bkov');if(o0)o0.remove();const o=document.createElement('div');o.id='bkov';o.className='ovl';o.style.zIndex=40;o.innerHTML='<div class="mdl" role="dialog" aria-modal="true" style="width:min(420px,100%)">'+html+'</div>';document.body.appendChild(o);const close=()=>o.remove();o.addEventListener('mousedown',e=>{if(e.target===o)close()});return{o,close}}
function bkExportWin(local){const {o,close}=bkWin('<h3 style="padding-left:0">Exportar</h3><div class="btns" style="flex-direction:column;margin:0"><button type="button" class="btn" data-x="csv">Baixar para Excel (CSV)</button><button type="button" class="btn" data-x="json">Baixar backup (JSON)</button><button type="button" class="btn" data-x="copy">Copiar backup</button></div><div id="bkxm" class="hint" style="margin-top:10px">Exporta todos os meses, compras, cartões e metas.</div><div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-x="close">Fechar</button></div>');
o.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;const x=t.dataset.x,w=o.querySelector('#bkxm');if(x==='close'){close();return}const d=todayIso();try{if(x==='csv'){await dlFile('financas-'+d+'.csv',backupCsv());w.textContent='Arquivo salvo.'}else if(x==='json'){await dlFile('backup-financas-'+d+'.json',JSON.stringify(backupObj()));await markBackup(local);w.textContent='Arquivo salvo.'}else if(x==='copy'){await navigator.clipboard.writeText(JSON.stringify(backupObj()));await markBackup(local);w.textContent='Backup copiado. Cole em um arquivo de texto e guarde.'}}catch(err){w.textContent=(err&&err.code==='declined')?'Download cancelado.':'Não foi possível baixar aqui. Use Copiar backup.'}})}
function bkRestoreWin(b,fname,msgEl){const n=1+(b.icones||[]).length+(b.subs||[]).length+(b.purchases||[]).length+(b.entries||[]).length+Object.keys(b.ovr||{}).length;const {o,close}=bkWin('<h3 style="padding-left:0">Restaurar este backup?</h3><div class="mcell" style="margin:0 0 10px;font-size:13px"><div style="display:flex;justify-content:space-between;gap:10px"><span>Arquivo</span><b style="word-break:break-all;text-align:right">'+esc(fname||'backup.json')+'</b></div><div style="display:flex;justify-content:space-between;gap:10px"><span>Gerado em</span><b>'+esc(b.at?bkFmt(b.at):'não informado')+'</b></div><div style="display:flex;justify-content:space-between;gap:10px"><span>Registros</span><b>'+n+'</b></div></div><div class="warn">Seus dados atuais serão apagados e trocados pelos do arquivo. Isso não pode ser desfeito.'+(!b.subs&&subs.length?' Este backup não tem assinaturas: as '+subs.length+' de agora também saem.':'')+'</div><label style="display:flex;align-items:center;gap:8px;font-size:13px;margin:12px 0"><input type="checkbox" id="bkpre" checked> Baixar um backup dos dados atuais antes de restaurar</label><div id="bkrm" class="hint"></div><div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-x="no">Cancelar</button><button type="button" class="btn pri" data-x="go">Restaurar agora</button></div>');
let busy=false;o.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||busy)return;if(t.dataset.x==='no'){close();return}if(t.dataset.x!=='go')return;const w=o.querySelector('#bkrm');busy=true;t.disabled=true;t.textContent='Restaurando…';w.textContent='Preparando…';try{if(o.querySelector('#bkpre').checked){try{w.textContent='Guardando uma cópia dos dados atuais…';const q=new Date();await dlFile('backup-antes-de-restaurar-'+q.getFullYear()+pad2(q.getMonth()+1)+pad2(q.getDate())+'-'+pad2(q.getHours())+pad2(q.getMinutes())+'.json',JSON.stringify(backupObj()))}catch(e3){w.textContent='Não consegui guardar uma cópia dos dados atuais, então nada foi restaurado. Desmarque a opção para restaurar sem a cópia.';busy=false;t.disabled=false;t.textContent='Restaurar agora';return}}bkQ++;try{await restoreBackup(b,(n,m)=>{w.textContent=n?'Restaurando… '+n+' de '+m:'Restaurando '+m+' registros de uma vez…'})}finally{bkQ--}bkSet(0);close();if(msgEl)msgEl.textContent='Backup restaurado.';toast('Backup restaurado.')}catch(err){w.textContent=err&&err.semCerteza?'A internet caiu antes de o banco confirmar. Quando ela voltar, confira seus dados antes de tentar de novo.':'Não foi possível restaurar. Seus dados continuam como estavam. Confira a internet e tente de novo.';busy=false;t.disabled=false;t.textContent='Restaurar agora'}})}
function bkDays(){const t=cfg&&cfg.lastBackup;return t?Math.floor((Date.now()-Date.parse(t))/864e5):null}
function bkShow(){if(!cfg)return false;const rem=cfg.bkRem||'w';if(rem==='n')return false;const dd=rem==='m'?30:7;const d=bkDays();if(d!=null&&d<dd&&bkN<BK_LIM)return false;const h=cfg.bkHide;if(h&&Date.now()-Date.parse(h)<dd*864e5)return false;return true}
const sbAv=()=>typeof SUBS==='undefined'||!cfg?[]:SUBS.avisos().filter(x=>x.g),sbIt=a=>`<button type="button" class="vi sb" data-as="${esc(a.id)}"><span><b>${esc(a.t)}</b>${esc(a.x)}</span><b>›</b></button>`;
function renderTop(){const L=vencList(),n=L.length,SB=sbAv(),sn=SB.length,sl=sn===1?SB[0].t:sn+' avisos de assinatura',tot=L.reduce((a,x)=>a+x.value,0);
const nl=L.filter(x=>x.late).length,ns=n-nl;const lbl=(nl?nl+' em atraso':'')+(nl&&ns?' · ':'')+(ns?ns+' '+(ns===1?'vence':'vencem')+' em até 3 dias':'');
const list=SB.map(sbIt).join('')+L.map(x=>`<button type="button" class="vi" data-a="vitem" data-id="${esc(x.mk+'|'+x.kind+'|'+x.id)}"><span>${isNr()?vBadge(x.date,x.late):`<i class="dot ${x.hot?'h':''}"></i>`}${esc(x.name)}${isNr()?'':' · '+(x.late?'venceu ':'')+esc(sd(x.date))}</span><b>${money(x.value)}</b></button>`).join('');
const tl=document.querySelector('.tl');if(tl)tl.innerHTML=n||sn?`<div class="vwrap"><button type="button" class="vbtn" data-a="venc" aria-expanded="${vencOpen}">⚠ ${n?lbl+' · '+money(tot):esc(sl)} ${vencOpen?'▴':'▾'}</button>${vencOpen?`<div class="vpan">${list}</div>`:''}</div>`:'';
const bs=bkShow();const d=bkDays();const bt=bkText();
const vb=document.getElementById('vbar');if(vb)vb.innerHTML=(n||sn?`<button type="button" class="vstrip" data-a="venc" aria-expanded="${vencOpen}"><span>${n?`<b>${lbl}</b> · ${money(tot)}`:`<b>${esc(sl)}</b>`}</span><span>${vencOpen?'▴':'▾'}</span></button>${vencOpen?`<div class="vpan vpanm">${list}</div>`:''}`:'')+(bs?`<div class="bkbar"><span>${bt}</span><span><button type="button" data-a="bknow">Fazer agora</button><button type="button" data-a="bkx" aria-label="Dispensar">✕</button></span></div>`:'');
const bp=document.getElementById('bkpill');if(bp)bp.innerHTML=bs?`<span class="bkpill"><span class="bkt">${bt}</span> · <button type="button" data-a="bknow">Fazer agora</button><button type="button" data-a="bkx" aria-label="Dispensar">✕</button></span>`:''}
async function markBackup(local){const now=new Date().toISOString();if(local){local.lastBackup=now;delete local.bkHide}bkQ++;try{await saveCfgPatch(x=>{x.lastBackup=now;delete x.bkHide})}finally{bkQ--}bkSet(0);bkRefresh();try{renderTop()}catch(e){}}
async function backupNow(){const d=todayIso();try{await dlFile('backup-financas-'+d+'.json',JSON.stringify(backupObj()));await markBackup();toast('Backup salvo.')}catch(err){if(err&&err.code==='declined'){toast('Download cancelado.');return}try{await navigator.clipboard.writeText(JSON.stringify(backupObj()));await markBackup();toast('Backup copiado. Cole num arquivo de texto e guarde.')}catch(e2){cfgModal();setTimeout(()=>{const b=document.querySelector('#stab [data-t="5"]');if(b)b.click()},0)}}}
document.addEventListener('click',e=>{if(vencOpen&&!e.target.closest('.vwrap')&&!e.target.closest('#vbar')){vencOpen=false;renderTop()}});

function flActive(){return Object.keys(fl).some(k=>fl[k])}
function flMatch(r){if(fl.q){const q=norm(fl.q);if(!norm(r.name).includes(q)&&!norm(r.why).includes(q))return false}
if(fl.acc){if(r.tr){if(r.tr.from!==fl.acc&&r.tr.to!==fl.acc)return false}else if(bucketOf(r.pay)!==fl.acc)return false}
if(fl.tipo==='sal'&&(r.tr||r.cat!=='Saldo mês anterior'))return false;if(fl.tipo==='in'&&(r.tr||r.type!=='Entrada'))return false;if(fl.tipo==='out'&&(r.tr||r.type!=='Saída'))return false;if(fl.tipo==='tr'&&!r.tr)return false;
if(fl.forma&&(r.tr||!r.pay||r.pay.m!==fl.forma))return false;
if(fl.tag&&!tgHas(r.kind==='free'?tagsOfId(r.id):[],fl.tag))return false;if(fl.cat&&r.cat!==fl.cat)return false;if(fl.card&&r.card!==fl.card)return false;
if(fl.sit==='paid'&&!r.paid)return false;if(fl.sit==='open'&&r.paid)return false;return true}
function flActiveF(){return Object.keys(fl).some(k=>k!=='q'&&fl[k])}
function flSearchHtml(rows){const g=flScope==='all';const on=g&&(fl.q||fl.tag);const cnt=on?(gsData().rows.length+gsData().buys.length):rows.length;const sc=(v,l)=>`<button type="button" class="fc ${flScope===v?'on':''}" data-a="fscope" data-id="${v}">${l}</button>`;
return `<div class="fls"><input id="flq" type="search" autocomplete="off" placeholder="${g?'Buscar em todos os meses: nome, valor ou tag…':'Buscar por nome…'}" value="${esc(fl.q)}"><div class="fscope">${sc('mes','Este mês')}${sc('all','Todos os meses')}</div>${tagCat().length?`<div class="fltg">${tagChipsPanel('fl',fl.tag,g)}</div>`:''}<div class="flf"><span>${g&&!on?'Digite algo ou escolha uma tag':cnt+' '+(on?(cnt===1?'resultado':'resultados'):(cnt===1?'lançamento':'lançamentos'))}</span><button type="button" data-a="flclr">Limpar</button></div></div>`}
function flPanelHtml(m,rows){const ch=(g,v,l)=>`<button type="button" class="fc ${(fl[g]||'')===v?'on':''}" data-a="fl" data-g="${g}" data-id="${esc(v)}">${esc(l)}</button>`;
let en=0,sa=0;rows.forEach(r=>{if(!r.paid||r.cat==='Saldo mês anterior')return;const v=r.value||0;if(r.tr){if(fl.acc){if(r.tr.to===fl.acc)en+=v;if(r.tr.from===fl.acc)sa+=v}}else if(r.type==='Entrada')en+=v;else sa+=v});
const an=fl.acc?bName(fl.acc):'';const fo=fl.forma?' ('+({pix:'Pix',debito:'Débito',dinheiro:'Dinheiro'}[fl.forma])+')':'';
const cats=(cfg.categories||[]).filter(c=>c!=='Pagar fatura'&&c!=='Saldo mês anterior');
const more=flMore||fl.acc||fl.forma||fl.cat||fl.card;
return `<div class="flp">
<div class="fl-l">Tipo</div>${ch('tipo','','Todos')}${ch('tipo','in','Entradas')}${ch('tipo','out','Despesas')}${ch('tipo','sal','Saldo anterior')}${ch('tipo','tr','Transferências')}
<div class="fl-l">Situação</div>${ch('sit','','Todos')}${ch('sit','paid','Pagos')}${ch('sit','open','A pagar')}
<div style="margin-top:8px"><button type="button" class="fc" data-a="flmore">${more?'− Menos filtros':'+ Mais filtros'}</button></div>
${more?`<div class="fl-l">Conta</div>${ch('acc','','Todas')}${bOrder().map(b=>ch('acc',b,bName(b))).join('')}
<div class="fl-l">Forma</div>${ch('forma','','Todas')}${ch('forma','pix','Pix')}${ch('forma','debito','Débito')}${ch('forma','dinheiro','Dinheiro')}
<div class="fl-l">Categoria</div><select data-fs="cat"><option value="">Todas</option>${cats.map(c=>`<option ${fl.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select><div class="fl-l">Cartão</div><select data-fs="card"><option value="">Todos</option>${cfg.cards.map(c=>`<option ${fl.card===c.name?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}
<div class="fsm"><div class="in">Entrou${an?' em '+esc(an):''}<b>${money(en)}</b></div><div class="out">Saiu${an?' de '+esc(an):''}${esc(fo)}<b>${money(sa)}</b></div></div>
<div class="hint" style="margin:4px 0 0">Conta só o que já foi pago.</div>
<div class="flf"><span>${rows.length} ${rows.length===1?'lançamento':'lançamentos'}</span><button type="button" data-a="flclr">Limpar filtros</button></div></div>`}
/* Compras e empréstimos: pesquisa e filtro (nome, situação neste mês, tipo) */
function bfMatch(x,fpd){const p=x.p;if(bf.tag&&!tgHas(p.tags,bf.tag))return false;if(bf.q){const q=norm(bf.q);if(!norm(p.name).includes(q))return false}
if(bf.sit){const ip=!!(x.paid||(fpd&&fpd.has&&(fpd.has(p.card)||(!x.pending&&fpd.cob&&fpd.cob(p)))));if(bf.sit==='paid'&&!ip)return false;if(bf.sit==='open'&&ip)return false}
if(bf.tipo){const n=+p.n||0;if(bf.tipo==='parc'&&!(n>1))return false;if(bf.tipo==='mens'&&n!==0)return false;if(bf.tipo==='vista'&&n!==1)return false}return true}
function bfPanelsHtml(cnt){const ch=(g,v,l)=>`<button type="button" class="fc ${(bf[g]||'')===v?'on':''}" data-a="bf" data-g="${g}" data-id="${esc(v)}">${esc(l)}</button>`;let h='';
const ft=`<div class="flf"><span>${cnt} ${cnt===1?'item':'itens'}</span><button type="button" data-a="bfclr">Limpar</button></div>`;
if(bfOpen)h+=`<div class="fls"><input id="bfq" type="search" autocomplete="off" placeholder="Buscar por nome…" value="${esc(bf.q)}">${tagCat().length?`<div class="fltg">${tagChipsPanel('bf',bf.tag,false)}</div>`:''}${ft}</div>`;
if(bfPan)h+=`<div class="flp"><div class="fl-l">Situação neste mês</div>${ch('sit','','Todas')}${ch('sit','paid','Pagas')}${ch('sit','open','A pagar')}<div class="fl-l">Tipo</div>${ch('tipo','','Todos')}${ch('tipo','parc','Parceladas')}${ch('tipo','mens','Mensais')}${ch('tipo','vista','À vista')}${ft}</div>`;return h}
let _dq=0;document.addEventListener('input',e=>{const t=e.target;if(!t||(t.id!=='bfq'&&t.id!=='flq'))return;const id=t.id;if(id==='bfq')bf.q=t.value;else fl.q=t.value;clearTimeout(_dq);_dq=setTimeout(()=>{const x=document.getElementById(id);const p=x?x.selectionStart:0;render();const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e2){}}},140)});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fs){fl[t.dataset.fs]=t.value;render()}});

async function dupEntry(kind,id){const mk=KEYS[cur];const m0=month(mk);const r=kind==='model'?m0.model.find(x=>x.id===id):m0.free.find(x=>x.id===id);if(!r)return;const src=kind==='free'?entries.find(x=>x.id===id):null;
const t=todayIso();const date=mk===t.slice(0,7)?t:r.date;const nid=uid();
const doc={month:mk,date,name:r.name,type:r.type,cat:r.cat,card:r.card||'',value:r.value,paid:false,ord:Date.now(),link:null,kind:null,pay:r.pay?T(r.pay):null};
if(src&&src.why)doc.why=src.why;if(src&&src.prepay){doc.prepay=true;doc.for=src.for||src.month}
await save('entries/'+nid,doc);toast('Lançamento duplicado em '+sd(date)+' (a pagar).','Desfazer',()=>del('entries/'+nid))}

function contasModal(){const mk=KEYS[cur];const real=mk===todayIso().slice(0,7);let open=null,openAdd=null,showZ=false;
modal('<div id="cb"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';const body=mm.querySelector('#cb');
const paint=()=>{const m=month(mk);const ids=bOrder();const rows=ids.filter(k=>(isNr()&&showZ)||Math.abs(m.acc[k]||0)>0.004);const zero=accsOf().map(a=>a.id).filter(k=>Math.abs(m.acc[k]||0)<=0.004);const tot=ids.reduce((a,k)=>a+(m.acc[k]||0),0);
body.innerHTML=`<h3>Contas</h3><div class="hint" style="margin:-4px 0 6px">Saldo em cada conta ${real?'hoje':'no fim de '+esc(MLONG[ym(mk)[1]-1])} · <b>+</b> soma dinheiro · <b>Conferir</b> acerta o saldo</div>${rows.length?rows.map(k=>`<div class="cr"><span>${isNr()?bankSq(k):aView(k)}</span><b${(m.acc[k]||0)<0?' style="color:#E24B4A"':''}>${money(m.acc[k])}</b>${k==='_none'?'':`<button type="button" class="btn sm2 plusb" aria-label="Adicionar dinheiro" data-ad="${openAdd===k?'':esc(k)}">+</button><button type="button" class="btn sm2" data-ck="${open===k?'':esc(k)}">${open===k?'Fechar':'Conferir'}</button>`}</div>${openAdd===k?`<div class="cbx"><div class="hint" style="margin:0">Quanto entrou nesta conta?</div><input id="ain" inputmode="decimal" placeholder="0,00" autocomplete="off"><div class="hint" style="margin:0 0 6px">Cria uma entrada já paga, com a data de hoje. Dá para desfazer.</div><div class="btns" style="margin:0"><button type="button" class="btn pri sm2" id="aad" data-ao="${esc(k)}" disabled>Adicionar</button><button type="button" class="btn sm2" data-ad="">Cancelar</button></div></div>`:''}${open===k?`<div class="cbx"><div class="hint" style="margin:0">Saldo no banco agora</div><input id="cin" inputmode="decimal" placeholder="0,00" autocomplete="off"><div class="hint" id="cdf" style="margin:0 0 6px">Digite o valor que aparece no seu banco.</div><div class="btns" style="margin:0"><button type="button" class="btn pri sm2" id="caj" data-aj="${esc(k)}" disabled>Ajustar</button><button type="button" class="btn sm2" data-ck="">Deixar</button></div><div class="hint" style="margin:6px 0 0">Ajustar cria um lançamento “Ajuste de saldo” já pago nesta conta, só para o app bater com o banco. Dá para desfazer.</div></div>`:''}`).join(''):'<div class="hint">Nenhuma conta com saldo.</div>'}${zero.length?(isNr()?`<div style="padding:8px 0"><button type="button" class="btn sm2" data-zz="1">${showZ?'Esconder zeradas':'Mostrar zeradas ('+zero.length+')'}</button></div>`:`<div class="hint" style="padding:7px 0;border-top:1px solid var(--bd);margin:0">Sem saldo: ${zero.map(k=>esc(bName(k))).join(', ')}</div>`):''}<div class="cr" style="font-weight:600"><span>Total</span><b>${money(tot)}</b></div>`};
paint();
body.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.zz!=null){showZ=!showZ;paint();return}
if(b.dataset.ad!=null){openAdd=b.dataset.ad||null;if(openAdd)open=null;paint();const i=body.querySelector('#ain');if(i)i.focus()}
else if(b.dataset.ao){const k=b.dataset.ao;const val=num(body.querySelector('#ain').value);if(val==null||val<=0)return;const t=todayIso();const rm=t.slice(0,7);const date=mk===rm?t:(mk<rm?mk+'-'+pad2(new Date(ym(mk)[0],ym(mk)[1],0).getDate()):mk+'-01');const pay=k==='dinheiro'?{m:'dinheiro'}:{a:k};const nid=uid();
await save('entries/'+nid,{month:mk,date,name:'Entrada em '+bName(k),type:'Entrada',cat:'Renda Extra',card:'',value:val,paid:true,ord:Date.now(),link:null,kind:null,pay});
close();toast(money(val)+' somado em '+bName(k)+'.','Desfazer',()=>del('entries/'+nid))}
else if(b.dataset.ck!=null){open=b.dataset.ck||null;if(open)openAdd=null;paint();const i=body.querySelector('#cin');if(i)i.focus()}
else if(b.dataset.aj){const k=b.dataset.aj;const m=month(mk);const val=num(body.querySelector('#cin').value);if(val==null)return;const diff=Math.round((val-(m.acc[k]||0))*100)/100;if(Math.abs(diff)<0.005)return;const inn=diff>0;const t=todayIso();const rm=t.slice(0,7);
const date=mk===rm?t:(mk<rm?mk+'-'+pad2(new Date(ym(mk)[0],ym(mk)[1],0).getDate()):mk+'-01');
const a=accOf(k);const pay=k==='dinheiro'?{m:'dinheiro'}:inn?{a:k}:{m:(a&&a.pix?'pix':'debito'),a:k};const nid=uid();
await save('entries/'+nid,{month:mk,date,name:'Ajuste de saldo',type:inn?'Entrada':'Saída',cat:inn?'Renda Extra':'Despesas Extras',card:'',value:Math.abs(diff),paid:true,ord:Date.now(),link:null,kind:null,pay,why:'Ajuste para bater com o saldo do banco ('+bName(k)+')'});
close();toast('Ajuste de '+money(Math.abs(diff))+' criado em '+bName(k)+'.','Desfazer',()=>del('entries/'+nid))}});
body.addEventListener('input',e=>{if(e.target.id==='ain'){const v=num(e.target.value);body.querySelector('#aad').disabled=!(v!=null&&v>0);return}if(e.target.id!=='cin')return;const k=open;const m=month(mk);const val=num(e.target.value);const dfEl=body.querySelector('#cdf'),btn=body.querySelector('#caj');if(val==null){dfEl.textContent='Digite o valor que aparece no seu banco.';btn.disabled=true;return}const diff=Math.round((val-(m.acc[k]||0))*100)/100;if(Math.abs(diff)<0.005){dfEl.textContent='Bate certinho com o app.';btn.disabled=true}else{dfEl.textContent=diff>0?'O app tem '+money(diff)+' a menos que o banco.':'O app tem '+money(-diff)+' a mais que o banco.';btn.disabled=false}})})}

function fmtC(v,c){return c&&!hideV?('R$ '+Math.round(v).toLocaleString('pt-BR')):money(v)}
function compModal(){const yrs=[...new Set(KEYS.map(k=>ym(k)[0]))];const cy=ym(KEYS[cur])[0];
const st={mode:'prev',sel:[cur>0?KEYS[cur-1]:null,KEYS[cur]].filter(Boolean),years:[cy-1,cy].filter(y=>yrs.includes(y))};if(st.years.length<2){const o=yrs.find(y=>y!==cy);st.years=o?[cy,o].sort():[cy]}
modal('<div id="cp"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';mm.querySelector('.mdl').style.width='min(640px,100%)';const body=mm.querySelector('#cp');
const lab=(k,multi)=>MN[ym(k)[1]-1]+(multi?'/'+String(ym(k)[0]).slice(2):'');
const cols=()=>{if(st.mode==='prev'){const ks=(cur>0?[KEYS[cur-1]]:[]).concat([KEYS[cur]]);const mu=new Set(ks.map(k=>ym(k)[0])).size>1;return ks.map(k=>({lab:lab(k,mu),ms:[k]}))}
if(st.mode==='months'){const ks=KEYS.filter(k=>st.sel.includes(k));const mu=new Set(ks.map(k=>ym(k)[0])).size>1;return ks.map(k=>({lab:lab(k,mu),ms:[k]}))}
return st.years.slice().sort().map(y=>({lab:String(y),ms:KEYS.filter(k=>ym(k)[0]===y)}))};
const agg=c=>{const mm2=c.ms.map(month);const sum=f=>mm2.reduce((a,x)=>a+f(x),0);return{rr:sum(x=>chVal('rr',x)),re:sum(x=>chVal('re',x)),dr:sum(x=>chVal('dr',x)),de:sum(x=>chVal('de',x)),td:sum(x=>x.out),rest:mm2.length?mm2[mm2.length-1].restante:0,n:mm2.length,empty:mm2.every(x=>x.out+x.inn===0)}};
const ROWS=[['rr','Renda recorrente',1],['re','Renda extra',1],['dr','Despesas recorrentes',0],['de','Despesas extras',0],['td','Total de despesas',0],['rest',null,1]];
const paint=()=>{const cs=cols();const ag=cs.map(agg);const compact=cs.length>3;
const seg=[['prev','Mês anterior'],['months','Meses'],['year','Ano']].map(x=>`<button type="button" data-cm="${x[0]}" class="${st.mode===x[0]?'on':''}">${x[1]}</button>`).join('');
let pick='';if(st.mode==='months'){const mu=new Set(KEYS.map(k=>ym(k)[0])).size>1;pick=`<div class="hint" style="margin:8px 0 4px">Escolha até 6 meses</div><div class="pmrow">${KEYS.map(k=>`<button type="button" data-cmk="${k}" class="${st.sel.includes(k)?'on':''}">${lab(k,mu)}</button>`).join('')}</div>`}
else if(st.mode==='year'){pick=`<div class="hint" style="margin:8px 0 4px">Escolha até 3 anos</div><div class="pmrow">${yrs.map(y=>`<button type="button" data-cmy="${y}" class="${st.years.includes(y)?'on':''}">${y}</button>`).join('')}</div>`}
let tb;if(!cs.length||(cs.length<2&&st.mode!=='prev')){tb='<div class="hint" style="margin-top:10px">Escolha pelo menos 2 para comparar.</div>'}else{
const hd='<tr><th></th>'+cs.map(c=>`<th>${esc(c.lab)}</th>`).join('')+'</tr>';
const body2=ROWS.map(r=>{const name=r[0]==='rest'?(st.mode==='year'?'Restante no fim do período':'Restante do mês'):r[1];const tds=ag.map((a,i)=>{if(a.empty)return '<td class="hint">—</td>';const v=a[r[0]];let d='';let j=i-1;while(j>=0&&ag[j].empty)j--;if(j>=0){const df=v-ag[j][r[0]];if(Math.abs(df)>=0.005){const good=(df>0)===!!r[2];d=`<small class="${good?'g':'r'}">${df>0?'▲':'▼'} ${fmtC(Math.abs(df),compact)}</small>`}}return `<td>${fmtC(v,compact)}${d}</td>`}).join('');return `<tr class="${r[0]==='rest'?'tt':''}"><td>${name}</td>${tds}</tr>`}).join('');
const nm=st.mode==='year'?'<tr><td class="hint" style="font-size:11px">Meses no período</td>'+ag.map(a=>`<td class="hint" style="font-size:11px">${a.n}</td>`).join('')+'</tr>':'';
const emp=cs.filter((c,i)=>ag[i].empty).map(c=>c.lab);
tb=`<div style="overflow-x:auto;margin-top:8px"><table class="cmp">${hd}${body2}${nm}</table></div>${emp.length?`<div class="hint" style="margin:6px 0 0">Sem lançamentos pagos em: ${emp.map(esc).join(', ')} (ficam com “—”).</div>`:''}<div class="hint" style="margin:6px 0 0">A diferença é em relação à coluna anterior com lançamentos. Verde = melhorou; vermelho = piorou.</div>`}
body.innerHTML=`<h3>Comparar</h3><div class="stab" id="cseg" style="display:flex">${seg}</div>${pick}${st.mode==='prev'&&cur===0?'<div class="hint" style="margin-top:8px">Este é o primeiro mês do calendário; não há mês anterior.</div>':''}${tb}`};
paint();
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.cm){st.mode=b.dataset.cm;paint()}
else if(b.dataset.cmk){const k=b.dataset.cmk;if(st.sel.includes(k))st.sel=st.sel.filter(x=>x!==k);else if(st.sel.length<6)st.sel=st.sel.concat([k]);paint()}
else if(b.dataset.cmy){const y=+b.dataset.cmy;if(st.years.includes(y)){if(st.years.length>1)st.years=st.years.filter(x=>x!==y)}else if(st.years.length<3)st.years=st.years.concat([y]);paint()}})})}

function projData(){const out=[],asm={},miss={};let base=0;for(let i=cur;i<Math.min(KEYS.length,cur+6);i++){const k=KEYS[i];const m=month(k);const sr=m.model.find(x=>x.cat==='Saldo mês anterior');const srv=sr?(sr.value||0):0;
let net=m.inn+m.fe-(sr&&!sr.paid?srv:0)-m.out-m.fs;
m.model.forEach((r,idx)=>{if(r.cat==='Saldo mês anterior'||r.card||r.value!=null||r.ended)return;let v=null;for(let j=i-1;j>=0&&v==null;j--){const o=ovr[KEYS[j]+'-'+idx];if(o&&o.value!=null)v=o.value}if(v){net+=r.type==='Entrada'?v:-v;asm[r.name]=v}else miss[r.name]=1});
if(i===cur)base=srv;base=Math.round((base+net)*100)/100;out.push({k,v:base})}return{out,asm,miss:Object.keys(miss)}}
function projModal(tab0){const D=projData();const out=D.out;
modal('<div id="pj"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';mm.querySelector('.mdl').style.width='min(640px,100%)';const body=mm.querySelector('#pj');const mesesH=()=>{
const vals=out.map(x=>x.v);const n=vals.length;const W=Math.max(280,Math.round(mm.querySelector('.mdl').clientWidth-36)),H=160;const mx=Math.max(0,...vals),mn=Math.min(0,...vals);const top=14,bot=H-28;const kk=(bot-top)/((mx-mn)||1);const zero=top+mx*kk;const y=v=>zero-v*kk;const bw=Math.min(36,W/n*.6);const cx=i=>(i+.5)*W/n;
const multi=new Set(out.map(x=>ym(x.k)[0])).size>1;const lab=k=>MN[ym(k)[1]-1]+(multi?'/'+String(ym(k)[0]).slice(2):'');
const bars=out.map((x,i)=>{const yy=y(x.v),h=Math.max(Math.abs(yy-zero),2);return `<rect x="${cx(i)-bw/2}" y="${x.v>=0?yy:zero}" width="${bw}" height="${h}" rx="4" fill="${x.v<0?'#E24B4A':'var(--ac)'}" opacity="${x.v<0?1:.35}"/><text x="${cx(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".65">${lab(x.k)}</text>`}).join('');
const pts=out.map((x,i)=>[cx(i),y(x.v)]);const line=n>1?`<polyline fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(p=>p.join(',')).join(' ')}"/>`:'';const dots=pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${vals[i]<0?5:3.5}" fill="${vals[i]<0?'#E24B4A':'var(--ac)'}"/>`).join('');
const mi=vals.indexOf(Math.min(...vals));const rows=out.map((x,i)=>`<div class="pjr"><span>${esc(MLONG[ym(x.k)[1]-1])}${n>=3&&i===mi?` <span class="chip" style="background:${x.v<0?'#FCEBEB':'var(--soft)'};color:${x.v<0?'#791F1F':'var(--tx2)'}">mais apertado</span>`:''}</span><b${x.v<0?' style="color:#E24B4A"':''}>${money(x.v)}</b></div>`).join('');
const as=Object.keys(D.asm);const ms2=D.miss;
return `<div class="hint" style="margin:-4px 0 6px">Restante previsto ${n>1?'nos próximos '+n+' meses':'neste mês'}, a partir de ${esc(MLONG[ym(out[0].k)[1]-1])}</div><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Gráfico da projeção"><line x1="4" y1="${zero}" x2="${W-4}" y2="${zero}" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>${bars}${line}${dots}</svg>${rows}
<div class="hint" style="margin:8px 0 0">Considera tudo que já está lançado (pago ou não): faturas, parcelas e contas fixas. O que ainda não foi lançado em meses futuros não entra.</div>${as.length?`<div class="hint" style="margin:4px 0 0">Estimado: ${as.map(k=>esc(k)+' em '+money(D.asm[k])+' (último valor preenchido)').join('; ')}.</div>`:''}${ms2.length?`<div class="warn" style="margin:8px 0 0">Sem valor, ficaram de fora da conta: ${ms2.map(esc).join(', ')}. Preencha para a projeção ficar mais perto da realidade.</div>`:''}`};
const st={tab:tab0||0,dsel:0,ms:0,mode:'v',card:((cfg.cards||[])[0]||{}).name||'',n:3,v:'',d:(()=>{const td=todayIso();return td.slice(0,7)===KEYS[cur]?td:KEYS[cur]+'-01'})()};
const esUp=()=>pjEseUp(body,st);
const paint=()=>{const T=st.tab;const inner=T===0?mesesH():T===1?pjSaldo():T===2?pjDias(st):T===3?pjMaiores(st):pjEse(st);
body.innerHTML=`<h3>Projeção</h3>${T?`<div class="hint" style="margin:-4px 0 0">${esc(MLONG[ym(KEYS[cur])[1]-1])} ${ym(KEYS[cur])[0]}</div>`:''}<div class="stab pjt" role="tablist" style="display:flex;margin:8px 0 12px">${PJT.map((t,i)=>`<button type="button" role="tab" data-pt="${i}" aria-selected="${T===i}" class="${T===i?'on':''}" style="flex:1 1 auto">${t}</button>`).join('')}</div>${inner}`;if(T===4)esUp()};
paint();
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.pt!=null){st.tab=+b.dataset.pt;paint()}else if(b.dataset.dd){st.dsel=+b.dataset.dd;paint()}else if(b.dataset.ms!=null){st.ms=+b.dataset.ms;paint()}else if(b.dataset.em){st.mode=b.dataset.em;esUp()}else if(b.dataset.ec){st.card=b.dataset.ec;st.fat=null;st.mode='c';paint()}else if(b.dataset.en){st.n=+b.dataset.en;st.mode='c';paint()}else if(b.dataset.ef){st.fat=b.dataset.ef;st.mode='c';paint()}else if(b.dataset.esx!=null){st.mais=!st.mais;paint()}else if(b.dataset.esl!=null){close();eseLancar(st)}});
body.addEventListener('input',e=>{if(e.target.id==='esv'){st.v=e.target.value;esUp()}else if(e.target.id==='esd'&&e.target.value){st.d=e.target.value;st.fat=null;esUp()}})})}

/* ===== 1.4.0 — Projeção em abas (Saldo, Por dia, Maiores, E se…?) e Resumo do ano. Só leitura: nada aqui salva dados. ===== */
const PJT=['Meses','Saldo','Por dia','Maiores','E se…?'];
const kfmt=v=>hideV?'':(Math.abs(v)>=1000?(Math.round(v/100)/10).toString().replace('.',',')+' mil':String(Math.round(v)));
function catColor(c){const ch=chartOf();const cc=k=>((ch.find(x=>x.k===k)||{}).color);const M={'Despesas Recorrentes':cc('dr'),'Despesas Extras':cc('de'),'Renda Recorrente':cc('rr'),'Renda Extra':cc('re')};if(M[c])return M[c];const PAL=['#378ADD','#7F77DD','#1D9E75','#D4537E','#E6B800','#8A5A2B','#5B7A99','#B25FAC'];const i=Math.max(0,((cfg&&cfg.categories)||[]).indexOf(c));return PAL[i%PAL.length]}
const pjKpi=(l,v,s,c)=>`<div class="pjk"><div class="hint">${l}</div><b${c?` style="color:${c}"`:''}>${v}</b>${s?`<div class="hint">${s}</div>`:''}</div>`;
const pjDay=x=>+String(x.date||'').slice(8,10)||1;
const pjDim=mk=>{const[y,m]=ym(mk);return new Date(y,m,0).getDate()};
/* lançamentos do mês (exceto transferências e saldo anterior), com o estado: paid / pend */
function pjRows(m){const r=[];m.model.concat(m.free).forEach(x=>{if(x.tr||x.cat==='Saldo mês anterior')return;const v=x.value||0;if(!v)return;if(x.paid)r.push({...x,v,st:'paid'});else if(!(x.late&&x.late.on&&x.late.paidAt))r.push({...x,v,st:'pend'})});m.late.forEach(x=>{const v=x.value||0;if(v)r.push({...x,v,st:x.paid?'paid':'pend',isLate:true})});return r}
const pjOut=(m,fat)=>pjRows(m).filter(x=>x.type!=='Entrada'&&!x.isLate&&(x.kind!=='free'||!x.pre)&&(fat||!(x.kind==='model'&&x.card)));
/* eventos que mexem no saldo (inclui o saldo do mês anterior): base do gráfico e da previsão */
function pjCalc(){const mk=KEYS[cur],m=month(mk),[Y,M]=ym(mk),dim=pjDim(mk),td=todayIso(),inM=td.slice(0,7)===mk,past=td.slice(0,7)>mk,tdd=inM?+td.slice(8,10):0,cut=inM?tdd:past?dim:0;const ev=[];
const add=(x,paid,dd)=>{const v=x.value||0;if(!v)return;const d=Math.min(dd||pjDay(x),dim);ev.push({n:x.name,s:x.type==='Entrada'?1:-1,v,paid,d,eff:inM?(paid?Math.min(d,tdd):Math.max(d,tdd)):d,od:!paid&&inM&&d<tdd})};
m.model.concat(m.free).forEach(x=>{if(x.tr)return;if(x.paid)add(x,true);else if(!(x.late&&x.late.on&&x.late.paidAt))add(x,false)});m.late.forEach(x=>add(x,!!x.paid));
m.items.forEach(x=>{if(x.pending&&x.value>0)add({name:x.p.name,value:x.value,type:'Saída'},false,+String(x.p.date||'').slice(8,10)||1)});
ev.sort((a,b)=>a.eff-b.eff||(b.paid-a.paid)||a.d-b.d);const pe=ev.filter(e=>!e.paid);
let bal=0,balPaid=0,pi=0,po=0;const A=[];const rest=[];
ev.forEach(e=>{bal+=e.s*e.v;if(e.paid)balPaid+=e.s*e.v;else if(e.s>0)pi+=e.v;else po+=e.v;
if(e.paid&&e.eff<=cut){const l=A[A.length-1];if(l&&l[0]===e.eff)l[1]=bal;else A.push([e.eff,bal])}else rest.push([e.eff,bal])});
const anchor=inM?[tdd,A.length?A[A.length-1][1]:0]:(A.length?A[A.length-1].slice():[1,0]);if(inM&&A.length&&A[A.length-1][0]<tdd)A.push(anchor.slice());
const B=[anchor];rest.forEach(p=>{const l=B[B.length-1];if(l[0]===p[0])l[1]=p[1];else B.push(p)});
if((pe.length||inM||!past)&&B[B.length-1][0]<dim)B.push([dim,bal]);
return{mk,m,Y,M,dim,td,inM,tdd,ev,pe,A,B,balPaid:Math.round(balPaid*100)/100,fin:Math.round(bal*100)/100,pi,po}}
function pjSaldo(){const C=pjCalc();if(!C.ev.length)return '<div class="hint">Ainda não há lançamentos neste mês.</div>';
const{A,B,dim,inM,tdd,pe,M}=C;const W=540,H=170,L=44;const X=d=>L+(d-1)/Math.max(1,dim-1)*(W-L-24);
const all=A.concat(B);const vals=all.map(p=>p[1]);let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo){hi+=1;lo-=1}const pad=(hi-lo)*.12;const y0=lo-pad,y1=hi+pad;const Y=v=>H-22-(v-y0)/(y1-y0)*(H-46);
const path=P=>P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
const last=B.length>1||!A.length?B[B.length-1]:A[A.length-1];
const imin=vals.indexOf(lo),imax=vals.indexOf(hi);const dmin=all[imin][0],dmax=all[imax][0];
const svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Linha do saldo do mês" style="height:auto"><line x1="${L}" x2="${W-16}" y1="${Y(hi)}" y2="${Y(hi)}" stroke="currentColor" opacity=".15" stroke-dasharray="3 4"/><line x1="${L}" x2="${W-16}" y1="${Y(lo)}" y2="${Y(lo)}" stroke="currentColor" opacity=".15" stroke-dasharray="3 4"/>${lo<0&&hi>0?`<line x1="${L}" x2="${W-16}" y1="${Y(0)}" y2="${Y(0)}" stroke="#E24B4A" opacity=".5" stroke-dasharray="3 3"/>`:''}${B.length>1?`<path d="${path(B)}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-dasharray="5 5" opacity=".6"/>`:''}${A.length>1?`<path d="${path(A)}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round"/>`:''}${A.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.2" fill="var(--card)" stroke="var(--ac)" stroke-width="2"/>`).join('')}<circle cx="${X(last[0]).toFixed(1)}" cy="${Y(last[1]).toFixed(1)}" r="6" fill="var(--ac)"/>${hideV?'':`<text x="${(X(last[0])-9).toFixed(1)}" y="${(Y(last[1])-11).toFixed(1)}" font-size="11" font-weight="700" text-anchor="end" fill="currentColor">${esc(money(last[1]))}</text>`}${inM?`<line x1="${X(tdd)}" x2="${X(tdd)}" y1="8" y2="${H-22}" stroke="#E24B4A" stroke-width="1.5"/><text x="${X(tdd)+4}" y="16" font-size="10" fill="#E24B4A">hoje</text>`:''}${[1,5,10,15,20,25,dim].filter((d,i,a)=>a.indexOf(d)===i&&(d===dim||dim-d>=3)).map(d=>`<text x="${X(d)-(d>9?6:3)}" y="${H-6}" font-size="10" fill="currentColor" opacity=".6">${d}</text>`).join('')}<text x="2" y="${Y(hi)+3}" font-size="9" fill="currentColor" opacity=".6">${kfmt(hi)}</text><text x="2" y="${Y(lo)+3}" font-size="9" fill="currentColor" opacity=".6">${kfmt(lo)}</text></svg>`;
const pend=pe.length>0;const hero=`<div class="pjh"><div style="font-size:12px;opacity:.85">${pend?'Previsto para':'Saldo em'} ${dim} de ${esc(MLONG[M-1].toLowerCase())}</div><b>${money(C.fin)}</b><div style="font-size:12px;opacity:.9;margin-top:2px">${inM?'Restante hoje':'Restante já realizado'} ${money(C.balPaid)}${C.pi?` + ${money(C.pi)} a receber`:''}${C.po?` − ${money(C.po)} a pagar`:''}</div></div>`;
const mn=pjKpi('Menor saldo do mês',money(lo),'dia '+dmin),mx=pjKpi('Maior saldo do mês',money(hi),'dia '+dmax);
const rows=pe.slice(0,8).map(e=>`<div class="pjr"><span>${e.d} ${MN[M-1]} · ${esc(e.n)}${e.od?' <span class="chip" style="background:#FCEBEB;color:#791F1F">atrasado</span>':''}</span><b style="color:${e.s>0?'var(--pos)':'var(--neg)'}">${e.s>0?'+':'−'} ${money(e.v)}</b></div>`).join('')+(pe.length>8?`<div class="hint" style="margin:4px 0 0">+ ${pe.length-8} outros lançamentos previstos</div>`:'');
return hero+svg+`<div class="hint" style="margin:2px 0 10px">Linha cheia: o que já foi pago. Tracejada: o que ainda está previsto. O ponto final <b>se atualiza sozinho</b> quando você lança uma conta ou compra nova.</div><div class="pjg">${mn}${mx}</div>`+(pend?`<div class="hint" style="margin:0 0 4px;font-weight:600">Ainda previsto neste mês</div>${rows}`:'<div class="hint">Nada mais previsto neste mês: tudo já foi pago.</div>')+'<div class="hint" style="margin:8px 0 0">Conta só o que já está lançado. Contas sem valor ficam de fora.</div>'}
function pjDias(st){const mk=KEYS[cur],m=month(mk),dim=pjDim(mk),[,M]=ym(mk);const D=Array.from({length:dim+1},()=>[]);
pjOut(m,false).forEach(x=>D[Math.min(pjDay(x),dim)].push({n:x.name,v:x.v,c:x.card||''}));
m.items.forEach(x=>{if(x.pending||x.kind==='prepaid'||x.kind==='payoff')return;const v=x.value||0;if(v<=0)return;D[Math.min(+String(x.p.date||'').slice(8,10)||1,dim)].push({n:x.p.name,v,c:x.p.card||'',p:x.n>1?x.k+'/'+x.n:''})});
const tot=D.map(a=>a.reduce((s,x)=>s+x.v,0));const total=tot.reduce((a,b)=>a+b,0);if(!total)return '<div class="hint">Nenhum gasto neste mês ainda.</div>';
const mxv=Math.max(...tot);const best=tot.indexOf(mxv);const sel=st.dsel&&tot[st.dsel]>0?st.dsel:best;const td=todayIso();const inM=td.slice(0,7)===mk,tdd=inM?+td.slice(8,10):0;
const VISTA='#E08A3C';const used={};
const bars=[...Array(dim)].map((_,i)=>{const d=i+1;const g={};D[d].forEach(x=>{const c=x.c?colorOf(x.c):VISTA;g[c]=(g[c]||0)+x.v;used[c]=x.c||'À vista'});
const seg=Object.keys(g).map(c=>`<i style="height:${Math.max(Math.round(g[c]/mxv*92),3)}px;background:${esc(c)}"></i>`).join('')||'<i style="height:2px;background:var(--bd)"></i>';
return `<button type="button" class="dcol${sel===d?' on':''}" data-dd="${d}" aria-label="Dia ${d}: ${esc(money(tot[d]))}" style="opacity:${inM&&d>tdd?.5:1}"${tot[d]?'':' tabindex="-1"'}><span class="ds">${seg}</span><em>${[1,5,10,15,20,25,dim].includes(d)&&(d===dim||dim-d>=3)?d:''}</em></button>`}).join('');
const leg='<div class="pjl">'+Object.keys(used).map(c=>`<span><i style="background:${esc(c)}"></i>${esc(used[c])}</span>`).join('')+'</div>';
const det=D[sel].slice().sort((a,b)=>b.v-a.v).map(x=>`<div class="pjr"><span>${esc(x.n)}${x.c?' '+cardTag(x.c):''}${x.p?` <span class="hint" style="margin:0">${x.p}</span>`:''}</span><b>${money(x.v)}</b></div>`).join('');
return `<div class="dbars">${bars}</div>${leg}<div class="pjg">${pjKpi('Média por dia',money(total/dim),money(total)+' em '+dim+' dias')}${pjKpi('Dia que mais gastou',best+' '+MN[M-1],money(mxv))}</div><div style="border-top:1px solid var(--bd);padding-top:6px"><div class="hint" style="margin:0;font-weight:600">${sel} ${MN[M-1]} · ${money(tot[sel])}</div>${det}<div class="hint" style="margin:6px 0 0">Toque num dia para ver o que foi gasto nele. Compras no cartão entram pela parcela do mês.</div></div>`}
function pjMaiores(st){const mk=KEYS[cur],m=month(mk);const sub=st.ms||0;const out=pjOut(m,true);let rows=[];
if(sub===0)rows=out.slice().sort((a,b)=>b.v-a.v).slice(0,5).map(x=>({n:esc(x.name),h:x.card?'Cartão · fatura':esc(x.cat),v:x.v,c:x.card?colorOf(x.card):catColor(x.cat)}));
else if(sub===1){const g={};out.forEach(x=>{g[x.cat]=(g[x.cat]||0)+x.v});rows=Object.keys(g).sort((a,b)=>g[b]-g[a]).map(c=>({n:esc(c),h:'',v:g[c],c:catColor(c)}))}
else rows=m.cards.filter(c=>c.fatura>0).sort((a,b)=>b.fatura-a.fatura).map(c=>({n:esc(c.name),h:'fatura do mês',v:c.fatura,c:colorOf(c.name)}));
const mx=Math.max(1,...rows.map(r=>r.v));const tabs='<div class="pmrow" style="margin:0 0 12px">'+['Lançamentos','Categorias','Cartões'].map((t,i)=>`<button type="button" data-ms="${i}" class="${sub===i?'on':''}">${t}</button>`).join('')+'</div>';
return tabs+(rows.length?rows.map((r,i)=>`<div style="margin:0 0 12px"><div class="pjr" style="padding:0"><span>${sub===0?`<b>${i+1}.</b> `:''}${r.n} <span class="hint" style="margin:0 0 0 6px">${r.h}</span></span><b>${money(r.v)}</b></div><div class="pjb"><div style="width:${Math.max(2,r.v/mx*100).toFixed(0)}%;background:${esc(r.c)}"></div></div></div>`).join(''):'<div class="hint">Nenhum gasto neste mês ainda.</div>')+'<div class="hint" style="margin:0">As cores seguem a categoria ou o cartão, como no resto do app. Compras parceladas entram pela parcela do mês.</div>'}
const PJN=[1,2,3,4,5,6,10,12];
let pjEse,pjEseUp,eseLancar;/* a aba "E se…?" fica em ese.js */
/* ===== Resumo do ano (aberto pelo menu do mês) ===== */
function yrData(y){const ks=KEYS.filter(k=>ym(k)[0]===y);const rows=[],cats={},cards={};let te=0,ts=0;
ks.forEach(k=>{const m=month(k);rows.push({k,e:m.inn,s:m.out});te+=m.inn;ts+=m.out;
m.model.concat(m.free).forEach(x=>{if(x.tr||!x.paid||x.type==='Entrada'||x.cat==='Saldo mês anterior')return;cats[x.cat]=(cats[x.cat]||0)+(x.value||0)});
m.late.forEach(x=>{if(x.paid)cats[x.cat]=(cats[x.cat]||0)+x.value});
m.cards.forEach(c=>{if(c.fatura)cards[c.name]=(cards[c.name]||0)+c.fatura})});
const act=rows.filter(r=>r.e||r.s).length;return{y,rows,te,ts,cats,cards,act,has:act>0}}
function yearModal(y0){const years=[...new Set(KEYS.map(k=>ym(k)[0]))].sort();let y=years.includes(y0)?y0:ym(KEYS[cur])[0];let tab=0;
modal('<div id="yr"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';mm.querySelector('.mdl').style.width='min(700px,100%)';const body=mm.querySelector('#yr');
const fm=v=>{if(hideV)return 'R$ ••••';const x=Math.round(v)||0;return (x<0?'−':'')+'R$ '+Math.abs(x).toLocaleString('pt-BR')};
const dl=(a,b,goodUp,pv)=>{if(!pv||!pv.has||!(Math.abs(b)>0.004))return '';const p=Math.round((a-b)/Math.abs(b)*100);if(p===0)return `<span class="ydl">= igual a ${pv.y}</span>`;const good=(p>0)===goodUp;return `<span class="ydl" style="color:${good?'var(--pos)':'var(--neg)'}">${p>0?'▲':'▼'} ${Math.abs(p)}% vs ${pv.y}</span>`};
const paint=()=>{const D=yrData(y),P=years.includes(y-1)?yrData(y-1):null;const sob=D.te-D.ts,psob=P?P.te-P.ts:0;const avg=D.act?sob/D.act:0,pavg=P&&P.act?psob/P.act:0;
const kp=(l,v,d,c)=>`<div class="pjk"><div class="hint">${l}</div><b${c?` style="color:${c}"`:''}>${v}</b>${d?`<div>${d}</div>`:''}</div>`;
const k=`<div class="yk">${kp('Entrou no ano',fm(D.te),dl(D.te,P?P.te:0,true,P))}${kp('Saiu no ano',fm(D.ts),dl(D.ts,P?P.ts:0,false,P))}${kp('Sobrou',fm(sob),dl(sob,psob,true,P),sob<0?'var(--neg)':'var(--pos)')}${kp('Sobra média por mês',fm(avg),dl(avg,pavg,true,P&&P.act?P:null))}${(()=>{const q=dsYear(y);return kp('Descontos conseguidos',q.tot>0?fm(q.tot):'—',q.L.length?q.L.length+(q.L.length===1?' pagamento':' pagamentos'):'','var(--pos)')})()}</div>`;
const tabs=`<div class="stab" style="margin:10px 0 12px;display:flex">${['Mês a mês','Categorias','Cartões','Descontos'].map((t,i)=>`<button type="button" data-yt="${i}" class="${tab===i?'on':''}" style="flex:1">${t}</button>`).join('')}</div>`;
let c='';
if(!D.has)c='<div class="hint">Ainda não há lançamentos pagos em '+y+'.</div>';
else if(tab===0){const R=D.rows;const mx=Math.max(1,...R.map(r=>Math.max(r.e,r.s)));const W=560,H=150,gw=(W-30)/R.length;
const bars=R.map((r,i)=>{const cx=24+i*gw+gw/2,bw=Math.max(2,Math.min(26,gw/2-4)),he=r.e/mx*100,hs=r.s/mx*100;return `<rect x="${(cx-bw-1).toFixed(0)}" y="${(H-24-he).toFixed(0)}" width="${bw.toFixed(0)}" height="${he.toFixed(0)}" rx="3" fill="var(--ac)" opacity=".4"/><rect x="${(cx+1).toFixed(0)}" y="${(H-24-hs).toFixed(0)}" width="${bw.toFixed(0)}" height="${hs.toFixed(0)}" rx="3" fill="#E08A3C"/><text x="${cx.toFixed(0)}" y="${H-8}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".6">${MN[ym(r.k)[1]-1]}</text>`}).join('');
const ch=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Entrou e saiu por mês" style="height:auto">${bars}</svg><div class="pjl" style="margin:0 0 10px"><span><i style="background:var(--ac);opacity:.45"></i>Entrou</span><span><i style="background:#E08A3C"></i>Saiu</span></div>`;
let acc=0;const trs=R.map(r=>{acc+=r.e-r.s;const on=r.e||r.s;return `<tr><td>${MN[ym(r.k)[1]-1]}</td><td>${on?fm(r.e):'—'}</td><td>${on?fm(r.s):'—'}</td><td style="color:${r.e-r.s<0?'var(--neg)':'var(--pos)'}"><b>${on?fm(r.e-r.s):'—'}</b></td><td>${fm(acc)}</td></tr>`}).join('');
const tbl=`<table class="yt"><tr class="hint"><td></td><td>Entrou</td><td>Saiu</td><td>Sobrou</td><td>Acumulado</td></tr>${trs}<tr class="ytt"><td>Ano</td><td>${fm(D.te)}</td><td>${fm(D.ts)}</td><td>${fm(sob)}</td><td></td></tr></table>`;
const cards=R.map(r=>{const on=r.e||r.s;const pw=r.e>0?Math.min(100,r.s/r.e*100):(r.s?100:0);return `<div class="ym"><div class="pjr" style="padding:0"><b>${MN[ym(r.k)[1]-1]}</b><span class="hint" style="margin:0">${on?`entrou ${fm(r.e)} · saiu ${fm(r.s)}`:'sem lançamentos pagos'}</span><b style="color:${r.e-r.s<0?'var(--neg)':'var(--pos)'}">${on?(r.e-r.s>=0?'+':'−')+fm(Math.abs(r.e-r.s)):''}</b></div><div class="pjb" style="height:6px;margin-top:5px"><div style="width:${pw.toFixed(0)}%;background:#E08A3C;height:6px"></div></div></div>`}).join('');
const act=R.filter(r=>r.e||r.s);const best=act.slice().sort((a,b)=>(b.e-b.s)-(a.e-a.s))[0],worst=act.slice().sort((a,b)=>(a.e-a.s)-(b.e-b.s))[0],cost=act.slice().sort((a,b)=>b.s-a.s)[0];
const nm=r=>MN[ym(r.k)[1]-1];const hl=`<div class="yhl"><span class="chip">Melhor mês: ${nm(best)} (${best.e-best.s<0?'−':'+'}${fm(Math.abs(best.e-best.s))})</span><span class="chip">Mais apertado: ${nm(worst)} (${worst.e-worst.s<0?'−':'+'}${fm(Math.abs(worst.e-worst.s))})</span><span class="chip">Mais caro: ${nm(cost)} (${fm(cost.s)})</span></div>`;
c=ch+tbl+cards+hl}
else if(tab===3){c=dsList(y,fm)}
else{const src=tab===1?D.cats:D.cards,psrc=P?(tab===1?P.cats:P.cards):null;const names=Object.keys(src).filter(n=>src[n]>0).sort((a,b)=>src[b]-src[a]);const tot=names.reduce((s,n)=>s+src[n],0)||1;const mx=src[names[0]]||1;
c=names.length?names.map(n=>{const col=tab===1?catColor(n):colorOf(n);const d=psrc&&P.has?dl(src[n],psrc[n]||0,false,psrc[n]?P:null):'';return `<div style="margin:0 0 12px"><div class="pjr" style="padding:0;gap:8px"><span>${tab===1?esc(n):cardTag(n)}</span><span><b>${fm(src[n])}</b>${tab===1?` <span class="hint" style="margin:0 0 0 4px">${Math.round(src[n]/tot*100)}%</span>`:''} ${d}</span></div><div class="pjb"><div style="width:${Math.max(2,src[n]/mx*100).toFixed(0)}%;background:${esc(col)}"></div></div></div>`}).join('')+`<div class="hint" style="margin:0">${tab===1?'Soma das saídas pagas no ano por categoria, da maior para a menor.':'Soma das faturas de cada cartão no ano.'}</div>`+(P&&P.has?'':`<div class="hint" style="margin:6px 0 0">A comparação com ${y-1} só aparece quando o app tem meses desse ano.</div>`):'<div class="hint">Nada para mostrar neste ano.</div>'}
body.innerHTML=`<h3>Resumo de ${y}</h3><div class="yhd"><div class="hint" style="margin:0">Entrou, saiu e quanto sobrou</div><div class="yyr"><button type="button" data-yy="-1" aria-label="Ano anterior"${y<=years[0]?' disabled':''}>‹</button><b>${y}</b><button type="button" data-yy="1" aria-label="Próximo ano"${y>=years[years.length-1]?' disabled':''}>›</button></div></div>${k}${tabs}${c}`};
paint();
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.yy){y+=+b.dataset.yy;paint()}else if(b.dataset.yt!=null){tab=+b.dataset.yt;paint()}})})}

/* ===== v1.5.0 (grupo 3): tags, busca em todos os meses, lixeira e calendário de vencimentos ===== */
const TGC=['#378ADD','#EF9F27','#3B6D11','#A64CA6','#E24B4A','#1D9E75','#7F77DD','#D4537E'];
const tagCat=()=>((cfg&&cfg.tags)||[]);
const tgLow=s=>String(s||'').toLowerCase();
const tgHas=(arr,n)=>(arr||[]).some(x=>tgLow(x)===tgLow(n));
function tagCol(n){const L=tagCat();const i=L.findIndex(x=>tgLow(x.n)===tgLow(n));return i>=0&&L[i].c?L[i].c:TGC[(i<0?0:i)%TGC.length]}
function tagChip(n,more){return `<span class="chip tgc" style="--tc:${tagCol(n)}">#${esc(n)}${more||''}</span>`}
let _tgm=null,_gs=null,_tt=null;
function tagsOfId(id){if(!_tgm){_tgm=new Map();entries.forEach(e=>{if(e.tags&&e.tags.length)_tgm.set(e.id,e.tags)})}return _tgm.get(id)||[]}
{const _r=render;render=function(){_tgm=null;_gs=null;_tt=null;const x=_r.apply(this,arguments);try{trashBadge()}catch(e){}return x}}
function tagCleanName(s){return String(s||'').replace(/^#+/,'').replace(/\s+/g,' ').trim().slice(0,24)}
async function deleteTag(n){const hit=a=>tgHas(a.tags,n);
await saveMany([['entries',entries],['purchases',purchases]].flatMap(([col,arr])=>arr.filter(hit).map(e=>{const d={...e};delete d.id;d.tags=d.tags.filter(x=>tgLow(x)!==tgLow(n));if(!d.tags.length)delete d.tags;return[col+'/'+e.id,d]})));
await saveCfgPatch(c=>{c.tags=(c.tags||[]).filter(t=>tgLow(t.n)!==tgLow(n))});
if(fl.tag&&tgLow(fl.tag)===tgLow(n))fl.tag='';if(bf.tag&&tgLow(bf.tag)===tgLow(n))bf.tag='';_tgm=null;rr()}
/* campo de tags dentro dos formulários (lançamento e compra) */
function tagField(m,init){const host=m.querySelector('#tgw');if(!host)return{get:()=>init||[]};
let sel=(init||[]).slice(),open=false,ask=null,msg='';
const draw=()=>{const cat=tagCat();
const box=sel.length?sel.map(n=>tagChip(n)).join(''):'<span class="tgph">Toque para escolher ou criar tags</span>';
const menu=open?`<div class="tgm">${cat.length?cat.map(t=>ask===t.n?`<div class="tgr ask"><span>Excluir #${esc(t.n)} de tudo?</span><button type="button" class="btn sm2" data-tgy="${esc(t.n)}">Excluir</button><button type="button" class="btn sm2" data-tgn="1">Não</button></div>`:`<div class="tgr"><button type="button" class="tgp ${tgHas(sel,t.n)?'on':''}" data-tgt="${esc(t.n)}"><i>${tgHas(sel,t.n)?'✓':''}</i>${tagChip(t.n)}</button><button type="button" class="tgx" data-tgd="${esc(t.n)}" aria-label="Excluir a tag ${esc(t.n)}">✕</button></div>`).join(''):'<div class="hint" style="margin:6px 0">Você ainda não tem tags. Crie a primeira abaixo.</div>'}<div class="tgn"><input id="tgi" placeholder="Nova tag…" maxlength="24" autocomplete="off"><button type="button" class="btn sm2" data-tga="1">Criar</button></div>${msg?`<div class="hint" style="margin:4px 0 0;color:var(--neg)">${esc(msg)}</div>`:''}<div class="hint" style="margin:6px 0 0">Excluir uma tag tira ela de todos os lançamentos e compras.</div></div>`:'';
host.innerHTML=`<div class="tgf"><span class="tgh">Tags <i>(opcional)</i></span><button type="button" class="tgb" data-tgo="1" aria-expanded="${open}"><span class="tgchips">${box}</span><span class="tgv">${open?'▴':'▾'}</span></button>${menu}</div>`};
const create=async()=>{const i=host.querySelector('#tgi');const n=tagCleanName(i&&i.value);if(!n){msg='Digite o nome da tag.';draw();return}
const ex=tagCat().find(t=>tgLow(t.n)===tgLow(n));if(!ex){await saveCfgPatch(c=>{c.tags=c.tags||[];c.tags.push({n,c:TGC[c.tags.length%TGC.length]})})}
const nm=ex?ex.n:n;if(!tgHas(sel,nm))sel.push(nm);msg='';draw()};
host.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||!host.contains(b))return;ev.stopPropagation();
if(b.dataset.tgo){open=!open;ask=null;msg='';draw();if(open){const i=host.querySelector('#tgi');if(i&&!isNr())i.focus()}}
else if(b.dataset.tgt){const n=b.dataset.tgt;sel=tgHas(sel,n)?sel.filter(x=>tgLow(x)!==tgLow(n)):sel.concat(n);draw()}
else if(b.dataset.tgd){ask=b.dataset.tgd;draw()}
else if(b.dataset.tgn){ask=null;draw()}
else if(b.dataset.tgy){const n=b.dataset.tgy;ask=null;await deleteTag(n);sel=sel.filter(x=>tgLow(x)!==tgLow(n));draw()}
else if(b.dataset.tga){await create()}});
host.addEventListener('keydown',ev=>{if(ev.target&&ev.target.id==='tgi'&&ev.key==='Enter'){ev.preventDefault();create()}});
draw();return{get:()=>sel.slice()}}
/* resumo por tag (todos os meses) */
function tagTotals(){if(_tt)return _tt;const o={};const add=(n,v,k)=>{const x=o[tgLow(n)]=o[tgLow(n)]||{n,saiu:0,compras:0,qtd:0};if(k==='b')x.compras+=v;else x.saiu+=v;x.qtd++};
KEYS.forEach(k=>{const m=month(k);m.free.forEach(r=>{if(r.tr||r.type==='Entrada')return;tagsOfId(r.id).forEach(n=>add(n,r.value||0,'f'))});m.items.forEach(x=>{if(x.pending||x.kind==='prepaid'||x.kind==='payoff')return;(x.p.tags||[]).forEach(n=>add(n,x.value||0,'b'))})});
_tt=o;return o}
/* busca em todos os meses (dentro da pesquisa de Lançamentos) */
let flScope='mes';
const gsActive=()=>flScope==='all'&&flOpen&&!!(fl.q||fl.tag);
function gsData(){if(_gs)return _gs;const q=norm(fl.q||'').trim(),tag=fl.tag||'';const rows=[],buys=[];
const okq=(txt,v)=>{if(!q)return true;if(norm(txt).includes(q))return true;if(/\d/.test(q)&&v!=null){const s=String(Math.round(v*100)/100).replace('.',',');if(s.includes(q.replace('.',',')))return true}return false};
KEYS.forEach(k=>{const m=month(k);m.model.concat(m.free).forEach(r=>{if(r.off||r.cat==='Saldo mês anterior')return;const tg=r.kind==='free'?tagsOfId(r.id):[];if(tag&&!tgHas(tg,tag))return;if(!okq([r.name,r.why,r.cat,r.card,tg.join(' ')].join(' '),r.value))return;rows.push({mk:k,r,tg})})});
purchases.forEach(p=>{const tg=p.tags||[];if(tag&&!tgHas(tg,tag))return;if(!okq([p.name,p.card,tg.join(' ')].join(' '),p.total))return;let mk=p.first||String(p.date||'').slice(0,7);if(KEYS.indexOf(mk)<0)mk=KEYS[0];buys.push({mk,p,tg})});
let saiu=0,entrou=0;rows.forEach(x=>{const r=x.r;if(r.tr)return;if(r.type==='Entrada')entrou+=r.value||0;else saiu+=r.value||0});
const meses=new Set(rows.map(x=>x.mk).concat(buys.map(x=>x.mk))).size;_gs={rows,buys,saiu,entrou,meses};return _gs}
function gsHtml(){const g=gsData();const n=g.rows.length+g.buys.length;
if(!n)return '<div class="hint">Nada encontrado em nenhum mês.</div>';
const LIM=300;const by={};g.rows.slice(0,LIM).forEach(x=>{(by[x.mk]=by[x.mk]||[]).push(x)});
const mn=k=>{const[y,m]=ym(k);return MLONG[m-1][0].toUpperCase()+MLONG[m-1].slice(1)+' '+y};
let h=`<div class="gsum"><span>${n} ${n===1?'resultado':'resultados'} em ${g.meses} ${g.meses===1?'mês':'meses'}</span><span>${g.saiu?'Saiu <b>'+money(g.saiu)+'</b>':''}${g.saiu&&g.entrou?' · ':''}${g.entrou?'Entrou <b>'+money(g.entrou)+'</b>':''}</span></div>`;
KEYS.forEach(k=>{const L=by[k];if(!L)return;h+=`<div class="div">${esc(mn(k))}</div>`+L.map(x=>{const r=x.r;const inn=r.type==='Entrada';return `<button type="button" class="gres" data-a="gopen" data-id="${esc(k+'|'+r.kind+'|'+r.id)}"><span class="gn"><b>${esc(r.name)}</b><span class="hint" style="margin:0">${esc(r.cat||'')} · ${esc(sd(r.date))} · ${r.tr?'transferência':r.paid?'pago':'a pagar'} ${x.tg.map(t=>tagChip(t)).join('')}</span></span><b class="${inn?'in':''}">${inn?'+ ':''}${r.value==null?'—':money(r.value)}</b></button>`}).join('')});
if(g.rows.length>LIM)h+=`<div class="hint">Mostrando os ${LIM} primeiros lançamentos. Refine a busca para ver o resto.</div>`;
if(g.buys.length)h+='<div class="div">Compras e empréstimos</div>'+g.buys.map(x=>{const p=x.p;return `<button type="button" class="gres" data-a="gopen" data-id="${esc(x.mk+'|buy|'+p.id)}"><span class="gn"><b>${esc(p.name)}</b><span class="hint" style="margin:0">${p.n===0?'Mensal sem fim':(p.n>1?p.n+'×':'À vista')} · ${esc(p.card||'')} · começa em ${esc(mn(x.mk))} ${x.tg.map(t=>tagChip(t)).join('')}</span></span><b>${money(p.total)}</b></button>`}).join('');
return h}
function gsOpen(id){const pp=id.split('|');const mk=pp[0],kind=pp[1],rid=pp.slice(2).join('|');const i=KEYS.indexOf(mk);if(i<0)return;cur=i;curKey=mk;flScope='mes';fl.q='';fl.tag='';flOpen=false;bf.q='';bf.tag='';filt='';panel=kind==='buy'?2:1;if(kind==='free'&&window.limAbre)limAbre(mk);render();
setTimeout(()=>{const sel=kind==='buy'?'.prow':'.row';const el=[...document.querySelectorAll(sel)].find(x=>x.dataset.id===rid);if(el){el.classList.add('hl');try{el.scrollIntoView({block:'center'})}catch(e){}setTimeout(()=>el.classList.remove('hl'),2800)}},30)}
function tagChipsPanel(g,cur0,tot){const L=tagCat();if(!L.length)return '';const T0=tot?tagTotals():null;
return `<div class="fl-l">Tag</div><button type="button" class="fc ${cur0?'':'on'}" data-a="${g==='bf'?'bf':'fl'}" data-g="tag" data-id="">Todas</button>`+L.map(t=>{const x=T0&&T0[tgLow(t.n)];const tt=x?' · '+money(x.saiu+x.compras):'';return `<button type="button" class="fc tgfc ${tgLow(cur0)===tgLow(t.n)?'on':''}" style="--tc:${tagCol(t.n)}" data-a="${g==='bf'?'bf':'fl'}" data-g="tag" data-id="${esc(t.n)}">#${esc(t.n)}${tt}</button>`}).join('')}
/* ===== lixeira ===== */
const TRASH_D=30*864e5;let _tgid=0,_tgt=0,_tsP=null,_tsD=false;
const trashLive=()=>((cfg&&cfg.trash)||[]).filter(t=>Date.now()-t.at<TRASH_D);
function trashSave(){_tsD=true;if(_tsP)return _tsP;_tsP=(async()=>{try{while(_tsD){_tsD=false;await rawSave('config/main',T(cfg))}}catch(e){}finally{_tsP=null}})();return _tsP}
function trashAdd(p){const m=/^(entries|purchases)\/(.+)$/.exec(p);if(!m||noU||!cfg)return;const doc=shadow[p];if(doc===undefined)return;
const now=Date.now();if(now-_tgt>1500)_tgid=now;_tgt=now;
const L=trashLive().filter(t=>t.p!==p);L.push({p,id:m[2],k:m[1],doc:T(doc),at:now,gid:_tgid});cfg.trash=L.slice(-300);if(!trHold)trashSave();trashBadge()}
function trashBadge(){const b=document.getElementById('trash');if(!b)return;const n=trashShown().length;b.classList.toggle('has',n>0);b.title=n?'Lixeira ('+n+')':'Lixeira';b.setAttribute('aria-label',b.title);const d=b.querySelector('.tdot');if(d)d.textContent=n>9?'9+':String(n)}
function trashShown(){const L=trashLive().filter(t=>shadow[t.p]===undefined);const gone=new Set(L.filter(t=>t.k==='purchases').map(t=>t.gid+'|'+t.id));
return L.filter(t=>!(t.k==='entries'&&t.doc&&t.doc.link&&gone.has(t.gid+'|'+t.doc.link))).sort((a,b)=>b.at-a.at)}
function trashAgo(t){const s=(Date.now()-t)/1000;if(s<90)return 'agora há pouco';if(s<3600)return 'há '+Math.round(s/60)+' min';if(s<86400)return 'há '+Math.round(s/3600)+' h';const d=Math.round(s/86400);return d===1?'ontem':'há '+d+' dias'}
async function trashRestore(path){const t=trashLive().find(x=>x.p===path);if(!t)return;const grp=t.k==='purchases'?trashLive().filter(x=>x.gid===t.gid&&x.k==='entries'&&x.doc&&x.doc.link===t.id):[];
for(const x of [t].concat(grp)){if(shadow[x.p]===undefined)await rawSave(x.p,x.doc)}
const ids=new Set([t].concat(grp).map(x=>x.p));await saveCfgPatch(c=>{c.trash=(c.trash||[]).filter(x=>!ids.has(x.p))});try{buildKeys();bump();rr()}catch(e){}trashBadge()}
async function trashDrop(path){await saveCfgPatch(c=>{c.trash=(c.trash||[]).filter(x=>x.p!==path)});trashBadge()}
function trashModal(){modal('<h3>Lixeira</h3><div id="trb"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';const body=mm.querySelector('#trb');let askAll=false,askOne=null;
const draw=()=>{const L=trashShown();const desc=t=>{const d=t.doc||{};if(t.k==='purchases')return 'Compra '+(d.n===0?'mensal':d.n>1?d.n+'×':'à vista')+' · '+esc(d.card||'')+' · '+money(d.total);return (d.kind==='transfer'?'Transferência':d.type==='Entrada'?'Entrada':'Lançamento')+' · '+esc(sd(d.date))+' · '+(d.value==null?'—':money(d.value))};
body.innerHTML=`<div class="hint" style="margin:0 0 8px">Tudo que você exclui fica aqui por <b>30 dias</b> e pode voltar para o mesmo lugar, com os mesmos dados.</div>`+(L.length?L.map(t=>`<div class="trr"><div class="gn"><b>${esc((t.doc||{}).name||'Sem nome')}</b><span class="hint" style="margin:0">${desc(t)} · excluído ${trashAgo(t.at)}${(t.doc&&t.doc.tags&&t.doc.tags.length)?' '+t.doc.tags.map(x=>tagChip(x)).join(''):''}</span></div>${askOne===t.p?`<span class="trk"><button type="button" class="btn sm2" data-tdy="${esc(t.p)}" style="color:var(--neg)">Apagar de vez</button><button type="button" class="btn sm2" data-tdn="1">Não</button></span>`:`<span class="trk"><button type="button" class="btn sm2 pri" data-trs="${esc(t.p)}">Restaurar</button><button type="button" class="btn sm2" data-tdd="${esc(t.p)}" aria-label="Apagar de vez">✕</button></span>`}</div>`).join(''):'<div class="hint" style="padding:14px 0;text-align:center">A lixeira está vazia.</div>')+(L.length?(askAll?`<div class="btns" style="justify-content:space-between;align-items:center"><span class="hint" style="margin:0">Apagar ${L.length} ${L.length===1?'item':'itens'} para sempre?</span><span><button type="button" class="btn sm2" data-tea="1" style="color:var(--neg)">Esvaziar</button> <button type="button" class="btn sm2" data-tdn="1">Não</button></span></div>`:`<div class="btns"><button type="button" class="btn" data-tal="1" style="color:var(--neg)">Esvaziar lixeira</button></div>`):'')+'<div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-tcl="1">Fechar</button></div>'};
body.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
if(d.trs){await trashRestore(d.trs);toast('Restaurado','',null)}else if(d.tdd){askOne=d.tdd}else if(d.tdy){await trashDrop(d.tdy);askOne=null}else if(d.tdn){askOne=null;askAll=false}else if(d.tal){askAll=true}
else if(d.tea){await saveCfgPatch(c=>{c.trash=[]});askAll=false;trashBadge()}else if(d.tcl){close();return}draw()});
draw()})}
/* ===== calendário de vencimentos ===== */
let calMk=null,calSel=null,calFull=false;const CALC={card:'#E24B4A',fix:'#378ADD',sub:'#378ADD',out:'#EF9F27'};
function calEvents(mk){const m=month(mk),ev={};const add=(d,o)=>{(ev[d]=ev[d]||[]).push(o)};const[Y,M]=ym(mk);const dim=new Date(Y,M,0).getDate();
m.model.forEach(r=>{if(r.tr||r.type==='Entrada'||r.cat==='Saldo mês anterior'||!(r.value>0))return;add(r.date,{t:r.card?'card':'fix',name:r.name,value:r.value,paid:!!r.paid,kind:'model',id:r.id})});
m.free.forEach(r=>{if(r.tr||r.type==='Entrada'||!(r.value>0)||r.cat==='Pagar fatura'||r.prepay)return;add(r.date,{t:'out',name:r.name,value:r.value,paid:!!r.paid,kind:'free',id:r.id})});
m.items.forEach(x=>{if(x.p.n!==0||x.pending||!x.p.date)return;const dd=Math.min(+x.p.date.slice(8,10)||1,dim);add(mk+'-'+pad2(dd),{t:'sub',name:x.p.name,value:x.value,paid:!!x.paid,kind:'buy',id:x.p.id,card:x.p.card})});return ev}
function calHtml(){const mk=calMk,i=KEYS.indexOf(mk),[Y,M]=ym(mk);const ev=calEvents(mk);const first=new Date(Y,M-1,1).getDay(),dim=new Date(Y,M,0).getDate();const t=todayIso();const mob=isMob();if(mob&&!(calSel&&calSel.slice(0,7)===mk))calSel=t.slice(0,7)===mk?t:mk+'-01';
const arr=[];for(let q=0;q<first;q++)arr.push('<i class="cx"></i>');
for(let d=1;d<=dim;d++){const iso=mk+'-'+pad2(d);const L=ev[iso]||[];const late=L.some(x=>!x.paid&&iso<t);
arr.push(`<button type="button" class="cd ${iso===t?'today':''} ${iso===calSel?'sel':''} ${L.length?'has':''}" data-cd="${iso}"><span class="cn">${d}</span><span class="cch">${L.slice(0,2).map(x=>`<span class="cc ${x.paid?'pd':''}" style="--k:${CALC[x.t]}">${esc(x.t==='card'?x.name.replace(/^Cartão\s+/,''):x.name)}</span>`).join('')}${L.length>2?`<span class="cm">+${L.length-2}</span>`:''}</span><span class="cdt">${L.slice(0,4).map(x=>`<i class="${x.paid?'pd':''}" style="background:${CALC[x.t]}"></i>`).join('')}</span>${late?'<b class="cl">!</b>':''}</button>`)}
while(arr.length%7)arr.push('<i class="cx"></i>');const wk=Math.floor((first+(+(calSel||mk+'-01').slice(8,10))-1)/7);const cells=(mob&&!calFull)?arr.slice(wk*7,wk*7+7).join(''):arr.join('');
const fbar=mob?`<div class="cfull">${calFull?'':'<button type="button" class="btn sm2" data-cw="-1" aria-label="Semana anterior">‹</button>'}<button type="button" class="btn sm2" data-cf="${calFull?0:1}">${calFull?'Ver só a semana ▴':'Ver mês inteiro ▾'}</button>${calFull?'':'<button type="button" class="btn sm2" data-cw="1" aria-label="Próxima semana">›</button>'}</div>`:'';
const sel=ev[calSel]||[];const lab={card:'Fatura de cartão',fix:'Conta fixa',sub:'Assinatura',out:'A pagar'};
const list=calSel&&calSel.slice(0,7)===mk?(`<div class="cdh">${esc(sd(calSel))} · ${esc(['domingo','segunda','terça','quarta','quinta','sexta','sábado'][new Date(calSel+'T12:00:00').getDay()])}</div>`+(sel.length?sel.map(x=>{const late=!x.paid&&calSel<t;return `<button type="button" class="cdi" data-ci="${esc(x.kind+'|'+x.id)}"><i style="background:${CALC[x.t]}"></i><span class="gn"><b>${esc(x.name)}</b><span class="hint" style="margin:0">${lab[x.t]}${x.card?' · '+esc(x.card):''}</span></span><span class="cs">${money(x.value)}<small class="${x.paid?'ok':late?'late':''}">${x.paid?'pago ✓':late?'atrasado':'a pagar'}</small></span></button>`}).join(''):'<div class="hint" style="margin:6px 0">Nada vence neste dia.</div>')):'<div class="hint">Toque num dia para ver o que vence.</div>';
return `<div class="cnav"><button type="button" class="ib" data-cn="-1" ${i<=0?'disabled':''} aria-label="Mês anterior">‹</button><b>${esc(MLONG[M-1][0].toUpperCase()+MLONG[M-1].slice(1))} ${Y}</b><button type="button" class="ib" data-cn="1" ${i>=KEYS.length-1?'disabled':''} aria-label="Próximo mês">›</button></div>
<div class="cleg"><span><i style="background:${CALC.card}"></i>Fatura de cartão</span><span><i style="background:${CALC.fix}"></i>Assinatura / conta fixa</span><span><i style="background:${CALC.out}"></i>Outras contas a pagar</span></div>
<div class="cwk">${['dom','seg','ter','qua','qui','sex','sáb'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cgd">${cells}</div>${fbar}<div class="clist">${list}</div>`}
function calModal(date){calFull=false;const mk0=String(date||todayIso()).slice(0,7);calMk=KEYS.indexOf(mk0)>=0?mk0:(curKey||KEYS[cur]);calSel=date&&String(date).slice(0,7)===calMk?date:null;
modal('<h3>Vencimentos</h3><div id="calb"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';const body=mm.querySelector('#calb');const draw=()=>{body.innerHTML=calHtml()};
body.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
if(d.cf!==undefined){calFull=d.cf==='1';draw()}else if(d.cw){const dt=new Date(calSel+'T12:00:00');dt.setDate(dt.getDate()+7*(+d.cw));const iso=dt.getFullYear()+'-'+pad2(dt.getMonth()+1)+'-'+pad2(dt.getDate());if(KEYS.indexOf(iso.slice(0,7))>=0){calMk=iso.slice(0,7);calSel=iso;draw()}}else if(d.cn){const k=KEYS[KEYS.indexOf(calMk)+(+d.cn)];if(k){calMk=k;calSel=null;draw()}}else if(d.cd){calSel=d.cd;draw()}
else if(d.ci){const pp=d.ci.split('|');const kind=pp[0],id=pp.slice(1).join('|');const k=kind==='buy'?calMk:(kind==='model'?id.slice(0,7):calMk);const vi=KEYS.indexOf(kind==='buy'?calMk:(kind==='model'?id.slice(0,7):calMk));close();if(vi>=0){cur=vi;curKey=KEYS[vi];render()}
if(kind==='buy'){const p=purchases.find(x=>x.id===id);if(p)buyModal(p)}else detailModal(kind,id)}});draw()})}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;if(a==='cal'){e.stopPropagation();calModal(t.dataset.id)}else if(a==='gopen'){gsOpen(t.dataset.id)}else if(a==='fscope'){flScope=t.dataset.id==='all'?'all':'mes';rr()}},true);
document.addEventListener('click',e=>{if(e.target.closest('#trash')){trashModal()}});

/* v1.6.0 celular: cabeçalho com sino e menu "⋯", Resumo recolhível (só tela de celular; o PC não muda) */
let bellOpen=false,moreOpen=false;
function bellData(){const L=vencList(),n=L.length,tot=L.reduce((a,x)=>a+x.value,0);const nl=L.filter(x=>x.late).length,ns=n-nl;const lbl=(nl?nl+' em atraso':'')+(nl&&ns?' · ':'')+(ns?ns+' '+(ns===1?'vence':'vencem')+' em até 3 dias':'');return{L,n,tot,lbl,SB:sbAv(),bs:bkShow(),bt:bkText()}}
function bellRender(){const b=document.getElementById('bell'),w=document.getElementById('bellmenu');if(!b||!w)return;const d=bellData();const cnt=d.n+d.SB.length+(d.bs?1:0);b.classList.toggle('has',cnt>0);b.classList.toggle('late',d.L.some(x=>x.late));const td=b.querySelector('.tdot');if(td)td.textContent=cnt>9?'9+':String(cnt);b.title=cnt?'Avisos ('+cnt+')':'Avisos';b.setAttribute('aria-label',b.title);
if(!(bellOpen&&isMob())){w.style.display='none';return}
const list=d.L.map(x=>`<button type="button" class="vi" data-a="vitem" data-id="${esc(x.mk+'|'+x.kind+'|'+x.id)}"><span>${vBadge(x.date,x.late)}${esc(x.name)}</span><b>${money(x.value)}</b></button>`).join('');
w.innerHTML=(d.n?`<div class="bsec"><div class="bh late">⚠ ${esc(d.lbl)} · ${money(d.tot)}</div>${list}</div>`:'')+(d.SB.length?`<div class="bsec"><div class="bh sb">Assinaturas</div>${d.SB.map(sbIt).join('')}</div>`:'')+(d.bs?`<div class="bsec"><div class="bh bk">💾 ${esc(d.bt)}</div><div class="bbt"><button type="button" class="btn sm2 pri" data-a="bknow">Fazer agora</button><button type="button" class="btn sm2" data-a="bkx">Dispensar</button></div></div>`:'')+(!d.n&&!d.SB.length&&!d.bs?'<div class="hint" style="padding:10px 6px">Nenhum aviso por enquanto.</div>':'');w.style.display='block'}
function moreBadge(){const b=document.getElementById('more');if(!b)return;const n=trashShown().length;b.classList.toggle('has',n>0);const td=b.querySelector('.tdot');if(td)td.textContent=n>9?'9+':String(n)}
function moreRender(){const w=document.getElementById('moremenu');if(!w)return;if(!(moreOpen&&isMob())){w.style.display='none';return}const n=trashShown().length;const dk=document.documentElement.dataset.mode==='dark';const un=document.getElementById('undo');const hasU=un&&un.style.display!=='none';
w.innerHTML=`<button type="button" data-m="trash"><span>Lixeira</span>${n?`<i class="cnt">${n}</i>`:''}</button><button type="button" data-m="theme"><span>${dk?'Modo claro':'Modo escuro'}</span></button>${hasU?`<button type="button" data-m="undo"><span>Desfazer</span><i class="cnt">${UH.length}</i></button>`:''}<button type="button" data-m="cfg"><span>Configurar</span></button><button type="button" data-m="help"><span>Ajuda</span></button>`;w.style.display='block'}
{const _rt=renderTop;renderTop=function(){const r=_rt.apply(this,arguments);try{bellRender();moreBadge()}catch(e){}return r}}
{const _tb=trashBadge;trashBadge=function(){const r=_tb.apply(this,arguments);try{moreBadge()}catch(e){}return r}}
document.addEventListener('click',e=>{
if(e.target.closest('#bell')){bellOpen=!bellOpen;moreOpen=false;bellRender();moreRender();return}
if(e.target.closest('#more')){moreOpen=!moreOpen;bellOpen=false;moreRender();bellRender();return}
const mi=e.target.closest('#moremenu [data-m]');
if(mi){const k=mi.dataset.m;moreOpen=false;moreRender();const go=id=>setTimeout(()=>document.getElementById(id).click(),0);if(k==='trash')setTimeout(trashModal,0);else if(k==='theme')go('dbtn');else if(k==='undo')go('undo');else if(k==='cfg')go('gear');else if(k==='help')setTimeout(ajudaMenu,0);return}
if(bellOpen&&!e.target.closest('#bellmenu')){bellOpen=false;bellRender()}
if(moreOpen&&!e.target.closest('#moremenu')){moreOpen=false;moreRender()}
const bi=e.target.closest('#bellmenu [data-a="vitem"],#bellmenu [data-a="bknow"]');if(bi){bellOpen=false;setTimeout(bellRender,0)}});
window.addEventListener('resize',()=>{try{bellRender();moreRender()}catch(e){}});

/* Resumo recolhível (celular): cada seção abre e fecha; o que ficar aberto continua aberto neste aparelho */
let RSO={};try{RSO=JSON.parse(localStorage.getItem('rsOpen')||'{}')||{}}catch(e){RSO={}}
function rsApply(){if(!isMob())return;const app=document.getElementById('app');if(!app)return;const col=app.querySelector('.col');if(!col)return;let m;try{m=month(KEYS[cur])}catch(e){return}
const mk=(el,head,key,sum)=>{if(!el||!head||el.dataset.rs)return;el.dataset.rs=key;el.classList.add('rs');if(RSO[key])el.classList.add('rs-open');const body=document.createElement('div');body.className='rsb';while(head.nextSibling)body.appendChild(head.nextSibling);el.appendChild(body);head.classList.add('rsh');head.setAttribute('role','button');head.setAttribute('tabindex','0');head.dataset.rsk=key;const s=document.createElement('span');s.className='rss';s.innerHTML=sum;const ch=document.createElement('i');ch.className='rsc';ch.textContent='▾';head.insertBefore(s,head.firstChild.nextSibling);head.appendChild(ch)};
const na=col.querySelector('.nra');if(na)mk(na,na.querySelector('.nrah'),'contas',`<b>${money(bOrder().reduce((a,k)=>a+(m.acc[k]||0),0))}</b>`);
const cards=[...col.querySelectorAll(':scope>.card')];
const cc=cards.find(c=>{const t=c.querySelector('h2 .ttl2');return t&&t.textContent.trim()==='Cartões'});if(cc)mk(cc,cc.querySelector('h2'),'cartoes',`<b>${money(m.cards.reduce((a,c)=>a+(c.aPagar||0),0))}</b> a pagar`);
const pc=col.querySelector('.pcard');if(pc)mk(pc,pc.querySelector('h2'),'grafico','')}
document.addEventListener('click',e=>{const h=e.target.closest('.rsh');if(!h||e.target.closest('.rsh .btn,.rsh a'))return;const k=h.dataset.rsk;RSO[k]=!RSO[k];try{localStorage.setItem('rsOpen',JSON.stringify(RSO))}catch(x){}document.querySelectorAll('[data-rs="'+k+'"]').forEach(el=>el.classList.toggle('rs-open',!!RSO[k]))});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('rsh')){e.preventDefault();e.target.click()}});
{const _r2=render;render=function(){const x=_r2.apply(this,arguments);try{rsApply()}catch(e){}return x}}

/* v1.6.0 celular: formulário de lançamento com valor grande, tipo em botões e opções em dois grupos recolhíveis */
function mobEntry(m,e,st,isPreM){const q=s=>m.querySelector(s);const f=q('#n').closest('label'),vl=q('.vlf'),dl=q('#d').closest('label'),cw=q('#cw'),tw=q('#tgw'),wl=q('#w').closest('label'),nrw=q('#nrw'),prw=q('#prw'),pd=q('#pdt').parentNode,payw=q('#payw'),trw=q('#trw'),icp=q('#icp'),tsel=q('#t');
const par=f.parentNode;const old=[q('.vdr'),tsel.closest('.two')].filter(Boolean);m.classList.add('mobent');
const seg=document.createElement('div');seg.className='tseg';seg.innerHTML=['Saída','Entrada','Transferência'].map(t=>`<button type="button" data-ty="${t}">${t==='Transferência'?'Transf.':t}</button>`).join('');
const row2=document.createElement('div');row2.className='two';row2.appendChild(dl);row2.appendChild(cw);
const grp=(id,title,nodes,open)=>{const d=document.createElement('div');d.className='mgrp'+(open?' on':'');d.dataset.g=id;d.innerHTML=`<button type="button" class="mgh"><span>${title}</span><i>▸</i></button><div class="mgb"></div>`;const b=d.querySelector('.mgb');nodes.forEach(n=>n&&b.appendChild(n));return d};
const g1=grp('t','Tags e motivo',[tw,wl],!!((e.tags&&e.tags.length)||e.why));const g2=grp('p','Cartão, pagamento e conta',[nrw,prw,q('#cbw'),q('#dsw'),payw],!!(isPreM||e.card||(e.id&&e.pay)));
const ref=par.querySelector(':scope>.btns')||null;const ord=[seg,vl,f,icp,row2,trw,pd,g1,g2,q('#del')];ord.forEach(n=>{if(n)par.insertBefore(n,ref&&ref.parentNode===par?ref:null)});{const hid=document.createElement('div');hid.style.display='none';hid.appendChild(tsel.closest('label'));par.appendChild(hid)}old.forEach(o=>o.remove());
const mark=()=>{seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.ty===tsel.value));g2.style.display=tsel.value==='Transferência'?'none':''};
seg.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;tsel.value=b.dataset.ty;tsel.dispatchEvent(new Event('change',{bubbles:true}));mark()});tsel.addEventListener('change',mark);mark();
m.addEventListener('click',ev=>{const h=ev.target.closest('.mgh');if(h)h.parentNode.classList.toggle('on')});
const vi=q('#v');if(vi&&!e.id)setTimeout(()=>{try{vi.focus()}catch(x){}},60)}

/* ===== v1.7.0: desconto ao pagar (parcela/fatura com desconto, antecipar com desconto, Resumo do ano) ===== */
const dsR=v=>Math.round(v*100)/100;const MNo=k=>MLONG[+String(k).slice(5,7)-1];
function discOf(r){let d=0;if(r.kind==='model')d=(ovr[r.id]||{}).disc||0;else if(r.kind==='free'){const e=entries.find(x=>x.id===r.id);d=e&&e.disc>0?e.disc:0}return d>0?d:0}
function discChip(r){try{const d=discOf(r);return d>0?`<div class="why"><span class="chip dsc">Desconto ${money(d)}</span></div>`:''}catch(e){return ''}}
const dsMonths=(mk,n)=>[...Array(n)].map((_,i)=>addM(mk,i+1)).filter(k=>KEYS.includes(k));
function dsRowAt(k,r){return month(k).model.find(x=>x.idx===r.idx)}
/* janelinha do ✓ da linha de cartão/empréstimo em Lançamentos */
function payRowModal(r){const mk=KEYS[cur];const base=dsR(r.auto!=null?r.auto:(r.value||0));const refs=dsMonths(mk,4);
const S={md:'d',pay:r.pay||null,ref:refs[0]||null,mark:true};
const mdl=`<h3>Pagar ${esc(r.name)}</h3><div class="hint" id="dsub" style="margin:-2px 0 8px"></div><div class="stab" id="dsmd" style="display:flex;margin:0 0 12px">${[['c','Valor cheio'],['d','Com desconto'],['a','Outro mês (antecipar)']].map(x=>`<button type="button" data-md="${x[0]}" style="flex:1 1 auto">${x[1]}</button>`).join('')}</div><div id="dsb"></div><div class="hint" style="margin:10px 0 4px">Como foi pago</div><div id="pay"></div>`;
modal(mdl,async m=>{const paid=num((m.querySelector('#dq')||{}).value);
if(S.md==='c'){const o={...(ovr[r.id]||{}),paid:true};delete o.ant;if(S.pay)o.pay=S.pay;else delete o.pay;await save('ovr/'+r.id,o);return}
if(paid==null||paid<0){alert2(m,'Digite quanto você pagou.');return false}
if(S.md==='d'){const o={...(ovr[r.id]||{}),paid:true,value:dsR(paid)};delete o.ant;const d=dsR(base-paid);if(Math.abs(d)>0.004)o.disc=d;else delete o.disc;if(S.pay)o.pay=S.pay;else delete o.pay;await save('ovr/'+r.id,o);return}
if(!S.ref){alert2(m,'Escolha o mês.');return false}
const rr=dsRowAt(S.ref,r);const b2=dsR(rr?(rr.auto!=null?rr.auto:rr.value||0):0);const d2=dsR(b2-paid);if(paid>b2+0.004){alert2(m,'O valor pago é maior que a parcela de '+MNo(S.ref)+' ('+money(b2)+').');return false}
const td=todayIso();const doc={month:mk,date:td.slice(0,7)===mk?td:mk+'-01',name:'Pagamento antecipado '+r.card,type:'Saída',cat:'Despesas Extras',card:r.card,value:dsR(paid),paid:true,ord:Date.now(),link:null,kind:null,pay:S.pay||null,prepay:true,for:S.ref};if(d2>0.004)doc.disc=d2;
const cb=cobAbertas(r.card,S.ref);if(cb.length)doc.cobre=cb.map(x=>x.id);
const eid=uid();await save('entries/'+eid,doc);if(S.mark)await dsMarkRow({...doc,card:r.card},eid)},
(m,close)=>{const q=s=>m.querySelector(s);const wp=wirePay(m,S);m.querySelector('#ms').textContent='Marcar como paga';
const paint=()=>{q('#dsmd').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.md===S.md));
const sub={c:'Parcela de '+MNo(mk)+' · '+money(base),d:'Parcela de '+MNo(mk)+' · '+money(base),a:'Antecipar a parcela de outro mês'}[S.md];q('#dsub').textContent=sub;
let h='';if(S.md==='c')h=`<div class="dsres">Marca a parcela de ${esc(MNo(mk))} (${money(base)}) como paga, valor cheio.</div>`;
else if(S.md==='d')h=`<label class="f">Quanto você pagou<span class="rsw"><i>R$</i><input id="dq" inputmode="decimal" placeholder="0,00"></span></label><div class="dsres" id="dr"></div>`;
else h=`<div class="hint" style="margin:0 0 4px">Referente a</div><div class="pmrow" id="drf">${refs.map(k=>`<button type="button" data-rf="${k}" class="${S.ref===k?'on':''}">${esc(MNo(k))}</button>`).join('')}</div><label class="f">Quanto você pagou<span class="rsw"><i>R$</i><input id="dq" inputmode="decimal" placeholder="0,00"></span></label><div class="dsres" id="dr"></div><label class="ckl"><input type="checkbox" id="dk" ${S.mark?'checked':''}> Marcar a linha de <b id="dkn"></b> como paga</label>`;
q('#dsb').innerHTML=h;const dq=q('#dq');if(dq){dq.oninput=calc;dq.focus()}const dk=q('#dk');if(dk)dk.onchange=()=>{S.mark=dk.checked};calc()};
const bs=()=>{if(S.md==='a'){const rr=S.ref&&dsRowAt(S.ref,r);return dsR(rr?(rr.auto!=null?rr.auto:rr.value||0):0)}return base};
const calc=()=>{const dr=q('#dr');const kn=q('#dkn');if(kn&&S.ref)kn.textContent=r.name+' de '+MNo(S.ref).toLowerCase();if(!dr)return;const b=bs();const p=num((q('#dq')||{}).value);
if(p==null){dr.innerHTML='Digite o valor para ver o desconto.';return}const d=dsR(b-p);
dr.innerHTML=S.md==='a'?`Parcela de <b>${money(b)}</b> · ${d>0.004?`desconto <b class="ok">${money(d)}</b>`:d<-0.004?`<span class="bad">pagou ${money(-d)} a mais</span>`:'sem desconto'}<br>Sai da conta <b class="ok">${money(p)}</b> · a parcela de ${esc(MNo(S.ref||mk))} fica <b class="ok">paga</b>`
 :(d>0.004?`Desconto calculado: <b class="ok">${money(d)}</b><br>Sai da conta <b class="ok">${money(p)}</b> · a parcela de ${money(b)} fica <b class="ok">paga</b>`:d<-0.004?`Você pagou <b class="bad">${money(-d)}</b> a mais que a parcela.<br>Sai da conta <b>${money(p)}</b> · a parcela fica <b class="ok">paga</b>`:`Sem desconto: a parcela de ${money(b)} fica paga.`)};
q('#dsmd').onclick=e=>{const b=e.target.closest('button[data-md]');if(!b)return;S.md=b.dataset.md;paint()};
m.addEventListener('click',e=>{const b=e.target.closest('button[data-rf]');if(!b)return;S.ref=b.dataset.rf;m.querySelectorAll('#drf button').forEach(x=>x.classList.toggle('on',x===b));calc()});
paint()})}
/* marca a linha do cartão do mês de referência como paga, só se o pagamento antecipado cobre a fatura inteira */
async function dsMarkRow(doc,eid){const ref=doc.for;if(!ref||!doc.card)return;const idx=cfg.model.findIndex(x=>x.card===doc.card);if(idx<0)return;
const c=month(ref).cards.find(x=>x.name===doc.card);const ja=(entries.find(x=>x.id===eid)?0:(doc.value||0)+(doc.disc>0?doc.disc:0));
if(!c||c.pagoAntes+ja<c.fatura-0.005){setTimeout(()=>toast('Não marquei a fatura de '+MNo(ref)+': ainda falta cobrir parte dela.'),2500);return}
const key=ref+'-'+idx;await save('ovr/'+key,{...(ovr[key]||{}),paid:true,ant:true})}
function dsEntryWire(m,isPreM,e){if(!isPreM)return;const q=s=>m.querySelector(s);const ds=q('#ds');if(!ds)return;
const upd=()=>{const v=num((q('#v')||{}).value),d=num(ds.value),k=(q('#k')||{}).value,pf=(q('#pf')||{}).value;const o=q('#dsr');if(!o)return;
if(d!=null&&d>0&&v!=null){o.textContent='Cobre '+money(v+d)+(pf?' da fatura de '+MNo(pf):'')+' (pago '+money(v)+' + desconto '+money(d)+')'}else o.textContent=''};
['#v','#ds','#pf','#k'].forEach(s=>{const el=q(s);if(el){el.addEventListener('input',upd);el.addEventListener('change',upd)}});upd()}
/* Compras: parcela já coberta pelo pagamento antecipado */
function payCoveredModal(id,cd){const p=purchases.find(x=>x.id===id);if(!p)return;
modal(`<h3>Já está coberta</h3><div class="hint" style="margin:-2px 0 8px">O pagamento antecipado do ${esc(cd.name)} (${money(cd.pagoAntes)}) já cobre esta fatura.</div><div class="dsres">Criar o lançamento "Parcela ${esc(p.name)} paga" mesmo assim? Isso desconta o valor duas vezes.</div>`,async()=>{await pay(id,'prepaid')},m=>{m.querySelector('#ms').textContent='Criar mesmo assim';m.querySelector('#mc').textContent='Não criar'})}
/* Compras: pagar a parcela do mês com desconto */
function payDiscModal(id){const p=purchases.find(x=>x.id===id);const mk=KEYS[cur];const r=p&&inst(p,mk);if(!r||r.pending)return;const S={pay:null};
modal(`<h3>Pagar parcela com desconto</h3><div class="hint" style="margin:-2px 0 8px">${esc(p.name)} · parcela de ${money(r.value)}</div><label class="f">Quanto você pagou<span class="rsw"><i>R$</i><input id="dq" inputmode="decimal" placeholder="0,00"></span></label><div class="dsres" id="dr">Digite o valor para ver o desconto.</div><div class="hint" style="margin:10px 0 4px">Como foi pago</div><div id="pay"></div>`,async m=>{const v=num(m.querySelector('#dq').value);if(v==null||v<0){alert2(m,'Digite quanto você pagou.');return false}const d=dsR(r.value-v);await pay(id,'prepaid',{value:dsR(v),disc:d>0.004?d:0,pay:S.pay||null})},
(m,close)=>{wirePay(m,S);m.querySelector('#ms').textContent='Pagar';const dq=m.querySelector('#dq');dq.focus();dq.oninput=()=>{const v=num(dq.value);const o=m.querySelector('#dr');if(v==null){o.textContent='Digite o valor para ver o desconto.';return}const d=dsR(r.value-v);o.innerHTML=d>0.004?`Desconto: <b class="ok">${money(d)}</b><br>Sai da conta <b class="ok">${money(v)}</b> · a parcela fica <b class="ok">paga</b>`:d<-0.004?`Você pagou <b class="bad">${money(-d)}</b> a mais.`:'Sem desconto.'}})}
/* Resumo do ano: descontos conseguidos */
function dsYear(y){const L=[];entries.forEach(e=>{if(e.paid&&e.disc>0&&String(e.month||e.date||'').slice(0,4)==String(y)){L.push({d:e.date||e.month+'-01',n:(e.card?e.card+' · ':'')+(e.name||''),pago:e.value||0,disc:e.disc,ref:e.for})}});
Object.keys(ovr).forEach(k=>{const o=ovr[k],mm=/^(\d{4}-\d{2})-(\d+)$/.exec(k);if(o&&o.paid&&o.disc>0&&mm&&mm[1].slice(0,4)==String(y)){const r=cfg.model[+mm[2]];L.push({d:mm[1]+'-'+String(Math.min(28,new Date().getDate())).padStart(2,'0'),n:(r?r.name:'Parcela')+' · '+MNo(mm[1]).toLowerCase(),pago:o.value||0,disc:o.disc})}});
L.sort((a,b)=>a.d<b.d?-1:1);return{L,tot:dsR(L.reduce((s,x)=>s+x.disc,0))}}
function dsList(y,fm){const D=dsYear(y);if(!D.L.length)return '<div class="hint">Nenhum pagamento com desconto em '+y+'. Quando você pagar uma parcela com desconto, ele aparece aqui.</div>';
return D.L.map(x=>`<div class="pjr"><span><span class="chip">${+x.d.slice(8,10)} ${MN[+x.d.slice(5,7)-1]}</span> ${esc(x.n)}<br><span class="hint" style="margin:0">pagou ${fm(x.pago)} de ${fm(x.pago+x.disc)}</span></span><b style="color:var(--pos)">${fm(x.disc)}</b></div>`).join('')}

/* ===== compras pagas num antecipado: o lançamento guarda `cobre` (lista de compras, opcional). Serve só para marcar na tela: nenhuma conta usa ===== */
function cobertas(mk,menos){const M=new Map();entries.forEach(e=>{if(e.paid&&e.id!==menos&&Array.isArray(e.cobre)&&isPre(e)&&preFor(e)===mk)e.cobre.forEach(id=>{const a=M.get(id);if(!a||String(e.date)<a.date)M.set(id,{id:e.id,date:String(e.date||e.month+'-01'),card:e.card})})});return M}
/* compras da fatura que ainda não foram marcadas em outro pagamento, da mais antiga para a mais nova */
function cobAbertas(card,ref,menos){if(!card||!KEYS.includes(ref))return[];const c=cobertas(ref,menos);return month(ref).items.filter(x=>x.p.card===card&&!x.pending&&!x.paid&&x.value>0.004&&(c.get(x.p.id)||{}).card!==card).map(x=>({id:x.p.id,n:x.p.name,d:x.p.date,o:x.p.ord!=null?x.p.ord:1e15,v:dsR(x.value)})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o)}
/* quanto já foi pago antes nessa fatura e ainda não está ligado a compra nenhuma */
function cobSobra(card,ref,menos,ate){let t=0;entries.forEach(e=>{if(e.paid&&e.id!==menos&&e.card===card&&isPre(e)&&preFor(e)===ref&&(!ate||String(e.date)<=ate))t+=(e.value||0)+(e.disc>0?e.disc:0)});
const c=cobertas(ref,menos);month(ref).items.forEach(x=>{if(x.p.card===card&&!x.pending&&!x.paid&&(c.get(x.p.id)||{}).card===card)t-=x.value});return dsR(Math.max(0,t))}
const cobSoma=(L,S)=>dsR(L.reduce((a,x)=>a+(S.has(x.id)?x.v:0),0)),cobN=n=>n+(n===1?' compra paga':' compras pagas');
function cobLista(L,S,tit){const tudo=L.every(x=>S.has(x.id));return `<div class="cbt"><span>${tit||'Quais compras você pagou?'}</span><button type="button" data-cbt="1">${tudo?'Desmarcar todas':'Marcar todas'}</button></div><div class="cbl">${L.map(x=>{const o=S.has(x.id);return `<button type="button" data-cb="${esc(x.id)}" role="checkbox" aria-checked="${o}"><i class="chk ${o?'on':''}">${o?'✓':''}</i><span><b>${esc(x.n)}</b><small>${esc(sd(x.d).toLowerCase())}</small></span><b>${money(x.v)}</b></button>`}).join('')}</div>`}
function cobToca(b,L,S){if(b.dataset.cbt){const t=L.every(x=>S.has(x.id));L.forEach(x=>t?S.delete(x.id):S.add(x.id));return true}if(b.dataset.cb!=null){S.has(b.dataset.cb)?S.delete(b.dataset.cb):S.add(b.dataset.cb);return true}return false}
/* a mesma lista dentro de "Editar lançamento", fechada até tocar. Para pagamento antigo, sugere as compras mais antigas que o dinheiro cobre; só marca se a pessoa tocar */
function cobEdita(m,e){const w=m.querySelector('#cbw');if(!w)return null;const q=s=>m.querySelector(s),S=new Set(e.cobre||[]);let ab=false,mexeu=false;const k0=e.card||'',f0=e.for||e.month||'';
const card=()=>q('#k').value,ref=()=>q('#pf').value,lista=()=>cobAbertas(card(),ref(),e.id),cobre=()=>dsR((num(q('#v').value)||0)+Math.max(0,num((q('#ds')||{}).value)||0));
const sug=L=>{if(!e.id||L.some(x=>S.has(x.id)))return[];const dt=q('#d').value;let r=dsR(cobre()+cobSobra(card(),ref(),e.id,dt));const o=[];L.forEach(x=>{if(x.d<=dt&&x.v<=r+0.005){o.push(x);r=dsR(r-x.v)}});return o};
const paint=()=>{const L=lista();if(!L.length){w.innerHTML='';return}const n=L.filter(x=>S.has(x.id)).length,g=sug(L);
w.innerHTML=`<button type="button" class="anx" data-cbo="1" aria-expanded="${ab}" style="margin:0 0 10px"><span>Compras pagas <em>${n?n+(n===1?' marcada':' marcadas'):'nenhuma marcada'}</em></span><i></i></button>`+(ab?`<div class="cbx2">${g.length?`<div class="dsres ans fal cbs"><b>Este pagamento dá para ${g.length===1?'esta compra':'estas '+g.length+' compras'}</b><span>${g.map(x=>esc(x.n)).join(', ')} · ${money(g.reduce((a,x)=>a+x.v,0))}</span><button type="button" class="btn pri sm2" data-cbg="1">Marcar ${g.length===1?'essa compra':'essas '+g.length}</button></div>`:''}${cobLista(L,S)}</div>`:'')};
w.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.cbo)ab=!ab;else if(b.dataset.cbg){sug(lista()).forEach(x=>S.add(x.id));mexeu=true}else if(cobToca(b,lista(),S))mexeu=true;const l=w.querySelector('.cbl'),y=l?l.scrollTop:0;paint();const l2=w.querySelector('.cbl');if(l2)l2.scrollTop=y});
['#k','#pf','#d'].forEach(s=>q(s).addEventListener('change',paint));['#v','#ds'].forEach(s=>{const z=q(s);if(z)z.addEventListener('input',()=>{if(ab)paint()})});paint();
/* devolve a lista para gravar, ou null (com aviso) se as marcadas passam do que foi pago */
return{fecha:doc=>{const L=lista(),ids=L.filter(x=>S.has(x.id)).map(x=>x.id),igual=doc.card===k0&&doc.for===f0;const total=dsR((doc.value||0)+(doc.disc>0?doc.disc:0)),antes=dsR((e.value||0)+(e.disc>0?e.disc:0)),soma=cobSoma(L,S),tem=dsR(total+cobSobra(doc.card,doc.for,e.id));
if(ids.length&&(mexeu||!igual||Math.abs(total-antes)>0.004)&&soma>tem+0.005){ab=true;paint();alert2(m,'As compras marcadas somam '+money(soma)+', e o que você pagou dá '+money(tem)+'. Desmarque alguma ou confira o valor.');return null}
return igual?ids.concat((e.cobre||[]).filter(id=>!ids.includes(id)&&!L.some(x=>x.id===id)&&purchases.some(p=>p.id===id))):ids}}}

/* ===== v2.3.0: janela "Pagamento antecipado" — escolhe cartão e mês, digita só quanto pagou; o desconto é a diferença para a fatura ===== */
function anteModal(){const mk=KEYS[cur];const S={cb:new Set(),card:'',ref:'',md:'d',v:'',pay:(d=>d.m?{m:d.m,a:null}:null)(Object.assign({m:'pix'},(cfg.defs||{}).out||{})),ic:null,mais:false,todos:false,nm:null};
/* quanto falta da fatura naquele mês (já tirando antecipados anteriores); 0 = sem fatura ou já paga */
const falta=k=>{const m=month(k),c=m.cards.find(x=>x.name===S.card);if(!c)return 0;return m.model.some(r=>r.card===S.card&&r.paid)?0:dsR(c.aPagar)};
const meses=()=>{const a=falta(mk)>0.004?[mk]:[],L=KEYS.filter(k=>k>mk),n=3-a.length;return a.concat(S.todos?L.filter((k,i)=>i<n||falta(k)>0.004):L.slice(0,resto(n)?n:n+1))};const resto=n=>KEYS.filter(k=>k>mk).slice(n+1).some(k=>falta(k)>0.004);
const nome=()=>'Pagamento antecipado'+(S.card?' '+S.card:'');const td=todayIso();
modal(`<h3 id="ant"></h3><div class="hint" id="ans"></div><div class="anl">O que você está pagando</div><div class="anw" id="anc"></div><div id="anr"><div class="anl">De qual mês</div><div class="anm" id="anq"></div>
<div class="stab ansg" id="anmd">${[['c','Valor cheio'],['d','Com desconto'],['p','Só uma parte']].map(x=>`<button type="button" data-md="${x[0]}">${x[1]}</button>`).join('')}</div>
<div id="ancb"></div><label class="f anv" id="anvw">Quanto você pagou<span class="rsw"><i>R$</i><input id="v" inputmode="decimal" placeholder="0,00" autocomplete="off"></span></label><div class="dsres ans" id="and" aria-live="polite"></div>
<div class="anl">Como foi pago</div><div id="pay"></div></div>
<button type="button" class="anx" id="anx" aria-expanded="false"><span>Mais opções <em>data, tags, motivo e ícone</em></span><i></i></button>
<div id="anb" hidden><div class="two"><label class="f">Data<input id="d" type="date" value="${td.slice(0,7)===mk?td:mk+'-01'}"></label><label class="f">Categoria<select id="c">${optList(cfg.categories.filter(c=>c!=='Saldo mês anterior'),'Despesas Extras')}</select></label></div><label class="f">Nome<input id="n"></label><div id="icp"></div><div id="tgw"></div><label class="f">Motivo (opcional)<input id="w" placeholder="Ex.: Antecipei para ganhar desconto"></label><div class="anp"><span>Já foi pago</span><button type="button" class="tgl on" id="pdt" role="switch" aria-label="Já foi pago"><i></i></button></div></div>`,
async m=>{const q=s=>m.querySelector(s);if(!S.card){alert2(m,'Escolha o cartão que você está pagando.');return false}if(!S.ref){alert2(m,'Escolha o mês da fatura.');return false}
const b=falta(S.ref);if(!(b>0.004)){alert2(m,'Essa fatura já está paga.');return false}
const p=S.md==='c'?b:num(S.v);if(p==null||!(p>0)){alert2(m,'Digite quanto você pagou.');return false}
const v=dsR(p),dif=dsR(b-v);if(dif<-0.004){alert2(m,'O valor é maior que a fatura de '+MNo(S.ref)+' ('+money(b)+').');return false}
const L=cobAbertas(S.card,S.ref),cb=S.md==='p'?L.filter(x=>S.cb.has(x.id)):L;if(S.md==='p'&&cb.length&&cobSoma(L,S.cb)>v+cobSobra(S.card,S.ref)+0.005){alert2(m,'As compras marcadas somam '+money(cobSoma(L,S.cb))+'. Digite esse valor ou desmarque alguma.');return false}
const pago=q('#pdt').classList.contains('on'),why=q('#w').value.trim(),tg=S.tg.get();
const doc={month:S.mes,date:q('#d').value||td,name:q('#n').value.trim()||nome(),type:'Saída',cat:q('#c').value,card:S.card,value:v,paid:pago,ord:Date.now(),link:null,kind:null,pay:S.pay||null,prepay:true,for:S.ref};
if(S.md==='d'&&dif>0.004)doc.disc=dif;if(cb.length)doc.cobre=cb.map(x=>x.id);if(why)doc.why=why;if(tg.length)doc.tags=tg;if(icN(S.ic))doc.ic=icN(S.ic);
if(S.ap||S.apP){await icGrava(S,doc.name,null,{type:'Saída',card:doc.card,cat:doc.cat});if(icN(S.ic))doc.ic=icN(S.ic);else delete doc.ic}
const id=uid();await save('entries/'+id,doc);if(pago&&(S.md!=='p'||dif<=0.004))await dsMarkRow(doc,id)},
m=>{const q=s=>m.querySelector(s);m.querySelector('.mdl').classList.add('ante');mesPergunta(m,S,mk,true);wirePay(m,S);S.tg=tagField(m,[]);
const ipk=icPicker(q('#icp'),S,()=>q('#n').value,()=>({type:'Saída',card:S.card,cat:q('#c').value}));
const lst=()=>S.md==='p'&&S.ref?cobAbertas(S.card,S.ref):[];const pintaL=()=>{const o=q('#ancb'),l=o.querySelector('.cbl'),y=l?l.scrollTop:0,L=lst();o.innerHTML=L.length?cobLista(L,S.cb):'';const l2=o.querySelector('.cbl');if(l2)l2.scrollTop=y};
const conta=()=>{const L=lst(),nc=L.filter(x=>S.cb.has(x.id)).length;const e=q('#and'),b=S.ref?falta(S.ref):0,p=S.md==='c'?b:num(S.v),n=S.ref?MNo(S.ref).toLowerCase():'';let k='',a='',t='';
if(!S.ref||!(b>0.004)){a='Nada em aberto';t='Escolha um mês com fatura em aberto.'}
else if(p==null||!(p>0)){a=L.length?'Marque as compras ou digite o valor':'Digite quanto você pagou';t='A fatura de '+n+' é '+money(b)+'. O resto o app calcula.'}
else{const d=dsR(b-p);if(nc&&d>=-0.004){const sm=cobSoma(L,S.cb);if(sm>p+cobSobra(S.card,S.ref)+0.005){k='bad';a='As compras marcadas somam '+money(sm);t='Digite esse valor ou desmarque alguma.'}else{k=d>0.004?'fal':'ok';a=cobN(nc);t=d>0.004?'Depois disso '+(d<1.995?'falta ':'faltam ')+money(d)+' da fatura de '+n+'.':'A fatura de '+n+' fica paga.'}}
else if(d<-0.004){k='bad';a='Passou '+money(-d)+' do valor da fatura';t='A fatura de '+n+' é '+money(b)+'. Confira o valor.'}
else if(d<=0.004){k='ok';a='Sem desconto';t='Sai da conta '+money(p)+'. A fatura de '+n+' fica paga.'}
else if(S.md==='d'){k='ok';a='Desconto de '+money(d);t='Sai da conta '+money(p)+'. A fatura de '+n+' ('+money(b)+') fica paga.'}
else{k='fal';a='Ainda falta '+money(d);t='Sai da conta '+money(p)+'. A fatura de '+n+' continua aberta'+(L.length?', sem marcar nenhuma compra.':'.')}}
e.className='dsres ans '+k;e.replaceChildren();const B=document.createElement('b');B.textContent=a;const T=document.createElement('span');T.textContent=t;e.append(B,T)};
const paint=()=>{q('#ant').textContent=S.nm!=null?(S.nm||nome()):nome();if(S.nm==null)q('#n').value=nome();
const cc=S.card&&month(S.ref||mk).cards.find(x=>x.name===S.card),f=S.ref?falta(S.ref):0;q('#ans').textContent=!S.card?'Toque no cartão da fatura.':S.ref&&cc?(cc.pagoAntes>0.004?'Falta da fatura de ':'Fatura de ')+MNo(S.ref).toLowerCase()+': '+money(f)+(cc.pagoAntes>0.004?' (já pagou '+money(cc.pagoAntes)+')':''):'Nenhuma fatura em aberto nesse cartão.';
q('#anc').innerHTML=cfg.cards.map(c=>{const o=c.name===S.card,k=colorOf(c.name);return `<button type="button" data-ac="${esc(c.name)}" aria-pressed="${o}" class="${o?'on':''}" style="--k:${esc(k)};--kc:${esc(c.fg||onC(k))}">${esc(c.name)}</button>`}).join('');
q('#anr').hidden=!S.card;if(!S.card)return;const M=meses(),mais=KEYS.some(k=>k>mk&&!M.includes(k)&&falta(k)>0.004);
q('#anq').innerHTML=M.map(k=>{const v=falta(k),c=month(k).cards.find(x=>x.name===S.card)||{};return `<button type="button" data-ar="${k}" aria-pressed="${k===S.ref}" class="${k===S.ref?'on':''}" ${v>0.004?'':'disabled'}><b>${esc(MNo(k))}${k.slice(0,4)!==mk.slice(0,4)&&S.todos?' '+k.slice(2,4):''}</b><span>${v>0.004?money(v):c.fatura>0.004?'paga':'sem fatura'}</span></button>`}).join('')+(mais&&!S.todos?'<button type="button" data-at="1"><b>Mais</b><span>meses</span></button>':'');
q('#anmd').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.md===S.md);b.setAttribute('aria-pressed',b.dataset.md===S.md)});q('#anvw').style.display=S.md==='c'?'none':'';pintaL();conta();ipk.refresh()};
const solta=()=>{if(S.cb.size){S.cb.clear();S.v='';q('#v').value=''}};
m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cb!=null||b.dataset.cbt){const L=lst();if(!cobToca(b,L,S.cb))return;const s=Math.min(cobSoma(L,S.cb),falta(S.ref));S.v=s>0.004?s.toFixed(2).replace('.',','):'';q('#v').value=S.v;pintaL();conta();return}
if(b.dataset.ac||b.dataset.ar||b.dataset.md)solta();if(b.dataset.ac){S.card=b.dataset.ac;S.todos=false;const L=KEYS.filter(k=>k>mk&&falta(k)>0.004);S.ref=L[0]||(falta(mk)>0.004?mk:'');if(S.ref&&!meses().includes(S.ref))S.todos=true;paint()}
else if(b.dataset.ar){S.ref=b.dataset.ar;paint()}else if(b.dataset.at){S.todos=true;paint()}else if(b.dataset.md){S.md=b.dataset.md;paint();if(S.md!=='c'&&!lst().length)q('#v').focus()}
else if(b.id==='anx'){S.mais=!S.mais;q('#anb').hidden=!S.mais;b.setAttribute('aria-expanded',S.mais)}});
q('#v').addEventListener('input',()=>{S.v=q('#v').value;conta()});q('#n').addEventListener('input',()=>{S.nm=q('#n').value;q('#ant').textContent=S.nm||nome();ipk.refresh()});paint()})}
