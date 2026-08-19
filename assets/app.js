/* =============================================================
   LÓGICA DE LA ENCUESTA - ARCO CONSULTORES
   -------------------------------------------------------------
   PASO 1: pegue aquí la URL de su Google Apps Script (termina
           en /exec). Las instrucciones están en README.md.
   Si la deja vacía, la encuesta funciona en MODO PRUEBA: no
   guarda nada y muestra las respuestas en la consola.
   ============================================================= */

const URL_APPS_SCRIPT = 'https://script.google.com/macros/s/AKfycbxWUFth92i2py3d8C6Mq4m1nu01UJidJEfaT7EHmO-JG-tWGlEPxJQzhjtksbkjoQ4/exec';

/* ============================================================= */

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CLAVE_LOCAL = 'arco_encuesta_uso_ia';

const estado = {
  respuestas: {},
  indice: 0,
  enviando: false
};

const $ = (sel) => document.querySelector(sel);
const contenido    = $('#pregunta-contenido');
const errorMensaje = $('#error-mensaje');
const btnAtras     = $('#btn-atras');
const btnSiguiente = $('#btn-siguiente');

/* ---------- Navegación entre vistas ---------- */
function mostrarVista(nombre) {
  document.querySelectorAll('.vista').forEach((v) => v.classList.remove('activa'));
  const vista = document.getElementById('vista-' + nombre);
  if (vista) vista.classList.add('activa');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

document.querySelectorAll('[data-ir]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const destino = btn.dataset.ir;
    mostrarVista(destino);
    if (destino === 'encuesta') pintarPregunta();
  });
});

/* ---------- Preguntas visibles según las respuestas ---------- */
function visibles() {
  return PREGUNTAS.filter((p) => !p.mostrarSi || p.mostrarSi(estado.respuestas));
}

/* Cuántas preguntas verá en total el encuestado.
   Las condicionales cuyo disparador todavía no se ha respondido se
   cuentan como si fueran a aparecer, y las variantes que comparten
   número (las dos versiones de la 07) cuentan una sola vez. */
function totalPrevisto() {
  const numeros = new Set();
  PREGUNTAS.forEach((p, i) => {
    const decidida = !p.dependeDe || estado.respuestas[p.dependeDe];
    const visible = !p.mostrarSi || p.mostrarSi(estado.respuestas);
    if (!decidida || visible) numeros.add(p.numero || 'pregunta-' + i);
  });
  return numeros.size;
}

function preguntaActual() {
  const lista = visibles();
  if (estado.indice >= lista.length) estado.indice = lista.length - 1;
  return lista[estado.indice];
}

