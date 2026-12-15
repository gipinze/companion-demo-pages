// The MUST values a widget's settings write (the card reads only MUST). The same names, values and defaults as the SDK's
// aianswerSettings.js: patch 185 (the card), 186 (where its ad sits), 187 (the sources of "You might also like"), 188 (the
// Neuwo blue accent), 189 (the display mode). Used by the Widgets and Install pages (app.js) and by test/smoke.mjs.

export const ACCENT_DEFAULT = "#0aa5c3";
// patch 195: the card's sections in the SDK's default order (aianswer/sections DEFAULT_SECTIONS); `ask` is always last
export const SECTIONS = [
    ["listen", "Listen to this article"],
    ["summary", "AI summary"],
    ["also", "You might also like"],
    ["questions", "Suggested questions"],
    ["ask", "Ask box"]
];
export const SECTIONS_DEFAULT = SECTIONS.map(x => x[0]);
// patches 196-203: the widgets, off until switched on (their id joins the order list, before the ask box)
export const WIDGETS = [
    ["facts", "Key facts"],
    ["who", "Who and what is in this story"],
    ["simple", "Explain simply / Translate"],
    ["poll", "Reader poll"],
    ["quiz", "Quiz"],
    ["timeline", "Timeline (earlier articles)"],
    ["sponsor", "Sponsored question"],
    ["shop", "Shop the article"],
    ["video", "Related video"], // patch 214
    ["newsletter", "Newsletter sign-up"] // patch 215
];
export const WIDGET_IDS = WIDGETS.map(x => x[0]);
export const sectionName = id => (SECTIONS.concat(WIDGETS).find(x => x[0] === id) || [id, id])[1];
/** the widgets switched on (in the order list) */
export const widgetsOn = s => (Array.isArray(s && s.sections) ? s.sections : []).filter((x, i, a) => WIDGET_IDS.includes(x) && a.indexOf(x) === i);
/** = the SDK's sectionPlan order rule: known ids, each once, `ask` last; the built-in ones missing keep their default place. */
export function sectionsOf(s) {
    const known = SECTIONS_DEFAULT.concat(WIDGET_IDS);
    const list = (Array.isArray(s && s.sections) ? s.sections : []).filter((x, i, a) => known.includes(x) && a.indexOf(x) === i);
    const a = list.indexOf("ask");
    if (a >= 0) list.splice(a, 1);
    SECTIONS_DEFAULT.forEach(id => { if (id !== "ask" && !list.includes(id)) list.push(id); });
    list.push("ask");
    return list;
}
// patch 186: the card's ad row, then the full-screen view's
export const AD_POS = [
    ["top", "Under the card header"],
    ["afterSummary", "After the summary"],
    ["afterAlso", "After “You might also like”"],
    ["aboveAsk", "Under the questions, above the ask box"],
    ["belowAsk", "At the bottom of the card"],
    ["afterQuiz", "Next to the quiz’s score (needs the quiz)"] // patch 200
];
export const AD_VIEW_POS = [
    ["thread", "Under the answers"],
    ["top", "Above the answers"],
    ["aboveAsk", "Pinned above the ask box (screens 700 px high or more)"]
];
// patch 189: the display mode (AA_ASSIST_MODES); side / offset = patch 155's keys, for the floating parts
export const MODES = [
    ["anchored", "In the article, opens full screen"],
    ["inline", "In the article, the chat grows in the card"],
    ["lightbox", "In the article, opens as a window over the page"],
    ["floating", "A button in a bottom corner opens a panel"],
    ["sidebar", "A button on the side opens a side panel"],
    ["compact", "A small ask box in the article, the ad beside it"],
    ["anchoredFloat", "In the article + an “Ask AI” button after it"]
];
export const SIDES = [["right", "Right"], ["left", "Left"]];
export const modeOf = s => (MODES.some(m => m[0] === s.mode) ? s.mode : "anchored");
export const hasSide = m => m === "floating" || m === "sidebar" || m === "anchoredFloat";
export const hasOffset = m => m === "floating" || m === "anchoredFloat";
// patch 190: the corner parts keep clear of the page's sticky elements (on by default; the modes with a corner part)
export const hasAvoid = hasSide;
// patch 191: the expand button of an open conversation (on by default; the modes with a panel, a window or a chat in the card)
export const hasExpand = m => ["floating", "sidebar", "lightbox", "inline", "compact"].includes(m);
// patch 187: the sources, in the SDK's own order (a widget keeps its own order)
export const ALSO_SOURCES = [
    ["similar", "Similar articles"],
    ["trending", "Trending (most read)"],
    ["latest", "Latest"],
    ["section", "Same section"],
    ["picks", "Editor’s picks"]
];
export const ALSO_MODES = [
    ["mix", "One row, sources in turn (badges on the cards)"],
    ["tabs", "One tab per source"]
];

