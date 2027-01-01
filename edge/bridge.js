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
