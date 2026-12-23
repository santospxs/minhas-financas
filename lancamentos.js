/* Minhas Finanças — Janelas de lançamento, metas, copiar mês, backup/restauração e contas.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
function modal(html,onSave,extra){
const root=document.getElementById('modal');const m=document.createElement('div');/* cada janela tem o seu próprio elemento: nada de uma sobra na outra */
m.innerHTML=`<div class="ovl"><div class="mdl" role="dialog" aria-modal="true">${html}<div class="btns" style="justify-content:flex-end"><button class="btn" id="mc">Cancelar</button><button class="btn pri" id="ms">Salvar</button></div></div></div>`;
root.replaceChildren(m);
const close=()=>{m.remove()};
const bk=document.createElement('button');bk.type='button';bk.className='mback';bk.setAttribute('aria-label','Voltar');bk.innerHTML='‹';bk.onclick=close;m.querySelector('.mdl').prepend(bk);
m.querySelector('#mc').onclick=close;m.querySelector('.ovl').addEventListener('mousedown',e=>{if(e.target.classList.contains('ovl'))close()});
const ms=m.querySelector('#ms');let busy=false;
/* Salvar: ignora toque repetido (antes duplicava). A tela já mostra o resultado; se a internet demorar, a janela sai da frente e só volta se der erro. */
ms.onclick=async()=>{if(busy)return;busy=true;const ov=m.querySelector('.ovl'),lb=ms.textContent;const free=()=>{busy=false;ms.disabled=false;ms.textContent=lb};let slow=0;
try{const p=Promise.resolve(onSave(m));const st=await Promise.race([p.then(()=>1),new Promise(z=>setTimeout(()=>z(0),60))]);
if(!st){ms.disabled=true;ms.textContent='Salvando…';ov.style.display='none';slow=setTimeout(()=>toast('Salvando… a internet está lenta.'),1500)}
const r=await p;clearTimeout(slow);if(r!==false)close();else{ov.style.display='';free()}}
catch(e){clearTimeout(slow);window.__lastFail=Date.now();free();if(m.isConnected){ov.style.display='';alert2(m,'Não foi possível salvar. Tente de novo.')}else toast('Não consegui salvar. Confira a internet e tente de novo.')}};
if(extra)extra(m,close);
}
function alert2(m,t){let a=m.querySelector('.err');if(!a){a=document.createElement('div');a.className='warn err';a.setAttribute('role','alert');m.querySelector('.mdl').prepend(a)}a.textContent=t;const d=m.querySelector('.mdl');if(d)d.scrollTop=0}
/* teclado (PC): Enter salva nos campos de texto do formulário; Esc fecha a janela da frente */
document.addEventListener('keydown',e=>{if(e.isComposing)return;const ov=[...document.querySelectorAll('.ovl')].filter(x=>x.style.display!=='none').pop();if(!ov)return;
if(e.key==='Escape'){const b=ov.querySelector('.mback')||ov.querySelector('[data-x=close],[data-x=no]');if(b){e.preventDefault();b.click()}}
else if(e.key==='Enter'&&e.target.tagName==='INPUT'&&/^(n|v|w|ds|dq|q|t|pc|l)$/.test(e.target.id)&&ov.contains(e.target)){const s=ov.querySelector('#ms');if(s&&s.offsetParent){e.preventDefault();s.click()}}});
const optList=(arr,sel,blank)=>(blank?'<option value="">'+blank+'</option>':'')+arr.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');
const catNames=keep=>cfg.categories.filter(c=>c!=='Pagar fatura'||c===keep);

