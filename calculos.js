/* Minhas Finanças — Cálculos financeiros: parcelas, saldo do mês, juros por atraso (NÃO mudar sem comparar resultados).
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
/* preço que muda com o tempo (assinaturas). pr=[{de:'AAAA-MM',v}]: daquele mês em diante vale v. ex=[{id,v,de,ate}]: extras somados entre "de" e "ate" (sem incluir "ate"). Sem esses campos, devolve o valor de sempre. */
function precoEm(x,base,mk,sem){if(!x.pr&&(sem||!x.ex))return base;let v=base,q='';(x.pr||[]).forEach(s=>{if(s&&s.de<=mk&&s.de>q){q=s.de;v=s.v}});if(v==null)return v;if(!sem)(x.ex||[]).forEach(e=>{if(e&&(!e.de||e.de<=mk)&&!(e.ate&&mk>=e.ate))v+=+e.v||0});return Math.round(v*100)/100}
function inst(p,mk){
const start=p.first||p.date.slice(0,7);const k=diff(start,mk)+1;const n=p.n==null?1:p.n;
if(k<1)return null;if(n>0&&k>n)return null;if(n===0&&p.end&&mk>=p.end)return null;/* mensal encerrada (assinatura cancelada) */
const pv=j=>{if(n===0&&(p.pr||p.ex))return precoEm(p,Number.isFinite(p.total)?p.total:0,addM(start,j-1));if(p.parcel!=null)return p.parcel;if(!(n>0))return Number.isFinite(p.total)?p.total:0;const T=Number.isFinite(p.total)?p.total:0;const b=Math.round(T/n*100)/100;return j===n?Math.round(T*100-b*100*(n-1))/100:b};
const value=pv(k);
if(p.payoff&&mk>p.payoff)return null;
const stv=p.st&&p.st[mk];const pnd=stv?stv==='pend':(n===0&&!(p.ok&&p.ok[mk]));
if(pnd)return{k,n,value,paid:false,pending:true,saldo:0};
const last0=n===0?k:n;const last=last0;
let minus=0;if(p.prepaid){const kp=diff(start,p.prepaid)+1;if(kp>=k&&kp<=last)minus=pv(kp)}
if(p.payoff&&mk===p.payoff)return{k,n,value,paid:true,kind:'payoff',saldo:0};
const cnt=Math.max(0,last-k+1);let tot;if(p.parcel!=null||!(n>0))tot=value*cnt;else tot=Math.round((pv(1)*Math.max(0,cnt-1)+(cnt>0?(last===n?pv(n):pv(1)):0))*100)/100;const saldo=Math.max(0,tot-minus);
if(p.prepaid===mk)return{k,n,value,paid:true,kind:'prepaid',saldo};
return{k,n,value,paid:false,saldo};
}
const addM=(mk,n)=>{const[y,m]=ym(mk);const t=y*12+m-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
function lateAmt(base,L,omk,k){if(k<=0)return base;const key=addM(omk,k);if(L.ov&&L.ov[key]!=null)return L.ov[key];const p=lateAmt(base,L,omk,k-1);let v=p*(1+((+L.taxa||0)+(+L.enc||0))/100)+(+L.fixo||0);if(k===1)v+=base*(+L.multa||0)/100;return Math.round(v*100)/100}
const isPre=e=>!!e.card&&e.type!=='Entrada'&&e.kind!=='transfer'&&(!!e.prepay||e.cat==='Pagar fatura');const preFor=e=>e.for||e.month;
const cache={};
/* linha fixa fora do período: antes de "Começar a partir de" (start) ou de "Encerrar a partir de" (end) em diante */
const fora=(m,mk)=>!!((m.end&&mk>=m.end)||(m.start&&mk<m.start));
function month(mk){
if(cache[mk]&&cache[mk].v===cache.ver)return cache[mk];
const i=KEYS.indexOf(mk);const pm0=i>0?month(KEYS[i-1]):null;const prev=pm0?pm0.restante:0;
const[Y,M]=ym(mk);const dim=new Date(Y,M,0).getDate();
const items=[];
purchases.forEach(p=>{const r=inst(p,mk);if(r)items.push({p,...r})});
const cards=cfg.cards.map(c=>{const mine=items.filter(x=>x.p.card===c.name);
const fatura=mine.filter(x=>x.kind!=='prepaid'&&x.kind!=='payoff'&&!x.pending).reduce((s,x)=>s+x.value,0);
const saldo=mine.reduce((s,x)=>s+x.saldo,0);
return{...c,fatura,saldo,pagoAntes:0,pre:[],aPagar:0,livre:null}});
const mine=entries.filter(e=>e.month===mk);
entries.forEach(e=>{if(e.paid&&isPre(e)&&preFor(e)===mk){const c=cards.find(x=>x.name===e.card);if(c){c.pagoAntes+=(e.value||0)+(e.disc>0?e.disc:0);c.pre.push({id:e.id,date:e.date,disc:e.disc>0?e.disc:0,value:e.value||0,month:e.month,pay:e.pay||null})}}});
const model=cfg.model.map((m,idx)=>{const o=ovr[mk+'-'+idx]||{};let auto=null;
if(m.cat==='Saldo mês anterior')auto=prev;
else if(m.card){const c=cards.find(x=>x.name===m.card);auto=c?Math.max(0,c.fatura-c.pagoAntes):0}
else auto=fora(m,mk)?null:(m.value==null&&!m.pr?null:precoEm(m,m.value==null?null:m.value,mk));
const value=o.value!=null?o.value:auto;
const day=o.date?o.date:mk+'-'+String(Math.min(m.day||1,dim)).padStart(2,'0');
return{kind:'model',idx,id:mk+'-'+idx,name:m.name,type:m.type,cat:m.cat,card:m.card||'',date:day,value,auto,over:o.value!=null,pay:o.pay,ant:(o.ant&&m.card&&o.value==null)||undefined,ended:fora(m,mk),off:(fora(m,mk)&&value==null)||undefined,late:o.late||null,split:(m.cat==='Saldo mês anterior'&&o.split)||null,omk:mk,pre:(m.card&&(cards.find(x=>x.name===m.card)||{}).pre)||[],fat:m.card?((cards.find(x=>x.name===m.card)||{}).fatura):null,paid:o.paid!=null?!!o.paid&&!(o.ant&&m.card&&o.value==null&&auto>0.004):m.cat==='Saldo mês anterior'}});/* ant: marcada sozinha porque o antecipado cobriu tudo; se depois entrou compra nova na fatura, ela volta a ficar em aberto */
cards.forEach(c=>{c.aPagar=Math.max(0,c.fatura-c.pagoAntes);
const fp=model.some(r=>r.card===c.name&&r.paid);
c.livre=c.limit==null?null:c.limit-(c.saldo-(fp?c.fatura:c.pagoAntes));
c.usado=c.limit==null?0:c.limit-c.livre});
const ordOf=new Map(mine.map(e=>[e.id,e.ord||0]));const free=mine.map(e=>({kind:'free',id:e.id,name:e.name,type:e.type,cat:e.cat,card:e.card||'',date:e.date,value:e.value,paid:!!e.paid,linked:e.link,pay:e.pay,why:e.why||'',tr:e.kind==='transfer'?{from:nb(e.from),to:nb(e.to)}:null,late:e.late||null,omk:mk,pre:isPre(e)?{card:e.card,f:preFor(e)}:null})).sort((a,b)=>ordOf.get(a.id)-ordOf.get(b.id));
const all=model.concat(free);
let ent=0,sai=0,fe=0,fs=0;const by={};const acc={...(pm0?pm0.acc:{})};const addA=(id,v)=>{acc[id]=Math.round(((acc[id]||0)+v)*100)/100};
const late=[];(pm0?pm0.lo:[]).forEach(x=>{const L=x.o.late;if(L.paidAt&&L.paidAt<mk)return;const k=diff(x.omk,mk);const dd=String(Math.min(+(x.o.date||'').slice(8,10)||1,dim)).padStart(2,'0');late.push({kind:'late',id:'late~'+x.o.id+'~'+mk,oid:x.o.id,okind:x.o.kind,oidx:x.o.kind==='model'?x.o.idx:-1,omk:x.omk,k,name:x.o.name,type:'Saída',cat:x.o.cat,card:x.o.card||'',date:mk+'-'+dd,value:lateAmt(x.o.value||0,L,x.omk,k),base:x.o.value||0,ov:!!(L.ov&&L.ov[mk]!=null),paid:L.paidAt===mk,pay:L.pay||null,late:L})});
all.forEach(r=>{if(r.tr){if(r.paid){addA(r.tr.from,-(r.value||0));addA(r.tr.to,r.value||0)}return}const v=r.value||0;if(r.paid){if(r.type==='Entrada')ent+=v;else sai+=v;by[r.cat]=(by[r.cat]||0)+v;addA(bucketOf(r.pay),r.cat==='Saldo mês anterior'?v-prev:(r.type==='Entrada'?v:-v))}else if(!(r.late&&r.late.on&&r.late.paidAt)){if(r.type==='Entrada')fe+=v;else fs+=v}});
const sr0=model.find(x=>x.cat==='Saldo mês anterior');if(sr0&&!sr0.paid)addA('_none',-prev);
if(sr0&&sr0.paid&&prev>0.004){let room=Math.max(0,acc['_none']||0);const mv=(k,x)=>{x=Math.min(x,room);if(x<=0.004)return;room=Math.round((room-x)*100)/100;addA('_none',-x);addA(k,x)};
if(sr0.split){Object.keys(sr0.split).forEach(k=>{const x=+sr0.split[k]||0;if(x>0&&(k==='dinheiro'||accOf(k)))mv(k,x)})}else{const bk=bucketOf(sr0.pay);if(bk!=='_none')mv(bk,prev)}}
late.forEach(r=>{if(r.paid){sai+=r.value;by[r.cat]=(by[r.cat]||0)+r.value;addA(bucketOf(r.pay),-r.value)}else fs+=r.value});
const lo=(pm0?pm0.lo:[]).concat(all.filter(r=>!r.tr&&r.type!=='Entrada'&&r.late&&r.late.on&&!r.paid).map(r=>({o:r,omk:mk})));
const pendTot=items.filter(x=>x.pending).reduce((a,x)=>a+x.value,0);const r2=x=>Math.round(x*100)/100;const res={v:cache.ver,model,free,items,cards,acc,late,lo,restante:r2(ent-sai),prev,by,fe,fs:fs+pendTot,pend:pendTot,out:sai,inn:ent-(by['Saldo mês anterior']||0)};cache[mk]=res;return res}
function bump(){cache.ver=(cache.ver||0)+1}
bump();

