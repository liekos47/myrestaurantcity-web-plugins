const PAGES = ["https://myrestaurantcity.com/*", "https://www.myrestaurantcity.com/*"];
const $ = (id) => document.getElementById(id);
const make = (tag, props, ...inside) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...inside);
  return e;
};
const number = (n) => Math.round(Number(n)).toLocaleString("en"), set = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};
$("version").textContent = chrome.runtime.getManifest().version;
async function ask() {
  const tabs = await chrome.tabs.query({ url: PAGES });
  tabs.sort((a, b) => b.active - a.active);
  for (const tab of tabs) {
    const status = tab.discarded ? null : await Promise.race([chrome.tabs.sendMessage(tab.id, "status").catch(() => null), new Promise((done) => setTimeout(done, 1500, null))]);
    if (status?.found) return { status, tabs: tabs.length };
  }
  return { status: null, tabs: tabs.length };
}
const short = (n) => n >= 1e6 ? `${(Math.floor(n / 1e4) / 100).toLocaleString("en")}M` : number(n);
const say = (e, text) => {
  if (e.title !== text) {
    e.title = text;
    e.setAttribute("aria-label", text);
  }
};
const KING = { home: "He is at your restaurant!", visit: "He is at this restaurant!", street: "He is on this street!" };
function showKing(where) {
  $("kingCard").classList.toggle("here", !!KING[where]);
  const text = KING[where] || "Not here right now";
  if ($("kingWhere").textContent !== text) $("kingWhere").textContent = text;
}
function showTop({ player: who, mail, sign }) {
  const room = who.room, garden = room?.garden, away = "shows while you are in your restaurant";
  const timed = sign?.left != null && (sign.state === "open" || sign.state === "collect"), s = timed ? Math.floor(sign.left / 1e3) : 0, two = (n) => String(n).padStart(2, "0");
  const time = timed ? `${Math.floor(s / 3600)}h: ${two(Math.floor(s / 60) % 60)}m: ${two(s % 60)}s` : "";
  const state = sign?.state || (who.closed ? "closed" : "open"), art = `art/sign-${state}.png`;
  if ($("signArt").getAttribute("src") !== art) $("signArt").src = art;
  set("signTime", time);
  say($("sign"), { open: "Restaurant open", closed: "Restaurant closed", collect: "Closed, bonus ready to collect", missed: "Closed, the time for the bonus has passed" }[state] + (time ? `, ${time} left` : ""));
  const chip = (id, text, known, waiting) => {
    say($(id), text);
    $(id).classList.toggle("off", !known);
    const bang = $(id).querySelector("i");
    if (bang) bang.hidden = !waiting;
  };
  chip("mailChip", !mail ? "Inbox: not known" : mail.unread ? `Inbox: ${number(mail.unread)} unread ${mail.unread === 1 ? "letter" : "letters"}` : "Inbox: nothing new", mail);
  const letters = $("mailChip").querySelector("b");
  letters.textContent = !mail ? "" : mail.unread > 99 ? "99+" : mail.unread;
  letters.hidden = !mail;
  chip("fixChip", room ? `${number(room.litter)} litter, ${number(room.broken)} broken` : `Litter and repairs: ${away}`, room, room && room.litter + room.broken);
  chip("gardenChip", garden ? `Garden: ${number(garden.ready)} ready, ${number(garden.growing)} growing, ${number(garden.empty)} empty` : room ? "Garden: no plots" : `Garden: ${away}`, garden, garden?.ready);
}
let factsShown = "", lastFace = {};
const faceReady = chrome.storage.local.get({ lastFace: {} }).then((s) => {
  lastFace = s.lastFace;
});
function showPlayer({ player: who, picture, rating }) {
  set("restaurant", who.restaurant || who.name || "Your restaurant");
  set("where", who.room ? "" : who.where);
  $("rating").hidden = !rating;
  if (rating) {
    say($("rating"), rating.votes ? `Rating: ${rating.stars.toFixed(2)} out of 5, from ${number(rating.votes)} ${rating.votes === 1 ? "vote" : "votes"}` : "Rating: no votes yet");
    const gold = `${rating.stars * 20}%`, part = $("rating").firstElementChild;
    if (part.style.width !== gold) part.style.width = gold;
  }
  const owner = `${who.name}/${who.restaurant}`;
  if (/^data:image\/png;base64,/.test(picture || "") && (picture !== lastFace.picture || owner !== lastFace.owner)) chrome.storage.local.set({ lastFace: lastFace = { owner, picture } });
  const face = lastFace.owner === owner && lastFace.picture ? lastFace.picture : "art/HudLevelIcon-1.svg";
  if ($("portrait").getAttribute("src") !== face) $("portrait").src = face;
  const facts = [
    ["HudAward-1", "Level", number(who.level)],
    ["CoinRound2010-1", "Coins", short(who.coins), number(who.coins)],
    ["HudLevelIcon-1", "Gourmet points", short(who.points), number(who.points)],
    ["RatingsStarGold", "Popularity", Number(who.popularity).toFixed(1)],
    ["LevelUpIcons-2", "Staff", number(who.staff), `${number(who.staff)}${who.tired ? `, ${number(who.tired)} tired` : ""}`],
    ["HudStreet-1", "Customers", who.room ? number(who.room.customers) : "-", who.room ? "" : "shows while you are in your restaurant"]
  ];
  if (JSON.stringify(facts) === factsShown) return;
  factsShown = JSON.stringify(facts);
  $("facts").replaceChildren(...facts.map(([icon, label, value, full]) => make(
    "div",
    { title: `${label}: ${full || value}` },
    make("dt", {}, make("img", { src: `art/${icon}.svg`, alt: "" }), make("span", { className: "unseen", textContent: label })),
    make("dd", { textContent: value })
  )));
}
function fold(open) {
  $("facts").hidden = !open;
  $("fold").setAttribute("aria-expanded", String(open));
}
$("fold").addEventListener("click", () => {
  const open = $("facts").hidden;
  fold(open);
  chrome.storage.local.set({ playerOpen: open });
});
chrome.storage.local.get({ playerOpen: true }).then((s) => fold(s.playerOpen));
function showCoins(earning) {
  set("coinTotal", earning ? `${number(earning.perMinute)} a minute` : "Measuring");
  set("coinHour", earning ? `${number(earning.perMinute * 60)} an hour` : "");
  const more = earning ? `From the meals you sold in the last ${earning.minutes} minutes in your restaurant.` : "Stay in your open restaurant for about 3 minutes.";
  if ($("coinCard").title !== more) $("coinCard").title = more;
}
const marketDay = (time) => Math.floor((time - 432e5) / 864e5);
const untilChange = (time) => {
  const left = Math.ceil(((marketDay(time) + 1) * 864e5 + 432e5 - time) / 1e3), two = (n) => String(n).padStart(2, "0");
  return `Resets in ${Math.floor(left / 3600)}h: ${two(Math.floor(left / 60) % 60)}m: ${two(left % 60)}s`;
};
let marketShown = "";
function showMarket(market) {
  $("stall").hidden = !market;
  if (!market) {
    $("marketOld").hidden = true;
    return;
  }
  set("marketReset", untilChange(Date.now()));
  set("marketNote", marketDay(Date.now()) > marketDay(market.loaded) ? "This list is from before the market changed at 8 PM Malaysia time. Refresh the game to see the new one." : "");
  $("marketOld").hidden = !$("marketNote").textContent;
  if (JSON.stringify(market.items) === marketShown) return;
  marketShown = JSON.stringify(market.items);
  $("market").replaceChildren(...market.items.map((item) => {
    const pic = make("img", { className: "pic", alt: "" });
    pic.addEventListener("error", () => {
      pic.src = "art/LevelUpIcons-3.svg";
    }, { once: true });
    pic.src = `ingredients/${Number(item.id)}.png`;
    return make(
      "li",
      { title: `${item.name}: ${number(item.price)} coins` },
      make("span", { className: "name", textContent: item.name }),
      make("span", { className: "tile" }, pic),
      make("span", { className: "price" }, String(item.price), make("span", { className: "unseen", textContent: " coins" }))
    );
  }));
}
async function show() {
  const { status, tabs } = await ask();
  await faceReady;
  const allowed = await chrome.permissions.contains({ origins: PAGES });
  $("access").hidden = allowed;
  if (!allowed) {
    set("state", "Access needed");
    set("help", "The browser has not given this plugin access to MyRestaurantCity. Allow it, then refresh the game.");
  } else set("state", tabs ? "Waiting for the game" : "The game is not open");
  if (allowed) set("help", tabs ? "Wait until your restaurant has loaded. If nothing changes, refresh the game page." : "Open MyRestaurantCity in this browser and wait until your restaurant has loaded.");
  $("closedCard").hidden = !!status;
  $("state").hidden = !!status && allowed;
  $("top").hidden = $("playerCard").hidden = $("coinCard").hidden = $("kingCard").hidden = $("quizCard").hidden = !status;
  showKing(status?.king);
  $("oldCard").hidden = !status || status.reader === 6;
  if (status) {
    showTop(status);
    showPlayer(status);
    showCoins(status.earning);
  }
  showMarket(status?.market);
}
chrome.storage.local.get({ kingOn: false, quizOn: false }).then((s) => {
  $("kingOn").checked = s.kingOn;
  $("quizOn").checked = s.quizOn;
});
$("quizOn").addEventListener("change", () => chrome.storage.local.set({ quizOn: $("quizOn").checked }));
$("kingOn").addEventListener("change", () => {
  const on = $("kingOn").checked;
  chrome.storage.local.set({ kingOn: on });
  if (on) chrome.notifications.create("king-on", { type: "basic", iconUrl: chrome.runtime.getURL("icons/greg.png"), title: "Gourmet King alert is on", message: "You will see a message like this when he appears where you are." });
  else chrome.notifications.getAll((all) => {
    for (const id of Object.keys(all || {})) if (id.startsWith("king-")) chrome.notifications.clear(id);
  });
});
$("allow").addEventListener("click", () => chrome.permissions.request({ origins: PAGES }).then(show, () => {
}));
chrome.storage.local.remove(["discordHook", "discordLast", "discordOn", "discordMin"]);
show();
setInterval(show, 1e3);