function payHtml(p,inn){p=p||{};const accs=inn?accsOf():((p.m==='pix'||p.m==='debito')?accsOf().filter(a=>p.m==='pix'?a.pix:a.deb):[]);return `<div class="pmrow">${[['pix','Pix'],['debito','Débito'],['dinheiro','Dinheiro'],['','Nenhum']].map(o=>`<button type="button" data-pm="${o[0]}" class="${(p.m||'')===o[0]?'on':''}">${o[1]}</button>`).join('')}</div>${inn||p.m==='pix'||p.m==='debito'?`<div class="hint" style="margin:8px 0 4px">${inn?'Entrou em qual conta (opcional)':'De qual conta'}</div><div class="pmrow">${accs.map(a=>`<button type="button" data-pa="${esc(a.id)}" class="acc ${p.a===a.id?'on':''}" style="background:${esc(a.color)};color:${esc(onC(a.color))}">${esc(a.name)}</button>`).join('')}</div>`:''}`}
function payPick(cur,t,inn){const nz=p=>p&&(p.m||p.a)?p:null;if(t.dataset.pm!=null){const v=t.dataset.pm;if(!v)return nz(inn&&cur&&cur.a?{a:cur.a}:null);if(v==='dinheiro')return{m:'dinheiro'};const okA=inn?accsOf():accsOf().filter(a=>v==='pix'?a.pix:a.deb);const keep=cur&&cur.a&&okA.some(a=>a.id===cur.a)?cur.a:null;return{m:v,a:keep}}if(t.dataset.pa){const c=cur||{};return nz({m:c.m==='dinheiro'?null:(c.m||null),a:c.a===t.dataset.pa?null:t.dataset.pa})}return cur}
function wirePay(m,st,innF){const el=m.querySelector('#pay');const pp=()=>{el.innerHTML=payHtml(st.pay,innF&&innF())};pp();el.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;st.pay=payPick(st.pay,t,innF&&innF());pp()});const tg=m.querySelector('#pdt');if(tg)tg.onclick=()=>tg.classList.toggle('on');return pp}
function preList(id){
const r=month(KEYS[cur]).model.find(x=>x.id===id);if(!r||!(r.pre||[]).length)return;
const list=r.pre.slice().sort((a,b)=>(a.date||'')<(b.date||'')?-1:1);
modal('<div id="pl"></div>',async()=>true,(m,close)=>{
m.querySelector('#mc').parentNode.style.display='none';
const tot=list.reduce((s,x)=>s+x.value,0);
m.querySelector('#pl').innerHTML=`<h3 style="margin:0 0 4px">Pagamentos antecipados</h3><div class="hint" style="margin:0 0 10px">${esc(r.name)} · fatura de ${esc(MLONG[ym(KEYS[cur])[1]-1])}</div>`+list.map(x=>`<button class="btn" data-pl="${esc(x.id)}" style="display:flex;justify-content:space-between;align-items:center;width:100%;margin:0 0 6px;text-align:left"><span>${esc(sd(x.date))}<span style="display:block;font-size:12px;opacity:.7">${payTag(x.pay)||'Sem forma de pagamento'}</span></span><b>${money(x.value)}</b></button>`).join('')+`<div class="sm" style="display:flex;justify-content:space-between;margin-top:8px"><span>Total pago antes</span><b>${money(tot)}</b></div><div class="hint">Toque em um pagamento para editar ou apagar.</div>`;
m.querySelector('#pl').addEventListener('click',ev=>{const b=ev.target.closest('[data-pl]');if(!b)return;const en=entries.find(z=>z.id===b.dataset.pl);if(!en)return;close();setTimeout(()=>entryModal(en),50)});
})}
function entryModal(e,preset){
e=e||{};const mk=KEYS[cur];const isNew=!e.id;const isTr=e.kind==='transfer';const dfv=t=>Object.assign({m:t==='Entrada'?'':'pix',paid:false},(cfg.defs||{})[t==='Entrada'?'in':'out']||{});const defPay=t=>{if(t==='Transferência')return null;const d=dfv(t);return d.m?{m:d.m,a:null}:null};const st={pt:!!(e.id||(preset&&preset.pay)),dt:!!(e.id||(preset&&preset.paid!=null)),pay:e.pay||(preset&&preset.pay)||null,from:isTr?nb(e.from):null,to:isTr?nb(e.to):null,ic:(e.id&&entries.find(x=>x.id===e.id)||{}).ic||null};
const d=e.date||preset&&preset.date||(mk===todayIso().slice(0,7)?todayIso():mk+'-01');
const p=preset||{};const tp00=e.type||p.type||'Saída';if(isNew&&!isTr&&!st.pt)st.pay=defPay(tp00);const paid0=e.paid!=null?e.paid:(p.paid!=null?p.paid:(isNew&&!isTr&&tp00!=='Transferência'&&!!dfv(tp00).paid));const isPreM=!!(e.prepay||e.cat==='Pagar fatura'||p.prepay);const pf0=e.for||e.month||mk;const pfOpts=KEYS.map(k=>`<option value="${k}"${k===pf0?' selected':''}>${esc(MLONG[ym(k)[1]-1][0].toUpperCase()+MLONG[ym(k)[1]-1].slice(1))} ${ym(k)[0]}</option>`).join('');const tp0=isTr?'Transferência':(e.type||p.type||'Saída');
let tagCtl=null;modal(`<h3>${isNew?'Novo lançamento':'Editar lançamento'}</h3>
${isNew&&!isTr?'<div id="tpw"></div>':''}<label class="f nmf">Nome<input id="n" value="${esc(isTr&&e.name==='Transferência'?'':(e.name||p.name||''))}" placeholder="Ex.: Mercado"></label><div id="icp"></div>
<div class="two vdr"><label class="f vlf">Valor<span class="rsw"><i>R$</i><input id="v" inputmode="decimal" value="${e.value!=null?String(e.value).replace('.',','):(p.value||'')}" placeholder="0,00"></span></label><label class="f">Data<input id="d" type="date" value="${esc(d)}"></label></div>
<div id="tgw"></div>
<div class="two"><label class="f">Tipo<select id="t">${optList(['Saída','Entrada','Transferência'],tp0)}</select></label><label class="f" id="cw">Categoria<select id="c">${optList(catNames(e.cat),e.cat||p.cat||'Despesas Extras')}</select></label></div>
<label class="f">Motivo (opcional)<input id="w" value="${esc(e.why||'')}" placeholder="Ex.: Pagamento do freela do site"></label>
<div id="trw" style="display:none"><div class="hint" style="margin:0 0 4px">De qual conta</div><div class="pmrow" id="trf"></div><div class="hint" id="trfb" style="margin:4px 0 0"></div><div class="hint" style="margin:8px 0 4px">Para qual conta</div><div class="pmrow" id="trt"></div></div>
<label class="f" id="nrw">${isPreM?'Cartão da fatura que está pagando':'Cartão (só para pagar fatura)'}<select id="k">${optList(cfg.cards.map(c=>c.name),e.card||'', 'Nenhum')}</select></label>${isPreM?`<label class="f" id="prw">Referente à fatura de<select id="pf">${pfOpts}</select><span class="hint" style="margin:4px 0 0">O dinheiro sai no mês deste lançamento e abate a fatura do mês escolhido.</span></label><div id="cbw"></div><div id="dsw"><label class="f">Desconto obtido (opcional)<span class="rsw"><i>R$</i><input id="ds" inputmode="decimal" value="${e.disc>0?String(e.disc).replace('.',','):''}" placeholder="0,00"></span></label><div class="hint" id="dsr" style="margin:-4px 0 8px"></div>${isNew?'<label class="ckl"><input type="checkbox" id="dsk"> Já marcar a fatura do mês como paga</label>':''}</div>`:''}
<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0 10px;font-size:14px"><span id="pdl">Já foi pago</span><button type="button" class="tgl ${paid0?'on':''}" id="pdt" role="switch"><i></i></button></div><div id="payw"><div class="hint" style="margin:0 0 4px" id="pml">Como foi pago</div><div id="pay"></div></div>
${isNew?'':'<button class="btn" id="del" style="color:var(--neg)">Excluir lançamento</button>'}`,
async m=>{const t=m.querySelector('#t').value,tr=t==='Transferência';const name0=m.querySelector('#n').value.trim(),v=num(m.querySelector('#v').value),date=m.querySelector('#d').value;const name=tr?(name0||'Transferência'):name0;
if(!tr&&!name){alert2(m,'Digite um nome.');return false}if(isPreM&&t==='Saída'&&!m.querySelector('#k').value){alert2(m,'Escolha o cartão da fatura que está pagando.');return false}if(v==null){alert2(m,'Digite o valor.');return false}
const pd=m.querySelector('#pdt').classList.contains('on');
if(tr){if(!st.from||!st.to){alert2(m,'Escolha a conta de origem e a de destino.');return false}if(st.from===st.to){alert2(m,'Origem e destino precisam ser diferentes.');return false}if(v<=0){alert2(m,'Digite um valor maior que zero.');return false}
const av=(month(mk).acc[st.from]||0)+((isTr&&e.paid&&nb(e.from)===st.from)?(e.value||0):0);if(pd&&v>av+0.004){alert2(m,'A conta '+bName(st.from)+' só tem '+money(av)+' neste mês.');return false}}
const id=e.id||uid();const why=m.querySelector('#w').value.trim();
const doc={month:e.month||mk,date,name,type:t,cat:tr?'Transferência':m.querySelector('#c').value,card:tr?'':m.querySelector('#k').value,value:v,paid:pd,ord:e.ord||Date.now(),link:e.link||null,kind:tr?'transfer':(e.kind==='transfer'?null:(e.kind||null)),pay:tr?null:(st.pay||null)};
if(isPreM&&t==='Saída'&&!tr){doc.prepay=true;doc.for=m.querySelector('#pf').value;const _ds=num((m.querySelector('#ds')||{}).value);if(_ds!=null&&_ds>0)doc.disc=Math.round(_ds*100)/100;const cb=st.cob?st.cob.fecha(doc,id):[];if(!cb)return false;if(cb.length)doc.cobre=cb}if(why)doc.why=why;{const tg=tagCtl?tagCtl.get():(e.tags||[]);if(tg.length)doc.tags=tg}if(!tr&&(st.ap||st.apP))await icGrava(st,name,null,{type:t,card:doc.card,cat:doc.cat});if(!tr&&icN(st.ic))doc.ic=icN(st.ic);if(tr){doc.from=st.from;doc.to=st.to}if(e.late&&!tr&&t==='Saída')doc.late=e.late;
await save('entries/'+id,doc);if(isPreM&&t==='Saída'&&!tr&&isNew&&(m.querySelector('#dsk')||{}).checked)try{await dsMarkRow(doc,id)}catch(er){}},
(m,close)=>{tagCtl=tagField(m,e.tags);if(isPreM&&!isTr)st.cob=cobEdita(m,e);const innF=()=>m.querySelector('#t').value==='Entrada';const pp=wirePay(m,st,innF);const ipk=icPicker(m.querySelector('#icp'),st,()=>m.querySelector('#n').value,()=>({type:m.querySelector('#t').value,card:m.querySelector('#k')&&m.querySelector('#k').value,cat:m.querySelector('#c')&&m.querySelector('#c').value,tr:m.querySelector('#t').value==='Transferência'}));['#n','#t','#c','#k'].forEach(q=>{const el=m.querySelector(q);if(el){el.addEventListener('input',ipk.refresh);el.addEventListener('change',ipk.refresh)}});
const trP=()=>{['trf','trt'].forEach(id=>{const key=id==='trf'?'from':'to';m.querySelector('#'+id).innerHTML=bOrder().map(b=>`<button type="button" data-b="${esc(b)}" class="acc ${st[key]===b?'on':''}" style="background:${esc(bColor(b))};color:${esc(onC(bColor(b)))}">${esc(bName(b))}</button>`).join('')});m.querySelector('#trfb').textContent=st.from?'Saldo em '+bName(st.from)+': '+money(month(mk).acc[st.from]||0):''};
['trf','trt'].forEach(id=>m.querySelector('#'+id).addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const key=id==='trf'?'from':'to';st[key]=st[key]===t.dataset.b?null:t.dataset.b;trP()}));
const sync=()=>{const t=m.querySelector('#t').value,tr=t==='Transferência';m.querySelector('#cw').style.display=tr?'none':'';m.querySelector('#nrw').style.display=tr?'none':'';{const pw=m.querySelector('#prw');if(pw)pw.style.display=t==='Saída'?'':'none'}m.querySelector('#payw').style.display=tr?'none':'';{const cw=m.querySelector('#cbw');if(cw)cw.style.display=t==='Saída'?'':'none'}m.querySelector('#trw').style.display=tr?'block':'none';m.querySelector('#pdl').textContent=tr?'Já foi feita':'Já foi pago';m.querySelector('#pml').textContent=t==='Entrada'?'Forma':'Como foi pago';m.querySelector('#n').placeholder=tr?'Opcional':'Ex.: Mercado';pp();trP()};
const applyDef=()=>{if(!isNew)return;const t=m.querySelector('#t').value;if(t==='Transferência')return;if(!st.pt)st.pay=defPay(t);if(!st.dt)m.querySelector('#pdt').classList.toggle('on',!!dfv(t).paid)};
m.querySelector('#pay').addEventListener('click',()=>{st.pt=true});m.querySelector('#pdt').addEventListener('click',()=>{st.dt=true});
m.querySelector('#t').onchange=()=>{if(m.querySelector('#t').value==='Transferência'&&isNew)m.querySelector('#pdt').classList.add('on');applyDef();sync()};sync();m.querySelector('#c').addEventListener('change',()=>{const tt=m.querySelector('#t');if(/^Renda/.test(m.querySelector('#c').value)&&tt.value!=='Entrada'){tt.value='Entrada';tt.onchange()}});
{let ted=false;const tw=m.querySelector('#tpw');const q=s=>m.querySelector(s);
const tpr=()=>{if(!tw)return;const L=cfg.tpl||[];if(!L.length){tw.innerHTML='';return}tw.innerHTML=`<div class="hint" style="margin:0 0 4px;display:flex;justify-content:space-between;align-items:center"><span>${ted?'Modelos · toque no ✕ para excluir':'Modelos · toque para preencher'}</span><button type="button" data-te style="border:0;background:none;color:var(--ac);font-size:12px;font-weight:600;padding:2px 0">${ted?'Pronto':'Editar'}</button></div><div class="pmrow" style="margin-bottom:12px">${L.map(x=>ted?`<button type="button" data-tx="${esc(x.id)}" style="border-color:var(--neg);color:var(--neg)">✕ ${esc(x.name)}</button>`:`<button type="button" data-tp="${esc(x.id)}">${esc(x.name)}${x.value!=null?' · '+money(x.value):''}</button>`).join('')}</div>`};
tpr();
if(tw)tw.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.te!=null){ted=!ted;tpr();return}
if(b.dataset.tx){const id=b.dataset.tx;await saveCfgPatch(c=>{c.tpl=(c.tpl||[]).filter(z=>z.id!==id)});if(!(cfg.tpl||[]).length)ted=false;tpr();return}
if(b.dataset.tp){const x=(cfg.tpl||[]).find(z=>z.id===b.dataset.tp);if(!x)return;q('#n').value=x.name;q('#v').value=x.value!=null?String(x.value).replace('.',','):'';q('#t').value=x.type||'Saída';q('#c').value=x.cat||q('#c').value;if(q('#k'))q('#k').value=x.card||'';q('#w').value=x.why||'';st.pay=x.pay?{...x.pay}:null;st.pt=true;if(x.paid!=null){q('#pdt').classList.toggle('on',!!x.paid);st.dt=true}else applyDef();sync();ipk.refresh()}});
if(!isTr){const bt=q('#mc').parentNode;const sb=document.createElement('button');sb.type='button';sb.className='btn';sb.id='tps';sb.textContent='Salvar como modelo';sb.style.marginRight='auto';bt.insertBefore(sb,bt.firstChild);
sb.onclick=async()=>{const name=q('#n').value.trim();const t=q('#t').value;if(t==='Transferência'){alert2(m,'Modelo não vale para transferência.');return}if(!name){alert2(m,'Digite o nome para salvar o modelo.');return}
const x={id:uid(),name,type:t,cat:q('#c').value,card:q('#k')?q('#k').value:'',value:num(q('#v').value),pay:st.pay?{...st.pay}:null,why:q('#w').value.trim()};Object.keys(x).forEach(k=>{if(x[k]===null||x[k]===''||x[k]===undefined)delete x[k]});
await saveCfgPatch(c=>{c.tpl=(c.tpl||[]).filter(z=>z.name.toLowerCase()!==name.toLowerCase());c.tpl.push(x)});tpr();sb.textContent='Modelo salvo ✓';setTimeout(()=>{sb.textContent='Salvar como modelo'},1800)}}}

