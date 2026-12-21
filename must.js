// The card's values that a widget's settings write: what the settings address sends to the card (lib/live.mjs, SDK patch 243), and what a
// site without that connection puts in MUST. The same names, values and defaults as the SDK's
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
    ["newsletter", "Newsletter sign-up"], // patch 215
    ["follow", "Follow this story"], // patch 255
    ["saved", "Save for later"], // patch 256
    ["numbers", "By the numbers"], // patch 258
    ["terms", "Explain this term"], // patch 259
    ["calendar", "Add to calendar"], // patch 260
    ["places", "Where it happened"], // patch 261
    ["resume", "Pick up where you left off"], // patch 266
    ["phone", "Continue on your phone"], // patch 267
    ["report", "Report a mistake"], // patch 268
    ["comments", "What readers are saying"], // patch 269
    ["steps", "Step by step"], // patch 270
    ["match", "Match centre"], // patch 272
    ["readlang", "Read in your language"], // patch 273
    ["quote", "Share a quote"], // patch 274
    ["comfort", "Reading comfort"], // patch 275
    ["explain", "Explain my selection"], // patch 277
    ["liveblog", "New since you arrived (live blogs)"], // patch 278
    ["changed", "Updated since your last visit"], // patch 279
    ["sources", "Sources in this article"] // patch 280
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
        // patches 218, 222, 224-227, 232-234: answers from the whole site and the ads around them
        ...exploreRows(s),
        // patch 212: on by default, so only "off" is written; patch 219: tags on the card's links to the site, off by default
        ["ui.aianswer.helpful", s.helpful === false ? "false" : ""],
        // patch 257: "Share" under each answer, off by default
        ["ui.aianswer.share", s.share === true ? "true" : ""],
        ["ui.aianswer.linkTags", s.linkTags === true ? "true" : ""],
        ["ui.aianswer.linkTagHosts", s.linkTags === true ? String(s.linkTagHosts || "").trim() : ""],
        // patch 244: every reader's card events to this dashboard, and the share of visits without the card; both off by default
        ["ui.aianswer.collect", s.collect === true ? "true" : ""],
        ["ui.aianswer.controlShare", shareOf(s) ? String(shareOf(s)) : ""],
        ["ui.aianswer.assistantTermsUrl", /^https:\/\/[^\s"'<>]+$/i.test(String(s.termsUrl || "").trim()) ? String(s.termsUrl).trim() : ""]
    ];
    return rows.filter(([, v]) => v !== "");
}

