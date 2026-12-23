/* Minhas Finanças — adaptador Supabase
 * Faz o app funcionar fora do Claude sem alterar o código do app:
 * recria `claude.use('db')` (documentos + onSnapshot) e `claude.use('downloads')`.
 * Segurança: usa SOMENTE a chave pública (anon) de config.js. A proteção real dos dados
 * é o RLS do banco (schema.sql). NUNCA coloque a chave service_role em nenhum arquivo do site.
 */
(function(){
'use strict';
var CFG=window.FINANCAS_CONFIG||{};
var TABLE='docs';
function fail(msg){var o=document.getElementById('fz-erro');if(!o){o=document.createElement('div');o.id='fz-erro';o.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--bg,#E7EBE0);color:var(--tx,#1f2a14);font-family:inherit;text-align:center;font-size:15px;line-height:1.5';document.body.appendChild(o)}o.textContent=msg}
function checkCfg(){
  if(!CFG.SUPABASE_URL||!CFG.SUPABASE_ANON_KEY||/COLE_AQUI|SEU-PROJETO/.test(CFG.SUPABASE_URL+CFG.SUPABASE_ANON_KEY)){fail('Falta configurar o arquivo config.js (URL e chave anon do Supabase). Veja o LEIAME.');return false}
  if(/service_role/i.test(CFG.SUPABASE_ANON_KEY)||/^\s*sb_secret_/i.test(CFG.SUPABASE_ANON_KEY)||(function(){try{return JSON.parse(atob(CFG.SUPABASE_ANON_KEY.split('.')[1])).role==='service_role'}catch(e){return false}})()){fail('ERRO DE SEGURANÇA: config.js contém uma chave secreta (service_role / sb_secret). Troque pela chave pública (publishable / anon).');return false}
  return true;
}
var sb=null,uid=null,cache=new Map(),listeners=[],ready=null,chan=null;
/* cache = o que está na tela (inclui o que ainda está sendo salvo). srv = o último estado confirmado do banco: path -> {rev,data}.
   O banco dá um número de versão novo a cada gravação e ele nunca se repete: com ele o app sabe se algo mudou em outro aparelho. */
var srv=new Map(),pend=new Map(),foi=new Map(),maior=0,NADA={rev:0,data:undefined};
var estado=function(p){return srv.get(p)||NADA};
/* antes = como cada registro era quando a janela aberta agora foi aberta. Se o outro aparelho mudar algo com a janela aberta,
   ao salvar o app compara com o que a pessoa VIU, e não com o que chegou depois. */
var antes=new Map(),semJanela=0;
function janela(){return [].some.call(document.querySelectorAll('.ovl,.menu'),function(x){return x.id!=='cflov'&&x.classList.contains('ovl')})}
setInterval(function(){if(!antes.size)return;if(janela()){semJanela=0;return}if(++semJanela>=3){antes.clear();semJanela=0}},1000);
/* chegou do banco (tempo real ou ressincronização). novo={rev,data} ou null (excluído). Devolve true se a tela mudou por causa de outro aparelho */
function chegou(p,novo){
  var a=srv.get(p);
  if(novo){maior=Math.max(maior,novo.rev);if(a&&novo.rev<=a.rev)return false;if(!a&&foi.has(p)&&novo.rev<=foi.get(p).rev)return false}
  else if(!a)return false;
  var mudou=!a||!novo||!CONFLITO.igual(a.data,novo.data);
  var minha=novo&&jobs.some(function(j){return j.itens.some(function(o){return o.path===p&&!o.del&&CONFLITO.igual(o.data,novo.data)})});/* eco da minha própria gravação */
  if(mudou&&!minha&&janela()&&!antes.has(p))antes.set(p,a||NADA);
  if(novo)srv.set(p,novo);else srv.delete(p);
  if(pend.get(p))return false;
  return assenta([p])
}
/* sem nada sendo salvo, a tela mostra exatamente o que está no banco */
function assenta(L){
  var m=L.filter(function(p){if(pend.get(p))return false;var s=srv.get(p);if(s?cache.has(p)&&CONFLITO.igual(cache.get(p),s.data):!cache.has(p))return false;if(s)cache.set(p,s.data);else cache.delete(p);return true});
  if(m.length)notify(m);return m.length>0
}

/* só avisa quem depende do que mudou (paths); sem paths, avisa todos */
function notify(paths){listeners.slice().forEach(function(l){if(!paths||paths.some(function(p){return l.pre?p.indexOf(l.pre)===0:p===l.key}))l.fn()})}
function snapDoc(path){var has=cache.has(path);return{exists:has,id:path.split('/').pop(),data:function(){return has?JSON.parse(JSON.stringify(cache.get(path))):undefined}}}
function snapCol(col){var pre=col+'/',docs=[];cache.forEach(function(v,k){if(k.indexOf(pre)===0&&k.indexOf('/',pre.length)<0){docs.push({id:k.slice(pre.length),exists:true,data:function(){return JSON.parse(JSON.stringify(v))}})}});docs.sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0});return{docs:docs,size:docs.length,empty:!docs.length}}

async function fetchAll(){
  var m=new Map(),from=0,step=1000;
  for(;;){
    var r=await sb.from(TABLE).select('path,data,rev').order('path').range(from,from+step-1);
    if(r.error)throw Object.assign(r.error,{status:r.status||r.error.status});
    r.data.forEach(function(x){m.set(x.path,{rev:x.rev,data:x.data})});if(r.data.length<step)break;from+=step;
  }
  return m;
}
async function loadAll(){srv=await fetchAll();cache=new Map();srv.forEach(function(v,k){cache.set(k,v.data);maior=Math.max(maior,v.rev)})}
function subscribe(){
  if(chan)return;
  chan=sb.channel('docs-'+uid).on('postgres_changes',{event:'*',schema:'public',table:TABLE,filter:'user_id=eq.'+uid},function(p){
    if(restaurando)return;/* são os avisos da minha própria restauração; no fim a tela é trocada de uma vez */
    if(p.eventType==='DELETE'){var o=p.old||{};if(!o.path||(o.user_id&&o.user_id!==uid))return;
      var f=foi.get(o.path);if(f&&!f.visto&&Date.now()-f.t<15000){f.visto=true;return}/* fui eu que excluí */
      if(chegou(o.path,null))remoteNote()}
    else if(p.new&&p.new.path){if(p.new.data===undefined){resync('grande');return}/* registro grande demais para o tempo real */
      if(chegou(p.new.path,{rev:p.new.rev,data:p.new.data}))remoteNote()}
  }).subscribe(function(st){
    if(st==='SUBSCRIBED'){resync('canal')}
    else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){/* a reconexão traz SUBSCRIBED de novo; ao voltar ao app ou à internet ressincronizamos */}
  });
}

/* ---------- sincronização: avisos e ressincronização ---------- */
var inflight=0,lastSync=0,noteAt=0,syncing=false;
function say(msg){try{if(typeof window.toast==='function')window.toast(msg)}catch(e){}}
/* aviso sobre o que aconteceu com a mudança: o "Desfazer" dela não pode cobrir este aviso nem valer para algo que não ficou como a pessoa pediu */
function diz(msg){window.__lastFail=Date.now();say(msg)}
function remoteNote(){var t=Date.now();if(t-noteAt<4000)return;noteAt=t;say('Atualizado: alguém (outro aparelho seu) alterou dados.')}
/* Busca tudo de novo e só troca o que está na tela se algo for diferente.
   Não roda enquanto há gravação em andamento (para não desfazer uma alteração que ainda está sendo salva). */
async function resync(why){
  if(!sb||!uid)return;if(syncing){if(why==='falhou')setTimeout(function(){resync(why)},800);return}
  if(inflight>0){setTimeout(function(){resync(why)},800);return}
  var t=Date.now();if(why!=='canal'&&why!=='falhou'&&why!=='grande'&&t-lastSync<1000)return;
  syncing=true;
  try{
    var teto=maior,m=await fetchAll();
    if(inflight>0){syncing=false;setTimeout(function(){resync(why)},800);return}
    var changed=false;m.forEach(function(v,k){if(chegou(k,v))changed=true});
    Array.from(srv.keys()).forEach(function(k){if(!m.has(k)&&srv.get(k).rev<=teto&&chegou(k,null))changed=true});
    lastSync=Date.now();
    if(changed&&(why!=='canal'||ready_once))say('Dados atualizados (houve mudanças em outro aparelho).');
    ready_once=true;
    tent=0;
  }catch(e){/* sem internet agora: tenta de novo quando voltar. Depois de uma gravação que falhou, insiste por um tempo */
    if(why==='falhou'&&tent<20){tent++;setTimeout(function(){resync('falhou')},Math.min(1000*tent,10000))}}
  syncing=false;
}
var ready_once=false,tent=0;
function offBanner(on){
  var b=document.getElementById('fz-off');
  if(!on){if(b)b.remove();return}
  if(b)return;
  b=document.createElement('div');b.id='fz-off';b.setAttribute('role','status');
  b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99998;padding:max(6px,env(safe-area-inset-top)) 12px 6px;text-align:center;font-size:12.5px;font-weight:600;background:#B3302F;color:#fff';
  b.textContent='Sem internet — o que você alterar agora pode não ser salvo.';
  document.body.appendChild(b);
}
window.addEventListener('offline',function(){offBanner(true)});
window.addEventListener('online',function(){offBanner(false);resync('online');acessoVale()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){resync('voltou');acessoVale()}});
if(typeof navigator!=='undefined'&&navigator.onLine===false){document.addEventListener('DOMContentLoaded',function(){offBanner(true)})}

