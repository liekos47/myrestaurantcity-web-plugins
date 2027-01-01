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
