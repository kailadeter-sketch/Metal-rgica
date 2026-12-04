"use strict";

/* ===== Dados estáticos ===== */
const ATIVOS = [
  { id:"R-01", nome:"Robô Solda Ponto KUKA KR-210", setor:"Solda Ponto", estado:"Falha",
    obs:"Sobreaquecimento crítico no transformador de solda (94°C). Bloqueio automático acionado.",
    desc:"Célula principal de ponteamento estrutural do chassi — Linha Automotiva A.",
    tel:{temp:94,limite:80,corrente:48.5,ciclos:142890,revisao:"150k",vib:4.2,oee:61.5},
    ficha:[["Fabricante / Modelo","KUKA Robotics KR 210 R2700"],["Carga útil / Alcance","210 kg / 2.700 mm"],["Controlador","KR C4 Industrial Ethernet"],["Pinça de solda","Servo-pinça MFDC 1000Hz"],["Protocolo IoT","OPC-UA / MQTT Broker Planta 01"],["Última preventiva","12/10/2026"]],
    hist:[["falha","Hoje, 19:42","Alarme E-402: temperatura do transformador excedeu 90°C."],["atencao","Hoje, 18:15","Pré-alarme térmico: 82°C detectado durante pico de ciclo."],["ok","Ontem, 14:10","Calibração de eletrodos concluída sem desvios."]] },
  { id:"R-02", nome:"Robô Solda MIG ABB IRB-2600", setor:"Solda MIG", estado:"Atenção",
    obs:"Oscilação na vazão do gás de proteção e proximidade do limite térmico (76°C).",
    desc:"Soldagem MIG de travessas — Linha Automotiva B.",
    tel:{temp:76,limite:80,corrente:41.2,ciclos:98410,revisao:"120k",vib:3.1,oee:83},
    ficha:[["Fabricante / Modelo","ABB IRB 2600-20/1.65"],["Carga útil / Alcance","20 kg / 1.650 mm"],["Controlador","ABB IRC5"],["Tocha","MIG refrigerada 500A"],["Protocolo IoT","OPC-UA"],["Última preventiva","02/11/2026"]],
    hist:[["atencao","Hoje, 17:50","Vazão de gás abaixo do nominal por 40 s."],["ok","Ontem, 09:00","Troca de bico de contato concluída."]] },
  { id:"P-04", nome:"Prensa Hidráulica Schuler 800T", setor:"Estamparia", estado:"Falha",
    obs:"Queda abrupta de pressão no circuito hidráulico secundário e vibração elevada.",
    desc:"Prensa de embutimento profundo — Linha de Estamparia 1.",
    tel:{temp:88,limite:75,corrente:112.4,ciclos:530200,revisao:"600k",vib:6.8,oee:54},
    ficha:[["Fabricante / Modelo","Schuler Hydraulic 800T"],["Força nominal","8.000 kN"],["Controlador","Siemens S7-1500"],["Segurança","Cortinas de luz NR-12 Cat. 4"],["Protocolo IoT","MQTT Broker Planta 01"],["Última preventiva","20/09/2026"]],
    hist:[["falha","Hoje, 19:35","Pressão do circuito secundário caiu 38%."],["atencao","Hoje, 16:20","Vibração acima de 5 mm/s."]] },
  { id:"R-05", nome:"Robô Solda Ponto FANUC R-2000iC", setor:"Solda Ponto", estado:"Ok",
    obs:"Operando dentro dos parâmetros ideais.",
    desc:"Célula de reforço lateral — Linha Automotiva A.",
    tel:{temp:58,limite:80,corrente:39.8,ciclos:61200,revisao:"150k",vib:1.4,oee:94.8},
    ficha:[["Fabricante / Modelo","FANUC R-2000iC/210F"],["Carga útil / Alcance","210 kg / 2.655 mm"],["Controlador","R-30iB Plus"],["Pinça de solda","Servo-pinça 800Hz"],["Protocolo IoT","OPC-UA"],["Última preventiva","28/10/2026"]],
    hist:[["ok","Hoje, 08:00","Início de turno sem alarmes."]] },
  { id:"PT-02", nome:"Cabine Pintura Eletrostática Dürr", setor:"Pintura", estado:"Ok",
    obs:"Pressão positiva da cabine e exaustão estabilizadas.",
    desc:"Cabine de pintura a pó — Linha de Acabamento.",
    tel:{temp:26,limite:40,corrente:22.1,ciclos:30500,revisao:"80k",vib:0.9,oee:91.5},
    ficha:[["Fabricante / Modelo","Dürr EcoBell"],["Aplicação","Pintura eletrostática a pó"],["Controlador","Beckhoff TwinCAT"],["Exaustão","Filtros cartucho 12 kW"],["Protocolo IoT","MQTT"],["Última preventiva","15/10/2026"]],
    hist:[["ok","Ontem, 22:30","Troca de filtros concluída."]] },
  { id:"R-08", nome:"Robô Solda MIG Yaskawa Motoman", setor:"Solda MIG", estado:"Atenção",
    obs:"Contador atingiu 98,6% da vida útil preventiva do redutor do eixo 3.",
    desc:"Soldagem MIG de suportes — Linha Automotiva B.",
    tel:{temp:71,limite:80,corrente:44.0,ciclos:147900,revisao:"150k",vib:2.7,oee:85.4},
    ficha:[["Fabricante / Modelo","Yaskawa Motoman MA2010"],["Carga útil / Alcance","12 kg / 2.010 mm"],["Controlador","YRC1000"],["Tocha","MIG 350A"],["Protocolo IoT","OPC-UA"],["Última preventiva","05/08/2026"]],
    hist:[["atencao","Hoje, 11:05","Redutor do eixo 3 a 98,6% da vida útil."]] }
];

