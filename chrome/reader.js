(() => {
  if (window.rcStatusReader) return;
  window.rcStatusReader = true;
  const game = () => {
    const g = window.com?.playfish?.games?.cooking;
    return g?.GameWorld?.gameUser?.level && g.GameWorld.gameUser.money ? g : null;
  };
  const safely = (read) => {
    try {
      return read();
    } catch {
      return null;
    }
  };
  const count = (list2, test) => (list2 || []).filter((one) => safely(() => one && test(one))).length;
  const home = (g) => {
    const p = g.WorldRestaurantPlay?.instance;
    return p && !p.visitMode && g.Engine.curWorld === p ? p : null;
  };
  const WARM = 45e3, PART = 3e4, ENOUGH = 12e4, PARTS = 20;
  let list = null, had = 0, seen = Date.now(), warm = 0, part = { ms: 0, coins: 0 }, parts = [];
  function measure() {
    const now = Date.now(), gap = now - seen, g = game();
    seen = now;
    if (!g) return;
    const paid = g.GameWorld.saveProfileHandler?.com_playfish_games_cooking_rpc_SaveProfileHandler_paidMeals;
    if (!paid) return;
    const fresh = list === null ? [] : paid === list && paid.length >= had ? paid.slice(had) : paid.slice();
    list = paid;
    had = paid.length;
    if (!home(g) || g.GameWorld.gameUser.isRestaurantClosed() || gap > 9e4) {
      warm = 0;
      return;
    }
    if (warm < WARM) {
      warm += gap;
      return;
    }
    part.ms += gap;
    part.coins += fresh.reduce((sum, pay) => sum + (Number(pay) || 0), 0);
    if (part.ms >= PART) {
      parts.push(part);
      part = { ms: 0, coins: 0 };
      if (parts.length > PARTS) parts.shift();
    }
  }
  setInterval(() => safely(measure), 500);
  function earning() {
    const all = [...parts, part], ms = all.reduce((n, x) => n + x.ms, 0);
    return ms >= ENOUGH ? { perMinute: all.reduce((n, x) => n + x.coins, 0) / ms * 6e4, minutes: Math.round(ms / 6e4) } : null;
  }
  function player(g) {
    const user = g.GameWorld.gameUser, p = home(g), world = g.Engine.curWorld, Customer = g.actors.Customer, closed = user.isRestaurantClosed();
    const staff = (user.employeeUsers || []).filter(Boolean), plots = p ? (p.getPlots() || []).filter((a) => a?.plot).map((a) => a.plot) : [];
    const empty = count(plots, (plot) => plot.ingredientId === -1), ready = count(plots, (plot) => plot.ingredientId !== -1 && plot.isFullyGrown());
    const visiting = !!g.WorldRestaurantPlay.instance?.visitMode && world === g.WorldRestaurantPlay.instance;
    return {
      name: user.firstName || "",
      restaurant: user.bannerText || user.userInfo?.restaurantName || "",
      level: user.level.value,
      coins: user.money.value,
      points: user.getGourmetPoints(),
      popularity: user.getDemandPoints() / 10,
      staff: staff.length,
      tired: count(staff, (one) => one.grumpy || one.workTime <= 0),
      closed,
      where: visiting ? "Visiting another restaurant" : world instanceof g.WorldStreet ? "On the street" : closed ? "Restaurant closed" : "Restaurant open",
      room: p && {
        customers: count(p.customers, (one) => one.state !== Customer.STATE_PEDESTRIAN && one.state !== Customer.STATE_WALKING_TO_ENTRANCE),
        litter: (p.trashObjects || []).length,
        broken: count(p.placedItems, (one) => typeof one.isBroken === "function" && one.isBroken()),
        garden: plots.length ? { ready, empty, growing: plots.length - ready - empty } : null
      }
    };
  }
  function rating(g) {
    const info = g.GameWorld.gameUser.userInfo, votes = Number(info.nbVote), total = Number(info.totalMark);
    return Number.isFinite(votes) && Number.isFinite(total) ? { votes, stars: votes > 0 ? Math.min(5, Math.max(0, total / votes)) : 0 } : null;
  }
  function sign(g) {
    const shifts = g.shift?.ShiftManager;
    return shifts?.active ? { state: ["closed", "open", "collect", "missed"][shifts.state], left: Math.max(0, shifts.timeLeft) } : { state: g.GameWorld.gameUser.isRestaurantClosed() ? "closed" : "open", left: null };
  }
  let portrait = null, rank = 9, taken = null, asked = 0;
  function copyFace(from, width, height, size = 0) {
    const all = document.createElement("canvas"), pen = all.getContext("2d", { willReadFrequently: true }), shrink = Math.min(1, 400 / Math.max(width, height));
    const w = all.width = Math.ceil(width * shrink), h = all.height = Math.ceil(height * shrink);
    pen.drawImage(from, 0, 0, w, h);
    const dots = pen.getImageData(0, 0, w, h).data;
    let left = w, right = -1, top = h, bottom = -1;
    for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (dots[i] > 20) {
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
    if (right < 0) return null;
    if (size > 0 && height > width * 1.3) {
      const unit = size * (height / h), end = h - 54 / unit, start = end - w - top > w * 0.12 ? Math.max(0, top - 2 / unit, end - w * 1.6) : Math.max(0, end - w), side = end - start;
      if (side > 4) {
        const square = document.createElement("canvas");
        square.width = square.height = 100;
        square.getContext("2d").drawImage(all, 0, start, w, side, 50 - w * 50 / side, 0, w * 100 / side, 100);
        return square.toDataURL("image/png");
      }
    }
    const wide = right - left + 1, tall = Math.min(bottom - top + 1, Math.round(wide * 1.1)), zoom = Math.min(1, 96 / Math.max(wide, tall)), out = document.createElement("canvas");
    out.width = Math.ceil(wide * zoom);
    out.height = Math.ceil(tall * zoom);
    out.getContext("2d").drawImage(all, left, top, wide, tall, 0, 0, out.width, out.height);
    return out.toDataURL("image/png");
  }
  const painted = (bitmap) => bitmap && !bitmap._disposed && !bitmap._pk && !bitmap._redo?.length && bitmap.__cv?.width > 1 ? bitmap.__cv : null;
  function keep(bitmap, place, size) {
    const from = bitmap !== taken && place <= rank && painted(bitmap), face = from && copyFace(from, from.width, from.height, size);
    if (face) {
      portrait = face;
      rank = place;
      taken = bitmap;
    }
  }
  function lookForFace() {
    const user = game()?.GameWorld.gameUser;
    if (!user) return;
    keep(user.avatarFrame?.bitmapData, 1, user.avatarFrame?.scaleX * (user.avatarFrame?.bitmapData?.width / user.avatarFrame?.bitmapData?.__cv?.width || 1));
    if (rank <= 2) return;
    const walks = user.isoAnimationFrames || [];
    for (const kind of [0, 16, 19, 4, 1]) for (const way of [0, 1, 2]) {
      const frame = walks[kind]?.[way]?.[0];
      if (rank > 3 && frame) keep(frame.bitmapData, 3);
    }
    const url = new URL(user.imageUrl || user.userInfo?.imageUrl || "", location.href);
    if (!url.pathname.startsWith("/__api/profile-image/") || url.origin !== location.origin || Date.now() - asked < 2e4) return;
    asked = Date.now();
    fetch(url, { cache: "only-if-cached", mode: "same-origin" }).then((answer) => answer.ok ? answer.blob() : null).then((blob) => blob && createImageBitmap(blob)).then((image) => {
      const face = image && rank > 2 && copyFace(image, image.width, image.height);
      if (face) {
        portrait = face;
        rank = 2;
      }
    }).catch(() => {
    });
  }
  setInterval(() => safely(lookForFace), 500);
  let envelope = null;
  function mail(g) {
    const letters = (g.GameWorld.gameUser.mailItems || []).filter((one) => one?.mailObject), fresh = letters.filter((one) => !one.mailObject.read).length;
    const room = g.WorldRestaurantPlay?.instance, own = room && !room.visitMode && !(g.WorldStreet && g.Engine.curWorld instanceof g.WorldStreet) ? room : null, written = String(safely(() => own.buttonMessage.tf_count.text) ?? "").trim();
    const shown = /^\d+$/.test(written) ? Number(written) : own?.com_playfish_games_cooking_WorldRestaurantPlay_unreadMailCount, same = (e) => e && e.user === g.GameWorld.gameUser && e.all === letters.length && e.fresh === fresh;
    if (Number.isInteger(shown)) envelope = { user: g.GameWorld.gameUser, all: letters.length, fresh, shown };
    return { all: letters.length, unread: same(envelope) ? envelope.shown : fresh };
  }
  setInterval(() => safely(() => {
    const g = game();
    if (g) mail(g);
  }), 500);
  function market(g) {
    const shop = g.ui.WorldIngredientShopPopUp, items = shop.shopIngredientItems.slice(0, 3);
    return items.length ? { loaded: Math.round(performance.timeOrigin), items: items.map((item, at) => ({ id: Number(item.id), name: item.name, price: Number(shop.shopIngredientPrices[at]) })) } : null;
  }
  function king(g) {
    const P = "com_playfish_games_cooking_", world = g.Engine.curWorld, street = !!g.WorldStreet && world instanceof g.WorldStreet;
    const who = street ? world[P + "WorldStreet_foodKing"] : world === g.WorldRestaurantPlay?.instance ? world?.[P + "WorldRestaurantPlay_foodKing"] : null, actor = street ? who?.streetActor : who?.roomActor;
    if (!actor || actor.parent === null || who[P + "foodking_FoodKing_timerOn"]) return null;
    if (!street && actor[P + "actors_FoodkingActor_state"] === 1 && actor.speedX === 0 && actor.speedY === 0) return null;
    return { who, where: street ? "street" : world.visitMode ? "visit" : "home" };
  }
  let told = null;
  setInterval(() => safely(() => {
    const g = game(), here = g && king(g);
    if (here && here.who !== told) {
      told = here.who;
      document.dispatchEvent(new CustomEvent("rc-status-king", { detail: here.where }));
    }
  }), 1e3);
  function quizAnswer(g) {
    const Quiz = g.ui?.mail?.WorldQuiz, F = "com_playfish_games_cooking_ui_mail_WorldQuiz_", S = window.RCShim;
    const quiz = Quiz && (g.ui.WorldPopUp?.activePopUp || []).find((w) => w instanceof Quiz);
    if (!quiz || quiz[F + "answered"] || quiz[F + "timeUpMovieClip"] || quiz[F + "scene"].currentLabel !== "idle") return "";
    const right = quiz[F + "choiceButtons"].find((b2) => b2.correct);
    if (!right || !right.stage) return "";
    const panel = right.mc_content.getChildAt(0);
    const b = panel.getBounds(S.stage), [x, y] = S.stageToClient(b.x, b.y), [x2, y2] = S.stageToClient(b.x + b.width, b.y + b.height);
    return [x, y, x2 - x, y2 - y].every(Number.isFinite) && x2 > x && y2 > y ? JSON.stringify([x, y, x2 - x, y2 - y]) : "";
  }
  let ring = "";
  setInterval(() => {
    const g = game(), now = g && safely(() => quizAnswer(g)) || "";
    if (now !== ring) {
      ring = now;
      document.dispatchEvent(new CustomEvent("rc-status-quiz", { detail: now }));
    }
  }, 150);
  document.addEventListener("rc-status-ask", () => {
    const g = game(), who = g && safely(() => player(g));
    document.dispatchEvent(new CustomEvent("rc-status-answer", { detail: JSON.stringify(who ? { found: true, reader: 6, king: safely(() => king(g)?.where) ?? null, rating: safely(() => rating(g)), player: who, earning: earning(), mail: safely(() => mail(g)), sign: safely(() => sign(g)), picture: portrait, market: safely(() => market(g)) } : { found: false }) }));
  });
})();
