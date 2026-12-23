/* Minhas Finanças — conflito entre aparelhos.
   Parte 1 (sem tela): compara a versão de antes, a minha e a do outro aparelho, junta o que não se choca e separa o que precisa de escolha.
   Parte 2: a janela em que a pessoa escolhe. Quem grava é o supabase-adapter.js. */
var CONFLITO=(function(){
'use strict';
var obj=function(x){return x&&typeof x==='object'&&!Array.isArray(x)};
var cp=function(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))};
/* texto igual para dados iguais, em qualquer ordem de campos (o banco devolve os campos em outra ordem) */
function txt(x){return x===undefined?'':JSON.stringify(x,function(k,v){return obj(v)?Object.keys(v).sort().reduce(function(a,q){a[q]=v[q];return a},{}):v})}
var igual=function(a,b){return txt(a)===txt(b)};

/* campos que andam juntos: se cada aparelho mexeu num deles, a pessoa escolhe (ex.: um mudou o valor, o outro marcou como pago) */
var GRUPOS={entries:[['value','paid','disc','late'],['date','month'],['pay','split'],['type','cat'],['prepay','for','card','cobre']],ovr:[['value','paid','disc','late','ant'],['pay','split']],subs:[['normal','promo','v','pago'],['tipo','onde','host','modo'],['fim','fimMk']],purchases:[['total','pr','end','n','parcel','first','payoff','prepaid','card','date']]};
/* diferença que não muda dinheiro: fica a deste aparelho, sem perguntar */
var CALADO={ord:1,ic:1,kind:1,link:1,img:1,off:1,cont:1,key:1,lan:1};
var IGUALADOS={ok:1,st:1};   /* {mês: situação}: junta mês a mês */

/* devolve {m,t,campos}: m = tudo junto com a MINHA versão no que se choca; t = tudo junto com a do OUTRO; campos = o que se choca */
function campos(col,b,m,t){
  b=b||{};var M=cp(m),TT=cp(m),ch=[],mm={},tt={},ks={};
  [b,m,t].forEach(function(x){Object.keys(x).forEach(function(k){ks[k]=1})});ks=Object.keys(ks);
  ks.forEach(function(k){if(!igual(b[k],m[k]))mm[k]=1;if(!igual(b[k],t[k]))tt[k]=1});
  var pe=function(o,k,v){if(v===undefined)delete o[k];else o[k]=cp(v)},choque={};
  (GRUPOS[col]||[]).forEach(function(g){var gm=g.filter(function(k){return mm[k]}),gt=g.filter(function(k){return tt[k]});
    if(gm.length&&gt.length&&g.some(function(k){return !igual(m[k],t[k])}))g.forEach(function(k){if((mm[k]||tt[k])&&!igual(m[k],t[k]))choque[k]=1})});
  ks.forEach(function(k){
    if(choque[k]){ch.push(k);pe(TT,k,t[k]);return}
    if(!tt[k]||igual(m[k],t[k]))return;
    if(!mm[k]){pe(M,k,t[k]);pe(TT,k,t[k]);return}
    if(IGUALADOS[k]&&obj(m[k])&&obj(t[k])){var r=campos('',b[k]||{},m[k],t[k]);pe(M,k,r.m);pe(TT,k,r.t);if(r.campos.length)ch.push(k);return}
    if(k==='tags'&&Array.isArray(m[k])&&Array.isArray(t[k])){var l=lista(b[k]||[],m[k],t[k]);pe(M,k,l.v);pe(TT,k,l.v);return}
    if(CALADO[k])return;
    ch.push(k);pe(TT,k,t[k])});
  return{m:M,t:TT,campos:ch.sort()}
}
/* listas simples (tags, categorias, meses escondidos): soma o que cada um pôs e tira o que cada um tirou */
function lista(b,m,t){var B=b.map(txt),TX=t.map(txt),M=m.map(txt);return{v:m.filter(function(x,i){return TX.indexOf(M[i])>=0||B.indexOf(M[i])<0}).concat(t.filter(function(x,i){return M.indexOf(TX[i])<0&&B.indexOf(TX[i])<0})).map(cp)}}

