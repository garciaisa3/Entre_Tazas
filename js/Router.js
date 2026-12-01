/* ==========================================================================
   ENTRE TAZAS · Router.js
   --------------------------------------------------------------------------
   Clase Router: muestra una sola "vista" (sección) a la vez, como si fueran
   páginas separadas de un libro.

   Cómo funciona:
     - Cada vista del HTML tiene el atributo data-vista="inicio|menu|...".
     - La URL usa el hash: index.html#/inicio, #/menu, #/especialidades…
     - Al cambiar el hash, el router oculta todas las vistas menos la elegida.
     - Como cada cambio deja una entrada en el historial del navegador, los
       botones Atrás y Adelante funcionan sin código extra.
   ========================================================================== */
'use strict';

class Router {
  /**
   * @param {Object} opciones
   * @param {HTMLElement[]} opciones.vistas   Elementos con data-vista.
   * @param {string}        opciones.inicio   Vista que se muestra por defecto.
   * @param {Object}        opciones.titulos  Nombre de cada vista para <title>.
   * @param {Function}      opciones.alCambiar Callback al mostrar una vista.
   */
  constructor(opciones) {
    this.vistas = Array.from(opciones.vistas || []);
    this.inicio = opciones.inicio || 'inicio';
    this.titulos = opciones.titulos || {};
    this.alCambiar = typeof opciones.alCambiar === 'function' ? opciones.alCambiar : () => {};

    this.actual = null;
    this._primeraVez = true;
  }

  /** Empieza a escuchar los cambios de hash y muestra la vista inicial. */
  iniciar() {
    window.addEventListener('hashchange', () => this._resolver());

    // Si la URL no trae hash, la dejamos escrita como #/inicio sin agregar
    // una entrada nueva al historial.
    if (!window.location.hash) {
      try {
        window.history.replaceState(null, '', '#/' + this.inicio);
      } catch (error) {
        /* Si el navegador no lo permite, seguimos igual. */
      }
    }

    this._resolver();
  }

  /**
   * Navega a una vista concreta escribiendo el hash.
   * Si ya estamos en esa vista, solo se refresca el estado.
   */
  navegar(nombre) {
    const destino = '#/' + nombre;

    if (window.location.hash === destino) {
      this._resolver();
      return;
    }

    window.location.hash = destino;
  }

  /** Lee el hash actual y muestra la vista que corresponde. */
  _resolver() {
    this._mostrar(this._nombreActual());
  }

  /** Devuelve el nombre de la vista pedida en la URL (o la de inicio). */
  _nombreActual() {
    const escrito = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
    const existe = this.vistas.some((vista) => vista.dataset.vista === escrito);
    return existe ? escrito : this.inicio;
  }

  /** Oculta todas las vistas menos la indicada y avisa del cambio. */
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

    if (!cambio && !esPrimeraVez) {
      return;
    }

    window.scrollTo(0, 0);

    // En la primera carga no movemos el foco; en los cambios sí, para que
    // los lectores de pantalla anuncien la "página" nueva.
    if (!esPrimeraVez) {
      this._enfocarTitulo(nombre);
    }
  }

  /** Cambia el título de la pestaña del navegador. */
  _actualizarTitulo(nombre) {
    const etiqueta = this.titulos[nombre];
    document.title = etiqueta ? `${etiqueta} · Entre Tazas` : 'Entre Tazas';
  }

  /** Lleva el foco al título de la vista mostrada (accesibilidad). */
  _enfocarTitulo(nombre) {
    const vista = this.vistas.find((elemento) => elemento.dataset.vista === nombre);
    if (!vista) {
      return;
    }

    const titulo = vista.querySelector('h1, h2');
    if (!titulo) {
      return;
    }

    titulo.setAttribute('tabindex', '-1');
    titulo.focus({ preventScroll: true });
  }
}
