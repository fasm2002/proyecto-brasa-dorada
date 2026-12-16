const TELEFONO_WHATSAPP = '51987654321';
const STORAGE_KEY_CARRITO = 'brasa_dorada_carrito_v1';
const DISTRITO_KEY = 'brasa_dorada_distrito_v1';
let catalogoProductos = [], tarifasDelivery = [], carrito = [];
const $ = id => document.getElementById(id);
const money = n => `S/ ${Number(n).toFixed(2)}`;
const safeGet = k => { try {
    return localStorage.getItem(k);
}
catch {
    return null;
} };
const safeSet = (k, v) => { try {
    localStorage.setItem(k, v);
}
catch { } };
function calcularSubtotal(items, products) { return items.reduce((sum, item) => sum + (products.find(p => p.id === item.id)?.precio || 0) * item.cantidad, 0); }
function obtenerCostoDelivery(district, rates) { return Number(rates.find(t => t.distrito === district)?.costo || 0); }
function calcularTotalPedido(subtotal, delivery) { return Number((subtotal + delivery).toFixed(2)); }
function construirTextoWhatsApp(items, products, district, subtotal, delivery, total) {
    const names = {
        1: '¼ pollo a la brasa',
        2: '½ pollo a la brasa',
        3: 'Pollo entero + papas',
        4: 'Anticuchos (2 palitos)',
        5: 'Salchipapa clásica',
        6: 'Lomo saltado al wok',
        7: 'Combo familiar brasa',
        8: 'Combo pareja',
        9: 'Combo estudiante',
        10: 'Chicha morada (1 L)',
        11: 'Gaseosa (1,5 L)',
        12: 'Papas extra'
    };
    const itemsValid = items.filter(i => i.cantidad > 0 && products.some(p => p.id === i.id));
    const count = itemsValid.reduce((sum, i) => sum + i.cantidad, 0);
    const lines = [
        '🔥 BRASA DORADA EXPRESS',
        '🟡 PEDIDO ONLINE · DELIVERY',
        '━━━━━━━━━━━━━━━━━━━━',
        '¡Hola! Quisiera realizar este pedido:',
        '',
        `🍗 MI PEDIDO · ${count} ${count === 1 ? 'producto' : 'productos'}`,
        ''
    ];
    itemsValid.forEach(i => {
        const p = products.find(p => p.id === i.id);
        lines.push(`• ${i.cantidad} × ${names[p.id] || p.nombre}`, `   ${money(p.precio)} c/u · ${money(p.precio * i.cantidad)}`);
    });
    lines.push('', '📍 ENTREGA', `Distrito: ${district}`, '', '🧾 RESUMEN', `Subtotal: ${money(subtotal)}`, `Delivery: ${money(delivery)}`, '━━━━━━━━━━━━━━━━━━━━', `💰 TOTAL: ${money(total)}`, '━━━━━━━━━━━━━━━━━━━━', '', '¿Me confirman la disponibilidad y el tiempo estimado de entrega?', '¡Gracias! 🔥');
    return lines.join('\n');
}
function readCart() { try {
    const raw = JSON.parse(safeGet(STORAGE_KEY_CARRITO) || '[]');
    if (!Array.isArray(raw))
        return [];
    const map = new Map();
    raw.forEach(i => { if (i && Number.isInteger(i.id) && catalogoProductos.some(p => p.id === i.id) && Number.isInteger(i.cantidad) && i.cantidad > 0)
        map.set(i.id, Math.min(99, (map.get(i.id) || 0) + i.cantidad)); });
    return Array.from(map, ([id, cantidad]) => ({ id, cantidad }));
}
catch {
    return [];
} }
function create(tag, cls, txt) { const el = document.createElement(tag); if (cls)
    el.className = cls; if (txt !== undefined)
    el.textContent = txt; return el; }
let toastTimer;
function toast(message) { let el = $('order-toast'); if (!el) {
    el = create('div', 'toast');
    el.id = 'order-toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
} el.textContent = message; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 2300); }
function guardarCarrito() { safeSet(STORAGE_KEY_CARRITO, JSON.stringify(carrito)); }
function agregarAlCarrito(id) { const item = carrito.find(i => i.id === id); if (item)
    item.cantidad = Math.min(99, item.cantidad + 1);
else
    carrito.push({ id, cantidad: 1 }); guardarCarrito(); actualizarVistaCarrito(); toast('Añadido a tu pedido'); }
function cambiarCantidadCarrito(id, delta) { const item = carrito.find(i => i.id === id); if (!item)
    return; item.cantidad = Math.min(99, item.cantidad + delta); carrito = carrito.filter(i => i.cantidad > 0); guardarCarrito(); actualizarVistaCarrito(); }
