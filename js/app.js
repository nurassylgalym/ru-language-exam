"use strict";
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const learned = () => new Set(store.get("ru_learned", []));
const tkey = t => t[0] + "|" + t[1] + "|" + t[2][0];
const words = s => (s.trim() ? s.trim().split(/\s+/).length : 0);
const fmtT = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
let timers = [];
const cleanup = () => { timers.forEach(clearInterval); timers = []; };
const topicTests = id => TESTS.filter(t => t[0] === id);
const textOf = (() => { const c = {}; return k => c[k] || (c[k] = (NOTES[k].title + " " + NOTES[k].html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " "))); })();
const noteTitle = k => { const t = TBY[k.slice(1)]; return k[0] === "t" && t ? `Тема ${t.id}. ${t.n}` : k[0] === "p" && TBY[k.slice(1)] ? `Практика к теме ${k.slice(1)}. ${TBY[k.slice(1)].n}` : (EXTRA.find(e => e.id === k) || {}).n || k; };

/* ---------- шапка ---------- */
function chrome() {
  const h = location.hash || "#home";
  const main = [["#home", "Главная"], ["#notes", "Конспекты"], ["#speed", "Спидран"], ["#tests", "Тесты"], ["#exam", "Экзамен"]], more = [["#guide", "Памятка"], ["#prep", "Задание III"], ["#cliche", "Клише"], ["#prefs", "Настройки"]];
  const on = href => href === "#home" ? (h === "#home" || h === "#") : (h === href || (href === "#notes" && h.startsWith("#note-")) || (href === "#tests" && h.startsWith("#test-")));
  const a = ([href, n], c = "") => `<a href="${href}" class="${c} ${on(href) ? "on" : ""}">${n}</a>`;
  const nav = $("#nav");
  nav.classList.remove("open");
  nav.innerHTML = main.map(x => a(x, x[0] === "#home" ? "hm" : "")).join("") + `<button type="button" class="more ${more.some(x => on(x[0])) ? "on" : ""}" aria-expanded="false">Ещё</button><div class="sheet">${more.map(x => a(x, "sec")).join("")}</div>`;
  $(".more", nav).addEventListener("click", e => { e.stopPropagation(); const o = nav.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); });
}
document.addEventListener("click", () => { const n = $("#nav"); if (n) n.classList.remove("open"); });
$("#theme").addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; store.set("ru_theme", t); });

/* ---------- главная ---------- */
function home(app) {
  const ln = learned(), n = TOPICS.length, l = TOPICS.filter(t => ln.has("t" + t.id)).length;
  const st = store.get("ru_stats", {}); let r = 0, tt = 0; Object.values(st).forEach(x => { r += x.r; tt += x.t; });
  const hist = store.get("ru_hist", []), last = hist[0];
  app.innerHTML = `<div class="hero"><h1>Русский язык: подготовка к экзамену</h1><p>Продвинутый уровень, итоговый контроль 2 курса. Конспекты по темам курса, памятка по заданиям, тесты и виртуальный экзамен в формате варианта: тест, работа с текстом, экспертное заключение.</p>
  <div class="row"><a class="btn" href="#speed">Спидран за час</a><a class="btn ghost" href="#notes">Конспекты</a><a class="btn ghost" href="#tests">Тесты</a><a class="btn ghost" href="#exam">Виртуальный экзамен</a></div></div>
  <div class="stats"><div><b>${l} / ${n}</b><span class="muted small">тем отмечено выученными</span></div><div><b>${tt ? Math.round(r / tt * 100) + "%" : "—"}</b><span class="muted small">верных ответов в тестах (${tt})</span></div><div><b>${last ? last.total + " / 40" : "—"}</b><span class="muted small">последний экзамен</span></div></div>
  <div class="bar"><i style="width:${l / n * 100}%"></i></div>
  <div class="grid2"><section><h2>Что на экзамене</h2><div class="tbl"><table><tr><th>Задание</th><th>Что нужно</th><th>Баллы</th><th></th></tr>
  <tr><td>I</td><td>20 тестовых вопросов по лексике и грамматике</td><td>10</td><td><a href="#tests">Тесты</a></td></tr>
  <tr><td>II</td><td>Научный текст и 8 заданий: заголовок, КЗТ, термины, основная и дополнительная информация, стиль, план, аннотация</td><td>15</td><td><a href="#guide">Памятка</a></td></tr>
  <tr><td>III</td><td>Экспертное заключение: выбор варианта, 4+ аргумента, контраргумент, рекомендация</td><td>15</td><td><a href="#cliche">Клише</a></td></tr></table></div>
  <h2 style="margin-top:28px">С чего начать</h2><ol class="steps">
  <li><span>Прочитайте <a href="#guide">памятку</a>: как выполняется каждое задание.</span></li>
  <li><span>Повторите нормы и термины: <a href="#note-t2">тема 2</a>, <a href="#note-t11">тема 11</a>. Пройдите тесты по темам.</span></li>
  <li><span>Разберите образец: <a href="#note-t13">аннотация</a> и <a href="#note-t10">структура научного текста</a>.</span></li>
  <li><span>Решите <a href="#exam">виртуальный экзамен</a> и сверьтесь с эталоном.</span></li></ol></section>
  <aside><div class="card"><h3>Последние экзамены</h3>${hist.length ? `<table>${hist.slice(0, 5).map(h => `<tr><td>${esc(h.date)}</td><td>${h.total} / 40</td><td class="muted small">${esc(h.parts)}</td></tr>`).join("")}</table>` : `<p class="muted small">Результатов пока нет. Они появятся после первого экзамена.</p>`}</div>
  <div class="card" style="margin-top:14px"><h3>Блоки курса</h3><p class="small muted"><b>Темы 1–7:</b> речь, деловое общение, публичное выступление, эссе. Нужны для задания III и теста.<br><b>Темы 9–14:</b> научный стиль, термины, компрессия, аннотация, реферат. Нужны для заданий I и II.</p></div></aside></div>`;
}

