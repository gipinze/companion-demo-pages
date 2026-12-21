// Neuwo Companion live demo, share version. This page DRAWS the card itself (it is not the Neuwo SDK): no network, no
// service worker, no frames. The demo texts come from the local builder's demo data (public/site, public/mock/tram.js).
// MUST values: must.js is an unchanged copy of the Companion dashboard's file; the settings object below follows
// public/lib/config.js (dashSettings + mustOf).
import { mustRows } from "./must.js?v=20261221";

const $ = id => document.getElementById(id);
function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v == null || v === false) return;
        if (k === "text") n.textContent = v;
        else if (k === "icon") n.insertAdjacentHTML("afterbegin", ICON[v]); // fixed icons only, never data
        else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? "" : v);
    });
    kids.flat().forEach(k => k != null && k !== false && n.append(k));
    return n;
}
const svg = (p, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${p}</svg>`;
const ICON = {
    spark: '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path class="s1" d="M10 2l1.9 5.6 5.6 1.9-5.6 1.9L10 17l-1.9-5.6L2.5 9.5l5.6-1.9z"/><path class="s2" d="M18.5 13l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    send: svg('<path class="f" d="M3 11.5 21 3l-8.5 18-2-7.5z"/>'),
    plane: svg('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    dots: svg('<circle class="f" cx="12" cy="5" r="1.7"/><circle class="f" cx="12" cy="12" r="1.7"/><circle class="f" cx="12" cy="19" r="1.7"/>'),
    expand: svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>'),
    shrink: svg('<path d="M4 14h6v6M10 14l-7 7M20 10h-6V4M14 10l7-7"/>'),
    play: svg('<path class="f" d="M8 5v14l11-7z"/>'),
    pause: svg('<path class="f" d="M7 5h4v14H7zM13 5h4v14h-4z"/>'),
    chev: svg('<path d="M6 9l6 6 6-6"/>'),
    person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
    org: svg('<path d="M4 21V5l8-2v18M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>'),
    place: svg('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    up: svg('<path d="M6 15l6-6 6 6"/>'),
    grip: svg('<circle class="f" cx="9" cy="6" r="1.6"/><circle class="f" cx="15" cy="6" r="1.6"/><circle class="f" cx="9" cy="12" r="1.6"/><circle class="f" cx="15" cy="12" r="1.6"/><circle class="f" cx="9" cy="18" r="1.6"/><circle class="f" cx="15" cy="18" r="1.6"/>'),
    down: svg('<path d="M6 9l6 6 6-6"/>')
};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- the demo data (from public/site/content/tram-line-4-reopens.json and public/mock/tram.js) ---------------- */
const ART = {
    summary: ["Tram Line 4 between Eastgate and the Harbour Quarter reopened on Monday after an eleven-month closure. It came in three weeks early and 2.1 million marks under budget.",
        "The line now has quieter track, level platforms and more frequent trams, while fares stay the same."],
    points: ["Reopened three weeks ahead of schedule", "Final cost 38.2 million marks, 2.1 million under budget", "Trams every six minutes at peak and fares unchanged"],
    questions: [
        { q: "When did Line 4 reopen?", a: "It reopened on Monday, three weeks ahead of the schedule set by Marlowe Bay Transit.", quote: "Tram Line 4 reopened on Monday, three weeks ahead of the schedule set by Marlowe Bay Transit." },
        { q: "Did the project stay within budget?", a: "Yes, the final bill was 38.2 million marks, which is 2.1 million under the approved budget.", quote: "The final bill came to 38.2 million marks, which is 2.1 million under the approved budget." },
        { q: "Is the new track quieter?", a: "Yes, engineers measured a drop of about a third in noise at the kerb during test runs.", quote: "Engineers measured a drop of about a third in noise at the kerb during test runs." },
        { q: "Are the stops easier to board?", a: "Yes, every stop now has a raised platform level with the tram floor.", quote: "Every stop now has a raised platform that sits level with the tram floor." }
    ],
    faq: [
        { k: ["budget", "bill", "million", "money", "cost", "saving"], a: "The final bill came to 38.2 million marks, which is 2.1 million under the approved budget.", quote: "The final bill came to 38.2 million marks, which is 2.1 million under the approved budget." },
        { k: ["fare", "ticket", "price", "pass"], a: "A single ticket still costs 2.40 marks and the day pass stays at 6 marks.", quote: "A single ticket still costs 2.40 marks and the day pass stays at 6 marks" },
        { k: ["frequency", "often", "timetable", "peak", "minutes"], a: "The new timetable adds a tram every six minutes at peak times instead of every eight.", quote: "The new timetable adds a tram every six minutes at peak times instead of every eight." },
        { k: ["junction", "hardest", "customs", "night"], a: "The two rebuilt junctions were the hardest part of the project, with night-time work at Customs Square.", quote: "The two rebuilt junctions were the hardest part of the project." },
        { k: ["poles", "wires", "complain", "objection"], a: "Some residents think the overhead wires look heavy, and officials will meet them in January.", quote: "Transit officials said the poles follow a standard grey finish" }
    ]
};
// language of each translation (for the page's lang attribute: voice, fonts, line breaks); Arabic reads right to left
const LANG = { "Español": "es", "Português": "pt", "Suomi": "fi", "Français": "fr", "Italiano": "it", "Deutsch": "de", "Nederlands": "nl", "Svenska": "sv", "Polski": "pl", "Română": "ro", "Ελληνικά": "el", "Türkçe": "tr",
    "Українська": "uk", "العربية": "ar", "हिन्दी": "hi", "Bahasa Indonesia": "id", "Tiếng Việt": "vi", "ไทย": "th", "日本語": "ja", "한국어": "ko", "中文": "zh-Hans" };
const TRAM = {
    facts: ["Tram Line 4 reopened on Monday, three weeks ahead of schedule.", "The final bill came to 38.2 million marks, 2.1 million under the approved budget.", "Every stop now has a raised platform level with the tram floor.",
        "Engineers measured a drop of about a third in noise at the kerb.", "The new timetable adds a tram every six minutes at peak times, and fares have not changed."],
    simple: ["Tram Line 4 is running again. It reopened three weeks early, and the final bill was under the budget.", "The new track is quieter, every stop has a level platform, and a single ticket still costs the same."],
    tr: {
        "Español": ["La línea 4 del tranvía entre Eastgate y el Harbour Quarter reabrió el lunes después de un cierre de once meses. Llegó tres semanas antes de lo previsto y 2,1 millones de marcos por debajo del presupuesto.", "La línea tiene ahora una vía más silenciosa, andenes a nivel y tranvías más frecuentes, mientras que las tarifas siguen igual."],
        "Português": ["A linha 4 do bonde entre Eastgate e o Harbour Quarter reabriu na segunda-feira, depois de onze meses fechada. Ficou pronta três semanas antes do previsto e 2,1 milhões de marcos abaixo do orçamento.", "A linha agora tem trilhos mais silenciosos, plataformas niveladas e bondes mais frequentes, e as tarifas continuam as mesmas."],
        "Suomi": ["Raitiolinja 4 Eastgaten ja Harbour Quarterin välillä avattiin uudelleen maanantaina yhdentoista kuukauden tauon jälkeen. Se valmistui kolme viikkoa etuajassa ja 2,1 miljoonaa markkaa alle budjetin.", "Linjalla on nyt hiljaisempi rata, tasoiset laiturit ja tiheämmät vuorot, ja hinnat pysyvät ennallaan."],
        "Français": ["La ligne 4 du tramway entre Eastgate et le Harbour Quarter a rouvert lundi après onze mois de fermeture. Elle a été livrée trois semaines en avance et 2,1 millions de marks sous le budget.", "La ligne a désormais une voie plus silencieuse, des quais de plain-pied et des tramways plus fréquents, et les tarifs ne changent pas."],
        "Italiano": ["La linea 4 del tram tra Eastgate e l'Harbour Quarter ha riaperto lunedì dopo undici mesi di chiusura. È arrivata con tre settimane di anticipo e 2,1 milioni di marchi sotto il budget.", "La linea ha ora binari più silenziosi, banchine a livello e tram più frequenti, mentre le tariffe restano invariate."],
        "Deutsch": ["Die Straßenbahnlinie 4 zwischen Eastgate und dem Harbour Quarter fährt seit Montag wieder, nach elf Monaten Sperrung. Sie wurde drei Wochen früher fertig als geplant und blieb 2,1 Millionen Mark unter dem Budget.", "Die Strecke hat jetzt leisere Gleise, stufenlose Bahnsteige und einen dichteren Takt, und die Fahrpreise bleiben gleich."],
        "Nederlands": ["Tramlijn 4 tussen Eastgate en het Harbour Quarter is maandag weer opengegaan, na een sluiting van elf maanden. De lijn was drie weken eerder klaar dan gepland en bleef 2,1 miljoen mark onder het budget.", "De lijn heeft nu stiller spoor, gelijkvloerse haltes en vaker een tram, en de tarieven blijven gelijk."],
        "Svenska": ["Spårvagnslinje 4 mellan Eastgate och Harbour Quarter öppnade igen i måndags efter elva månaders stängning. Den blev klar tre veckor före tidsplanen och 2,1 miljoner mark under budget.", "Linjen har nu tystare spår, hållplatser i nivå med golvet och tätare turer, och biljettpriserna är oförändrade."],
        "Polski": ["Linia tramwajowa nr 4 między Eastgate a Harbour Quarter została ponownie otwarta w poniedziałek po jedenastu miesiącach przerwy. Prace zakończono trzy tygodnie przed terminem i 2,1 miliona marek poniżej budżetu.", "Linia ma teraz cichsze torowisko, perony na poziomie podłogi i częstsze kursy, a ceny biletów się nie zmieniają."],
        "Română": ["Linia 4 de tramvai dintre Eastgate și Harbour Quarter s-a redeschis luni, după unsprezece luni de închidere. A fost gata cu trei săptămâni mai devreme și cu 2,1 milioane de mărci sub buget.", "Linia are acum o cale de rulare mai silențioasă, peroane la nivelul podelei și tramvaie mai dese, iar tarifele rămân aceleași."],
        "Ελληνικά": ["Η γραμμή 4 του τραμ μεταξύ Eastgate και Harbour Quarter άνοιξε ξανά τη Δευτέρα, έπειτα από έντεκα μήνες διακοπής. Ολοκληρώθηκε τρεις εβδομάδες νωρίτερα και με κόστος 2,1 εκατομμύρια μάρκα κάτω από τον προϋπολογισμό.", "Η γραμμή έχει πλέον πιο αθόρυβες ράγες, αποβάθρες στο ύψος του δαπέδου και πιο συχνά δρομολόγια, ενώ οι τιμές των εισιτηρίων μένουν ίδιες."],
        "Türkçe": ["Eastgate ile Harbour Quarter arasındaki 4 numaralı tramvay hattı, on bir aylık aranın ardından pazartesi günü yeniden açıldı. Hat, planlanandan üç hafta erken ve bütçenin 2,1 milyon mark altında tamamlandı.", "Hatta artık daha sessiz raylar, tramvay zeminiyle aynı seviyede duraklar ve daha sık seferler var; bilet fiyatları ise değişmedi."],
        "Українська": ["Трамвайна лінія 4 між Eastgate і Harbour Quarter знову відкрилася в понеділок після одинадцяти місяців перерви. Роботи завершили на три тижні раніше і на 2,1 мільйона марок дешевше, ніж передбачав бюджет.", "Тепер на лінії тихіші колії, платформи на рівні підлоги трамвая й частіші рейси, а ціни на квитки не змінилися."],
        "العربية": ["أُعيد افتتاح خط الترام رقم 4 بين Eastgate و Harbour Quarter يوم الاثنين بعد إغلاق دام أحد عشر شهرًا. وقد اكتمل العمل قبل الموعد المحدد بثلاثة أسابيع وبتكلفة أقل من الميزانية بمقدار 2.1 مليون مارك.", "أصبحت قضبان الخط أكثر هدوءًا، والأرصفة بمستوى أرضية الترام، والرحلات أكثر تواترًا، بينما بقيت أسعار التذاكر كما هي."],
        "हिन्दी": ["Eastgate और Harbour Quarter के बीच ट्राम लाइन 4 ग्यारह महीने बंद रहने के बाद सोमवार को फिर से खुल गई। काम तय समय से तीन हफ़्ते पहले और बजट से 21 लाख मार्क कम में पूरा हुआ।", "अब इस लाइन पर पटरी से कम शोर होता है, प्लेटफ़ॉर्म ट्राम के फ़र्श के बराबर हैं और ट्राम ज़्यादा बार चलती हैं, जबकि किराया पहले जैसा ही है।"],
        "Bahasa Indonesia": ["Trem Jalur 4 antara Eastgate dan Harbour Quarter kembali dibuka pada hari Senin setelah ditutup selama sebelas bulan. Proyek ini selesai tiga minggu lebih awal dan 2,1 juta mark di bawah anggaran.", "Jalur ini kini memiliki rel yang lebih senyap, peron yang sejajar dengan lantai trem, dan jadwal yang lebih sering, sementara tarifnya tetap sama."],
        "Tiếng Việt": ["Tuyến xe điện số 4 giữa Eastgate và Harbour Quarter đã mở cửa trở lại vào thứ Hai sau mười một tháng đóng cửa. Công trình hoàn thành sớm ba tuần và thấp hơn ngân sách 2,1 triệu mark.", "Tuyến này hiện có đường ray êm hơn, sân ga ngang bằng sàn xe và nhiều chuyến hơn, trong khi giá vé vẫn giữ nguyên."],
        "ไทย": ["รถรางสาย 4 ระหว่าง Eastgate กับ Harbour Quarter กลับมาเปิดให้บริการเมื่อวันจันทร์ หลังปิดไปสิบเอ็ดเดือน โครงการเสร็จเร็วกว่ากำหนดสามสัปดาห์ และใช้เงินต่ำกว่างบประมาณ 2.1 ล้านมาร์ก", "ตอนนี้รางเงียบขึ้น ชานชาลาอยู่ระดับเดียวกับพื้นรถ และมีรถวิ่งถี่ขึ้น ส่วนค่าโดยสารยังเท่าเดิม"],
        "日本語": ["EastgateとHarbour Quarterを結ぶ路面電車4号線が、11か月の運休を経て月曜日に運行を再開しました。工事は予定より3週間早く終わり、費用は予算を210万マルク下回りました。", "線路は以前より静かになり、ホームは電車の床と同じ高さになりました。本数も増えましたが、運賃は変わりません。"],
        "한국어": ["Eastgate와 Harbour Quarter를 잇는 트램 4호선이 11개월간의 운행 중단을 마치고 월요일에 다시 문을 열었습니다. 공사는 예정보다 3주 일찍 끝났고, 비용은 예산보다 210만 마르크 적게 들었습니다.", "이제 선로는 더 조용해졌고 승강장은 트램 바닥과 높이가 같으며 운행 횟수도 늘었지만, 요금은 그대로입니다."],
        "中文": ["连接 Eastgate 与 Harbour Quarter 的有轨电车 4 号线在停运十一个月后，于周一重新开通。工程比计划提前三周完成，费用比预算少 210 万马克。", "如今线路的轨道更安静，站台与车厢地板齐平，班次也更密，而票价保持不变。"]
    },
    who: [["Ines Vaarma", "person", "Transit director; she said the saving came mostly from reusing the original granite kerbs."], ["Marlowe Bay Transit", "org", "Runs the tram network and published weekly progress notes during the closure."],
        ["Customs Square", "place", "One of the two rebuilt junctions; crews worked there only between midnight and five in the morning."], ["Tomas Rhee", "person", "Site manager; the team practised each night's work on a mock-up in the depot first."],
        ["Mill Street", "place", "Residents complained about the rattle for years; shop owners saw foot traffic thin out."], ["Piet Halloran", "person", "Councillor who wants the same approach for the planned extension of Line 2 to University Hill."]],
    quiz: [
        { q: "How much earlier than planned did Line 4 reopen?", a: ["One week", "Three weeks", "Two months", "On the planned day"], right: 1, why: "Tram Line 4 reopened on Monday, three weeks ahead of the schedule set by Marlowe Bay Transit." },
        { q: "What was the final bill?", a: ["38.2 million marks", "41 million marks", "14 million marks", "2.4 million marks"], right: 0, why: "The final bill came to 38.2 million marks, which is 2.1 million under the approved budget." },
        { q: "How often do trams run at peak times now?", a: ["Every eight minutes", "Every ten minutes", "Every six minutes", "Every two minutes"], right: 2, why: "The new timetable adds a tram every six minutes at peak times instead of every eight." }
    ],
    products: [["Line 4 reopening poster (demo product)", "24.90", "Affiliate", "Poster", 215], ["Bay Card holder (demo product)", "9.50", "Sponsored", "Card holder", 160],
        ["Marlowe Bay tram map (demo product)", "6.00", "Affiliate", "Tram map", 35], ["Commuter rain cape (demo product)", "29.00", "Sponsored", "Rain cape", 290]],
    poll: { q: "Will you ride the reopened Line 4 this month?", a: ["Yes, most days", "Now and then", "No"], counts: [128, 61, 23] },
    sponsor: { who: "Bayside Bike Share (demo sponsor)", q: "Can I take a shared bike to the next tram stop?", a: "Demo sponsor copy: Bayside Bike Share docks sit next to every Line 4 stop, and the first 30 minutes are free with a Bay Card. (A fictional sponsor for this demo.)",
        faq: [["Where are the bike docks?", "Demo sponsor copy: next to every Line 4 stop, including Eastgate Market and Customs Square."], ["How much does a ride cost?", "Demo sponsor copy: the first 30 minutes are free with a Bay Card, then 1 mark per 30 minutes."], ["Can I return the bike anywhere?", "Demo sponsor copy: return it to any dock in Marlowe Bay."]] },
    timeline: [["12 Jan", "Tram Line 4 closes for an eleven-month rebuild"], ["18 Mar", "Line 4 rails arrive in a single large order"], ["20 Sep", "Riders tour the depot as the Line 4 rebuild nears its end"], ["24 Nov", "Line 4 to reopen three weeks early, Transit says"], ["7 Dec", "Tram Line 4 reopens early and under budget (this article)"]],
    also: [["Line 4 to reopen three weeks early, Transit says", 170, "th-blue-tram"], ["Night crews race to finish the Customs Square junction", 200, "th-roadworks"], ["Grass track planned for the Saltmarsh curve after a residents' petition", 30, "th-green-track"], ["Mill Street traders count the cost of eleven quiet months", 260, "th-tram-street"]],
    video: "Tram Line 4 reopens: riding the new line on the first morning (demo clip)",
    // patches 255-261: each value below is written in the article
    numbers: [["Minutes between trams at peak times", [["Before", 8, "8"], ["Now", 6, "6"]]], ["Fares, in marks (unchanged)", [["Single ticket", 2.4, "2.40"], ["Day pass", 6, "6"]]]],
    terms: [["Level boarding", "A platform at the same height as the tram floor, so wheelchairs, prams and heavy shopping roll straight on."],
        ["Rubber-cushioned sleepers", "The beams under the rails rest on rubber, which soaks up vibration: the reason the rattle on Mill Street is gone."],
        ["Overhead wires", "The wires above the track that carry the power to the trams."]],
    dates: [["Jan", "31", "Last day for paper tickets", "The article: accepted until the end of January"]],
    places: [["Eastgate", "One end of Line 4, with a covered stop at Eastgate Market.", 20, 92], ["Mill Street", "Where residents complained about the rattle for years.", 95, 78],
        ["Customs Square", "One of the two rebuilt junctions; crews worked there only at night.", 180, 46], ["Harbour Quarter", "The other end of the line, where a spare tram waits every morning.", 300, 26]]
};
// patches 266-270, demo content: the comments' points are demo comments; the steps are an example how-to (this article is news)
const NEWW = {
    passage: "The final bill came to 38.2 million marks, which is 2.1 million under the approved budget.",
    comments: ["Several readers say Mill Street is much quieter now.", "Readers welcome the level platforms for prams and wheelchairs.", "A few still find the new overhead wires too heavy."],
    steps: ["Hold the Bay Card flat against the reader at the new gate.", "Wait for the green light and the short beep.", "Walk through before the gate closes.", "Tap again at the gate when you leave."]
};
// patches 272-275, 277-280, demo content. The quote and the explanations come from the article; the match, the live blog, the
// return visit and the sources are labelled examples (this article is news with no links, so on a site those widgets stay hidden)
const NEW2 = {
    quote: ["We practised every night's job in the depot first, so the street only saw the final fit.", "Tomas Rhee, site manager"],
    explainEx: "level boarding",
    match: { home: "Harbour City", away: "Marlowe Bay", score: "2 – 1", info: "Full time · City League", goals: ["23' Goal, Ruiz", "58' Goal, Okafor", "81' Goal, Lind"], next: "Next: Marlowe Bay v Northpoint, Saturday" },
    live: ["The first tram left Eastgate at 5.30; about 400 people rode before nine.", "The covered stops at Eastgate Market and Customs Square are open."],
    changed: ["Fares have not changed.", "The old paper tickets will be accepted until the end of January."],
    sources: [["Official documents", [["Marlowe Bay Transit: weekly progress notes", "transit.example"], ["City council: Line 4 budget decision", "council.example"]]],
        ["Studies and data", [["Noise measured at Mill Street during test runs", "data.example"]]],
        ["Social media posts", [["Marlowe Bay Transit: the first tram, on video", "social.example"]]]]
};
// patch 275: the reader's text options, on the article text only (never the card or the ads)
const RC = { size: [["100 %", ""], ["130 %", "rc-130"], ["150 %", "rc-150"]], lines: [["Normal", ""], ["Wide lines", "rc-wide"]], col: [["Site", ""], ["Warm", "rc-warm"], ["Dark", "rc-dark"]] };
function applyComfort() {
    const b = $("body"); if (!b) return;
    const on = S.on.includes("comfort"), r = W.rc || {};
    b.classList.remove("rc-130", "rc-150", "rc-wide", "rc-warm", "rc-dark");
    if (on) [RC.size[r.size || 0][1], RC.lines[r.lines || 0][1], RC.col[r.col || 0][1]].filter(Boolean).forEach(c => b.classList.add(c));
}
// a QR-like picture for the demo (21 x 21, three corner squares): drawn, not a working code
function qrSvg() {
    let r = 7, d = "";
    const fin = (x, y) => `<path d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
        if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
        r = (r * 1103515245 + 12345) & 0x7fffffff;
        if (r % 5 < 2) d += `M${x} ${y}h1v1h-1z`;
    }
    return `<svg viewBox="-2 -2 25 25" aria-hidden="true"><rect x="-2" y="-2" width="25" height="25" fill="#fff"/><g fill="#111">${fin(0, 0)}${fin(14, 0)}${fin(0, 14)}<path d="${d}"/></g></svg>`;
}
// the demo addresses the MUST values name (as text only: nothing here is ever fetched)
const DEMO = { articleFeed: "https://feeds.baycourier.example/articles.json", videoFeed: "https://feeds.baycourier.example/videos.json", sponsorFeed: "https://feeds.baycourier.example/sponsor.json",
    newsletterUrl: "https://news.baycourier.example/subscribe", newsletterPrivacy: "https://www.baycourier.example/privacy", newsletterText: "Get the Courier morning briefing", newsletterList: "morning-briefing",
    poll: { id: "line-4-ride", q: TRAM.poll.q, a: TRAM.poll.a } };