const shortNames = { 1: '1/4 de pollo a la brasa', 2: '1/2 pollo a la brasa', 3: 'Pollo entero + papas', 4: 'Anticuchos (2 palitos)', 5: 'Salchipapa clásica', 6: 'Lomo saltado al wok', 7: 'Combo familiar brasa', 8: 'Combo pareja', 9: 'Combo estudiante', 10: 'Chicha morada (1 L)', 11: 'Gaseosa 1,5 L', 12: 'Papas extra' };
const shortDesc = { 1: 'Papas fritas, ensalada y cremas de la casa.', 2: 'Papas fritas, ensalada y ají pollero.', 3: 'Papas familiares, ensalada y cremas.', 4: 'Corazón de res, papas doradas y choclo.', 5: 'Papas crocantes, hot dog y cremas.', 6: 'Lomo, cebolla, tomate, papas y arroz.', 7: 'Pollo entero, papas, ensalada y gaseosa.', 8: 'Medio pollo, anticuchos y dos chichas.', 9: '1/8 de pollo, papas, ensalada y chicha.', 10: 'Maíz morado, frutas y especias.', 11: 'Bebida helada para compartir.', 12: 'Papas doradas y crocantes.' };
function renderizarTarjetasProductos(items, container) { container.replaceChildren(); items.forEach(p => { const card = create('article', 'product-card'); const photo = create('div', 'product-photo'); const img = create('img'); img.src = p.imagen; img.alt = p.alt; img.loading = 'lazy'; img.width = 308; img.height = 308; photo.append(img, create('span', 'price-badge', money(p.precio))); const body = create('div', 'product-body'); const title = create('h3', '', shortNames[p.id] || p.nombre); const desc = create('p', '', shortDesc[p.id] || p.descripcion); const actions = create('div', 'product-actions'); const btn = create('button', 'btn-brasa', '+ Agregar'); btn.type = 'button'; btn.setAttribute('aria-label', `Agregar ${p.nombre} al pedido`); btn.addEventListener('click', () => agregarAlCarrito(p.id)); actions.append(create('strong', '', money(p.precio)), btn); body.append(title, desc, actions); card.append(photo, body); container.append(card); }); }
function selectDistrict(select) { if (!select)
    return; select.replaceChildren(new Option('Selecciona tu distrito', '')); tarifasDelivery.forEach(t => select.add(new Option(`${t.distrito} · ${money(t.costo)}`, t.distrito))); const saved = safeGet(DISTRITO_KEY); if (tarifasDelivery.some(t => t.distrito === saved))
    select.value = saved; select.addEventListener('change', () => { safeSet(DISTRITO_KEY, select.value); actualizarVistaCarrito(); }); }
function actualizarVistaCarrito() { const count = carrito.reduce((s, i) => s + i.cantidad, 0); document.querySelectorAll('.cart-count').forEach(e => e.textContent = count); const district = $('select-distrito')?.value || $('home-distrito')?.value || ''; const subtotal = calcularSubtotal(carrito, catalogoProductos); const delivery = carrito.length ? obtenerCostoDelivery(district, tarifasDelivery) : 0; const total = calcularTotalPedido(subtotal, delivery); if ($('home-envio'))
    $('home-envio').textContent = district ? `Envío: ${money(obtenerCostoDelivery(district, tarifasDelivery))}` : 'Desde S/ 5.00'; const list = $('lista-pedido-items'); if (!list)
    return; list.replaceChildren(); if (!count)
    list.append(create('li', 'cart-empty', 'Tu pedido está vacío. Elige tus favoritos.')); carrito.forEach(i => { const p = catalogoProductos.find(p => p.id === i.id); const row = create('li', 'cart-item'); const info = create('div'); info.append(create('p', '', shortNames[p.id] || p.nombre), create('small', '', `${money(p.precio)} × ${i.cantidad} = ${money(p.precio * i.cantidad)}`)); const controls = create('div', 'quantity'); const minus = create('button', '', '−'); const plus = create('button', '', '+'); minus.type = plus.type = 'button'; minus.setAttribute('aria-label', `Disminuir cantidad de ${p.nombre}`); plus.setAttribute('aria-label', `Aumentar cantidad de ${p.nombre}`); minus.addEventListener('click', () => cambiarCantidadCarrito(i.id, -1)); plus.addEventListener('click', () => cambiarCantidadCarrito(i.id, 1)); controls.append(minus, create('strong', '', i.cantidad), plus); row.append(info, controls); list.append(row); }); $('resumen-subtotal').textContent = money(subtotal); $('resumen-delivery').textContent = money(delivery); $('resumen-total').textContent = money(total); if ($('mobile-total'))
    $('mobile-total').textContent = money(total); const ready = !!(count && district); const btn = $('btn-enviar-whatsapp'); btn.setAttribute('aria-disabled', String(!ready)); btn.classList.toggle('opacity-50', !ready); btn.classList.toggle('pointer-events-none', !ready); btn.href = ready ? `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(construirTextoWhatsApp(carrito, catalogoProductos, district, subtotal, delivery, total))}` : '#armador-pedido'; $('alerta-distrito').textContent = ready ? '' : count ? 'Selecciona tu distrito.' : 'Agrega un plato a tu pedido.'; }
document.addEventListener('DOMContentLoaded', async () => { let data = window.BRASA_DATA; try {
    if (location.protocol !== 'file:') {
        const res = await fetch('data/productos.json');
        if (res.ok)
            data = await res.json();
    }
}
catch { } if (!data)
    return; catalogoProductos = data.productos; tarifasDelivery = data.delivery; carrito = readCart(); selectDistrict($('home-distrito')); selectDistrict($('select-distrito')); if ($('destacados-grid'))
    renderizarTarjetasProductos(catalogoProductos.filter(p => p.destacado), $('destacados-grid')); if ($('catalogo-grid')) {
    const filters = [...document.querySelectorAll('.btn-filtro-cat')];
    const choose = category => { if (!filters.some(b => b.dataset.categoria === category))
        category = 'Todas'; filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.categoria === category))); const items = category === 'Todas' ? catalogoProductos : catalogoProductos.filter(p => p.categoria === category); renderizarTarjetasProductos(items, $('catalogo-grid')); $('contador-resultados').textContent = `${items.length} platos disponibles`; };
    filters.forEach(b => b.addEventListener('click', () => choose(b.dataset.categoria)));
    choose(new URLSearchParams(location.search).get('categoria') || 'Todas');
    $('btn-vaciar-pedido').addEventListener('click', () => { carrito = []; guardarCarrito(); actualizarVistaCarrito(); });
    $('btn-enviar-whatsapp').addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        return;
    } });
} actualizarVistaCarrito(); });
