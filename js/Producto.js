'use strict';

class ErrorValidacion extends Error {
  constructor(errores = {}) {
    super('Los datos del producto no son válidos.');
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

class Producto {
  static IMAGEN_POR_DEFECTO = 'assets/img/producto-por-defecto.svg';
  static NOMBRE_MIN = 3;
  static NOMBRE_MAX = 60;
  static PRECIO_MAX = 100000;
  static STOCK_MAX = 9999;
  static DESCRIPCION_MIN = 10;
  static DESCRIPCION_MAX = 300;
  static IMAGEN_MAX_CARACTERES = 300000;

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

  static normalizarTexto(valor) {
    return String(valor ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  static normalizarPrecio(valor) {
    if (typeof valor === 'number') {
      return Number.isFinite(valor) ? Utilidades.redondear2(valor) : NaN;
    }

    let limpio = String(valor ?? '').trim().replace(/[^\d.,-]/g, '');
    if (!limpio) return NaN;

    const tieneComa = limpio.includes(',');
    const tienePunto = limpio.includes('.');

    if (tieneComa && tienePunto) {
      if (limpio.lastIndexOf(',') > limpio.lastIndexOf('.')) {
        limpio = limpio.replace(/\./g, '').replace(',', '.');
      } else {
        limpio = limpio.replace(/,/g, '');
      }
    } else if (tieneComa) {
      limpio = limpio.replace(',', '.');
    }

    const numero = Number(limpio);
    return Number.isFinite(numero) ? Utilidades.redondear2(numero) : NaN;
  }

  static normalizarStock(valor) {
    if (valor === '' || valor === null || valor === undefined) return NaN;
    const numero = Number(String(valor).trim());
    return Number.isFinite(numero) ? numero : NaN;
  }

  static normalizarImagen(valor) {
    const texto = String(valor ?? '').trim();
    return texto || Producto.IMAGEN_POR_DEFECTO;
  }

  static esImagenValida(texto) {
    if (/^https?:\/\/\S+$/i.test(texto)) return true;
    if (/^data:image\/[a-z+.-]+;base64,/i.test(texto)) return true;
    if (/^(\.{1,2}\/|\/)?[\p{L}\p{N}._/ -]+\.(png|jpe?g|gif|svg|webp|avif)$/iu.test(texto)) return true;
    return false;
  }

  static validarDatos(datos) {
    const errores = {};

    const nombre = datos.nombre ?? '';
    if (nombre.length < Producto.NOMBRE_MIN) {
      errores.nombre = `Escribe un nombre de al menos ${Producto.NOMBRE_MIN} caracteres.`;
    } else if (nombre.length > Producto.NOMBRE_MAX) {
      errores.nombre = `El nombre no puede superar los ${Producto.NOMBRE_MAX} caracteres.`;
    }

    const precio = datos.precio;
    if (!Number.isFinite(precio) || precio <= 0) {
      errores.precio = 'Ingresa un precio mayor que 0.';
    } else if (precio > Producto.PRECIO_MAX) {
      errores.precio = `El precio máximo permitido es ${Utilidades.formatearMoneda(Producto.PRECIO_MAX)}.`;
    } else if (Math.abs(precio * 100 - Math.round(precio * 100)) > 1e-9) {
      errores.precio = 'El precio admite como máximo dos decimales.';
    }

    const stock = datos.stock;
    if (!Number.isFinite(stock) || !Number.isInteger(stock) || stock < 0) {
      errores.stock = 'El stock debe ser un número entero igual o mayor que 0.';
    } else if (stock > Producto.STOCK_MAX) {
      errores.stock = `El stock máximo permitido es ${Producto.STOCK_MAX}.`;
    }

    const descripcion = datos.descripcion ?? '';
    if (descripcion.length < Producto.DESCRIPCION_MIN) {
      errores.descripcion = `Escribe una descripción de al menos ${Producto.DESCRIPCION_MIN} caracteres.`;
    } else if (descripcion.length > Producto.DESCRIPCION_MAX) {
      errores.descripcion = `La descripción no puede superar los ${Producto.DESCRIPCION_MAX} caracteres.`;
    }

    const imagen = datos.imagen ?? '';
    if (!Producto.esImagenValida(imagen)) {
      errores.imagen = 'Usa un enlace http(s), una ruta local o una imagen incrustada.';
    } else if (imagen.startsWith('data:') && imagen.length > Producto.IMAGEN_MAX_CARACTERES) {
      errores.imagen = 'La imagen incrustada es demasiado grande (máximo aproximado: 200 KB).';
    }

    return errores;
  }

  get precioFormateado() { return Utilidades.formatearMoneda(this.precio); }
  get disponible() { return this.stock > 0; }

  get resumenStock() {
    if (this.stock === 0) return 'Agotado';
    if (this.stock <= 5) return `Quedan ${this.stock}`;
    return `Stock: ${this.stock}`;
  }

  get claseStock() {
    if (this.stock === 0) return 'agotado';
    if (this.stock <= 5) return 'bajo';
    return 'disponible';
  }

  get valorInventario() { return Utilidades.redondear2(this.precio * this.stock); }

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

  static desdeJSON(registro) { return new Producto(registro); }
}