(() => {
  const cfg = window.DEAL_CART_CONFIG || {};
  const ready = cfg.supabaseUrl?.startsWith("https://") && cfg.supabaseAnonKey && !cfg.supabaseAnonKey.includes("YOUR_");
  const grid = document.getElementById("deal-grid");
  const notice = document.getElementById("notice");
  let deals = [];
  const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");
  function render(items) {
    grid.innerHTML = "";
    document.getElementById("deal-count").textContent = `${items.length} deals`;
    if (!items.length) { grid.innerHTML = '<div class="empty">No deals found. Please check back soon!</div>'; return; }
    items.forEach(d => {
      const discount = d.old_price > d.price ? Math.round((d.old_price-d.price)/d.old_price*100) : 0;
      const card = document.createElement("article"); card.className = "deal-card";
      card.innerHTML = `<div class="deal-image-wrap">${discount ? `<span class="discount">${discount}% OFF</span>` : ""}<img loading="lazy" alt=""></div><div class="deal-info"><span class="store">${escapeHtml(d.store || "Deal")}</span><h3></h3><p class="desc"></p><div class="prices">${d.old_price ? `<del>${money(d.old_price)}</del>` : ""}<strong>${money(d.price)}</strong></div><a class="btn buy" target="_blank" rel="noopener noreferrer sponsored">Buy Now →</a></div>`;
      card.querySelector("img").src = d.image_url; card.querySelector("h3").textContent = d.title; card.querySelector(".desc").textContent = d.description || "";
      card.querySelector(".buy").href = d.buy_url; grid.appendChild(card);
    });
  }
  function escapeHtml(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  async function init() {
    document.getElementById("year").textContent = new Date().getFullYear();
    if (!ready) { grid.innerHTML = '<div class="empty"><b>Almost ready!</b><br>Connect your free Supabase project by editing <code>config.js</code>, then publish deals from Admin.</div>'; return; }
    const db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const { data, error } = await db.from("deals").select("*").eq("is_active", true).order("created_at", {ascending:false});
    if (error) { notice.textContent = "Could not load deals. Check your Supabase setup."; grid.innerHTML = ""; return; }
    deals = data || []; render(deals);
    document.getElementById("search").addEventListener("input", e => {
      const q = e.target.value.toLowerCase(); render(deals.filter(d => [d.title,d.description,d.category,d.store].join(" ").toLowerCase().includes(q)));
    });
    document.querySelectorAll("[data-category]").forEach(a => a.addEventListener("click", () => render(deals.filter(d => d.category === a.dataset.category))));
  }
  init();
})();