/* ---------- configurações: um registro só com tudo dentro ---------- */
var CHAVE={accounts:'id',cards:'name',goals:'id',summary:'id',chart:'k',trash:'p',tpl:'id'};
var DINHEIRO={cards:['limit'],goals:null};   /* null = qualquer campo pergunta */
var ass=function(L){return(L||[]).map(function(r){return[r.name,r.cat,r.type,r.card||''].join('|')})};
var ROT={limit:'limite',value:'valor',day:'dia',start:'começo',end:'fim',saved:'guardado',target:'meta',name:'nome'};
/* devolve {m,t,campos:[{rot,a,b}]} ou {refazer:'motivo'} */
function config(b,m,t){
  b=b||{};var M=cp(m),TT=cp(m),ch=[],ks={};[b,m,t].forEach(function(x){Object.keys(x).forEach(function(k){ks[k]=1})});var pe=function(k,v,w){if(v===undefined)delete M[k];else M[k]=cp(v);w=w===undefined?v:w;if(w===undefined)delete TT[k];else TT[k]=cp(w)},refaz='';
  Object.keys(ks).forEach(function(k){
    if(refaz||igual(b[k],t[k])||igual(m[k],t[k]))return;
    if(igual(b[k],m[k])){pe(k,t[k]);return}
    if(k==='model'){var r=linhas(b[k]||[],m[k]||[],t[k]||[]);if(r.refazer){refaz=r.refazer;return}pe(k,r.m,r.t);ch=ch.concat(r.campos);return}
    if(k==='range'&&m[k].from&&t[k].from){pe(k,{from:m[k].from<t[k].from?m[k].from:t[k].from,to:m[k].to>t[k].to?m[k].to:t[k].to});return}
    if(k==='lastBackup'){pe(k,m[k]>t[k]?m[k]:t[k]);return}
    if(Array.isArray(m[k])&&Array.isArray(t[k])){
      if(CHAVE[k]){var q=porChave(k,CHAVE[k],b[k]||[],m[k],t[k]);if(q.refazer){refaz=q.refazer;return}pe(k,q.m,q.t);ch=ch.concat(q.campos);return}
      if(m[k].concat(t[k]).every(function(x){return typeof x!=='object'})){pe(k,lista(b[k]||[],m[k],t[k]).v);return}
      return}
    if(obj(m[k])&&obj(t[k])){var z=campos('',b[k]||{},m[k],t[k]);pe(k,z.m);return}
  });
  return refaz?{refazer:refaz}:{m:M,t:TT,campos:ch}
}
function porChave(k,id,b,m,t){
  var ix=function(L){var o={};L.forEach(function(x){o[x&&x[id]]=x});return o},B=ix(b),M=ix(m),TT=ix(t),mm=[],tt=[],ch=[],refaz='';
  if([b,m,t].some(function(L){return Object.keys(ix(L)).length!==L.length||L.some(function(x){return !x||x[id]==null})}))return igualdade(k,m,t);
  m.forEach(function(x){var i=x[id],o=TT[i],a=B[i];
    if(!o){if(a){if(!igual(a,x)&&k!=='trash')refaz=k;return}mm.push(x);tt.push(x);return}
    var r=campos('',a||{},x,o),per=k==='goals'?r.campos:r.campos.filter(function(c){return(DINHEIRO[k]||[]).indexOf(c)>=0});
    mm.push(r.m);var alt=cp(r.m);per.forEach(function(c){alt[c]=cp(r.t[c]);ch.push({rot:(x.name||i)+' · '+(ROT[c]||c),a:x[c],b:o[c]})});tt.push(alt)});
  t.forEach(function(x){var i=x[id];if(M[i])return;if(B[i]){if(!igual(B[i],x)&&k!=='trash')refaz=k;return}mm.push(x);tt.push(x)});
  return refaz&&k!=='goals'?{refazer:refaz}:{m:mm,t:tt,campos:ch}
}
function igualdade(k,m,t){return k==='trash'||k==='tpl'?{m:m,t:m,campos:[]}:{refazer:k}}
/* linhas fixas: a posição de cada linha vale para os meses, então ordem e exclusão não podem ser misturadas */
function linhas(b,m,t){
  var A=ass(b),X=ass(m),Y=ass(t),so=function(P){return A.every(function(s,i){return P[i]===s})&&P.length>=A.length},mi=igual(A,X),ti=igual(A,Y);
  if(!mi&&!ti&&!igual(X,Y)&&!(so(X)&&so(Y)))return{refazer:'model'};
  if(!mi&&!ti&&!igual(X,Y)){var J=t.concat(m.slice(A.length).filter(function(r){return Y.indexOf(ass([r])[0])<0}));return pares(b,m.slice(0,A.length),t.slice(0,A.length),J.slice(A.length))}
  if(mi&&ti||igual(X,Y))return pares(mi?b:m.map(function(){return{}}),m,t,[]);
  /* só um lado mudou a ordem, tirou ou pôs linhas: segue a ordem dele e leva junto o que o outro mudou em cada linha */
  var ordem=mi?t:m,outro=mi?m:t,O=ass(ordem),U=ass(outro),us={},falta='';
  if(new Set(A).size!==A.length)return{refazer:'model'};
  var mm=[],tt=[],ch=[];
  ordem.forEach(function(r,i){var j=U.indexOf(O[i]);if(j<0){mm.push(r);tt.push(r);return}us[j]=1;var a=b[A.indexOf(O[i])],p=pares([a],[mi?outro[j]:r],[mi?r:outro[j]],[]);mm.push(p.m[0]);tt.push(p.t[0]);ch=ch.concat(p.campos)});
  outro.forEach(function(r,j){if(!us[j]&&!igual(r,b[j]))falta='model'});
  return falta?{refazer:falta}:{m:mm,t:tt,campos:ch}
}
function pares(b,m,t,mais){var mm=[],tt=[],ch=[];m.forEach(function(x,i){var r=campos('',b[i]||{},x,t[i]||x);mm.push(r.m);var alt=cp(r.m);r.campos.forEach(function(c){if(!ROT[c])return;alt[c]=cp(r.t[c]);if(alt[c]===undefined)delete alt[c];ch.push({rot:(x.name||'Linha')+' · '+ROT[c],a:x[c],b:(t[i]||x)[c]})});tt.push(alt)});return{m:mm.concat(cp(mais)),t:tt.concat(cp(mais)),campos:ch}}