/* ---------------- patch 224: answers from the whole site ---------------- */
// A small fictional index of the Courier's stories: what /v1/explore answers from on a real site (the Neuwo site index).
// Nothing is fetched; the links are the site's own pages and stay on this demo page.
const HOST = "baycourier.example";
const STORIES = [
    { id: "this", here: true, title: "Tram Line 4 reopens early and under budget", section: "Transport", date: "7 Dec", img: "lead-waving-at-tram", path: "/city/transport/tram-line-4-reopens-early",
        text: ["Tram Line 4 reopened on Monday, three weeks ahead of schedule.", "The final bill came to 38.2 million marks, 2.1 million under the approved budget.", "A single ticket still costs 2.40 marks and the day pass stays at 6 marks.",
            "On Mill Street, shop owners saw foot traffic thin out during the closure.", "Councillor Piet Halloran wants the same approach for the planned extension of Line 2 to University Hill."] },
    { id: "line2", title: "Council to vote on Line 2 extension to University Hill", section: "Politics", date: "12 Dec", img: "tram-at-crossing", path: "/city/politics/line-2-university-hill-vote",
        text: ["The council votes on 19 January on extending Line 2 by 3.4 kilometres to University Hill.", "If approved, building would start in 2028 and take about two years.", "Councillor Piet Halloran wants the work done in night shifts, as on Line 4."] },
    { id: "grass", title: "Grass track planned for the Saltmarsh curve after a residents' petition", section: "City", date: "11 Dec", img: "th-green-track", path: "/city/saltmarsh-grass-track",
        text: ["Marlowe Bay Transit will lay grass between the rails on the Saltmarsh curve in April 2027.", "More than 900 residents signed the petition for a quieter, greener track.", "The work will close the Saltmarsh curve for two weekends."] },
    { id: "mill", title: "Mill Street traders count the cost of eleven quiet months", section: "Business", date: "9 Dec", img: "th-tram-street", path: "/business/mill-street-traders-closure",
        text: ["Mill Street shop owners said foot traffic fell by about a quarter while Line 4 was closed.", "The council paid 140 small businesses a one-off support grant of 1,500 marks.", "Traders expect their customers back now that trams stop outside again."] },
    { id: "fares", title: "Bay Card fares stay frozen through 2027", section: "Transport", date: "3 Dec", img: "shops-along-route", path: "/city/transport/bay-card-fares-frozen-2027",
        text: ["A single ticket stays at 2.40 marks and the day pass at 6 marks until the end of 2027.", "Marlowe Bay Transit said higher ridership pays for the freeze.", "Students and riders over 65 keep their half-price Bay Card."] },
    { id: "early", title: "Line 4 to reopen three weeks early, Transit says", section: "Transport", date: "24 Nov", img: "th-blue-tram", path: "/city/transport/line-4-reopen-early",
        text: ["Marlowe Bay Transit said Line 4 would reopen on 7 December, three weeks ahead of plan.", "Test runs with empty trams started on 1 December.", "Drivers trained on the new level platforms over two weekends."] },
    { id: "junction", title: "Night crews race to finish the Customs Square junction", section: "Transport", date: "2 Nov", img: "th-roadworks", path: "/city/transport/customs-square-night-crews",
        text: ["Crews at Customs Square worked only between midnight and five in the morning to keep daytime traffic moving.", "Each night's work was practised first on a mock-up in the depot, site manager Tomas Rhee said.", "The junction was the last part of Line 4 to get new rails."] },
    { id: "platforms", title: "Level boarding: how the new tram platforms work", section: "Explainer", date: "14 Oct", img: "level-platform", path: "/explainers/level-boarding-tram-platforms",
        text: ["Each new platform sits level with the tram floor, so wheelchairs and prams roll straight on.", "The platforms are 32 centimetres high and 45 metres long.", "Line 2 and Line 6 get the same platforms by 2029."] }
];
const story = id => STORIES.find(x => x.id === id);
const SITE_TRY = "What else is changing on the tram network?";
// the questions the demo answers from several stories (a real site: any question, answered by the service)
const SITE_Q = [
    { q: SITE_TRY, s: [["The council votes on 19 January on extending Line 2 to University Hill; building would start in 2028.", ["line2"]],
            ["Grass will be laid between the rails on the Saltmarsh curve in April 2027, after a residents' petition.", ["grass"]],
            ["Fares stay frozen through 2027: a single ticket is still 2.40 marks.", ["fares", "this"]],
            ["Line 2 and Line 6 get the same level platforms as Line 4 by 2029.", ["platforms"]]],
        deeper: [["line2", "Latest"], ["platforms", "Background"], ["mill", "Context"]], follow: ["When will Line 2 reach University Hill?", "How did Mill Street businesses cope with the closure?", "Will the Saltmarsh curve close?"] },
    { q: "When will Line 2 reach University Hill?", s: [["The council votes on 19 January on the 3.4-kilometre extension to University Hill.", ["line2"]],
            ["If it is approved, building would start in 2028 and take about two years.", ["line2"]],
            ["Councillor Piet Halloran wants it built in night shifts, the way Line 4 was.", ["line2", "this"]]],
        deeper: [["junction", "Background"], ["platforms", "Context"]], follow: ["What else is changing on the tram network?", "Will the Saltmarsh curve close?"] },
    { q: "How did Mill Street businesses cope with the closure?", s: [["Foot traffic on Mill Street fell by about a quarter while Line 4 was closed.", ["mill", "this"]],
            ["The council paid 140 small businesses a one-off grant of 1,500 marks.", ["mill"]],
            ["Traders expect their customers back now that the trams stop outside again.", ["mill"]]],
        deeper: [["fares", "Latest"], ["junction", "Background"]], follow: ["What else is changing on the tram network?", "When will Line 2 reach University Hill?"] },
    { q: "Will the Saltmarsh curve close?", s: [["Yes, for two weekends in April 2027, while grass is laid between the rails.", ["grass"]],
            ["More than 900 residents signed the petition for a quieter, greener track.", ["grass"]]],
        deeper: [["platforms", "Context"], ["line2", "Latest"]], follow: ["What else is changing on the tram network?", "When will Line 2 reach University Hill?"] }
];
const GAP = "The Bay Courier has not covered that yet, so there is no answer from the site. Try one of the questions below.";
// the answer object the view draws: sources numbered in the order they are first cited
function siteAnswer(lines, deeper, follow, from) {
    const order = [];
    lines.forEach(([, ids]) => ids.forEach(id => { if (!order.includes(id)) order.push(id); }));
    const num = id => order.indexOf(id) + 1;
    return { site: true, from, sources: order.map((id, i) => ({ n: i + 1, ...story(id) })), lines: lines.map(([t, ids]) => ({ t, src: ids.map(num) })),
        deeper: deeper.filter(([id]) => !order.includes(id)).slice(0, 4).map(([id, why]) => ({ why, ...story(id) })), follow: follow.slice(0, 3) };
}
// /v1/explore in the demo: the known questions first, then the best-matching sentences across all stories; nothing = an honest gap
function explore(q, from) {
    const known = SITE_Q.find(x => norm(x.q) === norm(q));
    if (known) return siteAnswer(known.s, known.deeper, known.follow, from);
    const qw = new Set(words(q));
    const hits = STORIES.flatMap(st => st.text.map(t => ({ t, id: st.id, n: new Set(words(t).filter(w => qw.has(w))).size }))).filter(h => h.n >= 1).sort((a, b) => b.n - a.n);
    if (!hits.length || hits[0].n < Math.min(2, qw.size)) return { site: true, from, gap: true, follow: SITE_Q.slice(0, 3).map(x => x.q) };
    const best = hits.filter(h => h.n >= Math.max(1, hits[0].n - 1)).slice(0, 3);
    const deeper = STORIES.filter(st => !best.some(h => h.id === st.id) && st.text.some(t => words(t).some(w => qw.has(w)))).map(st => [st.id, "Related"]);
    return siteAnswer(best.map(h => [h.t, [h.id]]), deeper, SITE_Q.map(x => x.q), from);
}
// what the card answers with, by ui.aianswer.scope: article (today), auto (the article first, then the site), site
function answerNow(q) {
    if (S.scope === "article") return answerFor(q);
    const a = answerFor(q), known = SITE_Q.some(x => norm(x.q) === norm(q));
    if (S.scope === "auto") return a.quote && !known ? a : explore(q, "From the whole site");
    if (a.quote && !a.loose && !known) { // site scope (a one-word match is not enough: the site search decides), answered by this article: it is the first source; other stories to read deeper
        const qw = new Set(words(q));
        const more = STORIES.filter(st => !st.here && st.text.some(t => words(t).some(w => qw.has(w)))).map(st => [st.id, "Related"]);
        return Object.assign(siteAnswer([[a.a, ["this"]]], more.length ? more : [["early", "Background"], ["fares", "Latest"]], SITE_Q.map(x => x.q)), { quote: a.quote });
    }
    return explore(q);
}

/* ---------------- sections, modes, state ---------------- */
const SEC = [
    ["listen", "Listen to this article", "A strip that reads the article aloud"], ["summary", "AI summary", "Two lines, then Full summary"], ["facts", "Key facts", "3-5 bullets from the article"],
    ["who", "Who and what", "Chips for the people, places and organisations"], ["simple", "Explain simply / Translate", "Easy words, or any language"], ["poll", "Reader poll", "The publisher's own question"],
    ["quiz", "Quiz", "3 questions on the article, then a score"], ["timeline", "Timeline", "Earlier articles on the story"], ["sponsor", "Sponsored question", "An advertiser's approved question and FAQ"],
    ["shop", "Shop the article", "Up to 4 labelled product cards"], ["video", "Related video", "A clip from the site's own video feed"], ["newsletter", "Newsletter sign-up", "The publisher's sign-up form"],
    ["also", "You might also like", "More articles from the site"], ["questions", "Suggested questions", "2-3 questions the article answers"], ["ask", "Ask box", "The reader types any question (always last)"],
    // patches 255-261 (built, not live yet): after "ask" here only so the share-link letters of older links stay the same; the card keeps ask last
    ["follow", "Follow this story", "Next visit, the card opens with what's new", 1], ["saved", "Save for later", "A reading list on the reader's device", 1],
    ["share", "Share this answer", "A Share button under each answer", 1], ["numbers", "By the numbers", "The article's figures as small charts", 1],
    ["terms", "Explain this term", "Hard words explained in one tap", 1], ["calendar", "Add to calendar", "Dates from the article, to the calendar", 1],
    ["places", "Where it happened", "The article's places on a map", 1],
    // patches 266-270 (built, tested in the lab, not live yet); letters 27+ use "_" + a letter in setup links
    ["resume", "Pick up where you left off", "A returning reader jumps back to where they stopped", 1], ["phone", "Continue on your phone", "A QR code of the page at the reader's point", 1],
    ["report", "Report a mistake", "The reader flags a passage to the newsroom", 1], ["comments", "What readers are saying", "Up to 3 points from the comments", 1],
    ["steps", "Step by step", "How-to articles as a checklist", 1],
    // patches 272-275, 277-280 (built, tested in the lab, not live yet): setup-link letters "_a" to "_h"
    ["match", "Match centre", "Score and key moments of a match report", 1], ["readlang", "Read in your language", "The whole article in the reader's language", 1],
    ["quote", "Share a quote", "A picture card of a quote from the article", 1], ["comfort", "Reading comfort", "Text size, spacing and colours for the article", 1],
    ["explain", "Explain my selection", "Select words in the article, tap Explain", 1], ["liveblog", "New since you arrived", "Live blogs: new updates and Catch me up", 1],
    ["changed", "Updated since your last visit", "What changed since the reader's last visit", 1], ["sources", "Sources in this article", "The links the article cites, grouped", 1]
];
const NOT_SECTION = ["share"]; // a switch (ui.aianswer.share), shown under each answer: never a row of the card
const IDS = SEC.map(x => x[0]);
const nameOf = id => SEC.find(x => x[0] === id)[1];
const MODES = [["anchored", "Anchored"], ["inline", "Inline"], ["lightbox", "Lightbox"], ["floating", "Floating"], ["sidebar", "Sidebar"], ["compact", "Compact"], ["anchoredFloat", "Anchored + floating"]];
const PLACES = [["afterSummary", "After the Summary"], ["aboveAsk", "After the Answers"], ["belowAsk", "At the End"]];
const THEMES = ["light", "dark", "auto"];
const WIDTHS = [["phone", "Phone", 390], ["tablet", "Tablet", 768], ["desktop", "Desktop", 0]];
const ACCENT = "#0aa5c3";
// the card's ad: the size is the card node's own ad template (any size it holds; the creative scales down, never up, to the card).
// [id, label, desktop/tablet size(s), phone size]. Double = two 300 x 250 side by side (patch 222 `ui.aianswer.adDouble`): only on an ad
// row of 610 px and up, so phones and the narrow panels keep one (CSS container query on .c-spot).
const CARD_AD = [["300x250", "300 × 250", [[300, 250]], [300, 250]], ["336x280", "336 × 280", [[336, 280]], [300, 250]], ["728x90", "728 × 90", [[728, 90]], [320, 100]],
    ["300x600", "300 × 600", [[300, 600]], [300, 600]], ["double", "Double 300 × 250", [[300, 250], [300, 250]], [300, 250]], ["320x100", "320 × 100", [[320, 100]], [320, 100]]];
