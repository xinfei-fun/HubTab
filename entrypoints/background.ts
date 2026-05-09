export default defineBackground(() => {
  browser.action.onClicked.addListener(async () => {
    const url = browser.runtime.getURL('/dashboard/index.html');
    const tabs = await browser.tabs.query({ url });
    if (tabs.length > 0) {
      await browser.tabs.update(tabs[0].id!, { active: true });
    } else {
      await browser.tabs.create({ url, pinned: true });
    }
  });
});