try{dsEntryWire(m,isPreM,e)}catch(er){}if(isMob()&&isPreM)try{mobEntry(m,e,st,isPreM)}catch(er){}
const b=m.querySelector('#del');if(b)b.onclick=async()=>{const x=entries.find(z=>z.id===e.id);if(x&&x.link){await unlink(x)}await del('entries/'+e.id);close()}});
}
async function unlink(x){const p=purchases.find(q=>q.id===x.link);if(!p)return;const n={...p};if(x.kind==='prepaid')delete n.prepaid;if(x.kind==='payoff')delete n.payoff;delete n.id;await save('purchases/'+p.id,n)}

async function saveGoals(g){const c=JSON.parse(JSON.stringify(cfg));c.goals=g;cfg=T({...cfg,goals:g});await save('config/main',c)}
const goalEs=g=>entries.filter(e=>e.kind==='goal'&&(e.link===g.id||(!e.link&&e.name==='Meta: '+g.name)));
const goalSaved=g=>Math.round((g.deps||[]).reduce((a,d)=>a+(d.v||0),0)*100)/100;
function goalSync(g){if(!g.deps){g.deps=goalEs(g).map(e=>({id:e.id,v:e.value||0,m:e.month,d:e.date,c:e.cat,t:e.ord||0}))}else if(loaded.e){g.deps=g.deps.filter(d=>entries.some(e=>e.id===d.id)||Date.now()-(d.t||0)<20000)}g.saved=goalSaved(g)}
async function goalDeposit(g,amt){const mk=KEYS[cur];const td=todayIso();const cats=cfg.categories||[];const cat=cats.includes('Despesas Extras')?'Despesas Extras':cats[0];const id=uid();const date=td.slice(0,7)===mk?td:mk+'-01';const t=Date.now();
(g.deps=g.deps||[]).push({id,v:amt,m:mk,d:date,c:cat,t});g.saved=goalSaved(g);
await save('entries/'+id,{month:mk,date,name:'Meta: '+g.name,type:'Saída',cat,card:'',value:amt,paid:true,ord:t,link:g.id,kind:'goal'})}
async function goalWithdraw(g,amt){let rest=amt;const used=[];const ds=(g.deps||[]).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||'')||(b.t||0)-(a.t||0));
for(const d of ds){if(rest<=0.004)break;used.push(d.m);if(d.v<=rest+0.004){rest-=d.v;g.deps=g.deps.filter(x=>x.id!==d.id);await del('entries/'+d.id)}else{const nv=Math.round((d.v-rest)*100)/100;rest=0;d.v=nv;await save('entries/'+d.id,{month:d.m,date:d.d,name:'Meta: '+g.name,type:'Saída',cat:d.c,card:'',value:nv,paid:true,ord:d.t||Date.now(),link:g.id,kind:'goal'})}}
g.saved=goalSaved(g);return used}
function goalsModal(){
modal('<h3>Metas de economia</h3><div id="gb"></div>',async()=>true,m=>{
m.querySelector('#mc').style.display='none';m.querySelector('#ms').textContent='Fechar';m.querySelector('.mdl').style.width='min(400px,100%)';
const body=m.querySelector('#gb');let conf=null,opn=null;const fb={};const KINDS=['Conta','Poupança','Cofrinho'];
const gtag=g=>{const a=accOf(g.acc);if(!a&&!g.kind)return'';const bg=a?a.color:'#5A5954';return `<span class="tag" style="background:${esc(bg)};color:${esc(onC(bg))};width:auto;padding:0 9px;margin-top:5px"><i></i>${esc((a?a.name:'')+(a&&g.kind?' · ':'')+(g.kind||''))}</span>`};
const accSel=(id,v)=>`<select data-gs="${id}" data-f="acc"><option value="">Sem conta</option>${accsOf().map(a=>`<option value="${esc(a.id)}" ${a.id===v?'selected':''}>${esc(a.name)}</option>`).join('')}</select>`;
const kindSel=(id,v)=>`<select data-gs="${id}" data-f="kind">${KINDS.map(k=>`<option ${k===v?'selected':''}>${k}</option>`).join('')}</select>`;
const paint=()=>{const gs=cfg.goals||[];body.innerHTML=(gs.length?gs.map(g=>{goalSync(g);const pct=g.target>0?Math.min(100,Math.round(g.saved/g.target*100)):0;const done=g.target>0&&g.saved>=g.target;const col=done?'#4E8A14':mix('#378ADD','#4E8A14',pct/100);const C=2*Math.PI*22;
return `<div class="goal ${done?'done':''}"><div class="grow"><div class="gring"><svg width="52" height="52" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="27" cy="27" r="22" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(pct/100*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 27 27)"/></svg><span>${done?'✓':pct+'%'}</span></div><div class="gbody"><div class="gtop"><b>${esc(g.name)}</b><span>${done?'Meta atingida':money(g.saved)+' de '+money(g.target)+' · faltam '+money(g.target-g.saved)}</span></div>${gtag(g)}<div class="gact"><input id="ga-${g.id}" placeholder="Valor" inputmode="decimal"><button class="gp" data-g="add" data-id="${g.id}">Guardar</button><button data-g="sub" data-id="${g.id}">Retirar</button><button data-g="more" data-id="${g.id}" aria-label="Mais">⋯</button></div>${fb[g.id]?`<div class="gfb">${esc(fb[g.id])}</div>`:''}</div></div>${opn===g.id?`<div class="gmore">${accSel(g.id,g.acc||'')}${kindSel(g.id,g.kind||'Conta')}<button data-g="del" data-id="${g.id}" style="color:var(--neg)">${conf===g.id?'Confirmar exclusão':'Excluir meta'}</button></div>`:''}</div>`}).join(''):'<p class="hint">Nenhuma meta ainda. Crie a primeira abaixo.</p>')+`<div class="hint" style="margin-top:12px">Nova meta</div><div class="gnew"><input id="gn" placeholder="Nome, por exemplo Viagem"><input id="gt" placeholder="Valor da meta" inputmode="decimal" style="max-width:130px"></div><div class="gnew" style="margin-top:6px">${accSel('new','')}${kindSel('new','Conta')}</div><div class="gnew" style="margin-top:6px"><button class="btn pri" data-g="new" style="flex:1">Criar meta</button><button class="btn" data-g="accs" style="flex:1">Gerenciar contas</button></div><p class="hint">Ao guardar, o valor entra como saída no mês aberto. Ao retirar ou excluir, o dinheiro volta para o Restante e some dos lançamentos.</p>`};
paint();
body.addEventListener('change',async e=>{const t=e.target;if(!t.dataset.gs||t.dataset.gs==='new')return;const gs=JSON.parse(JSON.stringify(cfg.goals||[]));const g=gs.find(x=>x.id===t.dataset.gs);if(!g)return;g[t.dataset.f]=t.value;await saveGoals(gs);paint()});
body.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!t.dataset.g)return;const gs=JSON.parse(JSON.stringify(cfg.goals||[]));const id=t.dataset.id;const g=gs.find(x=>x.id===id);
if(t.dataset.g==='accs'){m.innerHTML='';accountsModal(()=>goalsModal());return}
if(t.dataset.g==='more'){opn=opn===id?null:id;conf=null;paint();return}
if(t.dataset.g==='new'){const n=body.querySelector('#gn').value.trim();const v=num(body.querySelector('#gt').value);if(!n||!v||v<=0)return;const sel=body.querySelectorAll('[data-gs="new"]');gs.push({id:uid(),name:n,target:v,saved:0,acc:sel[0].value,kind:sel[1].value});await saveGoals(gs)}
else if(t.dataset.g==='add'||t.dataset.g==='sub'){const v=num(body.querySelector('#ga-'+id).value);if(!g)return;if(!v||v<=0){fb[id]='Digite um valor.';paint();return}
goalSync(g);
if(t.dataset.g==='add'){await goalDeposit(g,v);fb[id]='Guardado '+money(v)+'. Saiu do Restante de '+MLONG[ym(KEYS[cur])[1]-1]+'.'}
else{const before=goalSaved(g);if(before<=0){fb[id]='Não há nada guardado para retirar.';paint();return}const take=Math.min(v,before);const used=await goalWithdraw(g,take);const ms=[...new Set(used)].map(k=>MLONG[ym(k)[1]-1]);fb[id]=money(take)+' voltaram para o Restante'+(ms.length?' de '+ms.join(', '):'')+'.'}
await saveGoals(gs)}
else if(t.dataset.g==='del'){if(conf!==id){conf=id;paint();return}conf=null;opn=null;const ids=new Set([...(g.deps||[]).map(d=>d.id),...goalEs(g).map(e=>e.id)]);const pr=saveGoals(gs.filter(x=>x.id!==id));paint();await pr;await saveMany([...ids].map(x=>['entries/'+x,undefined]))}
paint()})})}
function copyMonth(){const mk=KEYS[cur];const[y,mo]=ym(mk);const t=y*12+mo;const nk=Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0');const[ny,nm]=ym(nk);
modal(`<h3>Copiar ${MLONG[mo-1]} para ${MLONG[nm-1]}</h3><p class="hint" style="font-size:13px">Copia os valores das linhas fixas de ${MLONG[mo-1]} para ${MLONG[nm-1]}, como energia e internet com o valor que você ajustou. Valores que você já ajustou em ${MLONG[nm-1]} serão trocados. As parcelas de ${MLONG[nm-1]} já aparecem sozinhas.</p>`,async()=>{
const c=JSON.parse(JSON.stringify(cfg));const r=Object.assign({from:KEYS[0],to:KEYS[KEYS.length-1]},c.range||{});if(KEYS.indexOf(nk)<0){c.range={from:r.from,to:nk};await save('config/main',c)}
await saveMany(cfg.model.map((x,i)=>[i,ovr[mk+'-'+i]]).filter(([i,o])=>o&&o.value!=null).map(([i,o])=>['ovr/'+nk+'-'+i,{value:o.value}]));
curKey=nk;if(KEYS.indexOf(nk)>=0){cur=KEYS.indexOf(nk);rr()}},m=>{m.querySelector('#ms').textContent='Copiar'})}