const cardAd = s => CARD_AD[s.cardAd] || CARD_AD[0];
// the full-page view's places (patch 218 ui.aianswer.pageAds): [id, name, sizes on desktop / tablet, phone size or null = not on phones]
const PLACE = [["top", "Sticky top", ["728x90", "970x90", "970x250"], "320x50"], ["bottom", "Sticky bottom", ["728x90", "970x90"], "320x50"],
    ["rails", "Skyscraper rails", ["160x600", "120x600", "300x600"], null], ["feed", "Between answers", ["336x280", "300x250", "300x600", "728x90"], "300x250"],
    ["also", "Under You might also like", ["728x90", "300x250", "336x280"], "300x250"]];
const PIDS = PLACE.map(p => p[0]);
const placeOf = id => PLACE.find(p => p[0] === id);
const dims = t => t.split("x").map(Number);
const DEF = { mode: "anchored", order: IDS.filter(id => id !== "ask").concat("ask"), on: ["summary", "simple", "also", "questions", "ask"], helpful: true, ad: true, adPage: true, adPos: "aboveAsk", theme: "light", accent: ACCENT, title: "", width: "desktop",
    cardAd: 0, pg: { top: 0, bottom: 0, rails: 0, feed: 0, also: 0 }, feedEvery: 2, feedMax: 2, scope: "article" };
const SCOPES = ["article", "auto", "site"]; // pg: size index per place, -1 = off
const clone = s => JSON.parse(JSON.stringify(s));
let S = clone(DEF);
const sections = s => s.order.filter(id => s.on.includes(id)); // on, in order; ask is last in `order` always

// share link: #s-<6 digits>-<section letters, upper case = on>-<accent hex>[-<title as utf-8 hex>]
const LET = "abcdefghijklmnopqrstuvwxyz";
// one widget = one letter (upper case = on); widget 27 and on: "_" + a letter (older links never have "_")
const letOf = i => (i < 26 ? LET[i] : "_" + LET[i - 26]);
const toHex = t => Array.from(new TextEncoder().encode(t), b => b.toString(16).padStart(2, "0")).join("");
function encode(s) {
    const d = [MODES.findIndex(m => m[0] === s.mode), +s.ad, PLACES.findIndex(p => p[0] === s.adPos), THEMES.indexOf(s.theme), WIDTHS.findIndex(w => w[0] === s.width), +s.helpful, +s.adPage].join("") + (s.scope && s.scope !== "article" ? SCOPES.indexOf(s.scope) : ""); // 8th digit: patch 224, only when not the default
    const o = s.order.map(id => (s.on.includes(id) ? letOf(IDS.indexOf(id)).toUpperCase() : letOf(IDS.indexOf(id)))).join("");
    // -z<card ad size><size per place, x = off><feed every><feed max>: left out when all are the defaults (older links stay valid)
    const z = `${s.cardAd}${PIDS.map(p => (s.pg[p] < 0 ? "x" : s.pg[p])).join("")}${s.feedEvery}${s.feedMax}`;
    return `s-${d}-${o}-${s.accent.slice(1)}${z === "0000022" ? "" : "-z" + z}${s.title ? "-" + toHex(s.title) : ""}`;
}
function decodeZ(z) {
    const out = { cardAd: 0, pg: clone(DEF.pg), feedEvery: 2, feedMax: 2 };
    if (!z) return out;
    out.cardAd = CARD_AD[+z[0]] ? +z[0] : 0;
    PIDS.forEach((p, i) => { const c = z[1 + i]; out.pg[p] = c === "x" ? -1 : placeOf(p)[2][+c] ? +c : 0; });
    out.feedEvery = Math.min(5, Math.max(1, +z[6])); out.feedMax = Math.min(4, +z[7]);
    return out;
}
function decode(code) {
    const m = /^s-([0-9]{6,8})-((?:_?[a-zA-Z]){1,40})-([0-9a-f]{6})(?:-z([0-9][0-9x]{5}[1-5][0-4]))?(?:-((?:[0-9a-f]{2}){1,240}))?$/.exec(code || "");
    if (!m) return null;
    const d = m[1].split("").map(Number);
    const pick = (list, i, def) => (list[i] ? list[i] : def);
    const order = [], on = [];
    m[2].match(/_?[a-zA-Z]/g).forEach(t => {
        const c = t.slice(-1), id = IDS[LET.indexOf(c.toLowerCase()) + (t.length > 1 ? 26 : 0)];
        if (id && !order.includes(id)) { order.push(id); if (c !== c.toLowerCase()) on.push(id); }
    });
    IDS.forEach(id => { if (!order.includes(id)) order.push(id); });
    order.splice(order.indexOf("ask"), 1);
    order.push("ask");
    let title = "";
    try { if (m[5]) title = new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(m[5].match(/../g).map(h => parseInt(h, 16)))).slice(0, 60); } catch (e) { title = ""; }
    return { mode: pick(MODES, d[0], MODES[0])[0], ad: d[1] === 1, adPos: pick(PLACES, d[2], PLACES[1])[0], theme: THEMES[d[3]] || "light", width: pick(WIDTHS, d[4], WIDTHS[2])[0], helpful: d[5] !== 0, adPage: d[6] !== 0, order, on, accent: "#" + m[3], title, scope: SCOPES[d[7]] || "article", ...decodeZ(m[4]) };
}
const hashCode = () => decodeURIComponent(location.hash.slice(1));
// the address stays clean (no setup code while the visitor plays): a shared link's code is read on arrival, then
// taken off the address; "Get The Settings" gives the link to the current setup when someone wants to share it
function cleanAddress() {
    if (!location.hash) return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* keep it */ }
}
// on the published page this frame's own address is not the page's link (the claude.ai viewer), so give the code there
const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
const shareLink = () => (framed ? "" : location.origin + location.pathname) + "#" + encode(S);

