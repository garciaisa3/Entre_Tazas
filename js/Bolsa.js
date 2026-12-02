'use strict';

class Bolsa {
  constructor(almacen) {
    this.almacen = almacen;
    this.items = this._normalizar(almacen.leerJSON(Almacen.CLAVES.bolsa, []));
  }

  get totalUnidades() {
    return this.items.reduce((total, item) => total + item.cantidad, 0);
  }

  get totalPrecio() {
    return this.items.reduce((total, item) => total + item.precio * item.cantidad, 0);
  }

  cantidadDe(id) {
    const item = this.items.find((elemento) => elemento.id === id);
    return item ? item.cantidad : 0;
  }

  agregar(producto, stockDisponible = producto.stock) {
    const limite = Number.isFinite(stockDisponible) ? stockDisponible : producto.stock;
    const existente = this.items.find((item) => item.id === producto.id);

    if (existente) {
      if (existente.cantidad >= limite) return false;
      existente.cantidad += 1;
      existente.nombre = producto.nombre;
      existente.precio = producto.precio;
    } else {
      if (limite < 1) return false;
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

  quitar(id) {
    const antes = this.items.length;
    this.items = this.items.filter((item) => item.id !== id);
    if (this.items.length !== antes) this._guardar();
  }

  vaciar() {
    this.items = [];
    this._guardar();
  }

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

  _normalizar(lista) {
    if (!Array.isArray(lista)) return [];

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