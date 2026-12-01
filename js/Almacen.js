/* ==========================================================================
   ENTRE TAZAS · Almacen.js
   --------------------------------------------------------------------------
   REQUISITO 4 DE LA EVALUACIÓN: persistencia con localStorage.
   Esta clase es la ÚNICA parte del código que habla directamente con
   localStorage. El resto del sistema (Catálogo, Bolsa, interfaz) le pide
   "leer" o "guardar" y no sabe cómo se almacena.

   Ventajas de aislarlo en una clase:
     - Si mañana se cambia localStorage por una API, solo se toca este archivo.
     - Centraliza el manejo de errores (cuota llena, navegador sin soporte...).
     - Ofrece un respaldo en memoria si localStorage está bloqueado.
   ========================================================================== */
'use strict';

/**
 * Error propio para problemas de almacenamiento.
 * El mensaje está pensado para mostrarse al usuario tal cual.
 */
class ErrorAlmacen extends Error {
  constructor(mensaje, causa = null) {
    super(mensaje);
    this.name = 'ErrorAlmacen';
    this.causa = causa;
  }
}

class Almacen {
  /* Claves con versión: si cambia el formato, basta con subir el número final. */
  static CLAVES = {
    productos: 'entre-tazas.productos.v1',
    bolsa: 'entre-tazas.bolsa.v1',
    /* v2: se añadieron más productos de ejemplo con las fotos nuevas. */
    semilla: 'entre-tazas.semilla.v2',
  };

  /* Límite defensivo para no llenar el navegador con miles de tarjetas. */
  static LIMITE_PRODUCTOS = 300;

  constructor() {
    /**
     * Respaldo en memoria: si el navegador bloquea localStorage
     * (modo privado, permisos, file:// restringido...), la aplicación
     * sigue funcionando durante la sesión actual, aunque no persista.
     */
    this.memoria = new Map();
    this.usaLocalStorage = Almacen.comprobarDisponibilidad();
  }

  /**
   * Comprueba con una escritura real que localStorage se puede usar.
   * No basta con comprobar que exista: en modo privado puede lanzar error.
   */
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

  /* ============================ MÉTODOS GENÉRICOS ============================ */

  /**
   * Lee y convierte un valor JSON guardado.
   * Si no existe o está corrupto, devuelve el valor por defecto.
   */
  leerJSON(clave, valorPorDefecto) {
    try {
      const crudo = this.usaLocalStorage
        ? window.localStorage.getItem(clave)
        : this.memoria.get(clave) ?? null;

      if (crudo === null || crudo === undefined) {
        return valorPorDefecto;
      }

      const valor = JSON.parse(crudo);
      return valor ?? valorPorDefecto;
    } catch (error) {
      // JSON corrupto o almacenamiento inaccesible: seguimos con el valor por defecto.
      console.warn(`No se pudo leer "${clave}" del almacenamiento.`, error);
      return valorPorDefecto;
    }
  }

  /**
   * Guarda un valor como JSON.
   * Lanza ErrorAlmacen con un mensaje claro si el navegador rechaza la escritura.
   */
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
      // Cuota llena: es el error más común al guardar imágenes en base64.
      if (error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        throw new ErrorAlmacen(
          'El almacenamiento del navegador está lleno. Elimina algún producto o usa imágenes más pequeñas.',
          error
        );
      }
      throw new ErrorAlmacen('No se pudo guardar la información en el navegador.', error);
    }
  }

  /* ============================ PRODUCTOS ============================ */

  /**
   * Devuelve un arreglo de INSTANCIAS de Producto.
   * Los registros inválidos se ignoran para que un dato corrupto no rompa
   * toda la página.
   */
  leerProductos() {
    const crudo = this.leerJSON(Almacen.CLAVES.productos, []);
    if (!Array.isArray(crudo)) {
      return [];
    }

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

  /** Guarda el arreglo completo de productos (los convierte a JSON plano). */
  guardarProductos(productos) {
    return this.escribirJSON(Almacen.CLAVES.productos, productos.map((producto) => producto.aJSON()));
  }

  /* ============================ MARCA DE SEMILLA ============================ */

  /**
   * La "semilla" es el catálogo de ejemplo que se carga la primera vez
   * para que la página no aparezca vacía. Esta marca evita que los
   * productos de ejemplo reaparezcan si el usuario los elimina.
   */
  haySemilla() {
    return this.leerJSON(Almacen.CLAVES.semilla, false) === true;
  }

  marcarSemilla() {
    this.escribirJSON(Almacen.CLAVES.semilla, true);
  }
}
