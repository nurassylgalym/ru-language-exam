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
const topicTests = id => TESTS.filter(t => t[0] === id);
const textOf = (() => { const c = {}; return k => c[k] || (c[k] = (NOTES[k].title + " " + NOTES[k].html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " "))); })();
const noteTitle = k => { const t = TBY[k.slice(1)]; return k[0] === "t" && t ? `Тема ${t.id}. ${t.n}` : k[0] === "p" && TBY[k.slice(1)] ? `Практика к теме ${k.slice(1)}. ${TBY[k.slice(1)].n}` : (EXTRA.find(e => e.id === k) || {}).n || k; };

/* ---------- шапка ---------- */
function chrome() {
  const h = location.hash || "#home";
  const main = [["#home", "Главная"], ["#notes", "Конспекты"], ["#speed", "Спидран"], ["#tests", "Тесты"]], more = [["#guide", "Памятка"], ["#prep", "Задание III"], ["#cliche", "Клише"]];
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
  const sp = store.get("ru_speed", []).length, spn = SPEED.flatMap(g => g.items).length;
  app.innerHTML = `<div class="hero"><h1>Русский язык: подготовка к экзамену</h1><p>Продвинутый уровень, итоговый контроль 2 курса. Конспекты по темам курса, памятка по заданиям, тесты и образцы ответов к заданиям II и III.</p>
  <div class="row"><a class="btn" href="#speed">Спидран за час</a><a class="btn ghost" href="#notes">Конспекты</a><a class="btn ghost" href="#tests">Тесты</a></div></div>
  <div class="stats"><div><b>${l} / ${n}</b><span class="muted small">тем отмечено выученными</span></div><div><b>${tt ? Math.round(r / tt * 100) + "%" : "—"}</b><span class="muted small">верных ответов в тестах (${tt})</span></div><div><b>${sp} / ${spn}</b><span class="muted small">разделов спидрана повторено</span></div></div>
  <div class="bar"><i style="width:${l / n * 100}%"></i></div>
  <div class="grid2"><section><h2>Что на экзамене</h2><div class="tbl"><table><tr><th>Задание</th><th>Что нужно</th><th>Баллы</th><th></th></tr>
  <tr><td>I</td><td>20 тестовых вопросов по лексике и грамматике</td><td>10</td><td><a href="#tests">Тесты</a></td></tr>
  <tr><td>II</td><td>Научный текст и 8 заданий: заголовок, КЗТ, термины, основная и дополнительная информация, стиль, план, аннотация</td><td>15</td><td><a href="#guide">Памятка</a></td></tr>
  <tr><td>III</td><td>Экспертное заключение: выбор варианта, 4+ аргумента, контраргумент, рекомендация</td><td>15</td><td><a href="#cliche">Клише</a></td></tr></table></div>
  <h2 style="margin-top:28px">С чего начать</h2><ol class="steps">
  <li><span>Прочитайте <a href="#guide">памятку</a>: как выполняется каждое задание.</span></li>
  <li><span>Повторите нормы и термины: <a href="#note-t2">тема 2</a>, <a href="#note-t11">тема 11</a>. Пройдите тесты по темам.</span></li>
  <li><span>Разберите образец: <a href="#note-t13">аннотация</a> и <a href="#note-t10">структура научного текста</a>.</span></li>
  <li><span>Напишите своё заключение на 200 слов и сравните с <a href="#prep">образцами</a>.</span></li></ol></section>
  <aside><div class="card"><h3>Блоки курса</h3><p class="small muted"><b>Темы 1–7:</b> речь, деловое общение, публичное выступление, эссе. Нужны для задания III и теста.<br><b>Темы 9–14:</b> научный стиль, термины, компрессия, аннотация, реферат. Нужны для заданий I и II.</p></div></aside></div>
  <section class="author-box"><h2>Слова от автора</h2><p class="author">Вот и семестр подходит к концу: скоро каникулы и заслуженный отдых, Новый год и тёплое время с семьёй. Осталось совсем немного дожать, ребята. Мы все пробьёмся, и всё будет хорошо. Надеюсь, что вы сдадите всё без ретейков и наконец закроете этот семестр. Желаю всем удачи на файналах и в наступающем 2027 году!</p></section>`;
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
function keyHtml(s, K) {
  const v = K[s.k];
  if (s.k === "terms") return `<b>Общенаучные:</b> ${v.gen.map(esc).join(", ")}<br><b>Узкоспециальные:</b> ${v.spec.map(esc).join(", ")}`;
  if (s.k === "extra") return v.map(([f, t]) => `• ${esc(f)} → <b>${esc(t)}</b>`).join("\n");
  if (s.k === "plan") return esc(v.join("\n"));
  return esc(v);
}
function guide(app) {
  app.innerHTML = `<h1>Памятка по заданиям</h1><p class="muted">Как выполнять каждое задание экзамена. Если приём общий, а не из конспектов, это отмечено.</p>` +
    GUIDE.map((g, k) => `<details ${k === 0 ? "open" : ""}><summary>${esc(g.t)}<span class="pts">${esc(g.pts)}</span></summary><div>${g.h}</div></details>`).join("") +
    `<h2 class="smp">Образцы ответов к заданию II</h2><p class="muted small">Сначала ответьте сами, потом сверьтесь. Другие верные формулировки тоже допустимы.</p>` +
    TEXTS.map(t => `<details><summary>${esc(t.title)}</summary><div><p class="small muted">${esc(t.src)}</p><div class="text">${t.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <details><summary>Показать ответы</summary><div>${SUBTASKS.map(s => `<div class="sub"><label>${s.n}. ${esc(s.t)} <span class="muted">(${s.max} б.)</span></label><div class="ans key">${keyHtml(s, t.key)}</div></div>`).join("")}</div></details></div></details>`).join("");
}

function prep(app) {
  const notes = store.get("ru_prep_notes", {});
  const links = (u, s) => u ? `<a href="${u}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s);
  app.innerHTML = `<h1>Заготовки к заданию III</h1>
  <p class="muted">Темы со слов преподавателя и одногруппников: ИИ, занятия в университете, правила в библиотеке, проекты, выставка в музее, будущее и распоряжение временем, образование и наука. Объём ответа около 200 слов, это аргументированное рассуждение, клише нужно использовать. Заранее подготовьте один-два факта на каждую тему.</p>
  <div class="card warn"><b>Важно:</b> цифры взяты из открытых источников, часть из них из пересказов. Перед экзаменом проверьте по первоисточнику и всегда называйте источник и год. Если не уверены в цифре, лучше общий довод и пример из жизни, чем неверная статистика.</div>
  <div class="card"><h3>Как строить 200 слов</h3><ol><li>Тезис и выбор варианта (1–2 предложения).</li><li>Четыре аргумента по ПОПС: студенты, преподаватели, университет и ещё один аспект (по одному предложению-два).</li><li>Один контраргумент и опровержение.</li><li>Рекомендация. Клише: <a href="#cliche">страница «Клише»</a>.</li></ol><p class="small muted">Критерии: <a href="#guide">памятка</a>. Готовые образцы — внизу страницы.</p></div>` +
  window.PREP_TOPICS.map(t => `<details><summary>${esc(t.n)}</summary><div>
    <h4>Варианты тезиса</h4><ul>${t.th.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4>Позиции для аргументов</h4><ul>${t.asp.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4>Факты и источники</h4><ul>${t.facts.map(f => `<li>${esc(f[0])} <span class="muted small">(${links(f[2], f[1])})</span></li>`).join("")}</ul>
    <p class="small muted">${esc(t.q)}</p>
    <h4>Мои заготовки</h4><textarea class="big" data-p="${t.id}" placeholder="Своя цитата, цифра, пример">${esc(notes[t.id] || "")}</textarea></div></details>`).join("") +
  `<h2 class="smp">Образцы заключений</h2><p class="muted small">Другой выбранный вариант тоже допустим: оценивают обоснованность, а не сам выбор.</p>` +
  SITS.map(s => `<details><summary>${esc(s.title)}</summary><div><p class="small muted">${esc(s.src)}</p><div class="text"><p>${esc(s.text)}</p></div><h4>Образец: ${esc(s.pick)}</h4><div class="ans key">${esc(s.sample || s.args.map(a => `• ${a[0]}: ${a[1]} Пример: ${a[2]}`).join("\n") + "\n\n" + s.counter.join("\n") + "\n\nРекомендация: " + s.rec)}</div></div></details>`).join("");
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
  const bank = new Set(TESTS.map(tkey)), wrong = store.get("ru_wrong", []).filter(k => bank.has(k)), st = store.get("ru_stats", {});
  app.innerHTML = `<h1>Тесты</h1><p class="muted">Выберите тему или пройдите общий тест. Ошибки сохраняются в этом браузере, их можно пройти отдельно.</p><div class="cards">
  <a class="big" href="#test-all"><h3>Общий тест</h3><span class="muted">весь банк подряд, вопросов: ${TESTS.length}, в случайном порядке</span></a>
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

/* ---------- маршрутизатор ---------- */
function route() {
  if (location.hash === "#app") { $("#app").focus(); return; }
  chrome();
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
  else home(a);
}
window.addEventListener("hashchange", route);
route();
})();