/* onde foi parar uma linha fixa quando o outro aparelho mudou a ordem: devolve o caminho certo, ou '' se ela foi excluída */
function caminhoOvr(path,b,t){
  var p=path.split('-'),i=+p.pop(),A=ass(b),B=ass(t);if(A[i]===B[i])return path;if(A[i]===undefined)return path;
  var j=B.indexOf(A[i]);if(j<0||B.indexOf(A[i],j+1)>=0||A.indexOf(A[i])!==i)return '';return p.join('-')+'-'+j
}
/* resultado de um registro: {tipo:'junto',data} | {tipo:'perguntar',m,t,campos,excl} | {tipo:'refazer'}. undefined = não existe */
function unir(path,b,m,t){
  var col=path.split('/')[0];
  if(igual(m,t))return{tipo:'junto',data:cp(m),igual:true};
  if(m===undefined)return igual(b,t)?{tipo:'junto',data:undefined}:{tipo:'perguntar',m:undefined,t:cp(t),campos:[],excl:'eu'};
  if(t===undefined)return igual(b,m)?{tipo:'junto',data:undefined}:{tipo:'perguntar',m:cp(m),t:undefined,campos:[],excl:'outro'};
  var r=path==='config/main'?config(b,m,t):campos(col,b,m,t);
  if(r.refazer)return{tipo:'refazer',motivo:r.refazer};
  return r.campos.length?{tipo:'perguntar',m:r.m,t:r.t,campos:r.campos}:{tipo:'junto',data:r.m}
}

