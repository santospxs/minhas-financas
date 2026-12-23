/* Minhas Finanças — Base: constantes, estado, funções de apoio, cores, tema, contas e etiquetas.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
(()=>{if(typeof Element==='undefined')return;const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');const Q='.tgl,.chk,.pmrow button';const key=x=>x.tagName+[...x.attributes].filter(a=>!['class','aria-checked','aria-pressed','style'].includes(a.name)).map(a=>a.name+'='+a.value).join('|');
Object.defineProperty(Element.prototype,'innerHTML',{get(){return d.get.call(this)},set(h){const old=new Map();if(this.querySelector&&this.querySelector(Q))this.querySelectorAll(Q).forEach(x=>{const k=key(x);if(!old.has(k))old.set(k,x.className)});d.set.call(this,h);if(!old.size)return;const ch=[];this.querySelectorAll(Q).forEach(x=>{const o=old.get(key(x));if(o!=null&&o!==x.className){ch.push([x,x.className]);x.className=o}});if(!ch.length)return;void this.offsetWidth;ch.forEach(([x,c])=>{x.className=c})}})})();

const MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const MLONG=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
let KEYS=[];let curKey=null;
function buildKeys(){const r=(cfg&&cfg.range)||{from:'2026-12',to:'2027-11'};KEYS=[];let[y,m]=ym(r.from);const[ty,tm]=ym(r.to);while((y<ty||(y===ty&&m<=tm))&&KEYS.length<240){KEYS.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}}
const COLORS=[['#FAEEDA','#633806','#EF9F27'],['#E6F1FB','#0C447C','#378ADD'],['#EEEDFE','#3C3489','#7F77DD'],['#FAECE7','#712B13','#D85A30'],['#E1F5EE','#085041','#1D9E75'],['#FBEAF0','#72243E','#D4537E']];
const CAT_COL={'Renda Recorrente':'#639922','Renda Extra':'#378ADD','Despesas Recorrentes':'#EF9F27','Despesas Extras':'#D4537E'};
let filt='',reordL=false,reordB=false,reordC=false,theme={mode:'auto',ac:'#3B6D11'};let db=null,cfg=null,purchases=[],entries=[],ovr={},subs=[],cur=0,panel=0,loaded={c:false,p:false,e:false,o:false},menuOpen=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hideV=false;try{hideV=localStorage.getItem('hv')==='1'}catch(e){}
const BRL=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=v=>(v==null||isNaN(v))?'—':hideV?'R$ ••••':BRL.format(Math.round(v*100)/100);
/* valor digitado. "1.500" (ponto de milhar, sem vírgula) é mil e quinhentos; "12.5" e "1234.56" continuam com casas decimais; duas vírgulas não é número */
const num=s=>{if(typeof s==='number')return isFinite(s)?s:null;s=String(s==null?'':s).trim().replace(/^R\$\s*/i,'');if(!s||(s.match(/,/g)||[]).length>1)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const v=parseFloat(s);return isNaN(v)?null:v};
/* valor dentro de um campo: 173.7 -> "173,70"; 100 -> "100" */
const noCampo=v=>v==null||v===''||isNaN(v)?'':(x=>Number.isInteger(x)?String(x):x.toFixed(2).replace('.',','))(Math.round(v*100)/100);
const ym=k=>k.split('-').map(Number);
const diff=(a,b)=>{const[x,y]=ym(a),[p,q]=ym(b);return(p-x)*12+q-y};
const sd=iso=>{if(!iso)return'';const[y,m,d]=iso.split('-').map(Number);return d+' '+MN[m-1]};
const T=o=>o==null?o:JSON.parse(JSON.stringify(o));let trHold=0;let showHid=false,firstLoadDone=false,accOpen=false,accSel=null,vencOpen=false,pieV='all',pieG='item',pieSel=null,mmYear=null,flOpen=false,flPan=false,flMore=false,bfOpen=false,bfPan=false,bf={q:'',sit:'',tipo:''},fl={q:'',acc:'',tipo:'',forma:'',cat:'',card:'',sit:''},toastT=0;
const realMk=()=>todayIso().slice(0,7);
const isHid=k=>{const c=cfg||{};return (c.hidden||[]).includes(k)||(!!c.autoHide&&k<realMk()&&!(c.shown||[]).includes(k))};
const visIdx=()=>KEYS.map((k,i)=>i).filter(i=>!isHid(KEYS[i])||i===cur);
const EYE='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function mmUpd(){const m=document.getElementById('mmenu'),k=document.getElementById('mmore');if(!m||!k)return;if(m.style.display==='none'){k.classList.remove('on');return}k.classList.toggle('on',m.scrollHeight-m.clientHeight>4&&m.scrollTop+m.clientHeight<m.scrollHeight-6)}
function nextVis(d){const v=visIdx();if(d<0){const p=v.filter(i=>i<cur);return p.length?p[p.length-1]:-1}const n=v.filter(i=>i>cur);return n.length?n[0]:-1}
async function saveCfgPatch(f){const c=T(cfg);f(c);cfg=T(c);await save('config/main',c)}
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const cardIdx=n=>Math.max(0,(cfg?cfg.cards:[]).findIndex(c=>c.name===n));
const DEFCOL={Magazine:'#0086FF',Hipercard:'#D32F2F',Samsung:'#1428A0',Shopee:'#EE4D2D','99PAY':'#E6B800',Nubank:'#8A05BE',Itau:'#EC7000'};
const FALL=['#1D9E75','#D4537E','#7F77DD','#BA7517','#378ADD','#D85A30'];
const RGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const mix=(a,b,t)=>'#'+RGB(a).map((v,i)=>Math.round(v+(RGB(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const RED='#E5322D',ORA='#EF9F27',GRN='#4E8A14';const rg=p=>p<50?mix(RED,ORA,p/50):mix(ORA,GRN,(p-50)/50);
function colorOf(n){const c=cfg&&cfg.cards.find(x=>x.name===n);if(c&&c.color)return c.color;return DEFCOL[n]||FALL[cardIdx(n)%FALL.length]}
function onC(h){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const f=i=>{const v=parseInt(h.substr(i,2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const L=.2126*f(0)+.7152*f(2)+.0722*f(4);return L>.32?'#1a1a18':'#ffffff'}
const SUMDEF=[{id:'prev',label:'Saldo anterior',src:'prev',color:'b',full:true,on:true},{id:'td',label:'Total de despesas',src:'out',color:'r',full:true,on:true},{id:'rr',label:'Renda recorrente',src:'cat',cat:'Renda Recorrente',color:'g',on:true},{id:'re',label:'Renda extra',src:'cat',cat:'Renda Extra',color:'g',on:true},{id:'dr',label:'Despesas recorrentes',src:'cat',cat:'Despesas Recorrentes',color:'a',on:true},{id:'de',label:'Despesas extras',src:'cat',cat:'Despesas Extras',color:'p',on:true}];
const TCOL=[['h','#3B6D11'],['r','#B3302F'],['g','#639922'],['b','#378ADD'],['a','#E24B4A'],['p','#EF9F27'],['v','#7F77DD'],['t','#1D9E75'],['n','#888780']];
const CHDEF=[['sp','Saldo do mês anterior','#378ADD',1],['rr','Renda recorrente','#2E9E3A',1],['re','Renda extra','#8FD14F',1],['dr','Despesas recorrentes','#E01E1E',1],['de','Despesas extras','#F28C0F',1],['rest','Restante do mês','#639922',0]];
const chOpt=()=>{const o=(cfg&&cfg.chartOpt)||{};return{type:['pizza','rosca','barras'].includes(o.type)?o.type:'pizza',pct:o.pct!==false,sort:!!o.sort,tot:!!o.tot,first:o.first==='out'?'out':'all'}};let pieInit=false;
const chartOf=()=>{const sv=(cfg&&cfg.chart)||[];return CHDEF.map(d=>{const o=sv.find(x=>x.k===d[0])||{};return{k:d[0],label:d[1],color:o.color||d[2],on:o.on==null?!!d[3]:!!o.on}})};
const chVal=(k,m)=>k==='sp'?Math.max(0,m.prev||0):k==='rr'?(m.by['Renda Recorrente']||0):k==='re'?(m.by['Renda Extra']||0):k==='dr'?(m.by['Despesas Recorrentes']||0):k==='de'?(m.by['Despesas Extras']||0):Math.max(0,m.restante);
const sumOf=()=>(cfg&&cfg.summary&&cfg.summary.length)?cfg.summary.map(t=>t.id==='td'&&t.color==='n'?{...t,color:'r'}:t):SUMDEF;
function tileVal(t,m){return t.src==='prev'?m.prev:t.src==='out'?m.out:t.src==='in'?m.inn:(m.by[t.cat]||0)}
const THEMES=[['Verde','#3B6D11'],['Azul','#378ADD'],['Rosa','#D4537E'],['Vermelho','#E24B4A'],['Laranja','#EF9F27'],['Verde-água','#1D9E75'],['Roxo','#7F77DD']];
let ov=null;try{ov=localStorage.getItem('dm')}catch(e){}
function applyTheme(t){theme=Object.assign({mode:'auto',ac:'#3B6D11'},t||{});const r=document.documentElement;const mm=ov||theme.mode;const md=mm==='auto'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mm;let ac=theme.ac;if(r.classList.contains('nr')&&ac==='#3B6D11')ac='#534AB7';if(md==='dark'){const q=hex2hsl(ac);ac=hsl2hex(q[0],Math.min(q[1],75),Math.max(q[2],58))}r.style.setProperty('--ac',ac);r.style.setProperty('--onac',onC(ac));{const ap=document.getElementById('app');const z={p:.92,m:1,g:1.12}[theme.fs||'m'];if(ap)ap.style.zoom=z===1?'':z;r.style.setProperty('--az',z);r.classList.toggle('dk',theme.dn==='k');['cin','cout'].forEach(k=>theme[k]?r.style.setProperty('--'+k,theme[k]):r.style.removeProperty('--'+k))}r.dataset.mode=md;r.style.colorScheme=md}
try{window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>applyTheme(theme))}catch(e){}
applyTheme();
function hex2hsl(h){h=String(h||'#888888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const r=parseInt(h.substr(0,2),16)/255,g=parseInt(h.substr(2,2),16)/255,b=parseInt(h.substr(4,2),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,S=0;const L=(mx+mn)/2;const d=mx-mn;if(d){S=d/(1-Math.abs(2*L-1));if(mx===r)H=((g-b)/d)%6;else if(mx===g)H=(b-r)/d+2;else H=(r-g)/d+4;H*=60;if(H<0)H+=360}return[Math.round(H),Math.round(S*100),Math.round(L*100)]}
function hsl2hex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=n=>{const v=l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return Math.round(v*255).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function cst(n){const c=colorOf(n);const cd=cfg&&cfg.cards.find(x=>x.name===n);return `--c:${esc(c)};background:${esc(c)};color:${esc((cd&&cd.fg)||onC(c))}`}

const ACCDEF=[{id:'bradesco',name:'Bradesco',color:'#CC092F',pix:true,deb:true},{id:'itau',name:'Itaú',color:'#EC7000',pix:true,deb:true},{id:'99',name:'99',color:'#FFC700',pix:true,deb:false},{id:'next',name:'Next',color:'#00E676',pix:false,deb:true}];
const accsOf=()=>(cfg&&cfg.accounts&&cfg.accounts.length)?cfg.accounts:ACCDEF;
const accOf=id=>accsOf().find(a=>a.id===id);
const nb=id=>(id==='dinheiro'||id==='_none'||(id&&accOf(id)))?id:'_none';
const bucketOf=p=>p&&p.a&&accOf(p.a)?p.a:(p&&p.m==='dinheiro'?'dinheiro':'_none');
const bName=id=>id==='dinheiro'?'Dinheiro':id==='_none'?'Sem conta':((accOf(id)||{}).name||id);
const bColor=id=>id==='dinheiro'?'#5A5954':id==='_none'?'#6E6D66':((accOf(id)||{}).color||'#888780');
const bOrder=()=>accsOf().map(a=>a.id).concat(['dinheiro','_none']);
function tagH(l,bg,fg){return `<span class="tag" style="background:${esc(bg)};color:${esc(fg)};width:auto;padding:0 9px"><i></i>${esc(l)}</span>`}
function payTag(p){if(!p||(!p.m&&!p.a))return'';let o='';if(p.m){const lab=p.m==='dinheiro'?'Dinheiro':p.m==='pix'?'Pix':'Débito';o+=tagH(lab,p.m==='dinheiro'?'#5A5954':p.m==='pix'?'#1E8E3E':'#4A5A6A','#fff')}const a=p.a&&accOf(p.a);if(a)o+=tagH(a.name,a.color,onC(a.color));return o}
function bTag(id){const c=bColor(id);return tagH(bName(id),c,onC(c))}
function cardTag(n,w){if(!n)return'';return `<span class="tag${w?' w':''}" style="${cst(n)}"><i></i>${esc(n)}</span>`}
function chipTag(n){return cardTag(n)}
const VISM=[['etq','Só etiqueta (padrão)'],['ico','Só o ícone'],['logo','Só o logo'],['logo+etq','Logo + etiqueta'],['ico+etq','Ícone + etiqueta'],['ico+logo','Ícone + logo']];
const cardGlyph=c=>`<svg class="cgl" width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><rect x=".5" y=".5" width="21" height="15" rx="3" fill="${esc(c)}"/><rect x=".5" y="4" width="21" height="3" fill="rgba(0,0,0,.35)"/><rect x="3" y="11" width="6" height="2" rx="1" fill="rgba(255,255,255,.7)"/></svg>`;
const bankGlyph=c=>`<svg class="cgl" width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 1 6h18z" fill="${esc(c)}"/><rect x="3" y="8" width="2.5" height="6" fill="${esc(c)}"/><rect x="8.7" y="8" width="2.5" height="6" fill="${esc(c)}"/><rect x="14.5" y="8" width="2.5" height="6" fill="${esc(c)}"/><rect x="1" y="15" width="18" height="2" fill="${esc(c)}"/></svg>`;
function viewH(kind,key,name,color,tagHtml,logoOverride){const v=(cfg&&cfg.vis)||'etq';if(v==='etq')return tagHtml;const lg=logoOverride||((cfg&&cfg.logos)||{})[kind+':'+key];const g=kind==='c'?cardGlyph(color):bankGlyph(color);const logo=lg?`<img class="lgo" src="${esc(lg)}" alt="${esc(name)}">`:'';let p;if(v==='ico')p=g;else if(v==='logo')p=logo||g;else if(v==='logo+etq')p=logo+tagHtml;else if(v==='ico+etq')p=g+tagHtml;else if(v==='ico+logo')p=g+logo;else return tagHtml;return `<span class="cv" title="${esc(name)}">${p}</span>`}
function cView(n,w){if(!n)return'';return viewH('c',n,n,colorOf(n),cardTag(n,w))}
function aView(id){if(id==='dinheiro'||id==='_none')return bTag(id);return viewH('a',id,bName(id),bColor(id),bTag(id))}

