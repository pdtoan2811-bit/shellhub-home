import { art, plain, board, MOMENT } from "./glass.js?v=31";
const { blueprints, apis } = window.SHELLHUB;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- sign up ----------
   Same form the live Shopify site uses: a customer sign-up tagged "waitlist" (plus the APIs they picked).
   It only sends on the Shopify store at shellhub.ai. Anywhere else (Vercel too) it says so, so a preview never adds fake people to the list. */
const LIVE = /(^|\.)shellhub\.ai$/.test(location.hostname) && !!window.Shopify, JOINED = new URLSearchParams(location.search).get("customer_posted") === "true";
const dialog = $("#join"), picks = new Set(); let wished = "";
$$("[data-waitlist]").forEach((form) => {
  form.method = "post"; form.action = "/contact#top"; form.acceptCharset = "UTF-8";
  form.innerHTML = `<input type="hidden" name="form_type" value="customer"><input type="hidden" name="utf8" value="✓"><input type="hidden" name="contact[tags]" value="waitlist">
    <div><input name="contact[email]" type="email" required placeholder="you@store.com" aria-label="Your email" autocomplete="email"><button class="btn">Join the waitlist</button></div>`;
  form.onsubmit = (e) => { if (LIVE) return; e.preventDefault(); welcome(); };
});
const tagsNow = () => ["waitlist", ...[...picks].map((id) => `api-${id}`), ...(wished ? [`wants-${wished.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}`] : [])].join(", ");
const pickers = apis.map((a) => { const b = el("button", { type: "button", textContent: a.name, onclick: () => { picks.has(a.id) ? picks.delete(a.id) : picks.add(a.id); drawPicks(); if (picks.has(a.id)) look(a.id); } }); b.api = a.id; return b; });
$("#join-pick").append(...pickers);
function drawPicks() { pickers.forEach((b) => b.setAttribute("aria-pressed", picks.has(b.api))); $('[name="contact[tags]"]', dialog).value = tagsNow(); }
$("#join-art").innerHTML = plain("mark"); const joinImg = $("#join-art img");
const look = (id) => { const src = `assets/glass/${id}.webp?v=31`; if (joinImg.getAttribute("src") === src) return; joinImg.src = src; joinImg.classList.remove("in"); void joinImg.offsetWidth; joinImg.classList.add("in"); };
function join(api, wish) {
  picks.clear(); if (api) picks.add(api.id); wished = wish || ""; drawPicks(); look(api ? api.id : "mark"); dialog.classList.remove("done");
  $("#join-title").textContent = wish ? `Ask for “${wish}”` : api ? `Get ${api.name} first` : "Join the waitlist";
  $("#join-text").textContent = "We'll email you when it opens. Free during early access.";
  if (!dialog.open) dialog.showModal(); $('[type="email"]', dialog).focus();
}
function welcome() { // after signing up
  look("mark"); dialog.classList.add("done"); $("#join-title").textContent = "You're on the list."; $("#join-text").textContent = LIVE ? "We'll email you when ShellHub opens. Until then, the blueprints are free to use." : "Preview only: nothing was saved. On shellhub.ai this joins the waitlist."; if (!dialog.open) dialog.showModal();
}
if (JOINED) welcome();
$$("[data-join]").forEach((b) => (b.onclick = () => { join(); if (b.dataset.join) pickers[0].focus(); }));
$$("dialog").forEach((d) => { $(".x", d).onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; });

