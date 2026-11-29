"use strict";
/* Little Star — O‘QUVCHI: "Olimpiada" bo‘limi (Al-Xorazmiy olimpiadasiga tayyorlov va boshqa onlayn kurslar).
   Kabinet skripti window.OLYMP(ctx) ni chaqirib, "olymp" sahifasini ro‘yxatdan o‘tkazadi. */
window.OLYMP = function (X) {
  const A = window.AC, esc = A.esc, $ = (s) => document.querySelector(s);
  const app = X.app;
  const css = document.createElement("style");
  css.textContent = `
  .ol-hero{background:linear-gradient(135deg,#ffd23f,#ff9f1c);color:#23204a;border-radius:24px;padding:20px;box-shadow:0 8px 0 rgba(0,0,0,.15);margin-bottom:16px}
  .ol-hero h2{margin:0 0 6px;font-size:28px;font-weight:900}
  .ol-live{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,#ff3d6e,#ff7a45);color:#fff;border-radius:22px;padding:16px 18px;margin-bottom:16px;box-shadow:0 8px 0 rgba(0,0,0,.15)}
  .ol-live b{font-size:20px;flex:1;min-width:200px}
  .ol-join{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#d81b60;text-decoration:none;font-weight:900;font-size:19px;padding:13px 20px;border-radius:16px;box-shadow:0 4px 0 rgba(0,0,0,.18)}
  .ol-join.off{background:#f1eeff;color:#23204a}
  .ol-dot{width:12px;height:12px;border-radius:50%;background:#fff;animation:olp 1s infinite}@keyframes olp{50%{opacity:.3}}
  .ol-sec{margin-top:18px}.ol-sec h3{display:flex;gap:8px;align-items:center}
  .ol-lock{background:#f7f5ff;border-radius:16px;padding:16px;font-weight:800;color:#7a74a8;text-align:center}
  .ol-score{font-size:46px;font-weight:900;color:#1fbf75;line-height:1}
  .ol-fb{background:#fff6d6;border-radius:16px;padding:14px;margin-top:10px}
  .ol-cm{background:#f7f5ff;border-radius:14px;padding:10px 12px;margin:8px 0}.ol-cm.t{background:#e7f8ef}
  .ol-up{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ol-up .x{position:relative}.ol-up .x button{position:absolute;top:2px;right:8px;background:#ff5c8a;color:#fff;border-radius:50%;width:28px;height:28px;font-weight:900}
  textarea.ol-ta{font:inherit;font-weight:700;font-size:17px;padding:11px 14px;border-radius:14px;border:3px solid #e6e1ff;width:100%;min-height:110px;resize:vertical;outline:none;color:#23204a}
  textarea.ol-ta:focus{border-color:#8e5cff}
  .ol-ann{background:#fff6d6;border-radius:16px;padding:12px 14px;margin:8px 0}
  .ol-grades{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px}
  .ol-g{border-radius:18px;padding:12px 6px;background:linear-gradient(135deg,#ff9f1c,#ffc145);color:#23204a;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.15);display:flex;align-items:baseline;justify-content:center;gap:2px}
  .ol-g b{font-size:30px}.ol-g span{font-size:15px}
  .ol-g.on{background:linear-gradient(135deg,#8e5cff,#b07bff);color:#fff;outline:3px solid #ffd23f}
  .ol-g:active{transform:translateY(3px);box-shadow:none}`;
  document.head.appendChild(css);

  const state = { olympiad: null, course: null, lesson: null };
  // To‘g‘ridan-to‘g‘ri havola: #olymp-o1 (olimpiada), #olymp-c3 (kurs) yoki #olymp-l12 (dars) — Telegram’da ulashish va sahifa yangilanganda joyida qolish uchun
  let deep = /^#olymp-([oclp])(\d+)$/.exec(location.hash); // p — to‘lovdan qaytish (buyurtma raqami)
  const setHash = (h) => { try { history.replaceState(null, '', '#olymp' + h); } catch (e) {} };
  const nowS = () => Date.now() / 1000;
  const sum = (n) => String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' so‘m';
  const period = (c) => (c.access_days > 0 ? (c.access_days === 30 ? 'oyiga' : `${c.access_days} kunga`) : 'butun kurs uchun');

  // To‘lov oynasi: Payme yoki Click tanlanadi, so‘ng to‘lov sahifasiga o‘tiladi
  async function payModal(c, renew) {
    const ch = X.child();
    let opt = {}; try { opt = await X.api('GET', '/academy/pay-options'); } catch (e) {}
    const any = opt.payme || opt.click;
    const m = X.modal(`<h3>💳 ${renew ? 'Obunani uzaytirish' : 'Kursga to‘lov'}</h3><p style="font-weight:900;font-size:18px;margin:6px 0">${esc(c.title)}</p>
      <div class="big-score" style="font-size:40px;margin:10px 0">${sum(c.price)}</div><p class="muted" style="margin-top:0">${period(c)} · 👦 ${esc(ch.name)}</p>
      ${any ? `<p class="muted">To‘lov usulini tanlang. To‘lovdan so‘ng kurs avtomatik ochiladi.</p><div class="btns" style="flex-direction:column">
        ${opt.payme ? '<button class="btn" data-p="payme" style="background:#33cccc;box-shadow:0 4px 0 #1f9999;font-size:19px;padding:14px">Payme orqali to‘lash</button>' : ''}
        ${opt.click ? '<button class="btn" data-p="click" style="background:#0073ff;box-shadow:0 4px 0 #0052b8;font-size:19px;padding:14px">Click orqali to‘lash</button>' : ''}</div>`
      : `<div class="err">Onlayn to‘lov tez orada ulanadi. Hozircha to‘lovni o‘quv markazida amalga oshiring. To‘lovdan so‘ng o‘qituvchi kursni ochib beradi.</div>`}
      <div id="pe"></div><div class="btns"><button class="btn w" id="n">Yopish</button></div>`);
    m.querySelector('#n').onclick = () => m.remove();
    m.querySelectorAll('[data-p]').forEach((b) => (b.onclick = async () => {
      m.querySelectorAll('[data-p]').forEach((x) => (x.disabled = true));
      try { const r = await X.api('POST', `/academy/courses/${c.id}/pay`, { child: ch.id, provider: b.dataset.p }); location.href = r.url; }
      catch (e) { m.querySelector('#pe').innerHTML = `<div class="err">${esc(e.message)}</div>`; m.querySelectorAll('[data-p]').forEach((x) => (x.disabled = false)); }
    }));
  }

  // To‘lov tizimidan qaytgach: to‘lov tasdiqlanishini kutish
  async function payReturn(orderId) {
    setHash('-p' + orderId);
    let tries = 0;
    const check = async () => {
      let o; try { o = await X.api('GET', '/academy/orders/' + orderId); } catch (e) { app.innerHTML = X.errBox(e); return; }
      if (o.status === 'paid') {
        window.LS && window.LS.sWin && window.LS.sWin(); window.LS && window.LS.confetti && window.LS.confetti(160);
        app.innerHTML = `<div class="card" style="text-align:center"><div class="big-score">✅</div><h2>To‘lov qabul qilindi!</h2><p class="muted">${esc(o.title)} — kurs ochildi. Omad! 🍀</p><button class="go" id="gc">▶️ Kursga kirish</button></div>`;
        $('#gc').onclick = () => course(o.course_id); return;
      }
      if (o.status !== 'new' || tries > 20) {
        app.innerHTML = `<div class="card" style="text-align:center"><div class="big-score">${o.status === 'new' ? '⏳' : '❌'}</div><h2>${o.status === 'new' ? 'To‘lov hali tasdiqlanmadi' : 'To‘lov amalga oshmadi'}</h2>
          <p class="muted">${o.status === 'new' ? 'Agar pul yechilgan bo‘lsa, bir necha daqiqadan keyin sahifani yangilang yoki o‘quv markaziga murojaat qiling.' : 'To‘lov bekor qilindi. Qaytadan urinib ko‘rishingiz mumkin.'}</p>
          <div class="btns"><button class="btn w" id="rf">🔄 Yangilash</button><button class="btn" id="gb">← Kurslarga</button></div></div>`;
        $('#rf').onclick = () => { tries = 0; check(); }; $('#gb').onclick = () => { state.lesson = state.course = null; view(); }; return;
      }
      if (tries === 0) app.innerHTML = `<div class="card" style="text-align:center"><div class="big-score">⏳</div><h2>To‘lov tekshirilmoqda...</h2><p class="muted">${esc(o.title)}</p></div>`;
      tries++; setTimeout(check, 3000);
    };
    X.loading(); check();
  }
  const ST = { submitted: ['tag', '🕓 Tekshirilmoqda'], checked: ['tag g', '✅ Tekshirildi'], returned: ['tag', '↩️ Qayta ishlang'] };
  const subTag = (s, max) => (!s ? '' : s.status === 'checked' ? `<span class="tag g">✅ ${s.score}/${max} ball</span>` : `<span class="${ST[s.status][0]}">${ST[s.status][1]}</span>`);

  function joinBtn(lessonId, url, live) {
    if (!url) return `<span class="ol-join off">🎥 Havola hali qo‘yilmagan</span>`;
    return `<a class="ol-join ${live ? '' : 'off'}" href="${esc(url)}" target="_blank" rel="noopener" data-join="${lessonId}">${live ? '<span class="ol-dot" style="background:#d81b60"></span> Jonli darsga qo‘shilish' : '🎥 Dars xonasiga kirish'}</a>`;
  }
  function bindJoin() {
    app.querySelectorAll('[data-join]').forEach((a) => a.addEventListener('click', () => { X.api('POST', `/academy/lessons/${a.dataset.join}/join`, { child: X.child().id }).catch(() => {}); }));
  }

  const BG = ['linear-gradient(135deg,#3d8bff,#5fb0ff)', 'linear-gradient(135deg,#8e5cff,#b07bff)', 'linear-gradient(135deg,#1fa36b,#3fd6a8)', 'linear-gradient(135deg,#ff5c8a,#ff8f6b)', 'linear-gradient(135deg,#ff9f1c,#ffc145)'];

  /* ---------- olimpiadalar ro‘yxati ---------- */
  async function view() {
    if (state.lesson) return lesson(state.lesson);
    if (state.course) return course(state.course);
    if (state.olympiad) return olympiad(state.olympiad);
    setHash('');
    X.loading();
    try { await X.loadMe(); } catch (e) { app.innerHTML = X.errBox(e); return; }
    const ME = X.me();
    const hero = `<div class="ol-hero"><h2>🎓 Olimpiadaga tayyorlov</h2><p style="margin:0;font-weight:800">Olimpiada testlari, jonli onlayn darslar, video yechimlar, uyga vazifalar — ularni o‘qituvchi tekshiradi.</p></div>`;
    // Olimpiada testlari: 3–11-sinf. Natija saqlanadi, reyting ball va vaqt bo‘yicha.
    const myGrade = ME && X.child() ? X.child().grade : 0;
    const testsCard = `<div class="card"><h3>📝 Olimpiada testlari</h3><p class="muted" style="margin:0 0 10px">Sinfingizni tanlang va testni yeching. Natija saqlanadi va respublika reytingiga qo‘shiladi: ko‘p ball to‘plagan yuqorida, ball teng bo‘lsa — tezroq yechgan.</p>
      <div class="ol-grades">${[3, 4, 5, 6, 7, 8, 9, 10, 11].map((g) => `<button class="ol-g ${g === myGrade ? 'on' : ''}" data-g="${g}"><b>${g}</b><span>-sinf</span></button>`).join('')}</div></div>`;
    const bindGrades = () => app.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
      if (!X.me()) return X.go('profile', true);
      if (!X.child()) return X.childForm(null, view);
      X.viewSection('ol' + b.dataset.g);
    }));
    if (!ME) { app.innerHTML = hero + testsCard + `<div class="card"><p class="muted" style="margin-top:0">Test yechish va kursga yozilish uchun akkauntga kiring yoki ro‘yxatdan o‘ting.</p><button class="go" id="lg">👤 Kirish / Ro‘yxatdan o‘tish</button></div>`; $('#lg').onclick = () => X.go('profile', true); bindGrades(); return; }
    if (deep) { const [, k, n] = deep; deep = null; return k === 'l' ? lesson(+n) : k === 'c' ? course(+n) : k === 'p' ? payReturn(+n) : olympiad(+n); }
    if (!ME.children.length) { app.innerHTML = hero + testsCard + `<div class="card"><p class="muted" style="margin-top:0">Avval o‘quvchi profilini qo‘shing (ism-familiya, sinf, viloyat).</p><button class="go" id="ak">➕ O‘quvchi qo‘shish</button></div>`; $('#ak').onclick = () => X.childForm(null, view); bindGrades(); return; }
    let olys; try { olys = await X.api('GET', '/academy/olympiads?child=' + X.child().id); } catch (e) { app.innerHTML = X.errBox(e); return; }
    const gr = (g) => (g.length ? (g.length > 1 ? `${g[0]}–${g[g.length - 1]}` : g[0]) + '-sinflar uchun' : 'Kurslar tez orada');
    app.innerHTML = hero + `<div class="card"><h3>Kim o‘qiydi?</h3>${X.kidsBar()}</div>` + testsCard + `
      <h3 style="color:#fff;margin:18px 4px 10px;font-size:22px">🎓 Tayyorlov kurslari</h3>
      <div class="sgrid">${olys.map((o, i) => `<button class="scard" data-o="${o.id}" style="background:${BG[i % BG.length]}">${o.mine ? '<span class="lock">✅ Siz qatnashyapsiz</span>' : ''}
        <span class="ic">${esc(o.icon)}</span><b>${esc(o.name)}</b><small>${esc(o.description)}</small><small>🎓 ${gr([...new Set(o.grades)])}</small>
        <small style="margin-top:10px;font-weight:900;font-size:16px">Ochish →</small></button>`).join('')}
        <div class="scard" style="background:rgba(255,255,255,.12);box-shadow:none;border:3px dashed rgba(255,255,255,.35)"><span class="ic">🔜</span><b>Boshqa olimpiadalar</b><small>Tez orada yangi olimpiadalarga tayyorlov kurslari qo‘shiladi.</small></div></div>`;
    X.bindKids(view); bindGrades();
    app.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => olympiad(+b.dataset.o)));
  }

  /* ---------- olimpiada ichidagi kurslar (sinflar) ---------- */
  async function olympiad(oid) {
    state.olympiad = oid; state.course = null; state.lesson = null; setHash('-o' + oid); X.loading();
    let olys, list;
    try { [olys, list] = await Promise.all([X.api('GET', '/academy/olympiads?child=' + X.child().id), X.api('GET', `/academy/courses?child=${X.child().id}&olympiad=${oid}`)]); } catch (e) { app.innerHTML = X.errBox(e); return; }
    const o = olys.find((x) => x.id === oid); if (!o) { state.olympiad = null; return view(); }
    const bg = BG;
    app.innerHTML = `<div class="bar-top"><button class="back" id="bk">← Olimpiadalar</button><div class="ttl">${esc(o.icon)} ${esc(o.name)}</div></div>
      <div class="ol-hero"><h2>${esc(o.icon)} ${esc(o.name)}</h2><p style="margin:0;font-weight:800">${esc(o.description)}</p></div>
      <div class="card"><h3>Kim o‘qiydi?</h3>${X.kidsBar()}</div>
      <div class="sgrid">${list.map((c, i) => `<button class="scard" data-c="${c.id}" style="background:${bg[i % bg.length]}">
        ${c.status === 'active' ? '<span class="lock">✅ Siz kursdasiz</span>' : c.status === 'pending' ? '<span class="lock">⏳ Ariza yuborilgan</span>' : c.status === 'expired' ? '<span class="lock">⏰ Muddat tugagan</span>' : ''}
        <span class="ic">🧮</span><b>${esc(c.title)}</b><small>${esc(c.description)}</small>
        <small>🎓 ${esc(c.grade_label)} · 📅 ${c.lessons} ta dars${c.next ? ` · keyingisi: ${A.fmtDay(c.next.starts_at)}` : ''}</small>
        ${c.price > 0 ? `<small style="font-size:17px;font-weight:900;margin-top:8px">💳 ${sum(c.price)} <span style="opacity:.85">/ ${period(c)}</span>${c.status === 'active' && c.paid_until > 0 ? `<br><span style="font-size:14px">✅ ${A.fmtDT(c.paid_until).slice(0, 10)} gacha to‘langan</span>` : ''}</small>` : ''}
        <small style="margin-top:10px;font-weight:900;font-size:16px">${c.status === 'active' ? '▶️ Kursga kirish' : c.status === 'pending' ? 'O‘qituvchi tasdiqlashini kuting' : c.status === 'removed' ? 'O‘qituvchiga murojaat qiling' : c.status === 'expired' ? '🔄 To‘lab, uzaytirish' : c.price > 0 ? '💳 To‘lash va kursga qo‘shilish' : '➕ Kursga yozilish'}</small></button>`).join('') || '<div class="card"><p class="muted">Bu olimpiada uchun kurslar tez orada ochiladi.</p></div>'}</div>`;
    $('#bk').onclick = () => { state.olympiad = null; view(); };
    X.bindKids(() => olympiad(oid));
    app.querySelectorAll('[data-c]').forEach((b) => (b.onclick = async () => {
      const c = list.find((x) => x.id === +b.dataset.c);
      if (c.status === 'active') { state.course = c.id; return course(c.id); }
      if (c.status === 'pending') return info('⏳ Ariza yuborilgan', 'O‘qituvchi arizangizni tasdiqlagach, kurs ochiladi. Odatda bu to‘lov yoki ro‘yxatga olishdan keyin bo‘ladi.');
      if (c.status === 'removed') return info('Kurs yopiq', 'Bu kursga qayta qo‘shilish uchun o‘quv markazi bilan bog‘laning.');
      if (c.price > 0) return payModal(c, c.status === 'expired');
      const ch = X.child();
      const m = X.modal(`<h3>${esc(c.title)}</h3><p class="muted">👦 ${esc(ch.name)} (${ch.grade}-sinf) uchun kursga yozilish arizasi yuborilsinmi?</p><div class="btns"><button class="btn w" id="n">Bekor</button><button class="btn g" id="y">📨 Ariza yuborish</button></div>`);
      m.querySelector('#n').onclick = () => m.remove();
      m.querySelector('#y').onclick = async () => { try { const r = await X.api('POST', `/academy/courses/${c.id}/join`, { child: ch.id }); m.remove(); if (r.status === 'active') { state.course = c.id; course(c.id); } else { info('✅ Ariza yuborildi', 'O‘qituvchi tasdiqlagach, kurs ochiladi.'); olympiad(oid); } } catch (e) { m.querySelector('.btns').insertAdjacentHTML('beforebegin', `<div class="err">${esc(e.message)}</div>`); } };
    }));
  }
  function info(t, msg) { const m = X.modal(`<h3>${t}</h3><p class="muted">${msg}</p><div class="btns"><button class="btn" id="ok">Tushunarli</button></div>`); m.querySelector('#ok').onclick = () => m.remove(); }

  /* ---------- kurs ---------- */
  async function course(id) {
    state.course = id; state.lesson = null; setHash('-c' + id); X.loading();
    let d; try { d = await X.api('GET', `/academy/courses/${id}?child=${X.child().id}`); } catch (e) { app.innerHTML = X.errBox(e); return; }
    if (d.status === 'unpaid' || d.status === 'expired') {
      state.olympiad = d.course.olympiad_id || null;
      app.innerHTML = `<div class="bar-top"><button class="back" id="bk">← Orqaga</button><div class="ttl">🎓 ${esc(d.course.title)}</div></div>
        <div class="card" style="text-align:center"><div class="big-score">${d.status === 'expired' ? '⏰' : '💳'}</div><h2>${d.status === 'expired' ? 'Obuna muddati tugadi' : 'Bu kurs pullik'}</h2>
        <p class="muted">${d.status === 'expired' ? 'Darslarni davom ettirish uchun obunani uzaytiring. Barcha natijalaringiz saqlanib qolgan.' : 'To‘lovdan so‘ng darslar, videolar va vazifalar ochiladi.'}</p>
        <div class="big-score" style="font-size:36px">${sum(d.course.price)}</div><p class="muted">${period(d.course)}</p><button class="go" id="pay">💳 To‘lash</button></div>`;
      $('#bk').onclick = () => { state.course = null; view(); };
      $('#pay').onclick = () => payModal(d.course, d.status === 'expired'); return;
    }
    if (d.status !== 'active') { state.course = null; return view(); }
    state.olympiad = d.course.olympiad_id || null;
    const left = d.course.price > 0 && d.course.paid_until > 0 ? Math.ceil((d.course.paid_until - nowS()) / 86400) : null;
    const t = nowS();
    const live = d.lessons.find((l) => A.liveState(l, t) === 'live');
    const next = d.lessons.find((l) => A.liveState(l, t) === 'soon');
    const todo = d.lessons.filter((l) => l.has_hw && (!l.sub || l.sub.status === 'returned') && (!l.hw_due || l.hw_due > t - 7 * 86400));
    app.innerHTML = `<div class="bar-top"><button class="back" id="bk">← ${esc(d.course.olympiad || 'Olimpiadalar')}</button><div class="ttl">🎓 ${esc(d.course.title)}</div></div>
      ${live ? `<div class="ol-live"><span class="ol-dot"></span><b>Dars hozir: ${esc(live.title)}</b><button class="ol-join" data-l="${live.id}">Darsga o‘tish →</button></div>` : next ? `<div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1"><h3 style="margin:0">⏰ Keyingi dars</h3><p class="muted" style="margin:4px 0 0">${esc(next.title)} — <b>${A.fmtDay(next.starts_at)}</b></p></div><button class="btn" data-l="${next.id}">Ochish</button></div>` : ''}
      <div class="card"><div class="kids">${X.kidsBar()}</div>${left != null ? `<div class="${left <= 5 ? 'err' : 'ok'}" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1">💳 Obuna: ${A.fmtDT(d.course.paid_until).slice(0, 10)} gacha (${left} kun qoldi)</span>${left <= 5 ? '<button class="btn g" id="renew">🔄 Uzaytirish</button>' : ''}</div>` : ''}</div>
      ${d.announcements.length ? `<div class="card"><h3>📢 E’lonlar</h3>${d.announcements.slice(0, 3).map((a) => `<div class="ol-ann"><div class="muted" style="font-size:13px">${A.fmtDT(a.created_at)}</div>${A.rich(a.text)}</div>`).join('')}</div>` : ''}
      ${todo.length ? `<div class="card"><h3>📝 Bajarilishi kerak</h3><div class="tlist">${todo.map((l) => `<div class="trow" data-l="${l.id}" style="cursor:pointer"><div class="nm">${esc(l.title)}<div class="meta">${l.hw_due ? (l.hw_due < t ? '⚠️ Muddati o‘tgan: ' : '⏳ Muddat: ') + A.fmtDT(l.hw_due) : 'Muddatsiz'}</div></div>${subTag(l.sub, l.hw_max) || '<span class="tag">Topshirilmagan</span>'}</div>`).join('')}</div></div>` : ''}
      <div class="card"><h3>📅 Darslar</h3><div class="tlist">${d.lessons.map((l, i) => `<div class="trow" data-l="${l.id}" style="cursor:pointer"><div class="nm">${i + 1}. ${esc(l.title)}<div class="meta">🗓️ ${A.fmtDay(l.starts_at)}${l.videos ? ` · 🎬 ${l.videos} ta video` : ''}</div></div>
        ${A.liveState(l, t) === 'live' ? '<span class="tag" style="background:#ff3d6e;color:#fff">🔴 Jonli</span>' : ''}${l.has_hw ? subTag(l.sub, l.hw_max) || '<span class="tag">📝 Vazifa bor</span>' : ''}<button class="btn w">Ochish →</button></div>`).join('') || '<p class="muted">Darslar jadvali tez orada qo‘shiladi.</p>'}</div></div>`;
    $('#bk').onclick = () => { state.course = null; view(); };
    if ($('#renew')) $('#renew').onclick = () => payModal(d.course, true);
    X.bindKids(() => course(id));
    app.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => lesson(+b.dataset.l)));
    A.math(app);
  }

  /* ---------- dars ---------- */
  async function lesson(id) {
    state.lesson = id; setHash('-l' + id); X.loading();
    let d; try { d = await X.api('GET', `/academy/lessons/${id}?child=${X.child().id}`); } catch (e) { state.lesson = null; app.innerHTML = X.errBox(e); return; }
    const L = d.lesson; state.course = L.course_id;
    const t = d.server_time; const ls = A.liveState(L, t);
    const by = (k) => d.items.filter((i) => i.kind === k);
    const videos = by('video'), mats = by('material'), hwItems = by('homework'), sols = by('solution');
    const hasHw = !!L.hw_text || hwItems.length > 0;
    const sub = d.submission;
    const canEdit = !sub || sub.status !== 'checked';
    const files = sub && canEdit ? sub.files.slice() : [];
    app.innerHTML = `<div class="bar-top"><button class="back" id="bk">← ${esc(L.course_title)}</button><div class="ttl">${esc(L.title)}</div></div>
      ${ls === 'live' ? `<div class="ol-live"><span class="ol-dot"></span><b>Dars hozir davom etmoqda!</b>${joinBtn(L.id, L.live_url, true)}</div>` : ''}
      <div class="card"><h2>${esc(L.title)}</h2><p class="muted" style="margin:4px 0 12px">🗓️ ${A.fmtDay(L.starts_at)} · ⏱️ ${L.duration_min} daqiqa</p>
        ${ls === 'soon' ? `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><p class="muted" style="flex:1;margin:0">🎥 Jonli dars shu vaqtda boshlanadi. Tugma 15 daqiqa oldin qizil rangga kiradi.</p>${joinBtn(L.id, L.live_url, false)}</div>` : ''}
        ${ls === 'past' || ls === 'none' ? (L.live_url && ls === 'none' ? joinBtn(L.id, L.live_url, false) : '') : ''}
        ${L.body ? `<div style="margin-top:12px">${A.rich(L.body)}</div>` : ''}</div>
      ${videos.length ? `<div class="card"><h3>🎬 Video darslar</h3>${videos.map(A.media).join('')}</div>` : ''}
      ${mats.length ? `<div class="card"><h3>📚 Materiallar</h3>${mats.map(A.media).join('')}</div>` : ''}
      ${hasHw ? `<div class="card" id="hw"><h3>📝 Uyga vazifa ${sub ? subTag(sub, L.hw_max) : ''}</h3>
        ${L.hw_due ? `<p class="muted" style="margin:0 0 8px">${L.hw_due < t ? '⚠️ Topshirish muddati o‘tgan: ' : '⏳ Topshirish muddati: '}<b>${A.fmtDT(L.hw_due)}</b> · Maksimal ball: ${L.hw_max}</p>` : `<p class="muted" style="margin:0 0 8px">Maksimal ball: ${L.hw_max}</p>`}
        ${L.hw_text ? A.rich(L.hw_text) : ''}${hwItems.map(A.media).join('')}
        ${sub && (sub.status === 'checked' || sub.status === 'returned') ? `<div class="ol-fb">${sub.status === 'checked' ? `<div class="ol-score">${sub.score} / ${L.hw_max}</div>` : '<b>↩️ O‘qituvchi vazifani qayta ishlash uchun qaytardi</b>'}
          ${sub.feedback ? `<div style="margin-top:8px"><b>👩‍🏫 O‘qituvchi izohi:</b>${A.rich(sub.feedback)}</div>` : ''}${sub.feedback_files.length ? `<div style="margin-top:8px">${A.thumbs(sub.feedback_files)}</div>` : ''}</div>` : ''}
        ${sub && sub.status === 'checked' ? `<details style="margin-top:12px"><summary class="muted" style="cursor:pointer">Mening javobim</summary>${sub.text ? A.rich(sub.text) : ''}<div>${A.thumbs(sub.files)}</div></details>` : `
        <div style="margin-top:14px">${sub && sub.status === 'submitted' ? `<div class="ok">✅ Topshirildi: ${A.fmtDT(sub.submitted_at)}. O‘qituvchi tekshirguncha o‘zgartirishingiz mumkin.</div>` : ''}
          <textarea class="ol-ta" id="ans" placeholder="Javob va yechimingizni yozing (ixtiyoriy). Daftarga yozgan bo‘lsangiz — rasmga olib yuklang 👇">${esc(sub ? sub.text : '')}</textarea>
          <div class="ol-up" id="fl"></div><div id="pr"></div>
          <div class="btns" style="justify-content:flex-start;margin-top:6px"><label class="btn w">📷 Rasm / PDF qo‘shish<input type="file" id="fi" accept="image/*,application/pdf" multiple hidden></label><button class="btn g" id="snd">📤 ${sub ? 'Qayta yuborish' : 'Vazifani topshirish'}</button></div><div id="se"></div></div>`}</div>` : ''}
      ${sols.length || L.solutions_mode !== 'now' ? `<div class="card"><h3>✅ Yechimlar</h3>${d.solutions_open ? (sols.map(A.media).join('') || '<p class="muted">Yechimlar hali joylanmagan.</p>') : `<div class="ol-lock">🔒 ${L.solutions_mode === 'after_due' && L.hw_due ? `Video yechimlar vazifa muddati tugagach (${A.fmtDT(L.hw_due)}) ochiladi. Avval o‘zingiz yechib ko‘ring! 💪` : 'Yechimlarni o‘qituvchi keyinroq ochadi.'}</div>`}</div>` : ''}
      <div class="card"><h3>💬 Savollar</h3><p class="muted" style="margin-top:0">Tushunmagan joyingizni yozing — o‘qituvchi javob beradi.</p><div id="cms"></div>
        <textarea class="ol-ta" id="cmt" style="min-height:70px" placeholder="Savolingiz..."></textarea><button class="btn" id="cms2" style="margin-top:8px">📤 Yuborish</button></div>`;
    $('#bk').onclick = () => course(L.course_id);
    bindJoin();
    const drawCm = (list) => { $('#cms').innerHTML = list.map((m) => `<div class="ol-cm ${m.teacher ? 't' : ''}"><b>${m.teacher ? '👩‍🏫 ' : '🧒 '}${esc(m.author)}</b> <span class="muted" style="font-size:13px">${A.fmtDT(m.created_at)}</span>${A.rich(m.text)}</div>`).join(''); A.math($('#cms')); };
    drawCm(d.comments);
    $('#cms2').onclick = async () => { const b = $('#cms2'); b.disabled = true; try { const r = await X.api('POST', `/academy/lessons/${id}/comments`, { child: X.child().id, text: $('#cmt').value }); $('#cmt').value = ''; drawCm(r.comments); } catch (e) { alert(e.message); } b.disabled = false; };
    if ($('#fi')) {
      const drawF = () => { $('#fl').innerHTML = files.map((f, i) => `<div class="x">${A.thumbs([f])}<button data-x="${i}" title="Olib tashlash">✕</button></div>`).join('');
        $('#fl').querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { files.splice(+b.dataset.x, 1); drawF(); })); };
      drawF();
      let busy = 0;
      $('#fi').onchange = async (e) => {
        for (const raw of [...e.target.files]) {
          busy++; const box = document.createElement('div'); box.innerHTML = `<span class="muted">${esc(raw.name)} yuklanmoqda...</span><div class="ac-prog"><i></i></div>`; $('#pr').appendChild(box);
          try { const f = await A.shrink(raw); const r = await A.upload(f, X.token(), (p) => (box.querySelector('i').style.width = p * 100 + '%')); files.push(r); drawF(); box.remove(); }
          catch (err) { box.innerHTML = `<div class="err">${esc(raw.name)}: ${esc(err.message)}</div>`; }
          busy--;
        }
        e.target.value = '';
      };
      $('#snd').onclick = async () => {
        if (busy) { $('#se').innerHTML = '<div class="err">Fayllar yuklanib bo‘lishini kuting...</div>'; return; }
        const b = $('#snd'); b.disabled = true; $('#se').innerHTML = '';
        try { await X.api('POST', `/academy/lessons/${id}/submit`, { child: X.child().id, text: $('#ans').value, files: files.map((f) => f.id) }); window.LS && window.LS.sGood && window.LS.sGood(); lesson(id); }
        catch (e) { $('#se').innerHTML = `<div class="err">${esc(e.message)}</div>`; b.disabled = false; }
      };
    }
    A.math(app);
  }

  return { olymp: () => { state.olympiad = null; state.course = null; state.lesson = null; view(); } };
};