/* ---------------- colours (the same rules as public/lib/card-preview.js: patch 188) ---------------- */
const CT = {
    light: { bg: "#ffffff", text: "#313942", strong: "#202225", muted: "#4e5c6f", line: "rgba(78,92,111,.16)", soft: "#f1f5f9" },
    dark: { bg: "#080d1a", text: "#cbd5e1", strong: "#f1f5f9", muted: "#94a3b8", line: "rgba(148,163,184,.18)", soft: "#131d30" }
};
const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = h => { const c = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const inkOn = h => ["#0b1220", "#ffffff", "#000000"].find(c => contrast(h, c) >= 4.5) || "#000000";
const mix = (h, to, t) => "#" + rgb(h).map((v, i) => Math.round(v + (rgb(to)[i] - v) * t).toString(16).padStart(2, "0")).join("");
function textAccent(a, th) {
    if (a === ACCENT && th !== "dark") return "#016f84";
    const to = th === "dark" ? "#ffffff" : "#000000";
    for (let t = 0; t <= 1.0001; t += 0.05) { const c = mix(a, to, Math.min(1, t)); if (contrast(c, CT[th].bg) >= 4.5) return c; }
    return to;
}
const themeNow = () => (S.theme === "auto" ? (document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light") : S.theme);
function paint(n) {
    const th = themeNow(), t = CT[th];
    n.dataset.cmp = th;
    Object.entries({ bg: t.bg, text: t.text, strong: t.strong, muted: t.muted, line: t.line, soft: t.soft, ac: S.accent, ink: inkOn(S.accent), tx: textAccent(S.accent, th) }).forEach(([k, v]) => n.style.setProperty(`--c-${k}`, v));
    return n;
}
function accentNotes(a) {
    if (a === ACCENT) return [];
    return ["light", "dark"].map(th => [th, contrast(a, CT[th].bg)]).filter(([, c]) => c < 3)
        .map(([th, c]) => `Low contrast on a ${th} card (${c.toFixed(1)}:1; buttons need 3:1). Links use a ${th === "dark" ? "lighter" : "darker"} form of it automatically.`);
}

/* ---------------- answers: prepared questions, then keywords, then the article sentence that matches best ---------------- */
const STOP = new Set("that this with from have were they their which about would there been will also into more than when what being said says over after before other some such these those only most where while very just much many your does could should them then here tell article line tram".split(" "));
const words = s => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length >= 4 && !STOP.has(w)).map(w => w.slice(0, 5));
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const sentences = () => Array.from($("body").querySelectorAll("p")).flatMap(p => p.textContent.split(/(?<=[.!?])\s+(?=[A-Z0-9])/));
function answerFor(q) {
    const ql = norm(q);
    let hit = ART.questions.find(x => norm(x.q) === ql);
    if (!hit) { const f = ART.faq.map(f => ({ f, n: f.k.filter(k => ql.includes(k)).length })).sort((a, b) => b.n - a.n)[0]; if (f.n) hit = f.f; }
    const qw = new Set(words(q));
    if (!hit) { const b = ART.questions.map(x => ({ x, n: words(x.q).filter(w => qw.has(w)).length })).sort((a, b) => b.n - a.n)[0]; if (b.n >= 2) hit = b.x; }
    if (!hit) { const b = sentences().map(s => ({ s, n: new Set(words(s).filter(w => qw.has(w))).size })).sort((a, b) => b.n - a.n)[0]; if (b && b.n >= 1) hit = { a: b.s, quote: b.s, loose: b.n < 2 }; }
    if (!hit) return { a: `The article doesn't say that, sorry. It covers this: ${ART.summary[0]} Try one of the questions below.`, quote: null };
    return { a: hit.a, quote: hit.quote, loose: !!hit.loose };
}

/* ---------------- ui state (not in the link) ---------------- */
const ui = { open: false, full: false, via: "card", thread: [], menu: false, edit: false, pageTile: false, w: { poll: -1, quiz: { i: 0, pick: -1, score: 0 } } };
const W = ui.w;
let toastT = 0;
function toast(t, act) {
    const n = $("toast"); n.textContent = t; n.hidden = false; clearTimeout(toastT);
    if (act) n.append(el("button", { type: "button", class: "toast-b", onclick: () => { n.hidden = true; act[1](); }, text: act[0] }));
    toastT = setTimeout(() => (n.hidden = true), act ? 5200 : 3200);
}
// the demo frame is (mostly) on screen
const frameSeen = () => { const r = $("frame").getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; };
// back to the demo, with the card in view
function toCard() { $("demo").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); setTimeout(() => { const b = cardBox(); viewTo(b.top - 24); }, reduced() ? 0 : 500); }

/* ---------------- the card's parts ---------------- */
// the card's name when the publisher types none: the demo writes it into the settings too (on a site an empty title shows "AI assistant")
const TITLE_DEFAULT = "Neuwo Companion";
const titleText = () => S.title.trim() || TITLE_DEFAULT;
const hd = (...extra) => el("div", { class: "c-hd" }, el("span", { class: "c-sp", icon: "spark" }), el("h3", { class: "c-ttl", "aria-level": "2", text: titleText() }), el("span", { class: "c-hd-b" }, ...extra));
const iconBtn = (icon, label, onclick, k, cls = "") => el("button", { type: "button", class: `c-ib ${cls}`, "aria-label": label, title: label, onclick, "data-k": k, icon });
// a demo creative of any size; it keeps its shape and scales down (never up) to the room it has, as the SDK pins a creative
const SAMPLE = { "300x250": "box", "336x280": "box-large", "300x600": "tall", "160x600": "rail", "120x600": "rail-narrow", "728x90": "wide", "970x90": "wide-xl", "970x250": "wide-big", "320x50": "phone", "320x100": "phone-large" };
const sampleUrl = (w, h) => `img/sample-${SAMPLE[w + "x" + h]}.webp`; // named without sizes: ad blockers hide "ad-728x90"-style files
function pgBox([w, h], cls) {
    return el("div", { class: `pg-box ${cls}`, style: `width:${w}px;aspect-ratio:${w}/${h};background-image:url(${sampleUrl(w, h)})`, role: "img", title: `${w} × ${h}`, "aria-label": `Demo ad, ${w} by ${h}` });
}
// "Edit Ads" (ui.edit): every ad in the frame gets its size menu and Remove; a removed place leaves an "Add" button where it was
function sizeSel(label, opts, value, onpick, k) {
    return el("select", { class: "ed-sel", "aria-label": label, onchange: e => onpick(+e.target.value), "data-k": k }, opts.map((t, i) => el("option", { value: String(i), selected: i === value, text: t })));
}
function editBar(label, opts, value, onpick, onremove, k, phone) {
    return el("div", { class: "ed-bar" }, el("span", { class: "ed-n", text: label }), sizeSel(`${label}: size`, opts, value, onpick, "sz-" + k), phone ? el("span", { class: "ed-ph", text: `phones: ${phone}` }) : null,
        el("button", { type: "button", class: "ed-rm", onclick: onremove, "aria-label": `Remove ${label}`, "data-k": "rm-" + k, text: "Remove" }));
}
const addBtn = (label, onclick, k) => el("button", { type: "button", class: "ed-add", onclick, "data-k": "add-" + k }, el("span", { "aria-hidden": "true", text: "+" }), ` Add ${label}`);
function adRow() {
    const a = cardAd(S);
    const row = el("div", { class: "c-spot" + (a[0] === "double" ? " c-ad2" : ""), "data-size": a[0] }, el("p", { class: "c-adl", text: "Advertisement" }),
        el("div", { class: "spot-d c-adset" }, a[2].map(sz => pgBox(sz, "c-adb"))), el("div", { class: "spot-m c-adset" }, pgBox(a[3], "c-adb")));
    if (ui.edit) row.prepend(editBar("The card's ad", CARD_AD.map(x => x[1]), S.cardAd, v => set({ cardAd: v }), () => set({ ad: false }), "card", a[3].join(" × ")));
    return row;
}
const cardAdAdd = () => (ui.edit && !S.ad ? el("div", { class: "c-spot" }, addBtn("the card's ad", () => set({ ad: true }), "card")) : null);
// the full-page view works as a page of its own: more places and more sizes than the card's one ad. `rail` draws one of the two rails
const adPage = () => S.ad && S.adPage && ui.thread.length > 0;
const placeOn = p => S.pg[p] >= 0;
function slot(p, extra) {
    const [, name, sizes, m] = placeOf(p);
    if (!placeOn(p)) return ui.edit ? el("div", { class: `pg-ad pg-${p} pg-off`, "data-slot": p }, addBtn(name.toLowerCase().replace("you might", "You might"), () => setPlace(p, 0), p)) : document.createTextNode("");
    const d = dims(sizes[S.pg[p]]);
    const n = el("div", { class: `pg-ad pg-${p}${m ? "" : " no-m"}`, "data-slot": p, "data-size": sizes[S.pg[p]] },
        el("p", { class: "c-adl", text: p === "rails" ? "Advertisement" : `Advertisement · ${name}` }), pgBox(d, "pg-d"), m ? pgBox(dims(m), "pg-m") : null, extra || null);
    if (ui.edit) n.prepend(editBar(name, sizes.map(t => t.replace("x", " × ")), S.pg[p], v => setPlace(p, v), () => setPlace(p, -1), p, m ? m.replace("x", " × ") : ""));
    return n;
}
function setPlace(p, v) { set({ pg: Object.assign({}, S.pg, { [p]: v }) }); }
// patch 218 feedAfter: feed ad j (1..max) goes after answer 1 + j * every (answer numbers from 1)
const feedAt = i => placeOn("feed") || ui.edit ? i > 0 && i % S.feedEvery === 0 && i / S.feedEvery <= S.feedMax : false;
const wt = (t, sub) => [el("p", { class: "c-wt", text: t }), sub ? el("p", { class: "c-sub", text: sub }) : null];
const hills = h => `<svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true"><rect width="160" height="100" fill="hsl(${h},45%,86%)"/><circle cx="38" cy="28" r="10" fill="#fff" opacity=".8"/><path d="M0 70q40-30 80-6t80-4v40H0z" fill="hsl(${h + 60},35%,55%)"/><path d="M0 84q50-20 90-8t70-4v28H0z" fill="hsl(${h + 60},35%,42%)"/></svg>`;
const rerender = () => render;

function sec(id) {
    const box = el("div", { class: `c-sec s-${id}`, "data-sec": id });
    const add = box.append.bind(box);
    box.append = (...kids) => add(...kids.flat().filter(k => k != null && k !== false)); // optional parts may be null
    const R = rerender();
    if (id === "listen") {
        const on = W.listen;
        box.append(el("button", { type: "button", class: "c-listen" + (on ? " on" : ""), "aria-pressed": String(!!on), onclick: () => { W.listen = !on; R(); }, "data-k": "listen" },
            el("span", { class: "c-play", icon: on ? "pause" : "play" }), el("span", { text: on ? "Playing the article · demo, no sound" : "Listen to this article · 5 min" }),
            on ? el("span", { class: "c-eq", "aria-hidden": "true" }, el("i"), el("i"), el("i"), el("i")) : null));
    } else if (id === "summary") {
        const open = W.sum;
        box.append(el("div", { class: "c-sum" + (open ? " open" : "") }, ...(open ? ART.summary : [ART.summary[0]]).map(t => el("p", { text: t })), open ? el("ul", {}, ART.points.map(t => el("li", { text: t }))) : null),
            el("button", { type: "button", class: "c-more", "aria-expanded": String(!!open), onclick: () => { W.sum = !open; R(); }, "data-k": "sum" }, open ? "Show less" : "Full summary", el("span", { class: "c-chev" + (open ? " up" : ""), icon: "chev" })));
    } else if (id === "facts") box.append(...wt("Key facts", "In 30 seconds"), el("ul", { class: "c-facts" }, TRAM.facts.map(t => el("li", { text: t }))));
    else if (id === "who") {
        box.append(...wt("Who and what is in this story"), el("div", { class: "c-chips" }, TRAM.who.map(([n, k], i) => el("button", { type: "button", class: "c-chip", "aria-pressed": String(W.who === i), onclick: () => { W.who = W.who === i ? -1 : i; R(); }, "data-k": "who" + i },
            el("span", { class: "c-ci", icon: k }), n))));
        if (W.who >= 0 && TRAM.who[W.who]) box.append(el("p", { class: "c-note" }, el("b", { text: TRAM.who[W.who][0] + ": " }), TRAM.who[W.who][2]));
    } else if (id === "simple") {
        const mode = W.simple;
        box.append(el("div", { class: "c-chips" }, el("button", { type: "button", class: "c-chip", "aria-pressed": String(mode === "simple"), onclick: () => { W.simple = mode === "simple" ? null : "simple"; R(); }, "data-k": "simple" }, "Explain simply"),
            el("button", { type: "button", class: "c-chip", "aria-pressed": String(!!mode && mode !== "simple"), onclick: () => { W.simple = mode && mode !== "simple" ? null : "pick"; R(); }, "data-k": "tr" }, "Translate")));
        if (mode === "simple") box.append(el("div", { class: "c-note" }, TRAM.simple.map(t => el("p", { text: t }))));
        const lang = l => el("button", { type: "button", class: "c-chip c-sm", lang: LANG[l], "aria-pressed": String(mode === l), onclick: () => { W.simple = l; R(); }, "data-k": "l" + l, text: l });
        if (mode === "pick") box.append(el("div", { class: "c-chips c-langs", role: "group", "aria-label": "Language" }, Object.keys(TRAM.tr).map(lang)),
            el("p", { class: "c-lnote", text: `${Object.keys(TRAM.tr).length} examples in this demo. The live card translates into any language.` }));
        // one picked: its chip and a way back to the list, so the translation stays in view
        if (TRAM.tr[mode]) box.append(el("div", { class: "c-chips c-langs", role: "group", "aria-label": "Language" }, [lang(mode), el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.simple = "pick"; R(); }, "data-k": "lmore", text: "Other languages" })]),
            el("div", { class: "c-note", lang: LANG[mode], dir: LANG[mode] === "ar" ? "rtl" : "ltr" }, TRAM.tr[mode].map(t => el("p", { text: t }))));
    } else if (id === "poll") {
        const p = TRAM.poll, v = W.poll;
        box.append(el("p", { class: "c-eye", text: "Reader poll" }), el("p", { class: "c-pq", text: p.q }));
        const counts = p.counts.map((c, i) => c + (i === v ? 1 : 0)), total = counts.reduce((a, b) => a + b, 0);
        box.append(...p.a.map((t, i) => v < 0 ? el("button", { type: "button", class: "c-opt", onclick: () => { W.poll = i; R(); }, "data-k": "poll" + i, text: t })
            : el("div", { class: "c-bar" + (i === v ? " mine" : "") }, el("i", { style: `width:${Math.round(counts[i] / total * 100)}%` }), el("span", { text: t }), el("b", { text: `${Math.round(counts[i] / total * 100)} %` }))));
        if (v >= 0) box.append(el("p", { class: "c-sub", text: `${total} votes (demo counts). Thanks for voting.` }));
    } else if (id === "quiz") {
        const z = W.quiz, item = TRAM.quiz[z.i];
        box.append(...wt("Quiz", item ? `Question ${z.i + 1} of ${TRAM.quiz.length}` : "Done"));
        if (!item) box.append(el("p", { class: "c-pq", text: `You got ${z.score} of ${TRAM.quiz.length} right.` }), el("button", { type: "button", class: "c-btn", onclick: () => { W.quiz = { i: 0, pick: -1, score: 0 }; R(); }, "data-k": "qz-again", text: "Try Again" }));
        else {
            box.append(el("p", { class: "c-pq", text: item.q }), ...item.a.map((t, i) => el("button", { type: "button", class: "c-opt" + (z.pick >= 0 && i === item.right ? " ok" : "") + (z.pick === i && i !== item.right ? " no" : ""), disabled: z.pick >= 0 && i !== z.pick && i !== item.right,
                onclick: () => { if (z.pick >= 0) return; z.pick = i; if (i === item.right) z.score++; R(); }, "data-k": "qz" + i }, t, z.pick >= 0 && i === item.right ? " ✓" : "", z.pick === i && i !== item.right ? " ✗" : "")));
            if (z.pick >= 0) box.append(el("p", { class: "c-note", text: (z.pick === item.right ? "Right. " : "Not quite. ") + item.why }), el("button", { type: "button", class: "c-btn", onclick: () => { z.i++; z.pick = -1; R(); }, "data-k": "qz-next", text: z.i + 1 < TRAM.quiz.length ? "Next Question" : "See My Score" }));
        }
    } else if (id === "timeline") box.append(...wt("How this story developed", "Earlier articles, oldest first"), el("ol", { class: "c-tl" }, TRAM.timeline.map(([d, t], i) => el("li", { class: i === TRAM.timeline.length - 1 ? "now" : "" }, el("span", { class: "c-d", text: d }), el("span", { text: t })))));
    else if (id === "sponsor") {
        const sp = TRAM.sponsor;
        box.append(el("p", { class: "c-eye", text: `Sponsored · ${sp.who}` }),
            el("button", { type: "button", class: "c-q c-q-sp", "aria-expanded": String(!!W.sp), onclick: () => { W.sp = !W.sp; R(); }, "data-k": "sp" }, el("span", { text: sp.q }), el("span", { class: "c-qi", icon: "plane" })));
        if (W.sp) box.append(el("p", { class: "c-note", text: sp.a }), el("div", { class: "c-chips" }, sp.faq.map(([q], i) => el("button", { type: "button", class: "c-chip c-sm", "aria-pressed": String(W.spf === i), onclick: () => { W.spf = i; R(); }, "data-k": "spf" + i, text: q }))),
            W.spf >= 0 ? el("p", { class: "c-note", text: sp.faq[W.spf][1] }) : null, el("button", { type: "button", class: "c-btn", onclick: () => toast("Demo: the sponsor's offer is not linked."), text: "See the Demo Offer" }));
    } else if (id === "shop") box.append(...wt("Shop the article"), el("div", { class: "c-row c-shop" }, TRAM.products.map(([n, p, lab, short, h]) => el("div", { class: "c-pc" },
        el("div", { class: "c-pimg", style: `--h:${h}` }, el("span", { class: "c-dm", text: "Demo" }), el("span", { class: "c-pl", text: short })),
        el("p", { class: "c-lab", text: lab }), el("p", { class: "c-pn", text: n }), el("p", { class: "c-pp", text: `${p} EUR` }), el("p", { class: "c-sub", text: "at Demo Shop" })))));
    else if (id === "video") {
        const on = W.vid;
        const poster = el("button", { type: "button", class: "c-vid" + (on ? " on" : ""), "aria-label": on ? "Pause the demo clip" : "Play the demo clip", onclick: () => { W.vid = !on; R(); }, "data-k": "vid" });
        poster.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c5a8a"/><stop offset="1" stop-color="#171a45"/></linearGradient></defs><rect width="320" height="180" fill="url(#vg)"/><rect x="0" y="128" width="320" height="6" fill="#fff" opacity=".15"/><rect x="90" y="96" width="150" height="34" rx="9" fill="#fff" opacity=".22"/><circle cx="118" cy="132" r="8" fill="#0b1120" opacity=".5"/><circle cx="212" cy="132" r="8" fill="#0b1120" opacity=".5"/><text x="22" y="40" font-family="Outfit,sans-serif" font-size="20" font-weight="700" fill="#fff">Line 4: the first morning</text></svg>');
        poster.append(el("span", { class: "c-adtag2", text: "Ad" }), on ? el("span", { class: "c-vstate" }, el("span", { text: "Playing demo clip · no media in this demo" }), el("i", { class: "c-prog" }))
            : el("span", { class: "c-vplay", icon: "play" }), el("span", { class: "c-vlen", text: on ? "" : "0:20" }));
        box.append(...wt("Related video"), poster, el("p", { class: "c-vt", text: TRAM.video }));
        const prog = poster.querySelector(".c-prog");
        if (prog) prog.addEventListener("animationend", () => { W.vid = false; R(); });
    } else if (id === "newsletter") {
        const form = el("form", { class: "c-nl", novalidate: true, onsubmit: e => {
            e.preventDefault();
            const v = form.querySelector("input").value.trim();
            W.nl = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "ok" : "bad";
            R();
        } }, el("label", { class: "sr", for: "nl-mail", text: "Your email" }), el("input", { id: "nl-mail", type: "email", placeholder: "Your email", autocomplete: "off", "data-k": "nl-in" }), el("button", { type: "submit", class: "c-btn", "data-k": "nl-go", text: "Subscribe" }));
        box.append(...wt(DEMO.newsletterText), W.nl === "ok" ? el("p", { class: "c-note", role: "status", text: "Demo only: nothing was sent and nothing was kept. On a real site this signs the reader up to the publisher's own list." }) : form,
            W.nl === "bad" ? el("p", { class: "c-err", role: "alert", text: "Please type a full email address (demo: it is never sent)." }) : null,
            el("p", { class: "c-sub", text: "By subscribing you agree to get emails from baycourier.example. Privacy policy." }));
    } else if (id === "also") box.append(el("p", { class: "c-sh", text: "You might also like" }), el("div", { class: "c-row" }, TRAM.also.map(([t, h, img]) => {
        const b = el("button", { type: "button", class: "c-al", onclick: () => toast("Demo: the other articles are not part of this page.") });
        if (img) b.append(el("img", { class: "c-al-img", src: `img/${img}-480.webp`, alt: "", loading: "lazy" })); else b.insertAdjacentHTML("afterbegin", hills(h));
        b.append(el("span", { text: t }));
        return b;
    })));
    else if (id === "questions") {
        const qs = questionList(S.scope === "article" ? ART.questions.slice(0, 3).map(x => x.q) : [...ART.questions.slice(0, 2).map(x => x.q), SITE_TRY], "plane");
        qs.forEach(b => { if (b.textContent.trim() === SITE_TRY) { b.classList.add("c-q-site"); b.firstChild.after(el("span", { class: "c-q-tag", text: "Whole site" })); } });
        box.append(...qs);
    }
    else if (id === "ask") box.append(askForm("card"));
    else if (id === "follow") {
        const on = !!W.follow;
        box.append(el("button", { type: "button", class: "c-chip c-tog", "aria-pressed": String(on), onclick: () => { W.follow = !on; R(); }, "data-k": "follow" }, on ? "✓ Following this story" : "+ Follow this story"));
        if (on) box.append(el("p", { class: "c-note" }, el("b", { text: "Since you were here: " }), "on your next visit, this card opens with the Courier's newer stories on Line 4. Kept on this device only, with consent. (Demo: nothing is kept.)"));
    } else if (id === "saved") {
        const on = !!W.saved;
        box.append(el("button", { type: "button", class: "c-chip c-tog", "aria-pressed": String(on), onclick: () => { W.saved = !on; R(); }, "data-k": "saved" }, on ? "✓ Saved for later" : "Save for later"));
        if (on) box.append(el("div", { class: "c-note" }, el("b", { text: "Your reading list, on this device" }), el("p", { class: "c-sv", text: "Tram Line 4 reopens early and under budget" }),
            el("p", { class: "c-sub", text: "Kept only with consent. (Demo: nothing is kept.)" })));
    } else if (id === "numbers") box.append(...wt("By the numbers", "Every value is in the article"), ...TRAM.numbers.map(([t, rows]) => {
        const max = Math.max(...rows.map(r => r[1]));
        return el("figure", { class: "c-chart" }, el("figcaption", { text: t }), ...rows.map(([l, v, shown]) => el("div", { class: "c-cr" }, el("span", { text: l }), el("i", { style: `width:${Math.round(v / max * 100)}%` }), el("b", { text: shown }))));
    }));
    else if (id === "terms") {
        box.append(...wt("Explain this term"), el("div", { class: "c-chips" }, TRAM.terms.map(([t], i) => el("button", { type: "button", class: "c-chip c-sm", "aria-pressed": String(W.term === i), onclick: () => { W.term = W.term === i ? -1 : i; R(); }, "data-k": "term" + i, text: t }))));
        if (W.term >= 0 && TRAM.terms[W.term]) box.append(el("p", { class: "c-note" }, el("b", { text: TRAM.terms[W.term][0] + ": " }), TRAM.terms[W.term][1]));
    } else if (id === "calendar") box.append(...wt("Add to calendar", "Dates from the article"), ...TRAM.dates.map(([m, d, t, src], i) => el("div", { class: "c-cal" },
        el("span", { class: "c-date" }, el("small", { text: m }), el("b", { text: d })), el("span", { class: "c-ct" }, el("b", { text: t }), el("span", { class: "c-sub", text: src })),
        el("button", { type: "button", class: "c-chip c-sm", onclick: () => toast("Demo: on a site this saves a calendar file, made in the page. Nothing is sent."), "data-k": "cal" + i, text: "Add" }))));
    else if (id === "places") {
        const k = W.place >= 0 ? W.place : -1;
        const map = el("div", { class: "c-map", role: "img", "aria-label": "A small map of Line 4 with the places the article names" });
        map.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 320 120" aria-hidden="true"><path d="M20 92 C 90 92, 120 40, 180 46 S 270 30, 300 26" fill="none" stroke="var(--c-ac)" stroke-width="5" stroke-linecap="round" opacity=".55"/>${TRAM.places.map(([, , x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === k ? 9 : 6}" fill="${i === k ? "var(--c-ac)" : "var(--c-bg)"}" stroke="var(--c-ac)" stroke-width="3"/>`).join("")}</svg>`);
        box.append(...wt("Where it happened"), map, el("div", { class: "c-chips" }, TRAM.places.map(([n], i) => el("button", { type: "button", class: "c-chip c-sm", "aria-pressed": String(k === i), onclick: () => { W.place = k === i ? -1 : i; R(); }, "data-k": "pl" + i, text: n }))),
            k >= 0 ? el("p", { class: "c-note" }, el("b", { text: TRAM.places[k][0] + ": " }), TRAM.places[k][1]) : null,
            el("p", { class: "c-sub", text: "Demo map, drawn for this page. On a site the map uses the tile service the site chooses; without one, the places show as a list." }));
    } else if (id === "resume") {
        if (W.resumed) box.append(el("p", { class: "c-note", role: "status", text: "Demo: on a returning visit this scrolls the article back to where the reader stopped. The point is kept on this device only, with consent; no AI call." }));
        else box.append(el("button", { type: "button", class: "c-chip c-tog", onclick: () => { W.resumed = true; R(); }, "data-k": "resume" }, "↧ Continue reading"),
            el("div", { class: "c-rprog", role: "img", "aria-label": "Read up to 55 per cent" }, el("i", { style: "width:55%" })), el("p", { class: "c-sub", text: "You stopped at 55 %. About 2 min left." }));
    } else if (id === "phone") {
        if (S.width === "phone" || innerWidth < 700 || matchMedia("(pointer: coarse)").matches) box.append(...wt("Continue on your phone"), el("p", { class: "c-sub", text: "Shown on computers only: on a phone or tablet, this widget stays hidden." }));
        else {
            const on = !!W.phone;
            box.append(...(on ? wt("Continue on your phone") : []), el("button", { type: "button", class: "c-chip c-tog", "aria-pressed": String(on), onclick: () => { W.phone = !on; R(); }, "data-k": "phone" }, on ? "Close" : "▯ Continue on your phone"));
            if (on) {
                const q = el("div", { class: "c-qr", role: "img", "aria-label": "Demo picture of a QR code" });
                q.insertAdjacentHTML("afterbegin", qrSvg());
                box.append(el("div", { class: "c-note c-qrbox" }, q, el("div", null, el("p", { text: "Scan with your phone's camera to keep reading at the same point." }),
                    el("p", { class: "c-sub", text: "Demo picture, not a working code. On a site the card draws a real QR code of this page, in the page: nothing is sent." }))));
            }
        }
    } else if (id === "report") {
        const st = W.rep || 0;
        if (st === 2) box.append(el("p", { class: "c-note", role: "status", text: "Demo: nothing was sent. On a site the report goes to the newsroom's own address, or opens the reader's mail app. No name or email is asked." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.rep = 0; R(); }, "data-k": "rep-again", text: "Close" }));
        else if (st === 1) {
            const form = el("form", { class: "c-rep", novalidate: true, onsubmit: e => {
                e.preventDefault();
                W.repErr = (W.repNote || "").trim().length < 10;
                if (!W.repErr) W.rep = 2;
                R();
            } }, el("label", { for: "rep-pass", text: "The passage" }), el("textarea", { id: "rep-pass", rows: "3", "data-k": "rep-pass", oninput: e => { W.repPass = e.target.value; } }),
                el("label", { for: "rep-note", text: "What is wrong?" }), el("textarea", { id: "rep-note", rows: "2", "data-k": "rep-note", oninput: e => { W.repNote = e.target.value; } }),
                W.repErr ? el("p", { class: "c-err", role: "alert", text: "Tell us a bit more." }) : null,
                el("div", { class: "c-rep-b" }, el("button", { type: "submit", class: "c-btn", "data-k": "rep-send", text: "Send" }), el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.rep = 0; W.repErr = false; R(); }, text: "Cancel" })));
            form.querySelector("#rep-pass").value = W.repPass || "";
            form.querySelector("#rep-note").value = W.repNote || "";
            box.append(...wt("Report a mistake", "No name or email is asked"), form);
        } else box.append(el("button", { type: "button", class: "c-chip c-sm", onclick: () => {
            const sel = String(window.getSelection ? window.getSelection() : "").trim().slice(0, 300);
            W.rep = 1; W.repPass = sel || NEWW.passage; W.repNote = ""; W.repErr = false; R();
        }, "data-k": "rep" }, "⚑ Something wrong in this article?"));
    } else if (id === "comments") box.append(...wt("What readers are saying"), el("ul", { class: "c-cm" }, NEWW.comments.map(t => el("li", { text: t }))),
        el("div", { class: "c-cm-f" }, el("span", { class: "c-sub", text: "AI summary of 6 comments (demo comments)" }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => toast("Demo: this page has no comment list. On a site this brings the comments into view."), "data-k": "cm", text: "Read the comments" })));
    else if (id === "steps") {
        const done = W.stepsDone || [];
        box.append(...wt("Step by step", "Only on how-to articles"));
        if (!W.stepsEx) box.append(el("p", { class: "c-note", text: "This article is news, so on a site this widget stays hidden: it needs three or more steps written in the article." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.stepsEx = true; R(); }, "data-k": "steps-ex", text: "See a how-to example" }));
        else {
            const n = done.length, next = NEWW.steps.findIndex((x, i) => !done.includes(i));
            box.append(el("p", { class: "c-sub", text: "Example from a how-to article: \"Tapping on at the new gates\" (demo)" }),
                el("ol", { class: "c-steps" }, NEWW.steps.map((t, i) => el("li", { class: done.includes(i) ? "ok" : i === next ? "nx" : "" },
                    el("label", null, el("input", { type: "checkbox", checked: done.includes(i) ? "" : null, onchange: () => { W.stepsDone = done.includes(i) ? done.filter(x => x !== i) : done.concat(i); R(); }, "data-k": "st" + i }), el("span", { text: t }))))),
                el("div", { class: "c-cm-f" }, el("b", { text: n === NEWW.steps.length ? "All done!" : `${n} of ${NEWW.steps.length} done` }),
                    next >= 0 ? el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.stepsDone = done.concat(next); R(); }, "data-k": "st-next", text: "Next step" }) : null));
        }
    } else if (id === "match") {
        box.append(...wt("Match centre", "Only on match reports"));
        if (!W.matchEx) box.append(el("p", { class: "c-note", text: "This article is not a match report, so on a site this widget stays hidden. Both teams and the score must be in the article." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.matchEx = true; R(); }, "data-k": "match-ex", text: "See a match example" }));
        else {
            const m = NEW2.match;
            box.append(el("p", { class: "c-sub", text: `Example from a match report (demo) · ${m.info}` }),
                el("div", { class: "c-score", role: "group", "aria-label": `${m.home} ${m.score.replace("–", "to")} ${m.away}` }, el("span", { text: m.home }), el("b", { text: m.score }), el("span", { text: m.away })),
                el("ul", { class: "c-cm" }, m.goals.map(t => el("li", { text: t }))), el("p", { class: "c-sub", text: m.next }));
        }
    } else if (id === "readlang") {
        box.append(el("button", { type: "button", class: "c-chip c-tog", lang: "es", "aria-pressed": String(!!W.readlang), onclick: () => { W.readlang = !W.readlang; R(); }, "data-k": "readlang" }, "文 Leer este artículo en español"));
        if (W.readlang) box.append(el("p", { class: "c-note", role: "status", text: "Demo: on a site the whole article shows here in Spanish, paragraph by paragraph, with \"Show original\". It is a machine translation; a paragraph that fails the check stays in the original." }));
        box.append(el("p", { class: "c-sub", text: "Shown to readers whose browser uses another of the six languages." }));
    } else if (id === "quote") {
        const [q, who] = NEW2.quote;
        box.append(...wt("Share a quote"), el("figure", { class: "c-qcard" }, el("span", { class: "c-qm", "aria-hidden": "true", text: "\u201C" }), el("blockquote", { text: q }),
            el("figcaption", { text: `${who} · The Marlowe Bay Courier` })),
            el("div", { class: "c-chips" }, ["Share", "Download", "Copy link"].map(t => el("button", { type: "button", class: "c-chip c-sm", onclick: () => toast(`Demo: nothing is shared. On a site "${t}" works on the reader's device; no AI call.`), "data-k": "q-" + t.split(" ")[0].toLowerCase(), text: t }))),
            el("p", { class: "c-sub", text: "A quote from the article, or a sentence the reader selects." }));
    } else if (id === "comfort") {
        const r = W.rc || (W.rc = {});
        const grp = (k, list, label) => el("div", { class: "c-chips", role: "group", "aria-label": label }, list.map(([t], i) => el("button", { type: "button", class: "c-chip c-sm c-tog", "aria-pressed": String((r[k] || 0) === i), onclick: () => { r[k] = i; R(); }, "data-k": `rc-${k}${i}`, text: t })));
        box.append(...wt("Reading comfort", "For the article's text only, never the card or the ads"), grp("size", RC.size, "Text size"), grp("lines", RC.lines, "Line spacing"), grp("col", RC.col, "Colours"),
            el("button", { type: "button", class: "c-more", onclick: () => { W.rc = {}; R(); }, "data-k": "rc-reset", text: "Reset" }));
    } else if (id === "explain") {
        const n = W.exN || 0;
        box.append(...wt("Explain my selection", "Select a word or a sentence in the article, then tap Explain"));
        if (W.ex) box.append(el("div", { class: "c-note c-ex", role: "status" }, el("p", null, el("b", { text: W.ex.q })), el("p", { text: "From the article: \u201C" + W.ex.quote + "\u201D" }), el("p", { class: "c-sub", text: "Demo: the sentence the answer is based on. On a site the answer explains it in plain words, from the article only." })));
        box.append(n >= 5 ? el("p", { class: "c-sub", text: "5 of 5 questions used on this page view." }) : el("button", { type: "button", class: "c-chip c-sm", onclick: () => {
            let t = String(window.getSelection ? window.getSelection() : "").replace(/\s+/g, " ").trim().slice(0, 300), ex = false;
            if (!t || !$("body").contains((window.getSelection().anchorNode || {}).parentElement || null)) { t = NEW2.explainEx; ex = true; }
            const q = t.length > 40 ? `Explain this part: \u201C${t.slice(0, 60)}${t.length > 60 ? "…" : ""}\u201D` : `What does \u201C${t}\u201D mean here?`;
            const h = answerFor(t);
            W.ex = { q: (ex ? "Nothing selected, an example: " : "") + q, quote: h.quote || ART.summary[0] };
            W.exN = n + 1; R();
        }, "data-k": "explain" }, "? Explain"),
            el("p", { class: "c-sub", text: "On a site the button appears under the selection and the answer opens in a bubble right there, from the article only." }));
    } else if (id === "liveblog") {
        box.append(...wt("New since you arrived", "Only on live blogs"));
        if (!W.liveEx) box.append(el("p", { class: "c-note", text: "This article is not a live blog, so on a site this widget stays hidden. The site names its live list in the settings." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.liveEx = true; R(); }, "data-k": "live-ex", text: "See a live-blog example" }));
        else {
            box.append(el("p", { class: "c-sub", text: "Example: \"Line 4 reopening day, live\" (demo)" }),
                el("div", { class: "c-live" }, el("span", { text: "● 2 new updates since you arrived" }), el("button", { type: "button", class: "c-chip c-sm", onclick: () => toast("Demo: on a site this scrolls to the first new update."), "data-k": "live-show", text: "Show them" })));
            if (!W.liveCU) box.append(el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.liveCU = true; R(); }, "data-k": "live-cu", text: "✦ Catch me up" }));
            else box.append(el("ul", { class: "c-cm" }, NEW2.live.map(t => el("li", { text: t }))), el("p", { class: "c-sub", text: "From the new updates only. On a site this is a new AI call." }));
        }
    } else if (id === "changed") {
        box.append(...wt("Updated since your last visit"));
        if (!W.chEx) box.append(el("p", { class: "c-note", text: "Nothing shows on a first visit. When a reader comes back and the article has changed, the card shows up to three new or changed paragraphs. Only a short fingerprint of each paragraph is kept, never the text, and only with consent." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.chEx = true; R(); }, "data-k": "ch-ex", text: "See a return visit (example)" }));
        else box.append(el("p", { class: "c-sub", text: "Example of a return visit (demo)" }),
            el("div", { class: "c-note" }, el("span", { class: "c-new", text: "Changed" }), el("p", { text: NEW2.changed.join(" ") })),
            el("p", { class: "c-sub", text: "With the article's own note, when it has one (\"Update:\" or \"Correction:\")." }));
    } else if (id === "sources") {
        box.append(...wt("Sources in this article"));
        if (!W.srcEx) box.append(el("p", { class: "c-note", text: "This article links to no sources, so on a site this widget stays hidden: it needs at least two cited links." }),
            el("button", { type: "button", class: "c-chip c-sm", onclick: () => { W.srcEx = true; R(); }, "data-k": "src-ex", text: "See an example" }));
        else box.append(el("p", { class: "c-sub", text: "Example sources (demo)" }), ...NEW2.sources.map(([g, list]) => el("div", { class: "c-src" }, el("p", { class: "c-src-h", text: `${g} · ${list.length}` }),
            el("ul", null, list.map(([t, d]) => el("li", null, el("button", { type: "button", class: "c-src-l", onclick: () => toast("Demo: example sources, nothing opens. On a site each opens in a new tab."), text: t }), el("span", { class: "c-sub", text: " " + d })))))),
            el("p", { class: "c-sub", text: "Links to the site itself, share buttons, ads and e-mail links are left out." }));
    }
    return box;
}
const questionList = (list, icon) => list.map((q, i) => el("button", { type: "button", class: "c-q", onclick: () => ask(q, ui.open ? ui.via : "card"), "data-k": `q-${icon}-${i}` }, el("span", { text: q }), el("span", { class: "c-qi", icon })));
function askForm(where) {
    const input = el("input", { type: "text", class: "c-in", placeholder: "Ask me anything", "aria-label": "Ask a question about this article", maxlength: "200", enterkeyhint: "send", "data-k": `ask-${where}` });
    return el("form", { class: "c-ask", onsubmit: e => { e.preventDefault(); const q = input.value; input.value = ""; ask(q, where === "card" ? "card" : ui.via); } },
        input, el("button", { type: "submit", class: "c-go", "aria-label": "Send", icon: "send", "data-k": `go-${where}` }));
}

