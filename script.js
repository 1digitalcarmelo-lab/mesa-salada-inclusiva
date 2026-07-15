/* =============================================================
   KIT MESA SALADA INCLUSIVA · Vol. 2 · Digital Carmelo
   App Logic + Label Designer — v1.0
   Sin dependencias externas. 100% HTML/CSS/JS puro.
   ============================================================= */

'use strict';

// ─────────────────────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────────────────────

const CHECKLIST_KEY  = 'kit_mesa_salada_checklist_v1';
const TOTAL_CHECKS   = 20;

/* Porciones por bocado según grupo etario */
const PORCIONES = {
  '2-5':    3.5,   // promedio de 3-4
  '6-9':    5.5,   // promedio de 5-6
  '10-12':  7,     // promedio de 6-8
  adultos:  9      // promedio de 8-10
};

/* Paleta para el diseñador de etiquetas */
const LABEL_COLORS = {
  forest: { bg: '#1C3D2A', text: '#FAF3E8', accent: '#C9A84C' },
  terra:  { bg: '#C4714A', text: '#FAF3E8', accent: '#F5E9C4' },
  honey:  { bg: '#C9A84C', text: '#1C3D2A', accent: '#1C3D2A' },
  sage:   { bg: '#5A8A6A', text: '#FAF3E8', accent: '#E8CC7E' },
  cream:  { bg: '#F0E4D0', text: '#1C3D2A', accent: '#C4714A' },
  rose:   { bg: '#C97C84', text: '#FAF3E8', accent: '#F5E9C4' }
};

// ─────────────────────────────────────────────────────────────
// ESTADO
// ─────────────────────────────────────────────────────────────

const sel          = {};                              // selecciones de forms
let checkState     = new Array(TOTAL_CHECKS).fill(false);
let currentColor   = 'forest';
let currentEtaText = 'SIN GLUTEN';

// ─────────────────────────────────────────────────────────────
// NAVEGACIÓN
// ─────────────────────────────────────────────────────────────

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('screen-' + id);
  if (!target) return;
  target.classList.add('active');

  const footer = document.getElementById('appFooter');
  if (footer) footer.style.display = ['welcome','final'].includes(id) ? 'none' : 'block';

  window.scrollTo({ top: 0, behavior: 'instant' });

  // Inicializar preview cuando se entra al diseñador
  if (id === 'disenador') setTimeout(updatePreview, 80);
}

// ─────────────────────────────────────────────────────────────
// DELEGACIÓN DE OPTION BUTTONS
// ─────────────────────────────────────────────────────────────