/* ---------- hero: an app built in Shell, taken apart. Plays by itself. Four example apps; picking one keeps it on that app ---------- */
const CASES = [
  { k: "loyalty", tab: "Loyalty", app: "A loyalty app, built in Shell.", no: "Marketing email", yes: "Email", miss: "Shell apps can't send marketing email.", fix: "ShellHub's Email API can.", done: "Double points this weekend", did: "Email sent" },
  { k: "reviews", tab: "Reviews", app: "A reviews app, built in Shell.", no: "Review request", yes: "Email", miss: "Shell apps can't email shoppers for a review.", fix: "ShellHub's Email API can.", done: "How is your new mug?", did: "Email sent" },
  { k: "giveaway", tab: "Giveaway", app: "A giveaway page, built in Shell.", no: "Bot protection", yes: "Form protection", miss: "Shell forms don't stop bots.", fix: "ShellHub's Form protection does.", done: "win-prize@bot.biz", did: "Bot blocked" },
  { k: "cod", tab: "Cash on delivery", app: "A cash on delivery app, built in Shell.", no: "Payment rules", yes: "Payment rules", miss: "Shell can't hide a payment method.", fix: "ShellHub's Payment rules can.", done: "Cash on delivery", did: "Hidden for this $420 order" }
];
const HOLD = [1200, 2600, 2300, 4100], hero = $("#hero"), says = $("#tell"), pause = $("#pause"), tags = $$(".labels li", hero), box = $(".labels", hero);
const tabs = CASES.map((c, i) => el("button", { type: "button", textContent: c.tab, onclick: () => { held = true; setPause(false); part = i; go(0); } })); $(".cases div").append(...tabs);
hero.style.setProperty("--all", `${HOLD.reduce((a, b) => a + b)}ms`);
let stage, step = 0, part = 0, held = false, left = HOLD[0], paused = still, inView = true;
function go(n) {
  step = n; left = HOLD[n]; const c = CASES[part]; hero.dataset.step = n;
  if (n > 1 || still) { $("[data-no]").textContent = c.no; $("[data-yes]").textContent = c.yes; $("[data-done]").textContent = c.done; $("[data-did]").textContent = c.did; }
  says.textContent = [c.app, "Front end, settings and back end.", c.miss, c.fix][n];
  if (n < 1) says.prepend(el("img", { src: "assets/shell-icon.svg", alt: "" }));
  says.classList.remove("in"); void says.offsetWidth; says.classList.add("in");
  if (!n || still) { tabs.forEach((b) => { b.classList.remove("now"); b.removeAttribute("aria-pressed"); }); void hero.offsetWidth; tabs[part].classList.add("now"); tabs[part].setAttribute("aria-pressed", "true"); }
  stage?.go(n, c.k);
}
function setPause(on) { paused = on; hero.classList.toggle("paused", on); pause.setAttribute("aria-label", on ? "Play the animation" : "Pause the animation"); }
pause.onclick = () => setPause(!paused);
if (still) tabs.forEach((b, i) => (b.onclick = () => { part = i; go(3); }));
new IntersectionObserver(([e]) => { inView = e.isIntersecting; hero.classList.toggle("away", !inView); }, { threshold: .2 }).observe(hero);
setInterval(() => { if (paused || !inView || document.hidden || !stage) return; if ((left -= 100) <= 0) { if (step === 3 && !held) part = (part + 1) % CASES.length; go((step + 1) % 4); } }, 100);
let bw = 0, bh = 0; new ResizeObserver(([e]) => { bw = e.contentRect.width; bh = e.contentRect.height; }).observe(box);
setPause(still); go(still ? 3 : 0);
import("./assets/stage.js?v=31").then(({ createStage }) => {
  const s = createStage({ canvas: $("#stage"), cases: CASES.map((c) => c.k), still, onFrame: (at) => tags.forEach((t) => { const [x, y] = at[t.dataset.for]; t.style.transform = `translate(${(x * bw).toFixed(1)}px, ${(y * bh).toFixed(1)}px)`; }) });
  s.loaded.then(() => { stage = s; hero.classList.add("ready"); go(step); });
}).catch(() => hero.classList.add("flat")); // no WebGL: the words still tell the story