function backupObj(){return{app:'minhas-financas',v:1,at:new Date().toISOString(),cfg:JSON.parse(JSON.stringify(cfg)),purchases:purchases.map(p=>({...p})),entries:entries.map(e=>({...e})),ovr:JSON.parse(JSON.stringify(ovr)),...(subs.length?{subs:T(subs)}:{}),...(icApps.length?{icones:T(icApps)}:{})}}
function backupCsv(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';let o=['Mês;Data;Nome;Tipo;Categoria;Cartão;Valor;Pago'];KEYS.forEach(k=>{const m=month(k);m.model.filter(r=>!r.off).concat(m.free).forEach(r=>o.push([k,r.date,r.name,r.type,r.cat,r.card||'',String(Math.round((r.value||0)*100)/100).replace('.',','),r.paid?'sim':'não'].map(q).join(';')))});o.push('');o.push('Compras;Data;Cartão;Total;Parcelas;Início');purchases.forEach(p=>o.push([p.name,p.date,p.card,String(p.total).replace('.',','),p.n===0?'recorrente':p.n,p.first].map(q).join(';')));return '﻿'+o.join('\r\n')}
async function dlFile(name,text){const d=await claude.use('downloads');if(!d)throw new Error('nodl');await d.save({filename:name,data:text})}
function validateBackup(b){const isO=o=>o&&typeof o==='object'&&!Array.isArray(o);const isD=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
if(!isO(b)||b.app!=='minhas-financas')return 'arquivo de outro programa';if(!isO(b.cfg))return 'faltam as configurações';
for(const k of ['cards','model','categories'])if(b.cfg[k]!==undefined&&!Array.isArray(b.cfg[k]))return 'configuração "'+k+'" inválida';
const bad=k=>/^(__proto__|constructor|prototype)$/.test(k);
for(const [col,list] of [['purchases',b.purchases],['entries',b.entries],['subs',b.subs]]){if(list===undefined)continue;if(!Array.isArray(list))return col+' inválido';const seen=new Set();for(const x of list){if(!isO(x)||typeof x.id!=='string'||!x.id||x.id.includes('/')||bad(x.id))return col+': item sem identificação válida';if(seen.has(x.id))return col+': identificação repetida';seen.add(x.id);if(typeof x.name!=='string')return col+': item sem nome';if(col==='subs'){const nn=v=>v===undefined||typeof v==='number'&&isFinite(v),mk=v=>v===undefined||/^\d{4}-\d{2}$/.test(v),it=v=>v===undefined||Number.isInteger(v)&&v>0&&v<=100,pr=x.promo;if(!/^(mes|dentro|pago)$/.test(x.tipo)||![x.normal,x.v,x.pago,x.off,x.ord].every(nn)||!it(x.dia)||x.dia>31||!it(x.meses)||!mk(x.desde)||!mk(x.fimMk)||(x.fim!==undefined&&!isD(x.fim))||(x.cont!==undefined&&!isD(x.cont))||(x.quando!==undefined&&!isD(x.quando))||(x.onde!==undefined&&typeof x.onde!=='string')||(x.img!==undefined&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.img))||(pr!==undefined&&!(isO(pr)&&typeof pr.v==='number'&&it(pr.meses)&&pr.meses&&isD(pr.ini)))||(x.tipo==='mes'&&!x.dia)||(x.tipo==='pago'&&!(x.quando&&x.meses)))return 'assinatura "'+x.name+'" inválida'}if(col==='purchases'&&(typeof x.total!=='number'||!isFinite(x.total)))return 'compra "'+x.name+'" com valor inválido';if(col==='entries'&&(x.value!=null&&(typeof x.value!=='number'||!isFinite(x.value))||x.date!==undefined&&!isD(x.date)))return 'lançamento "'+x.name+'" inválido'}}
if(b.icones!==undefined&&!(Array.isArray(b.icones)&&new Set(b.icones.map(x=>x&&x.id)).size===b.icones.length&&b.icones.every(x=>isO(x)&&/^[\w-]{1,60}$/.test(x.id||'')&&!bad(x.id)&&typeof x.name==='string'&&IC_IMG.test(x.img||'')&&(x.pal===undefined||typeof x.pal==='string'))))return 'ícones inválidos';
if(b.ovr!==undefined){if(!isO(b.ovr))return 'ajustes inválidos';for(const k of Object.keys(b.ovr))if(bad(k)||!isO(b.ovr[k]))return 'ajuste "'+k+'" inválido'}return null}
async function restoreBackup(b,onP){if(!b||b.app!=='minhas-financas'||!b.cfg)throw new Error('x');
/* só envia o que é diferente do que já está salvo; tudo em poucos pedidos (antes era um pedido por registro) */
const L=[['config/main',b.cfg]];let same=0;const put=(p,d)=>{if(shadow[p]!==undefined&&sk(shadow[p])===sk(d))same++;else L.push([p,d])};
const plan=(col,list,cur0)=>{const ids=new Set(list.map(x=>x.id));for(const x of cur0)if(!ids.has(x.id))L.push([col+'/'+x.id,undefined]);for(const x of list){const d={...x};delete d.id;put(col+'/'+x.id,d)}};
plan('purchases',b.purchases||[],purchases);plan('entries',b.entries||[],entries);plan('subs',b.subs||[],subs);const ics=(b.icones||[]).map(x=>({...x,id:'ic-'+x.id}));plan('config',ics,icApps.map(x=>({...x,id:'ic-'+x.id})));const O=b.ovr||{};for(const k of Object.keys(ovr))if(!(k in O))L.push(['ovr/'+k,undefined]);for(const k of Object.keys(O))put('ovr/'+k,O[k]);
const todos=[{path:'config/main',data:b.cfg}];for(const [col,l] of [['purchases',b.purchases],['entries',b.entries],['subs',b.subs],['config',ics]])for(const x of l||[]){const d={...x};delete d.id;todos.push({path:col+'/'+x.id,data:d})}for(const k of Object.keys(O))todos.push({path:'ovr/'+k,data:O[k]});
const antes_=T(cfg);if(onP&&db.restaurar)onP(0,todos.length);
try{await saveMany(L,(n,m)=>{if(onP)onP(n+same,m+same)},todos)}catch(e){if(db.restaurar){cfg=antes_;ugrp=null;try{buildKeys();bump();rr()}catch(x){}}throw e}
if(onP&&db.restaurar)onP(todos.length,todos.length)}

