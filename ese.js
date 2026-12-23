/* Minhas Finanças — "E SE…?" (Projeção). Responde "posso comprar isso?" antes de gastar.
   Não tem conta própria: coloca a compra de mentira na memória, usa as contas de sempre (calculos.js, pjCalc, projData) e tira na hora.
   Nada é gravado. "Lançar essa compra" só abre a janela normal já preenchida; quem salva é a pessoa. */
(()=>{const mesN=(k,ano)=>MLONG[ym(k)[1]-1].toLowerCase()+(ano?' de '+ym(k)[0]:''),Mes=k=>{const t=mesN(k);return t[0].toUpperCase()+t.slice(1)},real=v=>money(v).replace(/ /g,'\u00a0');
function comCompra(lista,o,f){lista.push(o);bump();try{return f()}finally{const i=lista.indexOf(o);if(i>=0)lista.splice(i,1);bump()}}
const foto=()=>({D:SALDO.dados(),P:projData().out});
/* fatura sugerida: se a deste mês já foi paga ou já venceu no dia da compra, a próxima */
function faturaDe(st){const mk=KEYS[cur];if(st.fat&&KEYS.includes(st.fat)&&st.fat>=mk)return st.fat;const z=FECHA.fatura(st.card,st.d);if(z&&KEYS.includes(z)&&z>=mk)return z;/* cartão com dia de fechamento cadastrado */
const r=month(mk).model.find(x=>x.card===st.card);const px=addM(mk,1);
return r&&(r.paid||String(st.d)>r.date)&&KEYS.includes(px)?px:mk}
const parc=(v,n)=>Math.round(v/n*100)/100;
function conta(st){const v=num(st.v);if(!(v>0))return null;const mk=KEYS[cur],c=(cfg.cards||[]).find(x=>x.name===st.card);const base=foto();
const vista=comCompra(entries,{id:'__ese',month:mk,date:st.d,name:'Compra',type:'Saída',cat:'Despesas Extras',card:'',value:v,paid:false,ord:9e15,link:null,kind:null,pay:null},foto);
let cartao=null;if(c){const f=faturaDe(st),m0=month(mk).cards.find(x=>x.name===c.name)||{},f0=month(f).cards.find(x=>x.name===c.name)||{};
const p={id:'__ese',name:'Compra',card:c.name,date:st.d,total:v,n:st.n,first:f,ord:9e15,st:{[f]:'ok'},ok:{[f]:true}};
cartao={...comCompra(purchases,p,()=>({...foto(),fat:month(f).cards.find(x=>x.name===c.name)||{}})),f,f0,livre:c.limit!=null&&m0.livre!=null?m0.livre:null,nome:c.name,fim:addM(f,st.n-1)}}
return{v,mk,base,vista,cartao}}
/* resposta curta: pode, vai apertar ou não dá */
function resposta(st,R){const cartao=st.mode==='c',N=cartao?R.cartao:R.vista,B=R.base,D0=B.D,D1=N.D,past=D0.past;const m0=past?D0.fin:D0.fim[D0.mn],m1=past?D1.fin:D1.fim[D1.mn],lim=D0.lim,mes=mesN(R.mk);const dia=past?'':', no\u00a0dia\u00a0'+D1.mn;
if(cartao&&N.livre!=null&&R.v>N.livre+.004)return['r','Não cabe no limite',`O ${esc(N.nome)} tem ${real(Math.max(0,N.livre))} livres.`];
if(m1<-.004)return m0<-.004?['r','O dinheiro já não dá',`Mesmo sem essa compra, ${mes} chega a ${real(m0)}.`+(m1<m0-.004?` Com ela, chega a ${real(m1)}.`:'')]:['r','Vai faltar dinheiro',`${cartao?'Com a parcela, seu':'À vista, seu'} saldo fica negativo: chega a ${real(m1)}${dia}.`];
for(let i=1;i<N.P.length;i++){const a=B.P[i],b=N.P[i];if(b.v<-.004&&b.v<a.v-.004)return['l','Vai apertar em '+mesN(b.k),a.v<-.004?`${Mes(b.k)} já fecharia com ${real(a.v)}. Com essa compra, fecha com ${real(b.v)}.`:`${Mes(b.k)} fecharia com ${real(b.v)}.`]}
if(lim>0&&!past&&m1<lim-.004)return['l','Fica abaixo do seu mínimo',`Seu saldo chega a ${real(m1)}${dia}. Você pediu aviso abaixo de ${real(lim)}.`];
if(cartao&&Math.abs(D1.fin-D0.fin)<.005)return['g','Dá para comprar',`${Mes(R.mk)} não muda. A ${st.n>1?'1ª parcela':'compra'} entra na fatura de ${mesN(N.f)}.`];
return['g','Dá para comprar',past?`${Mes(R.mk)} fecha com ${real(D1.fin)}.`:`${cartao?'No cartão':'À vista'}, seu menor saldo até o fim do mês fica em ${real(m1)}${dia}.`]}
const linha=(a,b)=>`<div class="esr"><span>${a}</span><span>${b}</span></div>`,de=(a,b)=>`${real(a)} → <b class="${b<-.004?'lo':''}">${real(b)}</b>`;
pjEse=function(st){const mk=KEYS[cur],dim=pjDim(mk),cs=cfg.cards||[],on=st.mode==='c',f=cs.length?faturaDe(st):mk;const chip=(d,v,t,o,s)=>`<button type="button" data-${d}="${esc(v)}" class="${o?'on':''}" aria-pressed="${o}"${s?` style="${s}"`:''}>${t}</button>`;
const ajuste=!cs.length?'<div class="hint" style="margin:10px 0 0">Para comparar com o cartão, cadastre um em Configurar.</div>':`<button type="button" class="esm" data-esx aria-expanded="${!!st.mais}">${st.mais?'Esconder opções do cartão':'Trocar cartão ou parcelas'} ›</button>${st.mais?`<div class="esa"><div class="lb">Qual cartão</div><div class="pmrow">${cs.map(c=>{const o=st.card===c.name,k=esc(colorOf(c.name));return chip('ec',c.name,esc(c.name),o,`--p:${k};--f:${c.fg?esc(c.fg):onC(colorOf(c.name))}`)}).join('')}</div><div class="lb">Em quantas vezes</div><div class="pmrow">${PJN.map(n=>chip('en',n,n+'×',st.n===n)).join('')}</div><div class="lb">Começa na fatura de</div><div class="pmrow">${[0,1,2].map(i=>addM(mk,i)).filter(k=>KEYS.includes(k)).map(k=>chip('ef',k,Mes(k),f===k)).join('')}</div></div>`:''}`;
return `<div id="es"><div class="g"><div><div class="two"><label class="f">Quanto você vai gastar?<input id="esv" inputmode="decimal" placeholder="0,00" value="${esc(st.v)}"></label><label class="f">Quando?<input id="esd" type="date" min="${mk}-01" max="${mk}-${String(dim).padStart(2,'0')}" value="${st.d}"></label></div><div id="eso"></div>${ajuste}<div id="esb" class="pc"></div></div><div id="esr" aria-live="polite"></div></div></div>`};
pjEseUp=function(b,st){const q=s=>b.querySelector(s);if(!q('#es'))return;const R=conta(st),mob=isMob();if(st.mode==='c'&&!(cfg.cards||[]).length)st.mode='v';
const op=(m,t,x)=>`<button type="button" class="op ${st.mode===m?'on':''}" data-em="${m}" aria-pressed="${st.mode===m}"><b>${t}</b>${x}</button>`;const mes=mesN(KEYS[cur]);
const T=R&&R.cartao,fr=T?(st.n===1?`${real(R.v)} na fatura<br>de ${mesN(T.f)}`:`${real(parc(R.v,st.n))} por mês,<br>${T.f.slice(0,4)===T.fim.slice(0,4)||st.n<=6?`de ${mesN(T.f)} a ${mesN(T.fim)}`:`de ${MN[ym(T.f)[1]-1].toLowerCase()}/${T.f.slice(0,4)} a ${MN[ym(T.fim)[1]-1].toLowerCase()}/${T.fim.slice(0,4)}`}`):'';
q('#eso').innerHTML=`<div class="lb">Toque para comparar</div><div class="eop">${op('v','À vista',R?`Fecha ${mes} com<strong class="${R.vista.D.fin<-.004?'lo':''}">${real(R.vista.D.fin)}</strong>`:'Pix, débito ou dinheiro')}${(cfg.cards||[]).length?op('c',`${st.n}× no ${esc(st.card)}`,T?`Fecha ${mes} com<strong class="${T.D.fin<-.004?'lo':''}">${real(T.D.fin)}</strong>${fr}`:'Entra na fatura'):''}</div>`;
const bt=`<button type="button" class="btn pri" data-esl${R?'':' disabled'}>Lançar essa compra</button><div class="hint">Antes disso, nada é salvo. A conta usa só o que já está lançado.</div>`;q('#esb').innerHTML=mob?'':bt;
if(!R){q('#esr').innerHTML='<div class="cx">Digite o valor para ver o efeito.</div>';return}
const N=st.mode==='c'?R.cartao:R.vista,D0=R.base.D,D1=N.D,[k,t,s]=resposta(st,R);const L=D0.inM?D0.dim-D0.tdd+1:D0.past?0:D0.dim;const muda=Math.abs(D1.fin-D0.fin)>.004;
const td=todayIso(),mais=st.mode==='v'?(D0.inM&&st.d<=td?linha('Restante do mês hoje',de(D0.balPaid,D0.balPaid-R.v)):''):linha(`Fatura de ${mesN(N.f)} do ${esc(N.nome)}`,de(N.f0.fatura||0,N.fat.fatura||0))+((N.f0.pagoAntes||0)>.004?linha(`Falta pagar (já pago antes ${real(N.f0.pagoAntes)})`,de(N.f0.aPagar||0,N.fat.aPagar||0)):'')+(N.livre!=null?linha(`Limite livre do ${esc(N.nome)}`,de(N.livre,N.livre-R.v)):'<div class="hint" style="margin:4px 0 0">Este cartão não tem limite cadastrado.</div>');
q('#esr').innerHTML=`<div class="cx rs ${k}"><b>${t}</b><span>${s}</span></div><div class="esg">${SALDO.graf(D0,D1)}</div><div class="esl"><span><i style="--c:var(--ac)"></i>Sem comprar</span>${muda?'<span><i style="--c:#ff9f0a"></i>Se você comprar</span>':`<span>Neste mês, a linha não muda</span>`}</div>${mais?`<div class="cx es2">${mais}</div>`:''}${L>0&&D1.fin>0?`<div class="cx pd"><span><b>Quanto dá para gastar por dia</b><small>Até ${D0.dim} de ${mes}</small></span><span>${muda&&D0.fin>0?`<s>${real(D0.fin/L)}</s>`:''}<b>${real(D1.fin/L)}</b></span></div>`:''}${mob?`<div class="esbm">${bt}</div>`:''}`};
/* abre a janela normal, já preenchida */
eseLancar=function(st){const v=num(st.v);if(!(v>0))return;const t=String(Math.round(v*100)/100).replace('.',',');if(st.mode==='c'){const f=faturaDe(st);buyModal({card:st.card,date:st.d,total:Math.round(v*100)/100,n:st.n,first:f===String(st.d).slice(0,7)?undefined:f})}else entryModal(null,{value:t,date:st.d,type:'Saída'})};
})();
