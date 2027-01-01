const WHERE = { home: "He is at your restaurant.", visit: "He is at the restaurant you are visiting.", street: "He is on the street you are looking at." };
chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.tab && Object.hasOwn(WHERE, message?.king)) tell(message, sender);
});
async function tell(message, sender) {
  if (!(await chrome.storage.local.get({ kingOn: false })).kingOn) return;
  chrome.notifications.create(`king-${sender.tab.id}`, { type: "basic", iconUrl: chrome.runtime.getURL("icons/greg.png"), title: "The Gourmet King is here!", message: WHERE[message.king] });
}
chrome.notifications.onClicked.addListener((id) => {
  chrome.notifications.clear(id);
  const tab = /^king-(\d+)$/.exec(id);
  if (tab) chrome.tabs.update(Number(tab[1]), { active: true }).then((t) => chrome.windows.update(t.windowId, { focused: true })).catch(() => {
  });
});