/* ---------- entrada: sessão, login e primeira carga (as telas ficam em entrada.js) ---------- */
/* nada fica esperando para sempre: passou do prazo, vira erro e a pessoa pode tentar de novo */
function prazo(p,ms){return new Promise(function(ok,no){var t=setTimeout(function(){no(Object.assign(new Error('prazo'),{prazo:true}))},ms);Promise.resolve(p).then(function(v){clearTimeout(t);ok(v)},function(e){clearTimeout(t);no(e)})})}
/* que tipo de problema foi: senha | muitas | net | resp | fora | sessao | outro */
function motivo(e){
  var s=+(e&&e.status)||0,c=String(e&&e.code||''),m=String(e&&(e.message||e.details)||e||'');
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return 'net';
  if(c==='invalid_credentials'||/invalid login credentials/i.test(m))return 'senha';
  if(c==='42703'||c==='PGRST202'||c==='PGRST204')return 'banco';
  if(s===429||/rate.?limit/i.test(c))return 'muitas';
  if(s>=500)return 'fora';
  if(e&&e.prazo||/failed to fetch|networkerror|load failed|network request|fetch failed/i.test(m)||(e&&e.name==='AuthRetryableFetchError'))return 'resp';
  if(s===401||c==='PGRST301'||c==='PGRST303'||/jwt|refresh.?token|session.*(missing|not found)/i.test(c+' '+m))return 'sessao';
  return 'outro';
}
/* sai só neste aparelho; funciona mesmo sem internet */
async function sairDaqui(){
  try{await prazo(sb.auth.signOut({scope:'local'}),4000)}catch(e){}
  try{Object.keys(localStorage).forEach(function(k){if(/sb-.+-auth-token/.test(k))localStorage.removeItem(k.replace(/^TESTE:/,''))})}catch(e){}
}
async function entrar(email,senha){
  try{var r=await prazo(sb.auth.signInWithPassword({email:email,password:senha}),20000);if(r.error)throw r.error;uid=r.data.session.user.id;return null}
  catch(e){console.warn('login:',e&&(e.code||e.message));var t=motivo(e);return t==='sessao'?'senha':t}
}
/* só termina com a pessoa dentro e os dados carregados */
async function entrada(){
  for(;;){
    try{
      if(!uid){var g=await prazo(sb.auth.getSession(),15000);if(g.error&&motivo(g.error)!=='sessao')throw g.error;if(g.data.session)uid=g.data.session.user.id;else await window.FZT.login(entrar)}
      await prazo(loadAll(),30000);
      window.FZT.fecha();return;
    }catch(e){
      console.warn('carregar:',e&&(e.code||e.message));
      var t=motivo(e);
      if(t==='sessao'){await sairDaqui();uid=null;window.FZT.fecha();continue}
      if(await window.FZT.falha(t)==='sair'){await sairDaqui();uid=null;window.FZT.fecha();await window.FZT.login(entrar)}
    }
  }
}