const COMUNICADOS_INICIAIS = [
  { cat:"Decisão de Engenharia", titulo:"Redirecionamento temporário de lote — célula R-01 para R-05", texto:"Devido ao sobreaquecimento do transformador no Robô R-01, o lote #442 de chassis deve ser absorvido pela célula FANUC R-05 até a conclusão da Ordem de Serviço.", resp:"Eng. Rodrigo Rabenhorst", hora:"Hoje, 19:45" },
  { cat:"Segurança / NR-12", titulo:"Inspeção obrigatória de cortinas de luz NR-12 (Estamparia)", texto:"Antes de rearmar qualquer prensa hidráulica após manutenção corretiva, validar o teste de intertravamento óptico junto ao líder de turno.", resp:"Segurança do Trabalho", hora:"Hoje, 14:00" }
];
const OS_INICIAIS = [
  { num:"OS-2026-089", ativoId:"P-04", prio:"Crítica (linha parada)", nome:"Marcos Oliveira (Mat. 3104)", diag:"Vazamento identificado no bloco distribuidor hidráulico B. Necessária substituição de vedação.", hora:"Hoje, 19:35" }
];

const LS = { rascunho:"ihm.rascunhoOS", os:"ihm.listaOS", com:"ihm.comunicados" };
const estado = { busca:"", setor:"Todos", estado:"Todos", ativoAtual:"R-01", os:[], com:[] };

/* ===== Utilitários ===== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const slug = e => e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

/* Sanitização: todo texto vira nó de texto (textContent), nunca HTML. */
function el(tag, props={}, ...filhos){
  const n = document.createElement(tag);
  for(const [k,v] of Object.entries(props)){
    if(k==="class") n.className = v;
    else if(k==="text") n.textContent = v;
    else if(k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  filhos.flat().forEach(f => n.append(f instanceof Node ? f : document.createTextNode(String(f))));
  return n;
}
const limparTexto = t => String(t).replace(/[<>]/g,"").replace(/\s+/g," ").trim();
const lerLS = (k, padrao) => { try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; }catch{ return padrao; } };
const gravarLS = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch{ return false; } };
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("is-on"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("is-on"),2800); }
const agora = () => "Hoje, " + new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
const classeEstado = e => e==="Ok" ? "ok" : e==="Atenção" ? "atencao" : "falha";
const achar = id => ATIVOS.find(a => a.id===id);

