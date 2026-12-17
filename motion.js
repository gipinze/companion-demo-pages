// The page's moving pictures: the hero card that plays a conversation, the bid on its way to the buyers, the sample dashboard.
// The HTML holds a complete still of each one, so the page reads the same without this file or with reduced motion.
// Each runs only while it is on screen, the tab is in front and nobody pressed Pause (one switch for all three).
const still = matchMedia("(prefers-reduced-motion: reduce)");
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const scenes = [];
let paused = false;

function wake() {
    scenes.forEach(s => {
        const on = s.seen && !paused && !document.hidden && !still.matches;
        s.root.classList.toggle("running", on);
        if (!on) return;
        if (!s.started) { s.started = true; s.root.classList.add("live"); s.play(s.nap); }
        s.waiting.splice(0).forEach(go => go());
        s.on = true;
    });
    scenes.forEach(s => { s.on = s.root.classList.contains("running"); });
}
function scene(id, play) {
    const root = document.getElementById(id);
    if (!root) return;
    const s = { root, play, seen: false, started: false, on: false, waiting: [] };
    // a pause between two steps; it only ends while the scene may run
    s.nap = async ms => { await new Promise(r => setTimeout(r, ms)); while (!s.on) await new Promise(r => s.waiting.push(r)); };
    scenes.push(s);
    new IntersectionObserver(es => { s.seen = es[es.length - 1].isIntersecting; wake(); }, { threshold: .25 }).observe(root);
}
const label = () => $$(".mo-pause").forEach(b => { b.hidden = still.matches; b.textContent = paused ? "Play the animation" : "Pause the animation"; });
$$(".mo-pause").forEach(b => b.addEventListener("click", () => { paused = !paused; label(); wake(); }));
document.addEventListener("visibilitychange", wake);
still.addEventListener("change", () => { label(); wake(); });

/* ---------- hero: one conversation per language ---------- */
const TALKS = [
    { lang: "en", name: "English", ask: "Ask me anything", q: "Is the new track quieter?", a: "Yes, engineers measured a drop of about a third in noise at the kerb during test runs.", src: "From this article" },
    { lang: "es", name: "Español", ask: "Pregunta lo que quieras", q: "¿Es más silenciosa la nueva vía?", a: "Sí, los ingenieros midieron alrededor de un tercio menos de ruido junto a la acera en las pruebas.", src: "De este artículo" },
    { lang: "pt", name: "Português", ask: "Pergunte o que quiser", q: "As tarifas aumentaram?", a: "Não. O bilhete simples continua custando 2,40 marcos e o passe diário, 6 marcos.", src: "Deste artigo" },
    { lang: "ja", name: "日本語", ask: "何でも聞いてください", q: "電車の本数は増えましたか？", a: "はい。ピーク時の間隔は8分から6分になりました。", src: "この記事より" }
];
scene("hero-play", async nap => {
    const r = document.getElementById("hero-play"), g = q => r.querySelector(q);
    const me = g(".hp-me"), ans = g(".hp-a"), txt = g(".hp-a span"), src = g(".hp-src"), dots = g(".hp-dots"), ad = g(".hs-ad"), lang = g(".hp-lang"), talk = g(".hp-talk"), q = g(".hp-q"), rest = g(".hs-rest"), page = g(".hs-card"), asks = $$(".hp-type", r);
    const show = (n, on) => n.classList.toggle("in", on);
    for (let i = 0; ; i = (i + 1) % TALKS.length) {
        const t = TALKS[i];
        // at rest: the card under the photo, in the reader's language
        page.classList.remove("open"); await nap(500);
        [me, ans, src, dots, ad].forEach(n => show(n, false));
        talk.lang = q.lang = t.lang; lang.textContent = t.name; asks.forEach(n => { n.lang = t.lang; n.textContent = t.ask; });
        q.firstElementChild.textContent = me.textContent = t.q; txt.textContent = t.a; src.textContent = t.src;
        await nap(2100);
        q.classList.add("tap"); await nap(650); q.classList.remove("tap");
        // the answer grows out of the card, in its own place: the headline and the photo stay in view
        page.style.setProperty("--pt", rest.offsetTop + "px"); page.style.setProperty("--cb", Math.max(0, page.offsetHeight - rest.offsetHeight) + "px");
        page.classList.add("open"); show(me, true);
        await nap(600); show(dots, true); await nap(900); show(dots, false);
        show(ans, true); await nap(500); show(src, true);
        await nap(350); show(ad, true);
        await nap(3600);
    }
});