/* ---------- a janela ---------- */
var NOMES={normal:'Preço normal',promo:'Promoção',tipo:'Como paga',onde:'Onde cobra',host:'Dentro de',modo:'Como entra',v:'Preço',pago:'Quanto pagou',cheio:'Preço sem desconto',meses:'Duração',dia:'Dia da cobrança',fim:'Cancelada em',fimMk:'Para de cobrar em',pr:'Mudança de preço',ex:'Extras da conta',end:'Encerra em',desde:'Desde',quando:'Pago em',name:'Nome',value:'Valor',date:'Data',month:'Mês',cat:'Categoria',type:'Tipo',card:'Cartão',pay:'Pagamento',split:'Pagamento dividido',paid:'Situação',tags:'Tags',why:'Motivo',disc:'Desconto',late:'Juros de atraso',total:'Total',n:'Parcelas',parcel:'Valor da parcela',first:'Primeira fatura',ok:'Meses confirmados',st:'Meses pagos',payoff:'Quitação',prepaid:'Pago antes','for':'Fatura de',prepay:'Antecipado',pal:'Palavra',cobre:'Compras pagas',ant:'Coberta pelo antecipado',start:'Começo',end:'Fim'};
var FORMA={pix:'Pix',debito:'Débito',dinheiro:'Dinheiro'};
function valor(k,v,din,d,path,conf){
  if(k==='value'){if(v==null&&path&&path.indexOf('ovr/')===0){var r=((conf||cfg)||{model:[]}).model[+path.split('-').pop()];v=r&&r.value}return v==null?'automático':din(v)}
  if(k==='paid')return v?'Pago':'A pagar';
  if(v==null||v==='')return '—';
  if(k==='normal'||k==='v'||k==='pago'||k==='cheio')return din(v);if(k==='tipo')return{mes:'Todo mês',dentro:'Dentro de outra conta',pago:'Já paguei adiantado'}[v]||String(v);if(k==='modo')return v==='pacote'?'Pacote fechado':'Extra';if(k==='meses')return v+(v===1?' mês':' meses');
  if(k==='promo')return din(v.v)+' por '+v.meses+(v.meses===1?' mês':' meses');if(k==='host')return 'outra conta';if(k==='fim'||k==='quando')return sd(v);if(k==='fimMk'||k==='desde')k='month';
  if(k==='pr')return v.map(function(x){return din(x.v)+' desde '+MN[+x.de.slice(5)-1].toLowerCase()}).join(', ')||'—';if(k==='ex')return v.map(function(x){return din(x.v)}).join(' + ')||'—';
  if(k==='total'||k==='parcel'||k==='disc')return din(v);
  if(k==='late'&&typeof v!=='object')return din(v);
  if(k==='cobre')return v.map(function(x){var p=purchases.find(function(z){return z.id===x});return p?p.name:''}).filter(Boolean).join(', ')||'—';
  if(k==='date')return sd(v);
  if(k==='month'||k==='first'||k==='for'||k==='payoff'||k==='start'||k==='end')return /^\d{4}-\d\d$/.test(v)?MN[+v.slice(5)-1]+' '+v.slice(0,4):String(v);
  if(k==='n')return v===0?'mensal':v===1?'à vista':v+'×';
  if(k==='pay')return [FORMA[v.m]||'',v.a?bName(v.a):''].filter(Boolean).join(' · ')||'—';
  if(Array.isArray(v))return v.map(function(x){return typeof x==='object'?'…':x}).join(', ')||'—';
  if(typeof v==='object'){var q=Object.keys(v).filter(function(x){return v[x]});return q.length?q.length+(q.length===1?' mês':' meses'):'nenhum'}
  if(v===true)return 'sim';if(v===false)return 'não';return String(v)
}
function titulo(c){var d=c.mine||c.theirs||c.base||{},col=c.path.split('/')[0];
  if(col==='config')return'';if(col==='ovr'){var p=c.path.slice(4).split('-'),r=cfg&&cfg.model[+p[2]];return((r&&r.name)||'Linha do mês')+' ('+MN[+p[1]-1]+')'}
  return d.name||(c.base&&c.base.name)||(col==='purchases'?'Compra':col==='subs'?'Assinatura':'Lançamento')}
