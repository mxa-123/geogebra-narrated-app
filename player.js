/* 边画边讲 · 桌面版播放器
   beat 复用 dsh-geochat-narrated 的 schema：say / draw / focus / clearFocus / pause
   底层调用 GeoGebra Apps API（window.ggbApplet）。 */
(function () {
  'use strict';

  var applet = null;
  var ready = false;
  var beats = window.DEMO_BEATS || [];
  var state = 'idle'; // idle | running | paused | completed | stopped
  var idx = 0;
  var timer = null;
  var focusBackup = [];
  var speechOK = ('speechSynthesis' in window);

  var $ = function (id) { return document.getElementById(id); };
  var elStatus = $('status'), elSub = $('subtitle'), elBeat = $('beat'),
      elBar = $('progress'), elBtnPlay = $('btnPlay'), elBtnPrev = $('btnPrev'),
      elBtnNext = $('btnNext'), elBtnStop = $('btnStop'), elLog = $('log');

  function log(msg) {
    if (elLog) elLog.textContent = msg;
    console.log('[narration]', msg);
  }

  /* 等待 GeoGebra applet 注入完成 */
  function waitGGB() {
    if (window.ggbApplet && typeof window.ggbApplet.evalCommand === 'function') {
      applet = window.ggbApplet;
      ready = true;
      elStatus.textContent = '就绪';
      elStatus.className = 'ok';
      render();
      return;
    }
    elStatus.textContent = '加载中…';
    setTimeout(waitGGB, 200);
  }
  window.addEventListener('load', waitGGB);

  function setSubtitle(text) {
    elSub.textContent = text || '';
    elSub.style.opacity = text ? '1' : '0';
  }

  function speak(text) {
    if (!speechOK) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = 1; u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* 降级为纯字幕 */ }
  }

  /* 记录对象原样，供 clearFocus 恢复 */
  function backup(obj) {
    try {
      focusBackup.push({
        name: obj,
        color: applet.getColor(obj),
        lw: applet.getLineThickness ? applet.getLineThickness(obj) : null,
        ps: applet.getPointSize ? applet.getPointSize(obj) : null,
      });
    } catch (e) { /* 对象不存在则跳过 */ }
  }

  function applyBeat(b) {
    if (!b) return;
    if (b.type === 'say') {
      setSubtitle(b.text);
      speak(b.text);
      render();
      return schedule(Math.max(800, b.holdMs || 2200));
    }
    if (b.type === 'draw') {
      if (b.resetBefore) { try { applet.reset(); } catch (e) {} }
      (b.commands || []).forEach(function (c, i) {
        setTimeout(function () {
          try { applet.evalCommand(c); } catch (e) { log('命令失败: ' + c); }
        }, i * 320);
      });
      log('画：' + (b.note || b.commands.join('; ')));
      render();
      return schedule(Math.max(900, (b.commands || []).length * 420));
    }
    if (b.type === 'focus') {
      (b.objects || []).forEach(function (o) {
        backup(o);
        try {
          if (b.color) applet.setColor(o, b.color[0], b.color[1], b.color[2]);
          if (b.lineWidth) applet.setLineThickness(o, b.lineWidth);
          if (b.pointSize) applet.setPointSize(o, b.pointSize);
        } catch (e) {}
      });
      log('指：' + b.objects.join(', '));
      render();
      return schedule(700);
    }
    if (b.type === 'clearFocus') {
      focusBackup.forEach(function (f) {
        try {
          if (f.color && f.color.length === 3) applet.setColor(f.name, f.color[0], f.color[1], f.color[2]);
          if (f.lw != null && applet.setLineThickness) applet.setLineThickness(f.name, f.lw);
          if (f.ps != null && applet.setPointSize) applet.setPointSize(f.name, f.ps);
        } catch (e) {}
      });
      focusBackup = [];
      render();
      return schedule(400);
    }
    if (b.type === 'pause') return schedule(b.ms || 500);
    schedule(400);
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (state !== 'running') return;
      idx++;
      if (idx >= beats.length) { finish(); return; }
      applyBeat(beats[idx]);
    }, ms);
  }

  function finish() {
    state = 'completed';
    setSubtitle('讲完了。每一步都是真的画出来的。');
    if (speechOK) window.speechSynthesis.cancel();
    elStatus.textContent = '已完成';
    elStatus.className = 'ok';
    render();
  }

  function play() {
    if (!ready) { log('GeoGebra 尚未就绪'); return; }
    if (state === 'running') { pause(); return; }
    if (state === 'completed' || state === 'stopped') { idx = 0; focusBackup = []; }
    state = 'running';
    elStatus.textContent = '播放中'; elStatus.className = 'run';
    applyBeat(beats[idx] || null);
    render();
  }

  function pause() {
    state = 'paused';
    clearTimeout(timer);
    if (speechOK) window.speechSynthesis.cancel();
    elStatus.textContent = '已暂停';
    render();
  }

  function stop() {
    state = 'stopped';
    clearTimeout(timer);
    if (speechOK) window.speechSynthesis.cancel();
    setSubtitle('');
    elStatus.textContent = '已停止';
    try { applet.reset(); } catch (e) {}
    focusBackup = []; idx = 0;
    render();
  }

  function step(delta) {
    clearTimeout(timer);
    if (speechOK) window.speechSynthesis.cancel();
    idx = Math.max(0, Math.min(beats.length - 1, idx + delta));
    state = 'paused';
    applyBeat(beats[idx]);
    render();
  }

  function render() {
    elBar.style.width = ((idx + (state === 'completed' ? 1 : 0)) / Math.max(1, beats.length) * 100) + '%';
    elBeat.textContent = (state === 'completed' ? beats.length : idx + 1) + ' / ' + beats.length;
    elBtnPlay.textContent = state === 'running' ? '暂停' : (state === 'paused' ? '继续' : '播放');
  }

  /* ?autoplay=1 供无头自测使用 */
  if (/[?&]autoplay=1/.test(location.search)) {
    var _origWait = waitGGB;
    waitGGB = function () {
      _origWait();
      if (ready && state === 'idle') { state = 'idle'; setTimeout(play, 300); }
    };
  }

  elBtnPlay.addEventListener('click', play);
  elBtnPrev.addEventListener('click', function () { step(-1); });
  elBtnNext.addEventListener('click', function () { step(1); });
  elBtnStop.addEventListener('click', stop);
  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') { e.preventDefault(); play(); }
    else if (e.code === 'ArrowLeft') step(-1);
    else if (e.code === 'ArrowRight') step(1);
  });
})();