/* só o endereço deste projeto (vale junto com a trava do index.html: o navegador exige as duas) */
function trava(){
  var u;try{u=new URL(CFG.SUPABASE_URL).host}catch(e){return}
  var m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content="connect-src 'self' https://"+u+" wss://"+u+" https://itunes.apple.com https://*.mzstatic.com";document.head.appendChild(m)
}
/* o acesso ainda vale? "Sair de todos" em outro aparelho encerra a sessão no servidor; aqui o app percebe e sai também. Sem internet, não faz nada */
var viu=0,euSai=false;
async function acessoVale(forca){
  if(!sb||!uid||document.visibilityState==='hidden'||(!forca&&Date.now()-viu<60000))return;viu=Date.now();
  try{
    var r=await prazo(sb.auth.getUser(),15000),e=r&&r.error;if(!e)return;
    var s=+e.status||0,c=String(e.code||''),n=String(e.name||''),m=String(e.message||'');
    if(c==='session_not_found'||c==='user_not_found'||c==='session_expired'||c==='refresh_token_not_found'||n==='AuthSessionMissingError'||(s===403&&/session/i.test(m))){await sairDaqui();location.reload()}
  }catch(x){}
}

async function init(){
  if(window.top!==window.self){fail('Por segurança, o app não abre dentro de outra página.');throw new Error('moldura')}
  if(!checkCfg())throw new Error('config');
  trava();
  if(!window.supabase||!window.supabase.createClient){await window.FZT.falha('lib');location.reload();return new Promise(function(){})}
  sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
  await entrada();
  sb.auth.onAuthStateChange(function(ev){if(ev!=='SIGNED_OUT')return;if(!euSai)try{sessionStorage.setItem('fz-saiu','1')}catch(e){}location.reload()});
  subscribe();
  setTimeout(function(){acessoVale(true)},1500);setInterval(function(){acessoVale(true)},300000);
}

