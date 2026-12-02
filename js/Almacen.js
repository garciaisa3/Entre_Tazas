'use strict';

class ErrorAlmacen extends Error {
  constructor(mensaje, causa = null) {
    super(mensaje);
    this.name = 'ErrorAlmacen';
    this.causa = causa;
  }
}

class Almacen {
  static CLAVES = {
    productos: 'entre-tazas.productos.v1',
    bolsa: 'entre-tazas.bolsa.v1',
    semilla: 'entre-tazas.semilla.v2',
  };

  static LIMITE_PRODUCTOS = 300;

  constructor() {
    this.memoria = new Map();
    this.usaLocalStorage = Almacen.comprobarDisponibilidad();
  }

  static comprobarDisponibilidad() {
    try {
      const clavePrueba = '__entre_tazas_prueba__';
      window.localStorage.setItem(clavePrueba, '1');
      window.localStorage.removeItem(clavePrueba);
      return true;
    } catch (error) {
      return false;
    }
  }

  leerJSON(clave, valorPorDefecto) {
    try {
      const crudo = this.usaLocalStorage
        ? window.localStorage.getItem(clave)
        : this.memoria.get(clave) ?? null;

      if (crudo === null || crudo === undefined) return valorPorDefecto;

      const valor = JSON.parse(crudo);
      return valor ?? valorPorDefecto;
    } catch (error) {
      console.warn(`No se pudo leer "${clave}" del almacenamiento.`, error);
      return valorPorDefecto;
    }
  }

  escribirJSON(clave, valor) {
    const texto = JSON.stringify(valor);

    try {
      if (this.usaLocalStorage) {
        window.localStorage.setItem(clave, texto);
      } else {
        this.memoria.set(clave, texto);
      }
      return true;
    } catch (error) {
      if (error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        throw new ErrorAlmacen(
          'El almacenamiento del navegador está lleno. Elimina algún producto o usa imágenes más pequeñas.',
          error
        );
      }
      throw new ErrorAlmacen('No se pudo guardar la información en el navegador.', error);
    }
  }

  leerProductos() {
    const crudo = this.leerJSON(Almacen.CLAVES.productos, []);
    if (!Array.isArray(crudo)) return [];

    const productos = [];
    crudo.slice(0, Almacen.LIMITE_PRODUCTOS).forEach((registro) => {
      try {
        productos.push(Producto.desdeJSON(registro));
      } catch (error) {
        console.warn('Se ignoró un producto inválido guardado en el navegador.', error);
      }
    });
    return productos;
  }

  guardarProductos(productos) {
    return this.escribirJSON(Almacen.CLAVES.productos, productos.map((producto) => producto.aJSON()));
  }

  haySemilla() {
    return this.leerJSON(Almacen.CLAVES.semilla, false) === true;
  }

  marcarSemilla() {
    this.escribirJSON(Almacen.CLAVES.semilla, true);
  }
}