/* ---------- Utilidades ---------- */
function escapar(txt) {
  return String(txt).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function normalizarOpcion(op) {
  return typeof op === 'string' ? { texto: op, otro: false } : { otro: false, ...op };
}

function correoValido(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

function guardarLocal() {
  try {
    localStorage.setItem(CLAVE_LOCAL, JSON.stringify(estado.respuestas));
  } catch (e) { /* modo privado del navegador: seguimos sin guardar */ }
}

/* ---------- Pintar la pregunta actual ---------- */
function pintarPregunta() {
  const lista = visibles();
  const p = preguntaActual();
  if (!p) return;

  errorMensaje.hidden = true;

  const total = Math.max(totalPrevisto(), lista.length);
  const posicion = Math.min(estado.indice + 1, total);
  $('#progreso-barra').style.width = ((posicion - 1) / total) * 100 + '%';
  $('#progreso-texto').textContent = `Pregunta ${posicion} de ${total}`;

  let html = '';
  if (p.bloque) html += `<p class="pregunta__bloque">${escapar(p.numero ? p.numero + ' — ' + p.bloque : p.bloque)}</p>`;
  html += `<h2 class="pregunta__texto">${escapar(p.texto)}</h2>`;
  if (p.ayuda) html += `<p class="pregunta__ayuda">${escapar(p.ayuda)}</p>`;

  if (p.tipo === 'texto') {
    const valor = estado.respuestas[p.id] || '';
    html += `<input class="campo" id="campo-texto" type="${p.formato === 'correo' ? 'email' : 'text'}"
                    placeholder="${escapar(p.marcador || '')}" value="${escapar(valor)}"
                    autocomplete="${p.formato === 'correo' ? 'email' : 'on'}">`;
  } else {
    const esMultiple = p.tipo === 'multiple';
    const actual = estado.respuestas[p.id];
    const seleccionadas = esMultiple ? (actual || []) : (actual ? [actual] : []);

    html += '<div class="opciones">';
    p.opciones.forEach((opRaw, i) => {
      const op = normalizarOpcion(opRaw);
      const marcada = seleccionadas.includes(op.texto);
      html += `
        <label class="opcion ${esMultiple ? 'opcion--multiple' : ''} ${marcada ? 'seleccionada' : ''}"
               data-valor="${escapar(op.texto)}" data-otro="${op.otro ? '1' : '0'}">
          <input type="${esMultiple ? 'checkbox' : 'radio'}" name="op" value="${escapar(op.texto)}" ${marcada ? 'checked' : ''}>
          <span class="opcion__marca">${esMultiple ? (marcada ? '✓' : '') : LETRAS[i] || ''}</span>
          <span class="opcion__texto">${escapar(op.texto)}${op.otro ? ' (opcional): ¿cuál?' : ''}</span>
        </label>`;
    });
    html += '</div>';

    const tieneOtro = p.opciones.some((o) => normalizarOpcion(o).otro);
    if (tieneOtro) {
      const valorOtro = estado.respuestas[p.id + '_otro'] || '';
      const visible = seleccionadas.some((s) => p.opciones.some((o) => {
        const n = normalizarOpcion(o);
        return n.otro && n.texto === s;
      }));
      html += `<input class="campo campo--otro" id="campo-otro" type="text" placeholder="Escriba cuál"
                      value="${escapar(valorOtro)}" ${visible ? '' : 'hidden'}>`;
    }

    if (esMultiple && p.maximo) {
      html += `<p class="contador" id="contador">${seleccionadas.length} de ${p.maximo} seleccionadas</p>`;
    }
  }

  contenido.innerHTML = html;

  btnAtras.hidden = estado.indice === 0;
  btnSiguiente.innerHTML = estado.indice === lista.length - 1
    ? 'Enviar respuestas <span aria-hidden="true">→</span>'
    : 'Siguiente <span aria-hidden="true">→</span>';

  // Foco cómodo en preguntas abiertas
  const campo = $('#campo-texto');
  if (campo) campo.focus();

  conectarOpciones(p);
}

/* ---------- Interacción con las opciones ----------
   Se escucha el evento nativo 'change' del input (no el clic sobre
   la etiqueta) para que las opciones funcionen igual con el ratón,
   con el teclado y con lectores de pantalla. */
function conectarOpciones(p) {
  if (p.tipo === 'texto') return;
  const esMultiple = p.tipo === 'multiple';

  contenido.querySelectorAll('.opcion input').forEach((input) => {
    input.addEventListener('change', () => {
      const etiqueta = input.closest('.opcion');

      if (esMultiple) {
        const marcadas = contenido.querySelectorAll('.opcion input:checked').length;
        if (input.checked && p.maximo && marcadas > p.maximo) {
          input.checked = false; // se revierte: ya llegó al máximo
          mostrarError(`Puede seleccionar máximo ${p.maximo} opciones. Desmarque una para elegir otra.`);
          return;
        }
      }

      sincronizarOpciones();
      errorMensaje.hidden = true;
      actualizarContador(p);
      actualizarCampoOtro();
    });
  });
}

/* Pinta el estado visual a partir de los inputs realmente marcados. */
function sincronizarOpciones() {
  contenido.querySelectorAll('.opcion').forEach((etiqueta) => {
    const marcada = etiqueta.querySelector('input').checked;
    const marca = etiqueta.querySelector('.opcion__marca');
    etiqueta.classList.toggle('seleccionada', marcada);
    if (etiqueta.classList.contains('opcion--multiple')) {
      marca.textContent = marcada ? '✓' : '';
    }
  });
}

function actualizarContador(p) {
  const contador = $('#contador');
  if (!contador || !p.maximo) return;
  const n = contenido.querySelectorAll('.opcion input:checked').length;
  contador.textContent = `${n} de ${p.maximo} seleccionadas`;
}

function actualizarCampoOtro() {
  const campoOtro = $('#campo-otro');
  if (!campoOtro) return;
  const hayOtroMarcado = [...contenido.querySelectorAll('.opcion input:checked')]
    .some((input) => input.closest('.opcion').dataset.otro === '1');
  campoOtro.hidden = !hayOtroMarcado;
  if (hayOtroMarcado) campoOtro.focus();
}

function mostrarError(texto) {
  errorMensaje.textContent = texto;
  errorMensaje.hidden = false;
}

/* ---------- Guardar y validar ---------- */
function recogerRespuesta(p) {
  if (p.tipo === 'texto') {
    return ($('#campo-texto')?.value || '').trim();
  }
  const marcadas = [...contenido.querySelectorAll('.opcion input:checked')]
    .map((input) => input.closest('.opcion').dataset.valor);
  return p.tipo === 'multiple' ? marcadas : (marcadas[0] || '');
}

function validar(p, valor) {
  if (p.tipo === 'texto') {
    if (p.obligatoria && !valor) return 'Por favor complete este campo para continuar.';
    if (p.formato === 'correo' && valor && !correoValido(valor)) return 'Escriba un correo electrónico válido.';
    return null;
  }
  if (p.tipo === 'multiple') {
    if (p.obligatoria && valor.length === 0) return 'Seleccione al menos una opción para continuar.';
    if (p.maximo && valor.length > p.maximo) return `Seleccione máximo ${p.maximo} opciones.`;
  } else if (p.obligatoria && !valor) {
    return 'Seleccione una opción para continuar.';
  }
  const campoOtro = $('#campo-otro');
  if (campoOtro && !campoOtro.hidden && !campoOtro.value.trim()) {
    return 'Escriba a qué se refiere en el campo "Otra".';
  }
  return null;
}

/* ---------- Botones Atrás / Siguiente ---------- */
$('#formulario').addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (estado.enviando) return;

  const p = preguntaActual();
  const valor = recogerRespuesta(p);
  const error = validar(p, valor);
  if (error) { mostrarError(error); return; }

  estado.respuestas[p.id] = valor;
  const campoOtro = $('#campo-otro');
  if (campoOtro) {
    estado.respuestas[p.id + '_otro'] = campoOtro.hidden ? '' : campoOtro.value.trim();
  }
  guardarLocal();

  const total = visibles().length;
  if (estado.indice >= total - 1) {
    enviar();
  } else {
    estado.indice++;
    pintarPregunta();
  }
});

