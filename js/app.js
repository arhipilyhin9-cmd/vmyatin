(function () {
  "use strict";
  const C = window.VN_CONFIG;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const WORKS = JSON.parse($("#works").textContent);
  const DIMS = window.VN_IMG || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- всплывашка ---------- */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", "");
    t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }

  const pageUrl = () => location.href.split("#")[0];

  /* ---------- акция декабря ---------- */
  const promoEnd = Date.parse(C.promoUntil);
  if (Date.now() < promoEnd) $$("[data-promo]").forEach((el) => (el.hidden = false));

  /* ---------- окно «показать вмятину» ---------- */
  const KINDS = {
    pdr: { title: "Показать вмятину Михаилу", base: "Хочу показать вмятину", parts: true, how: "деталь целиком и вмятину сбоку, чтобы в отражении был виден её край." },
    paint: { title: "Похожая проблема с краской", base: "Хочу показать повреждение краски", parts: true, how: "деталь целиком и место повреждения крупно, при дневном свете." },
    body: { title: "Показать повреждение кузова", base: "Хочу показать повреждение кузова", parts: true, how: "машину целиком с той стороны, где удар, и повреждение ближе." },
    bumper: { title: "Похожая проблема с бампером", base: "Хочу показать повреждение бампера", parts: false, how: "бампер целиком и повреждение ближе." },
    lights: { title: "Спросить про фары", base: "Хочу спросить про полировку фар", parts: false, how: "фару спереди и сбоку, чтобы было видно помутнение." },
    polish: { title: "Спросить про полировку", base: "Хочу спросить про полировку кузова", parts: false, how: "машину целиком и пару кадров лака вблизи." },
    school: { title: "Спросить про обучение PDR", base: "Хочу спросить про курс PDR", parts: false, noPhoto: true },
  };
  const dlg = $("#send");
  const txt = $("#send-text");
  const ctx = $("#send-ctx");
  const partsBox = $("#send-parts");
  const chansBox = $("#send-chans");
  const state = { kind: "pdr", work: null, part: "", edited: false, last: "" };

  function workInfo(id) {
    if (!id) return null;
    const fig = document.querySelector('[data-work="' + id + '"][id]');
    if (!fig) return null;
    return { title: fig.dataset.title, url: pageUrl() + "#" + fig.id };
  }

  function buildText() {
    const k = KINDS[state.kind] || KINDS.pdr;
    let t = "Михаил, здравствуйте! " + k.base + (state.part ? " " + state.part : "") + ".";
    const w = workInfo(state.work);
    if (w) t += "\nПохожая работа на сайте: «" + w.title + "» " + w.url;
    if (!k.noPhoto) t += "\nФото пришлю сюда.";
    return t;
  }
  function refreshText(force) {
    if (state.edited && !force) return;
    state.last = buildText();
    txt.value = state.last;
    state.edited = false;
    renderChans();
  }
  txt.addEventListener("input", () => { state.edited = txt.value !== state.last; renderChans(); });

  const ICON = { whatsapp: "#i-wa", telegram: "#i-tg", max: "#i-chat", avito: "#i-chat" };
  function chanHref(ch, text) {
    switch (ch.id) {
      case "whatsapp": return "https://wa.me/" + C.phone.replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
      case "telegram": return "https://t.me/" + C.phone;
      case "max": return "https://web.max.ru/";
      case "avito": return C.links.avito;
      default: return "#";
    }
  }
  function renderChans() {
    const text = txt.value;
    chansBox.textContent = "";
    let anyUnconfirmed = false;
    C.channels.filter((c) => c.enabled).forEach((ch) => {
      const a = document.createElement("a");
      a.className = "chan chan--" + (ch.id === "whatsapp" ? "wa" : ch.id === "telegram" ? "tg" : ch.id);
      a.href = chanHref(ch, text);
      a.target = "_blank";
      a.rel = "noopener";
      const sub = [];
      if (C.demo && !ch.confirmed) { sub.push("не подтверждён"); anyUnconfirmed = true; }
      sub.push(ch.prefill ? "текст подставится" : "текст скопируется");
      a.innerHTML = '<svg class="ic" aria-hidden="true"><use href="' + ICON[ch.id] + '"/></svg><span>' + ch.label + "<small>" + sub.join(", ") + "</small></span>";
      a.addEventListener("click", () => {
        if (!ch.prefill) {
          copy(txt.value).then((ok) => {
            if (ch.id === "max") toast(ok ? "Текст скопирован. В MAX найдите номер " + C.phoneDisplay : "Найдите в MAX номер " + C.phoneDisplay);
            else toast(ok ? "Текст скопирован, вставьте его в чат" : "Скопируйте текст кнопкой ниже");
          });
        }
      });
      chansBox.appendChild(a);
    });
    $("#send-demo").hidden = !anyUnconfirmed;
  }

  function openSend(kind, work) {
    state.kind = KINDS[kind] ? kind : "pdr";
    state.work = work || null;
    state.part = "";
    state.edited = false;
    const k = KINDS[state.kind];
    $("#send-title").textContent = k.title;
    partsBox.hidden = !k.parts;
    $$(".chip", partsBox).forEach((c) => c.setAttribute("aria-pressed", "false"));
    const w = workInfo(state.work);
    if (w) {
      ctx.hidden = false;
      ctx.innerHTML = "";
      ctx.append("Пример с сайта: ");
      const b = document.createElement("b"); b.textContent = "«" + w.title + "»"; ctx.append(b);
      ctx.append(". Ссылка на него уже в сообщении.");
    } else ctx.hidden = true;
    const how = $(".sheet__how", dlg);
    how.hidden = !!k.noPhoto;
    if (k.how) { how.innerHTML = "<b>Фото прикрепите уже в чате:</b> "; how.append(k.how); }
    refreshText(true);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  $$(".chip", partsBox).forEach((c) =>
    c.addEventListener("click", () => {
      const on = c.getAttribute("aria-pressed") !== "true";
      $$(".chip", partsBox).forEach((x) => x.setAttribute("aria-pressed", "false"));
      c.setAttribute("aria-pressed", on ? "true" : "false");
      state.part = on ? c.dataset.part : "";
      if (state.edited) toast("Текст правили вручную, деталь не дописана");
      refreshText(false);
    })
  );
  $("#send-copy").addEventListener("click", () => copy(txt.value).then((ok) => toast(ok ? "Текст скопирован" : "Не получилось скопировать, выделите текст вручную")));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-send]");
    if (b) { e.preventDefault(); openSend(b.dataset.kind, b.dataset.work); }
  });

  /* ---------- просмотр крупно ---------- */
  const lb = $("#lb");
  function openLb(id) {
    const w = WORKS[id];
    if (!w) return;
    $("#lb-title").textContent = w.title;
    const body = $("#lb-body");
    body.textContent = "";
    body.classList.toggle("lb__body--many", w.frames.length > 2);
    w.frames.forEach(([pic, cap]) => {
      const f = document.createElement("figure");
      const img = document.createElement("img");
      img.src = "img/" + pic + "-l.webp";
      const d = DIMS[pic];
      if (d) { img.width = d.w; img.height = d.h; }
      img.alt = cap || w.title;
      img.decoding = "async";
      f.appendChild(img);
      if (cap) { const fc = document.createElement("figcaption"); fc.textContent = cap; f.appendChild(fc); }
      body.appendChild(f);
    });
    const foot = $("#lb-foot");
    foot.textContent = "";
    const note = document.createElement("p"); note.textContent = w.note || ""; foot.appendChild(note);
    const fig = document.querySelector('[data-work="' + id + '"][id]');
    if (fig) {
      const act = fig.querySelector("[data-send]");
      if (act) {
        const btn = act.cloneNode(true);
        btn.addEventListener("click", () => lb.close());
        foot.appendChild(btn);
      }
    }
    lb.showModal();
    $(".lb__in", lb).scrollTop = 0;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) openLb(b.dataset.open);
  });
  $("[data-close]", lb).addEventListener("click", () => lb.close());

  /* ---------- видео по нажатию ---------- */
  $$("[data-video]").forEach((box) => {
    const v = $("video", box), btn = $(".vid__play", box);
    const setPoster = () => { if (!v.poster) v.poster = v.dataset.poster; };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { setPoster(); io.disconnect(); } }, { rootMargin: "400px 0px" });
      io.observe(box);
    } else setPoster();
    btn.addEventListener("click", () => {
      v.controls = true;
      v.play().then(() => box.classList.add("is-playing"), () => box.classList.add("is-playing"));
    });
  });

  /* ---------- нижняя панель на телефоне ---------- */
  const dock = $("#dock");
  const heroAct = $("#hero-actions");
  const foot = $(".foot");
  if ("IntersectionObserver" in window && dock && heroAct) {
    let heroVisible = true, footVisible = false;
    const upd = () => {
      const on = !heroVisible && !footVisible;
      dock.classList.toggle("is-on", on);
      dock.setAttribute("aria-hidden", on ? "false" : "true");
      $$("a, button", dock).forEach((el) => (el.tabIndex = on ? 0 : -1));
    };
    new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; upd(); }).observe(heroAct);
    new IntersectionObserver((en) => { footVisible = en[0].isIntersecting; upd(); }).observe(foot);
  }

})();