/* ---------- gravar ----------
   Uma gravação por vez, na ordem em que foi feita. Cada item leva a versão que a pessoa viu; o banco grava tudo ou nada.
   Se o outro aparelho mudou algo, o CONFLITO junta o que dá e pergunta o resto. */
var fila=Promise.resolve();
async function rpc(nome,p){var r=await prazo(sb.rpc(nome,{p:p}),30000);if(r.error)throw Object.assign(r.error,{status:r.status||r.error.status});return r.data}
function gravar(ops,onP,forcar){
  var m=new Map();ops.forEach(function(o){m.delete(o.path);m.set(o.path,o)});
  var L=Array.from(m.values()).map(function(o){return{path:o.path,del:!!o.del,data:o.del?undefined:JSON.parse(JSON.stringify(o.data===undefined?null:o.data)),visto:antes.get(o.path)||estado(o.path)}});
  if(!L.length)return Promise.resolve();
  var job={itens:L,forcar:!!forcar,cfg:cache.get('config/main'),onP:onP,n:L.length};
  L.forEach(function(o){antes.delete(o.path);if(o.del)cache.delete(o.path);else cache.set(o.path,o.data);pend.set(o.path,(pend.get(o.path)||0)+1)});
  if(!L.some(function(o){return o.path==='config/main'})&&antes.has('config/main'))job.cfg=antes.get('config/main').data;
  jobs.push(job);notify(L.map(function(o){return o.path}));inflight++;
  var p=fila.then(function(){return executa(job)});fila=p.catch(function(){});return p;
}
var jobs=[];
function solta(L){L.forEach(function(p){var n=(pend.get(p)||0)-1;if(n>0)pend.set(p,n);else pend.delete(p)})}
async function executa(job){
  var todos=job.itens.map(function(o){return o.path}),ok=false;
  try{await tenta(job,todos);ok=true;if(job.onP)try{job.onP(job.n,job.n)}catch(e){}}
  finally{
    /* não salvou: ao tentar de novo, continua comparando com o que a pessoa tinha visto */
    if(!ok)job.itens.forEach(function(o){if(o.visto.rev!==estado(o.path).rev&&!antes.has(o.path))antes.set(o.path,o.visto)});
    jobs.splice(jobs.indexOf(job),1);inflight--;solta(todos);assenta(todos.concat('config/main'));if(!ok)setTimeout(function(){resync('falhou')},1500)}
}
async function tenta(job,todos){
  var it=job.itens,juntei=[],cm=it.find(function(o){return o.path==='config/main'});
  /* mudar a ordem das linhas fixas mexe em todos os meses: confere antes se não chegou nada novo */
  if(cm&&!job.forcar&&cm.visto.data&&cm.data&&!CONFLITO.igual(CONFLITO.assinatura(cm.visto.data.model),CONFLITO.assinatura(cm.data.model))&&it.some(function(o){return o.path.indexOf('ovr/')===0})){
    var F=await prazo(fetchAll(),30000),meus={};it.forEach(function(o){meus[o.path]=o});var novo=false;
    F.forEach(function(v,k){if(k.indexOf('ovr/')===0&&v.rev!==(meus[k]?meus[k].visto:estado(k)).rev)novo=true});F.forEach(function(v,k){chegou(k,v)});
    if(novo)return desiste(it,'model');
  }
  for(var volta=0;volta<12;volta++){
    /* linhas do mês são guardadas pela posição da linha fixa: se a ordem mudou no outro aparelho, corrige o endereço */
    var confere=!job.forcar&&!cm&&it.some(function(o){return o.path.indexOf('ovr/')===0});
    if(confere){
      var agora=estado('config/main').data,sumiu=[];
      if(agora&&job.cfg&&!CONFLITO.igual(CONFLITO.assinatura(agora.model),CONFLITO.assinatura(job.cfg.model)))it=it.filter(function(o){
        if(o.path.indexOf('ovr/')!==0||o.fixo)return true;var c=CONFLITO.caminhoOvr(o.path,job.cfg.model,agora.model);
        if(!c){sumiu.push(o);return false}if(c!==o.path){o.path=c;o.visto=estado(c);if(!o.del&&o.visto.data){var z=CONFLITO.unir(c,undefined,o.data,o.visto.data);if(z.data)o.data=z.data}if(todos.indexOf(c)<0){todos.push(c);pend.set(c,(pend.get(c)||0)+1)}}o.fixo=true;return true});
      if(sumiu.length){await guarda(sumiu);diz('Uma linha fixa foi excluída no outro aparelho. A sua mudança nela não foi salva.')}
      if(!it.length)return;
    }
    var P=it.map(function(o){var x=o.del?{path:o.path,del:true}:{path:o.path,data:o.data};if(!job.forcar)x.rev=o.visto.rev;return x});
    if(confere&&srv.has('config/main'))P.push({path:'config/main',conferir:true,rev:estado('config/main').rev});
    var r=await rpc('docs_salvar',P);
    if(r.ok){
      it.forEach(function(o){
        if(o.del){var v=srv.get(o.path);if(v)foi.set(o.path,{rev:Math.max(v.rev,o.visto.rev),t:Date.now()});srv.delete(o.path)}
        else{var n=r.revs[o.path];maior=Math.max(maior,n);if(n>=estado(o.path).rev)srv.set(o.path,{rev:n,data:o.data})}
        /* gravações seguintes do mesmo registro partem daqui */
        jobs.forEach(function(j){if(j===job)return;j.itens.forEach(function(q){if(q.path!==o.path)return;
          if(!q.del&&!o.del&&o.meu&&!CONFLITO.igual(o.meu,o.data)){var u=CONFLITO.unir(o.path,o.meu,q.data,o.data);if(u.tipo==='junto'||u.tipo==='perguntar'){var d=u.tipo==='junto'?u.data:u.m;if(d){q.data=d;cache.set(o.path,d)}}}
          q.visto=o.del?NADA:{rev:r.revs[o.path],data:o.data}})})});
      if(juntei.length)diz(juntei.length===1?'Juntei as mudanças dos dois aparelhos em "'+juntei[0]+'".':'Juntei as mudanças dos dois aparelhos em '+juntei.length+' registros.');
      return;
    }
    /* alguém mudou algo antes: compara antes × minha × do outro */
    var perg=[],refaz='';
    r.conflitos.forEach(function(c){
      var novoS=c.existe?{rev:c.rev,data:c.data}:NADA;if(c.existe){maior=Math.max(maior,c.rev);if(c.rev>estado(c.path).rev)srv.set(c.path,novoS)}else srv.delete(c.path);
      var o=it.find(function(x){return x.path===c.path});if(!o)return;/* só conferia as configurações: corrige o endereço na próxima volta */
      if(!o.meu)o.meu=o.data;
      var u=CONFLITO.unir(c.path,o.visto.data,o.del?undefined:o.data,novoS.data),x={path:c.path,base:o.visto.data,mine:o.del?undefined:o.data,theirs:novoS.data,em:c.em,u:u,o:o,novo:novoS};
      if(u.tipo==='refazer')refaz=u.motivo;
      else if(u.tipo==='perguntar')perg.push(x);
      else{if(!u.igual&&c.path!=='config/main'&&u.data!==undefined)juntei.push(CONFLITO.titulo(x));o.data=u.data;o.del=u.data===undefined;o.visto=novoS;if(o.del&&!novoS.rev)o.fora=true}
    });
    if(refaz)return desiste(it,refaz);
    if(perg.length){
      var L=await CONFLITO.escolher(perg),rec=[];
      perg.forEach(function(x,i){var meu=L[i]==='m',fica=meu?x.u.m:x.u.t,sai=meu?x.theirs:x.mine;if(sai!==undefined&&!CONFLITO.igual(sai,fica))rec.push({path:x.path,data:sai});
        x.o.data=fica;x.o.del=fica===undefined;x.o.visto=x.novo;if(CONFLITO.igual(fica,x.novo.data))x.o.fora=true});
      if(rec.length)await guarda(rec);
    }
    it=it.filter(function(o){return !o.fora});job.itens=it;if(!it.length)return;
  }
  throw new Error('muitas mudanças ao mesmo tempo');
}
async function guarda(L){L=L.filter(function(o){return o.data&&typeof o.data==='object'}).map(function(o){return{path:o.path,data:o.data}});for(var i=0;i<L.length;i+=200)await rpc('docs_guardar',L.slice(i,i+200))}
/* não dá para juntar com segurança: fica o que está no banco e a pessoa refaz */
async function desiste(it,m){await guarda(it.filter(function(o){return o.path==='config/main'}));diz((m==='model'?'As linhas fixas mudaram':m==='cards'?'Os cartões mudaram':m==='accounts'?'As contas mudaram':'As configurações mudaram')+' no outro aparelho. Confira e faça a sua mudança de novo.')}