const on = (s, k, def) => (typeof s[k] === "boolean" ? s[k] : def);
export const sourcesOf = s => {
    const known = ALSO_SOURCES.map(x => x[0]);
    const list = (Array.isArray(s.alsoSources) ? s.alsoSources : ["similar"]).filter((x, i, a) => known.includes(x) && a.indexOf(x) === i);
    return list.length ? list : ["similar"];
};
// what each source needs before the card can fetch it (= the SDK's alsoNeeds); trending can always read the page's own most-read box
export function sourceNeeds(s) {
    const feed = !!(s.alsoFeed || "").trim();
    return {
        similar: [feed || !!(s.alsoSimilar || "").trim(), "the article feed or a similar-articles address"],
        trending: [true, ""],
        latest: [feed, "the article feed"],
        section: [feed, "the article feed"],
        picks: [!!(s.alsoPicksFeed || "").trim(), "the editor’s picks feed"]
    };
}
// the chosen sources that have their data, in the widget's order
export const usableSources = s => sourcesOf(s).filter(x => sourceNeeds(s)[x][0]);

export function mustRows(p, origin) {
    const s = p.settings || {};
    const ad = on(s, "ad", true);
    const also = on(s, "alsoLike", false) && usableSources(s).length > 0;
    const rows = [
        ["ui.aianswer.enabled", "true"],
        ["ui.aianswer.chat", "true"],
        ["ui.aianswer.assistant", "true"],
        ["ui.ai.apiBase", `${origin}/p/${p.id}`],
        ["ui.aianswer.summary", String(on(s, "summary", true))],
        ["ui.aianswer.questions", String(on(s, "questions", true))],
        ["ui.aianswer.askBox", String(on(s, "askBox", true))],
        ["ui.aianswer.alsoLike", String(also)],
        // "You might also like" and its sources (patch 187): written only when it is on
        ["ui.aianswer.alsoFeed", also ? (s.alsoFeed || "").trim() : ""],
        ["ui.aianswer.alsoSimilar", also ? (s.alsoSimilar || "").trim() : ""],
        ["ui.aianswer.alsoSources", also ? usableSources(s).join(",") : ""],
        ["ui.aianswer.alsoMode", also && usableSources(s).length > 1 ? s.alsoMode || "mix" : ""],
        ["ui.aianswer.alsoMax", also ? String(s.alsoMax || 6) : ""],
        ["ui.aianswer.alsoShow", also ? s.alsoShow || "open" : ""],
        ["ui.aianswer.alsoTrending", also && usableSources(s).includes("trending") ? (s.alsoTrending || "").trim() : ""],
        ["ui.aianswer.alsoTrendingFeed", also && usableSources(s).includes("trending") ? (s.alsoTrendingFeed || "").trim() : ""],
        ["ui.aianswer.alsoTrendingSelector", also && usableSources(s).includes("trending") ? (s.alsoTrendingSelector || "").trim() : ""],
        ["ui.aianswer.alsoPicksFeed", also && usableSources(s).includes("picks") ? (s.alsoPicksFeed || "").trim() : ""],
        ["ui.aianswer.alsoNotRead", also ? String(on(s, "alsoNotRead", true)) : ""],
        ["ui.aianswer.alsoMaxAgeDays", also ? String(s.alsoMaxAgeDays || 0) : ""],
        ["ui.aianswer.listenArticle", String(on(s, "listenArticle", false))],
        ["ui.aianswer.voiceAsk", String(on(s, "voiceAsk", false) && on(s, "askBox", true))],
        ["ui.aianswer.ad", String(ad)],
        // where the ad sits (patch 186): written only with the ad
        ["ui.aianswer.assistantAdPos", ad ? s.adPos || "aboveAsk" : ""],
        ["ui.aianswer.assistantAdViewPos", ad ? s.adViewPos || "thread" : ""],
        // the node is the main image: without noScale the ad is scaled to the image's width (and cropped on phones)
        ["ui.media.Banner.noScale", ad ? "true" : ""],
        ["ui.aianswer.assistantTitle", s.title || ""],
        ["ui.aianswer.brandLogo", s.logo || ""],
        ["ui.aianswer.theme", s.theme || "light"],
        ["ui.aianswer.accent", s.accent || ACCENT_DEFAULT],
        ["ui.aianswer.chatMax", String(s.chatMax || 5)],
        // the display mode (patch 189); side / offset only for the modes with a floating part
        ["ui.aianswer.assistantMode", modeOf(s)],
        ["ui.aianswer.side", hasSide(modeOf(s)) ? s.side || "right" : ""],
        ["ui.aianswer.offset", hasOffset(modeOf(s)) ? String(Number.isInteger(s.offset) ? s.offset : 16) : ""],
        // patch 190: on by default, so only "off" is written (and only for the modes with a corner part)
        ["ui.aianswer.assistantAvoid", hasAvoid(modeOf(s)) && s.avoid === false ? "false" : ""],
        // patch 191: on by default, so only "off" is written (and only for the modes that have the button)
        ["ui.aianswer.assistantExpand", hasExpand(modeOf(s)) && s.expand === false ? "false" : ""],
        // patch 194: the ⋮ menu's Terms of Use link (https only; empty = no Terms item, so no row)
        // patch 195: the order of the card's sections, written only when it is not the default
        ["ui.aianswer.assistantSections", sectionsOf(s).join(",") !== SECTIONS_DEFAULT.join(",") ? sectionsOf(s).join(",") : ""],
        // patches 196-203: each widget's own values, only when it is switched on
        ...widgetRows(s),
        ["ui.aianswer.assistantTermsUrl", /^https:\/\/[^\s"'<>]+$/i.test(String(s.termsUrl || "").trim()) ? String(s.termsUrl).trim() : ""]
    ];
    return rows.filter(([, v]) => v !== "");
}

const httpsOk = v => (/^https:\/\/[^\s"'<>]+$/i.test(String(v || "").trim()) ? String(v).trim() : "");
/** the reader poll as the SDK reads it: {id, q, a: [2-4]} (null when incomplete) */
export function pollOf(s) {
    const p = s && s.poll;
    if (!p || typeof p !== "object") return null;
    const a = (Array.isArray(p.a) ? p.a : []).map(x => String(x || "").trim()).filter(Boolean).slice(0, 4);
    const id = String(p.id || "").trim();
    const q = String(p.q || "").trim();
    return /^[a-z0-9-]{1,32}$/.test(id) && q && a.length >= 2 ? { id, q, a } : null;
}
export function widgetRows(s) {
    const w = widgetsOn(s);
    const has = id => w.includes(id);
    const sp = s.whoSponsor || {};
    const poll = has("poll") ? pollOf(s) : null;
    const tlFeed = has("timeline") && !(on(s, "alsoLike", false) && usableSources(s).length > 0) ? (s.alsoFeed || "").trim() : "";
    return [
        ["ui.aianswer.whoSponsor", has("who") && sp.label && httpsOk(sp.url) ? JSON.stringify({ label: String(sp.label).trim().slice(0, 40), url: httpsOk(sp.url) }) : ""],
        ["ui.aianswer.poll", poll ? JSON.stringify(poll) : ""],
        ["ui.aianswer.pollFeed", has("poll") && !poll ? httpsOk(s.pollFeed) : ""],
        ["ui.aianswer.shopFeed", has("shop") ? httpsOk(s.shopFeed) : ""],
        // the timeline reads the article feed even with "You might also like" off
        ["ui.aianswer.alsoFeed", tlFeed],
        // patch 214: the video feed (required) and an optional VAST pre-roll tag
        ["ui.aianswer.videoFeed", has("video") ? httpsOk(s.videoFeed) : ""],
        ["ui.aianswer.videoAdTag", has("video") && httpsOk(s.videoFeed) ? httpsOk(s.videoAdTag) : ""],
        // patch 215: the publisher's sign-up endpoint and privacy page (both required), optional heading and list id
        ...newsletterRows(s, has("newsletter"))
    ];
}
/** patch 215: true when the sign-up can show (an https endpoint and an https privacy page) */
export const newsletterReady = s => !!(httpsOk(s && s.newsletterUrl) && httpsOk(s && s.newsletterPrivacy));
function newsletterRows(s, on) {
    const ok = on && newsletterReady(s);
    const text = String(s.newsletterText || "").replace(/\s+/g, " ").trim().slice(0, 80);
    const list = String(s.newsletterList || "").trim();
    return [
        ["ui.aianswer.newsletterUrl", ok ? httpsOk(s.newsletterUrl) : ""],
        ["ui.aianswer.newsletterPrivacy", ok ? httpsOk(s.newsletterPrivacy) : ""],
        ["ui.aianswer.newsletterText", ok ? text : ""],
        ["ui.aianswer.newsletterList", ok && /^[A-Za-z0-9_.:-]{1,64}$/.test(list) ? list : ""]
    ];
}