/* ---------- the bid: question, topic, buyers ---------- */
const BIDS = [
    { q: "Is the new track quieter?", topic: "Public transport", section: "City news", win: 1 },
    { q: "What can I cook with leeks?", topic: "Vegetarian cooking", section: "Food", win: 0 },
    { q: "How do I compare mortgages?", topic: "Home loans", section: "Money", win: 2 }
];
scene("bid-play", async nap => {
    const r = document.getElementById("bid-play"), g = q => r.querySelector(q), buyers = $$(".bp-b", r);
    for (let i = 0; ; i = (i + 1) % BIDS.length) {
        const b = BIDS[i];
        r.dataset.step = "0"; buyers.forEach(n => n.classList.remove("bid", "won"));
        await nap(450);
        g(".bp-q").textContent = b.q; g(".bp-topic").textContent = b.topic; g(".bp-sec").textContent = b.section;
        r.dataset.step = "1"; await nap(1300);
        r.dataset.step = "2"; await nap(900);
        r.dataset.step = "3"; await nap(1500);
        r.dataset.step = "4"; await nap(900);
        for (const n of [2, 0, 1]) { buyers[n].classList.add("bid"); await nap(320); }
        await nap(500); buyers[b.win].classList.add("won");
        await nap(3000);
    }
});

/* ---------- the sample dashboard ---------- */
const FEED = [["Is the Line 2 extension approved?", "Transport"], ["Which shops stay open on Sunday?", "City"], ["What does the new budget change for renters?", "Money"], ["When does the ferry timetable change?", "Transport"],
    ["Who is playing at the winter concert?", "Culture"], ["How do I get a Bay Card?", "Transport"], ["Will the pool reopen this month?", "Sport"], ["What is the snow forecast for Friday?", "Weather"]];
const num = n => n.toLocaleString("en-GB"), eur = n => "€" + n.toFixed(2);
scene("dash", async nap => {
    const r = document.getElementById("dash"), list = r.querySelector(".da-rise"), feed = r.querySelector(".da-feed"), kpi = k => r.querySelector(`[data-kpi="${k}"]`);
    const rows = $$("li", list).map(n => ({ n, v: +n.dataset.v })), places = $$("tbody tr", r).map(n => ({ n, imp: +n.dataset.imp, cpm: +n.dataset.cpm }));
    let asked = +kpi("asked").dataset.v, clicks = +kpi("clicks").dataset.v;
    const rand = n => Math.floor(Math.random() * n);
    for (let i = 0; ; i++) {
        await nap(1900);
        // a new question arrives
        const [q, s] = FEED[i % FEED.length], li = el("li"); li.append(el("b", "", q), el("span", "", s));
        feed.prepend(li); while (feed.children.length > 5) feed.lastChild.remove();
        [...feed.children].forEach(n => n.animate([{ transform: "translateY(-66px)", opacity: n === li ? 0 : 1 }, { transform: "none", opacity: 1 }], { duration: 500, easing: "cubic-bezier(.2,.7,.2,1)" }));
        asked += 1 + rand(3); kpi("asked").textContent = num(asked);
        if (i % 2) { clicks += 1; kpi("clicks").textContent = num(clicks); }
        await nap(500);
        // the rising questions grow and change places
        const up = rows[(i * 3 + 2) % rows.length]; up.v += 40 + rand(30);
        const was = new Map(rows.map(x => [x.n, x.n.offsetTop])), top = Math.max(...rows.map(x => x.v));
        rows.slice().sort((a, b) => b.v - a.v).forEach(x => { list.append(x.n); x.n.querySelector("i").style.transform = `scaleX(${x.v / top})`; x.n.querySelector("em").textContent = num(x.v); });
        rows.forEach(({ n }) => { const d = was.get(n) - n.offsetTop; if (d) n.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" }); });
        // and the answer pages earn
        places.forEach(p => { p.imp += 2 + rand(6); p.n.children[1].textContent = num(p.imp); p.n.children[3].textContent = eur(p.imp * p.cpm / 1000); });
    }
});
label();