/* restaurar backup: o banco troca TUDO de uma vez ou não muda nada. docs=[{path,data}] é a lista completa de como deve ficar.
   Só muda a tela depois que o banco confirma. */
var restaurando=false;
function restaurarTudo(docs){
  docs=JSON.parse(JSON.stringify(docs));inflight++;
  var p=fila.then(async function(){
    restaurando=true;var revs=null,res=null,novos=docs.map(function(d){return d.path}).filter(function(p){return !srv.has(p)});
    try{
      try{res=await rpc('docs_restaurar',docs);revs=res.revs}
      catch(e){
        if(motivo(e)==='outro'||motivo(e)==='banco'||motivo(e)==='sessao')throw e;
        /* a conexão falhou: pode ter restaurado e só a resposta ter se perdido. Confere antes de dizer que deu errado */
        var F=null;try{F=await prazo(fetchAll(),15000)}catch(x){throw Object.assign(e,{semCerteza:true})}
        if(F.size!==docs.length||!docs.every(function(d){return F.has(d.path)&&CONFLITO.igual(F.get(d.path).data,d.data)}))throw e;
        revs={};F.forEach(function(v,k){revs[k]=v.rev});
      }
      var velhos=Array.from(srv.keys());srv=new Map();antes.clear();
      docs.forEach(function(d){srv.set(d.path,{rev:revs[d.path],data:d.data});maior=Math.max(maior,revs[d.path])});
      velhos.forEach(function(k){if(!srv.has(k))foi.set(k,{rev:maior,t:Date.now(),visto:true})});
    }finally{restaurando=false;inflight--}
    /* deixa uma marca no histórico para aparecer como uma restauração só, que dá para desfazer inteira */
    if(res&&res.lote)rpc('docs_guardar',[{path:'config/restaurado',data:{lote:res.lote,total:docs.length,novos:novos}}]).catch(function(){});
    assenta(velhos.concat(docs.map(function(d){return d.path}),Array.from(cache.keys())));
  });
  fila=p.catch(function(){setTimeout(function(){resync('falhou')},300)});return p;
}

