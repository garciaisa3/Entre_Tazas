'use strict';

class Router {
  constructor(opciones) {
    this.vistas = Array.from(opciones.vistas || []);
    this.inicio = opciones.inicio || 'inicio';
    this.titulos = opciones.titulos || {};
    this.alCambiar = typeof opciones.alCambiar === 'function' ? opciones.alCambiar : () => {};

    this.actual = null;
    this._primeraVez = true;
  }

  iniciar() {
    window.addEventListener('hashchange', () => this._resolver());

    if (!window.location.hash) {
      try {
        window.history.replaceState(null, '', '#/' + this.inicio);
      } catch (error) { /* no-op */ }
    }

    this._resolver();
  }

  navegar(nombre) {
    const destino = '#/' + nombre;

    if (window.location.hash === destino) {
      this._resolver();
      return;
    }

    window.location.hash = destino;
  }

  _resolver() { this._mostrar(this._nombreActual()); }

  _nombreActual() {
    const escrito = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
    const existe = this.vistas.some((vista) => vista.dataset.vista === escrito);
    return existe ? escrito : this.inicio;
  }

  _mostrar(nombre) {
    const esPrimeraVez = this._primeraVez;
    const cambio = this.actual !== nombre;

    this._primeraVez = false;
    this.actual = nombre;

    this.vistas.forEach((vista) => {
      vista.hidden = vista.dataset.vista !== nombre;
    });

    this._actualizarTitulo(nombre);
    this.alCambiar(nombre);

    if (!cambio && !esPrimeraVez) return;

    window.scrollTo(0, 0);

    if (!esPrimeraVez) this._enfocarTitulo(nombre);
  }

  _actualizarTitulo(nombre) {
    const etiqueta = this.titulos[nombre];
    document.title = etiqueta ? `${etiqueta} · Entre Tazas` : 'Entre Tazas';
  }

  _enfocarTitulo(nombre) {
    const vista = this.vistas.find((elemento) => elemento.dataset.vista === nombre);
    if (!vista) return;

    const titulo = vista.querySelector('h1, h2');
    if (!titulo) return;

    titulo.setAttribute('tabindex', '-1');
    titulo.focus({ preventScroll: true });
  }
}