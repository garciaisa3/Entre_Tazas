/* ==========================================================================
   ENTRE TAZAS · Bolsa.js
   --------------------------------------------------------------------------
   Bolsa de compra sencilla (solo demuestra el contador de la cabecera).
   También es una clase: guarda sus propios ítems, calcula sus totales y
   se persiste usando la clase Almacen.
   ========================================================================== */
'use strict';

class Bolsa {
  constructor(almacen) {
    this.almacen = almacen;
    this.items = this._normalizar(almacen.leerJSON(Almacen.CLAVES.bolsa, []));
  }

  /* ============================== GETTERS ============================== */

  /** Total de unidades (suma de cantidades), que es lo que muestra el contador. */
  get totalUnidades() {
    return this.items.reduce((total, item) => total + item.cantidad, 0);
  }

  /** Total en dinero de la bolsa. */
  get totalPrecio() {
    return this.items.reduce((total, item) => total + item.precio * item.cantidad, 0);
  }

  /** Cantidad que ya hay de un producto concreto. */
  cantidadDe(id) {
    const item = this.items.find((elemento) => elemento.id === id);
    return item ? item.cantidad : 0;
  }

  /* ============================ OPERACIONES ============================ */

  /**
   * Agrega una unidad de un producto.
   * @param {Producto} producto  Producto real (con sus getters).
   * @param {number} stockDisponible  Límite de unidades que se pueden pedir.
   * @returns {boolean} true si se agregó, false si no había más stock.
   */
  agregar(producto, stockDisponible = producto.stock) {
    const limite = Number.isFinite(stockDisponible) ? stockDisponible : producto.stock;
    const existente = this.items.find((item) => item.id === producto.id);

    if (existente) {
      if (existente.cantidad >= limite) {
        return false;
      }
      existente.cantidad += 1;
      // Refrescamos nombre y precio por si el producto se editó.
      existente.nombre = producto.nombre;
      existente.precio = producto.precio;
    } else {
      if (limite < 1) {
        return false;
      }
      this.items.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: 1,
      });
    }

    this._guardar();
    return true;
  }

  /** Quita un producto completo de la bolsa. */
  quitar(id) {
    const antes = this.items.length;
    this.items = this.items.filter((item) => item.id !== id);
    if (this.items.length !== antes) {
      this._guardar();
    }
  }

  /** Vacía la bolsa por completo. */
  vaciar() {
    this.items = [];
    this._guardar();
  }

  /**
   * Finaliza la compra: devuelve los datos del pedido y vacía la bolsa.
   * @param {object} datosEnvio  { nombre, email, telefono, direccion }
   * @returns {object} { items, totalPrecio, totalUnidades, datosEnvio }
   */
  finalizarCompra(datosEnvio) {
    const pedido = {
      items: [...this.items],
      totalPrecio: this.totalPrecio,
      totalUnidades: this.totalUnidades,
      datosEnvio: { ...datosEnvio },
      fecha: new Date().toISOString(),
    };
    this.items = [];
    this._guardar();
    return pedido;
  }

  /* ============================== INTERNO ============================== */

  /**
   * Filtra y corrige los datos leídos del almacenamiento para que un
   * registro raro no rompa la interfaz.
   */
  _normalizar(lista) {
    if (!Array.isArray(lista)) {
      return [];
    }

    return lista
      .filter((item) => item && typeof item.id === 'string' && Number(item.cantidad) > 0)
      .map((item) => ({
        id: item.id,
        nombre: String(item.nombre ?? 'Producto'),
        precio: Number(item.precio) || 0,
        cantidad: Math.min(999, Math.floor(Number(item.cantidad))),
      }));
  }

  _guardar() {
    this.almacen.escribirJSON(Almacen.CLAVES.bolsa, this.items);
  }
}