// the card's sections in order, with the ad at its place; `home` = inside a panel (the panel has its own ask box)
function sectionsWithAd(home) {
    const list = sections(S).filter(id => !(home && id === "ask") && !NOT_SECTION.includes(id));
    const out = [];
    let adDone = !S.ad && !ui.edit;
    const ad = () => { if (!adDone) { adDone = true; out.push(S.ad ? adRow() : cardAdAdd()); } };
    list.forEach(id => {
        if (id === "ask" && S.adPos === "aboveAsk") ad();
        out.push(sec(id));
        if (id === "summary" && S.adPos === "afterSummary") ad();
    });
    if (S.adPos === "aboveAsk" && home) ad();
    ad();
    return out;
}

/* ---------------- the conversation view (full screen, window, panel, or inside the card) ---------------- */
function thread(page) {
    const box = el("div", { class: "cv-thread" });
    ui.thread.forEach((m, i) => {
        box.append(el("p", { class: "cv-me", "data-msg": i, text: m.q }));
        if (!m.a) { box.append(el("p", { class: "cv-typing", "aria-label": "Answering" }, el("i"), el("i"), el("i"))); return; }
        if (m.a.site) box.append(...siteBlock(m.a, i));
        else box.append(el("p", { class: "cv-a", text: m.a.a }));
        if (m.a.quote && !m.a.site) box.append(el("button", { type: "button", class: "cv-src", onclick: () => showSource(m.a.quote), "data-k": "src" + i, text: "Show the source" }));
        if (S.helpful) box.append(m.fb ? el("p", { class: "cv-help", role: "status", text: m.fb === "yes" ? "Thanks for the feedback." : "Thanks. We use this to improve the answers." })
            : el("div", { class: "cv-help" }, el("span", { text: "Did this help?" }), ...["Yes", "No"].map(t => el("button", { type: "button", class: "cv-yn", onclick: () => { m.fb = t.toLowerCase(); render(); }, "data-k": `fb${i}${t}`, text: t }))));
        if (S.on.includes("share")) box.append(el("button", { type: "button", class: "cv-share", onclick: () => toast(`Demo: this copies a link that opens the article with "${m.q}" asked again. The question travels after the #, so the site's server never sees it.`), "data-k": "share" + i, text: "↗ Share this answer" }));
        if (i === 0 && S.ad) box.append(el("hr", { class: "cv-hr" }), adRow());
        else if (i === 0 && cardAdAdd()) box.append(cardAdAdd());
        // the ad page: one more slot after every Nth answer, at most M more (a cap, so the answers stay the main thing)
        else if (page && feedAt(i)) { const s = slot("feed"); if (s) box.append(el("hr", { class: "cv-hr" }), s); }
    });
    const last = ui.thread[ui.thread.length - 1];
    if (last && last.a) {
        const asked = ui.thread.map(m => norm(m.q));
        const rel = (last.a.site ? last.a.follow : ART.questions.map(x => x.q)).filter(q => !asked.includes(norm(q))).slice(0, 3);
        if (rel.length) box.append(el("h4", { class: "cv-rh", text: "Related questions" }), ...questionList(rel, "arrow"));
        // the page shows more of the tool: the reader's next articles, then their own ad place
        if (page) box.append(el("hr", { class: "cv-hr" }), sec("also"), slot("also"));
    }
    return box;
}
// a site-wide answer: the numbered source cards, the answer with its source numbers, "Read deeper" (patch 224)
const storyUrl = st => `https://${HOST}${st.path}`;
function openStory(e, st) {
    e.preventDefault();
    toast(st.here ? "That is this article: the reader is already on it." : `On the Courier's site this opens "${st.title}". The demo stays on one article.`);
}
function siteBlock(a, i) {
    if (a.gap) return [a.from ? el("p", { class: "cv-from", text: a.from }) : null, el("p", { class: "cv-a", text: GAP })];
    const n = a.sources.length;
    return [
        el("p", { class: "cv-from" }, el("span", { class: "cv-from-i", "aria-hidden": "true", text: "◎" }), `${a.from ? a.from + " · " : ""}Answer from ${n} ${n === 1 ? "story" : "stories"}`),
        el("div", { class: "cv-srcs", role: "list", "aria-label": "Sources", "data-k": "srcs" + i }, a.sources.map(st => el("a", { class: "cv-sc", role: "listitem", href: storyUrl(st), onclick: e => openStory(e, st) },
            el("span", { class: "cv-sc-n", text: st.n }), el("img", { src: `img/${st.img}-480.webp`, alt: "", loading: "lazy" }),
            el("span", { class: "cv-sc-t", text: st.title }), el("span", { class: "cv-sc-m", text: st.here ? `${st.section} · this article` : `${st.section} · ${st.date}` })))),
        el("p", { class: "cv-a cv-sa" }, a.lines.flatMap(l => [l.t, el("span", { class: "cv-cites" }, l.src.map(k => el("a", { class: "cv-cite", href: storyUrl(a.sources[k - 1]), "aria-label": `Source ${k}: ${a.sources[k - 1].title}`, onclick: e => openStory(e, a.sources[k - 1]), text: k }))), " "])),
        a.deeper.length ? el("div", { class: "cv-deep" }, el("h4", { class: "cv-rh", text: "Read deeper" }), a.deeper.map(st => el("a", { class: "cv-dp", href: storyUrl(st), onclick: e => openStory(e, st) },
            el("span", { class: "cv-dp-w", text: st.why }), el("span", { class: "cv-dp-t", text: st.title }), el("span", { class: "cv-sc-m", text: `${st.section} · ${st.date}` })))) : null
    ];
}
function cv({ home, kind }) {
    const expandable = ["inline", "compact", "lightbox", "floating", "sidebar"].includes(kind);
    const isFull = ui.full || kind === "full";
    const v = paint(el("div", { class: `cmp cv cv-${kind}${isFull ? " is-full" : ""}`, role: "dialog", "aria-label": titleText() }));
    v.append(hd(iconBtn("dots", "More", () => { ui.menu = !ui.menu; render(); }, "menu"), expandable ? iconBtn(isFull ? "shrink" : "expand", isFull ? "Leave full screen" : "Full screen", () => { ui.full = !ui.full; render(); }, "full") : null,
        iconBtn("close", "Close", close, "close", "c-x")));
    if (ui.menu) v.append(el("div", { class: "cv-menu" }, el("button", { type: "button", onclick: () => { ui.thread = []; ui.menu = false; render(); }, "data-k": "clear", text: "Clear the conversation" })));
    const body = el("div", { class: "cv-body" });
    const page = isFull && adPage();
    if (page) {
        // sticky top under the header; rails left and right that stay in view while the answers scroll; sticky bottom above the ask box
        v.classList.add("is-page");
        v.append(slot("top"));
        const rail = placeOn("rails") ? dims(placeOf("rails")[2][S.pg.rails])[0] : ui.edit ? 160 : 0;
        const grid = el("div", { class: "pg-grid" + (rail ? "" : " no-rails"), style: `--rw:${rail || 160}px` }, rail ? el("aside", { class: "pg-rail" }, slot("rails")) : null, thread(true),
            rail && placeOn("rails") ? el("aside", { class: "pg-rail" }, slot("rails")) : rail ? el("aside", { class: "pg-rail" }) : null);
        body.append(grid);
    } else if (ui.thread.length || !home) body.append(thread());
    else body.append(...sectionsWithAd(true));
    v.append(body);
    if (page && (!ui.botClosed || ui.edit)) v.append(slot("bottom", el("button", { type: "button", class: "pg-x", "aria-label": "Close this ad", title: "Close this ad", onclick: () => { ui.botClosed = true; render(); }, "data-k": "botx", icon: "close" })));
    v.append(el("div", { class: "cv-ft" }, el("p", { class: "cv-disc", text: "Don't share sensitive personal info. This is an AI tool; answers may not always be accurate." }), askForm("cv")));
    return v;
}

