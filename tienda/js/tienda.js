/* Tienda online Óptica Mauxi — sin dependencias.
   El catálogo y los datos del negocio están en productos.js */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => "₲ " + Math.round(n).toLocaleString("es-PY").replace(/,/g, ".");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const porId = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]));
  const catNombre = (id) => (CATEGORIAS.find((c) => c.id === id) || {}).nombre || "";
  const waLink = (msg) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* ---------- Almacenamiento local (carrito, lista, datos del cliente) ---------- */
  const guardar = (k, v) => { try { localStorage.setItem("mauxi_" + k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem("mauxi_" + k)); return v ?? def; } catch (e) { return def; } };

  let carrito = leer("carrito", {});   // { id: cantidad }
  let lista = leer("lista", []);       // [id]
  carrito = Object.fromEntries(Object.entries(carrito).filter(([id]) => porId[id]));
  lista = lista.filter((id) => porId[id]);

  /* ---------- Dibujos de productos (se usan mientras no haya fotos) ---------- */
  const LENTE = {
    redondo: '<circle cx="58" cy="50" r="30"/>',
    cuadrado: '<rect x="26" y="22" width="64" height="56" rx="12"/>',
    rectangular: '<rect x="22" y="30" width="72" height="42" rx="10"/>',
    gatito: '<path d="M22 32 Q18 20 40 24 L86 28 Q95 31 92 46 Q88 75 60 76 Q32 76 26 54 Z"/>',
    aviador: '<path d="M24 30 Q58 20 92 30 Q95 50 82 66 Q66 82 46 74 Q22 62 24 30 Z"/>',
  };
  function svgProducto(p, blanco = false) {
    const c = blanco ? "#fff" : p.color;
    const f = p.forma;
    if (LENTE[f]) {
      const lens = blanco ? "none" : (p.lente || "#bfdbfe");
      const op = p.lente ? 0.88 : 0.35;
      const l = LENTE[f];
      return `<svg viewBox="0 0 200 100" aria-hidden="true">
        <g fill="${lens}" fill-opacity="${op}" stroke="${c}" stroke-width="6" stroke-linejoin="round">
          ${l}<g transform="translate(200 0) scale(-1 1)">${l}</g></g>
        <path d="M88 42 Q100 32 112 42" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
        <path d="M24 36 L4 30 M176 36 L196 30" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
        ${p.lente && !blanco ? '<path d="M40 36 L52 30 M148 36 L160 30" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>' : ""}
      </svg>`;
    }
    const v = {
      caja: `<rect x="50" y="18" width="100" height="66" rx="6" fill="${c}"/><rect x="50" y="18" width="100" height="16" rx="6" fill="#000" fill-opacity=".15"/>
             <circle cx="82" cy="58" r="14" fill="#fff" fill-opacity=".85"/><circle cx="118" cy="58" r="14" fill="#fff" fill-opacity=".85"/>
             <circle cx="82" cy="58" r="7" fill="${c}" fill-opacity=".5"/><circle cx="118" cy="58" r="7" fill="${c}" fill-opacity=".5"/>`,
      botella: `<rect x="86" y="8" width="28" height="14" rx="3" fill="#374151"/><path d="M80 22 H120 L126 34 V88 Q126 94 120 94 H80 Q74 94 74 88 V34 Z" fill="${c}"/>
                <rect x="80" y="46" width="40" height="30" rx="4" fill="#fff" fill-opacity=".85"/><rect x="86" y="54" width="28" height="4" rx="2" fill="${c}"/><rect x="86" y="62" width="20" height="4" rx="2" fill="${c}" fill-opacity=".5"/>`,
      estuche: `<rect x="30" y="30" width="140" height="48" rx="24" fill="${c}"/><path d="M30 54 H170" stroke="#000" stroke-opacity=".25" stroke-width="3"/><rect x="92" y="48" width="16" height="12" rx="3" fill="#d4af37"/>`,
      pano: `<path d="M50 20 H150 V80 H50 Z" fill="${c}"/><path d="M50 20 L150 80 M100 20 V80" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`,
      cordon: `<path d="M30 30 Q100 120 170 30" fill="none" stroke="${c}" stroke-width="5"/><circle cx="30" cy="30" r="8" fill="#374151"/><circle cx="170" cy="30" r="8" fill="#374151"/>`,
      cristal: `<defs><linearGradient id="g${p.id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
                <ellipse cx="64" cy="50" rx="40" ry="32" fill="url(#g${p.id})" stroke="${c}" stroke-width="2"/><ellipse cx="136" cy="50" rx="40" ry="32" fill="url(#g${p.id})" stroke="${c}" stroke-width="2"/>
                <path d="M44 38 Q52 30 62 30 M116 38 Q124 30 134 30" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    }[f] || "";
    return `<svg viewBox="0 0 200 100" aria-hidden="true">${v}</svg>`;
  }
  const imagen = (p) => (p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy">` : svgProducto(p));

  /* ---------- Tarjeta de producto ---------- */
  function accionCard(p) {
    const q = carrito[p.id];
    return q
      ? `<div class="qty"><button data-dec="${p.id}" aria-label="Quitar uno">−</button><span>${q}</span><button data-inc="${p.id}" aria-label="Agregar uno">+</button></div>`
      : `<button class="btn block" data-add="${p.id}">Agregar al carrito</button>`;
  }
  function card(p) {
    const oferta = p.antes && p.antes > p.precio;
    const pct = oferta ? Math.round((1 - p.precio / p.antes) * 100) : 0;
    const enLista = lista.includes(p.id);
    return `<article class="card${oferta ? " oferta" : ""}" data-card="${p.id}">
      ${oferta ? `<span class="badge">Oferta -${pct}%</span>` : ""}
      <button class="fav" data-fav="${p.id}" aria-label="${enLista ? "Quitar de" : "Agregar a"} mi lista" title="Mi lista">${enLista ? "♥" : "♡"}</button>
      <div class="card-img">${imagen(p)}</div>
      <div class="card-body">
        <div class="card-nombre">${esc(p.nombre)}</div>
        <div class="precios"><span class="precio">${fmt(p.precio)}</span>${oferta ? `<span class="antes">${fmt(p.antes)}</span>` : ""}</div>
        ${p.promo ? `<span class="promo">${esc(p.promo)}</span>` : ""}
        <div class="card-acc">${accionCard(p)}</div>
      </div>
    </article>`;
  }
  function refrescarCards(id) {
    const p = porId[id];
    $$(`[data-card="${id}"]`).forEach((el) => {
      $(".card-acc", el).innerHTML = accionCard(p);
      const fav = $(".fav", el), on = lista.includes(p.id);
      fav.textContent = on ? "♥" : "♡";
      fav.setAttribute("aria-label", (on ? "Quitar de" : "Agregar a") + " mi lista");
    });
  }

  /* ---------- Navegación de categorías ---------- */
  function renderNav() {
    const nav = $("#catnav-inner");
    nav.innerHTML = CATEGORIAS.map((c) => `
      <div class="catnav-item" data-cat="${c.id}">
        <button type="button">${esc(c.nombre)}</button>
        <div class="submenu">
          ${c.sub.map((s) => `<a href="#c/${c.id}/${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}
          <a class="ver-todo" href="#c/${c.id}">Ver todo ${esc(c.nombre.toLowerCase())}</a>
        </div>
      </div>`).join("") +
      `<div class="catnav-item"><button type="button" data-turno>👁 Reservar examen visual</button></div>`;

    let abierto = null;
    const cerrar = () => { if (abierto) { $(".submenu", abierto).style.display = "none"; abierto = null; } };
    const abrir = (item) => {
      cerrar();
      const sm = $(".submenu", item);
      if (!sm) return;
      const r = item.getBoundingClientRect();
      sm.style.left = Math.min(r.left, window.innerWidth - 220) + "px";
      sm.style.top = r.bottom + "px";
      sm.style.display = "block";
      abierto = item;
    };
    $$(".catnav-item[data-cat]", nav).forEach((item) => {
      item.addEventListener("mouseenter", () => abrir(item));
      item.addEventListener("mouseleave", cerrar);
      $("button", item).addEventListener("click", () => (abierto === item ? (location.hash = "#c/" + item.dataset.cat) : abrir(item)));
      $(".submenu", item).addEventListener("click", cerrar);
    });
    nav.addEventListener("scroll", cerrar);
    window.addEventListener("scroll", cerrar, { passive: true });

    // Menú móvil
    $("#mob-cats").innerHTML = CATEGORIAS.map((c) => `
      <div class="mob-cat">
        <button type="button" data-mob="${c.id}">${esc(c.nombre)} <span>›</span></button>
        <div class="mob-sub" hidden>
          <a href="#c/${c.id}"><b>Ver todo</b></a>
          ${c.sub.map((s) => `<a href="#c/${c.id}/${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}
        </div>
      </div>`).join("") +
      `<div class="mob-cat"><button type="button" data-turno>👁 Reservar examen visual</button></div>
       <div class="mob-cat"><button type="button" data-goto="como-comprar">Cómo comprar</button></div>
       <div class="mob-cat"><button type="button" data-goto="contacto">Contacto y horarios</button></div>`;
    $("#mob-cats").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mob]");
      if (b) { const sub = b.nextElementSibling; sub.hidden = !sub.hidden; $("span", b).textContent = sub.hidden ? "›" : "⌄"; return; }
      if (e.target.closest("a, [data-turno]")) cerrarMenu();
      const g = e.target.closest("[data-goto]");
      if (g) { cerrarMenu(); mostrar("inicio"); document.getElementById(g.dataset.goto).scrollIntoView(); }
    });

    $("#foot-cats").innerHTML = CATEGORIAS.map((c) => `<a href="#c/${c.id}">${esc(c.nombre)}</a>`).join("");
  }

  /* ---------- Carrusel ---------- */
  function renderCarrusel() {
    const slides = $("#slides"), dots = $("#dots");
    const ilustr = [
      { forma: "redondo" }, { forma: "cuadrado" }, { forma: "aviador", lente: "#000" }, { forma: "rectangular" },
    ];
    slides.innerHTML = BANNERS.map((b, i) => `
      <div class="slide" style="background:${b.fondo}">
        <div>
          <h2>${esc(b.titulo)}</h2>
          <p>${esc(b.texto)}</p>
          <button class="btn" data-banner="${i}">${esc(b.boton)}</button>
        </div>
        ${svgProducto({ id: "b" + i, ...ilustr[i % ilustr.length] }, true)}
      </div>`).join("");
    dots.innerHTML = BANNERS.map((_, i) => `<button aria-label="Banner ${i + 1}" data-dot="${i}"></button>`).join("");

    let i = 0, timer;
    const ir = (n) => {
      i = (n + BANNERS.length) % BANNERS.length;
      slides.style.transform = `translateX(-${i * 100}%)`;
      $$("button", dots).forEach((d, k) => d.classList.toggle("on", k === i));
    };
    const auto = () => { clearInterval(timer); timer = setInterval(() => ir(i + 1), 6000); };
    $("#car-prev").onclick = () => { ir(i - 1); auto(); };
    $("#car-next").onclick = () => { ir(i + 1); auto(); };
    dots.onclick = (e) => { const d = e.target.closest("[data-dot]"); if (d) { ir(+d.dataset.dot); auto(); } };
    slides.onclick = (e) => {
      const b = e.target.closest("[data-banner]");
      if (!b) return;
      const acc = BANNERS[+b.dataset.banner].accion;
      if (acc === "turno") pedirTurno();
      else if (acc.startsWith("cat:")) location.hash = "#c/" + acc.slice(4);
    };
    // Deslizar con el dedo
    let x0 = null;
    slides.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    slides.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { ir(i + (dx < 0 ? 1 : -1)); auto(); }
      x0 = null;
    });
    ir(0); auto();
  }

  /* ---------- Secciones de la portada ---------- */
  const SECCIONES = [
    { titulo: "Los más elegidos", tabs: [["Todos", (p) => p.destacado]] },
    { titulo: "Armazones recetados", ver: "#c/recetados",
      tabs: [["Todos", (p) => p.cat === "recetados"], ["Mujer", (p) => p.cat === "recetados" && p.sub === "Mujer"],
             ["Hombre", (p) => p.cat === "recetados" && p.sub === "Hombre"], ["Niños", (p) => p.cat === "ninos" && p.sub === "Armazones"]] },
    { titulo: "Gafas de sol", ver: "#c/sol",
      tabs: [["Todas", (p) => p.cat === "sol"], ["Polarizadas", (p) => p.cat === "sol" && p.sub === "Polarizadas"],
             ["Moda", (p) => p.cat === "sol" && p.sub === "Moda"], ["Deportivas", (p) => p.cat === "sol" && p.sub === "Deportivas"]] },
    { titulo: "Ofertas", tabs: [["Todas", (p) => p.antes > p.precio]] },
    { titulo: "Lentes de contacto, cristales y accesorios",
      tabs: [["Lentes de contacto", (p) => p.cat === "contacto"], ["Cristales", (p) => p.cat === "cristales"], ["Líquidos y accesorios", (p) => p.cat === "accesorios"]] },
  ];
  function renderSecciones() {
    $("#secciones").innerHTML = SECCIONES.map((s, si) => `
      <section class="seccion">
        <div class="seccion-head">
          <h2>${esc(s.titulo)}</h2>
          ${s.tabs.length > 1 ? `<div class="tabs">${s.tabs.map((t, ti) => `<button data-tab="${si}:${ti}" class="${ti ? "" : "on"}">${esc(t[0])}</button>`).join("")}</div>` : ""}
          ${s.ver ? `<a class="ver-mas" href="${s.ver}">Ver todo →</a>` : ""}
        </div>
        <div class="fila" id="fila-${si}">${PRODUCTOS.filter(s.tabs[0][1]).map(card).join("")}</div>
      </section>`).join("");
    $("#secciones").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (!b) return;
      const [si, ti] = b.dataset.tab.split(":").map(Number);
      $$(".tabs button", b.parentElement).forEach((x) => x.classList.toggle("on", x === b));
      const fila = $("#fila-" + si);
      fila.innerHTML = PRODUCTOS.filter(SECCIONES[si].tabs[ti][1]).map(card).join("");
      fila.scrollLeft = 0;
    });
  }

  /* ---------- Catálogo y búsqueda ---------- */
  let vistaActual = { lista: [], titulo: "" };
  function mostrar(vista) {
    $("#vista-inicio").hidden = vista !== "inicio";
    $("#vista-catalogo").hidden = vista !== "catalogo";
  }
  function renderCatalogo() {
    const orden = $("#orden").value;
    const arr = [...vistaActual.lista];
    if (orden === "asc") arr.sort((a, b) => a.precio - b.precio);
    if (orden === "desc") arr.sort((a, b) => b.precio - a.precio);
    if (orden === "oferta") arr.sort((a, b) => (b.antes > b.precio) - (a.antes > a.precio));
    $("#grid-catalogo").innerHTML = arr.map(card).join("");
    $("#cat-vacio").hidden = arr.length > 0;
  }
  function ruta() {
    const h = decodeURIComponent(location.hash);
    $$(".catnav-item").forEach((x) => x.classList.remove("activo"));
    if (h.startsWith("#c/")) {
      const [cat, sub] = h.slice(3).split("/");
      const c = CATEGORIAS.find((x) => x.id === cat);
      if (!c) { location.hash = "#/"; return; }
      const item = $(`.catnav-item[data-cat="${cat}"]`);
      if (item) item.classList.add("activo");
      vistaActual = { lista: PRODUCTOS.filter((p) => p.cat === cat && (!sub || p.sub === sub)) };
      $("#cat-titulo").textContent = c.nombre + (sub ? " · " + sub : "");
      $("#chips").innerHTML = [`<a href="#c/${cat}" class="${sub ? "" : "on"}">Todo</a>`]
        .concat(c.sub.map((s) => `<a href="#c/${cat}/${encodeURIComponent(s)}" class="${s === sub ? "on" : ""}">${esc(s)}</a>`)).join("");
      $("#buscar").value = "";
    } else if (h.startsWith("#q/")) {
      const q = h.slice(3);
      const terms = norm(q).split(/\s+/).filter(Boolean);
      vistaActual = { lista: PRODUCTOS.filter((p) => { const t = norm(`${p.nombre} ${catNombre(p.cat)} ${p.sub}`); return terms.every((w) => t.includes(w)); }) };
      $("#cat-titulo").textContent = `Resultados para “${q}”`;
      $("#chips").innerHTML = "";
      $("#buscar").value = q;
    } else if (h === "" || h === "#" || h === "#/") {
      mostrar("inicio");
      return;
    } else {
      return; // anclas internas (#como-comprar, #contacto)
    }
    mostrar("catalogo");
    renderCatalogo();
    window.scrollTo(0, 0);
  }

  /* ---------- Carrito, lista y pedido ---------- */
  const totalItems = () => Object.values(carrito).reduce((a, b) => a + b, 0);
  const subtotal = () => Object.entries(carrito).reduce((a, [id, q]) => a + porId[id].precio * q, 0);

  function actualizarContadores() {
    $("#count-carrito").textContent = totalItems();
    $("#count-lista").textContent = lista.length;
  }
  function cambiarCantidad(id, delta) {
    id = +id;
    const q = (carrito[id] || 0) + delta;
    if (q <= 0) delete carrito[id]; else carrito[id] = q;
    guardar("carrito", carrito);
    actualizarContadores();
    refrescarCards(id);
    if (drawerModo === "carrito") renderCarrito();
    if (delta > 0 && q === 1) toast("Agregado al carrito ✓");
  }
  function toggleLista(id) {
    id = +id;
    const on = lista.includes(id);
    lista = on ? lista.filter((x) => x !== id) : [...lista, id];
    guardar("lista", lista);
    actualizarContadores();
    refrescarCards(id);
    if (drawerModo === "lista") renderLista();
    toast(on ? "Quitado de tu lista" : "Guardado en tu lista ♥");
  }

  let drawerModo = null;
  function abrirDrawer(modo) {
    drawerModo = modo;
    if (modo === "carrito") renderCarrito(); else renderLista();
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function cerrarDrawer() {
    drawerModo = null;
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    if (!$("#mobmenu").classList.contains("open")) { $("#overlay").hidden = true; document.body.style.overflow = ""; }
  }
  function abrirMenu() {
    $("#mobmenu").classList.add("open"); $("#mobmenu").setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false; document.body.style.overflow = "hidden";
  }
  function cerrarMenu() {
    $("#mobmenu").classList.remove("open"); $("#mobmenu").setAttribute("aria-hidden", "true");
    if (!drawerModo) { $("#overlay").hidden = true; document.body.style.overflow = ""; }
  }

  function filaItem(p, der) {
    return `<div class="item">
      <div class="item-img">${imagen(p)}</div>
      <div><div class="item-nombre">${esc(p.nombre)}</div><div class="item-precio">${fmt(p.precio)} c/u</div></div>
      <div class="item-der">${der}</div>
    </div>`;
  }
  function renderCarrito() {
    $("#drawer-titulo").textContent = `Carrito (${totalItems()})`;
    const ids = Object.keys(carrito);
    if (!ids.length) {
      $("#drawer-body").innerHTML = `<div class="drawer-vacio"><div>🛒</div>Tu carrito está vacío.<br>¡Mirá nuestros armazones y gafas!</div>`;
      $("#drawer-foot").innerHTML = `<button class="btn block" data-cerrar>Seguir comprando</button>`;
      return;
    }
    $("#drawer-body").innerHTML = ids.map((id) => {
      const p = porId[id], q = carrito[id];
      return filaItem(p, `<b>${fmt(p.precio * q)}</b>
        <div class="qty"><button data-dec="${id}" aria-label="Quitar uno">−</button><span>${q}</span><button data-inc="${id}" aria-label="Agregar uno">+</button></div>
        <button class="quitar" data-quitar="${id}">Quitar</button>`);
    }).join("");
    $("#drawer-foot").innerHTML = `
      <div class="fila-total grande"><span>Subtotal</span><span>${fmt(subtotal())}</span></div>
      <button class="btn block" data-checkout>Continuar con el pedido</button>
      <button class="btn block ghost" data-cerrar>Seguir comprando</button>`;
  }
  function renderLista() {
    $("#drawer-titulo").textContent = `Mi lista (${lista.length})`;
    if (!lista.length) {
      $("#drawer-body").innerHTML = `<div class="drawer-vacio"><div>♡</div>Todavía no guardaste productos.<br>Tocá el corazón para guardarlos acá.</div>`;
      $("#drawer-foot").innerHTML = `<button class="btn block" data-cerrar>Ver productos</button>`;
      return;
    }
    $("#drawer-body").innerHTML = lista.map((id) => {
      const p = porId[id];
      return filaItem(p, `<button class="btn" data-add="${id}" style="padding:7px 12px;font-size:13px">${carrito[id] ? "En carrito ✓" : "Al carrito"}</button>
        <button class="quitar" data-fav="${id}">Quitar</button>`);
    }).join("");
    $("#drawer-foot").innerHTML = `<button class="btn block" data-todo-carrito>Agregar todo al carrito</button>`;
  }

  function renderCheckout() {
    const d = leer("cliente", {});
    const envio = d.entrega || "delivery";
    $("#drawer-titulo").textContent = "Datos del pedido";
    $("#drawer-body").innerHTML = `
      <form class="form-pedido" id="form-pedido" novalidate>
        <label>Nombre y apellido<input name="nombre" required value="${esc(d.nombre || "")}" autocomplete="name"></label>
        <label>Teléfono<input name="telefono" type="tel" required value="${esc(d.telefono || "")}" autocomplete="tel" placeholder="09xx xxx xxx"></label>
        <span class="legend">Entrega</span>
        <div class="opciones">
          <label><input type="radio" name="entrega" value="delivery" ${envio === "delivery" ? "checked" : ""}> 🚚 Delivery</label>
          <label><input type="radio" name="entrega" value="retiro" ${envio === "retiro" ? "checked" : ""}> 🏪 Retiro en local</label>
        </div>
        <label id="campo-dir">Dirección y referencia<textarea name="direccion" rows="2" placeholder="Calle, número, barrio, ciudad, referencia">${esc(d.direccion || "")}</textarea></label>
        <label>Forma de pago
          <select name="pago">
            ${["Efectivo", "Transferencia bancaria", "Tarjeta de crédito/débito", "Pago con QR"].map((x) => `<option ${d.pago === x ? "selected" : ""}>${x}</option>`).join("")}
          </select>
        </label>
        <label>Receta / graduación (opcional)<textarea name="receta" rows="2" placeholder="Ej.: OD -1.25 / OI -1.00, o “envío foto de la receta”"></textarea></label>
        <label>Notas (opcional)<textarea name="notas" rows="2" placeholder="Horario preferido, color alternativo, etc."></textarea></label>
      </form>`;
    const form = $("#form-pedido");
    $("#drawer-foot").innerHTML = `
      <div class="fila-total"><span>Subtotal</span><span>${fmt(subtotal())}</span></div>
      <div class="fila-total"><span>Envío</span><span id="ck-envio"></span></div>
      <div class="fila-total grande"><span>Total</span><span id="ck-total"></span></div>
      <button class="btn block wa" data-enviar>Enviar pedido por WhatsApp</button>
      <button class="btn block ghost" data-volver-carrito>← Volver al carrito</button>`;
    const actualizar = () => {
      const delivery = form.entrega.value === "delivery";
      $("#campo-dir").hidden = !delivery;
      const env = delivery ? NEGOCIO.costoDelivery : 0;
      $("#ck-envio").textContent = delivery ? (env ? fmt(env) : "Gratis") : "Sin costo";
      $("#ck-total").textContent = fmt(subtotal() + env);
    };
    form.addEventListener("change", actualizar);
    actualizar();
  }

  function enviarPedido() {
    const form = $("#form-pedido");
    const f = Object.fromEntries(new FormData(form));
    const delivery = f.entrega === "delivery";
    const faltan = [];
    if (!f.nombre.trim()) faltan.push(form.nombre);
    if (f.telefono.replace(/\D/g, "").length < 6) faltan.push(form.telefono);
    if (delivery && !f.direccion.trim()) faltan.push(form.direccion);
    if (faltan.length) { faltan[0].focus(); faltan.forEach((el) => (el.style.borderColor = "#d12d2d")); toast("Completá los datos marcados"); return; }

    guardar("cliente", { nombre: f.nombre, telefono: f.telefono, entrega: f.entrega, direccion: f.direccion, pago: f.pago });
    const env = delivery ? NEGOCIO.costoDelivery : 0;
    const lineas = Object.entries(carrito).map(([id, q]) => `• ${q} x ${porId[id].nombre} — ${fmt(porId[id].precio * q)}`);
    const msg = [
      `¡Hola ${NEGOCIO.nombre}! Quiero hacer este pedido:`, "",
      ...lineas, "",
      `Subtotal: ${fmt(subtotal())}`,
      delivery ? `Envío: ${env ? fmt(env) : "Gratis"}` : null,
      `*Total: ${fmt(subtotal() + env)}*`, "",
      `Nombre: ${f.nombre}`,
      `Teléfono: ${f.telefono}`,
      delivery ? `Entrega: Delivery a ${f.direccion}` : "Entrega: Retiro en el local",
      `Pago: ${f.pago}`,
      f.receta.trim() ? `Receta: ${f.receta}` : null,
      f.notas.trim() ? `Notas: ${f.notas}` : null,
    ].filter((x) => x !== null).join("\n");

    window.open(waLink(msg), "_blank", "noopener");
    $("#drawer-titulo").textContent = "¡Pedido listo!";
    $("#drawer-body").innerHTML = `<div class="drawer-vacio"><div>✅</div>Se abrió WhatsApp con tu pedido.<br>Solo tocá <b>Enviar</b> en el chat y te confirmamos a la brevedad.</div>`;
    $("#drawer-foot").innerHTML = `
      <a class="btn block wa" href="${waLink(msg)}" target="_blank" rel="noopener">Abrir WhatsApp de nuevo</a>
      <button class="btn block ghost" data-vaciar>Ya lo envié · vaciar carrito</button>`;
  }

  function pedirTurno() {
    window.open(waLink(`¡Hola ${NEGOCIO.nombre}! Quiero reservar un turno para examen visual.`), "_blank", "noopener");
  }

  let toastT;
  function toast(t) {
    const el = $("#toast");
    el.textContent = t; el.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 1800);
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-add],[data-inc],[data-dec],[data-fav],[data-quitar],[data-cerrar],[data-checkout],[data-enviar],[data-volver-carrito],[data-vaciar],[data-todo-carrito],[data-turno]");
    if (!t) return;
    const d = t.dataset;
    if (d.add) { if (!carrito[d.add]) cambiarCantidad(d.add, 1); }
    else if (d.inc) cambiarCantidad(d.inc, 1);
    else if (d.dec) cambiarCantidad(d.dec, -1);
    else if (d.fav) toggleLista(d.fav);
    else if (d.quitar) cambiarCantidad(d.quitar, -carrito[d.quitar]);
    else if ("cerrar" in d) cerrarDrawer();
    else if ("checkout" in d) renderCheckout();
    else if ("enviar" in d) enviarPedido();
    else if ("volverCarrito" in d) renderCarrito();
    else if ("vaciar" in d) { const ids = Object.keys(carrito); carrito = {}; guardar("carrito", carrito); ids.forEach(refrescarCards); actualizarContadores(); cerrarDrawer(); toast("¡Gracias por tu compra!"); }
    else if ("todoCarrito" in d) { lista.forEach((id) => { if (!carrito[id]) cambiarCantidad(id, 1); }); abrirDrawer("carrito"); }
    else if ("turno" in d) { e.preventDefault(); pedirTurno(); }
    if (drawerModo === "lista" && d.add) renderLista();
  });

  $("#btn-carrito").onclick = () => abrirDrawer("carrito");
  $("#btn-lista").onclick = () => abrirDrawer("lista");
  $("#drawer-cerrar").onclick = cerrarDrawer;
  $("#btn-menu").onclick = abrirMenu;
  $("#mob-cerrar").onclick = cerrarMenu;
  $("#overlay").onclick = () => { cerrarDrawer(); cerrarMenu(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { cerrarDrawer(); cerrarMenu(); } });
  $("#form-buscar").onsubmit = (e) => {
    e.preventDefault();
    const q = $("#buscar").value.trim();
    location.hash = q ? "#q/" + encodeURIComponent(q) : "#/";
  };
  $("#orden").onchange = renderCatalogo;
  $("#logo-link").href = "#/";
  $("#volver").href = "#/";
  window.addEventListener("hashchange", ruta);

  /* ---------- Datos del negocio en la página ---------- */
  const wa = waLink(`¡Hola ${NEGOCIO.nombre}! Tengo una consulta.`);
  $("#wa-float").href = wa;
  $("#foot-wa").href = wa;
  $("#info-mapa").href = NEGOCIO.mapa;
  $("#info-tel").href = $("#foot-tel").href = "tel:" + NEGOCIO.telefono.replace(/\s/g, "");
  $("#foot-tel").textContent = "Tel. " + NEGOCIO.telefono;
  $("#foot-dir").textContent = "📍 " + NEGOCIO.direccion;
  $("#foot-horario").textContent = "🕘 " + NEGOCIO.horario;
  $("#foot-ig").href = NEGOCIO.instagram;
  $("#foot-fb").href = NEGOCIO.facebook;
  $("#anio").textContent = new Date().getFullYear();

  renderNav();
  renderCarrusel();
  renderSecciones();
  actualizarContadores();
  ruta();
})();
