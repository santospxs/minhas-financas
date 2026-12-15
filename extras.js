/* Minhas Finanças — Vencimentos, filtros, duplicar, Contas, Comparar e Projeção.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
/* ===== v48: vencimentos, backup, filtros, duplicar, contas, comparar, projeção ===== */
function pad2(n){return String(n).padStart(2,'0')}
function todayIso(){const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function addDays(iso,n){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function norm(x){return String(x==null?'':x).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function toast(msg,act,fn){const el=document.getElementById('toast');el.innerHTML='<span>'+esc(msg)+'</span>'+(act?'<button type="button" id="toastb">'+esc(act)+'</button>':'');el.className='on';clearTimeout(toastT);if(act)el.querySelector('#toastb').onclick=async()=>{el.className='';clearTimeout(toastT);try{await fn()}catch(e){console.error(e)}};toastT=setTimeout(()=>{el.className=''},7000)}
function vencList(){const t=todayIso(),lim=addDays(t,3),h=addDays(t,1);const out=[];[t.slice(0,7),addM(t.slice(0,7),1)].filter(k=>KEYS.indexOf(k)>=0).forEach(k=>{const m=month(k);m.model.concat(m.free).forEach(r=>{if(r.tr||r.type==='Entrada'||r.paid||r.cat==='Saldo mês anterior'||!(r.value>0))return;if(r.date>=t&&r.date<=lim)out.push({mk:k,kind:r.kind,id:r.id,name:r.name,date:r.date,value:r.value,hot:r.date<=h});else if(r.date<t&&k===t.slice(0,7))out.push({mk:k,kind:r.kind,id:r.id,name:r.name,date:r.date,value:r.value,hot:true,late:true})})});return out.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name))}
function bkDays(){const t=cfg&&cfg.lastBackup;return t?Math.floor((Date.now()-Date.parse(t))/864e5):null}
function bkShow(){if(!cfg)return false;const d=bkDays();if(d!=null&&d<7)return false;const h=cfg.bkHide;if(h&&Date.now()-Date.parse(h)<7*864e5)return false;return true}
function renderTop(){const L=vencList(),n=L.length,tot=L.reduce((a,x)=>a+x.value,0);
const nl=L.filter(x=>x.late).length,ns=n-nl;const lbl=(nl?nl+' em atraso':'')+(nl&&ns?' · ':'')+(ns?ns+' '+(ns===1?'vence':'vencem')+' em até 3 dias':'');
const list=L.map(x=>`<button type="button" class="vi" data-a="vitem" data-id="${esc(x.mk+'|'+x.kind+'|'+x.id)}"><span>${isNr()?vBadge(x.date,x.late):`<i class="dot ${x.hot?'h':''}"></i>`}${esc(x.name)}${isNr()?'':' · '+(x.late?'venceu ':'')+esc(sd(x.date))}</span><b>${money(x.value)}</b></button>`).join('');
const tl=document.querySelector('.tl');if(tl)tl.innerHTML=n?`<div class="vwrap"><button type="button" class="vbtn" data-a="venc" aria-expanded="${vencOpen}">⚠ ${lbl} · ${money(tot)} ${vencOpen?'▴':'▾'}</button>${vencOpen?`<div class="vpan">${list}</div>`:''}</div>`:'';
const bs=bkShow();const d=bkDays();const bt=d==null?'Você ainda não fez backup':'Último backup há '+d+(d===1?' dia':' dias');
const vb=document.getElementById('vbar');if(vb)vb.innerHTML=(n?`<button type="button" class="vstrip" data-a="venc" aria-expanded="${vencOpen}"><span><b>${lbl}</b> · ${money(tot)}</span><span>${vencOpen?'▴':'▾'}</span></button>${vencOpen?`<div class="vpan vpanm">${list}</div>`:''}`:'')+(bs?`<div class="bkbar"><span>${bt}</span><span><button type="button" data-a="bknow">Fazer agora</button><button type="button" data-a="bkx" aria-label="Dispensar">✕</button></span></div>`:'');
const bp=document.getElementById('bkpill');if(bp)bp.innerHTML=bs?`<span class="bkpill">${bt} · <button type="button" data-a="bknow">Fazer agora</button><button type="button" data-a="bkx" aria-label="Dispensar">✕</button></span>`:''}
async function markBackup(local){const now=new Date().toISOString();if(local){local.lastBackup=now;delete local.bkHide}await saveCfgPatch(x=>{x.lastBackup=now;delete x.bkHide})}
async function backupNow(){const d=todayIso();try{await dlFile('backup-financas-'+d+'.json',JSON.stringify(backupObj()));await markBackup();toast('Backup salvo.')}catch(err){if(err&&err.code==='declined'){toast('Download cancelado.');return}try{await navigator.clipboard.writeText(JSON.stringify(backupObj()));await markBackup();toast('Backup copiado. Cole num arquivo de texto e guarde.')}catch(e2){cfgModal();setTimeout(()=>{const b=document.querySelector('#stab [data-t="5"]');if(b)b.click()},0)}}}
document.addEventListener('click',e=>{if(vencOpen&&!e.target.closest('.vwrap')&&!e.target.closest('#vbar')){vencOpen=false;renderTop()}});

function flActive(){return Object.keys(fl).some(k=>fl[k])}
function flMatch(r){if(fl.q){const q=norm(fl.q);if(!norm(r.name).includes(q)&&!norm(r.why).includes(q))return false}
if(fl.acc){if(r.tr){if(r.tr.from!==fl.acc&&r.tr.to!==fl.acc)return false}else if(bucketOf(r.pay)!==fl.acc)return false}
if(fl.tipo==='sal'&&(r.tr||r.cat!=='Saldo mês anterior'))return false;if(fl.tipo==='in'&&(r.tr||r.type!=='Entrada'))return false;if(fl.tipo==='out'&&(r.tr||r.type!=='Saída'))return false;if(fl.tipo==='tr'&&!r.tr)return false;
if(fl.forma&&(r.tr||!r.pay||r.pay.m!==fl.forma))return false;
if(fl.cat&&r.cat!==fl.cat)return false;if(fl.card&&r.card!==fl.card)return false;
if(fl.sit==='paid'&&!r.paid)return false;if(fl.sit==='open'&&r.paid)return false;return true}
function flActiveF(){return Object.keys(fl).some(k=>k!=='q'&&fl[k])}
function flSearchHtml(rows){return `<div class="fls"><input id="flq" type="search" autocomplete="off" placeholder="Buscar por nome…" value="${esc(fl.q)}"><div class="flf"><span>${rows.length} ${rows.length===1?'lançamento':'lançamentos'}</span><button type="button" data-a="flclr">Limpar</button></div></div>`}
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
function bfMatch(x,fpd){const p=x.p;if(bf.q){const q=norm(bf.q);if(!norm(p.name).includes(q))return false}
if(bf.sit){const ip=!!(x.paid||(fpd&&fpd.has&&fpd.has(p.card)));if(bf.sit==='paid'&&!ip)return false;if(bf.sit==='open'&&ip)return false}
if(bf.tipo){const n=+p.n||0;if(bf.tipo==='parc'&&!(n>1))return false;if(bf.tipo==='mens'&&n!==0)return false;if(bf.tipo==='vista'&&n!==1)return false}return true}
function bfPanelsHtml(cnt){const ch=(g,v,l)=>`<button type="button" class="fc ${(bf[g]||'')===v?'on':''}" data-a="bf" data-g="${g}" data-id="${esc(v)}">${esc(l)}</button>`;let h='';
const ft=`<div class="flf"><span>${cnt} ${cnt===1?'item':'itens'}</span><button type="button" data-a="bfclr">Limpar</button></div>`;
if(bfOpen)h+=`<div class="fls"><input id="bfq" type="search" autocomplete="off" placeholder="Buscar por nome…" value="${esc(bf.q)}">${ft}</div>`;
if(bfPan)h+=`<div class="flp"><div class="fl-l">Situação neste mês</div>${ch('sit','','Todas')}${ch('sit','paid','Pagas')}${ch('sit','open','A pagar')}<div class="fl-l">Tipo</div>${ch('tipo','','Todos')}${ch('tipo','parc','Parceladas')}${ch('tipo','mens','Mensais')}${ch('tipo','vista','À vista')}${ft}</div>`;return h}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='bfq'){bf.q=t.value;const p=t.selectionStart;render();const n=document.getElementById('bfq');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}return}if(t&&t.id==='flq'){fl.q=t.value;const p=t.selectionStart;render();const n=document.getElementById('flq');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}});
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
m.model.forEach((r,idx)=>{if(r.cat==='Saldo mês anterior'||r.card||r.value!=null)return;let v=null;for(let j=i-1;j>=0&&v==null;j--){const o=ovr[KEYS[j]+'-'+idx];if(o&&o.value!=null)v=o.value}if(v){net+=r.type==='Entrada'?v:-v;asm[r.name]=v}else miss[r.name]=1});
if(i===cur)base=srv;base=Math.round((base+net)*100)/100;out.push({k,v:base})}return{out,asm,miss:Object.keys(miss)}}
function projModal(){const D=projData();const out=D.out;
modal('<div id="pj"></div>',async()=>true,(mm,close)=>{mm.querySelector('#mc').parentNode.style.display='none';mm.querySelector('.mdl').style.width='min(640px,100%)';const body=mm.querySelector('#pj');
const vals=out.map(x=>x.v);const n=vals.length;const W=Math.max(280,Math.round(mm.querySelector('.mdl').clientWidth-36)),H=160;const mx=Math.max(0,...vals),mn=Math.min(0,...vals);const top=14,bot=H-28;const kk=(bot-top)/((mx-mn)||1);const zero=top+mx*kk;const y=v=>zero-v*kk;const bw=Math.min(36,W/n*.6);const cx=i=>(i+.5)*W/n;
const multi=new Set(out.map(x=>ym(x.k)[0])).size>1;const lab=k=>MN[ym(k)[1]-1]+(multi?'/'+String(ym(k)[0]).slice(2):'');
const bars=out.map((x,i)=>{const yy=y(x.v),h=Math.max(Math.abs(yy-zero),2);return `<rect x="${cx(i)-bw/2}" y="${x.v>=0?yy:zero}" width="${bw}" height="${h}" rx="4" fill="${x.v<0?'#E24B4A':'var(--ac)'}" opacity="${x.v<0?1:.35}"/><text x="${cx(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".65">${lab(x.k)}</text>`}).join('');
const pts=out.map((x,i)=>[cx(i),y(x.v)]);const line=n>1?`<polyline fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(p=>p.join(',')).join(' ')}"/>`:'';const dots=pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${vals[i]<0?5:3.5}" fill="${vals[i]<0?'#E24B4A':'var(--ac)'}"/>`).join('');
const mi=vals.indexOf(Math.min(...vals));const rows=out.map((x,i)=>`<div class="pjr"><span>${esc(MLONG[ym(x.k)[1]-1])}${n>=3&&i===mi?` <span class="chip" style="background:${x.v<0?'#FCEBEB':'var(--soft)'};color:${x.v<0?'#791F1F':'var(--tx2)'}">mais apertado</span>`:''}</span><b${x.v<0?' style="color:#E24B4A"':''}>${money(x.v)}</b></div>`).join('');
const as=Object.keys(D.asm);const ms2=D.miss;
body.innerHTML=`<h3>Projeção</h3><div class="hint" style="margin:-4px 0 6px">Restante previsto ${n>1?'nos próximos '+n+' meses':'neste mês'}, a partir de ${esc(MLONG[ym(out[0].k)[1]-1])}</div><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Gráfico da projeção"><line x1="4" y1="${zero}" x2="${W-4}" y2="${zero}" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>${bars}${line}${dots}</svg>${rows}
<div class="hint" style="margin:8px 0 0">Considera tudo que já está lançado (pago ou não): faturas, parcelas e contas fixas. O que ainda não foi lançado em meses futuros não entra.</div>${as.length?`<div class="hint" style="margin:4px 0 0">Estimado: ${as.map(k=>esc(k)+' em '+money(D.asm[k])+' (último valor preenchido)').join('; ')}.</div>`:''}${ms2.length?`<div class="warn" style="margin:8px 0 0">Sem valor, ficaram de fora da conta: ${ms2.map(esc).join(', ')}. Preencha para a projeção ficar mais perto da realidade.</div>`:''}`})}