/* ---------------- actions ---------------- */
let scrollToMsg = -1, opener = null;
function ask(q, via) {
    ui.seen = true;
    if (via === "card" && AT_REST[S.mode] && !$("frame").classList.contains("touring")) { $("tour-cap").textContent = AT_REST[S.mode][1]; requestAnimationFrame(() => $("frame").classList.add("shown")); }
    q = String(q || "").replace(/\s+/g, " ").trim();
    if (!q) return;
    if (!ui.open) opener = document.activeElement;
    const m = { q, a: null };
    ui.thread.push(m);
    ui.open = true;
    ui.via = via || ui.via;
    ui.menu = false;
    scrollToMsg = ui.thread.length - 1;
    render();
    focusAsk();
    setTimeout(() => { m.a = answerNow(q); scrollToMsg = ui.thread.indexOf(m); render(); }, reduced() ? 150 : 650);
}
function focusAsk() { const n = document.querySelector(".cv .c-in"); if (n) n.focus({ preventScroll: true }); }
// anchored + floating (patch 189): the button brings the reader back to the card and its ask box; a question there opens the full-screen view
function backToCard() {
    const c = mount.querySelector(".card");
    if (!c) return;
    const v = $("view");
    v.scrollTo({ top: Math.max(0, c.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 24), behavior: reduced() ? "auto" : "smooth" });
    const n = c.querySelector(".c-in") || c.querySelector(".c-q");
    if (n) setTimeout(() => n.focus({ preventScroll: true }), reduced() ? 0 : 450);
}
function openPanel(via) { opener = document.activeElement; ui.open = true; ui.via = via; render(); focusAsk(); }
function close() {
    ui.open = false; ui.full = false; ui.menu = false; ui.pageTile = false;
    syncSite(); render();
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    else { const n = document.querySelector(".c-in, .vp-pill, .vp-edge"); if (n) n.focus({ preventScroll: true }); }
}
function showSource(quote) {
    const body = $("body");
    body.querySelectorAll("mark").forEach(m => { const p = m.parentNode; p.textContent = p.textContent; });
    const q = quote.replace(/[.]+$/, "");
    const p = Array.from(body.querySelectorAll("p")).find(x => x.textContent.includes(q));
    if (!p) return toast("The source sentence is not on this page.");
    const t = p.textContent, i = t.indexOf(q);
    p.replaceChildren(t.slice(0, i), el("mark", { class: "src-hl", tabindex: "-1", text: q }), t.slice(i + q.length));
    // the views that cover the article close; the corner panel and the card's own chat stay
    if (ui.full || ["anchored", "lightbox", "sidebar"].includes(S.mode) || (S.mode === "anchoredFloat" && ui.via === "card")) { ui.open = false; ui.full = false; render(); }
    const mk = p.querySelector("mark");
    mk.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
    mk.focus({ preventScroll: true });
}

/* ---------------- render the article's card and the floating layer ---------------- */
const mount = $("card-mount"), vp = $("vp");
function render() {
    applyComfort();
    const fk = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    const inCv = document.activeElement && document.activeElement.closest && !!document.activeElement.closest(".cv");
    const oldScroll = (document.querySelector(".cv-body") || {}).scrollTop || 0;
    const m = S.mode;
    mount.replaceChildren();
    vp.replaceChildren();
    $("view").classList.toggle("lock", ui.open && (ui.full || ["anchored", "lightbox", "sidebar"].includes(m) || (m === "anchoredFloat" && ui.via === "card")));
    if (m !== "floating" && m !== "sidebar") {
        mount.append(el("p", { class: "powered" }, "Powered by ", el("b", { text: "Neuwo" })));
        const chatInCard = ui.open && (m === "inline" || m === "compact");
        if (m === "compact") {
            const card = paint(el("section", { class: "cmp card compact", "aria-label": titleText() }));
            if (chatInCard) card.append(cv({ home: false, kind: m }));
            else card.append(hd(), el("p", { class: "c-one", text: ART.summary[0] }), askForm("card"));
            // the one ad moves into the conversation when it opens: the slot beside the card goes, it is never shown twice
            const side = S.ad && !chatInCard;
            mount.append(el("div", { class: "compact-row" + (side ? "" : " no-ad") }, card, side ? paint(el("div", { class: "cmp compact-ad" }, adRow())) : null));
        } else if (chatInCard) mount.append(paint(el("section", { class: "cmp card has-cv" }, cv({ home: false, kind: m }))));
        else mount.append(paint(el("section", { class: "cmp card", "aria-label": titleText() }, hd(), ...sectionsWithAd(false))));
    }
    if (m === "floating" || m === "anchoredFloat") {
        const pill = paint(el("button", { type: "button", class: "vp-pill", onclick: () => m === "anchoredFloat" ? backToCard() : openPanel("pill"), "aria-label": "Ask AI about this article", "data-k": "pill" }, el("span", { class: "c-sp", icon: "spark" }), "Ask AI"));
        pill.hidden = (m === "anchoredFloat" && !pastCard()) || (ui.open && (m === "floating" || ui.via === "pill"));
        vp.append(pill);
    }
    if (m === "sidebar" && !ui.open) vp.append(paint(el("button", { type: "button", class: "vp-edge", onclick: () => openPanel("edge"), "aria-label": "Open the Neuwo Companion", title: "Open the Neuwo Companion", "data-k": "edge", icon: "spark" })));
    if (ui.open) {
        if (m === "anchored" || (m === "anchoredFloat" && ui.via === "card")) vp.append(cv({ home: false, kind: "full" }));
        else if (m === "lightbox") vp.append(el("div", { class: "vp-dim", onclick: close }), cv({ home: false, kind: "lightbox" }));
        else if (m === "floating" || m === "anchoredFloat") vp.append(cv({ home: true, kind: "floating" }));
        else if (m === "sidebar") vp.append(el("div", { class: "vp-dim", onclick: close }), cv({ home: true, kind: "sidebar" }));
    }
    fitPage();
    // focus and scroll back where they were
    const body = document.querySelector(".cv-body");
    if (body) {
        const msg = scrollToMsg >= 0 ? body.querySelector(`[data-msg="${scrollToMsg}"]`) : null;
        body.scrollTop = msg ? msg.offsetTop - 8 : oldScroll;
        scrollToMsg = -1;
    }
    if (fk) { const n = document.querySelector(`${inCv ? ".cv " : ""}[data-k="${CSS.escape(fk)}"]`) || document.querySelector(`[data-k="${CSS.escape(fk)}"]`); if (n) n.focus({ preventScroll: true }); }
}
// the ad page is a desktop page: in the demo's desktop frame (about 800 px) it is drawn at 1080 px and scaled to fit,
// so the rails and the sticky banners show at their real sizes; tablet (768 px) and phone frames show their own sizes unscaled
const PAGE_W = 1080;
function fitPage() {
    const scr = vp.parentElement, w = scr.clientWidth, h = scr.clientHeight;
    const on = !!vp.querySelector(".cv.is-page") && w > 780 && w < PAGE_W;
    vp.classList.toggle("vp-fit", on);
    if (!on) { vp.style.removeProperty("width"); vp.style.removeProperty("height"); vp.style.removeProperty("transform"); return; }
    const f = w / PAGE_W;
    vp.style.width = PAGE_W + "px"; vp.style.height = Math.round(h / f) + "px"; vp.style.transform = `scale(${f})`;
}
addEventListener("resize", () => fitPage());
const pastCard = () => { const c = mount.querySelector(".card"); return !!c && c.getBoundingClientRect().bottom < $("view").getBoundingClientRect().top; };
$("view").addEventListener("scroll", () => {
    if (S.mode !== "anchoredFloat") return;
    const pill = vp.querySelector(".vp-pill");
    if (pill) pill.hidden = !pastCard() || (ui.open && ui.via === "pill");
}, { passive: true });

// the overlays keep to the article's width (phone / tablet) and stay under the demo's top bar
function layout() {} // the overlays sit inside the demo frame (CSS), nothing to measure


/* ---------------- the builder drawer ---------------- */
function set(patch, { drawer = true } = {}) {
    Object.assign(S, patch);
    $("frame").dataset.width = S.width;
    syncSite();
    if (patch.mode) { ui.open = false; ui.full = false; ui.pageTile = false; syncSite(); }
    layout();
    render();
    if (drawer) renderDrawer();
}
const seg = (label, list, value, onpick) => el("div", { class: "seg", role: "radiogroup", "aria-label": label }, list.map(([v, t]) => el("button", { type: "button", role: "radio", "aria-checked": String(v === value), class: "seg-b", onclick: () => onpick(v), "data-k": `${label}-${v}`, text: t })));
const sw = (label, checked, onchange, k) => el("label", { class: "sw" }, el("input", { type: "checkbox", role: "switch", checked, onchange: e => onchange(e.target.checked), "data-k": k }), el("span", { class: "sw-t", "aria-hidden": "true" }), el("span", { class: "sw-l", text: label }));
function move(id, d) {
    const o = S.order.slice(), i = o.indexOf(id), j = i + d;
    if (j < 0 || j >= o.length - 1) return;
    [o[i], o[j]] = [o[j], o[i]];
    set({ order: o });
}
function renderDrawer() {
    const fk = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    const b = $("dr-body");
    const movable = S.order.length - 1;
    const rows = S.order.map((id, i) => {
        const on = S.on.includes(id), name = nameOf(id), fixed = id === "ask";
        return el("li", { class: "row" + (on ? "" : " off"), "data-id": id },
            fixed ? el("span", { class: "grip-sp", "aria-hidden": "true" }) : el("button", { type: "button", class: "grip", "aria-label": `Drag to move ${name}; or use the arrow keys`, title: "Drag to move",
                onpointerdown: e => dragRow(e, id), onkeydown: e => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); move(id, e.key === "ArrowUp" ? -1 : 1); } }, "data-k": "grip-" + id, icon: "grip" }),
            sw("", on, v => set({ on: v ? S.on.concat(id) : S.on.filter(x => x !== id) }), "on-" + id),
            el("span", { class: "row-t" }, el("b", { text: name }), el("small", { text: SEC.find(x => x[0] === id)[2] })),
            fixed ? el("span", { class: "row-fix", text: "Last" }) : el("span", { class: "row-b" },
                el("button", { type: "button", class: "ib", "aria-label": `Move ${name} up`, disabled: i === 0, onclick: () => move(id, -1), "data-k": "up-" + id, icon: "up" }),
                el("button", { type: "button", class: "ib", "aria-label": `Move ${name} down`, disabled: i >= movable - 1, onclick: () => move(id, 1), "data-k": "dn-" + id, icon: "down" })));
    });
    rows.forEach(r => { const inp = r.querySelector("input"); inp.setAttribute("aria-label", r.querySelector("b").textContent); });
    const help = el("li", { class: "row" + (S.helpful ? "" : " off") }, sw("", S.helpful, v => set({ helpful: v }), "on-helpful"), el("span", { class: "row-t" }, el("b", { text: "Did this help?" }), el("small", { text: "Yes / No under each answer" })));
    help.querySelector("input").setAttribute("aria-label", "Did this help?");
    const notes = accentNotes(S.accent);
    const warn = [];
    if (!["summary", "questions", "ask", "also"].some(id => S.on.includes(id))) warn.push("The card needs at least one of: AI summary, Suggested questions, Ask box, You might also like.");
    if ((S.mode === "floating" || S.mode === "sidebar") && !S.on.includes("questions")) warn.push("Floating and Sidebar need suggested questions on a real site: with none there is no button.");
    if (S.mode === "compact") warn.push("Compact shows one summary line and the ask box; the widgets show once the reader asks.");
    b.replaceChildren(
        el("section", { class: "grp" }, el("h3", { text: "Card sections" }), el("p", { class: "hint", text: "Top to bottom, as the card shows them. Switch a section on; drag it by its handle (or use the arrows) to move it." }), el("ol", { class: "rows" }, rows, help)),
        el("section", { class: "grp" }, el("h3", { text: "Answers from" }),
            seg("Answers from", [["article", "This article"], ["auto", "Article, then site"], ["site", "Whole site"]], S.scope, v => { ui.thread = []; set({ scope: v }); }),
            el("p", { class: "hint", text: S.scope === "article" ? "Answers come from this article only." : S.scope === "auto" ? "The article first; when it doesn't say, the answer comes from the site's other stories." : "Answers from all of the site's stories, each sentence with its numbered source, and stories to read deeper." })),
        adGroup(),
        el("section", { class: "grp" }, el("h3", { text: "Look" }),
            el("div", { class: "fld" }, el("span", { class: "lbl", text: "Card theme" }), seg("Card theme", [["light", "Light"], ["dark", "Dark"], ["auto", "Auto"]], S.theme, v => set({ theme: v }))),
            el("div", { class: "fld" }, el("label", { class: "lbl", for: "accent", text: "Accent colour" }), el("div", { class: "acc" },
                el("input", { type: "color", id: "accent", value: S.accent, oninput: e => set({ accent: e.target.value.toLowerCase() }, { drawer: false }), onchange: () => renderDrawer(), "data-k": "accent" }),
                el("code", { text: S.accent }),
                ...[["#0aa5c3", "Neuwo blue"], ["#1f4e79", "Navy"], ["#c8102e", "News red"], ["#2e7d32", "Green"], ["#f5d90a", "Light yellow"]].map(([c, n]) => el("button", { type: "button", class: "swatch", style: `--c:${c}`, "aria-label": `${n} ${c}`, title: n, "aria-pressed": String(S.accent === c), onclick: () => set({ accent: c }), "data-k": "sw" + c })))),
            ...notes.map(t => el("p", { class: "warn", role: "status", text: t })),
            el("div", { class: "fld" }, el("label", { class: "lbl", for: "ttl", text: "Card title (empty = Neuwo Companion)" }),
                el("input", { type: "text", id: "ttl", class: "txt", maxlength: "60", placeholder: TITLE_DEFAULT, value: S.title, oninput: e => set({ title: e.target.value.replace(/\s+/g, " ").slice(0, 60) }, { drawer: false }), "data-k": "ttl" }))),
        el("section", { class: "grp" }, el("h3", { text: "Width" }), seg("Width", WIDTHS.map(w => [w[0], w[1]]), S.width, v => set({ width: v })),
            el("p", { class: "hint", text: "The article column narrows to 390 px (phone) or 768 px (tablet)." })),
        ...warn.map(t => el("p", { class: "warn", text: t })));
    if (fk && b.contains(document.activeElement) === false) { const n = b.querySelector(`[data-k="${CSS.escape(fk)}"]`); if (n) n.focus({ preventScroll: true }); }
}
// the ads: the card's one ad (its size), then the full page's places, each on or off with its size
function adGroup() {
    const a = cardAd(S), page = S.ad && S.adPage;
    const prow = ([p, name, sizes, m]) => {
        const on = placeOn(p);
        const r = el("li", { class: "row" + (on ? "" : " off") }, sw("", on, v => setPlace(p, v ? 0 : -1), "pg-" + p),
            el("span", { class: "row-t" }, el("b", { text: name }), el("small", { text: m ? `Phones: ${m.replace("x", " × ")}` : "Wide screens only (1060 px and up)" })),
            on ? sizeSel(`${name}: size`, sizes.map(t => t.replace("x", " × ")), S.pg[p], v => setPlace(p, v), "dsz-" + p) : null);
        r.querySelector("input").setAttribute("aria-label", name);
        return r;
    };
    const n = (label, list, value, k, onpick) => el("label", { class: "mini" }, label, el("select", { class: "ed-sel", onchange: e => onpick(+e.target.value), "data-k": k }, list.map(x => el("option", { value: String(x), selected: x === value, text: String(x) }))));
    return el("section", { class: "grp" }, el("h3", { text: "Ads" }),
        sw("The card's ad", S.ad, v => set({ ad: v }), "ad"),
        S.ad ? el("div", { class: "fld" }, el("span", { class: "lbl", text: "Size" }), seg("Card ad size", CARD_AD.map(x => [x[0], x[1]]), a[0], v => set({ cardAd: CARD_AD.findIndex(x => x[0] === v) })),
            el("p", { class: "hint", text: a[0] === "double" ? "Two 300 × 250 side by side where the card is at least 610 px wide; phones and the narrow panels keep one." : `On phones: ${a[3].join(" × ")}. A size wider than the card is scaled down to fit, never up.` })) : null,
        S.ad ? el("div", { class: "fld" }, el("span", { class: "lbl", text: "Place in the card" }), seg("Ad place", PLACES, S.adPos, v => set({ adPos: v }))) : null,
        S.ad ? sw("Full page: more ad places once a reader asks", S.adPage, v => set({ adPage: v }), "adpage") : null,
        page ? el("ol", { class: "rows" }, PLACE.map(prow)) : null,
        page && placeOn("feed") ? el("div", { class: "fld mini-row" }, n("An ad between answers every", [1, 2, 3, 4, 5], S.feedEvery, "fe", v => set({ feedEvery: v })), n("answers, at most", [0, 1, 2, 3, 4], S.feedMax, "fm", v => set({ feedMax: v }))) : null,
        S.ad ? el("p", { class: "hint", text: "Tip: switch on Edit Ads above the demo to change sizes, remove ads and add them back right in the frame." }) : null);
}
// drag a section row by its handle (mouse, pen or touch): the row follows the pointer, the others make room, the demo follows live
function dragRow(e, id) {
    if (e.button > 0) return;
    const h = e.currentTarget, row = h.closest("li"), list = row.parentElement, scroller = $("dr-body");
    e.preventDefault();
    // listen on the window: moving the row in the list would drop a pointer capture on its handle
    const grab = e.clientY - row.getBoundingClientRect().top;
    let y = e.clientY, raf = 0;
    row.classList.add("dragging");
    const movable = () => Array.from(list.querySelectorAll("li[data-id]")).filter(r => r !== row && r.dataset.id !== "ask");
    const place = () => {
        row.style.transform = "";
        const before = movable().find(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; }) || list.querySelector('li[data-id="ask"]');
        if (before !== row.nextElementSibling) {
            list.insertBefore(row, before);
            const o = Array.from(list.querySelectorAll("li[data-id]")).map(r => r.dataset.id);
            set({ order: o }, { drawer: false });
        }
        row.style.transform = `translateY(${y - grab - row.getBoundingClientRect().top}px)`;
        const sb = scroller.getBoundingClientRect();
        if (y < sb.top + 40) scroller.scrollTop -= 12; else if (y > sb.bottom - 40) scroller.scrollTop += 12;
    };
    const mv = ev => { y = ev.clientY; cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    const up = ev => {
        cancelAnimationFrame(raf);
        if (ev && ev.type === "pointerup") { y = ev.clientY; place(); } // the last move may still be waiting for its frame
        removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        row.classList.remove("dragging"); row.style.transform = "";
        renderDrawer();
        const g = $("dr-body").querySelector(`[data-k="grip-${CSS.escape(id)}"]`); if (g) g.focus({ preventScroll: true });
    };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
}
function openDrawer(on) {
    $("drawer").hidden = !on;
    $("scrim").hidden = !on;
    $("build-btn").setAttribute("aria-expanded", String(on));
    if (on) { renderDrawer(); $("dr-x").focus(); } else $("build-btn").focus();
}