/* ---------- список конспектов и поиск ---------- */
function notes(app) {
  const ln = learned();
  const row = (k, num, n, sub, tags) => `<a class="qrow" href="#note-${k}"><span class="qn">${num}</span><span class="t">${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ""}</span>${tags}</a>`;
  const tp = t => row("t" + t.id, t.id, t.n, t.sub, t.ex.map(e => `<span class="tag ex">зад. ${e}</span>`).join("") + (ln.has("t" + t.id) ? `<span class="tag ok">выучено</span>` : ""));
  app.innerHTML = `<h1>Конспекты</h1><p class="muted">Полный текст теории по темам курса, как в учебных материалах, с содержанием и отметкой «выучил».</p>
  <div class="search"><input type="search" id="q" placeholder="Поиск по всем конспектам: «аннотация», «паронимы», «ПОПС»…" aria-label="Поиск"></div><div id="res"></div><div id="lists">
  <section class="topic"><h2>Темы 1–7. Речь и общение<span>${TOPICS.filter(t => t.block === "A").length} тем</span></h2>${TOPICS.filter(t => t.block === "A").map(tp).join("")}</section>
  <section class="topic"><h2>Темы 9–14. Научный текст<span>${TOPICS.filter(t => t.block === "B").length} тем</span></h2>${TOPICS.filter(t => t.block === "B").map(tp).join("")}</section>
  <section class="topic"><h2>Практика<span>задания к темам</span></h2>${TOPICS.filter(t => t.pr).map(t => row(t.pr, t.id, "Практика: " + t.n, "Упражнения и задания", "")).join("")}</section>
  <section class="topic"><h2>Дополнительно<span>клише и требования к проектам</span></h2>${EXTRA.map(e => row(e.id, "•", e.n, e.sub, "")).join("")}</section></div>`;
  const q = $("#q");
  q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase();
    $("#lists").style.display = v.length > 1 ? "none" : "";
    if (v.length < 2) { $("#res").innerHTML = ""; return; }
    const hits = [];
    Object.keys(NOTES).forEach(k => { const t = textOf(k), i = t.toLowerCase().indexOf(v); if (i >= 0) hits.push([k, t, i, t.toLowerCase().split(v).length - 1]); });
    hits.sort((a, b) => b[3] - a[3]);
    const rx = new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    $("#res").innerHTML = hits.length ? hits.slice(0, 20).map(([k, t, i, c]) => `<div class="hit"><a href="#note-${k}">${esc(noteTitle(k))}</a> <span class="muted small">· совпадений: ${c}</span><small>…${esc(t.slice(Math.max(0, i - 70), i + 110)).replace(rx, m => `<mark>${m}</mark>`)}…</small></div>`).join("") : `<p class="muted">Ничего не найдено.</p>`;
  });
}