/** patch 244: the share of visits without the card, in percent (a whole number from 1 to 50; anything else = 0, off) */
export const shareOf = s => (s && Number.isInteger(s.controlShare) && s.controlShare > 0 && s.controlShare <= 50 ? s.controlShare : 0);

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
        // (patch 232: the same tag is the pre-roll of a video in a site answer, with or without the related-video section)
        ["ui.aianswer.videoAdTag", (has("video") && httpsOk(s.videoFeed)) || (siteAnswers(s) && s.answerVideo === true) ? httpsOk(s.videoAdTag) : ""],
        // patch 215: the publisher's sign-up endpoint and privacy page (both required), optional heading and list id
        ...newsletterRows(s, has("newsletter")),
        // patches 255 / 256: follow and save work on a site without a consent tool only when the site says so
        ["ui.aianswer.keepNoCmp", (has("follow") || has("saved") || has("resume") || has("comfort") || has("changed")) && s.keepNoCmp === true ? "true" : ""], // + 266 resume, 275 comfort, 279 changed
        ["ui.aianswer.readLangAlways", has("readlang") && s.readLangAlways === true ? "true" : ""], // patch 273
        ["ui.aianswer.quoteBrand", has("quote") ? quoteBrandOk(s.quoteBrand) : ""], // patch 274
        // patch 278: the live list (needed), one entry, and "Catch me up" off (the SDK default is on)
        ["ui.aianswer.liveList", has("liveblog") ? selectorOk(s.liveList) : ""],
        ["ui.aianswer.liveItem", has("liveblog") && selectorOk(s.liveList) ? selectorOk(s.liveItem) : ""],
        ["ui.aianswer.liveCatchUp", has("liveblog") && selectorOk(s.liveList) && s.liveCatchUp === false ? "false" : ""],
        ["ui.aianswer.changedNote", has("changed") ? selectorOk(s.changedNote) : ""], // patch 279
        // patch 261: the map needs the tile address AND its credit line (else a list, no map request)
        ["ui.aianswer.mapTiles", has("places") && mapReady(s) ? mapTilesOk(s.mapTiles) : ""],
        ["ui.aianswer.mapAttribution", has("places") && mapReady(s) ? mapCredit(s.mapAttribution) : ""],
        // patch 268: where a report goes: the site's own https endpoint and / or an email address (without either, no section)
        ["ui.aianswer.reportUrl", has("report") ? httpsOk(s.reportUrl) : ""],
        ["ui.aianswer.reportEmail", has("report") ? emailOk(s.reportEmail) : ""],
        // patch 269: the site's comment list (required), one comment, its text (CSS selectors)
        ["ui.aianswer.commentsList", has("comments") ? selectorOk(s.commentsList) : ""],
        ["ui.aianswer.commentsItem", has("comments") && selectorOk(s.commentsList) ? selectorOk(s.commentsItem) : ""],
        ["ui.aianswer.commentsText", has("comments") && selectorOk(s.commentsList) ? selectorOk(s.commentsText) : ""],
        // patch 202: the advertiser's copy (all of it, or nothing), and / or a feed of sponsored questions
        ...(has("sponsor") ? sponsorRows(s) : [])
    ];
}
/** the sponsored question's languages (the SDK's AA_COPY_LANGS): it shows only on articles in its language */
export const COPY_LANGS = [["en", "English"], ["es", "Spanish"], ["fi", "Finnish"], ["fr", "French"], ["it", "Italian"], ["pt", "Portuguese"]];
/** the sponsored question when its copy is complete, else null */
export function sponsorOf(s) {
    const q = (s && s.sponsorQuestion) || {};
    const t = k => String(q[k] || "").replace(/\s+/g, " ").trim();
    return t("advertiser") && t("question") && t("answer") && httpsOk(q.url) ? { advertiser: t("advertiser"), question: t("question"), answer: t("answer"), cta: t("cta"), url: httpsOk(q.url), lang: COPY_LANGS.some(x => x[0] === q.lang) ? q.lang : "en" } : null;
}
function sponsorRows(s) {
    const q = sponsorOf(s);
    return [
        ...(q ? [["enabled", "true"], ["advertiser", q.advertiser], ["question", q.question], ["answer", q.answer], ["ctaText", q.cta], ["url", q.url], ["lang", q.lang]].map(([k, v]) => [`ui.aianswer.sponsor.${k}`, v]) : []),
        ["ui.aianswer.sponsorFeed", httpsOk(s.sponsorFeed)]
    ];
}
/** SDK patch 243: the few values MUST needs once when the card takes its settings from this dashboard */
export const connectRows = (p, origin) => [
    ["ui.aianswer.enabled", "true"],
    ["ui.aianswer.chat", "true"],
    ["ui.aianswer.assistant", "true"],
    ["ui.aianswer.remote", "true"],
    ["ui.ai.apiBase", `${origin}/p/${p.id}`]
];
/** patch 215: true when the sign-up can show (an https endpoint and an https privacy page) */
/** patch 261: an https map tile address with {z}, {x} and {y} ("" when not) */
export const mapTilesOk = v => {
    const t = String(v || "").trim();
    return t.length <= 300 && /^https:\/\/[^/?#\s"'<>]+\//i.test(t) && ["{z}", "{x}", "{y}"].every(k => t.includes(k)) ? t : "";
};
export const mapCredit = v => String(v || "").replace(/\s+/g, " ").trim().slice(0, 120);
export const mapReady = s => !!(s && mapTilesOk(s.mapTiles) && mapCredit(s.mapAttribution));
/** patch 268: one plain email address ("" when not) */
export const emailOk = v => {
    const t = String(v || "").trim();
    return t.length <= 120 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(t) ? t : "";
};
/** patch 269: a CSS selector the SDK can use (no markup, no style blocks, one line) ("" when not) */
export const selectorOk = v => {
    const t = String(v || "").trim();
    return t.length <= 200 && !/[\u0000-\u001f<>{}\\]/.test(t) ? t : "";
};
/** patch 274: the quote card's site name, up to 40 characters, no markup ("" when not) */
export const quoteBrandOk = v => {
    const t = String(v || "").replace(/\s+/g, " ").trim();
    return t.length <= 40 && !/[<>]/.test(t) ? t : "";
};
export const reportReady = s => !!(s && (httpsOk(s.reportUrl) || emailOk(s.reportEmail)));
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

/* ---------------- answers from the whole site (patches 224-227, 232-234) and their ads (218, 222) ---------------- */
// where the answers come from (patch 224)
export const SCOPES = [
    ["article", "The article only"],
    ["auto", "The article first, then the whole site"],
    ["site", "The whole site"]
];
export const scopeOf = s => (SCOPES.some(x => x[0] === (s && s.scope)) ? s.scope : "article");
/** true when answers can come from the whole site: the scope, or the “Ask <site>” box (the SDK then asks the site) */
export const siteAnswers = s => scopeOf(s) !== "article" || (s && s.explore === true);
// patch 218: the full-screen view's own ad places (`answer` = patch 227), in the SDK's order; each needs a MUST template id
export const PAGE_PLACES = [
    ["top", "Above the conversation"],
    ["bottom", "Above the ask box (readers can close it)"],
    ["rails", "Both sides (wide screens)"],
    ["feed", "Between answers"],
    ["also", "Under “You might also like”"],
    ["answer", "Under a site answer"]
];
const PLACE_IDS = PAGE_PLACES.map(x => x[0]);
const templateOk = v => (/^\d{1,9}$/.test(String(v == null ? "" : v).trim()) && Number(v) > 0 ? String(Number(v)) : "");
// the ad places a publisher can switch off while their ids stay (settings.adsOff): the view's places and the card's second ad
export const AD_SWITCHES = [...PLACE_IDS, "double"];
const isOff = (s, k) => Array.isArray(s && s.adsOff) && s.adsOff.includes(k);
/** true when Neuwo has set this place up, so it can be switched on and off */
export const placeReady = (s, k) => (k === "double" ? doubleIdOf(s) : templateOk(((s && s.pageAdTemplates) || {})[k])) !== "";
/** [place, template id]: the known places that have a usable template id and are not switched off, in the SDK's order */
export const pageTemplatesOf = s => {
    const t = (s && s.pageAdTemplates) || {};
    return PLACE_IDS.filter(p => templateOk(t[p]) && !isOff(s, p)).map(p => [p, templateOk(t[p])]);
};
/** patch 222: "" (one ad) | "same" | a template id */
export const doubleOf = s => (isOff(s, "double") ? "" : doubleIdOf(s));
const doubleIdOf = s => (String((s && s.adDouble) || "").trim().toLowerCase() === "same" ? "same" : templateOk(s && s.adDouble));
/** patch 233: up to 10 section names of up to 40 characters, each once (case and accents ignored, as the SDK does) */
export function viewSectionsOf(s) {
    const key = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const seen = [];
    return String((s && s.viewpointsSections) || "").split(",").map(x => x.replace(/\s+/g, " ").trim()).filter(x => x && x.length <= 40 && !seen.includes(key(x)) && seen.push(key(x))).slice(0, 10);
}
const feedOk = v => (/^https?:\/\/[^\s"'<>]+$/i.test(String(v || "").trim()) ? String(v).trim() : "");
const intIn = (v, min, max, def) => (Number.isInteger(v) && v >= min && v <= max ? v : def);
/** Only what has an effect is written: the SDK ignores a value (with a warning) when the one it depends on is off. */
export function exploreRows(s) {
    const site = siteAnswers(s);
    const ad = on(s, "ad", true);
    const box = s.explore === true;
    const max = intIn(s.pageFeedMax, 0, 4, 2); // 0 = no ad between answers or under a site answer: those places are not written
    const pages = ad ? pageTemplatesOf(s).filter(([p]) => max > 0 || (p !== "feed" && p !== "answer")) : [];
    const thread = pages.some(([p]) => p === "feed" || p === "answer");
    const sections = viewSectionsOf(s);
    const typed = String(s.viewpointsSections || "").replace(/[\s,]/g, "") !== "";
    const views = site && s.viewpoints === true && (sections.length > 0 || !typed); // no usable name: the SDK keeps them off
    const every = intIn(s.pageFeedEvery, 1, 5, 2);
    return [
        ["ui.aianswer.scope", scopeOf(s) !== "article" ? scopeOf(s) : ""],
        ["ui.aianswer.explore", box ? "true" : ""],
        ["ui.aianswer.exploreTitle", box ? String(s.exploreTitle || "").replace(/\s+/g, " ").trim().slice(0, 40) : ""],
        ["ui.aianswer.exploreButton", box ? String(s.exploreButton || "").trim() : ""],
        ["ui.aianswer.trendingFeed", box ? feedOk(s.trendingFeed) : ""],
        ["ui.aianswer.forYou", s.forYou === true ? "true" : ""],
        ["ui.aianswer.forYouNoCmp", s.forYou === true && s.forYouNoCmp === true ? "true" : ""],
        ["ui.aianswer.answerVideo", site && s.answerVideo === true ? "true" : ""],
        ["ui.aianswer.viewpoints", views ? "true" : ""],
        ["ui.aianswer.viewpointsSections", views ? sections.join(",") : ""],
        ["ui.aianswer.helperFeed", site ? feedOk(s.helperFeed) : ""],
        ["ui.aianswer.offerFeed", site ? feedOk(s.offerFeed) : ""],
        ["ui.aianswer.adDouble", ad ? doubleOf(s) : ""],
        ["ui.aianswer.pageAds", pages.map(([p]) => p).join(",")],
        ["ui.aianswer.pageAdTemplates", pages.map(x => x.join(":")).join(",")],
        ["ui.aianswer.pageFeedEvery", pages.some(([p]) => p === "feed") && every !== 2 ? String(every) : ""],
        ["ui.aianswer.pageFeedMax", thread && max !== 2 ? String(max) : ""],
        ["ui.aianswer.qTopics", site && ad && s.qTopics === true ? "true" : ""]
    ];
}
/** what the person filling in the page should know about these settings */
export function exploreNotes(s, serviceReady) {
    const out = [];
    const site = siteAnswers(s);
    const box = s.explore === true;
    if (site && serviceReady === false) out.push("This dashboard has no site answer service yet (EXPLORE_URL): questions to the whole site will fail until it is set.");
    if (box) out.push("This widget is now the “Ask” box: it shows no summary, widgets or ad. Keep it for home and section pages, and use another widget for the card in articles.");
    const needSite = [[s.answerVideo === true, "videos"], [s.viewpoints === true, "viewpoints"], [!!feedOk(s.helperFeed), "sponsored helpers"], [!!feedOk(s.offerFeed), "partner offers"], [s.qTopics === true, "ads by question topic"]].filter(x => x[0]).map(x => x[1]);
    if (!site && needSite.length) out.push(`Not used while answers come from the article only: ${needSite.join(", ")}.`);
    if (s.forYou === true && !box) out.push("The “For you” question shows only in the “Ask” box; article pages with this setting remember the topics read.");
    if (s.viewpoints === true && String(s.viewpointsSections || "").replace(/[\s,]/g, "") && !viewSectionsOf(s).length) out.push("Viewpoints stay off: no usable section name (up to 40 characters each).");
    const ad = on(s, "ad", true);
    if (!ad && (doubleOf(s) || pageTemplatesOf(s).length || s.qTopics === true)) out.push("The double ad, the full-screen ad places and ads by topic need “Ad in the card”.");
    if (site && ad && s.qTopics === true && !pageTemplatesOf(s).length) out.push("Ads by question topic need at least one ad place in the full-screen view.");
    if (ad && pageTemplatesOf(s).some(([p]) => p === "feed" || p === "answer") && s.pageFeedMax === 0) out.push("“Between answers” and “Under a site answer” show no ad with a maximum of 0.");
    return out;
}