/* ---------------- "Get the settings": MUST values + share link ---------------- */
// = public/lib/config.js dashSettings(): the Companion dashboard's settings object for this setup
function dashSettings(s) {
    const secs = sections(s), on = id => secs.includes(id);
    return { sections: secs.filter(id => !NOT_SECTION.includes(id)), share: on("share"), summary: on("summary"), questions: on("questions"), askBox: on("ask"), alsoLike: on("also"), listenArticle: on("listen"), voiceAsk: false,
        alsoFeed: DEMO.articleFeed, alsoSources: ["similar"], ad: s.ad, adPos: s.adPos, adViewPos: "thread", title: s.title.trim() || TITLE_DEFAULT, logo: "", theme: s.theme, accent: s.accent, chatMax: 5,
        mode: s.mode, side: "right", offset: 16, expand: true, poll: DEMO.poll, videoFeed: DEMO.videoFeed, videoAdTag: "", newsletterUrl: DEMO.newsletterUrl,
        newsletterPrivacy: DEMO.newsletterPrivacy, newsletterText: DEMO.newsletterText, newsletterList: DEMO.newsletterList };
}
function mustOf(s) {
    const rows = mustRows({ id: "<widget id>", settings: dashSettings(s) }, "<dashboard address>");
    const extra = [];
    if (!s.helpful) extra.push(["ui.aianswer.helpful", "false"]);
    if (s.scope && s.scope !== "article") extra.push(["ui.aianswer.scope", s.scope]); // patch 224; needs the Neuwo index of the site's stories
    if (s.ad) extra.push(["ui.aianswer.adTrigger", "ready"]);
    // patches 268 / 269: the newsroom's address and the site's comment list are the site's own (the demo has neither)
    if (s.on.includes("report")) extra.push(["ui.aianswer.reportEmail", "<the newsroom's corrections address>"]);
    if (s.on.includes("comments")) extra.push(["ui.aianswer.commentsList", "<CSS selector of the site's comment list>"]);
    if (s.on.includes("liveblog")) extra.push(["ui.aianswer.liveList", "<CSS selector of the site's live-blog list>"]); // patch 278
    if (s.on.includes("sponsor")) extra.push(["ui.aianswer.sponsorFeed", DEMO.sponsorFeed], ["ui.aianswer.sponsorFaq", "true"]);
    // the card's ad is the card node's own template: its sizes set the ad's size (phones: the Mobile column)
    if (s.ad) {
        const a = cardAd(s);
        if (a[0] === "double") extra.push(["template (the node's ad template)", "<template with 300x250>"], ["ui.aianswer.adDouble", "same"]); // patch 222
        else extra.push(["template (the node's ad template)", `<template with ${a[0]}>`]);
        if (a[0] !== "double" && a[3].join("x") !== a[0]) extra.push(["template (the node's ad template)", `<template with ${a[3].join("x")}>`, "Mobile"]);
    }
    // patch 218: full screen as an ad page; one in-line template per place, the phone templates in the Mobile column
    const on = PIDS.filter(p => s.pg[p] >= 0);
    if (s.ad && s.adPage && on.length) {
        extra.push(["ui.aianswer.pageAds", on.join(",")],
            ["ui.aianswer.pageAdTemplates", on.map(p => `${p}:<${placeOf(p)[2][s.pg[p]]} template>`).join(",")]);
        const mob = on.filter(p => placeOf(p)[3]);
        if (mob.length) extra.push(["ui.aianswer.pageAdTemplates", mob.map(p => `${p}:<${placeOf(p)[3]} template>`).join(","), "Mobile"]);
        if (on.includes("feed") && s.feedEvery !== 2) extra.push(["ui.aianswer.pageFeedEvery", String(s.feedEvery)]);
        if (on.includes("feed") && s.feedMax !== 2) extra.push(["ui.aianswer.pageFeedMax", String(s.feedMax)]);
    }
    return { rows, extra };
}
const NODE = "Main image (its figure)";
function mustText() {
    const m = mustOf(S), line = ([k, v, dev]) => `<site>\t${NODE}\t${k}\t${dev || "Any"}\t(check in MUST)\t${v}`;
    return ["site\tnode\tproperty\tdevice\tcurrent\tnew", ...m.rows.map(line), ...(m.extra.length ? ["", "# Also needed (the dashboard does not write these yet):", ...m.extra.map(line)] : [])].join("\n");
}
async function copy(text, what) {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied.`); }
    catch (e) { toast(`Copy did not work here: select the ${what.toLowerCase()} and copy it by hand.`); }
}
function openModal() {
    const m = mustOf(S);
    const L = ["Site", "Node", "Property", "Device", "Current", "New"];
    const tr = ([k, v, dev]) => el("tr", {}, el("td", { class: "mut", "data-l": L[0], text: "<site>" }), el("td", { "data-l": L[1], text: NODE }), el("td", { "data-l": L[2] }, el("code", { text: k })), el("td", { "data-l": L[3], text: dev || "Any" }),
        el("td", { class: "mut", "data-l": L[4], text: "Check in MUST" }), el("td", { "data-l": L[5] }, el("code", { class: "v", text: v })));
    const link = shareLink();
    $("md-body").replaceChildren(
        el("section", {}, el("h3", { text: "Share this setup" }), el("p", { class: "hint", text: framed ? "This code holds the whole setup: add it to the end of the demo's link, and the demo opens with this exact card." : "This link opens the demo with this exact card: the mode, the sections, the colour and the ad places." }),
            el("div", { class: "cp" }, el("input", { class: "txt", readonly: true, value: link, "aria-label": "Setup code", onfocus: e => e.target.select() }), el("button", { type: "button", class: "btn", onclick: () => copy(link, framed ? "Setup code" : "Link"), text: framed ? "Copy Code" : "Copy Link" }))),
        el("section", {}, el("h3", { text: "MUST values" }),
            el("p", { class: "hint", text: "How: open the site's script in MUST, then the in-line node on the article's main image. Set each value in the Any column and save. If the node already has the property in a device column, set it there: a device column beats Any." }),
            el("div", { class: "tbl" }, el("table", {}, el("thead", {}, el("tr", {}, ["Site", "Node", "Property", "Device", "Current", "New"].map(h => el("th", { scope: "col", text: h })))),
                el("tbody", {}, m.rows.map(tr), m.extra.length ? el("tr", { class: "sub" }, el("td", { colspan: "6", text: "Also needed for this setup (the dashboard does not write these yet)" })) : null, m.extra.map(tr)))),
            el("p", { class: "hint", text: `Effect: the card shows in ${MODES.find(x => x[0] === S.mode)[1]} mode with ${sections(S).length} sections${S.ad ? ` and its ${cardAd(S)[1]} ad` : ""}${S.ad && S.adPage && PIDS.some(placeOn) ? `; the full page adds ${PIDS.filter(placeOn).map(p => placeOf(p)[1].toLowerCase()).join(", ")}` : ""}. Replace the demo feed and newsletter addresses with your own; <dashboard address>/p/<widget id> is your Companion dashboard's gateway.` }),
            el("p", { class: "md-act" }, el("button", { type: "button", class: "btn", onclick: () => copy(mustText(), "MUST values"), text: "Copy MUST Values" }))));
    const d = $("modal");
    if (!d.open) d.showModal();
}