var db={
  restaurar:restaurarTudo,
  /* histórico, do mais novo para o mais antigo. Mudanças feitas juntas (mesmo lote) nunca são cortadas no meio */
  historico:async function(antesDe){
    var L=[],q,r,n=100,desde=new Date(Date.now()-30*864e5).toISOString();
    for(var i=0;i<40;i++){
      q=sb.from('docs_hist').select('id,path,data,op,em,lote').gte('em',desde).order('id',{ascending:false}).limit(n);if(antesDe)q=q.lt('id',antesDe);
      r=await prazo(q,30000);if(r.error)throw r.error;L=L.concat(r.data);
      if(r.data.length<n)return{linhas:L,fim:true};
      antesDe=r.data[r.data.length-1].id;var lt=r.data[r.data.length-1].lote,k=L.length;while(k>0&&L[k-1].lote===lt)k--;
      if(k>0)return{linhas:L.slice(0,k),fim:false};n=500;
    }
    return{linhas:L,fim:false};
  },
  /* várias gravações de uma vez: ops=[{path,data}|{path,del:true}]. Grava todas ou nenhuma. forcar = não confere se mudou */
  batch:function(ops,onP,forcar){return gravar(ops,onP,forcar)},
  doc:function(path){return{
    set:function(data){return gravar([{path:path,data:data}])},
    delete:function(){return gravar([{path:path,del:true}])},
    onSnapshot:function(cb){var fn=function(){cb(snapDoc(path))},l={key:path,fn:fn};listeners.push(l);setTimeout(fn,0);return function(){listeners=listeners.filter(function(x){return x!==l})}}
  }},
  collection:function(col){return{
    onSnapshot:function(cb){var fn=function(){cb(snapCol(col))},l={pre:col+'/',fn:fn};listeners.push(l);setTimeout(fn,0);return function(){listeners=listeners.filter(function(x){return x!==l})}}
  }}
};

function download(o){
  var name=o.filename,type=/\.csv$/i.test(name)?'text/csv;charset=utf-8':/\.json$/i.test(name)?'application/json;charset=utf-8':'text/plain;charset=utf-8';
  var parts=/\.csv$/i.test(name)?['﻿',o.data]:[o.data];
  var url=URL.createObjectURL(new Blob(parts,{type:type})),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(url);a.remove()},1500);
}

window.claude={use:async function(name){
  if(name==='db'){if(!ready)ready=init();await ready;return db}
  if(name==='downloads')return{save:async function(o){download(o)}};
  throw new Error('capacidade desconhecida: '+name);
}};
/* todos=false: só este aparelho (funciona sem internet). todos=true: encerra em todos; se não conseguir, avisa e continua conectado */
window.financasSair=async function(todos){
  if(!sb)return;euSai=true;
  try{if(todos){var r=await prazo(sb.auth.signOut({scope:'global'}),15000);if(r&&r.error)throw r.error}else await sairDaqui()}catch(e){euSai=false;throw e}
  location.reload();
};
})();