/* ---------- конспект ---------- */
function note(app, id) {
  const N = NOTES[id]; if (!N) { location.hash = "#notes"; return; }
  const num = id.slice(1), isT = id[0] === "t", ln = learned(), t = TBY[num];
  const order = TOPICS.map(x => "t" + x.id), i = order.indexOf(id);
  const prev = isT && i > 0 ? order[i - 1] : null, next = isT && i < order.length - 1 ? order[i + 1] : null;
  const pn = k => k ? `<a href="#note-${k}">${k === prev ? "← " : ""}${esc(noteTitle(k))}${k === next ? " →" : ""}</a>` : "<span></span>";
  const tasks = N.tasks.length ? N.tasks.map(x => `<div class="task">${esc(x)}</div>`).join("") : "";
  const title = isT || id[0] === "p" ? N.title : noteTitle(id);
  app.innerHTML = `<div class="crumbs"><a href="#notes">Конспекты</a> / ${esc(noteTitle(id))}</div><div class="note"><article class="nbody"><h1>${esc(title)}</h1>${tasks}${N.html}
  ${isT ? `<div class="pn">${pn(prev)}${pn(next)}</div>` : ""}</article>
  <aside class="stick"><div class="card"><h3>Содержание</h3><ul class="toc" id="toc"></ul></div>
  <div class="acts">${isT ? `<button class="btn ${ln.has(id) ? "ghost" : ""}" id="lbtn">${ln.has(id) ? "Убрать отметку" : "Выучил"}</button>${topicTests(+num).length ? `<a class="btn ghost" href="#test-topic-${num}">Тест по теме</a>` : ""}${t && t.pr ? `<a class="btn ghost" href="#note-${t.pr}">Практика</a>` : ""}` : ""}${id[0] === "p" ? `<a class="btn ghost" href="#note-t${num}">Теория</a>` : ""}</div></aside></div>`;
  const heads = $$(".nbody h1,.nbody h2,.nbody h3").filter((h, k) => k > 0 || false);
  const items = [];
  heads.forEach((h, k) => {
    const tx = h.textContent.trim();
    if (tx.length <= 2) return;
    if (tx === tx.toUpperCase() && !/^(СЛОВАРЬ|СПИСОК|МОДЕЛИ|УНИВЕРСАЛЬНЫЕ)/.test(tx) && /[А-ЯЁ]/.test(tx)) return;
    h.id = "s" + k; items.push(`<li><a role="button" tabindex="0" class="${h.tagName === "H3" ? "l3" : ""}" data-s="s${k}">${esc(tx.length > 70 ? tx.slice(0, 68) + "…" : tx)}</a></li>`);
  });
  $("#toc").innerHTML = items.join("") || `<li class="muted small">Небольшой документ без разделов.</li>`;
  const go = e => { const a = e.target.closest("[data-s]"); if (a && (e.type === "click" || e.key === "Enter")) { const el = document.getElementById(a.dataset.s); if (el) { el.scrollIntoView({behavior: "smooth", block: "start"}); } } };
  $("#toc").addEventListener("click", go); $("#toc").addEventListener("keydown", go);
  const lb = $("#lbtn"); if (lb) lb.addEventListener("click", () => { const s = learned(); s.has(id) ? s.delete(id) : s.add(id); store.set("ru_learned", [...s]); note(app, id); });
}

/* ---------- спидран ---------- */
function speed(app) {
  const all = SPEED.flatMap(g => g.items), done = new Set(store.get("ru_speed", []));
  const isT = id => /^t\d/.test(id);
  const sec = s => { const [href, lt] = s.l || (isT(s.id) ? ["#note-" + s.id, "Полный конспект"] : []);
    return `<details class="sp" id="sp-${s.id}" ${done.has(s.id) ? "" : "open"}><summary><h3>${esc(s.n)}</h3></summary><div class="spb">${s.h}<div class="row"><button class="btn ghost" type="button" data-d="${s.id}"></button>${href ? `<a href="${href}">${lt}</a>` : ""}${isT(s.id) ? `<a href="#test-topic-${s.id.slice(1)}">Тест по теме</a>` : ""}</div></div></details>`; };
  app.innerHTML = `<h1>Спидран: самое главное за час</h1><p class="muted lead">Выжимка из всех конспектов для повтора перед экзаменом. Прочитал раздел — отметь, он свернётся.</p>
  <div class="spd"><nav class="spn" aria-label="Разделы спидрана"><div class="spp"><span id="spc"></span><div class="bar"><i></i></div></div><div class="spl">${all.map(s => `<button type="button" data-s="${s.id}">${esc(s.s)}</button>`).join("")}</div></nav>
  <div class="spm">${SPEED.map(g => `<section><h2>${esc(g.g)}</h2>${g.items.map(sec).join("")}</section>`).join("")}</div></div>`;
  const paint = () => { $("#spc").textContent = `Повторено ${done.size} из ${all.length}`; $(".spp i").style.width = done.size / all.length * 100 + "%";
    all.forEach(s => { $(`[data-s="${s.id}"]`).classList.toggle("ok", done.has(s.id)); $("#sp-" + s.id).classList.toggle("ok", done.has(s.id)); $(`[data-d="${s.id}"]`).textContent = done.has(s.id) ? "Убрать отметку" : "Повторил"; }); };
  paint();
  app.addEventListener("click", e => {
    const b = e.target.closest("[data-d]"), n = e.target.closest("[data-s]");
    if (b) { const id = b.dataset.d, box = $("#sp-" + id), add = !done.has(id); add ? done.add(id) : done.delete(id); store.set("ru_speed", [...done]); paint(); if (add) { box.open = false; box.scrollIntoView({block: "start"}); $("summary", box).focus({preventScroll: true}); } }
    else if (n) { const box = $("#sp-" + n.dataset.s); box.open = true; box.scrollIntoView({block: "start"}); }
  });
}

