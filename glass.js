// The pictures below the hero: dark glass renders (_render/glass.py), each with one small ShellHub moment on top.
// Names, numbers and messages in the small screens are examples.
const V = "?v=31", row = (a, b, off) => `<p${off ? ` class="${off}"` : ""}><span>${a}</span><em>${b}</em></p>`;
const SCREEN = {
  email: `<div class="line"><i>N</i><div><b>Double points this weekend</b><small>To 3,000 subscribers</small></div><em>Sent</em></div>`,
  tracking: `<div class="line"><div><b>Arriving Thursday</b><small>Out for delivery, Austin, TX</small></div><em>On its way</em></div><div class="steps"><u></u><u></u><u></u><u></u></div>`,
  image: `<div class="line"><img src="assets/mug.jpg" alt=""><div><b>This mug on a breakfast tray</b><small>Morning light, from above</small></div><em class="go">Create</em></div>`,
  shield: row("mia@email.com", "Entered") + row("win-prize@bot.biz", "Blocked", "off seen"),
  payment: row("Credit card", "$420.00") + row("Cash on delivery", "Hidden over $200", "off"),
  sms: `<div class="line"><i>N</i><div><b>Your blue mug is back</b><small>We kept one for you until tonight</small></div><em>9:41</em></div>`
};
export const art = (id) => `<img src="assets/glass/${id}.webp${V}" alt="" width="960" height="922" loading="lazy"><div class="screen">${SCREEN[id]}</div>`;
export const plain = (id) => `<img src="assets/glass/${id}.webp${V}" alt="">`;

// where glass.py put each part, in % of the picture: [name], then the wire
const WIDE = { email: [[29.47, 47.36], [34.89, 35.21], [40.77, 34.29]], tracking: [[15.3, 66.43], [20.71, 54.33], [40.75, 51.63]], image: [[29.24, 82.39], [34.75, 69.94], [40.73, 69.26]], shield: [[71.55, 41.39], [65.96, 30.37], [59.72, 31.35]], payment: [[87.91, 57.67], [81.91, 46.09], [59.85, 49.06]], sms: [[72.03, 78.15], [66.34, 66.35], [59.99, 67.07]] };
const TALL = { email: [[28.07, 31.07], [28.17, 31.38], [28.31, 34.38], [41.86, 33.61], [42.06, 37.05]], tracking: [[48.72, 29.9], [48.74, 30.22], [48.93, 33.21], [48.93, 33.21], [49.15, 36.65]], image: [[69.37, 28.73], [69.31, 29.05], [69.55, 32.04], [56.0, 32.81], [56.24, 36.25]], shield: [[30.79, 88.08], [30.11, 72.1], [29.96, 68.93], [43.87, 68.15], [43.66, 64.54]], payment: [[52.35, 86.86], [51.33, 70.9], [51.13, 67.73], [51.13, 67.73], [50.9, 64.13]], sms: [[73.9, 85.64], [72.55, 69.7], [72.3, 66.53], [58.39, 67.32], [58.14, 63.72]] };
const wires = (at, cls) => `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none">${Object.values(at).map(([, ...w], i) => `<path style="--d:${(i * .55).toFixed(2)}s" d="M${w.map((p) => p.join(" ")).join("L")}"/>`).join("")}</svg>`;
export const board = (names) => `<picture><source media="(max-width: 700px)" srcset="assets/glass/hubm.webp${V}" width="1000" height="1060"><img src="assets/glass/hub.webp${V}" alt="" width="2400" height="1067" loading="lazy"></picture>${wires(WIDE, "wide")}${wires(TALL, "tall")}`
  + Object.entries(names).map(([id, name]) => `<span style="--x:${WIDE[id][0][0]}%;--y:${WIDE[id][0][1]}%;--mx:${TALL[id][0][0]}%;--my:${TALL[id][0][1]}%">${name}</span>`).join("");

// Blueprints: footage says where you are, one small screen says what the app does there.
export const MOMENT = {
  reviews: `<em class="stars">★★★★★</em><b>“Great in the hand.”</b><small>Mia R., verified buyer</small>`,
  loyalty: `<small>Your points</small><b class="big">240</b><u style="--p:80%"></u><small>60 more for $5 off</small>`,
  options: `<small>Add your text</small><p class="field"><span>Team Hart</span><i></i></p><p><span>Embroidery</span><b>+ $12</b></p>`,
  tracking: `<small>Order 1042</small><b class="big">Arriving Thursday</b><div class="steps"><u></u><u></u><u></u><u></u></div><small>Out for delivery, Austin, TX</small>`,
  bundles: `<b>The set of three</b><p><span>Bought alone</span><s>$84</s></p><p><span>As a bundle</span><b class="big">$69</b></p>`,
  cod: `<small>How would you like to pay?</small><p class="pick-one on"><span>Cash on delivery</span></p><p class="pick-one"><span>Credit card</span></p><small>Cash up to $200</small>`,
  stock: `<small>White runner, size 9</small><b class="big">Sold out</b><p class="cta">Tell me when it's back</p>`,
  giveaway: `<small>Giveaway closed</small><b class="big">1,204 entries</b><p class="cta">Pick a winner</p>`
};