/* ===== Navegação ===== */
const VISOES = {
  tecnico:"Visão: Técnico de Manutenção (tablet chão de fábrica). Controles ampliados para toque, alertas críticos em destaque e acesso direto à Ordem de Serviço.",
  engenheiro:"Visão: Engenheiro de Produção (sala de controle). Painel analítico com OEE, filtros combinados, especificações técnicas e decisões operacionais."
};
function irPara(tela){
  $$(".tela").forEach(s => { const on = s.id==="tela-"+tela; s.hidden=!on; s.classList.toggle("is-visivel",on); });
  $$(".aba").forEach(a => { const on=a.dataset.tela===tela; a.classList.toggle("is-ativa",on); on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"); });
  if(tela==="detalhe") renderDetalhe();
  $("#conteudo").focus({preventScroll:true});
  window.scrollTo({top:0});
}
function definirModo(m){
  document.body.dataset.mode = m;
  $$(".modo__btn").forEach(b => { const on=b.dataset.modo===m; b.classList.toggle("is-ativo",on); b.setAttribute("aria-pressed",on); });
  $("#visao").textContent = VISOES[m];
}

/* ===== Tela 1 ===== */
function renderResumo(){
  const c = e => ATIVOS.filter(a=>a.estado===e).length;
  const oee = ATIVOS.reduce((s,a)=>s+a.tel.oee,0)/ATIVOS.length;
  $("#kpiOee").textContent = oee.toFixed(1).replace(".",",")+"%";
  $("#kpiOk").textContent = c("Ok"); $("#kpiAt").textContent = c("Atenção"); $("#kpiFa").textContent = c("Falha");
  $("#cntAlertas").textContent = c("Atenção")+c("Falha");

  const falhas = ATIVOS.filter(a=>a.estado==="Falha");
  const b = $("#banner"); b.replaceChildren();
  if(!falhas.length){ b.className="banner banner--ok"; b.append(el("p",{text:"Nenhuma falha crítica ativa. Linha operando normalmente."})); return; }
  b.className="banner"; const a = falhas[0];
  b.append(
    el("div",{}, el("span",{class:"banner__tag",text:`Ação imediata necessária — ${falhas.length} equipamento(s) em falha crítica`}),
      el("h3",{text:`${a.nome} (${a.id})`}), el("p",{text:a.obs})),
    el("div",{class:"banner__btns"},
      el("button",{type:"button",class:"btn btn--sec",onclick:()=>abrirDetalhe(a.id)},"Inspecionar robô"),
      el("button",{type:"button",class:"btn btn--perigo",onclick:()=>abrirOS(a.id)},"Abrir OS urgente"))
  );
}
function filtrar(){
  const q = slug(estado.busca.trim());
  return ATIVOS.filter(a =>
    (!q || slug(a.id).includes(q) || slug(a.nome).includes(q) || slug(a.setor).includes(q)) &&
    (estado.setor==="Todos" || a.setor===estado.setor) &&
    (estado.estado==="Todos" || a.estado===estado.estado));
}
function renderGrade(){
  const lista = filtrar(), g=$("#grade");
  g.replaceChildren();
  $("#vazio").hidden = lista.length>0;
  $("#contagem").textContent = `${lista.length} de ${ATIVOS.length} ativos exibidos`;
  lista.forEach(a => {
    const k = classeEstado(a.estado), t=a.tel;
    g.append(el("article",{class:`card card--${k}`},
      el("div",{class:"card__topo"}, el("span",{class:"cod",text:a.id}), el("span",{class:`badge badge--${k}`,text:a.estado})),
      el("div",{}, el("h3",{text:a.nome}), el("p",{class:"card__setor",text:"Setor: "+a.setor})),
      el("p",{class:"card__obs",text:a.obs}),
      el("dl",{class:"tele"},
        el("div",{}, el("dt",{text:"Temp."}), el("dd",{class:t.temp>t.limite?"dd-"+k:"",text:t.temp+"°C"})),
        el("div",{}, el("dt",{text:"OEE"}), el("dd",{text:String(t.oee).replace(".",",")+"%"})),
        el("div",{}, el("dt",{text:"Vibração"}), el("dd",{text:String(t.vib).replace(".",",")}))),
      el("div",{class:"card__acoes"},
        el("button",{type:"button",class:"btn btn--sec",onclick:()=>abrirDetalhe(a.id),"aria-label":`Detalhes de ${a.nome}`},"Detalhes"),
        el("button",{type:"button",class:"btn",onclick:()=>abrirOS(a.id),"aria-label":`Abrir OS para ${a.nome}`},"Abrir OS"))));
  });
}
function resetarFiltros(){
  Object.assign(estado,{busca:"",setor:"Todos",estado:"Todos"});
  $("#busca").value=""; $("#fSetor").value="Todos";
  $$(".chip").forEach(c=>{const on=c.dataset.estado==="Todos"; c.classList.toggle("is-ativo",on); c.setAttribute("aria-pressed",on);});
  renderGrade();
}

/* ===== Tela 2 ===== */
function abrirDetalhe(id){ estado.ativoAtual=id; irPara("detalhe"); }
function renderDetalhe(){
  const a = achar(estado.ativoAtual), k=classeEstado(a.estado), t=a.tel;
  $("#trocar").value = a.id;
  const f=$("#ficha"); f.replaceChildren();
  const m = (rot,val,nota,cls="") => el("div",{}, el("dt",{text:rot}), el("dd",{class:cls},val, el("small",{text:nota})));
  f.append(
    el("header",{class:"ficha__cab"},
      el("div",{}, el("div",{class:"ficha__ids"}, el("span",{class:"cod",text:a.id}), el("span",{class:`badge badge--${k}`,text:a.estado}), el("span",{class:"card__setor",text:"Setor: "+a.setor})),
        el("h3",{text:a.nome}), el("p",{class:"card__setor",text:a.desc})),
      el("button",{type:"button",class:"btn",onclick:()=>abrirOS(a.id)},"Abrir ordem de serviço para este ativo")),
    el("section",{class:"painel","aria-label":"Telemetria"},
      el("h3",{text:"Telemetria em tempo real"}),
      el("dl",{class:"tele4",style:"margin:0"},
        m("Temperatura",t.temp+" °C",`Limite nominal: ${t.limite} °C`, t.temp>t.limite?"dd-"+k:""),
        m("Corrente elétrica",String(t.corrente).replace(".",",")+" A","Trifásico 380V"),
        m("Ciclos operados",t.ciclos.toLocaleString("pt-BR"),`Revisão a cada ${t.revisao}`),
        m("Vibração do eixo",String(t.vib).replace(".",",")+" mm/s","ISO 10816-3"))),
    el("div",{class:"ficha__corpo"},
      el("section",{class:"painel"}, el("h3",{text:"Especificações técnicas do equipamento"}),
        el("table",{}, el("caption",{class:"sr",text:"Especificações técnicas"}),
          el("thead",{}, el("tr",{}, el("th",{scope:"col",text:"Parâmetro técnico"}), el("th",{scope:"col",text:"Especificação"}))),
          el("tbody",{}, a.ficha.map(([p,v])=>el("tr",{}, el("th",{scope:"row",text:p}), el("td",{text:v})))))),
      el("section",{class:"painel"}, el("h3",{text:"Histórico de alertas e telemetria IoT"}),
        el("ul",{class:"hist"}, a.hist.map(([s,h,msg])=>el("li",{class:"hist--"+s}, el("time",{text:h}), el("b",{text:s==="ok"?"OK":s==="atencao"?"ATENÇÃO":"FALHA"}), el("p",{text:msg})))))));
}

/* ===== Tela 3 ===== */
const CAMPOS_OS = ["osAtivo","osPrio","osNome","osEmail","osTel","osDiag"];
function erroCampo(id,msg){
  const i=$("#"+id), e=$("#e-"+id);
  e.textContent = msg||""; msg ? i.setAttribute("aria-invalid","true") : i.removeAttribute("aria-invalid");
  return !msg;
}
function validarCampo(id){
  const v = $("#"+id).value.trim();
  switch(id){
    case "osAtivo": return erroCampo(id, v ? "" : "Selecione o equipamento.");
    case "osPrio":  return erroCampo(id, v ? "" : "Selecione a prioridade.");
    case "osNome":  return erroCampo(id, v.length>=3 ? "" : "Informe nome e matrícula do solicitante.");
    case "osEmail": return erroCampo(id, !v ? "Informe o e-mail corporativo." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "E-mail inválido. Use o formato nome@empresa.com.br.");
    case "osTel":   return erroCampo(id, !v ? "Informe o telefone de turno." : v.replace(/\D/g,"").length>=10 ? "" : "Telefone deve ter ao menos 10 dígitos (com DDD).");
    case "osDiag":  return erroCampo(id, v.length>=15 ? "" : `Descreva o sintoma com ao menos 15 caracteres (faltam ${15-v.length}).`);
  }
}
function atualizarContadorDiag(){
  const n=$("#osDiag").value.trim().length;
  $("#d-osDiag").textContent = `${n} / 15 caracteres mínimos`;
}
function abrirOS(id){ irPara("os"); if(id){ $("#osAtivo").value=id; validarCampo("osAtivo"); } $("#osAtivo").focus(); }
function lerFormOS(){ return Object.fromEntries(CAMPOS_OS.map(c=>[c,$("#"+c).value])); }
function salvarRascunho(){
  if(gravarLS(LS.rascunho, lerFormOS())){ $("#avisoOS").textContent="Rascunho salvo neste navegador."; toast("Rascunho salvo"); }
  else $("#avisoOS").textContent="Não foi possível salvar o rascunho.";
}
function carregarRascunho(){
  const r = lerLS(LS.rascunho,null); if(!r) return;
  CAMPOS_OS.forEach(c=>{ if(r[c]!==undefined) $("#"+c).value=r[c]; });
  atualizarContadorDiag();
  $("#avisoOS").textContent="Rascunho anterior recuperado.";
}
function limparFormOS(){
  $("#formOS").reset(); CAMPOS_OS.forEach(c=>erroCampo(c,"")); atualizarContadorDiag();
  try{ localStorage.removeItem(LS.rascunho); }catch{}
  $("#avisoOS").textContent="";
}
function emitirOS(ev){
  ev.preventDefault();
  const resultados = CAMPOS_OS.map(validarCampo);
  const primeiro = CAMPOS_OS.find((c,i)=>!resultados[i]);
  if(primeiro){ $("#"+primeiro).focus(); $("#avisoOS").textContent=""; return; }
  const d = lerFormOS();
  const num = "OS-2026-" + String(90 + estado.os.length).padStart(3,"0");
  estado.os.unshift({ num, ativoId:d.osAtivo, prio:d.osPrio, nome:limparTexto(d.osNome), email:limparTexto(d.osEmail), tel:limparTexto(d.osTel), diag:limparTexto(d.osDiag), hora:agora() });
  gravarLS(LS.os, estado.os);
  limparFormOS(); renderOS(); toast(`${num} emitida`);
}
function renderOS(){
  const L=$("#listaOS"); L.replaceChildren();
  $("#cntOS").textContent = $("#cntOS2").textContent = estado.os.length;
  if(!estado.os.length){ L.append(el("p",{class:"sub",text:"Nenhuma OS ativa. Preencha o formulário para emitir a primeira."})); return; }
  estado.os.forEach(o=>{
    const a = achar(o.ativoId), crit=o.prio.startsWith("Crítica");
    L.append(el("article",{class:"os"+(crit?" os--critica":"")},
      el("div",{class:"os__topo"}, el("span",{class:"cod",text:o.num}), el("span",{class:`badge badge--${crit?"falha":"atencao"}`,text:o.prio})),
      el("b",{text:a?`[${a.id}] ${a.nome}`:o.ativoId}),
      el("p",{text:o.diag}),
      el("div",{class:"os__rod"}, el("span",{text:"Solicitante: "+o.nome}), el("span",{text:o.hora}))));
  });
}

/* ===== Tela 4 ===== */
function renderMural(){
  const M=$("#mural"); M.replaceChildren();
  estado.com.forEach(c=>{
    const cls = c.cat.startsWith("Seg")?" com__cat--seg":c.cat.startsWith("Pass")?" com__cat--turno":"";
    M.append(el("article",{class:"com"},
      el("div",{class:"com__topo"}, el("span",{class:"com__cat"+cls,text:c.cat}), el("time",{text:c.hora})),
      el("h3",{text:c.titulo}), el("p",{text:c.texto}),
      el("p",{class:"com__resp"},"Publicado por: ",el("b",{text:c.resp}))));
  });
}
function publicar(ev){
  ev.preventDefault();
  const ids=["cTitulo","cResp","cTxt"]; let ok=true, foco=null;
  ids.forEach(id=>{ const v=$("#"+id).value.trim(); const r=erroCampo(id, v?"":"Preencha este campo."); if(!r&&!foco) foco=id; ok=ok&&r; });
  if(!ok){ $("#"+foco).focus(); return; }
  estado.com.unshift({ cat:$("#cCat").value, titulo:limparTexto($("#cTitulo").value), texto:limparTexto($("#cTxt").value), resp:limparTexto($("#cResp").value), hora:agora() });
  gravarLS(LS.com, estado.com);
  ev.target.reset(); renderMural(); toast("Publicado");
}

/* ===== Inicialização ===== */
function init(){
  estado.os  = lerLS(LS.os, OS_INICIAIS);
  estado.com = lerLS(LS.com, COMUNICADOS_INICIAIS);

  const setores = ["Todos",...new Set(ATIVOS.map(a=>a.setor))];
  $("#fSetor").replaceChildren(...setores.map(s=>el("option",{value:s,text:s==="Todos"?`Todos os setores (${setores.length-1})`:s})));
  const opAtivos = ATIVOS.map(a=>el("option",{value:a.id,text:`[${a.id}] ${a.nome}`}));
  $("#trocar").replaceChildren(...opAtivos.map(o=>o.cloneNode(true)));
  $("#osAtivo").replaceChildren(el("option",{value:"",text:"Selecione o equipamento…"}),...opAtivos);

  $$(".aba").forEach(a=>a.addEventListener("click",()=>irPara(a.dataset.tela)));
  $$(".modo__btn").forEach(b=>b.addEventListener("click",()=>definirModo(b.dataset.modo)));
  $("#busca").addEventListener("input",e=>{estado.busca=e.target.value;renderGrade();});
  $("#fSetor").addEventListener("change",e=>{estado.setor=e.target.value;renderGrade();});
  $$(".chip").forEach(c=>c.addEventListener("click",()=>{
    estado.estado=c.dataset.estado;
    $$(".chip").forEach(x=>{const on=x===c;x.classList.toggle("is-ativo",on);x.setAttribute("aria-pressed",on);});
    renderGrade();
  }));
  $("#filtros").addEventListener("submit",e=>e.preventDefault());
  $("#limpar").addEventListener("click",resetarFiltros);
  $("#limparVazio").addEventListener("click",resetarFiltros);
  $("#voltar").addEventListener("click",()=>irPara("monitoramento"));
  $("#trocar").addEventListener("change",e=>{estado.ativoAtual=e.target.value;renderDetalhe();});

  CAMPOS_OS.forEach(c=>{
    const i=$("#"+c);
    i.addEventListener("input",()=>{ if(c==="osDiag") atualizarContadorDiag(); if(i.getAttribute("aria-invalid")) validarCampo(c); });
    i.addEventListener("blur",()=>{ if(i.value!=="" ) validarCampo(c); });
    i.addEventListener("change",()=>validarCampo(c));
  });
  $("#formOS").addEventListener("submit",emitirOS);
  $("#rascunho").addEventListener("click",salvarRascunho);
  $("#limparOS").addEventListener("click",limparFormOS);
  $("#formCom").addEventListener("submit",publicar);

  const relogio=()=>{ $("#relogio").textContent="Turno 02 • "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}); };
  relogio(); setInterval(relogio,30000);

  definirModo("tecnico"); renderResumo(); renderGrade(); renderOS(); renderMural(); carregarRascunho();
}
document.addEventListener("DOMContentLoaded",init);