/* ---------- below the hero ---------- */
$("#board").innerHTML = board({ email: "Email", tracking: "Tracking", image: "Images", shield: "Bot check", payment: "Payments", sms: "SMS" });
const apiOf = (b) => apis.find((a) => a.id === b.api);
function cell({ media, name, does, best, open, button, note, find }) {
  const li = el("li", { className: "cell" }, media, el("h3", {}, el("button", { type: "button", className: "open", onclick: open, textContent: name })), el("p", { textContent: does }), el("div", { className: "foot" }, el("span", {}, el("small", { textContent: "Works best with" }), best), button));
  if (note) media.append(el("small", { textContent: note })); li.find = find.toLowerCase(); return li;
}
const apiCards = apis.map((a) => { const goes = blueprints.filter((b) => b.api === a.id).map((b) => b.name), pic = el("div", { className: "art", ariaHidden: "true" }); pic.innerHTML = art(a.id);
  return cell({ media: pic, name: a.name, does: a.does, best: goes.slice(0, 2).join(", "), find: [a.name, a.does, a.find, ...goes].join(" "), open: () => join(a), button: el("button", { type: "button", className: "act", textContent: "Get it first", ariaLabel: `Get the ${a.name} API first`, onclick: () => join(a) }) }); });
async function copy(b, button) {
  const label = button.textContent;
  try { await navigator.clipboard.writeText(b.prompt); button.textContent = "Copied"; } catch { show(b); getSelection().selectAllChildren($("#bp-prompt")); }
  setTimeout(() => (button.textContent = label), 2200);
}
function show(b) {
  const api = apiOf(b); $("#bp-shot").src = `assets/film/${b.id}.webp?v=31`; $("#bp-title").textContent = b.name; $("#bp-does").textContent = b.does; $("#bp-prompt").textContent = b.prompt;
  $("#bp-copy").onclick = (e) => copy(b, e.currentTarget); $("#bp-api").textContent = `Works best with the ${api.name} API`; $("#bp-api").onclick = () => { $("#bp").close(); join(api); }; if (!$("#bp").open) $("#bp").showModal();
}

/* ---------- blueprints: one at a time. Names stay, everything else waits until its name is picked ---------- */
const pane = $("#bp-pane"), scenes = blueprints.map((b) => { const d = el("div", { className: "scene" }, el("img", { src: `assets/film/${b.id}.webp?v=31`, alt: "", width: 1280, height: 720, loading: "lazy" })), m = el("div", { className: `moment m-${b.id}`, ariaHidden: "true" }); m.innerHTML = MOMENT[b.id]; d.append(m); return d; }); pane.append(...scenes);
let open = 0, seen = false;
function roll() { // only the open scene plays, and only while it is on screen
  scenes.forEach((d, k) => { let v = $("video", d); if (k !== open || !seen) return v?.pause(); if (still) return; if (!v) { v = el("video", { src: `assets/film/${blueprints[k].id}.mp4?v=31`, muted: true, loop: true, playsInline: true }); $("img", d).after(v); } v.play().then(() => v.classList.add("on")).catch(() => 0); });
}
new IntersectionObserver(([e]) => { seen = e.isIntersecting; roll(); }, { threshold: .15 }).observe(pane);
const rows = blueprints.map((b, i) => {
  const then = el("a", { className: "link", href: "https://shell.app", target: "_blank", rel: "noreferrer", textContent: "Now open Shell", hidden: true }), read = el("button", { type: "button", className: "link", textContent: "Read it", ariaLabel: `Read the ${b.name} blueprint`, onclick: () => show(b) });
  const take = el("button", { type: "button", className: "btn", textContent: "Copy blueprint", ariaLabel: `Copy the ${b.name} blueprint`, onclick: async () => { await copy(b, take); read.hidden = true; then.hidden = false; } });
  return el("li", {}, el("button", { type: "button", className: "name", textContent: b.name, onclick: () => choose(i) }), el("div", { className: "more-of" }, el("div", {}, el("p", { textContent: b.does }), el("div", { className: "acts" }, take, read, then))));
});
$("#bp-list").append(...rows);
function choose(i) {
  rows.forEach((r, k) => { r.classList.toggle("now", k === i); $(".name", r).setAttribute("aria-expanded", k === i); $(".more-of", r).inert = k !== i; }); scenes.forEach((s, k) => s.classList.toggle("now", k === i)); open = i; roll();
}
choose(0);

