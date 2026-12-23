/* Minhas Finanças — telas de entrada: login, falha ao carregar e conta vazia.
   Só desenha e devolve o que a pessoa fez; quem fala com o Supabase é o supabase-adapter.js. */
window.FZT=(function(){
'use strict';
var ic=function(d,n){return '<svg width="'+(n||20)+'" height="'+(n||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var OLHO=ic('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),ALERTA=ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.2v.1"/>'),
WIFI=ic('<path d="M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4.6-2.6M19 12.9a10 10 0 0 0-3.4-2.3M2 9.2A15 15 0 0 1 6.3 6.5M22 9.2A15 15 0 0 0 11 5M12 20v.1"/>'),
NUVEM=ic('<path d="M3 3l18 18M7 8.2A5.5 5.5 0 0 0 7 19h11M20.8 17.2A4.5 4.5 0 0 0 17.5 9.6 6.2 6.2 0 0 0 11 5.2"/>',30),CARTEIRA=ic('<path d="M3 7.5h16a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7.5 15.5 4v3.5M16.5 13.7v.1"/>',30);
/* tipo do problema -> aviso no login / texto na tela de falha */
var TXT={
  senha:['#e5484d',ALERTA,'E-mail ou senha incorretos. Confira e tente de novo.'],
  muitas:['#e5484d',ALERTA,'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'],
  net:['#f0a020',WIFI,'<b>Sem internet.</b> O que você digitou continua aqui.','Você está na sua conta, mas está sem internet. Nada foi perdido.'],
  resp:['#f0a020',WIFI,'<b>O servidor não respondeu.</b> Confira sua internet e tente de novo.','Você está na sua conta, mas o servidor não respondeu. Nada foi perdido.'],
  fora:['#f0a020',ALERTA,'<b>O serviço está fora do ar.</b> Não é a sua senha. Tente daqui a pouco.','O serviço que guarda seus dados está fora do ar. Tente daqui a pouco. Nada foi perdido.'],
  saiu:['#f0a020',ALERTA,'Esta conta foi desconectada deste aparelho. Entre de novo para continuar.'],
  outro:['#e5484d',ALERTA,'Não foi possível entrar agora. Tente de novo.','Algo deu errado ao buscar seus dados. Nada foi perdido.'],
  banco:['','','','O banco de dados precisa ser atualizado para esta versão do app (arquivo 5 da pasta 2-SUPABASE-sql). Nada foi perdido.'],
  lib:['','','','Uma parte do app não carregou. Confira sua internet e tente de novo.']
};
var RODA='<i class="rd"></i>',atual=null;
function aviso(t){var x=TXT[t]||TXT.outro;return '<div class="av" role="alert" style="--k:'+x[0]+'">'+x[1]+'<span>'+x[2]+'</span></div>'}
function abre(id,html){fecha();var o=document.createElement('div');o.id=id;o.className='fzt';o.innerHTML='<div class="fzc" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(o);atual=o;return o}
function fecha(id){if(atual&&(!id||atual.id===id)){atual.remove();atual=null}}
function ocupa(b,t){if(b.disabled)return;b.dataset.t=b.textContent;b.disabled=true;b.innerHTML=RODA+t}
function solta(b,t){b.disabled=false;b.textContent=t||b.dataset.t}

/* entrar(email,senha) devolve null se deu certo, ou o tipo do problema */
function login(entrar){return new Promise(function(ok){
  var o=abre('fz-login','<img class="ic" src="icon-192.png?i=2" alt=""><h2>Minhas Finanças</h2><p>Entre com a sua conta</p><form novalidate><div class="fd"><label for="fz-e">E-mail</label><input id="fz-e" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required></div><div class="fd"><label for="fz-p">Senha</label><input id="fz-p" type="password" autocomplete="current-password" required><button type="button" class="ol" aria-label="Mostrar senha" aria-pressed="false">'+OLHO+'</button></div><div id="fz-m"></div><button id="fz-b" type="submit" class="p">Entrar</button></form>');
  var q=function(s){return o.querySelector(s)},f=q('form'),e=q('#fz-e'),p=q('#fz-p'),m=q('#fz-m'),b=q('#fz-b'),ol=q('.ol');
  var mal=function(v){o.querySelectorAll('.fd').forEach(function(x){x.classList.toggle('mal',v)})};
  ol.onclick=function(){var v=p.type==='password';p.type=v?'text':'password';ol.setAttribute('aria-pressed',v);ol.setAttribute('aria-label',v?'Esconder senha':'Mostrar senha')};
  o.addEventListener('input',function(){mal(false)});
  try{if(sessionStorage.getItem('fz-saiu')){sessionStorage.removeItem('fz-saiu');m.innerHTML=aviso('saiu')}}catch(x){}
  f.addEventListener('submit',async function(ev){ev.preventDefault();if(b.disabled)return;m.innerHTML='';mal(false);
    if(!e.value.trim()||!p.value){m.innerHTML='<div class="av" role="alert" style="--k:#e5484d">'+ALERTA+'<span>Preencha o e-mail e a senha.</span></div>';(e.value.trim()?p:e).focus();return}
    ocupa(b,'Entrando…');var r='outro';
    try{r=await entrar(e.value.trim(),p.value)}catch(x){r='outro'}
    if(!r){fecha('fz-login');ok();return}
    m.innerHTML=aviso(r);mal(r==='senha');solta(b,r==='senha'?'Entrar':'Tentar de novo')});
})}

/* devolve 'de-novo' ou 'sair'. Se a internet voltar, tenta sozinho. */
function falha(tipo){return new Promise(function(ok){
  var o=document.getElementById('fz-falha'),tx=(TXT[tipo]||TXT.outro)[3]||TXT.outro[3];
  if(!o)o=abre('fz-falha','<div class="sy" style="--k:#f0a020">'+NUVEM+'</div><h2>Não consegui carregar seus dados</h2><p role="alert"></p><button type="button" class="p">Tentar de novo</button><button type="button" class="lk">Sair da conta</button>');
  var b=o.querySelector('.p'),s=o.querySelector('.lk');o.querySelector('p').textContent=tx;s.style.display=tipo==='lib'?'none':'';if(b.disabled)solta(b,'Tentar de novo');
  var fim=function(v){window.removeEventListener('online',volta);b.onclick=s.onclick=null;if(v==='de-novo')ocupa(b,'Tentando…');ok(v)},volta=function(){fim('de-novo')};
  window.addEventListener('online',volta);b.onclick=volta;s.onclick=function(){fim('sair')};
})}

/* conta sem configuração. h={ler(arquivo),restaurar(dados,progresso),zero(),sair(),sobra} ; fecha sozinha quando os dados aparecem */
function vazia(h){
  if(document.getElementById('fz-vazia'))return;
  var o=abre('fz-vazia','<div class="sy" style="--k:#0a7aff">'+CARTEIRA+'</div><h2>'+(h.sobra?'Faltam as configurações':'Esta conta está vazia')+'</h2><p>'+(h.sobra?'Seus lançamentos estão salvos, mas as configurações sumiram. Restaure o seu arquivo de backup.':'Se você já usava o app, restaure o seu arquivo de backup.')+'</p><div id="fz-vm"></div><input type="file" accept=".json,application/json" hidden><button type="button" class="p">Restaurar backup</button>'+(h.sobra?'':'<button type="button" class="q">Começar do zero</button><div class="hn">Começar do zero abre o mês atual sem nenhum lançamento. Dá para restaurar um backup depois.</div>')+(h.sair?'<button type="button" class="lk">Sair da conta</button>':''));
  var q=function(s){return o.querySelector(s)},p=q('.p'),z=q('.q'),fi=q('input'),l=q('.lk'),m=q('#fz-vm'),erro=function(t){m.innerHTML='<div class="av" role="alert" style="--k:#e5484d">'+ALERTA+'<span></span></div>';m.querySelector('span').textContent=t},trava=function(v){[z,l].forEach(function(x){if(x)x.disabled=v})};
  p.onclick=function(){fi.value='';fi.click()};
  fi.onchange=async function(){var f=fi.files[0];if(!f)return;m.innerHTML='';var d,ruim='';
    try{d=await h.ler(f)}catch(e){ruim=e.message}
    fi.value='';/* deixa escolher o mesmo arquivo de novo */
    if(ruim){erro(ruim);return}
    trava(true);ocupa(p,'Restaurando…');
    try{await h.restaurar(d,function(n,t){p.innerHTML=RODA+(n?'Restaurando… '+n+' de '+t:'Restaurando '+t+' registros…')})}catch(e){vazia(h);if(o.isConnected){solta(p,'Restaurar backup');trava(false);erro('Não foi possível restaurar agora. Confira sua internet e tente de novo.')}return}
    fecha('fz-vazia')};
  if(z)z.onclick=async function(){m.innerHTML='';p.disabled=true;ocupa(z,'Preparando…');try{await h.zero();fecha('fz-vazia')}catch(e){p.disabled=false;solta(z,'Começar do zero');erro('Não foi possível salvar agora. Confira sua internet e tente de novo.')}};
  if(l)l.onclick=function(){ocupa(l,'Saindo…');h.sair()};
}
return{login:login,falha:falha,vazia:vazia,fecha:fecha,ocupada:function(){var x=document.querySelector('#fz-vazia button.p,#fz-vazia button.q');return !!(x&&document.querySelector('#fz-vazia button:disabled'))}};
})();
