/* ==========================================================================
   ENTRE TAZAS · Producto.js
   --------------------------------------------------------------------------
   REQUISITO 1 DE LA EVALUACIÓN: programación orientada a objetos.
   Aquí se define la clase "Producto", que representa a cada producto del
   catálogo y concentra:
     - Sus atributos: imagen, nombre, precio, stock y descripción (+ id y fechas).
     - La normalización de los datos que llegan del formulario.
     - La validación de cada atributo.
     - Cálculos propios (precio formateado, estado del stock, valor del inventario).
     - La conversión a JSON para guardarlo en localStorage y su reconstrucción.

   Ventaja de la POO: la interfaz (app.js) NO valida ni formatea nada por su
   cuenta; le pide al objeto que lo haga. Si mañana cambia una regla de negocio,
   se cambia aquí y en ningún otro sitio.
   ========================================================================== */
'use strict';

/**
 * Error especializado que transporta los mensajes de error POR CAMPO.
 * Ejemplo: { nombre: 'Escribe un nombre...', precio: 'Ingresa un precio...' }
 * Al extender de Error conservamos la pila de llamadas y podemos usar
 * "instanceof ErrorValidacion" para distinguirlo de un fallo técnico.
 */
class ErrorValidacion extends Error {
  constructor(errores = {}) {
    super('Los datos del producto no son válidos.');
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

class Producto {
  /* ------------------------- Constantes de la clase ------------------------ */
  static IMAGEN_POR_DEFECTO = 'assets/img/producto-por-defecto.svg';
  static NOMBRE_MIN = 3;
  static NOMBRE_MAX = 60;
  static PRECIO_MAX = 100000;
  static STOCK_MAX = 9999;
  static DESCRIPCION_MIN = 10;
  static DESCRIPCION_MAX = 300;
  static IMAGEN_MAX_CARACTERES = 300000; // ~200 KB si es una imagen incrustada (data:image)

  /**
   * CONSTRUCTOR
   * Recibe un objeto plano (el que viene del formulario o de localStorage),
   * normaliza cada atributo y valida el conjunto.
   * Si algo está mal lanza ErrorValidacion, por lo que un "Producto" solo
   * puede existir si sus datos son correctos.
   */
  constructor(datos = {}) {
    this.id = datos.id || Utilidades.generarId('prod');
    this.creadoEn = Number(datos.creadoEn) || Date.now();
    this.actualizadoEn = Number(datos.actualizadoEn) || this.creadoEn;

    this.imagen = Producto.normalizarImagen(datos.imagen);
    this.nombre = Producto.normalizarTexto(datos.nombre);
    this.precio = Producto.normalizarPrecio(datos.precio);
    this.stock = Producto.normalizarStock(datos.stock);
    this.descripcion = Producto.normalizarTexto(datos.descripcion);

    const errores = Producto.validarDatos(this);
    if (Object.keys(errores).length > 0) {
      throw new ErrorValidacion(errores);
    }
  }

  /* ======================== NORMALIZACIÓN DE DATOS ======================== */

  /**
   * Limpia un texto: lo convierte a string, quita espacios sobrantes al
   * inicio/final y convierte saltos de línea o tabulaciones en un espacio.
   */
  static normalizarTexto(valor) {
    return String(valor ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Convierte distintos formatos de precio a un número:
   *   "4,50"      -> 4.5
   *   "1.234,56"  -> 1234.56
   *   "$ 12"      -> 12
   *   "abc"       -> NaN  (lo detecta la validación)
   */
  static normalizarPrecio(valor) {
    if (typeof valor === 'number') {
      return Number.isFinite(valor) ? Utilidades.redondear2(valor) : NaN;
    }

    let limpio = String(valor ?? '').trim().replace(/[^\d.,-]/g, '');
    if (!limpio) {
      return NaN;
    }

    const tieneComa = limpio.includes(',');
    const tienePunto = limpio.includes('.');

    if (tieneComa && tienePunto) {
      // El separador que aparece MÁS A LA DERECHA es el decimal.
      if (limpio.lastIndexOf(',') > limpio.lastIndexOf('.')) {
        limpio = limpio.replace(/\./g, '').replace(',', '.'); // 1.234,56
      } else {
        limpio = limpio.replace(/,/g, ''); // 1,234.56
      }
    } else if (tieneComa) {
      limpio = limpio.replace(',', '.'); // 4,50
    }

    const numero = Number(limpio);
    return Number.isFinite(numero) ? Utilidades.redondear2(numero) : NaN;
  }

  /**
   * Convierte el stock a número. La validación exige después que sea entero.
   */
  static normalizarStock(valor) {
    if (valor === '' || valor === null || valor === undefined) {
      return NaN;
    }
    const numero = Number(String(valor).trim());
    return Number.isFinite(numero) ? numero : NaN;
  }

  /**
   * Si no hay imagen devuelve la ilustración de respaldo.
   * Si hay, conserva el texto tal cual para validarlo más adelante.
   */
  static normalizarImagen(valor) {
    const texto = String(valor ?? '').trim();
    return texto || Producto.IMAGEN_POR_DEFECTO;
  }

  /* ============================== VALIDACIÓN ============================== */

  /**
   * Verifica que el texto sea una imagen usable:
   *   - Un enlace http o https (con o sin extensión).
   *   - Una imagen incrustada en base64 (data:image/...).
   *   - Una ruta local con extensión de imagen (assets/img/foto.jpg).
   */
  static esImagenValida(texto) {
    if (/^https?:\/\/\S+$/i.test(texto)) {
      return true;
    }
    if (/^data:image\/[a-z+.-]+;base64,/i.test(texto)) {
      return true;
    }
    // Rutas locales: admite espacios y tildes porque las fotos del proyecto
    // se llaman, por ejemplo, "assets/img/Torta de Zanahoria.jpg".
    if (/^(\.{1,2}\/|\/)?[\p{L}\p{N}._/ -]+\.(png|jpe?g|gif|svg|webp|avif)$/iu.test(texto)) {
      return true;
    }
    return false;
  }

  /**
   * Valida un conjunto de datos y devuelve un objeto de errores.
   * Si el objeto está vacío, todo es correcto.
   * Es estático porque no necesita una instancia: puede validar datos crudos.
   */
  static validarDatos(datos) {
    const errores = {};

    // --- Nombre ---
    const nombre = datos.nombre ?? '';
    if (nombre.length < Producto.NOMBRE_MIN) {
      errores.nombre = `Escribe un nombre de al menos ${Producto.NOMBRE_MIN} caracteres.`;
    } else if (nombre.length > Producto.NOMBRE_MAX) {
      errores.nombre = `El nombre no puede superar los ${Producto.NOMBRE_MAX} caracteres.`;
    }

    // --- Precio ---
    const precio = datos.precio;
    if (!Number.isFinite(precio) || precio <= 0) {
      errores.precio = 'Ingresa un precio mayor que 0.';
    } else if (precio > Producto.PRECIO_MAX) {
      errores.precio = `El precio máximo permitido es ${Utilidades.formatearMoneda(Producto.PRECIO_MAX)}.`;
    } else if (Math.abs(precio * 100 - Math.round(precio * 100)) > 1e-9) {
      errores.precio = 'El precio admite como máximo dos decimales.';
    }

    // --- Stock ---
    const stock = datos.stock;
    if (!Number.isFinite(stock) || !Number.isInteger(stock) || stock < 0) {
      errores.stock = 'El stock debe ser un número entero igual o mayor que 0.';
    } else if (stock > Producto.STOCK_MAX) {
      errores.stock = `El stock máximo permitido es ${Producto.STOCK_MAX}.`;
    }

    // --- Descripción ---
    const descripcion = datos.descripcion ?? '';
    if (descripcion.length < Producto.DESCRIPCION_MIN) {
      errores.descripcion = `Escribe una descripción de al menos ${Producto.DESCRIPCION_MIN} caracteres.`;
    } else if (descripcion.length > Producto.DESCRIPCION_MAX) {
      errores.descripcion = `La descripción no puede superar los ${Producto.DESCRIPCION_MAX} caracteres.`;
    }

    // --- Imagen ---
    const imagen = datos.imagen ?? '';
    if (!Producto.esImagenValida(imagen)) {
      errores.imagen = 'Usa un enlace http(s), una ruta local o una imagen incrustada.';
    } else if (imagen.startsWith('data:') && imagen.length > Producto.IMAGEN_MAX_CARACTERES) {
      errores.imagen = 'La imagen incrustada es demasiado grande (máximo aproximado: 200 KB).';
    }

    return errores;
  }

  /* =============================== GETTERS =============================== */

  /** Precio listo para mostrar: "US$ 4,50" */
  get precioFormateado() {
    return Utilidades.formatearMoneda(this.precio);
  }

  /** true si hay al menos una unidad disponible */
  get disponible() {
    return this.stock > 0;
  }

  /**
   * Texto corto para la pastilla de stock de la tarjeta.
   * Resultado: "Agotado", "Quedan 3" o "Stock: 20".
   */
  get resumenStock() {
    if (this.stock === 0) {
      return 'Agotado';
    }
    if (this.stock <= 5) {
      return `Quedan ${this.stock}`;
    }
    return `Stock: ${this.stock}`;
  }

  /** Clase CSS que colorea la pastilla según el stock */
  get claseStock() {
    if (this.stock === 0) {
      return 'agotado';
    }
    if (this.stock <= 5) {
      return 'bajo';
    }
    return 'disponible';
  }

  /** Dinero total que representa el inventario de este producto */
  get valorInventario() {
    return Utilidades.redondear2(this.precio * this.stock);
  }

  /* ============================ COMPORTAMIENTO ============================ */

  /**
   * Actualiza TODOS los atributos editables del producto, incluida la imagen.
   * Valida primero y solo modifica el objeto si no hay errores: así nunca
   * queda un producto a medio actualizar.
   */
  actualizar(datos = {}) {
    const normalizado = {
      imagen: datos.imagen !== undefined ? Producto.normalizarImagen(datos.imagen) : this.imagen,
      nombre: datos.nombre !== undefined ? Producto.normalizarTexto(datos.nombre) : this.nombre,
      precio: datos.precio !== undefined ? Producto.normalizarPrecio(datos.precio) : this.precio,
      stock: datos.stock !== undefined ? Producto.normalizarStock(datos.stock) : this.stock,
      descripcion: datos.descripcion !== undefined ? Producto.normalizarTexto(datos.descripcion) : this.descripcion,
    };

    const errores = Producto.validarDatos(normalizado);
    if (Object.keys(errores).length > 0) {
      throw new ErrorValidacion(errores);
    }

    Object.assign(this, normalizado);
    this.actualizadoEn = Date.now();
    return this;
  }

  /**
   * Devuelve una copia plana del producto lista para JSON.stringify.
   * (JSON no guarda métodos ni getters, solo datos).
   */
  aJSON() {
    return {
      id: this.id,
      imagen: this.imagen,
      nombre: this.nombre,
      precio: this.precio,
      stock: this.stock,
      descripcion: this.descripcion,
      creadoEn: this.creadoEn,
      actualizadoEn: this.actualizadoEn,
    };
  }

  /**
   * Reconstruye una instancia real de Producto a partir de un objeto JSON.
   * Si el registro guardado está corrupto, el constructor lanza el error
   * y quien llama decide qué hacer (nosotros lo ignoramos y avisamos).
   */
  static desdeJSON(registro) {
    return new Producto(registro);
  }
}
