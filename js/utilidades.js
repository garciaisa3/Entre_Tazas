'use strict';

const Utilidades = {
  qs(selector, raiz = document) { return raiz.querySelector(selector); },
  qsa(selector, raiz = document) { return Array.from(raiz.querySelectorAll(selector)); },

  escapar(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatearMoneda(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return '—';
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numero);
  },

  redondear2(valor) { return Math.round((Number(valor) + Number.EPSILON) * 100) / 100; },

  generarId(prefijo = 'prod') {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefijo}-${window.crypto.randomUUID()}`;
    }
    const marca = Date.now().toString(36);
    const azar = Math.random().toString(36).slice(2, 8);
    return `${prefijo}-${marca}-${azar}`;
  },
};