/* ---------------- the website around the demo: mode tabs, the modes gallery, the widget grid ---------------- */
const MODE_TEXT = {
    anchored: "The card sits under the main image; a question opens the full page, with more ad places.",
    inline: "The conversation grows inside the card, in the article: the page around it stays.",
    lightbox: "A question opens a window over the dimmed article; closing it goes back to reading.",
    floating: "No card in the article: an Ask AI button in the corner opens a panel.",
    sidebar: "A round button on the edge opens a full-height side panel.",
    compact: "One line and the ask box, with the 300 × 250 ad right beside it.",
    anchoredFloat: "The card in the article, plus an Ask AI button after the reader scrolls past it."
};
// a small wireframe of each mode: the page, the article lines, and the card in Neuwo blue
function miniMode(id) {
    const page = '<rect x="1" y="1" width="158" height="108" rx="8" class="mm-pg"/><rect x="1" y="1" width="158" height="12" rx="6" class="mm-bar"/>';
    const lines = (y0, n, x = 14, w = 132) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y0 + i * 8}" width="${i % 3 === 2 ? w * 0.7 : w}" height="3" rx="1.5" class="mm-ln"/>`).join("");
    const img = '<rect x="14" y="20" width="132" height="26" rx="3" class="mm-img"/>';
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="mm-card"/><rect x="${x + 5}" y="${y + 5}" width="${w * 0.4}" height="3" rx="1.5" class="mm-ct"/>`;
    const pill = '<rect x="118" y="92" width="32" height="10" rx="5" class="mm-card"/>';
    const body = {
        anchored: img + card(14, 50, 132, 22) + lines(78, 3),
        inline: img + card(14, 50, 132, 44) + '<rect x="96" y="60" width="42" height="7" rx="3.5" class="mm-me"/><rect x="20" y="71" width="80" height="3" rx="1.5" class="mm-ct"/><rect x="20" y="78" width="64" height="3" rx="1.5" class="mm-ct"/>',
        lightbox: img + lines(52, 6) + '<rect x="1" y="13" width="158" height="96" class="mm-dim"/>' + card(34, 22, 92, 78),
        floating: img + lines(52, 6) + card(92, 44, 58, 58),
        sidebar: img.replace('width="132"', 'width="96"') + lines(52, 6, 14, 96) + card(114, 13, 45, 96),
        compact: img + card(14, 50, 84, 16) + '<rect x="104" y="50" width="42" height="34" rx="3" class="mm-ad"/>' + lines(90, 2, 14, 84),
        anchoredFloat: lines(20, 9) + pill,
        page: '<rect x="30" y="17" width="100" height="9" rx="2" class="mm-ad"/><rect x="8" y="30" width="16" height="62" rx="2" class="mm-ad"/><rect x="136" y="30" width="16" height="62" rx="2" class="mm-ad"/>'
            + '<rect x="92" y="32" width="38" height="7" rx="3.5" class="mm-me"/><rect x="30" y="44" width="80" height="3" rx="1.5" class="mm-ln"/><rect x="30" y="51" width="64" height="3" rx="1.5" class="mm-ln"/><rect x="58" y="60" width="44" height="26" rx="2" class="mm-ad"/>'
            + '<rect x="30" y="95" width="100" height="9" rx="2" class="mm-ad"/>'
    }[id];
    return `<svg class="mm" viewBox="0 0 160 110" aria-hidden="true">${page}${body}</svg>`;
}
// the two captions of the modes that differ only once a reader asks: at rest, then after the question
const AT_REST = {
    anchored: ["Anchored: the card sits in the article, under the main image.", "Anchored: a question expands it to the full page, with more ad places.", "Anchored: the card sits in the article. Tap a question to expand it to the full page."],
    inline: ["Inline: the card sits in the article, under the main image.", "Inline: the conversation grows inside the card; the article stays around it.", "Inline: the card sits in the article. Tap a question: the conversation grows inside the card."],
    lightbox: ["Lightbox: the card sits in the article, under the main image.", "Lightbox: a question opens a window over the dimmed article.", "Lightbox: the card sits in the article. Tap a question: a window opens over the dimmed article."]
};
const PAGE_TEXT = "After a question, the conversation becomes its own page, with ads on top, bottom, rails and between answers.";
const SEC_ICON = { listen: "♪", summary: "≡", facts: "✓", who: "@", simple: "Aa", poll: "%", quiz: "?", timeline: "↧", sponsor: "★", shop: "€", video: "▶", newsletter: "✉", also: "+", questions: "…", ask: "›", follow: "◉", saved: "⚑", share: "↗", numbers: "#", terms: "i", calendar: "31", places: "◎", resume: "↧", phone: "▯", report: "⚑", comments: "❝", steps: "☑", match: "vs", readlang: "文", quote: "❞", comfort: "Aa", explain: "?!", liveblog: "●", changed: "Δ", sources: "§" };
function buildSite() {
    $("mode-tabs").replaceChildren(...MODES.map(([v, t]) => el("button", { type: "button", role: "radio", class: "mt", "data-mode": v, onclick: () => pickMode(v) },
        el("span", { class: "mt-pic" }), el("span", { class: "mt-t", text: t }))));
    // the full page is not an 8th mode: it is the view a question opens (anchored), or the expand button opens (the others)
    $("mode-tabs").append(el("button", { type: "button", role: "radio", class: "mt mt-page", "data-mode": "page", onclick: () => showAdPage() }, el("span", { class: "mt-pic" }), el("span", { class: "mt-t", text: "Full page" })));
    $("mode-tabs").querySelectorAll(".mt-pic").forEach((n, i) => n.insertAdjacentHTML("afterbegin", miniMode(i < MODES.length ? MODES[i][0] : "page")));
    $("mode-grid").replaceChildren(...MODES.map(([v, t]) => {
        const c = el("article", { class: "mg" }, el("div", { class: "mg-pic" }), el("h3", { text: t }), el("p", { text: MODE_TEXT[v] }),
            el("button", { type: "button", class: "lnk", onclick: () => { $("demo").scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }); setTimeout(() => pickMode(v), reduced() ? 0 : 600); }, text: "Try It in the Demo" }));
        c.firstChild.insertAdjacentHTML("afterbegin", miniMode(v));
        return c;
    }), (() => {
        const c = el("article", { class: "mg mg-page" }, el("div", { class: "mg-pic" }), el("h3", { text: "Full page" }), el("p", { text: "Not a mode: the page a question opens, with five more ad places around the conversation." }),
            el("button", { type: "button", class: "lnk", onclick: () => showAdPage(), text: "See the Full Page" }));
        c.firstChild.insertAdjacentHTML("afterbegin", miniMode("page"));
        return c;
    })());
    // the grid: the card's own order (ask last), the new widgets marked with their state
    $("widget-grid").replaceChildren(...DEF.order.map(id => SEC.find(x => x[0] === id)).map(([id, name, sub, isNew]) => el("article", { class: "wg" + (isNew ? " wg-n" : ""), "data-id": id },
        el("span", { class: "wg-i", "aria-hidden": "true", text: SEC_ICON[id] }), isNew ? el("span", { class: "wg-new", text: "New · not live yet" }) : null, el("h3", { text: name }), el("p", { text: sub }),
        id === "ask" ? el("span", { class: "wg-fix", text: "Always on, always last" })
            : sw("In the demo", S.on.includes(id), v => {
                set({ on: v ? S.on.concat(id) : S.on.filter(x => x !== id) });
                if (!frameSeen()) toast(`${name}: ${v ? "added to" : "removed from"} the card in the demo.`, ["See It", () => { ui.seen = true; syncSite(); toCard(); }]);
            }, "wg-" + id))));
    $("dev-seg").replaceChildren(seg("Demo width", WIDTHS.map(w => [w[0], w[1]]), S.width, v => set({ width: v })));
}
function syncSite() {
    const here = $("here"); if (here) here.hidden = ui.seen || ui.open || ui.pageTile || ["floating", "sidebar"].includes(S.mode);
    $("mode-tabs").querySelectorAll(".mt").forEach(b => b.setAttribute("aria-checked", String(ui.pageTile ? b.dataset.mode === "page" : b.dataset.mode === S.mode)));
    $("mode-now").textContent = ui.pageTile ? PAGE_TEXT : MODE_TEXT[S.mode];
    $("edit-btn").setAttribute("aria-pressed", String(ui.edit));
    $("frame").classList.toggle("editing", ui.edit);
    $("widget-grid").querySelectorAll(".wg").forEach(c => {
        const on = S.on.includes(c.dataset.id), inp = c.querySelector("input");
        c.classList.toggle("on", on);
        if (inp) inp.checked = on;
    });
    $("dev-seg").querySelectorAll(".seg-b").forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === `Demo width-${S.width}`)));
    $("count-on").textContent = String(sections(S).length);
}


/* ---------------- the mode tour: picking a mode plays what makes it different, inside the frame ---------------- */
// Anchored, inline and lightbox draw the same card at rest: they differ only once a reader asks. So a click on a mode scrolls the
// article to the card (or to the corner button), taps a suggested question and lets the conversation open that mode's way.
// Any click, key, wheel or touch from the visitor inside the frame stops it.
let tour = 0;
const wait = ms => new Promise(r => setTimeout(r, reduced() ? Math.min(ms, 120) : ms));
const tourQ = () => ART.questions[0].q;
function viewTo(top) { $("view").scrollTo({ top: Math.max(0, top), behavior: reduced() ? "auto" : "smooth" }); }
function cardBox() {
    const c = mount.querySelector(".compact-row, .card"), v = $("view");
    if (!c) return { top: v.scrollTop, bottom: v.scrollTop };
    const vr = v.getBoundingClientRect(), r = c.getBoundingClientRect();
    return { top: r.top - vr.top + v.scrollTop, bottom: r.bottom - vr.top + v.scrollTop };
}
async function tap(sel, live) {
    const n = document.querySelector(sel);
    if (!n || !live()) return null;
    n.classList.add("tour-tap");
    await wait(700);
    n.classList.remove("tour-tap");
    return live() ? n : null;
}
async function typeIn(sel, text, live) {
    const n = document.querySelector(sel);
    if (!n) return false;
    for (let i = 1; i <= text.length; i++) { if (!live()) return false; n.value = text.slice(0, i); await wait(28); }
    return live();
}
// "Try It in the Demo" (Answers from the whole site): the card in Whole site scope asks the network question
async function trySite() {
    stopTour();
    const id = ++tour, live = () => id === tour;
    if (["floating", "sidebar", "compact"].includes(S.mode)) set({ mode: "anchored" });
    ui.thread = []; ui.open = false; ui.full = false; ui.menu = false; ui.seen = true;
    set({ scope: "site", on: S.on.includes("questions") ? S.on : [...S.on, "questions"] });
    $("demo").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    $("tour-cap").textContent = "Whole site: the question is answered from several Courier stories, each sentence with its numbered source.";
    $("frame").classList.remove("shown"); $("frame").classList.add("touring");
    try {
        await wait(700); if (!live()) return;
        const b = mount.querySelector(".c-q-site"); if (!b) return;
        const v = $("view"); viewTo(b.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 220); await wait(1100); if (!live()) return;
        if (!await tap(".card .c-q-site", live)) return;
        ask(SITE_TRY, "card");
    } finally { if (live()) { $("frame").classList.remove("touring"); $("frame").classList.add("shown"); } }
}
function stopTour() { tour++; $("frame").classList.remove("touring", "shown"); }
// when most of the demo frame is off screen, scroll the page so the mode tiles sit under the top bar and the frame below them
function frameIntoView() {
    const r = $("frame").getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 64);
    if (seen < Math.min(r.height, innerHeight - 64) * 0.6) scrollBy({ top: $("mode-tabs").getBoundingClientRect().top - 76, behavior: reduced() ? "auto" : "smooth" }); // the tiles stay in reach above the frame
}
// a mode tile: the modes that differ only once a reader asks (anchored, inline, lightbox) are shown at rest, with the first
// question pulsing, and wait for the visitor's tap; the others play their short tour. Play the Tour plays every mode.
function pickMode(m) {
    if (!AT_REST[m]) return showMode(m);
    stopTour(); frameIntoView();
    ui.seen = true; ui.thread = []; ui.open = false; ui.full = false; ui.menu = false;
    set({ mode: m });
    $("tour-cap").textContent = AT_REST[m][2];
    $("frame").classList.add("shown");
    setTimeout(() => { // after the page scroll of frameIntoView has settled
        // the question to tap in view, with as much of the card above it as fits in the visible part of the frame
        const v = $("view"), vr = v.getBoundingClientRect(), qb = document.querySelector(".card .c-q:not(.c-q-sp)");
        if (!qb) return viewTo(cardBox().top - 150);
        qb.classList.add("invite");
        const seenH = Math.min(vr.bottom, innerHeight) - Math.max(vr.top, 64), qTop = qb.getBoundingClientRect().top - vr.top + v.scrollTop;
        viewTo(Math.min(cardBox().top - 24, qTop - Math.max(120, seenH - 140)));
    }, reduced() ? 0 : 450);
}
async function showMode(m) {
    const id = ++tour, live = () => id === tour;
    frameIntoView();
    ui.seen = true;
    $("frame").classList.remove("shown");
    ui.thread = []; ui.open = false; ui.full = false; ui.menu = false;
    set({ mode: m });
    $("tour-cap").textContent = `${MODES.find(x => x[0] === m)[1]}: ${MODE_TEXT[m]}`;
    $("frame").classList.add("touring");
    const q = tourQ(), box = cardBox();
    try {
        if (m === "floating" || m === "sidebar") {
            viewTo(box.top - 40); await wait(900);
            if (!await tap(m === "floating" ? ".vp-pill" : ".vp-edge", live)) return;
            openPanel(m === "floating" ? "pill" : "edge"); await wait(800);
            if (!await tap(".cv .c-q:not(.c-q-sp)", live)) { if (!await typeIn(".cv .c-in", q, live)) return; }
            ask(q, ui.via);
        } else if (m === "anchoredFloat") {
            viewTo(box.top - 24); await wait(1300); if (!live()) return;
            viewTo(box.bottom + 260); await wait(1100); if (!live()) return;
            const pill = vp.querySelector(".vp-pill"); if (pill) pill.hidden = false;
            if (!await tap(".vp-pill", live)) return;
            backToCard(); await wait(1300);
            if (document.querySelector(".card .c-q:not(.c-q-sp)")) { if (!await tap(".card .c-q:not(.c-q-sp)", live)) return; }
            else if (!await typeIn(".card .c-in", q, live)) return;
            ask(q, "card");
        } else {
            // anchored, inline, lightbox look the same at rest: show the card in the article first, then what a question does
            const two = AT_REST[m];
            if (two) { $("tour-cap").textContent = two[0]; viewTo(box.top - 150); await wait(2400); if (!live()) return; viewTo(box.top - 24); await wait(600); }
            else { viewTo(box.top - 24); await wait(m === "compact" ? 2000 : 1000); }
            const qb = m === "compact" ? null : document.querySelector(".card .c-q:not(.c-q-sp)");
            if (qb) { if (!await tap(".card .c-q:not(.c-q-sp)", live)) return; }
            else { if (!await typeIn(".card .c-in", q, live) || !await tap(".card .c-go", live)) return; const n = document.querySelector(".card .c-in"); if (n) n.value = ""; }
            ask(q, "card");
            if (two) $("tour-cap").textContent = two[1];
            // inline: keep some article above the card, so it reads as part of the page
            if (m === "inline" || m === "compact") { await wait(900); if (live()) viewTo(cardBox().top - (m === "inline" ? 150 : 24)); }
        }
        await wait(2600);
    } finally { if (live()) { $("frame").classList.remove("touring"); $("frame").classList.add("shown"); } } // the caption stays, so the result is labelled
}
["pointerdown", "keydown", "wheel", "touchstart"].forEach(t => $("frame").addEventListener(t, e => { if (e.isTrusted && $("frame").classList.contains("touring")) stopTour(); }, { passive: true, capture: true }));
$("frame").addEventListener("pointerdown", e => { if (e.isTrusted) $("frame").classList.remove("shown"); }, { passive: true, capture: true });

/* ---------------- start ---------------- */
buildSite();
// the frame opens at the card, its marker in view; again when the fonts arrive (they change the text's height), unless the view was moved since
let openedAt = -1;
function openAtCard() {
    const v = $("view");
    if (ui.open || ["floating", "sidebar"].includes(S.mode) || (openedAt >= 0 && Math.abs(v.scrollTop - openedAt) > 1)) return;
    v.scrollTo({ top: Math.max(0, cardBox().top - 130), behavior: "instant" }); openedAt = v.scrollTop;
}
requestAnimationFrame(openAtCard);
document.fonts.addEventListener("loadingdone", openAtCard);
{   // the mode tiles scroll sideways on narrow screens: fade the edge that has more
    const t = $("mode-tabs"), cue = () => { const more = t.scrollWidth - t.clientWidth > 4; t.classList.toggle("more-r", more && t.scrollLeft + t.clientWidth < t.scrollWidth - 4); t.classList.toggle("more-l", more && t.scrollLeft > 4); };
    t.addEventListener("scroll", cue, { passive: true }); addEventListener("resize", cue); cue();
}
$("build-btn").addEventListener("click", () => openDrawer($("drawer").hidden));
$("replay-btn").addEventListener("click", () => showMode(S.mode));
$("site-try").addEventListener("click", trySite);
$("dr-x").addEventListener("click", () => openDrawer(false));
$("scrim").addEventListener("click", () => openDrawer(false));
$("reset-btn").addEventListener("click", () => { S = clone(DEF); set({}); });
$("dr-get").addEventListener("click", openModal);
$("get-btn2").addEventListener("click", openModal);
// "Looks like your site": each press gives the card in the demo the next made-up brand (accent, theme, title)
const LOOKS = [["#c8102e", "light", "Ask the Courier"], ["#2e7d32", "light", "Courier Answers"], ["#1f4e79", "light", "Ask our newsroom"]];
let lookAt = -1;
$("look-try").addEventListener("click", () => { lookAt = (lookAt + 1) % LOOKS.length; const [accent, theme, title] = LOOKS[lookAt]; stopTour(); set({ accent, theme, title }); $("demo").scrollIntoView(); });
$("md-x").addEventListener("click", () => $("modal").close());
$("modal").addEventListener("click", e => { if (e.target === $("modal")) $("modal").close(); });
addEventListener("keydown", e => {
    if (e.key !== "Escape" || $("modal").open) return;
    if (!$("drawer").hidden) openDrawer(false);
    else if (ui.menu) { ui.menu = false; render(); }
    else if (ui.full && S.mode !== "anchored") { ui.full = false; render(); }
    else if (ui.open) close();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => S.theme === "auto" && render());
new MutationObserver(() => S.theme === "auto" && render()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
function restore() {
    const s = decode(hashCode());
    if (s && encode(s) !== encode(S)) { S = s; ui.open = false; ui.full = false; set({}); }
    cleanAddress();
}
addEventListener("hashchange", restore);
S = decode(hashCode()) || S;
set({});
cleanAddress();
// "See the Full Page": the anchored mode, three questions, so every place of the page shows
async function showAdPage() {
    const t = ++tour;
    $("demo").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    ui.thread = []; ui.open = false; ui.full = false; ui.menu = false; ui.botClosed = false;
    set({ mode: "anchored", ad: true, adPage: true });
    ui.pageTile = true; syncSite();
    $("frame").classList.add("touring"); $("tour-cap").textContent = "Full page: a page of its own, with more ad places";
    await wait(reduced() ? 50 : 700);
    for (const x of ART.questions.slice(0, 3)) { if (t !== tour) return; ask(x.q, "card"); await wait(reduced() ? 300 : 1500); }
    await wait(1200);
    if (t === tour) { $("frame").classList.remove("touring"); $("frame").classList.add("shown"); }
}
$("adpage-btn").addEventListener("click", showAdPage);
// the new widgets up close (tiles from the product page): "Try It" switches the widget on and shows it in the card
document.getElementById("new-widgets")?.addEventListener("click", e => {
    const b = e.target.closest("[data-try]"); if (!b) return;
    const id = b.dataset.try; if (!SEC.some(x => x[0] === id)) return;
    if (!S.on.includes(id)) set({ on: S.on.concat(id) });
    ui.seen = true; syncSite(); toCard();
    toast(`${SEC.find(x => x[0] === id)[1]}: on in the demo card.`);
});
// "The ad travels with the conversation": the IAB sizes take turns in the card picture until the visitor picks one
{
    const btns = [...document.querySelectorAll("#asSizes button")], img = $("asAd");
    let i = 0, auto = !reduced(), seen = false;
    // the next ad is decoded first, so the card never shows an empty place; each ad shows at its real size in CSS pixels (the pictures are 2x),
    // only one taller than 290 px (half page) or wider than the card (leaderboard) shrinks
    let want = 0;
    const vid = $("asVid"), cap = $("asCap");
    const show = j => {
        i = want = j; btns.forEach((b, k) => b.setAttribute("aria-pressed", k === j));
        const name = btns[j].querySelector("b").textContent;
        if (btns[j].dataset.sz === "video") { // the video ad: muted, in a 16:9 player; the picture stays until the video can play
            vid.preload = "auto";
            const on = () => { if (want !== j) return; img.hidden = true; vid.hidden = false; cap.textContent = `${name} · 16:9 player, plays muted`; vid.play().catch(() => {}); };
            vid.readyState >= 2 ? on() : vid.addEventListener("loadeddata", on, { once: true });
            return;
        }
        const [w, h] = btns[j].dataset.sz.split("x"), next = new Image();
        next.src = sampleUrl(w, h);
        next.decode().catch(() => {}).then(() => { if (want !== j) return; vid.pause(); vid.hidden = true; img.hidden = false; img.src = next.src; img.style.aspectRatio = `${w}/${h}`; /* no width/height attributes: blocker lists hide img[width="728"][height="90"] */ img.style.width = Math.round(w * Math.min(1, 290 / h)) + "px"; cap.textContent = `${name} · ${w} × ${h}`; });
    };
    btns.forEach((b, j) => b.addEventListener("click", () => { auto = false; show(j); }));
    new IntersectionObserver(es => { seen = es.some(x => x.isIntersecting); }, { threshold: .4 }).observe(img.closest(".ad-show"));
    setInterval(() => { if (auto && seen && !document.hidden) show((i + 1) % btns.length); }, 2800);
    btns.forEach(b => { if (b.dataset.sz !== "video") { const im = new Image(); im.src = sampleUrl(...b.dataset.sz.split("x")); } });
}
$("edit-btn").addEventListener("click", () => { ui.edit = !ui.edit; stopTour(); syncSite(); render(); if (!$("drawer").hidden) renderDrawer(); toast(ui.edit ? "Edit Ad Places: change a size, remove an ad, or add one back, right in the demo." : "Edit Ad Places is off."); });
window.__demo = { get state() { return S; }, set, CARD_AD, PLACE, showAdPage, encode, decode, mustOf, ask, ui, showMode, stopTour, get touring() { return $("frame").classList.contains("touring"); } };

/* light and dark: the choice is kept, and the product page reads the same one */
const themeBtn = $("theme-btn"), root = document.documentElement;
const showTheme = () => { const dark = root.dataset.neuwoTheme === "dark"; themeBtn.setAttribute("aria-pressed", dark); document.querySelector("meta[name=theme-color]").content = dark ? "#060a14" : "#f8f9fd"; };
themeBtn.addEventListener("click", () => { root.dataset.neuwoTheme = root.dataset.neuwoTheme === "dark" ? "light" : "dark"; try { localStorage.setItem("neuwo-theme", root.dataset.neuwoTheme); } catch {} showTheme(); });
showTheme();
