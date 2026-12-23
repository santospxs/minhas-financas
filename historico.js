/* Minhas Finanças — Histórico: como cada registro era antes de mudar (últimos 30 dias) e voltar para como era.
   Quem guarda é o banco (tabela docs_hist); aqui é só ler, mostrar e gravar de volta pelo caminho normal. */
const HIST=(()=>{
const C=CONFLITO,sv=(d,n)=>`<svg width="${n||17}" height="${n||17}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={alt:['#0a7aff',sv('<path d="M4 20l1-4L16 5l3 3L8 19z"/>')],exc:['#d23b3b',sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')],rec:['#b86e00',sv('<path d="M7 7h11l-3-3M17 17H6l3 3"/>')],res:['#7a4dff',sv('<path d="M4 9h10a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4"/>')],lin:['#5b6472',sv('<path d="M5 7h14M5 12h14M5 17h14"/>')]};
const din=v=>money(v),nome=v=>'"'+v+'"';

/* ---------- o que mudou nas configurações, em português ---------- */
function difCfg(a,b){a=a||{};b=b||{};const L=[],por=(k,id)=>[new Map((a[k]||[]).map(x=>[x[id],x])),new Map((b[k]||[]).map(x=>[x[id],x]))];
const itens=(k,id,sing,campos)=>{const [A,B]=por(k,id);for(const [i,x] of B)if(!A.has(i))L.push({t:sing+' '+nome(x.name||i)+' criado'.replace('o',/a$/.test(sing)?'a':'o')});for(const [i,x] of A)if(!B.has(i))L.push({t:sing+' '+nome(x.name||i)+' '+(/a$/.test(sing)?'excluída':'excluído')});
for(const [i,x] of B){const o=A.get(i);if(o)for(const [c,r,f] of campos)if(!C.igual(o[c],x[c]))L.push({t:(x.name||i)+': '+r,a:f(o[c]),b:f(x[c])})}};
const n=v=>v==null||v===''?'—':String(v),mes=v=>v?MN[+v.slice(5)-1]+' '+v.slice(0,4):'—',d$=v=>v==null?'—':din(v);
itens('cards','name','Cartão',[['limit','limite',d$]]);
itens('model','name','Linha',[['value','valor',d$],['day','dia',n],['start','começo',mes],['end','fim',mes]]);
itens('accounts','id','Conta',[['name','nome',n]]);itens('goals','id','Meta',[['name','nome',n],['target','meta',d$],['total','meta',d$],['saved','guardado',d$]]);
if(!L.length&&!C.igual(C.assinatura(a.model),C.assinatura(b.model)))L.push({t:'Ordem das linhas fixas'});
const vis=['theme','summary','chart','chartOpt','vis','logos','defs','categories','tags','tpl','lateCfg','range','hidden','shown','autoHide','bkRem','pjMin'];
if(!L.length&&vis.some(k=>!C.igual(a[k],b[k])))L.push({t:'Aparência ou preferências'});
return L}

/* ---------- transforma as linhas do banco em itens para mostrar ---------- */
/* est: o que já se sabe ao andar do mais novo para o mais antigo: {agora: Map(caminho -> como ficou depois), marcas: Map(lote -> dados da restauração)} */
function monta(rows,est){
const G=[],porLote=new Map();for(const r of rows){if(!porLote.has(r.lote)){porLote.set(r.lote,[]);G.push(r.lote)}porLote.get(r.lote).push(r)}
const out=[];
for(const lote of G){const R=porLote.get(lote),its=[];
if(R.length===1&&R[0].path==='config/restaurado'){est.marcas.set(R[0].data.lote,R[0].data);continue}
const cr=R.find(r=>r.path==='config/main'&&r.op!=='recusado'),depoisCfg=est.agora.get('config/main'),antesCfg=cr?cr.data:depoisCfg;
const mexeu=cr&&depoisCfg&&!C.igual(C.assinatura(cr.data.model),C.assinatura(depoisCfg.model));
for(const r of R){const col=r.path.split('/')[0],x={id:r.id,lote,path:r.path,op:r.op,em:r.em,antes:r.data,depois:r.op==='recusado'?undefined:est.agora.get(r.path),cfg:antesCfg,cfgDepois:depoisCfg};
if(r.op==='apagado')x.depois=undefined;if(r.op!=='recusado')est.agora.set(r.path,r.data);
if(col==='config'){if(r.path!=='config/main')continue;x.dif=difCfg(r.op==='recusado'?depoisCfg:r.data,r.op==='recusado'?r.data:depoisCfg);if(!x.dif.length)continue}
else if(r.op==='alterado'){x.campos=x.depois===undefined?[]:difCampos(r.data,x.depois);if(x.depois!==undefined&&!x.campos.length)continue}
its.push(x)}
const m=est.marcas.get(lote);
if(m){out.push({tipo:'res',em:R[0].em,lote,itens:R.filter(r=>r.op!=='recusado').map(r=>({path:r.path,antes:r.data})),n:m.total,novos:m.novos||[],modelo:depoisCfg&&depoisCfg.model,cfg:antesCfg});continue}
if(mexeu){const c=its.find(x=>x.path==='config/main');out.push({tipo:'lin',em:R[0].em,lote,dif:c?c.dif:[{t:'Ordem das linhas fixas'}],antes:cr.data.model.map(x=>x.name),depois:depoisCfg.model.map(x=>x.name)});its.filter(x=>x.path.indexOf('ovr/')!==0&&x!==c).forEach(x=>out.push(um(x)));continue}
if(its.length>8)out.push({tipo:'res',muitos:true,em:R[0].em,lote,itens:its.filter(x=>x.op!=='recusado').map(x=>({path:x.path,antes:x.antes})),n:its.length,novos:[],modelo:antesCfg&&antesCfg.model,cfg:antesCfg});
else its.forEach(x=>out.push(um(x)))}
return out}
const um=x=>({tipo:x.op==='recusado'?'rec':x.op==='apagado'?'exc':'alt',...x});
function difCampos(a,b){return [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k=>!C.igual(a[k],b[k])&&!C.calado[k]&&k!=='updated')}

/* ---------- textos ---------- */
const col=x=>x.path.split('/')[0];
function titulo(x){if(x.tipo==='res')return x.muitos?x.n+' registros mudaram juntos':'Backup restaurado';if(x.tipo==='lin')return 'Linhas fixas';if(col(x)==='config')return 'Configurações';
if(col(x)==='ovr'){const p=x.path.slice(4).split('-'),r=x.cfg&&x.cfg.model&&x.cfg.model[+p[2]];return((r&&r.name)||'Linha do mês')+' ('+MN[+p[1]-1]+')'}return x.antes.name||(x.depois&&x.depois.name)||(col(x)==='purchases'?'Compra':col(x)==='subs'?'Assinatura':'Lançamento')}
const val=(k,d,x)=>C.valor(k,d[k],din,d,x.path,x.cfg);
const totalDe=x=>col(x)==='subs'?val('tipo',x.antes,x):col(x)==='purchases'?val('total',x.antes,x):val('value',x.antes,x);
function resumo(x){const mais=n=>n>1?` e mais ${n-1}`:'';
if(x.tipo==='res')return x.muitos?'Dá para voltar todos de uma vez':x.n+' registros trocados de uma vez';
if(x.dif){const d=x.dif[0];return (x.tipo==='rec'?'Versão que você não escolheu: ':'')+esc(d.t)+(d.a!=null?` <s>${esc(d.a)}</s> → ${esc(d.b)}`:'')+mais(x.dif.length)}
const que=col(x)==='subs'?'Assinatura':col(x)==='purchases'?'Compra':col(x)==='ovr'?'Linha do mês':'Lançamento';
if(x.tipo==='exc')return (que==='Compra'||que==='Assinatura'?que+' excluída':col(x)==='ovr'?'Voltou ao automático':'Lançamento excluído')+', '+esc(totalDe(x));
if(x.tipo==='rec')return 'Versão que você não escolheu: '+esc(totalDe(x));
if(x.depois===undefined)return que+' alterad'+(que==='Lançamento'?'o':'a');
const ord=['value','total','paid','date','n','pay','cat','name'],k=x.campos.slice().sort((a,b)=>(ord.indexOf(a)+99)%99-(ord.indexOf(b)+99)%99)[0];
return C.nomes[k]?`${C.nomes[k]}: <s>${esc(val(k,x.antes,x))}</s> → ${esc(val(k,x.depois,x))}${mais(x.campos.length)}`:'Outro detalhe'+mais(x.campos.length)}
const hm=d=>pad2(d.getHours())+':'+pad2(d.getMinutes()),diaDe=d=>{const h=new Date(),o=new Date(h.getFullYear(),h.getMonth(),h.getDate()-1),s=d.toDateString();return s===h.toDateString()?'Hoje':s===o.toDateString()?'Ontem':d.getDate()+' de '+MLONG[d.getMonth()]};
const quando=em=>{const d=new Date(em),x=diaDe(d);return (/^\d/.test(x)?x:x.toLowerCase())+(/^\d/.test(x)?', ':', ')+'antes das '+hm(d)};

/* ---------- voltar ---------- */
const docAgora=p=>p==='config/main'?cfg:shadow[p];
/* devolve {gravar:[[caminho,dados]]} ou {nao:'motivo'} */
function plano(x){
const jaFoi='Já está assim agora.',modeloAgora=cfg.model;
if(x.tipo==='lin')return{nao:'Para mudar a ordem ou recriar uma linha, use Configurar > Mês. Voltar por aqui misturaria os meses.'};
if(x.tipo==='res'){
if(x.modelo&&!C.igual(C.assinatura(x.modelo),C.assinatura(modeloAgora)))return{nao:'As linhas fixas mudaram depois disso, então não dá para voltar tudo com segurança. Você ainda pode voltar cada item da lista ou restaurar um backup.'};
const tem=new Set(x.itens.map(i=>i.path)),L=x.itens.map(i=>[i.path,i.path==='config/main'?{...i.antes,trash:cfg.trash,lastBackup:cfg.lastBackup}:i.antes]);x.novos.forEach(p=>{if(!tem.has(p)&&p!=='config/main'&&shadow[p]!==undefined)L.push([p,undefined])});
const V=L.filter(([p,d])=>!C.igual(docAgora(p),d));return V.length?{gravar:V,junto:true}:{nao:jaFoi}}
if(col(x)==='config'){let n;
if(x.tipo==='rec'){if(!C.igual(C.assinatura(x.antes.model),C.assinatura(modeloAgora)))return{nao:'As linhas fixas são outras agora, então não dá para usar essa versão com segurança. Ajuste em Configurar.'};n={...x.antes}}
else{const u=C.unir('config/main',x.depois,x.antes,cfg);if(u.tipo==='refazer')return{nao:'Isso mudou de novo depois, então não dá para voltar com segurança. Ajuste em Configurar.'};n=u.tipo==='junto'?u.data:u.m}
n.trash=cfg.trash;n.lastBackup=cfg.lastBackup;return C.igual(n,cfg)?{nao:jaFoi}:{gravar:[['config/main',n]]}}
let p=x.path;if(col(x)==='ovr'&&x.cfg){p=C.caminhoOvr(p,x.cfg.model||[],modeloAgora||[]);if(!p)return{nao:'Essa linha fixa não existe mais. Crie a linha de novo em Configurar > Mês.'}}
return C.igual(shadow[p],x.antes)?{nao:jaFoi}:{gravar:[[p,x.antes]],path:p}}

/* ---------- a janela ---------- */
function abrir(){
const {o,close}=bkWin('<div id="hsc"></div>');o.classList.add('hsw','cfl');const c=o.querySelector('#hsc'),mdl=o.querySelector('.mdl');
let itens=[],est=null,ult=null,fim=false,carregando=false,erro=false,f='tudo',rol=0,aberto=null,ocup=false;
const FL=[['tudo','Tudo',()=>true],['alt','Alterados',x=>x.tipo==='alt'||x.tipo==='lin'||x.tipo==='res'],['exc','Excluídos',x=>x.tipo==='exc'],['rec','Não escolhidos',x=>x.tipo==='rec']];
async function carrega(){if(carregando||fim)return;carregando=true;erro=false;lista();
try{if(!est){est={agora:new Map(Object.keys(shadow).filter(k=>k!=='config/main').map(k=>[k,shadow[k]])),marcas:new Map()};est.agora.set('config/main',T(cfg))}
let novos=0;while(!fim&&novos<15){const r=await db.historico(ult);fim=r.fim;if(r.linhas.length){ult=r.linhas[r.linhas.length-1].id;const L=monta(r.linhas,est);itens=itens.concat(L);novos+=L.length}}}
catch(e){erro=true;console.warn('histórico:',e&&(e.code||e.message))}
carregando=false;if(o.isConnected&&!aberto)lista()}
function lista(){aberto=null;const L=itens.filter(FL.find(x=>x[0]===f)[2]);let dia='',h='';
L.forEach(x=>{const d=new Date(x.em),n=diaDe(d);if(n!==dia){h+=(dia?'</div>':'')+`<div class="hsd">${n}</div><div class="hsg">`;dia=n}const [k,s]=IC[x.tipo];h+=`<button type="button" class="hsr" data-i="${itens.indexOf(x)}"><i style="--k:${k}">${s}</i><div><b>${esc(titulo(x))}</b><small>${resumo(x)}</small></div><em>${hm(d)}</em><u>›</u></button>`});if(dia)h+='</div>';
const pe=carregando?'<p class="hsp hsv">Carregando…</p>':erro?'<p class="hsp hsv">Não consegui carregar o histórico. Confira a internet.</p><button type="button" class="btn hsm" data-mais="1">Tentar de novo</button>':!fim?'<button type="button" class="btn hsm" data-mais="1">Ver mais antigos</button>':L.length?'':`<p class="hsp hsv">${f==='tudo'?'Nada mudou nos últimos 30 dias.':'Nada aqui nos últimos 30 dias.'}</p>`;
const fr=c.querySelector('.hsf'),fx=fr?fr.scrollLeft:0;
c.innerHTML=`<h3>Histórico</h3><p class="hsp">Como cada coisa era antes de mudar, nos últimos 30 dias. Toque para ver e voltar.</p><div class="hsf">${FL.map(x=>`<button type="button" data-f="${x[0]}" class="${f===x[0]?'on':''}" aria-pressed="${f===x[0]}">${x[1]}</button>`).join('')}</div>${h}${pe}<div class="hsb"><button type="button" class="btn" data-x="close">Fechar</button></div>`;c.querySelector('.hsf').scrollLeft=fx;mdl.scrollTop=rol}
function quadro(t,h,x,d,on,difs){const base=col(x)==='subs'?['tipo','normal','onde'].filter(k=>(d||x.antes)[k]!=null):col(x)==='purchases'?['total','n','card']:col(x)==='ovr'?['value','paid']:['value','date','cat','paid'],ks=[...new Set(base.concat(difs))].filter(k=>C.nomes[k]&&(k!=='month'||!difs.includes('date')));
return `<div class="cfv${on?' on':''}"><div class="cft"><div><b>${t}</b><small>${h}</small></div></div>${d?ks.map(k=>`<div class="cfr${difs.includes(k)?' df':''}"><span>${C.nomes[k]}</span><b>${esc(val(k,d,x))}</b></div>`).join(''):`<p>${col(x)==='ovr'?'Sem nada marcado neste mês.':'Não existe mais.'}</p>`}</div>`}
function detalhe(x){aberto=x;const pl=plano(x),eraH=quando(x.em);let h='',bt='Voltar para como era',nota='Se voltar, a versão de agora também fica guardada aqui.';
if(x.tipo==='res'){bt=x.muitos?'Voltar todos':'Desfazer a restauração';h=`<p class="hsp">${x.muitos?`${x.n} registros mudaram ao mesmo tempo`:`Um backup com ${x.n} registros foi restaurado`} ${eraH.replace('antes das','às')}. ${x.muitos?'Voltar':'Desfazer'} deixa tudo como era antes disso. O que você mudou depois nesses registros também volta, mas fica guardado no histórico.</p>`;nota=''}
else if(x.tipo==='lin')h=`<div class="cfg2"><div class="cfv on"><div class="cft"><div><b>Como era</b><small>${eraH}</small></div></div><p>${x.antes.map(esc).join('<br>')}</p></div><div class="cfv"><div class="cft"><div><b>Como ficou</b></div></div><p>${x.depois.map(esc).join('<br>')}</p></div></div>`;
else if(col(x)==='config')h=`<p class="hsp">${x.tipo==='rec'?'Diferenças da versão que você não escolheu:':'O que mudou:'}</p><div class="hsg">${x.dif.slice(0,30).map(d=>`<div class="hsr hsx"><div><b>${esc(d.t)}</b>${d.a!=null?`<small><s>${esc(d.a)}</s> → ${esc(d.b)}</small>`:''}</div></div>`).join('')}</div>`;
else{const p=pl.path||x.path,ag=shadow[p],df=ag?difCampos(x.antes,ag):[];if(x.tipo==='exc'&&!ag)bt='Trazer de volta';if(x.tipo==='rec')bt='Usar esta versão';if(!ag)nota='';h=`${ag&&df.length?'<p class="hsp">Em laranja está o que é diferente.</p>':''}<div class="cfg2">${quadro(x.tipo==='rec'?'Versão que você não escolheu':'Como era',x.tipo==='rec'?eraH.replace('antes das','às'):eraH,x,x.antes,true,df)}${quadro('Como está agora',ag?'':'',x,ag,false,df)}</div>`}
c.innerHTML=`<h3>${esc(titulo(x))}</h3>${h}<p class="cfn" id="hsn" role="status">${pl.nao?esc(pl.nao):nota}</p><div class="hsb"><button type="button" class="btn" data-lista="1">Fechar</button>${pl.nao?'':`<button type="button" class="btn pri" data-volta="1">${bt}</button>`}</div>`;mdl.scrollTop=0}
async function volta(b){const pl=plano(aberto),n=c.querySelector('#hsn');if(pl.nao){n.textContent=pl.nao;b.remove();return}ocup=true;b.disabled=true;const t=b.textContent;b.textContent='Voltando…';
try{if(pl.junto)await db.batch(pl.gravar.map(([p,d])=>d===undefined?{path:p,del:true}:{path:p,data:T(d)}));else for(const [p,d] of pl.gravar)await save(p,T(d));
close();const cf=document.querySelector('.ovl.cfg #mc');if(cf)cf.click();try{buildKeys();bump();rr()}catch(e){}setTimeout(()=>{if(Date.now()-(window.__lastFail||0)>1500)toast(aberto.tipo==='res'?'Pronto, tudo voltou para como era.':'Pronto, voltou para como era.')},650)}
catch(e){n.textContent='Não foi possível voltar agora. Nada mudou. Confira a internet e tente de novo.';b.disabled=false;b.textContent=t}ocup=false}
o.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||ocup)return;const d=t.dataset;
if(d.x==='close')close();else if(d.f){f=d.f;rol=0;lista();const L=itens.filter(FL.find(x=>x[0]===f)[2]);if(!L.length&&!fim)carrega()}else if(d.mais){rol=mdl.scrollTop;carrega()}else if(d.i!=null){rol=mdl.scrollTop;detalhe(itens[+d.i])}else if(d.lista)lista();else if(d.volta)volta(t)});
carrega()}

/* ---------- sair ---------- */
function sair(todos,b){if(!todos){b.disabled=true;window.financasSair(false);return}
const {o,close}=bkWin('<h3>Sair de todos os aparelhos?</h3><p class="hsp" id="hsq" style="margin-bottom:0" role="status">Este aparelho sai agora. Os outros saem em até 5 minutos se o app estiver aberto, ou assim que ele for aberto. Seus dados continuam salvos, e para entrar de novo é só usar o e-mail e a senha.</p><div class="hsb"><button type="button" class="btn" data-x="no">Cancelar</button><button type="button" class="btn pri" data-s="1">Sair de todos</button></div>');o.classList.add('hsw');
o.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.x){close();return}if(!t.dataset.s)return;t.disabled=true;t.textContent='Saindo…';
try{await window.financasSair(true)}catch(x){o.querySelector('#hsq').textContent='Não foi possível sair dos outros aparelhos agora. Confira a internet e tente de novo. Você continua conectado.';t.disabled=false;t.textContent='Sair de todos'}})}
return{abrir,sair,monta,difCfg,plano}
})();
