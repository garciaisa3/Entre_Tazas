/* ==========================================================================
   ENTRE TAZAS · utilidades.js
   --------------------------------------------------------------------------
   Funciones auxiliares que usan todas las clases y la interfaz.
   Se agrupan en un objeto llamado "Utilidades" para no llenar el ámbito
   global con funciones sueltas.
   ========================================================================== */
'use strict';

const Utilidades = {
  /**
   * Devuelve el primer elemento que coincide con un selector.
   * @param {string} selector  Selector CSS ("#id", ".clase", "div > img"...)
   * @param {Element|Document} raiz  Elemento donde buscar (por defecto, el documento)
   */
  qs(selector, raiz = document) {
    return raiz.querySelector(selector);
  },

  /**
   * Devuelve TODOS los elementos que coinciden, como un arreglo normal
   * (así podemos usar forEach, map, filter...).
   */
  qsa(selector, raiz = document) {
    return Array.from(raiz.querySelectorAll(selector));
  },

  /**
   * Escapa caracteres especiales de HTML.
   * Es OBLIGATORIO usarla antes de insertar texto escrito por el usuario
   * dentro de una plantilla HTML (así evitamos inyecciones de código).
   */
  escapar(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * Formatea un número como precio en dólares con formato venezolano:
   * 4.5  ->  "US$ 4,50"
   */
  formatearMoneda(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) {
      return '—';
    }
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numero);
  },

  /**
   * Redondea a dos decimales evitando errores de punto flotante
   * (por ejemplo 0.1 + 0.2).
   */
  redondear2(valor) {
    return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
  },

  /**
   * Genera un identificador único para cada producto.
   * Usa crypto.randomUUID() cuando el navegador lo soporta y, si no,
   * recurre a la fecha actual + un número aleatorio.
   */
  generarId(prefijo = 'prod') {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefijo}-${window.crypto.randomUUID()}`;
    }
    const marca = Date.now().toString(36);
    const azar = Math.random().toString(36).slice(2, 8);
    return `${prefijo}-${marca}-${azar}`;
  },
};