/* ---------- merchants: one story at a time ---------- */
const STORIES = [
  { img: "petrait", say: "Qikify has been the most flexible customization app I've tried so far.", who: "Inês Morais Gama", of: "The Petrait", app: "Custom Product Options", url: "the-petrait" },
  { img: "luxe", say: "The customer service at Qikify is 10/10, they have regularly gone over and above to help us achieve our goals.", who: "Lewis Gray", of: "Luxe Supplies", app: "Custom Product Options", url: "luxe-supplies" },
  { img: "jobie", say: "We chose Mysbox because it was easy to create the boxes, and the support made a big difference.", who: "Shop Jobie", of: "Shop Jobie", app: "Mysbox", url: "shop-jobie-mysbox" }
];
const story = $("#story"), photos = STORIES.map((t) => el("img", { src: `assets/q/${t.img}.webp?v=31`, alt: "", loading: "lazy" })), who = STORIES.map((t, i) => el("button", { type: "button", textContent: t.of, onclick: () => tell(i) }));
$(".photo", story).append(...photos); $(".names", story).append(...who);
function tell(i) {
  const t = STORIES[i], q = $("blockquote", story); photos.forEach((p, k) => p.classList.toggle("now", k === i)); who.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  q.textContent = `“${t.say}”`; $(".who", story).replaceChildren(t.who === t.of ? "" : el("b", { textContent: t.who }), el("span", { textContent: `On our app ${t.app}. ` }), el("a", { href: `https://qikify.com/blogs/all-articles/${t.url}-case-study`, target: "_blank", rel: "noreferrer", textContent: "Read the story" })); q.classList.remove("in"); void q.offsetWidth; q.classList.add("in");
}
tell(0);

/* ---------- APIs: search and "view all" ---------- */
function shelf(id, cards, less) {
  const list = $(`#${id}-list`), input = $(`#${id}-find`), all = $(`#${id}-all`), none = $(`#${id}-none`); let open = false; list.append(...cards);
  const draw = () => {
    const q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean); let n = 0;
    cards.forEach((c) => { c.hidden = !words.every((w) => c.find.includes(w)); n += !c.hidden; });
    list.classList.toggle("all", open || !!q); all.hidden = !!q; all.textContent = open ? less : `View all ${cards.length}`; all.setAttribute("aria-expanded", open); none.hidden = n > 0;
    if (!n) none.replaceChildren(`Nothing for “${input.value.trim()}” yet. `, el("button", { type: "button", className: "link", textContent: "Ask for it", onclick: () => join(null, input.value.trim()) }));
    list.dispatchEvent(new Event("scroll"));
  };
  input.oninput = draw; all.onclick = () => { open = !open; draw(); }; draw();
}
shelf("api", apiCards, "Show less");

/* ---------- footer: the pointer carries the light across the glass name ---------- */
const word = $(".word"), foot = $("#foot"); let lx = .5, goal = .5, lamp = 0;
const shine = () => { lx += (goal - lx) * .09; word.style.setProperty("--l", `${(lx * 100).toFixed(2)}%`); lamp = Math.abs(goal - lx) > .001 ? requestAnimationFrame(shine) : 0; };
foot.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || still) return; const r = word.getBoundingClientRect(); goal = (e.clientX - r.left) / r.width; word.classList.add("held"); lamp ||= requestAnimationFrame(shine); });
foot.addEventListener("pointerleave", () => word.classList.remove("held"));
new IntersectionObserver(([e]) => word.classList.toggle("play", e.isIntersecting), { threshold: .25 }).observe(word);
