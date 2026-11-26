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

(() => {
  const list = document.querySelector(".products");
  const detail = document.querySelector(".product.detail");
  const target = list || detail;
  if (!target) return;
  const count = document.querySelector("#catalog .section-title span");
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const safeImage = value => typeof value === "string" && /^(assets|design\/orange)\/[a-zA-Z0-9_.-]+\.(png|jpe?g|webp)$/i.test(value);
  const safeDownload = value => typeof value === "string" && /^https:\/\/github\.com\/Blad-7\/[\w.-]+\/releases\/download\/[\w.-]+\/[\w.-]+\.apk$/.test(value);
  const styles = {vodopoyka:"art-drop", nutrigovernor:"art-leaf", "symptoms-pro":"art-symptoms"};
  function card(p, full) {
    const article = el("article", full ? "product detail" : "product");
    const art = el("div", "art " + (Object.hasOwn(styles,p.sku) ? styles[p.sku] : "art-drop"));
    art.setAttribute("aria-hidden", "true");
    art.append(el("span","orbit"));
    const img = el("img","launcher");
    img.alt = "";
    img.src = safeImage(p.icon) ? p.icon : safeImage(p.banner) ? p.banner : "assets/zv-logo.png";
    img.addEventListener("error", () => { img.src = "assets/zv-logo.png"; }, {once:true});
    art.append(img);
    const body = el("div","product-body");
    body.append(el("p","meta","Android · " + (p.version || "тестовая")),
      el(full ? "h1" : "h3","",p.name),
      el("p","description",p.description || ""),
      el("p","availability",p.stars ? p.stars + " Stars" : "Бесплатно"));
    if (full && p.release_notes) body.append(el("p","description",p.release_notes));
    if (full) body.append(el("p","install-note","APK устанавливается только на Android. На iPhone можно открыть витрину."));
    const actions = el("div","actions");
    if (!full) {
      const more = el("a","button secondary","Подробнее");
      more.href = "product.html?sku=" + encodeURIComponent(p.sku);
      actions.append(more);
    }
    if (p.stars === 0 && !p.parent && safeDownload(p.delivery)) {
      const download = el("a","button primary apk-link","Скачать ↓");
      download.href = p.delivery;
      download.rel = "noopener";
      actions.append(download);
    }
    body.append(actions);
    article.append(art,body);
    return article;
  }
  async function load() {
    try {
      const response = await fetch("catalog.json", {cache:"no-store"});
      if (!response.ok) throw Error("HTTP " + response.status);
      const data = await response.json();
      if (data.schema_version !== 1 || !Array.isArray(data.products)) throw Error("schema");
      const products = data.products.filter(p => p && typeof p.sku === "string" && typeof p.name === "string" && Number.isInteger(p.stars) && p.stars >= 0);
      if (list) {
        if (count) count.textContent = String(products.length);
        list.replaceChildren(...products.map(p => card(p,false)));
        if (!products.length) list.textContent = "Нет доступных программ.";
      } else {
        const sku = document.body.dataset.sku || new URLSearchParams(location.search).get("sku");
        const p = products.find(p => p.sku === sku);
        if (p) detail.replaceWith(card(p,true));
        else detail.textContent = "Программа недоступна.";
      }
    } catch {
      if (count) count.textContent = "";
      target.textContent = "Каталог временно недоступен. Попробуйте позже.";
    }
  }
  load();
})();