document.addEventListener('click', function (e) {
  const btn = e.target.closest('.option-btn');
  if (!btn || btn.classList.contains('eta-text-btn')) return;

  const group = btn.dataset.group;
  const value = btn.dataset.value;
  if (!group || !value) return;

  document.querySelectorAll(`.option-btn[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  sel[group] = value;
});

// Accesibilidad: Enter/Space en tarjetas
document.addEventListener('keydown', function (e) {
  const el = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && (el.getAttribute('role') === 'button' || el.getAttribute('role') === 'checkbox')) {
    e.preventDefault();
    el.click();
  }
});

// ─────────────────────────────────────────────────────────────
// CALCULADORA DE BOCADOS SALADOS
// ─────────────────────────────────────────────────────────────

function calcularBocados() {
  const n25     = parseInt(document.getElementById('n25').value)     || 0;
  const n69     = parseInt(document.getElementById('n69').value)     || 0;
  const n1012   = parseInt(document.getElementById('n1012').value)   || 0;
  const nadultos = parseInt(document.getElementById('nadultos').value) || 0;
  const tipo    = sel['calc-tipo'];

  const totalPersonas = n25 + n69 + n1012 + nadultos;

  if (totalPersonas === 0) {
    showCalcError('Ingresá al menos un invitado para calcular.');
    return;
  }
  if (!tipo) {
    showCalcError('Seleccioná el tipo de menú antes de calcular.');
    return;
  }

  // Total de bocados estimados
  const totalBocados = Math.ceil(
    n25 * PORCIONES['2-5'] +
    n69 * PORCIONES['6-9'] +
    n1012 * PORCIONES['10-12'] +
    nadultos * PORCIONES['adultos']
  );
  const conExtra = Math.ceil(totalBocados * 1.15);

  // Distribución según tipo de menú
  const items = buildCalcItems(totalBocados, tipo, totalPersonas);

  // Mostrar resultado
  document.getElementById('calc-total').textContent = totalPersonas;
  document.getElementById('total-bocados-badge').textContent = `Total estimado: ${conExtra} bocados (+15% extra incluido)`;
  document.getElementById('calc-items').innerHTML = items.map(i => `<div class="lista-item">${i}</div>`).join('');
  document.getElementById('calc-result').classList.remove('hidden');
  setTimeout(() => document.getElementById('calc-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}

function buildCalcItems(total, tipo, personas) {
  const items = [];

  if (tipo === 'basico') {
    items.push(`🍕 Mini pizzetas sin gluten: ${Math.ceil(total * 0.35)} unidades`);
    items.push(`🍗 Nuggets caseros horneados: ${Math.ceil(total * 0.35)} unidades`);
    items.push(`🌽 Bastones de polenta: ${Math.ceil(total * 0.30)} unidades`);
    items.push(`🥣 1 a 2 dips medianos — hummus o dip de palta`);
  } else if (tipo === 'completo') {
    items.push(`🍕 Mini pizzetas sin gluten: ${Math.ceil(total * 0.22)} unidades`);
    items.push(`🍗 Nuggets caseros horneados: ${Math.ceil(total * 0.20)} unidades`);
    items.push(`🧁 Mini muffins salados: ${Math.ceil(total * 0.20)} unidades`);
    items.push(`🥔 Croquetas de papa horneadas: ${Math.ceil(total * 0.20)} unidades`);
    items.push(`🍚 Bocaditos de arroz: ${Math.ceil(total * 0.18)} unidades`);
    items.push(`🥣 2 a 3 dips variados`);
  } else { // premium
    items.push(`🍕 Mini pizzetas sin gluten: ${Math.ceil(total * 0.16)} unidades`);
    items.push(`🍗 Nuggets caseros horneados: ${Math.ceil(total * 0.15)} unidades`);
    items.push(`🧁 Mini muffins salados: ${Math.ceil(total * 0.14)} unidades`);
    items.push(`🥔 Croquetas de papa: ${Math.ceil(total * 0.13)} unidades`);
    items.push(`🥧 Mini tartitas sin gluten: ${Math.ceil(total * 0.13)} unidades`);
    items.push(`🥟 Mini empanadas horneadas: ${Math.ceil(total * 0.15)} unidades`);
    items.push(`🌽 Tostaditas de polenta: ${Math.ceil(total * 0.14)} unidades`);
    items.push(`🥣 3 a 4 dips variados (hummus, palta, queso blanco, tomate)`);
    items.push(`🍘 1 a 2 bandejas de crackers y chips`);
  }

  items.push(`💡 Siempre preparar al menos un 15% extra — ya incluido en este cálculo`);
  return items;
}

function showCalcError(msg) {
  document.getElementById('total-bocados-badge').textContent = '';
  document.getElementById('calc-total').textContent = '';
  document.getElementById('calc-items').innerHTML = `<div class="lista-item">⚠️ ${msg}</div>`;
  document.getElementById('calc-result').classList.remove('hidden');
}

// ─────────────────────────────────────────────────────────────
// SELECTOR DE MENÚ SALADO
// ─────────────────────────────────────────────────────────────

function generarMenu() {
  const nivel    = sel['nivel'];
  const bebes    = sel['bebes'];
  const horneado = sel['horneado'];
  const dips     = sel['dips'];
  const para     = sel['para'];

  if (!nivel || !bebes || !horneado || !dips || !para) {
    const r = document.getElementById('menu-result');
    r.classList.remove('hidden');
    document.getElementById('menu-desc').textContent = '⚠️ Por favor seleccioná una opción en cada categoría.';
    document.getElementById('menu-items').innerHTML = '';
    document.getElementById('menu-tip').textContent = '';
    return;
  }

  const items = buildMenuItems(nivel, bebes, horneado, dips);
  const desc  = buildMenuDesc(nivel, para);
  const tip   = buildMenuTip(para, nivel);

  document.getElementById('menu-desc').textContent  = desc;
  document.getElementById('menu-items').innerHTML   = items.map(i => `<div class="lista-item">${i}</div>`).join('');
  document.getElementById('menu-tip').textContent   = tip;
  document.getElementById('menu-result').classList.remove('hidden');
  setTimeout(() => document.getElementById('menu-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}

function buildMenuItems(nivel, bebes, horneado, dips) {
  const items = [];
  const conDips = dips === 'si';
  const soloHorno = horneado === 'si';
  const hayBebes = bebes === 'si';

  if (nivel === 'economico') {
    items.push('🍕 Mini pizzetas sin gluten *(rinde mucho y gustan a todos)*');
    items.push('🍗 Nuggets caseros horneados');
    items.push('🌽 Bastones de polenta');
    if (hayBebes) items.push('🧁 Mini muffins salados *(blanditos, ideales para los más chiquitos)*');
    if (conDips)  items.push('🥣 1 dip de palta o hummus suave');

  } else if (nivel === 'completo') {
    items.push('🍕 Mini pizzetas sin gluten *(2 a 3 variantes de topping)*');
    items.push('🍗 Nuggets caseros horneados');
    items.push('🥔 Croquetas de papa horneadas');
    items.push('🧁 Mini muffins salados *(2 variantes de color)*');
    if (!soloHorno) items.push('🍚 Bocaditos de arroz y vegetales');
    if (hayBebes)   items.push('🌽 Bastones de polenta *(fáciles de agarrar para chiquitos)*');
    if (conDips)    items.push('🥣 2 dips — hummus suave + dip de palta');

  } else { // premium
    items.push('🍕 Mini pizzetas sin gluten *(3 variantes de topping)*');
    items.push('🍗 Nuggets caseros horneados');
    items.push('🥔 Croquetas de papa horneadas');
    items.push('🧁 Mini muffins salados *(3 variantes de color)*');
    items.push('🥧 Mini tartitas sin gluten *(2 rellenos)*');
    items.push('🥟 Mini empanadas horneadas *(2 sabores)*');
    if (!soloHorno) items.push('🌽 Tostaditas de polenta con toppings variados');
    if (hayBebes)   items.push('🍚 Bocaditos de arroz *(porciones muy pequeñas para bebés)*');
    if (conDips)    items.push('🥣 3 dips — hummus, palta y dip de queso blanco');
    items.push('🍘 1 bandeja de crackers y chips caseros');
  }

  return items;
}

function buildMenuDesc(nivel, para) {
  const nivelLabel = { economico: 'económico y rendidor', completo: 'completo y equilibrado', premium: 'premium y profesional' }[nivel];
  const paraLabel  = para === 'familia' ? 'tu familia' : 'ofrecer como catering';
  return `Menú ${nivelLabel} para ${paraLabel}:`;
}

function buildMenuTip(para, nivel) {
  if (para === 'vender') {
    if (nivel === 'premium') return '💼 Tip: Este menú premium puede presentarse como Combo Premium. Incluí etiquetas personalizadas y fotografiá la mesa antes del evento para tu portafolio.';
    if (nivel === 'completo') return '💼 Tip: Ideal como Combo Cumple. Ofrecelo a $X la propuesta completa — cobrá por el evento resuelto, no solo por receta.';
    return '💼 Tip: Perfecto como Combo Mini de entrada. Simple de preparar en prep-day y muy redituable para eventos chicos.';
  }
  return '💡 Tip: Recordá hacer el prep-day el día anterior — así el día del evento solo armás, decorás y disfrutás.';
}

// ─────────────────────────────────────────────────────────────
// CHECKLIST
// ─────────────────────────────────────────────────────────────

function loadChecklist() {
  try {
    const saved = localStorage.getItem(CHECKLIST_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === TOTAL_CHECKS) checkState = parsed;
    }
  } catch (_) {}

  checkState.forEach((checked, i) => { if (checked) applyCheckVisual(i, true); });
  updateProgress();
}

function saveChecklist() {
  try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checkState)); } catch (_) {}
}

function toggleCheck(el, idx) {
  checkState[idx] = !checkState[idx];
  applyCheckVisual(idx, checkState[idx]);
  el.setAttribute('aria-checked', checkState[idx]);
  saveChecklist();
  updateProgress();
}

function applyCheckVisual(idx, checked) {
  // Buscar el item por índice recorriendo todos los check-items
  const all = document.querySelectorAll('.check-item');
  const item = all[idx];
  const box  = document.getElementById(`chk-${idx}`);
  if (!item || !box) return;
  if (checked) { item.classList.add('checked'); box.textContent = '✓'; }
  else         { item.classList.remove('checked'); box.textContent = '○'; }
}

function updateProgress() {
  const done = checkState.filter(Boolean).length;
  const pct  = Math.round((done / TOTAL_CHECKS) * 100);

  const fill   = document.getElementById('progressFill');
  const label  = document.getElementById('progressLabel');
  const bar    = document.getElementById('progressbar-el');
  const banner = document.getElementById('checklistDone');

  if (fill)   fill.style.width = pct + '%';
  if (bar)    bar.setAttribute('aria-valuenow', done);
  if (label)  label.textContent = `Llevás ${done} de ${TOTAL_CHECKS} pasos completados`;
  if (banner) done === TOTAL_CHECKS ? banner.classList.remove('hidden') : banner.classList.add('hidden');
}

function resetChecklist() {
  checkState = new Array(TOTAL_CHECKS).fill(false);
  document.querySelectorAll('.check-item').forEach((el, i) => {
    el.classList.remove('checked');
    el.setAttribute('aria-checked', 'false');
    const box = document.getElementById(`chk-${i}`);
    if (box) box.textContent = '○';
  });
  saveChecklist();
  updateProgress();
}

// ─────────────────────────────────────────────────────────────
// GENERADOR DE COMBOS
// ─────────────────────────────────────────────────────────────

function generarCombo() {
  const cantidad = sel['combo-cantidad'];
  const nivel    = sel['combo-nivel'];
  const cliente  = sel['combo-cliente'];

  if (!cantidad || !nivel || !cliente) {
    const r = document.getElementById('combo-result');
    r.classList.remove('hidden');
    document.getElementById('combo-titulo').textContent = '⚠️ Seleccioná todas las opciones';
    document.getElementById('combo-items').innerHTML = '';
    document.getElementById('combo-whatsapp').textContent = '';
    return;
  }

  const { titulo, items, whatsapp } = buildCombo(cantidad, nivel, cliente);

  document.getElementById('combo-titulo').textContent   = titulo;
  document.getElementById('combo-items').innerHTML      = items.map(i => `<div class="lista-item">${i}</div>`).join('');
  document.getElementById('combo-whatsapp').textContent = whatsapp;
  document.getElementById('combo-result').classList.remove('hidden');
  setTimeout(() => document.getElementById('combo-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}

function buildCombo(cantidad, nivel, cliente) {
  const cantLabel = { '15': 'hasta 15 personas', '25': '15 a 25 personas', '40': '25 a 40 personas', '40+': 'más de 40 personas' }[cantidad];
  const esEmpresa = cliente === 'empresa';

  let titulo, items, whatsapp;

  if (nivel === 'mini') {
    titulo = '🥉 Combo Mini — Mesa Salada Inclusiva';
    items = [
      `🍕 Mini pizzetas sin gluten *(2 variedades)*`,
      `🍗 Nuggets caseros horneados`,
      `🌽 Bastones de polenta crocantes`,
      `🥣 1 dip incluido — hummus o palta`,
      `🏷️ Etiquetas identificatorias para cada preparación`,
      `📦 Presentación en bandeja o conitos individuales`
    ];
    whatsapp = `Hola! Te comparto mi propuesta de mesa salada inclusiva 🥗\n\n*Combo Mini — Mesa Salada Sin Gluten*\nIdeal para ${cantLabel}\n\n✅ Mini pizzetas sin gluten (2 variedades)\n✅ Nuggets caseros horneados\n✅ Bastones de polenta crocantes\n✅ 1 dip incluido\n✅ Etiquetas identificatorias\n\nTodo sin gluten certificado, preparado con ingredientes revisados y seguro para celíacos.\n\nEl precio del combo para ${cantLabel} es: $[COMPLETAR]\n\n¿Te interesa? Con gusto te cuento más 💚\n\n_Mesa Salada Inclusiva by Digital Carmelo_`;
  } else if (nivel === 'cumple') {
    titulo = '🥈 Combo Cumple — Mesa Salada Inclusiva';
    items = [
      `🍕 Mini pizzetas sin gluten *(3 variedades)*`,
      `🍗 Nuggets caseros horneados`,
      `🥔 Croquetas de papa horneadas`,
      `🧁 Mini muffins salados *(2 variantes)*`,
      `🍚 Bocaditos de arroz y vegetales`,
      `🥣 2 dips variados`,
      `🏷️ Etiquetado completo con alérgenos`,
      `📦 Presentación en bandejas separadas por preparación`
    ];
    whatsapp = `Hola! Te envío mi propuesta de mesa salada para el evento 🥗\n\n*Combo Cumple — Mesa Salada Inclusiva Sin Gluten*\nIdeal para ${cantLabel}\n\n✅ Mini pizzetas sin gluten (3 variedades)\n✅ Nuggets caseros horneados\n✅ Croquetas de papa horneadas\n✅ Mini muffins salados (2 variantes)\n✅ Bocaditos de arroz y vegetales\n✅ 2 dips variados\n✅ Etiquetado completo con alérgenos\n✅ Presentación en bandejas diferenciadas\n\nTodo sin gluten certificado. Trabajamos con utensilios exclusivos y separación de preparaciones para garantizar seguridad total.\n\nPresupuesto para ${cantLabel}: $[COMPLETAR]\n\n¿Querés que armemos juntas el menú definitivo? 💚\n\n_Mesa Salada Inclusiva by Digital Carmelo_`;
  } else { // premium
    titulo = '🥇 Combo Premium — Mesa Salada Inclusiva';
    items = [
      `🍕 Mini pizzetas sin gluten *(3 variedades)*`,
      `🍗 Nuggets caseros horneados`,
      `🥔 Croquetas de papa horneadas`,
      `🧁 Mini muffins salados *(3 variantes de color)*`,
      `🥧 Mini tartitas sin gluten *(2 rellenos)*`,
      `🥟 Mini empanadas horneadas *(2 sabores)*`,
      `🌽 Tostaditas de polenta con toppings variados`,
      `🥣 3 dips variados`,
      `🍘 Bandeja de crackers y chips caseros`,
      `🏷️ Etiquetado profesional completo`,
      `🎪 Mesa armada y señalizada en el lugar`,
      esEmpresa ? `📋 Formulario de restricciones previo al evento` : `📸 Foto de la mesa para tu recuerdo`
    ];
    whatsapp = `Hola! ${esEmpresa ? 'Adjunto la propuesta de catering inclusivo para el evento institucional' : 'Te comparto la propuesta premium de mesa salada'} 🥗\n\n*Combo Premium — Mesa Salada Inclusiva Sin Gluten*\nIdeal para ${cantLabel}\n\n✅ 7 variedades de bocados salados\n✅ 3 dips artesanales\n✅ Bandeja de crackers y chips caseros\n✅ Etiquetado profesional con alérgenos\n✅ Mesa armada y señalizada en el lugar\n${esEmpresa ? '✅ Formulario de restricciones previo\n' : ''}✅ Separación garantizada de productos con gluten\n\nTrabajamos con ingredientes sin gluten certificados, utensilios exclusivos y protocolo completo de seguridad alimentaria.\n\nPresupuesto para ${cantLabel}: $[COMPLETAR]\nSeña para confirmar: $[COMPLETAR]\n\nQuedo disponible para cualquier consulta 💚\n\n_Mesa Salada Inclusiva by Digital Carmelo_`;
  }

  return { titulo, items, whatsapp };
}

function copyCombo(btn) {
  const text = document.getElementById('combo-whatsapp').textContent;
  copyToClipboard(text, btn, 'Copiar texto', '✓ Copiado!');
}

// ─────────────────────────────────────────────────────────────
// ETIQUETAS RÁPIDAS
// ─────────────────────────────────────────────────────────────

function copyLabel(btn, text) {
  copyToClipboard(text, btn, 'Copiar texto', '✓ Copiado!');
}

function copyToClipboard(text, btn, originalLabel, copiedLabel) {
  const original = originalLabel || btn.textContent;
  function markCopied() {
    btn.textContent = copiedLabel || '✓ Copiado!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = original; btn.classList.remove('copied'); }, 2200);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
  } else {
    fallbackCopy(text, markCopied);
  }
}

function fallbackCopy(text, callback) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try { document.execCommand('copy'); callback(); } catch (_) {}
  finally { document.body.removeChild(ta); }
}

// ─────────────────────────────────────────────────────────────
// DISEÑADOR DE ETIQUETAS — CANVAS
// ─────────────────────────────────────────────────────────────

/** Selecciona el texto de la etiqueta desde los botones */
function selectEtaTexto(btn) {
  document.querySelectorAll('.eta-text-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  currentEtaText = btn.dataset.value;
  document.getElementById('eta-custom').value = '';
  updatePreview();
}

/** Selecciona el color de la etiqueta */
function selectColor(btn) {
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentColor = btn.dataset.color;
  updatePreview();
}

/** Actualiza el preview cuando el texto personalizado cambia */
function updatePreviewCustom() {
  const custom = document.getElementById('eta-custom').value.trim();
  if (custom) {
    // Deseleccionar botones de texto predefinido
    document.querySelectorAll('.eta-text-btn').forEach(b => b.classList.remove('selected'));
    currentEtaText = custom.toUpperCase();
  }
  updatePreview();
}

/** Recoge los datos del formulario */
function getLabelData() {
  return {
    negocio:   (document.getElementById('eta-negocio').value.trim()  || 'Digital Carmelo').toUpperCase(),
    contacto:  document.getElementById('eta-contacto').value.trim()  || '',
    cumpleanero: document.getElementById('eta-cumple').value.trim()  || '',
    texto:     currentEtaText || 'SIN GLUTEN',
    color:     currentColor   || 'forest'
  };
}

/** ─── DIBUJAR UNA ETIQUETA EN CANVAS ─── */
function drawSingleLabel(ctx, x, y, w, h, data) {
  const palette = LABEL_COLORS[data.color];

  // Fondo con esquinas redondeadas
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = palette.bg;
  ctx.fill();

  // Borde exterior sutil
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Borde interior decorativo (doble línea elegante)
  const inner = 6;
  roundRect(ctx, x + inner, y + inner, w - inner * 2, h - inner * 2, 6);
  ctx.strokeStyle = adjustAlpha(palette.accent, 0.45);
  ctx.lineWidth = 1;
  ctx.stroke();

  // ── Nombre del negocio (arriba) ──
  ctx.save();
  ctx.fillStyle = adjustAlpha(palette.text, 0.7);
  ctx.font = `600 ${Math.round(h * 0.10)}px "DM Sans", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const negocioY = y + h * 0.18;
  clipText(ctx, data.negocio, x + w / 2, negocioY, w - 24, Math.round(h * 0.10));
  ctx.restore();

  // ── Línea divisora superior ──
  ctx.beginPath();
  ctx.moveTo(x + 20, y + h * 0.28);
  ctx.lineTo(x + w - 20, y + h * 0.28);
  ctx.strokeStyle = adjustAlpha(palette.accent, 0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // ── Texto principal (centro) ──
  ctx.save();
  ctx.fillStyle = palette.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines     = wrapTextCanvas(ctx, data.texto, w - 28, Math.round(h * 0.145));
  const lineH     = Math.round(h * 0.16);
  const blockH    = lines.length * lineH;
  const startY    = y + h * 0.54 - blockH / 2 + lineH / 2;

  lines.forEach((line, i) => {
    ctx.font = `700 ${Math.round(h * 0.145)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(line, x + w / 2, startY + i * lineH);
  });
  ctx.restore();

  // ── Cumpleañero (si hay) ──
  if (data.cumpleanero) {
    ctx.save();
    ctx.fillStyle = adjustAlpha(palette.text, 0.8);
    ctx.font = `italic ${Math.round(h * 0.09)}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    clipText(ctx, data.cumpleanero, x + w / 2, y + h * 0.78, w - 24, Math.round(h * 0.09));
    ctx.restore();
  }

  // ── Línea divisora inferior ──
  ctx.beginPath();
  ctx.moveTo(x + 20, y + h * (data.cumpleanero ? 0.83 : 0.80));
  ctx.lineTo(x + w - 20, y + h * (data.cumpleanero ? 0.83 : 0.80));
  ctx.strokeStyle = adjustAlpha(palette.accent, 0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // ── Contacto (abajo) ──
  if (data.contacto) {
    ctx.save();
    ctx.fillStyle = adjustAlpha(palette.text, 0.6);
    ctx.font = `${Math.round(h * 0.085)}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    clipText(ctx, data.contacto, x + w / 2, y + h * 0.91, w - 24, Math.round(h * 0.085));
    ctx.restore();
  }
}

/** ─── PREVIEW (etiqueta simple) ─── */
function updatePreview() {
  const canvas = document.getElementById('previewCanvas');
  if (!canvas) return;

  const dpr = window.devicePixelRatio || 1;
  const W   = 280, H = 160;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const data = getLabelData();
  drawSingleLabel(ctx, 10, 10, W - 20, H - 20, data);
}

/** ─── GENERAR HOJA A4 CON 12 ETIQUETAS ─── */
function generarA4() {
  const data   = getLabelData();
  const canvas = document.getElementById('a4Canvas');
  if (!canvas) return;

  /* A4 a 2x para mejor calidad de impresión */
  const SCALE  = 2;
  const A4_W   = 794;   // puntos CSS
  const A4_H   = 1123;  // puntos CSS
  const COLS   = 3;
  const ROWS   = 4;
  const MARGIN = 28;

  canvas.width  = A4_W * SCALE;
  canvas.height = A4_H * SCALE;
  canvas.style.width  = '100%';
  canvas.style.height = 'auto';

  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  // Fondo blanco
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, A4_W, A4_H);

  // Calcular tamaño de cada etiqueta
  const usableW  = A4_W - MARGIN * 2;
  const usableH  = A4_H - MARGIN * 2 - 30; // 30px para pie de página
  const labelW   = Math.floor(usableW / COLS);
  const labelH   = Math.floor(usableH / ROWS);
  const padLabel = 6; // padding interno de cada celda

  // Dibujar las 12 etiquetas
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = MARGIN + col * labelW + padLabel;
      const y = MARGIN + row * labelH + padLabel;
      const w = labelW - padLabel * 2;
      const h = labelH - padLabel * 2;
      drawSingleLabel(ctx, x, y, w, h, data);
    }
  }

  // Líneas de corte punteadas
  ctx.save();
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 0.6;

  // Verticales
  for (let c = 1; c < COLS; c++) {
    const lineX = MARGIN + c * labelW;
    ctx.beginPath();
    ctx.moveTo(lineX, MARGIN);
    ctx.lineTo(lineX, MARGIN + ROWS * labelH);
    ctx.stroke();
  }
  // Horizontales
  for (let r = 1; r < ROWS; r++) {
    const lineY = MARGIN + r * labelH;
    ctx.beginPath();
    ctx.moveTo(MARGIN, lineY);
    ctx.lineTo(MARGIN + COLS * labelW, lineY);
    ctx.stroke();
  }
  ctx.restore();

  // Pie de página
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.font = '10px "DM Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kit Mesa Salada Inclusiva Vol. 2 · Digital Carmelo · digitalcarmelo.com', A4_W / 2, A4_H - 14);

  // Mostrar sección A4
  document.getElementById('a4-section').classList.remove('hidden');
  setTimeout(() => document.getElementById('a4-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}

/** ─── DESCARGAR PNG ─── */
function downloadPNG() {
  const canvas = document.getElementById('a4Canvas');
  if (!canvas) return;

  const link = document.createElement('a');
  link.download = `etiquetas-mesa-salada-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

/** ─── IMPRIMIR ─── */
function printA4() {
  const canvas  = document.getElementById('a4Canvas');
  if (!canvas) return;

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const win     = window.open('', '_blank');
  if (!win) { alert('Permitir ventanas emergentes para imprimir.'); return; }

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Etiquetas Mesa Salada Inclusiva</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { background:#fff; }
    img  { width:100%; height:auto; display:block; }
    @media print {
      body { margin:0; }
      img  { width:210mm; height:auto; page-break-after:avoid; }
    }
  </style>
</head>
<body>
  <img src="${dataUrl}" onload="setTimeout(()=>{window.print();window.close();},200)" />
</body>
</html>`);
  win.document.close();
}

// ─────────────────────────────────────────────────────────────
// HELPERS CANVAS
// ─────────────────────────────────────────────────────────────

/** Dibuja un rectángulo con esquinas redondeadas */
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h,     x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y,         x + r, y);
  ctx.closePath();
}

/** Ajusta la opacidad de un color hex */
function adjustAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Parte texto en líneas que caben en maxWidth */
function wrapTextCanvas(ctx, text, maxWidth, fontSize) {
  ctx.font = `700 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  const words = text.split(' ');
  const lines = [];
  let current = '';

  words.forEach(word => {
    const test = current ? current + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines.slice(0, 3); // máximo 3 líneas
}

/** Dibuja texto truncado con ellipsis si no cabe */
function clipText(ctx, text, x, y, maxWidth, fontSize) {
  ctx.font = ctx.font; // mantener fuente actual
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, y);
    return;
  }
  let clipped = text;
  while (clipped.length > 0 && ctx.measureText(clipped + '…').width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  ctx.fillText(clipped + '…', x, y);
}

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
  showScreen('welcome');
  loadChecklist();

  // Seleccionar primer botón de texto de etiqueta por defecto
  const firstEtaBtn = document.querySelector('.eta-text-btn');
  if (firstEtaBtn) firstEtaBtn.classList.add('selected');

  // Inicializar preview con un pequeño delay para que las fuentes carguen
  setTimeout(updatePreview, 400);
});

// Redibujar preview si cambia el tamaño de pantalla
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(updatePreview, 200);
});
