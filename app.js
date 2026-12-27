(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('kf_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('kf_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- ESTADO ----------
  const TESTE = /[?&]teste\b/.test(location.search);
  let cat = 'favoritas';
  let query = '';
  let queue = [];
  let current = null;
  let minhas = store.get('minhas', []);
  const settings = Object.assign({ volMusica: 80, volVoz: 100, eco: 25, micId: '' }, store.get('settings', {}));
  const saveSettings = () => store.set('settings', settings);

  const norm = (s) => (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const allSongs = () => window.SONGS.concat(minhas);
  const thumb = (id) => 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';

  // ---------- TELA INICIAL ----------
  function renderCats() {
    const nav = $('#cats');
    nav.innerHTML = '';
    window.CATS.forEach((c) => {
      if (c.k === 'minhas' && !minhas.length) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat' + (c.k === cat ? ' ativo' : '');
      b.textContent = c.n;
      b.addEventListener('click', () => { cat = c.k; renderCats(); renderGrid(); });
      nav.appendChild(b);
    });
  }

  function filtered() {
    const q = norm(query).trim();
    let list = allSongs();
    if (q) return list.filter((s) => norm(s.t + ' ' + s.a).includes(q));
    if (cat === 'todas') return list.slice().sort((a, b) => a.t.localeCompare(b.t, 'pt'));
    if (cat === 'minhas') return minhas;
    return list.filter((s) => (s.cat || []).includes(cat));
  }

  function renderGrid() {
    const g = $('#grade');
    g.innerHTML = '';
    const list = filtered();
    if (!list.length) {
      const p = document.createElement('p');
      p.className = 'vazio';
      p.textContent = 'Nenhuma música encontrada. Tente outro nome ou use a busca no YouTube logo abaixo.';
      g.appendChild(p);
      return;
    }
    list.forEach((s) => {
      const wrap = document.createElement('div');
      wrap.style.position = 'relative';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.setAttribute('aria-label', 'Cantar ' + s.t + ', ' + s.a);
      card.innerHTML = '<img loading="lazy" alt=""><div class="info"><div class="t"></div><div class="a"></div></div>';
      card.querySelector('img').src = thumb(s.id);
      card.querySelector('.t').textContent = s.t;
      card.querySelector('.a').textContent = s.a;
      card.addEventListener('click', () => play(s));
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'card-fila';
      add.textContent = '+ Fila';
      add.setAttribute('aria-label', 'Pôr ' + s.t + ' na fila');
      add.addEventListener('click', (e) => { e.stopPropagation(); addQueue(s); });
      wrap.appendChild(card);
      wrap.appendChild(add);
      g.appendChild(wrap);
    });
  }

  function addQueue(s) {
    queue.push(s);
    renderQueue();
  }
  function renderQueue() {
    $('#fila').hidden = !queue.length;
    $('#filaLista').textContent = queue.map((s, i) => (i + 1) + '. ' + s.t).join('  ·  ');
    const p = queue[0];
    $('#proxima').textContent = p ? 'Próxima: ' + p.t : '';
  }
  $('#btnLimparFila').addEventListener('click', () => { queue = []; renderQueue(); });

  $('#busca').addEventListener('input', (e) => { query = e.target.value; renderGrid(); });

  // Outra música
  function parseYT(txt) {
    const s = (txt || '').trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  $('#btnProcurarYT').addEventListener('click', () => {
    const q = $('#outraBusca').value.trim();
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent((q ? q + ' ' : '') + 'karaokê');
    window.open(url, '_blank', 'noopener');
  });
  $('#btnCantarLink').addEventListener('click', () => {
    const id = parseYT($('#outraLink').value);
    const err = $('#outraErro');
    if (!id) { err.textContent = 'Esse link não parece do YouTube. Copie o endereço do vídeo e cole de novo.'; err.hidden = false; return; }
    err.hidden = true;
    const known = allSongs().find((s) => s.id === id);
    play(known || { id, t: 'Música do YouTube', a: '', custom: true });
    $('#outraLink').value = '';
  });

  // ---------- YOUTUBE ----------
  let player = null;
  let ytReady = false;
  let pendingSong = null;
  window.onYouTubeIframeAPIReady = () => { ytReady = true; if (pendingSong) { const s = pendingSong; pendingSong = null; play(s); } };
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);

  function play(s) {
    current = s;
    showStage(true);
    $('#tocandoTitulo').textContent = s.t;
    $('#tocandoArtista').textContent = s.a || '';
    setPlayLabel(true);
    renderQueue();
    resetLyrics();
    if (!ytReady) { pendingSong = s; return; }
    if (!player) {
      player = new YT.Player('yt', {
        videoId: s.id,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, controls: 0, fs: 0, iv_load_policy: 3, disablekb: 1, modestbranding: 1 },
        events: {
          onReady: (e) => { e.target.setVolume(settings.volMusica); e.target.playVideo(); },
          onStateChange: onState,
          onError: onYTError
        }
      });
    } else {
      player.loadVideoById(s.id);
      player.setVolume(settings.volMusica);
    }
    if (lyricsOn) loadLyrics(s);
    bumpControls();
  }

  function onState(e) {
    if (e.data === YT.PlayerState.PLAYING) {
      setPlayLabel(true);
      if (current && current.custom && current.t === 'Música do YouTube') {
        const d = player.getVideoData();
        if (d && d.title) {
          current.t = cleanTitle(d.title);
          current.a = d.author || '';
          $('#tocandoTitulo').textContent = current.t;
          $('#tocandoArtista').textContent = current.a;
          if (!minhas.find((m) => m.id === current.id)) {
            minhas.unshift({ id: current.id, t: current.t, a: current.a, cat: ['minhas'], custom: true });
            minhas = minhas.slice(0, 60);
            store.set('minhas', minhas);
            renderCats(); renderGrid();
          }
          if (lyricsOn) loadLyrics(current);
        }
      }
    } else if (e.data === YT.PlayerState.PAUSED) {
      setPlayLabel(false);
    } else if (e.data === YT.PlayerState.ENDED) {
      next();
    }
  }
  function onYTError(e) {
    const msg = (e.data === 101 || e.data === 150) ? 'O YouTube não deixou tocar esse vídeo aqui.' : 'Não deu para tocar esse vídeo.';
    if (TESTE) { $('#tocandoArtista').textContent = msg; return; }
    $('#tocandoArtista').textContent = msg + ' Vou pular para a próxima.';
    setTimeout(next, 4000);
  }
  function cleanTitle(t) {
    return t.replace(/\(.*?(karaok|playback|version|vers[aã]o|instrumental).*?\)/ig, '')
      .replace(/\[.*?\]/g, '').replace(/karaok[eê]/ig, '').replace(/playback/ig, '')
      .replace(/\s*[|_]\s*/g, ' - ').replace(/\s{2,}/g, ' ').replace(/^[\s-]+|[\s-]+$/g, '');
  }
  function next() {
    if (queue.length) { const s = queue.shift(); play(s); }
    else { stop(); }
  }
  function stop() {
    if (player && player.stopVideo) player.stopVideo();
    current = null;
    showStage(false);
  }
  function setPlayLabel(playing) { $('#cPlay').textContent = playing ? '⏸ Pausar' : '▶ Continuar'; }
  function togglePlay() {
    if (!player || !player.getPlayerState) return;
    const st = player.getPlayerState();
    if (st === YT.PlayerState.PLAYING) player.pauseVideo(); else player.playVideo();
  }

  // ---------- PALCO ----------
  let hideTimer = null;
  function showStage(on) {
    $('#palco').hidden = !on;
    $('#home').hidden = on;
    if (on) { bumpControls(); setTimeout(() => $('#cPlay').focus(), 50); }
    else { clearTimeout(hideTimer); renderGrid(); }
  }
  function bumpControls() {
    const p = $('#palco');
    p.classList.remove('escondido');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!$('#dlgMic').open) p.classList.add('escondido'); }, 6000);
  }
  ['mousemove', 'touchstart', 'click'].forEach((ev) => $('#palco').addEventListener(ev, bumpControls, { passive: true }));

  $('#cVoltar').addEventListener('click', stop);
  $('#cPlay').addEventListener('click', togglePlay);
  $('#cRecomecar').addEventListener('click', () => { if (player) { player.seekTo(0, true); player.playVideo(); } });
  $('#cProxima').addEventListener('click', next);
  $('#cMic').addEventListener('click', openMic);
  $('#cLetra').addEventListener('click', toggleLyrics);

  const volMusica = $('#volMusica');
  volMusica.value = settings.volMusica;
  volMusica.addEventListener('input', () => { settings.volMusica = +volMusica.value; saveSettings(); if (player && player.setVolume) player.setVolume(settings.volMusica); });

  // ---------- MICROFONES ----------
  let ctx = null, stream = null, src = null, mono = null, voz = null, ecoSend = null, analyser = null, meterRaf = null;

  function makeImpulse(c, seconds, decay) {
    const rate = c.sampleRate, len = Math.floor(rate * seconds);
    const buf = c.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  async function micOn() {
    const err = $('#micErro');
    err.hidden = true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      err.textContent = 'Este navegador não deixa usar microfone. No notebook, use o Chrome. O navegador da própria TV não aceita microfone.';
      err.hidden = false; return;
    }
    try {
      micOff(true);
      const id = $('#micSelect').value;
      const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 }, latency: { ideal: 0 } };
      if (id) audio.deviceId = { exact: id };
      stream = await navigator.mediaDevices.getUserMedia({ audio });
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        try { ctx = new AC({ latencyHint: 0 }); } catch (e) { ctx = new AC({ latencyHint: 'interactive' }); }
      }
      if (ctx.state === 'suspended') await ctx.resume();
      src = ctx.createMediaStreamSource(stream);
      // junta os 2 microfones (esquerdo e direito) num canal só, que sai igual nos dois lados
      mono = ctx.createGain();
      mono.channelCount = 1; mono.channelCountMode = 'explicit'; mono.channelInterpretation = 'speakers';
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
      voz = ctx.createGain();
      const conv = ctx.createConvolver(); conv.buffer = makeImpulse(ctx, 2.2, 3);
      ecoSend = ctx.createGain();
      analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
      src.connect(mono); mono.connect(hp); hp.connect(comp); comp.connect(voz);
      voz.connect(ctx.destination);
      voz.connect(ecoSend); ecoSend.connect(conv); conv.connect(ctx.destination);
      mono.connect(analyser);
      applyMix();
      await listDevices();
      const track = stream.getAudioTracks()[0];
      const st = track && track.getSettings ? track.getSettings() : {};
      if (st.deviceId) { settings.micId = st.deviceId; saveSettings(); $('#micSelect').value = st.deviceId; }
      setMicUI(true);
      meter();
      showLatency();
    } catch (e) {
      err.textContent = e && e.name === 'NotAllowedError'
        ? 'O navegador bloqueou o microfone. Clique no cadeado ao lado do endereço e permita o microfone.'
        : 'Não achei o microfone. Confira se o receptor está plugado e ligado, e tente de novo.';
      err.hidden = false;
      setMicUI(false);
    }
  }

  function micOff(silent) {
    if (meterRaf) cancelAnimationFrame(meterRaf);
    meterRaf = null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    [src, mono, voz, ecoSend, analyser].forEach((n) => { try { n && n.disconnect(); } catch (e) {} });
    stream = src = mono = voz = ecoSend = analyser = null;
    if (!silent) { setMicUI(false); $('#atraso').textContent = ''; }
    ['#medidor div', '#medidorPalco div'].forEach((s) => { $(s).style.width = '0%'; });
  }

  function applyMix() {
    if (voz) voz.gain.value = settings.volVoz / 100;
    if (ecoSend) ecoSend.gain.value = (settings.eco / 100) * 0.6;
  }

  function meter() {
    const data = new Float32Array(analyser.fftSize);
    const bars = [$('#medidor div'), $('#medidorPalco div')];
    const tick = () => {
      if (!analyser) return;
      analyser.getFloatTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      const pct = Math.min(100, Math.round(Math.sqrt(rms) * 160));
      bars.forEach((b) => { b.style.width = pct + '%'; });
      meterRaf = requestAnimationFrame(tick);
    };
    tick();
  }

  function showLatency() {
    if (!ctx) return;
    const out = (ctx.baseLatency || 0) + (ctx.outputLatency || 0);
    const ms = Math.round(out * 1000);
    $('#atraso').textContent = ms
      ? 'Atraso da saída de som informado pelo navegador: cerca de ' + ms + ' ms (a entrada do microfone soma um pouco mais). Quanto menor, melhor.'
      : 'O navegador não informou o atraso deste aparelho.';
  }

  async function listDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const sel = $('#micSelect');
    const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
    const keep = sel.value || settings.micId;
    sel.innerHTML = '<option value="">Padrão do aparelho</option>';
    devs.forEach((d, i) => {
      if (!d.deviceId || d.deviceId === 'default') return;
      const o = document.createElement('option');
      o.value = d.deviceId;
      o.textContent = d.label || ('Microfone ' + (i + 1));
      sel.appendChild(o);
    });
    if (keep && [...sel.options].some((o) => o.value === keep)) sel.value = keep;
  }

  function setMicUI(on) {
    const b = $('#btnMic');
    b.textContent = on ? 'Microfones: ligados' : 'Microfones: desligados';
    b.className = 'pill ' + (on ? 'mic-on' : 'mic-off');
    $('#cMic').classList.toggle('ativo', on);
    $('#cMic').textContent = on ? '🎤 Microfones ligados' : '🎤 Ligar microfones';
    $('#btnMicLigar').textContent = on ? 'Religar' : 'Ligar microfones';
    $('#btnMicDesligar').hidden = !on;
  }

  function openMic() { listDevices(); $('#dlgMic').showModal(); setTimeout(() => $('#btnMicLigar').focus(), 30); }
  $('#btnMic').addEventListener('click', openMic);
  $('#btnMicLigar').addEventListener('click', micOn);
  $('#btnMicDesligar').addEventListener('click', () => micOff(false));
  $('#micSelect').addEventListener('change', () => { if (stream) micOn(); });
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', listDevices);
  }

  function bindSlider(sel, key) {
    const el = $(sel);
    el.value = settings[key];
    el.addEventListener('input', () => {
      settings[key] = +el.value; saveSettings(); applyMix();
      document.querySelectorAll('[data-k="' + key + '"]').forEach((o) => { if (o !== el) o.value = el.value; });
    });
    el.dataset.k = key;
  }
  bindSlider('#volVoz', 'volVoz');
  bindSlider('#volVozPalco', 'volVoz');
  bindSlider('#eco', 'eco');
  bindSlider('#ecoPalco', 'eco');

  // ---------- LETRA GRANDE (LRCLIB) ----------
  let lyricsOn = false, lines = [], lyricTimer = null, lyricsFor = null;
  const offKey = (id) => 'off_' + id;

  function resetLyrics() {
    lines = []; lyricsFor = null;
    $('#letraAtual').textContent = ''; $('#letraProx').textContent = ''; $('#letraAviso').textContent = '';
  }
  function toggleLyrics() {
    lyricsOn = !lyricsOn;
    $('#letraGrande').hidden = !lyricsOn;
    $('#sincLetra').hidden = !lyricsOn;
    $('#cLetra').classList.toggle('ativo', lyricsOn);
    if (lyricsOn && current) loadLyrics(current);
    if (lyricsOn) startLyricTimer(); else clearInterval(lyricTimer);
  }
  function parseLRC(txt) {
    const out = [];
    (txt || '').split('\n').forEach((l) => {
      const re = /\[(\d+):(\d+(?:\.\d+)?)\]/g;
      let m; const times = [];
      while ((m = re.exec(l))) times.push(+m[1] * 60 + +m[2]);
      const text = l.replace(/\[[^\]]*\]/g, '').trim();
      times.forEach((t) => out.push({ t, text }));
    });
    return out.sort((a, b) => a.t - b.t);
  }
  async function loadLyrics(s) {
    if (!s || lyricsFor === s.id) return;
    lyricsFor = s.id; lines = [];
    $('#letraAtual').textContent = '';
    $('#letraProx').textContent = '';
    $('#letraAviso').textContent = 'Procurando a letra...';
    const tries = [];
    if (s.a) tries.push('https://lrclib.net/api/search?track_name=' + encodeURIComponent(s.t) + '&artist_name=' + encodeURIComponent(s.a.split(',')[0]));
    tries.push('https://lrclib.net/api/search?q=' + encodeURIComponent(s.t + ' ' + (s.a || '')));
    for (const url of tries) {
      try {
        const r = await fetch(url);
        if (!r.ok) continue;
        const arr = await r.json();
        const hit = (arr || []).find((x) => x.syncedLyrics);
        if (hit) {
          if (lyricsFor !== s.id) return;
          lines = parseLRC(hit.syncedLyrics);
          $('#letraAviso').textContent = 'Se a letra grande estiver fora do tempo, use os botões de ajuste. A letra do vídeo sempre fica certa.';
          return;
        }
      } catch (e) { /* tenta o próximo */ }
    }
    if (lyricsFor === s.id) $('#letraAviso').textContent = 'Não achei a letra grande desta música. Use a letra que aparece no vídeo.';
  }
  function curOffset() { return current ? store.get(offKey(current.id), 0) : 0; }
  function startLyricTimer() {
    clearInterval(lyricTimer);
    lyricTimer = setInterval(() => {
      if (!lyricsOn || !lines.length || !player || !player.getCurrentTime) return;
      const t = player.getCurrentTime() + curOffset();
      let i = -1;
      for (let k = 0; k < lines.length; k++) { if (lines[k].t <= t) i = k; else break; }
      const cur = i >= 0 ? lines[i].text : '';
      let nxt = '';
      for (let k = i + 1; k < lines.length; k++) { if (lines[k].text) { nxt = lines[k].text; break; } }
      const a = $('#letraAtual'), p = $('#letraProx');
      let show = cur;
      if (i < 0) {
        const first = lines.find((l) => l.text);
        const secs = first ? Math.ceil(first.t - t) : 99;
        show = secs <= 5 ? 'Começa em ' + Math.max(secs, 1) + '...' : 'Introdução da música';
      }
      if (a.textContent !== show) a.textContent = show;
      if (p.textContent !== nxt) p.textContent = nxt;
    }, 120);
  }
  function shiftOffset(d) { if (!current) return; store.set(offKey(current.id), +(curOffset() + d).toFixed(2)); }
  $('#sMais').addEventListener('click', () => shiftOffset(0.5));
  $('#sMenos').addEventListener('click', () => shiftOffset(-0.5));
  $('#sMarcar').addEventListener('click', () => {
    if (!current || !player || !lines.length) return;
    const first = lines.find((l) => l.text);
    if (!first) return;
    store.set(offKey(current.id), +(first.t - player.getCurrentTime()).toFixed(2));
  });

  // ---------- AJUDA, TELA CHEIA, DIÁLOGOS ----------
  $('#btnAjuda').addEventListener('click', () => $('#dlgAjuda').showModal());
  document.querySelectorAll('.dlg .fechar').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  $('#btnTela').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => { $('#btnTela').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });

  // ---------- TECLADO E CONTROLE REMOTO ----------
  function focusables() {
    const root = document.querySelector('dialog[open]') || ($('#palco').hidden ? $('#home') : $('#palco'));
    return [...root.querySelectorAll('button, input, select, a[href]')].filter((el) => !el.hidden && el.offsetParent !== null && !el.disabled);
  }
  function moveFocus(dir) {
    const els = focusables();
    const cur = document.activeElement;
    if (!els.includes(cur)) { if (els[0]) els[0].focus(); return; }
    const r = cur.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    els.forEach((el) => {
      if (el === cur) return;
      const b = el.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const dx = x - cx, dy = y - cy;
      let main, side;
      if (dir === 'ArrowRight') { if (dx <= 4) return; main = dx; side = Math.abs(dy); }
      if (dir === 'ArrowLeft') { if (dx >= -4) return; main = -dx; side = Math.abs(dy); }
      if (dir === 'ArrowDown') { if (dy <= 4) return; main = dy; side = Math.abs(dx); }
      if (dir === 'ArrowUp') { if (dy >= -4) return; main = -dy; side = Math.abs(dx); }
      const score = main + side * 2.5;
      if (score < bestScore) { bestScore = score; best = el; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range';
    if (!$('#palco').hidden) bumpControls();
    if (e.key === 'Escape') {
      if (document.querySelector('dialog[open]')) return;
      if (!$('#palco').hidden) { e.preventDefault(); stop(); }
      return;
    }
    if (typing) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && e.target.type !== 'range') {
      e.preventDefault(); moveFocus(e.key); return;
    }
    if (!$('#palco').hidden) {
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); togglePlay(); }
      if (e.key === 'MediaPlayPause') togglePlay();
      if (e.key.toLowerCase() === 'l') toggleLyrics();
      if (e.key.toLowerCase() === 'n') next();
    }
    if (e.key.toLowerCase() === 'm' && !document.querySelector('dialog[open]')) openMic();
  });

  // ---------- INÍCIO ----------
  renderCats();
  renderGrid();
  renderQueue();
  if (!window.isSecureContext) {
    $('#outraErro').textContent = 'Abra este site pelo endereço com https para os microfones funcionarem.';
    $('#outraErro').hidden = false;
  }
})();
