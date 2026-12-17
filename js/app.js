(() => {
  const C = window.MI;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const brl = n => 'R$ ' + n.toFixed(2).replace('.', ',');
  const DEMO = !C.API_URL;

  const TESTE = /[?&]teste/.test(location.search);
  const SERVS = C.SERVICOS.filter(s => !s.teste || TESTE);
  const state = { servico: (TESTE ? SERVS.find(s => s.teste) : SERVS[0]).id, art: 'nenhuma', remocao: false, dias: null, dia: null, hora: null, duracaoCarregada: null };

  // ---------- links e textos fixos ----------
  const waLink = txt => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(txt)}`;
  $$('.js-whats').forEach(a => a.href = waLink('Oi, Mi! Vim pelo site e queria tirar uma dúvida 💅'));
  $$('.js-insta').forEach(a => a.href = `https://instagram.com/${C.INSTAGRAM}`);
  $$('.js-insta-txt').forEach(p => p.textContent = '@' + C.INSTAGRAM);
  if (C.LINKEDIN_SARAH) $$('.js-linkedin').forEach(a => { a.href = C.LINKEDIN_SARAH; a.hidden = false; });
  $$('.js-sinal').forEach(el => el.textContent = C.SINAL);
  // Pix automático: o site pergunta à agenda se o Mercado Pago está ligado (MP_TOKEN preenchido)
  let AUTO = !!C.PIX_AUTOMATICO;
  const passo3Manual = $('.js-passo3') ? $('.js-passo3').textContent : '';
  function aplicarModo() {
    $$('.js-prazo').forEach(el => el.textContent = AUTO ? `${C.PRAZO_PIX_MIN} minutos` : `${C.PRAZO_SINAL_HORAS} horas`);
    $$('.js-auto').forEach(el => el.hidden = !AUTO);
    $('[name=email]').required = AUTO;
    $$('.js-passo3').forEach(p => p.textContent = AUTO
      ? 'Pague o Pix pelo QR Code ou copia e cola. Assim que o pagamento cai, seu horário é confirmado na hora!'
      : passo3Manual);
  }
  aplicarModo();
  if (!DEMO) fetch(C.API_URL).then(r => r.json()).then(info => {
    if (typeof info.pixAuto !== 'boolean') return;
    AUTO = info.pixAuto;
    if (info.prazoPixMin) C.PRAZO_PIX_MIN = info.prazoPixMin;
    aplicarModo();
  }).catch(() => {});
  $('#repo').textContent = C.REPOSICAO_UNHA.toFixed(2).replace('.', ',');
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.ENDERECO.replace(/ – sala \d+/i, ''))}`;
  $('#faqEndereco').innerHTML = C.ENDERECO
    ? `${C.ENDERECO}, a 5 minutos da estação Lapa. <a href="${mapa}" target="_blank" rel="noopener">Abrir no mapa</a>`
    : 'O endereço completo é enviado pelo WhatsApp junto com a confirmação do horário.';
  $$('.js-endereco').forEach(el => el.textContent = C.ENDERECO || 'Endereço enviado na confirmação');
  $('#faqHorarios').textContent = C.HORARIOS;
  $('#remocaoInfo').textContent = `(+${brl(C.REMOCAO_EXTRA.preco)}, +${C.REMOCAO_EXTRA.min} min)`;
  if (DEMO) $('#demoBar').hidden = false;

  const dur = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`;

  // ---------- tabela de preços ----------
  const grupos = [...new Set(SERVS.map(s => s.grupo))];
  const card = (titulo, linhas, extra = '') => `
    <article class="price-card">
      <h3>${titulo}</h3>
      <ul>${linhas}</ul>${extra}
    </article>`;
  const linha = (nome, meta, preco, id) => `
    <li>
      <svg class="hrt"><use href="#i-heart"/></svg>
      <span class="n">${nome}${meta ? `<small>${meta}</small>` : ''}</span>
      <span class="dots"></span>
      <span class="p">${preco}</span>
      ${id ? `<a href="#agendar" class="mini" data-pick="${id}" aria-label="Agendar ${nome}">agendar</a>` : ''}
    </li>`;
  $('#priceGrid').innerHTML =
    grupos.map(g => card(g, SERVS.filter(s => s.grupo === g)
      .map(s => linha(s.nome, '± ' + dur(s.min), brl(s.preco), s.id)).join(''))).join('') +
    card('Nail art', C.NAIL_ART.filter(a => a.preco).map(a =>
      linha('Nail art ' + a.nome.toLowerCase(), '', a.ate ? `R$ ${a.preco}–${a.ate}` : brl(a.preco))).join(''),
      '<p class="card-foot">Adicional a qualquer serviço</p>');

  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    state.servico = a.dataset.pick;
    renderOpcoes(); go(1);
  }));

  // ---------- passo 1: opções ----------
  function renderOpcoes() {
    $('#optServicos').innerHTML = grupos.map(g => `
      <p class="opt-group">${g}</p>` + SERVS.filter(s => s.grupo === g).map(s => `
      <label class="opt ${state.servico === s.id ? 'sel' : ''}">
        <input type="radio" name="servico" value="${s.id}" ${state.servico === s.id ? 'checked' : ''}>
        <span class="t">${s.nome}<small>${s.desc}</small></span>
        <span class="v">${brl(s.preco)}<small>± ${dur(s.min)}</small></span>
      </label>`).join('')).join('');
    $('#optArt').innerHTML = C.NAIL_ART.map(a => `
      <label class="pill ${state.art === a.id ? 'sel' : ''}">
        <input type="radio" name="art" value="${a.id}" ${state.art === a.id ? 'checked' : ''}>
        ${a.nome}${a.preco ? ` <small>+${a.ate ? `R$ ${a.preco}–${a.ate}` : 'R$ ' + a.preco}</small>` : ''}
      </label>`).join('');
    const s = servico();
    $('#remocaoBox').hidden = !s.remocao;
    if (!s.remocao) state.remocao = false;
    $('#remocao').checked = state.remocao;
    $('#sum1').innerHTML = resumoCurto();
  }
  document.addEventListener('change', e => {
    if (e.target.name === 'servico') state.servico = e.target.value;
    else if (e.target.name === 'art') state.art = e.target.value;
    else if (e.target.id === 'remocao') state.remocao = e.target.checked;
    else return;
    renderOpcoes();
  });

  const servico = () => SERVS.find(s => s.id === state.servico);
  const art = () => C.NAIL_ART.find(a => a.id === state.art);
  function calculo() {
    const s = servico(), a = art();
    const rem = state.remocao ? C.REMOCAO_EXTRA : { preco: 0, min: 0 };
    const min = s.min + a.min + rem.min;
    const base = s.preco + a.preco + rem.preco;
    const max = a.ate ? base - a.preco + a.ate : null;
    const nome = [s.grupo === 'Manutenções' ? 'Manutenção ' + s.nome.toLowerCase() : s.nome,
      state.remocao ? '+ remoção' : '', a.preco ? '+ nail art ' + a.nome.toLowerCase() : ''].filter(Boolean).join(' ');
    return { min, nome, valor: max ? `${brl(base)} a ${brl(max)}` : brl(base) };
  }
  const resumoCurto = () => { const c = calculo(); return `<strong>${c.valor}</strong><span>± ${dur(c.min)}</span>`; };

  // ---------- navegação ----------
  function go(n) {
    $$('.step').forEach(s => s.hidden = Number(s.dataset.step) !== n);
    $$('.progress li').forEach((li, i) => { li.classList.toggle('on', i < n); });
    if (n === 2) carregarDias();
    if (n === 3) renderResumo();
    const box = $('#booking');
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $$('[data-go]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.go))));

  // ---------- passo 2: dias e horários ----------
  async function carregarDias() {
    const { min } = calculo();
    if (state.duracaoCarregada === min && state.dias) return renderDias();
    $('#loadingDias').hidden = false; $('#diasWrap').hidden = true; $('#semDias').hidden = true;
    state.dia = state.hora = null; $('#toDados').disabled = true;
    try {
      const r = DEMO ? await demoHorarios(min) : await api({ acao: 'horarios', duracao: min });
      if (!r.ok) throw new Error(r.erro);
      state.dias = r.dias; state.duracaoCarregada = min;
      renderDias();
    } catch (err) {
      $('#loadingDias').hidden = true;
      $('#semDias').hidden = false;
    }
  }
  function renderDias() {
    $('#loadingDias').hidden = true;
    const datas = Object.keys(state.dias).sort();
    if (!datas.length) { $('#semDias').hidden = false; return; }
    $('#diasWrap').hidden = false;
    if (!state.dia || !state.dias[state.dia]) state.dia = datas[0];
    const sem = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const mes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    $('#days').innerHTML = datas.map(d => {
      const dt = new Date(d + 'T12:00:00');
      return `<button type="button" class="day ${d === state.dia ? 'sel' : ''}" data-dia="${d}">
        <small>${sem[dt.getDay()]}</small><b>${dt.getDate()}</b><small>${mes[dt.getMonth()]}</small></button>`;
    }).join('');
    $('#slots').classList.toggle('anim', state.ultimoDia !== state.dia);
    state.ultimoDia = state.dia;
    $('#slots').innerHTML = state.dias[state.dia].map((h, i) =>
      `<button type="button" class="slot ${h === state.hora ? 'sel' : ''}" data-hora="${h}" style="--i:${i}">${h}</button>`).join('');
    $('#toDados').disabled = !state.hora;
  }
  $('#days').addEventListener('click', e => {
    const b = e.target.closest('[data-dia]'); if (!b) return;
    state.dia = b.dataset.dia; state.hora = null; renderDias();
  });
  $('#slots').addEventListener('click', e => {
    const b = e.target.closest('[data-hora]'); if (!b) return;
    state.hora = b.dataset.hora; renderDias();
  });

  // ---------- passo 3: dados e reserva ----------
  const dataLonga = d => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  function renderResumo() {
    const c = calculo();
    $('#resume').innerHTML = `
      <p class="r-serv">${c.nome}</p>
      <p class="r-when">${dataLonga(state.dia)} · ${state.hora}</p>
      <p class="r-val">${c.valor} <span>· ± ${dur(c.min)}</span></p>`;
  }
  // ---------- foto de referência ----------
  state.foto = null;
  const refFoto = $('#refFoto');
  let refUrl = null;
  function setFoto(file) {
    state.foto = file || null;
    if (refUrl) URL.revokeObjectURL(refUrl);
    refUrl = file ? URL.createObjectURL(file) : null;
    $('#refPrev').hidden = !file;
    $('#refDrop').hidden = !!file;
    $$('#refImg, #refEnvioImg').forEach(img => { img.hidden = !file; if (file) img.src = refUrl; });
    if (!file) refFoto.value = '';
  }
  refFoto.addEventListener('change', () => {
    const f = refFoto.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type) && !/\.(heic|heif)$/i.test(f.name)) { refFoto.value = ''; toast('Escolhe uma foto, tá? 📸'); return; }
    setFoto(f);
    toast('Foto anexada! Depois de reservar ela vai pra Mi 💅');
  });
  $$('#refImg, #refEnvioImg').forEach(img => img.addEventListener('error', () => { img.hidden = true; }));
  $('#refTirar').addEventListener('click', () => setFoto(null));

  // Mostra no final o botão que manda a foto pro WhatsApp da Mi.
  // No celular abre o compartilhar com a foto já anexada; onde não dá, abre a conversa da Mi e explica como anexar.
  function mostrarEnvioFoto(d, c, quando, codigo) {
    const box = $('#refEnvio');
    box.hidden = !state.foto;
    if (!state.foto) return;
    const msg = `Oi, Mi! Reservei pelo site 💅\n\n*${c.nome}*\n${quando}\nCódigo: ${codigo}\nNome: ${d.nome}\n\nSegue a foto de referência da unha que eu quero. Dá pra fazer? 📸`;
    const btn = $('#btnFoto'), ajuda = $('#refAjuda');
    const tit = $('#refEnvioTit'), txt = $('#refEnvioTxt');
    ajuda.hidden = true;
    btn.href = waLink(msg);
    // 1º tenta mandar sozinha (agenda repassa pro Telegram da Mi). Se não der, mostra o botão do WhatsApp.
    box.classList.remove('enviada');
    tit.textContent = 'Enviando sua foto pra Mi…';
    txt.textContent = 'Só um instantinho 💅';
    btn.hidden = true;
    enviarFotoAuto({ acao: 'foto', codigo, nome: d.nome, whatsapp: d.whatsapp, servico: c.nome, quando, obs: d.obs })
      .then(() => {
        box.classList.add('enviada');
        tit.textContent = 'Foto enviada pra Mi ✓';
        txt.textContent = 'Ela confere se dá pra fazer igual e te responde no WhatsApp.';
        ajuda.innerHTML = `Quer mandar mais alguma foto? <a href="${waLink(msg)}" target="_blank" rel="noopener">Abre a conversa da Mi</a>`;
        ajuda.hidden = false;
      })
      .catch(() => {
        tit.textContent = 'Manda a foto de referência pra Mi';
        txt.textContent = 'Ela confere se dá pra fazer igual e te responde no WhatsApp.';
        btn.hidden = false;
      });
    const linkMi = `<a href="${waLink(msg)}" target="_blank" rel="noopener">abre a conversa da Mi</a>`;
    btn.onclick = e => {
      const f = state.foto;
      let podeCompartilhar = false;
      try { podeCompartilhar = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (err) {}
      if (!podeCompartilhar) {
        ajuda.innerHTML = 'Abrimos a conversa com a Mi. Agora é só tocar no clipe 📎 (ou no +) e escolher a foto na galeria 💅';
        ajuda.hidden = false;
        return; // segue o link normal pro WhatsApp
      }
      e.preventDefault();
      navigator.share({ files: [f], text: msg }).then(() => {
        ajuda.innerHTML = `Escolheu a conversa da Mi? Se ela não apareceu na lista, ${linkMi} e anexe a foto pelo clipe 📎`;
        ajuda.hidden = false;
      }).catch(err => {
        if (err && err.name === 'AbortError') return;
        ajuda.innerHTML = `Não deu pra compartilhar por aqui. ${linkMi[0].toUpperCase() + linkMi.slice(1)} e anexe a foto pelo clipe 📎`;
        ajuda.hidden = false;
      });
    };
  }

  // Diminui a foto (até 1600 px, JPEG) e manda pra agenda, que repassa pro Telegram da Mi
  async function fotoBase64(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/jpeg', .85).split(',')[1];
    } finally { URL.revokeObjectURL(url); }
  }
  async function enviarFotoAuto(dados) {
    if (DEMO) { await espera(900); return; }            // prévia: finge que enviou
    const imagem = await fotoBase64(state.foto);
    const res = await fetch(C.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...dados, imagem }) });
    const r = await res.json();
    if (!r.ok) throw new Error(r.erro || 'falhou');
  }

  const tel = $('[name=whatsapp]');
  tel.addEventListener('input', () => {
    const d = tel.value.replace(/\D/g, '').slice(0, 11);
    tel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`
      : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });

  $('#formDados').addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const erro = $('#erro'); erro.hidden = true;
    if (f.get('whatsapp').replace(/\D/g, '').length < 10) {
      erro.textContent = 'Confere o número do WhatsApp com DDD 🙏'; erro.hidden = false; return;
    }
    const c = calculo();
    const btn = $('#btnReservar'); btn.disabled = true; btn.textContent = 'Reservando…';
    try {
      const formato = f.get('formato') || '';
      const obs = [formato ? 'Formato: ' + formato : '', f.get('obs'), state.foto ? 'Tem foto de referência' : ''].filter(Boolean).join(' · ');
      const dados = { acao: 'reservar', nome: f.get('nome').trim(), whatsapp: f.get('whatsapp'), email: (f.get('email') || '').trim(), obs, formato,
        servico: c.nome, servicoId: state.servico, valor: c.valor, duracao: c.min, data: state.dia, hora: state.hora };
      const r = DEMO ? await demoReservar() : await api(dados);
      if (!r.ok) {
        erro.textContent = r.erro || 'Não deu certo. Tenta de novo?'; erro.hidden = false;
        if (/ocupado/i.test(r.erro || '')) { state.dias = null; state.hora = null; setTimeout(() => go(2), 1800); }
        return;
      }
      sucesso(dados, r, c);
    } catch (err) {
      erro.textContent = 'Sem conexão com a agenda agora. Tenta de novo ou chama no WhatsApp.'; erro.hidden = false;
    } finally {
      btn.disabled = false; btn.textContent = 'Reservar horário';
    }
  });

  function sucesso(d, r, c) {
    const quando = `${dataLonga(d.data)} às ${d.hora}`;
    $('#doneTxt').innerHTML = `<strong>${c.nome}</strong><br>${quando}<br>Código <strong>${r.codigo}</strong>`;
    mostrarEnvioFoto(d, c, quando, r.codigo);
    if (r.pixAuto) return pixAutomatico(d, r, c, quando);
    $('#doneTitulo').textContent = 'Horário reservado!';
    $('.js-comprovante').hidden = false;
    $('#nextInfo').hidden = false;
    $('#prazoInfo').hidden = false;
    // Na prévia (sem agenda ligada) usa uma chave de mentira só pra mostrar o QR Code
    const pix = r.pix || C.PIX_CHAVE || (DEMO ? '000.000.000-00' : '');
    const cc = pix ? pixCopiaCola(pix, valorSinal(), r.codigo) : '';
    const qr = cc ? qrPix(cc) : '';
    $('#pixBox').innerHTML = pix ? `
      <p>Pague o sinal de <strong>${C.SINAL}</strong> com Pix</p>
      ${qr ? `<img class="qr" src="${qr}" alt="QR Code do Pix do sinal" width="200" height="200">` : ''}
      <p class="qr-or">ou use o Pix copia e cola</p>
      <div class="pix-key"><code class="cc">${cc.slice(0, 26)}…</code><button type="button" class="btn btn-sm" id="copiar">Copiar código</button></div>
      <small>Chave Pix (CPF) ${mascarar(pix)}${C.PIX_NOME ? ` em nome de ${C.PIX_NOME}` : ''} · <a href="#" id="copiarChave">copiar só a chave</a></small>
      ${DEMO ? '<small class="demo-qr">Prévia: este QR Code é de exemplo, não pague.</small>' : ''}`
      : `<p>Sinal: <strong>${C.SINAL}</strong> no Pix.<br>Toque no botão abaixo que a Mi te manda a chave.</p>`;
    const copiar = $('#copiar');
    if (copiar) copiar.onclick = () => copiarTexto(cc).then(() => { copiar.textContent = 'Copiado! ✓'; copiar.classList.add('ok'); });
    const copiarChave = $('#copiarChave');
    if (copiarChave) copiarChave.onclick = e => { e.preventDefault(); copiarTexto(pix).then(() => { copiarChave.textContent = 'chave copiada ✓'; }); };
    const msg = `Oi, Mi! Reservei pelo site 💅\n\n*${c.nome}*\n${quando}` + (d.formato ? `\nFormato: ${d.formato}` : '') +
      `\nCódigo: ${r.codigo}\nNome: ${d.nome}\n\n` +
      (state.foto ? '📸 Também te mandei a foto de referência da unha.\n\n' : '') +
      (pix ? 'Segue o comprovante do sinal:' : 'Pode me mandar a chave Pix pro sinal?');
    const btnW = $('.js-comprovante');
    btnW.href = waLink(msg);
    btnW.lastChild.textContent = pix ? ' Enviar comprovante no WhatsApp' : ' Pedir a chave Pix no WhatsApp';
    state.dias = null;
    go(4);
    confete();
  }

  // ---------- Pix automático (Mercado Pago) ----------
  let vigia = null;
  function pixAutomatico(d, r, c, quando) {
    const p = r.pixAuto;
    $('#doneTitulo').textContent = 'Falta só o Pix!';
    $('.js-comprovante').hidden = true;
    $('#nextInfo').hidden = true;
    $('#prazoInfo').hidden = true;
    const fim = Date.now() + p.expiraMin * 6e4;
    $('#pixBox').innerHTML = `
      <p>Pague o sinal de <strong>${brl(p.valor)}</strong> com Pix</p>
      ${p.imagem ? `<img class="qr" src="data:image/png;base64,${p.imagem}" alt="QR Code do Pix" width="200" height="200">` : ''}
      <p class="qr-or">ou use o Pix copia e cola</p>
      <div class="pix-key"><code class="cc">${p.copiaCola.slice(0, 26)}…</code><button type="button" class="btn btn-sm" id="copiar">Copiar código</button></div>
      <p class="pix-status" id="pixStatus"><span class="dot"></span> Aguardando pagamento · expira em <b id="contador">--:--</b></p>
      <small>Assim que o Pix cair, seu horário é confirmado aqui na hora. Pode deixar esta tela aberta.</small>`;
    const copiar = $('#copiar');
    copiar.onclick = () => copiarTexto(p.copiaCola).then(() => { copiar.textContent = 'Copiado! ✓'; copiar.classList.add('ok'); });
    state.dias = null;
    go(4);

    clearInterval(vigia);
    let checando = false, n = 0;
    vigia = setInterval(async () => {
      const resta = Math.max(0, fim - Date.now());
      $('#contador').textContent = `${String(Math.floor(resta / 6e4)).padStart(2, '0')}:${String(Math.floor(resta % 6e4 / 1000)).padStart(2, '0')}`;
      if (checando || n++ % 5) return;           // pergunta à agenda a cada ~5 s
      checando = true;
      try {
        const s = DEMO ? { ok: true, status: n > 15 ? 'confirmado' : 'pendente' } : await api({ acao: 'status', id: r.ref, t: r.t });
        if (s.status === 'confirmado') { clearInterval(vigia); pixPago(d, c, quando); }
        else if (s.status === 'expirado' || resta === 0) { clearInterval(vigia); pixExpirado(); }
      } catch (e) { /* tenta de novo no próximo ciclo */ } finally { checando = false; }
    }, 1000);
  }
  function pixPago(d, c, quando) {
    $('#doneTitulo').textContent = 'Horário confirmado! 💅';
    $('#pixBox').innerHTML = `<p class="pago">✓ Pix recebido</p><small>O comprovante do Mercado Pago vai pro seu e-mail.</small>`;
    $('#nextInfo').hidden = false;
    $('#nextInfo').innerHTML = `<p>Te espero ${quando}! 💖 Qualquer imprevisto, me avise com antecedência pelo WhatsApp.</p>`;
    const w = $('.js-comprovante');
    w.hidden = false;
    w.href = waLink(`Oi, Mi! Acabei de agendar pelo site 💅\n*${c.nome}*\n${quando}\nNome: ${d.nome}`);
    w.lastChild.textContent = ' Falar com a Mi (opcional)';
    confete();
  }
  function pixExpirado() {
    $('#doneTitulo').textContent = 'O Pix expirou';
    $('#pixBox').innerHTML = `<p>O tempo pra pagar acabou e o horário foi liberado.</p><button type="button" class="btn" id="denovo">Escolher outro horário</button>`;
    $('#denovo').onclick = () => go(2);
  }

  // ---------- Pix copia e cola + QR Code do sinal (padrão BR Code do Banco Central) ----------
  const valorSinal = () => parseFloat(String(C.SINAL).replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const limpo = (t, max) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim().toUpperCase().slice(0, max);
  function crc16(s) {
    let c = 0xFFFF;
    for (let i = 0; i < s.length; i++) {
      c ^= s.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xFFFF;
    }
    return c.toString(16).toUpperCase().padStart(4, '0');
  }
  function pixCopiaCola(chave, valor, txid) {
    let k = String(chave).trim();
    if (/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(k) || /^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/.test(k)) k = k.replace(/\D/g, '');  // CPF/CNPJ
    else if (/^\+?[\d\s().-]{10,}$/.test(k)) { const d = k.replace(/\D/g, ''); k = '+' + (d.startsWith('55') ? d : '55' + d); } // celular
    else if (k.includes('@')) k = k.toLowerCase();                                                                     // e-mail
    const id = limpo(txid || '', 25).replace(/ /g, '') || '***';
    const p = tlv('00', '01') + tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', k)) +
      tlv('52', '0000') + tlv('53', '986') + (valor ? tlv('54', valor.toFixed(2)) : '') + tlv('58', 'BR') +
      tlv('59', limpo(C.PIX_NOME || 'Mi Aguiar Nails', 25) || 'MI AGUIAR NAILS') + tlv('60', limpo(C.PIX_CIDADE || 'Sao Paulo', 15) || 'SAO PAULO') +
      tlv('62', tlv('05', id)) + '6304';
    return p + crc16(p);
  }
  function qrPix(code) {
    if (!window.qrcode) return '';
    try { const q = qrcode(0, 'M'); q.addData(code); q.make(); return q.createDataURL(6, 2); } catch (e) { return ''; }
  }

  // CPF aparece só pela metade na tela: •••.683.438-••
  function mascarar(chave) {
    const n = chave.replace(/\D/g, '');
    if (/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(chave) && n.length === 11) return `•••.${n.slice(3, 6)}.${n.slice(6, 9)}-••`;
    return chave.length > 8 ? chave.slice(0, 3) + '•••' + chave.slice(-3) : '••••••';
  }
  function copiarTexto(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    return Promise.resolve();
  }

  // ---------- comunicação com o Google Apps Script ----------
  async function api(params) {
    const res = await fetch(C.API_URL + '?' + new URLSearchParams(params));
    return res.json();
  }

  // ---------- modo demonstração ----------
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function demoHorarios(min) {
    await espera(500);
    const dias = {}, hoje = new Date();
    for (let i = 1; i <= 21; i++) {
      const d = new Date(hoje); d.setDate(d.getDate() + i);
      const dow = d.getDay(); if (dow === 1) continue;
      const fds = dow === 0 || dow === 6;
      const fim = (fds ? 15 : 19) * 60, lista = [];
      for (let t = (fds ? 10 : 9) * 60; t + min <= fim; t += 30) {
        if (((i * 7 + t / 30) * 13) % 5 < 2) continue; // "ocupados" de mentira
        lista.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
      }
      if (lista.length) dias[d.toLocaleDateString('sv-SE')] = lista;
    }
    return { ok: true, dias };
  }
  async function demoReservar() {
    await espera(700);
    return AUTO
      ? { ok: true, codigo: 'DEMO42', pixAuto: { copiaCola: '00020126580014br.gov.bcb.pix0136DEMO-DEMO-DEMO5204000053039865406', imagem: '', valor: 30, expiraMin: C.PRAZO_PIX_MIN } }
      : { ok: true, codigo: 'DEMO42', prazoHoras: C.PRAZO_SINAL_HORAS };
  }

  // ================= VISUAL: unhas, formatos, faixa, brilhos, animações =================
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FORMAS = {
    amendoado: 'M8 104V48C8 20 22 2 30 2s22 18 22 46v56Q30 92 8 104z',
    bailarina: 'M8 104V44L17 6h26l9 38v60Q30 92 8 104z',
    stiletto:  'M8 104V60C8 38 24 18 30 0c6 18 22 38 22 60v44Q30 92 8 104z',
    quadrado:  'M8 104V14q0-8 8-8h28q8 0 8 8v90Q30 92 8 104z',
    redondo:   'M8 104V34C8 14 18 4 30 4s22 10 22 30v70Q30 92 8 104z',
  };
  let nId = 0;
  function unha(forma, look) {
    const d = FORMAS[forma], id = 'u' + (nId++);
    const fill = { cromado: 'url(#gChrome)', nude: 'url(#gNude)', francesinha: 'url(#gNude)', glitter: 'url(#pGlitter)', arte: 'url(#gBlack)' }[look];
    let extra = '';
    if (look === 'francesinha') extra = `<g clip-path="url(#${id})"><path d="M0 0h60v34Q30 22 0 34z" fill="#fff4f9"/><path d="M0 31Q30 19 60 31" stroke="#ff8fca" stroke-width="2" fill="none"/></g>`;
    if (look === 'arte') extra = `<g clip-path="url(#${id})" fill="#ff3fa4">
        <path d="M30 40c-3-4-9-2-8 3 1 4 8 8 8 8s7-4 8-8c1-5-5-7-8-3z"/>
        <circle cx="20" cy="66" r="2.2"/><circle cx="40" cy="62" r="1.6"/><circle cx="31" cy="78" r="1.8"/>
        <path d="M38 22l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ffd1ea"/></g>`;
    return `<svg viewBox="0 0 60 106" class="unha">
      <defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
      <path d="${d}" fill="${fill}"/>${extra}
      <path d="M16 88V52c0-14 4-26 10-36" stroke="#fff" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round" fill="none" clip-path="url(#${id})"/>
      <path d="${d}" fill="none" stroke="${look === 'arte' ? '#ff3fa4' : '#ff9fd2'}" stroke-opacity="${look === 'arte' ? 1 : .35}" stroke-width="${look === 'arte' ? 2 : 1}"/></svg>`;
  }

  // unhas flutuando no topo
  const flutuantes = [
    ['amendoado', 'cromado', 'n1'], ['stiletto', 'arte', 'n2'], ['bailarina', 'francesinha', 'n3'],
    ['quadrado', 'glitter', 'n4'], ['redondo', 'cromado', 'n5'],
  ];
  $('#heroNails').innerHTML = flutuantes.map(([f, l, c]) => `<div class="fnail ${c}">${unha(f, l)}</div>`).join('');

  // formatos
  const FORMATOS = [
    { id: 'amendoado', nome: 'Amendoado', look: 'cromado', desc: 'Afinado e arredondado na ponta. Alonga os dedos, o queridinho.' },
    { id: 'bailarina', nome: 'Bailarina', look: 'francesinha', desc: 'Ponta reta com laterais afinadas. Moderno e cheio de atitude.' },
    { id: 'stiletto', nome: 'Stiletto', look: 'arte', desc: 'Pontudo e marcante, pra quem ama ousar.' },
    { id: 'quadrado', nome: 'Quadrado', look: 'glitter', desc: 'Ponta reta e cantos definidos. Clássico e resistente.' },
    { id: 'redondo', nome: 'Redondo', look: 'nude', desc: 'Natural e prático, pra quem prefere discreto.' },
  ];
  state.formato = '';
  function renderFormatos() {
    $('#shapes').innerHTML = FORMATOS.map(f => `
      <button type="button" class="shape ${state.formato === f.nome ? 'sel' : ''}" data-formato="${f.nome}" aria-pressed="${state.formato === f.nome}">
        <span class="shape-art">${unha(f.id, f.look)}</span>
        <span class="shape-nome">${f.nome}</span>
        <span class="shape-desc">${f.desc}</span>
        <span class="shape-tag">${state.formato === f.nome ? '✓ escolhido' : 'quero esse'}</span>
      </button>`).join('');
    $('#selFormato').innerHTML = ['<option value="">Ainda não sei / decido na hora</option>']
      .concat(FORMATOS.map(f => `<option ${state.formato === f.nome ? 'selected' : ''}>${f.nome}</option>`)).join('');
  }
  $('#shapes').addEventListener('click', e => {
    const b = e.target.closest('[data-formato]'); if (!b) return;
    state.formato = state.formato === b.dataset.formato ? '' : b.dataset.formato;
    renderFormatos();
    if (state.formato) toast(`Formato <b>${state.formato}</b> salvo no seu agendamento 💅`);
  });
  $('#selFormato').addEventListener('change', e => { state.formato = e.target.value; renderFormatos(); });
  renderFormatos();

  // faixa animada
  const itens = ['Fibra de vidro', 'Banho de gel', 'Nail art', 'Manutenção', 'Lapa · SP', 'Agende online'];
  const faixa = itens.map(t => `<span>${t}</span><svg><use href="#i-spark"/></svg>`).join('');
  $('#marquee').innerHTML = faixa + faixa;

  // toast
  let tT;
  function toast(html) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('on');
    clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // brilhos piscando no topo
  if (!calmo) {
    const g = $('#glitter');
    setInterval(() => {
      if (document.hidden || g.childElementCount > 14) return;
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.innerHTML = '<use href="#i-spark"/>';
      const tam = 6 + Math.random() * 14;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${tam}px;height:${tam}px`;
      g.appendChild(s);
      setTimeout(() => s.remove(), 2400);
    }, 350);
  }

  // entrada dos elementos ao rolar a página
  const revelar = $$('.sec-title, .sec-sub, .price-card, .shape, .how li, .booking, .faq details, .cta-band, .note');
  revelar.forEach(el => {
    el.classList.add('reveal');
    const irmaos = [...el.parentElement.children].filter(x => x.classList.contains('reveal'));
    el.style.setProperty('--d', (irmaos.indexOf(el) * 90) + 'ms');
  });
  if ('IntersectionObserver' in window && !calmo) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revelar.forEach(el => io.observe(el));
  } else revelar.forEach(el => el.classList.add('in'));

  // chuva de corações ao reservar
  function confete() {
    if (calmo) return;
    const box = $('#booking');
    for (let i = 0; i < 26; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      h.innerHTML = `<use href="#${i % 3 ? 'i-heart' : 'i-spark'}"/>`;
      h.classList.add('conf');
      h.style.cssText = `left:${50 + (Math.random() * 30 - 15)}%;--x:${(Math.random() * 2 - 1) * 260}px;--y:${-120 - Math.random() * 200}px;--r:${Math.random() * 540 - 270}deg;--t:${1.3 + Math.random() * .9}s;width:${10 + Math.random() * 14}px;height:${10 + Math.random() * 14}px;color:${['#ff3fa4', '#ff9fd2', '#ffe0f0', '#b80c6c'][i % 4]}`;
      box.appendChild(h);
      setTimeout(() => h.remove(), 2400);
    }
  }

  renderOpcoes();
})();
