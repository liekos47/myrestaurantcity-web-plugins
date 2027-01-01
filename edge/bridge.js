chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (message !== "status") return;
  let status = { found: false };
  document.addEventListener("rc-status-answer", (e) => {
    try {
      status = JSON.parse(e.detail);
    } catch {
    }
  }, { once: true });
  document.dispatchEvent(new CustomEvent("rc-status-ask"));
  reply(status);
});
document.addEventListener("rc-status-king", async (e) => {
  try {
    if ((await chrome.storage.local.get({ kingOn: false })).kingOn) await chrome.runtime.sendMessage({ king: String(e.detail) });
  } catch {
  }
});
let ring = null, place = "", quizOn = false;
function drawRing() {
  ring?.remove();
  ring = null;
  if (!quizOn || !place) return;
  const [x, y, w, h] = JSON.parse(place).map(Number), gap = 5, full = document.fullscreenElement;
  ring = document.createElement("div");
  ring.id = "rc-status-ring";
  Object.assign(ring.style, {
    position: "fixed",
    left: `${x - gap}px`,
    top: `${y - gap}px`,
    width: `${w + 2 * gap}px`,
    height: `${h + 2 * gap}px`,
    boxSizing: "border-box",
    border: "4px solid #35c21b",
    borderRadius: "14px",
    boxShadow: "0 0 0 2px #fff, 0 0 12px 4px #7dff5c",
    pointerEvents: "none",
    zIndex: "2147483647"
  });
  (full && full.tagName !== "CANVAS" ? full : document.documentElement).append(ring);
}
document.addEventListener("rc-status-quiz", (e) => {
  place = String(e.detail || "");
  drawRing();
});
chrome.storage.local.get({ quizOn: false }).then((s) => {
  quizOn = s.quizOn;
  drawRing();
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.quizOn) {
    quizOn = !!changes.quizOn.newValue;
    drawRing();
  }
});