function quando(em){if(!em)return'há pouco';var d=new Date(em),h=new Date();if(isNaN(d))return'há pouco';var hm=pad2(d.getHours())+':'+pad2(d.getMinutes());return(d.toDateString()===h.toDateString()?'hoje':pad2(d.getDate())+'/'+pad2(d.getMonth()+1))+' às '+hm}
var SETAS='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>';
/* L=[{path,base,mine,theirs,em,u}] (u = resposta de unir). Devolve ['m'|'t'] na mesma ordem. Não fecha sem escolha. */
function escolher(L){return new Promise(function(fim){
  var o=document.createElement('div'),i=0,sel='m',out=[],mostra=!hideV,din=function(v){return mostra?BRL.format(v):'R$ ••••'};
  o.id='cflov';o.className='ovl cfl';o.innerHTML='<div class="mdl" role="dialog" aria-modal="true" aria-label="Escolher versão"></div>';document.body.appendChild(o);var m=o.firstChild;
  var ta=document.getElementById('toast');if(ta)ta.className='';
  var linha=function(r,df){return '<div class="cfr'+(df?' df':'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'};
  function linhasDe(c,d,lado){
    var col=c.path.split('/')[0];
    if(col==='config')return c.u.campos.map(function(x){var v=lado==='m'?x.a:x.b;return linha([x.rot,typeof v==='number'?(/dia$/.test(x.rot)?String(v):din(v)):v==null||v===''?'—':typeof v==='object'?'mudou':/^\d{4}-\d\d$/.test(v)?valor('month',v):String(v)],true)}).join('');
    var base=col==='subs'?['tipo','normal'].filter(function(k){return d[k]!=null}):col==='purchases'?['total','n','card']:col==='ovr'?['value','paid']:['value','date','cat','paid'],ks=c.u.campos.concat(base.filter(function(k){return c.u.campos.indexOf(k)<0}));
    var ord=['name','total','value','n','parcel','first','date','month','type','cat','card','pay','split','disc','late','paid'];ks=ks.filter(function(k){return k!=='month'||c.u.campos.indexOf('date')<0});ks.sort(function(a,b){return(ord.indexOf(a)+99)%99-(ord.indexOf(b)+99)%99});
    return ks.map(function(k){return linha([NOMES[k]||'Outro detalhe',NOMES[k]?valor(k,d[k],din,d,c.path):(d[k]===undefined?'sem':'com alteração')],c.u.campos.indexOf(k)>=0)}).join('')}
  function quadro(l,t,h,corpo){return '<button type="button" class="cfv'+(sel===l?' on':'')+'" data-l="'+l+'" role="radio" aria-checked="'+(sel===l)+'"><div class="cft"><u>'+(sel===l?'✓':'')+'</u><div><b>'+t+'</b><small>'+esc(h)+'</small></div></div>'+corpo+'</button>'}
  function pinta(){
    var c=L[i],n=titulo(c),e=c.u.excl,q=quando(c.em),assi=c.path.indexOf('subs/')===0,compra=assi||c.path.indexOf('purchases/')===0,um=assi?'uma assinatura':'uma compra',Ao=assi?'A assinatura':'A compra',oq=compra?'a compra':'o lançamento',h,a,b,tx,bt;
    if(e==='outro'){h='"'+n+'" foi '+(compra?'excluída':'excluído')+' no outro aparelho';tx='Você alterou aqui '+(compra?um:'um lançamento')+' que o outro aparelho excluiu.';a=quadro('m','Manter com a sua alteração','neste aparelho, agora',linhasDe(c,c.u.m,'m'));b=quadro('t','Excluir','no outro aparelho',''+'<p>'+(compra?Ao:'O lançamento')+' sai da lista.</p>');bt=sel==='m'?'Manter':'Excluir'}
    else if(e==='eu'){h='"'+n+'" mudou no outro aparelho';tx='Você excluiu aqui '+(compra?um:'um lançamento')+' que o outro aparelho alterou.';a=quadro('m','Excluir','neste aparelho, agora','<p>'+(compra?Ao:'O lançamento')+' sai da lista.</p>');b=quadro('t','Manter com a alteração do outro','no outro aparelho, '+q,linhasDe(c,c.u.t,'t'));bt=sel==='m'?'Excluir':'Manter'}
    else{h=n?'"'+n+'" mudou nos dois aparelhos':'As configurações mudaram nos dois aparelhos';tx='Escolha qual fica. Em laranja está o que é diferente.';a=quadro('m','Neste aparelho','agora',linhasDe(c,c.u.m,'m'));b=quadro('t','No outro aparelho',q,linhasDe(c,c.u.t,'t'));bt='Ficar com esta'}
    m.innerHTML='<div class="cfh"><i>'+SETAS+'</i><h3>'+esc(h)+'</h3></div><p class="cfp">'+tx+'</p>'+(L.length-i>1?'<div class="cfa"><button type="button" class="btn" data-todos="m">Todos deste aparelho</button><button type="button" class="btn" data-todos="t">Todos do outro</button></div>':'')+'<div class="cfg2" role="radiogroup">'+a+b+'</div><div class="cfn">A versão que você não escolher fica guardada no histórico por 30 dias.'+(hideV?' <button type="button" class="cfo" data-ver="1">'+(mostra?'Esconder valores':'Mostrar valores')+'</button>':'')+'</div><div class="cfb"><span>'+(L.length>1?(i+1)+' de '+L.length:'')+'</span><button type="button" class="btn pri" data-ok="1">'+bt+'</button></div>'}
  function acaba(){o.remove();fim(out)}
  o.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;
    if(t.dataset.l){sel=t.dataset.l;pinta();var f=m.querySelector('[data-l="'+sel+'"]');if(f)f.focus()}
    else if(t.dataset.ver){mostra=!mostra;pinta()}
    else if(t.dataset.todos){while(out.length<L.length)out.push(t.dataset.todos);acaba()}
    else if(t.dataset.ok){out.push(sel);i++;sel='m';if(i>=L.length)acaba();else pinta()}});
  pinta();var pri=m.querySelector('[data-ok]');if(pri)pri.focus()
})}
return{valor:valor,nomes:NOMES,calado:CALADO,unir:unir,igual:igual,txt:txt,assinatura:ass,caminhoOvr:caminhoOvr,escolher:escolher,titulo:titulo,config:config}
})();
if(typeof window!=='undefined')window.CONFLITO=CONFLITO;
if(typeof module!=='undefined')module.exports=CONFLITO;