const TRS=`
<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>`;
async function accountsModal(after){
const list=JSON.parse(JSON.stringify(accsOf()));
const h=()=>`<h3>Contas</h3><p class="hint" style="margin-top:0">Usadas no Pix, no débito e nas metas.</p>${list.map((a,i)=>`<div class="mcell" style="margin-bottom:6px"><div class="mtop"><input type="color" data-ac="${i}" value="${esc(a.color)}" style="width:28px;height:28px;border:0;padding:0;background:none;flex:none"><input class="mname" data-an="${i}" value="${esc(a.name)}"><button class="trb" data-ad="${i}" aria-label="Remover conta">${TRS}</button></div><div class="mf" style="gap:14px"><label class="csub" style="display:flex;gap:5px;align-items:center"><input type="checkbox" data-ap="${i}" ${a.pix?'checked':''} style="width:auto"> Pix</label><label class="csub" style="display:flex;gap:5px;align-items:center"><input type="checkbox" data-ab="${i}" ${a.deb?'checked':''} style="width:auto"> Débito</label></div></div>`).join('')}<div class="btns" style="margin:6px 0 10px"><button class="btn sm2" data-aadd="1">+ Nova conta</button></div>`;
modal('<div id="ab"></div>',async m=>{rd(m);const c=JSON.parse(JSON.stringify(cfg));c.accounts=list;cfg=T({...cfg,accounts:list});await save('config/main',c);if(after)setTimeout(after,0)},(m,close)=>{
const body=m.querySelector('#ab');const paint=()=>{body.innerHTML=h()};paint();if(after){const bk=()=>{close();after()};m.querySelector('.mback').onclick=bk;m.querySelector('#mc').onclick=bk}
window.rd=window.rd||null;
body.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;rd(m);if(t.dataset.ad!=null){list.splice(+t.dataset.ad,1);paint()}else if(t.dataset.aadd){list.push({id:uid(),name:'Nova conta',color:'#378ADD',pix:true,deb:true});paint()}})});
function rd(m){m.querySelectorAll('[data-an]').forEach(i=>{list[+i.dataset.an].name=i.value.trim()||list[+i.dataset.an].name});m.querySelectorAll('[data-ac]').forEach(i=>{list[+i.dataset.ac].color=i.value});m.querySelectorAll('[data-ap]').forEach(i=>{list[+i.dataset.ap].pix=i.checked});m.querySelectorAll('[data-ab]').forEach(i=>{list[+i.dataset.ab].deb=i.checked})}
}