btnAtras.addEventListener('click', () => {
  if (estado.indice === 0) return;
  estado.indice--;
  pintarPregunta();
});

/* ---------- Envío a Google Sheets ---------- */
function construirPayload() {
  const datos = {
    fecha: new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' })
  };

  PREGUNTAS.forEach((p) => {
    const v = estado.respuestas[p.id];
    datos[p.id] = Array.isArray(v) ? v.join(' | ') : (v || '');
    const otro = estado.respuestas[p.id + '_otro'];
    if (otro !== undefined) datos[p.id + '_otro'] = otro || '';
  });

  const params = new URLSearchParams(location.search);
  datos.origen = params.get('utm_source') || '';
  datos.campana = params.get('utm_campaign') || '';
  return datos;
}

async function enviar() {
  const payload = construirPayload();

  if (!URL_APPS_SCRIPT) {
    console.warn('MODO PRUEBA: no hay URL de Apps Script configurada en assets/app.js');
    console.table(payload);
    limpiarLocal();
    mostrarVista('gracias');
    return;
  }

  estado.enviando = true;
  btnSiguiente.disabled = true;
  btnSiguiente.textContent = 'Enviando...';

  try {
    await fetch(URL_APPS_SCRIPT, {
      method: 'POST',
      // text/plain evita la petición "preflight" de CORS con Apps Script
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });
    limpiarLocal();
    mostrarVista('gracias');
  } catch (e) {
    console.error('Error al enviar la encuesta:', e);
    mostrarVista('error');
  } finally {
    estado.enviando = false;
    btnSiguiente.disabled = false;
    btnSiguiente.innerHTML = 'Enviar respuestas <span aria-hidden="true">→</span>';
  }
}

function limpiarLocal() {
  try { localStorage.removeItem(CLAVE_LOCAL); } catch (e) {}
}

$('#btn-reintentar').addEventListener('click', () => {
  mostrarVista('encuesta');
  enviar();
});