/* ---------- памятка ---------- */
function guide(app) {
  app.innerHTML = `<h1>Памятка по заданиям</h1><p class="muted">Как выполнять каждое задание экзамена. Если приём общий, а не из конспектов, это отмечено.</p>` +
    GUIDE.map((g, k) => `<details ${k === 0 ? "open" : ""}><summary>${esc(g.t)}<span class="pts">${esc(g.pts)}</span></summary><div>${g.h}</div></details>`).join("") +
    `<div class="row"><a class="btn" href="#exam">Попробовать на экзамене</a></div>`;
}

function prep(app) {
  const notes = store.get("ru_prep_notes", {});
  const links = (u, s) => u ? `<a href="${u}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s);
  app.innerHTML = `<h1>Заготовки к заданию III</h1>
  <p class="muted">Темы со слов преподавателя и одногруппников: ИИ, занятия в университете, правила в библиотеке, проекты, выставка в музее, будущее и распоряжение временем, образование и наука. Объём ответа около 200 слов, это аргументированное рассуждение, клише нужно использовать. Заранее подготовьте один-два факта на каждую тему.</p>
  <div class="card warn"><b>Важно:</b> цифры взяты из открытых источников, часть из них из пересказов. Перед экзаменом проверьте по первоисточнику и всегда называйте источник и год. Если не уверены в цифре, лучше общий довод и пример из жизни, чем неверная статистика.</div>
  <div class="card"><h3>Как строить 200 слов</h3><ol><li>Тезис и выбор варианта (1–2 предложения).</li><li>Четыре аргумента по ПОПС: студенты, преподаватели, университет и ещё один аспект (по одному предложению-два).</li><li>Один контраргумент и опровержение.</li><li>Рекомендация. Клише: <a href="#cliche">страница «Клише»</a>.</li></ol><p class="small muted">Критерии: <a href="#guide">памятка</a>. Образцы: на экзамене выберите ситуацию «Правила в библиотеке», «Выставка в музее», «Время», «Наука» и после сдачи сравните с эталоном.</p></div>` +
  window.PREP_TOPICS.map(t => `<details><summary>${esc(t.n)}</summary><div>
    <h4>Варианты тезиса</h4><ul>${t.th.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4>Позиции для аргументов</h4><ul>${t.asp.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4>Факты и источники</h4><ul>${t.facts.map(f => `<li>${esc(f[0])} <span class="muted small">(${links(f[2], f[1])})</span></li>`).join("")}</ul>
    <p class="small muted">${esc(t.q)}</p>
    <h4>Мои заготовки</h4><textarea class="big" data-p="${t.id}" placeholder="Своя цитата, цифра, пример">${esc(notes[t.id] || "")}</textarea></div></details>`).join("") +
  `<div class="row"><a class="btn" href="#exam">Потренироваться на экзамене</a></div>`;
  app.addEventListener("input", e => { const id = e.target.dataset && e.target.dataset.p; if (id) { const n = store.get("ru_prep_notes", {}); n[id] = e.target.value; store.set("ru_prep_notes", n); } });
}

/* ---------- клише ---------- */
function cliche(app) {
  const grp = (t, a) => `<h3>${t}</h3><div class="chips">${a.map(x => `<button class="chip" type="button" data-c="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
  const C = CLICHE;
  app.innerHTML = `<h1>Клише и фразеологизмы</h1><p class="muted">Для задания III, эссе и устных выступлений. Нажмите на фразу, чтобы скопировать.</p>
  <div class="grid2"><div><h2>Для экспертного заключения</h2>${grp("Начало: выбор и тезис", C.intro)}${grp("Аргументы", C.arg)}${grp("Связки", C.link)}${grp("Контраргумент", C.counter)}${grp("Заключение", C.end)}${grp("Фразеологизмы", C.phr)}</div>
  <aside><div class="card"><h3>ПОПС-формула аргумента</h3><ol><li><b>П</b>оложение: «Я считаю, что…»</li><li><b>О</b>бъяснение: «Потому что…»</li><li><b>П</b>ример: «Например,…»</li><li><b>С</b>ледствие: «Таким образом,…»</li></ol><p class="small muted">Тема 6. Формула помогает развить аргумент, а не просто высказать мнение.</p></div>
  <div class="card" style="margin-top:14px"><h3>Из конспектов</h3><p><a href="#note-k1">Клише для цитирования</a></p><p><a href="#note-k2">Клише для монологического высказывания</a></p><p><a href="#note-t13">Клише для аннотации (тема 13)</a></p><p style="margin:0"><a href="#note-t14">Клише для реферата (тема 14)</a></p></div></aside></div>`;
  app.addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; try { navigator.clipboard.writeText(b.dataset.c); const o = b.textContent; b.textContent = "Скопировано"; setTimeout(() => b.textContent = o, 900); } catch (x) {} });
}

/* ---------- тесты ---------- */
function testsList(app) {
  const wrong = store.get("ru_wrong", []), st = store.get("ru_stats", {});
  app.innerHTML = `<h1>Тесты</h1><p class="muted">Выберите тему или пройдите общий тест. Ошибки сохраняются в этом браузере, их можно пройти отдельно.</p><div class="cards">
  <a class="big" href="#test-all"><h3>Общий тест</h3><span class="muted">все ${TESTS.length} вопросов банка подряд, в случайном порядке</span></a>
  ${wrong.length ? `<a href="#test-wrong"><h3>Работа над ошибками</h3><span class="muted">Вопросов с ошибками: ${wrong.length}</span></a>` : ""}
  ${TOPICS.map(t => { const n = topicTests(t.id).length, s = st[t.id]; return `<a href="#test-topic-${t.id}"><h3>${t.id}. ${esc(t.n)}</h3><span class="muted">${n} вопр.${s ? ` · верно ${Math.round(s.r / s.t * 100)}%` : ""}</span></a>`; }).join("")}</div>`;
}
function runTest(app, kind, arg) {
  let pool;
  if (kind === "topic") pool = TESTS.filter(t => t[0] === +arg);
  else if (kind === "wrong") { const w = new Set(store.get("ru_wrong", [])); pool = TESTS.filter(t => w.has(tkey(t))); }
  else pool = TESTS.slice();
  if (!pool.length) { app.innerHTML = `<h1>Тесты</h1><p>Здесь пока нет вопросов.</p><a class="btn ghost" href="#tests">К тестам</a>`; return; }
  const qs = shuffle(pool).map(t => { const idx = shuffle(t[2].map((_, i) => i)); return {t, opts: idx.map(i => t[2][i]), ans: idx.indexOf(0)}; });
  let i = 0, score = 0; const bad = [];
  const show = () => {
    const x = qs[i];
    app.innerHTML = `<div class="qbox"><div class="muted small">Вопрос ${i + 1} из ${qs.length}</div><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div>
    <h2>${esc(x.t[1])}</h2><div class="opts">${x.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div><div id="fb"></div></div>`;
    $$(".opt", app).forEach(b => b.addEventListener("click", () => {
      const k = +b.dataset.k, ok = k === x.ans;
      $$(".opt", app).forEach((o, j) => { o.disabled = true; if (j === x.ans) o.classList.add("ok"); else if (j === k) o.classList.add("bad"); });
      const w = new Set(store.get("ru_wrong", [])), st = store.get("ru_stats", {}); const s = st[x.t[0]] || (st[x.t[0]] = {r: 0, t: 0}); s.t++;
      if (ok) { score++; s.r++; w.delete(tkey(x.t)); } else { bad.push(x); w.add(tkey(x.t)); }
      store.set("ru_wrong", [...w]); store.set("ru_stats", st);
      $("#fb").innerHTML = `<div class="fb ${ok ? "" : "bad"}"><b>${ok ? "Верно" : "Неверно"}.</b> ${esc(x.t[3])} <a href="#note-t${x.t[0]}">тема ${x.t[0]}</a></div><button class="btn" id="nx">${i + 1 < qs.length ? "Дальше" : "Завершить"}</button>`;
      $("#nx").addEventListener("click", () => { i++; i < qs.length ? show() : done(); }); $("#nx").focus();
    }));
  };
  const done = () => {
    const p = Math.round(score / qs.length * 100);
    app.innerHTML = `<div class="qbox"><h1>Результат</h1><div class="res">${score} / ${qs.length} · ${p}%</div>
    ${bad.length ? `<h3>Ошибки</h3>` + bad.map(x => `<div class="fb bad"><b>${esc(x.t[1])}</b><br>Правильный ответ: ${esc(x.opts[x.ans])}. ${esc(x.t[3])} <a href="#note-t${x.t[0]}">тема ${x.t[0]}</a></div>`).join("") : `<p>Все ответы верные.</p>`}
    <div class="row"><button class="btn" id="again">Пройти ещё раз</button><a class="btn ghost" href="#tests">К тестам</a></div></div>`;
    $("#again").addEventListener("click", () => runTest(app, kind, arg));
  };
  show();
}

/* ---------- экзамен ---------- */
function examSetup(app) {
  const cfg = store.get("ru_cfg", {I: true, II: true, III: true, timer: false});
  const hist = store.get("ru_hist", []);
  app.innerHTML = `<div class="exam"><h1>Виртуальный экзамен</h1><p class="muted">Структура как в варианте: задание I (тест, 10 б.), задание II (текст и 8 заданий, 15 б.), задание III (экспертное заключение, 15 б.). Тест проверяется автоматически. Задания II и III вы сверяете с эталоном и ставите баллы сами по критериям.</p>
  <div class="card"><h3>Параметры</h3>
  <label class="switch"><input type="checkbox" id="pI" ${cfg.I ? "checked" : ""}> Задание I. Тест (20 вопросов)</label>
  <label class="switch"><input type="checkbox" id="pII" ${cfg.II ? "checked" : ""}> Задание II. Работа с текстом</label>
  <label class="switch"><input type="checkbox" id="pIII" ${cfg.III ? "checked" : ""}> Задание III. Экспертное заключение</label>
  <div class="row"><label for="tx">Текст:</label><select id="tx"><option value="">случайный</option>${TEXTS.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select></div>
  <div class="row"><label for="st">Ситуация:</label><select id="st"><option value="">случайная</option>${SITS.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select></div>
  <label class="switch"><input type="checkbox" id="tm" ${cfg.timer ? "checked" : ""}> Таймер (минуты: <input type="number" id="mins" min="5" max="300" value="${cfg.mins || 160}">)</label>
  <p class="small muted">По умолчанию 160 минут: 70 + 70 на задания II и III, как в образцах, и 20 на тест (время на задание I в образцах не указано).</p>
  <button class="btn" id="go">Начать</button></div>
  ${hist.length ? `<h3 style="margin-top:24px">История</h3><table>${hist.slice(0, 8).map(h => `<tr><td>${esc(h.date)}</td><td><b>${h.total} / 40</b></td><td class="muted small">${esc(h.parts)}</td></tr>`).join("")}</table>` : ""}</div>`;
  $("#go").addEventListener("click", () => {
    const c = {I: $("#pI").checked, II: $("#pII").checked, III: $("#pIII").checked, timer: $("#tm").checked, mins: +$("#mins").value || 160};
    if (!c.I && !c.II && !c.III) return;
    store.set("ru_cfg", c);
    const txt = $("#tx").value ? TEXTS.find(t => t.id === $("#tx").value) : shuffle(TEXTS)[0];
    const sit = $("#st").value ? SITS.find(t => t.id === $("#st").value) : shuffle(SITS)[0];
    store.del("ru_draft");
    examRun(app, {c, txt, sit, qs: shuffle(TESTS).slice(0, 20).map(t => { const idx = shuffle(t[2].map((_, i) => i)); return {t, opts: idx.map(i => t[2][i]), ans: idx.indexOf(0), pick: -1}; })});
  });
}
function examRun(app, S) {
  const {c, txt, sit, qs} = S, draft = store.get("ru_draft", {});
  let h = `<div class="exam"><h1>Экзамен${c.timer ? `<span class="timer" id="tmr"></span>` : ""}</h1>`;
  if (c.I) h += `<section class="tk"><h2>Задание I. Тест<span class="pts">20 вопросов, 10 б.</span></h2>` + qs.map((x, n) => `<div class="sub"><label>${n + 1}. ${esc(x.t[1])}</label>${x.opts.map((o, k) => `<label class="chk"><input type="radio" name="q${n}" value="${k}"> <span>${esc(o)}</span></label>`).join("")}</div>`).join("") + `</section>`;
  if (c.II) h += `<section class="tk"><h2>Задание II. Работа с текстом<span class="pts">15 б.</span></h2><div class="text"><h3>${esc(txt.title)}</h3>${txt.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>` +
    SUBTASKS.map(s => `<div class="sub"><label for="a_${s.k}">${s.n}. ${esc(s.t)} <span class="muted">(${s.max} б.)</span></label><div class="hint">${esc(s.hint)}</div><textarea id="a_${s.k}" class="${s.k === "plan" || s.k === "terms" || s.k === "ann" ? "" : ""}" data-d="a_${s.k}">${esc(draft["a_" + s.k] || "")}</textarea></div>`).join("") + `</section>`;
  if (c.III) h += `<section class="tk"><h2>Задание III. Экспертное решение по ситуации<span class="pts">15 б.</span></h2><div class="text"><p>${esc(sit.text)}</p><p class="small muted">Используйте речевые клише аргументации и уместные фразеологизмы.</p></div>
    <textarea id="a_sit" class="big" data-d="a_sit" placeholder="Ваше экспертное заключение">${esc(draft.a_sit || "")}</textarea><div class="small muted" id="wc">0 слов</div>
    <details><summary>Подсказка: клише и фразеологизмы</summary><div>${["intro", "arg", "counter", "end", "phr"].map(k => `<p class="small">${CLICHE[k].map(esc).join(" · ")}</p>`).join("")}</div></details></section>`;
  h += `<div class="row"><button class="btn" id="sub">Сдать и сверить с эталоном</button><a class="btn ghost" href="#exam">Отмена</a></div><div id="out"></div></div>`;
  app.innerHTML = h; window.scrollTo(0, 0);
  const wc = () => { const e = $("#a_sit"); if (e) $("#wc").textContent = words(e.value) + " слов"; }; wc();
  app.addEventListener("input", e => { const d = e.target.dataset && e.target.dataset.d; if (d) { const dr = store.get("ru_draft", {}); dr[d] = e.target.value; store.set("ru_draft", dr); } if (e.target.id === "a_sit") wc(); });
  if (c.timer) { const end = Date.now() + c.mins * 60000; const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)), t = $("#tmr"); if (!t) return; t.textContent = s ? fmtT(s) : "время вышло"; if (!s) t.style.color = "var(--clay)"; }; tick(); timers.push(setInterval(tick, 1000)); }
  $("#sub").addEventListener("click", () => { cleanup(); $$("input[type=radio]:checked").forEach(r => { qs[+r.name.slice(1)].pick = +r.value; }); examResult(app, S, {II: Object.fromEntries(SUBTASKS.map(s => [s.k, ($("#a_" + s.k) || {}).value || ""])), III: ($("#a_sit") || {}).value || ""}); });
}
function keyHtml(s, K) {
  const v = K[s.k];
  if (s.k === "terms") return `<b>Общенаучные:</b> ${v.gen.map(esc).join(", ")}<br><b>Узкоспециальные:</b> ${v.spec.map(esc).join(", ")}`;
  if (s.k === "extra") return v.map(([f, t]) => `• ${esc(f)} → <b>${esc(t)}</b>`).join("\n");
  if (s.k === "plan") return esc(v.join("\n"));
  return esc(v);
}
function examResult(app, S, A) {
  const {c, txt, sit, qs} = S;
  const right = qs.filter(x => x.pick === x.ans).length, s1 = c.I ? right * 0.5 : 0;
  let h = `<div class="exam"><h1>Результат экзамена</h1><div class="grade"><div class="sc" id="tot">0 / 40</div><div class="muted small" id="brk"></div><div class="row"><button class="btn" id="save">Сохранить в историю</button><a class="btn ghost" href="#exam">Новый экзамен</a></div></div>`;
  if (c.I) {
    h += `<section class="tk"><h2>Задание I<span class="pts">${s1} / 10 б. (верно ${right} из 20)</span></h2>`;
    const bad = qs.filter(x => x.pick !== x.ans);
    h += bad.length ? bad.map(x => `<div class="fb bad"><b>${esc(x.t[1])}</b><br>Ваш ответ: ${x.pick < 0 ? "нет ответа" : esc(x.opts[x.pick])}. Верно: ${esc(x.opts[x.ans])}. ${esc(x.t[3])} <a href="#note-t${x.t[0]}">тема ${x.t[0]}</a></div>`).join("") : `<p>Все ответы верные.</p>`;
    h += `</section>`;
    const w = new Set(store.get("ru_wrong", [])), st = store.get("ru_stats", {});
    qs.forEach(x => { const s = st[x.t[0]] || (st[x.t[0]] = {r: 0, t: 0}); s.t++; if (x.pick === x.ans) { s.r++; w.delete(tkey(x.t)); } else w.add(tkey(x.t)); });
    store.set("ru_wrong", [...w]); store.set("ru_stats", st);
  }
  if (c.II) {
    h += `<section class="tk"><h2>Задание II<span class="pts">поставьте баллы по эталону (до 15 б.)</span></h2><p class="small muted">Эталон — учебный образец. Допустимы другие верные формулировки.</p>`;
    h += SUBTASKS.map(s => `<div class="sub"><label>${s.n}. ${esc(s.t)}</label><div class="cols"><div><h4>Ваш ответ</h4><div class="ans">${esc(A.II[s.k]) || "<span class='muted'>пусто</span>"}</div></div><div><h4>Эталон</h4><div class="ans key">${keyHtml(s, txt.key)}</div></div></div>
      <div class="row small">Баллы: <input type="number" class="s2" min="0" max="${s.max}" step="0.5" value="" aria-label="Баллы за задание ${s.n}"> из ${s.max}</div></div>`).join("");
    h += `</section>`;
  }
  if (c.III) {
    h += `<section class="tk"><h2>Задание III<span class="pts">поставьте баллы по критериям (до 15 б.)</span></h2>
    <div class="cols"><div><h4>Ваш ответ (${words(A.III)} слов)</h4><div class="ans">${esc(A.III) || "<span class='muted'>пусто</span>"}</div></div>
    <div><h4>Образец: ${esc(sit.pick)}</h4><div class="ans key">${sit.sample ? esc(sit.sample) : esc(sit.args.map(a => `• ${a[0]}: ${a[1]} Пример: ${a[2]}`).join("\n") + "\n\n" + sit.counter.join("\n") + "\n\nРекомендация: " + sit.rec)}</div></div></div>
    <p class="small muted">Другой выбранный вариант тоже допустим: оценивается обоснованность, а не сам выбор.</p>
    ${CRIT3.map((k, n) => `<div class="sub"><label>${n + 1}. ${esc(k.t)} <span class="muted">(${k.max} б.)</span></label>${k.items.map(i => `<div class="chk">☐ <span>${esc(i)}</span></div>`).join("")}<div class="row small">Баллы: <input type="number" class="s3" min="0" max="${k.max}" step="0.5" value="" aria-label="Баллы за критерий ${n + 1}"> из ${k.max}</div></div>`).join("")}</section>`;
  }
  h += `</div>`; app.innerHTML = h; window.scrollTo(0, 0);
  const calc = () => {
    const sum = sel => $$(sel).reduce((a, e) => a + Math.min(+e.max, Math.max(0, +e.value || 0)), 0);
    const s2 = sum(".s2"), s3 = sum(".s3"), tot = s1 + s2 + s3;
    $("#tot").textContent = `${tot} / 40`;
    $("#brk").textContent = `I: ${s1}${c.I ? " / 10" : " (не решалось)"} · II: ${s2}${c.II ? " / 15" : " (не решалось)"} · III: ${s3}${c.III ? " / 15" : " (не решалось)"}`;
    return tot;
  };
  calc(); app.addEventListener("input", e => { if (e.target.type === "number") calc(); });
  $("#save").addEventListener("click", e => { const tot = calc(), hist = store.get("ru_hist", []); hist.unshift({date: new Date().toLocaleDateString("ru-RU"), total: tot, parts: [c.I && "I", c.II && "II", c.III && "III"].filter(Boolean).join("+")}); store.set("ru_hist", hist.slice(0, 30)); store.del("ru_draft"); e.target.disabled = true; e.target.textContent = "Сохранено"; });
}
function exam(app) { cleanup(); examSetup(app); }

/* ---------- настройки ---------- */
function settings(app) {
  app.innerHTML = `<div class="exam"><h1>Настройки</h1><h2>Прогресс</h2><p class="muted small">Всё хранится только в этом браузере: отметки о выученных темах, статистика тестов, история экзаменов. Чтобы перенести прогресс на другое устройство, скопируйте его и вставьте в поле ниже на другом устройстве.</p>
  <div class="row"><button class="btn ghost" id="ex">Показать и скопировать прогресс</button><button class="btn ghost" id="rs">Сбросить всё</button></div>
  <textarea id="box" placeholder="Здесь появится код прогресса. Для загрузки вставьте сюда код и нажмите «Загрузить»."></textarea><div class="row"><button class="btn ghost" id="im">Загрузить</button></div><p id="st" class="small"></p><h2>Слова от автора</h2><p class="author">Вот и семестр подходит к концу: скоро каникулы и заслуженный отдых, Новый год и тёплое время с семьёй. Осталось совсем немного дожать, ребята. Мы все пробьёмся, и всё будет хорошо. Надеюсь, что вы сдадите всё без ретейков и наконец закроете этот семестр. Желаю всем удачи на файналах и в наступающем 2027 году!</p></div>`;
  const keys = ["ru_learned", "ru_wrong", "ru_stats", "ru_hist", "ru_cfg", "ru_speed"], say = s => $("#st").textContent = s; let armed = false;
  $("#ex").addEventListener("click", async () => { const j = JSON.stringify(Object.fromEntries(keys.map(k => [k, store.get(k, null)]))); $("#box").value = j; $("#box").select(); try { await navigator.clipboard.writeText(j); say("Прогресс скопирован."); } catch (e) { say("Код показан в поле: скопируйте его вручную."); } });
  $("#im").addEventListener("click", () => { try { const o = JSON.parse($("#box").value); keys.forEach(k => { if (o[k] != null) store.set(k, o[k]); }); say("Прогресс загружен."); } catch (e) { say("Не удалось прочитать код прогресса."); } });
  $("#rs").addEventListener("click", e => { if (!armed) { armed = true; e.target.textContent = "Нажмите ещё раз для сброса"; return; } keys.concat("ru_draft").forEach(store.del); armed = false; e.target.textContent = "Сбросить всё"; say("Прогресс сброшен."); });
}

/* ---------- маршрутизатор ---------- */
function route() {
  if (location.hash === "#app") { $("#app").focus(); return; }
  cleanup(); chrome();
  const app = $("#app"), fresh = app.cloneNode(false); app.replaceWith(fresh);
  const a = $("#app"), h = (location.hash || "").replace(/^#/, ""), p = h.split("-");
  window.scrollTo(0, 0);
  if (!h || h === "home") home(a);
  else if (p[0] === "notes") notes(a);
  else if (p[0] === "note") note(a, p[1]);
  else if (p[0] === "speed") speed(a);
  else if (p[0] === "guide") guide(a);
  else if (p[0] === "cliche") cliche(a);
  else if (p[0] === "prep") prep(a);
  else if (p[0] === "tests") testsList(a);
  else if (p[0] === "test") runTest(a, p[1], p[2]);
  else if (p[0] === "exam") exam(a);
  else if (p[0] === "prefs") settings(a);
  else home(a);
}
window.addEventListener("hashchange", route);
route();
})();
