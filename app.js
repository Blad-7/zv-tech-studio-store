(() => {
  const telegram = window.Telegram?.WebApp;
  telegram?.ready();

  if (telegram?.initData) {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a.apk-link, a.external-link");
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      try {
        telegram.openLink(link.href);
        event.preventDefault();
      } catch {
        // Retain ordinary browser navigation when the bridge is unavailable.
      }
    });
  }

  const tabs = document.querySelectorAll("[data-tab]");
  function render() {
    const requested = location.hash.slice(1);
    const store = document.body.dataset.page === "store";
    const active = store && ["catalog", "purchases", "support"].includes(requested)
      ? requested : store ? "home" : "catalog";

    document.querySelectorAll("[data-view]").forEach((section) => {
      section.hidden = !section.dataset.view.split(" ").includes(active);
    });
    tabs.forEach((tab) => {
      if (tab.dataset.tab === active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
  }

  addEventListener("hashchange", render);
  render();
})();