async function delMonth(k){
uHold++;try{await delMonth2(k)}finally{uHold--;uFlush()}}
async function delMonth2(k){
const cb=T(cfg);uLabel={lb:'Mês excluído',n:MLONG[ym(k)[1]-1]+' '+ym(k)[0]};
const es=entries.filter(x=>x.month===k);await saveMany(es.map(e=>['entries/'+e.id,undefined]).concat(Object.keys(ovr).filter(x=>x.startsWith(k+'-')).map(x=>['ovr/'+x,undefined])));
const first=KEYS[0],last=KEYS[KEYS.length-1];
await saveCfgPatch(c=>{c.hidden=(c.hidden||[]).filter(x=>x!==k);c.shown=(c.shown||[]).filter(x=>x!==k);if(KEYS.length>1){const r=Object.assign({from:first,to:last},c.range||{});if(k===first)c.range={from:KEYS[1],to:r.to};else if(k===last)c.range={from:r.from,to:KEYS[KEYS.length-2]}}});
buildKeys();if(!KEYS.includes(curKey)){cur=Math.min(Math.max(0,cur),KEYS.length-1);curKey=KEYS[cur]}else cur=KEYS.indexOf(curKey);
uAdd('config/main',cb,T(cfg));
bump();rr()}

/* conta sem dados: restaurar um backup ou começar do zero (a tela fica em entrada.js) */
function cfgZero(){const de=todayIso().slice(0,7),[y,m]=ym(de),ate=(m===1?y:y+1)+'-'+String(m===1?12:m-1).padStart(2,'0');
return{accounts:T(ACCDEF),autoHide:true,cards:[],categories:['Saldo mês anterior','Renda Recorrente','Renda Extra','Despesas Recorrentes','Despesas Extras','VR/VA','Investido/Guardado','Pagar fatura','Quitar compra'],goals:[],hidden:[],shown:[],model:[{name:'Saldo mês anterior',type:'Entrada',cat:'Saldo mês anterior',card:'',day:1,value:null}],range:{from:de,to:ate},theme:{mode:'auto',ac:'#378ADD'},vis:'etq'}}
function contaVazia(){if(!window.FZT)return;FZT.vazia({sobra:purchases.length+entries.length+Object.keys(ovr).length>0,
ler:async f=>{let b;try{b=JSON.parse(await f.text())}catch(e){throw new Error('Esse arquivo não é um backup do app.')}const v=validateBackup(b);if(v)throw new Error('Esse arquivo não pode ser restaurado: '+v+'.');return b},
restaurar:async(b,p)=>{bkQ++;try{await restoreBackup(b,p)}finally{bkQ--}bkSet(0);UH=[];uPersist();toast('Backup restaurado.')},
zero:async()=>{bkQ++;try{await save('config/main',cfgZero())}finally{bkQ--}},
sair:window.financasSair?()=>window.financasSair(false):null})}
