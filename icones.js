/* Minhas Finanças — Ícones: coleção (SVG embutido, funciona sem internet), reconhecimento pelo nome, cor automática e seletor.
   Só guarda no banco quando VOCÊ personaliza (campo "ic" no lançamento, na compra ou no item fixo). Sem "ic", o ícone é escolhido pelo nome a cada vez.
   Arquivos carregados em ordem pelo index.html; compartilham as mesmas variáveis. */
const IC_GROUPS=['Comida','Contas','Dinheiro','Lazer','Saúde','Transporte','Outros'];
const IC_GC={Comida:'#E8890C',Contas:'#2E7FD0',Dinheiro:'#2E8B57',Lazer:'#7F63D6','Saúde':'#D9455F',Transporte:'#12908F',Outros:'#7A7A7A'};
const IC_COLORS=[['Azul','#378ADD'],['Verde','#3B8E4A'],['Roxo','#7F77DD'],['Laranja','#EF9F27'],['Rosa','#D4537E'],['Vermelho','#E24B4A'],['Turquesa','#1D9E9E'],['Cinza','#878787']];
const IC_FONTS={padrao:['Padrão','system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'],redonda:['Arredondada','ui-rounded,"SF Pro Rounded","Nunito","Varela Round",system-ui,sans-serif'],serifa:['Serifada','Georgia,"Times New Roman",serif'],condensada:['Condensada','"Arial Narrow","Roboto Condensed","Helvetica Neue",sans-serif-condensed,Arial,sans-serif'],mono:['Mono','ui-monospace,Menlo,Consolas,"Courier New",monospace'],manuscrita:['Manuscrita','"Bradley Hand","Segoe Script","Comic Sans MS",cursive']};
/* id: [grupo, nome, desenho] — 24x24, traço */
const ICO={
burger:['Comida','Lanche','<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3 14c2 1.5 3 1.5 4.5 0s3-1.5 4.5 0 3 1.5 4.5 0 2.5-1.5 4.5 0"/><path d="M4 17h16"/><path d="M5 20h14a1 1 0 0 0 1-1v-2H4v2a1 1 0 0 0 1 1z"/>'],
utensils:['Comida','Restaurante','<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>'],
pizza:['Comida','Pizza','<path d="M12 21 3 6.5c5.5-2.7 12.5-2.7 18 0z"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="9.5" r="1"/><circle cx="12" cy="14" r="1"/>'],
coffee:['Comida','Café','<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/>'],
icecream:['Comida','Sorvete','<path d="M6.5 11a5.5 5.5 0 0 1 11 0z"/><path d="M7 11l5 10 5-10"/>'],
cart:['Comida','Mercado','<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5"/>'],
beer:['Comida','Bebida','<path d="M5 8h11v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M16 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M7 8V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v2"/>'],
cake:['Comida','Bolo e festa','<path d="M4 21h16v-8H4z"/><path d="M4 17c2 1.5 4 1.5 4 0s4-1.5 4 0 4 1.5 4 0"/><path d="M12 13V9M12 5v1"/>'],
wifi:['Contas','Internet','<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M2 9a15 15 0 0 1 20 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>'],
bolt:['Contas','Energia','<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'],
droplet:['Contas','Água','<path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7z"/>'],
flame:['Contas','Gás','<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'],
phone:['Contas','Celular','<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'],
home:['Contas','Casa e aluguel','<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'],
tv:['Contas','TV e streaming','<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M8 2l4 4 4-4"/>'],
wrench:['Contas','Conserto','<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z"/>'],
repeat:['Contas','Assinatura','<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'],
cash:['Dinheiro','Dinheiro','<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'],
card:['Dinheiro','Cartão','<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>'],
bank:['Dinheiro','Banco','<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M12 3 3 8h18z"/>'],
coin:['Dinheiro','Moedas','<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18"/><path d="M7 6h1v4"/>'],
chart:['Dinheiro','Investimento','<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
receipt:['Dinheiro','Conta ou boleto','<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 8h8M8 12h8M8 16h5"/>'],
history:['Dinheiro','Saldo anterior','<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>'],
wallet:['Dinheiro','Carteira','<path d="M3 9V7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M16 14.5h2"/>'],
percent:['Dinheiro','Juros e desconto','<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'],
swap:['Dinheiro','Transferência','<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>'],
gamepad:['Lazer','Videogame','<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.5 7.6a2.5 2.5 0 0 0 4.3 2L8 16h8l2.1 1.8a2.5 2.5 0 0 0 4.3-2l-1.5-7.6A4 4 0 0 0 17.3 5z"/>'],
film:['Lazer','Cinema','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>'],
music:['Lazer','Música','<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'],
plane:['Lazer','Viagem','<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'],
gift:['Lazer','Presente','<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'],
ticket:['Lazer','Ingresso','<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/><path d="M13 7v2M13 11v2M13 15v2"/>'],
camera:['Lazer','Foto','<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'],
book:['Lazer','Livro','<path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5a2.5 2.5 0 0 0 0 5H20v-5"/>'],
ball:['Lazer','Esporte','<circle cx="12" cy="12" r="9"/><path d="m12 8 3.5 2.5-1.3 4.2H9.8l-1.3-4.2z"/>'],
pill:['Saúde','Remédio','<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><path d="m8.5 8.5 7 7"/>'],
cross:['Saúde','Médico e plano','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],
heart:['Saúde','Coração','<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>'],
dumbbell:['Saúde','Academia','<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>'],
paw:['Saúde','Pet','<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5c0 2-1.5 3-4 3s-4-1-4-3z"/>'],
scissors:['Saúde','Cabelo e beleza','<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>'],
car:['Transporte','Carro','<path d="M3 17v-5l2-5h14l2 5v5h-3"/><path d="M3 12h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'],
bus:['Transporte','Ônibus','<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 11h16M8 18v2M16 18v2"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>'],
fuel:['Transporte','Combustível','<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h12"/><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/><path d="M6 8h6"/>'],
bike:['Transporte','Bicicleta','<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8 8 5H6"/>'],
moto:['Transporte','Moto','<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h5l4.5 7.5M14 9l-1.5-3H10M9 13h5"/>'],
train:['Transporte','Metrô e trem','<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l2-4M15 21l-2-4"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>'],
parking:['Transporte','Estacionamento','<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>'],
bag:['Outros','Compras','<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'],
shirt:['Outros','Roupas','<path d="M8 3 3 5.5l1.5 4L7 9v12h10V9l2.5.5 1.5-4L16 3a4 4 0 0 1-8 0z"/>'],
school:['Outros','Estudos','<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/>'],
briefcase:['Outros','Trabalho','<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'],
package:['Outros','Encomenda','<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>'],
tag:['Outros','Etiqueta','<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2"/>'],
star:['Outros','Estrela','<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1z"/>']
};
const IC_ID=Object.keys(ICO);
/* palavras (sem acento) que escolhem o ícone sozinho; vale a primeira que bater */
const IC_KW=[['swap','transferencia'],['history','saldo'],
['gamepad','psn playstation ps4 ps5 xbox steam videogame videogames game games jogo jogos nintendo'],
['burger','lanche lanches hamburguer burger hotdog'],['pizza','pizza pizzaria'],['coffee','cafe cafeteria padaria'],['icecream','sorvete sorveteria acai'],
['utensils','restaurante almoco jantar marmita refeicao comida churrasco ifood lanchonete'],['beer','cerveja bebida bar balada'],['cake','bolo festa aniversario doce'],
['cart','mercado supermercado feira atacadao hortifruti sacolao'],
['fuel','gasolina combustivel posto etanol diesel abastecimento'],['wifi','internet wifi fibra roteador'],['bolt','energia luz enel cpfl eletricidade'],['droplet','agua sabesp saneamento'],['flame','gas ultragaz'],
['phone','tim celular telefone recarga vivo claro oi'],['home','aluguel condominio casa iptu moradia'],['tv','netflix tv disney hbo prime globoplay streaming youtube'],['music','spotify deezer musica show'],
['repeat','assinatura clube'],['wrench','mecanico oficina conserto manutencao reparo'],
['cash','salario renda pagamento freela freelance bonus receita ferias rescisao decimo'],['card','cartao fatura hipercard magazine samsung nubank credito'],
['bank','emprestimo banco consignado 99pay'],['coin','poupanca cofrinho reserva moeda'],['chart','investimento investimentos acoes tesouro cdb bolsa cripto'],
['percent','juros desconto cashback'],['wallet','carteira'],['receipt','boleto taxa imposto tarifa anuidade multa conta contas'],
['film','cinema filme'],['plane','viagem passagem voo aviao hotel hospedagem airbnb'],['ticket','ingresso evento'],['gift','presente natal'],['camera','foto camera'],['book','livro apostila'],['ball','futebol esporte quadra'],
['pill','farmacia remedio medicamento droga drogaria'],['cross','hospital saude convenio medico consulta exame dentista'],['dumbbell','academia treino suplemento'],['paw','pet veterinario racao cachorro gato'],['scissors','cabelo barbeiro salao corte unha'],['heart','doacao dizimo'],
['car','carro uber estacionamento ipva seguro'],['bus','onibus bilhete transporte'],['train','metro trem'],['bike','bike bicicleta'],['moto','moto motoboy capacete'],['parking','estacionamento'],
['shirt','roupa roupas camisa calcado tenis vestuario'],['school','faculdade escola curso mensalidade senai unisa colegio'],['briefcase','trabalho empresa mei'],['package','encomenda correios frete entrega sedex'],['bag','shopee amazon mercadolivre loja shein magalu'],['tag','promocao']];
const IC_CAT={};IC_KW.forEach(([i,w])=>{w.split(' ').forEach(k=>{if(!IC_CAT[k])IC_CAT[k]=i})});
function icNorm(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function icByName(name){const toks=icNorm(name).split(/[^a-z0-9]+/).filter(Boolean);
  for(const [i,w] of IC_KW){const ks=w.split(' ');for(const t of toks){if(ks.includes(t)||(t.length>=6&&ks.some(k=>k.length>=6&&t.startsWith(k))))return i}}return null}
function icColorFor(i,ctx){const g=ICO[i]?ICO[i][0]:'Outros';
  if(i==='receipt'||g==='Outros'){const t=ctx&&ctx.type;if(ctx&&ctx.saldo)return '#7A7A7A';return t==='Entrada'?'#2E8B57':t==='Saída'?'#D9455F':'#7A7A7A'}
  return IC_GC[g]}
/* ctx: {type,tr,card,cat} */
function icAuto(name,ctx){ctx=ctx||{};let i=null;
  if(ctx.tr)i='swap';else if(/^saldo m/i.test(icNorm(ctx.cat||'')))i='history';else i=icByName(name);
  if(!i)i=ctx.card?'card':'receipt';
  return {i,c:icColorFor(i,ctx)}}
/* limpa o que vem do banco/backup: só aceita ícone da lista, cor #rrggbb, até 2 letras e fonte da lista */
function icN(x){if(!x||typeof x!=='object'||Array.isArray(x))return null;const o={};
  if(typeof x.t==='string'&&x.t.trim()){o.t=Array.from(x.t.trim()).slice(0,2).join('');o.f=IC_FONTS[x.f]?x.f:'padrao'}
  else if(typeof x.i==='string'&&Object.prototype.hasOwnProperty.call(ICO,x.i))o.i=x.i;
  if(typeof x.c==='string'&&/^#[0-9a-fA-F]{6}$/.test(x.c))o.c=x.c;
  if(x.l)o.l=1;
  return (o.i||o.t||o.c||o.l)?o:null}
function icResolve(stored,au){const s=icN(stored)||{};const o={};
  if(s.t){o.t=s.t;o.f=s.f||'padrao'}else o.i=s.i||au.i;
  o.c=s.c||(o.t?'#378ADD':(s.i?icColorFor(s.i,au.ctx):au.c));o.l=!!s.l;return o}
function icSvg(i){const d=ICO[i]||ICO.receipt;return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d[2]}</svg>`}
function icTile(x,cls){const st='--ic:'+x.c+(x.t?';font-family:'+IC_FONTS[x.f||'padrao'][1].replace(/"/g,"'"):'');
  return `<span class="ico${cls?' '+cls:''}${x.l?' lt':''}" style="${st}"${x.t?'':' aria-hidden="true"'}>${x.t?esc(x.t):icSvg(x.i)}</span>`}
/* ícone de uma linha de lançamento / compra (guardado em ic, senão automático pelo nome) */
function icStored(kind,r){try{if(kind==='model'){const m=cfg&&cfg.model&&cfg.model[r.idx];return m?m.ic:null}
  if(kind==='free'){const e=entries.find(x=>x.id===r.id);return e?e.ic:null}
  if(kind==='buy'){return r.ic||null}}catch(e){}return null}
function icRow(r,sz){const ctx={type:r.type,tr:!!r.tr,card:r.card,cat:r.cat};const au=icAuto(r.name,ctx);au.ctx=ctx;
  return icTile(icResolve(icStored(r.kind,r),au),sz)}
function icBuy(p,sz){const ctx={type:'Saída',card:p.card};const au=icAuto(p.name,ctx);au.ctx=ctx;return icTile(icResolve(p.ic,au),sz)}

/* seletor dentro das janelas de lançamento, item fixo e compra.
   host: elemento vazio da janela · st.ic: ícone guardado (ou null) · getName(): nome digitado · getCtx(): {type,card,cat,tr} */
function icPicker(host,st,getName,getCtx){
  let open=false,tab='Todos';
  const names=()=>Object.keys(ICO);
  const autoNow=()=>{const ctx=getCtx()||{};const au=icAuto(getName(),ctx);au.ctx=ctx;return au};
  const drawPrev=()=>{const au=autoNow();const x=icResolve(st.ic,au);const p=host.querySelector('.icprev');if(!p)return;
    {const iv=p.querySelector('.icv'),h=icTile(x,'lg');if(iv.dataset.h!==h){iv.dataset.h=h;iv.innerHTML=h}}p.querySelector('.icn').firstChild.textContent=(st.ic?'Ícone escolhido por você · ':'Ícone automático pelo nome · ');
    p.querySelector('.icn [data-ip=t]').textContent=open?'fechar':'trocar'};
  const drawBox=()=>{const b=host.querySelector('.icbox');if(!b)return;if(!open){b.innerHTML='';b.hidden=true;return}b.hidden=false;
    const s=icN(st.ic)||{};const cur=s.c||'';const tabs=['Todos'].concat(IC_GROUPS).concat(['Letras']);
    const tabH=tabs.map(t=>`<button type="button" class="ictab${t===tab?' on':''}" data-ip="tab" data-v="${esc(t)}">${esc(t)}</button>`).join('');
    let body='';
    if(tab==='Letras'){body=`<div class="icltr"><input id="ict" maxlength="2" autocomplete="off" placeholder="PS" value="${esc(s.t||'')}" aria-label="Letras dentro do quadrado"><select id="icf" aria-label="Fonte">${Object.keys(IC_FONTS).map(k=>`<option value="${k}"${(s.f||'padrao')===k?' selected':''}>${esc(IC_FONTS[k][0])}</option>`).join('')}</select></div><div class="hint" style="margin:4px 0 0">Até 2 letras dentro do quadrado, na fonte e cor que você escolher.</div>`}
    else{const list=names().filter(k=>tab==='Todos'||ICO[k][0]===tab);body=`<div class="icgrid">${list.map(k=>`<button type="button" class="icg${(s.i===k)?' on':''}" data-ip="ic" data-v="${k}" title="${esc(ICO[k][1])}" aria-label="${esc(ICO[k][1])}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k][2]}</svg></button>`).join('')}</div>`}
    const cols=`<div class="iccol"><button type="button" class="iccs auto${cur?'':' on'}" data-ip="col" data-v="" title="Cor automática" aria-label="Cor automática"><span>A</span></button>${IC_COLORS.map(c=>`<button type="button" class="iccs${cur.toLowerCase()===c[1].toLowerCase()?' on':''}" data-ip="col" data-v="${c[1]}" title="${c[0]}" aria-label="${c[0]}" style="background:${c[1]}"></button>`).join('')}</div>`;
    b.innerHTML=`<div class="ictabs">${tabH}</div>${body}<div class="hint" style="margin:8px 0 4px">Cor do ícone</div>${cols}<label class="ictg"><input type="checkbox" id="icl"${s.l?' checked':''}> Tom mais claro</label>${st.ic?'<button type="button" class="btn sm2" data-ip="auto" style="margin-top:6px">Voltar ao automático</button>':''}`};
  const set=o=>{st.ic=icN(o);drawPrev();drawBox()};
  host.innerHTML=`<div class="icprev"><button type="button" class="icv" data-ip="t" aria-label="Trocar ícone"></button><div class="icn">x<button type="button" class="lnk" data-ip="t">trocar</button></div></div><div class="icbox" hidden></div>`;
  host.addEventListener('click',ev=>{const t=ev.target.closest('[data-ip]');if(!t||!host.contains(t))return;ev.stopPropagation();const a=t.dataset.ip,v=t.dataset.v;const s=icN(st.ic)||{};
    if(a==='t'){open=!open;drawPrev();drawBox()}
    else if(a==='tab'){tab=v;if(v==='Letras'&&!s.t){/* só troca a aba; o texto entra quando digitar */}drawBox()}
    else if(a==='ic'){const o={...s,i:v};delete o.t;delete o.f;set(o)}
    else if(a==='col'){const o={...s};if(v)o.c=v;else delete o.c;set(o)}
    else if(a==='auto'){st.ic=null;drawPrev();drawBox()}});
  host.addEventListener('input',ev=>{const t=ev.target;if(t.id==='ict'){const s=icN(st.ic)||{};const o={...s,t:t.value,f:(host.querySelector('#icf')||{}).value||s.f||'padrao'};delete o.i;if(!t.value.trim()){delete o.t;delete o.f}st.ic=icN(o);drawPrev()}});
  host.addEventListener('change',ev=>{const t=ev.target;if(t.id==='icf'){const s=icN(st.ic)||{};if(s.t){st.ic=icN({...s,f:t.value});drawPrev()}}
    else if(t.id==='icl'){const s=icN(st.ic)||{};const o={...s};if(t.checked)o.l=1;else delete o.l;if(!o.i&&!o.t&&!o.c&&!o.l)st.ic=null;else st.ic=icN(o)||null;if(!st.ic&&t.checked)st.ic=icN({l:1});drawPrev();drawBox()}});
  drawPrev();
  return {refresh:drawPrev}}
/* ícone da linha de atrasado (usa o nome do lançamento original) e ícones dos botões */
function icLate(r){const ctx={type:'Saída',card:r.card};const au=icAuto(r.name,ctx);au.ctx=ctx;return icTile(icResolve(null,au),'')}
const IB={search:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
filter:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>',
sort:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20V4M7 4 3 8M7 4l4 4M17 4v16M17 20l-4-4M17 20l4-4"/></svg>',
plus:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'};
/* ícones de linha das abas do Configurar */
const _ti=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CFGI=[_ti('<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2c0-.5-.2-1-.5-1.3a1.6 1.6 0 0 1 1.2-2.7H17a5 5 0 0 0 5-5c0-5-4.5-9-10-9z"/>'),
_ti('<path d="M3 3v18h18"/><path d="M7 15v-4M12 15V7M17 15v-6"/>'),
_ti('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>'),
_ti('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
_ti('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5"/>'),
_ti('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>')];
