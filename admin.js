```javascript
(() => {
  const cfg = window.DEAL_CART_CONFIG || {};

  const ready =
    cfg.supabaseUrl?.startsWith("https://") &&
    cfg.supabaseAnonKey &&
    !cfg.supabaseAnonKey.includes("YOUR_");

  const $ = id => document.getElementById(id);

  let db, currentUser;

  const msg = (id, text) => {
    const element = $(id);
    if (element) element.textContent = text;
  };

  if (!ready) {
    msg("login-msg", "Setup required: Check config.js");
    $("login-form")?.addEventListener("submit", e => e.preventDefault());
    return;
  }

  db = window.supabase.createClient(
    cfg.supabaseUrl,
    cfg.supabaseAnonKey
  );

  $("login-form").addEventListener("submit", async e => {
    e.preventDefault();

    msg("login-msg", "Signing in...");

    const { data, error } = await db.auth.signInWithPassword({
      email: $("email").value.trim(),
      password: $("password").value
    });

    if (error) {
      msg("login-msg", "Login error: " + error.message);
      return;
    }

    await checkAdmin(data.user);
  });

  async function checkAdmin(user) {
    const { data, error } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (error || data?.role !== "admin") {
      console.error("Admin check failed:", error, data);

      await db.auth.signOut();

      msg(
        "login-msg",
        error
          ? "Profile error: " + error.message
          : "Role found: " + (data?.role || "No role found")
      );

      return;
    }

    currentUser = user;

    $("login-panel").hidden = true;
    $("dashboard").hidden = false;

    await loadDeals();
  }

  async function loadDeals() {
    const { data, error } = await db
      .from("deals")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      $("admin-list").textContent = error.message;
      return;
    }

    $("admin-list").innerHTML = "";

    (data || []).forEach(d => {
      const item = document.createElement("div");
      item.className = "admin-item";

      const title = document.createElement("b");
      title.textContent = d.title;

      const meta = document.createElement("small");
      meta.textContent =
        `${d.store} · ₹${d.price} · ${d.is_active ? "Published" : "Draft"}`;

      const actions = document.createElement("div");
      actions.className = "actions";

      const edit = document.createElement("button");
      edit.className = "text-btn";
      edit.textContent = "Edit";
      edit.onclick = () => fillForm(d);

      const del = document.createElement("button");
      del.className = "text-btn danger";
      del.textContent = "Delete";
      del.onclick = () => deleteDeal(d.id);

      actions.append(edit, del);
      item.append(title, meta, actions);

      $("admin-list").append(item);
    });

    if (!data?.length) {
      $("admin-list").textContent = "No deals yet. Add your first deal.";
    }
  }

  function fillForm(d) {
    $("deal-id").value = d.id;
    $("title").value = d.title;
    $("description").value = d.description || "";
    $("old-price").value = d.old_price ?? "";
    $("price").value = d.price;
    $("category").value = d.category || "Other";
    $("store").value = d.store || "Other";
    $("image-url").value = d.image_url;
    $("buy-url").value = d.buy_url;
    $("active").checked = d.is_active;

    $("form-title").textContent = "Edit deal";

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearForm() {
    $("deal-form").reset();
    $("deal-id").value = "";
    $("form-title").textContent = "Add a new deal";
  }

  $("reset").onclick = clearForm;

  $("deal-form").addEventListener("submit", async e => {
    e.preventDefault();

    msg("form-msg", "Saving...");

    const row = {
      title: $("title").value.trim(),
      description: $("description").value.trim(),
      old_price: $("old-price").value
        ? Number($("old-price").value)
        : null,
      price: Number($("price").value),
      category: $("category").value,
      store: $("store").value,
      image_url: $("image-url").value.trim(),
      buy_url: $("buy-url").value.trim(),
      is_active: $("active").checked,
      updated_at: new Date().toISOString()
    };

    const id = $("deal-id").value;

    const result = id
      ? await db.from("deals").update(row).eq("id", id)
      : await db.from("deals").insert(row);

    if (result.error) {
      msg("form-msg", result.error.message);
      return;
    }

    msg("form-msg", "Deal saved successfully.");

    clearForm();
    await loadDeals();
  });

  async function deleteDeal(id) {
    if (!confirm("Delete this deal?")) return;

    const { error } = await db
      .from("deals")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      await loadDeals();
    }
  }

  $("logout").onclick = async () => {
    await db.auth.signOut();
    location.reload();
  };

  db.auth.getSession().then(async ({ data, error }) => {
    if (error) {
      console.error(error);
      return;
    }

    if (data.session) {
      await checkAdmin(data.session.user);
    }
  });

})();
```
