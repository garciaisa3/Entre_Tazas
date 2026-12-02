'use strict';

const ICONOS_ACCION = {
  editar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
             <path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>
           </svg>`,
  eliminar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
               <path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>
               <path d="M10 11v5"/><path d="M14 11v5"/>
             </svg>`,
  agregar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 5v14"/><path d="M5 12h14"/>
            </svg>`,
};

class Catalogo {
  constructor(opciones) {
    this.contenedor = opciones.contenedor;
    this.estadoVacio = opciones.estadoVacio;
    this.almacen = opciones.almacen;
    this.alCambiar = typeof opciones.alCambiar === 'function' ? opciones.alCambiar : () => {};

    this.productos = this.almacen.leerProductos();
    this.filtro = '';
    this.modoAdmin = false;
  }

  get total() { return this.productos.length; }

  get unidades() {
    return this.productos.reduce((total, producto) => total + producto.stock, 0);
  }

  get valorInventario() {
    return this.productos.reduce((total, producto) => total + producto.valorInventario, 0);
  }

  get visibles() {
    const busqueda = this.filtro.trim().toLowerCase();
    if (!busqueda) return this.productos;
    return this.productos.filter((producto) => {
      const texto = `${producto.nombre} ${producto.descripcion}`.toLowerCase();
      return texto.includes(busqueda);
    });
  }

  obtener(id) { return this.productos.find((producto) => producto.id === id) || null; }

  _verificarNombreUnico(nombre, idExcluir = null) {
    const repetido = this.productos.some((producto) => {
      return producto.id !== idExcluir && producto.nombre.toLowerCase() === nombre.toLowerCase();
    });

    if (repetido) {
      throw new ErrorValidacion({ nombre: 'Ya existe un producto con ese nombre.' });
    }
  }

  _guardar() { this.almacen.guardarProductos(this.productos); }

  crear(datos) {
    const producto = new Producto(datos);
    this._verificarNombreUnico(producto.nombre);

    this.productos.unshift(producto);
    try {
      this._guardar();
    } catch (error) {
      this.productos.shift();
      throw error;
    }

    this.render();
    return producto;
  }

  actualizar(id, datos) {
    const producto = this.obtener(id);
    if (!producto) throw new Error('El producto que intentas editar ya no existe.');

    const nombrePropuesto = datos.nombre !== undefined
      ? Producto.normalizarTexto(datos.nombre)
      : producto.nombre;
    this._verificarNombreUnico(nombrePropuesto, id);

    const anterior = producto.aJSON();
    producto.actualizar(datos);

    try {
      this._guardar();
    } catch (error) {
      Object.assign(producto, anterior);
      throw error;
    }

    this.render();
    return producto;
  }

  eliminar(id) {
    const indice = this.productos.findIndex((producto) => producto.id === id);
    if (indice === -1) throw new Error('El producto que intentas eliminar ya no existe.');

    const [eliminado] = this.productos.splice(indice, 1);
    try {
      this._guardar();
    } catch (error) {
      this.productos.splice(indice, 0, eliminado);
      throw error;
    }

    this.render();
    return eliminado;
  }

  filtrar(texto = '') {
    this.filtro = String(texto);
    this.render();
  }

  establecerModoAdmin(activo) {
    this.modoAdmin = Boolean(activo);
    this.render();
  }

  render() {
    const visibles = this.visibles;

    this.contenedor.innerHTML = visibles.map((producto) => this._tarjeta(producto)).join('');
    this._prepararImagenes();

    this.estadoVacio.hidden = visibles.length > 0;
    if (visibles.length === 0) {
      this._actualizarEstadoVacio();
    }

    this.alCambiar(this);
  }

  _tarjeta(producto) {
    const id = Utilidades.escapar(producto.id);
    const nombre = Utilidades.escapar(producto.nombre);
    const descripcion = Utilidades.escapar(producto.descripcion);
    const imagen = Utilidades.escapar(producto.imagen);

    const deshabilitado = producto.stock > 0 ? '' : ' disabled';
    const tituloAgregar = producto.stock > 0
      ? `Agregar ${nombre} a la bolsa`
      : `${nombre} está agotado`;

    return `
      <article class="tarjeta-producto" data-id="${id}">
        <div class="tarjeta-producto__figura">
          <img class="tarjeta-producto__imagen" src="${imagen}" alt="${nombre}" loading="lazy">
          <span class="etiqueta-stock etiqueta-stock--${producto.claseStock}">
            ${Utilidades.escapar(producto.resumenStock)}
          </span>
        </div>

        <div class="tarjeta-producto__cuerpo">
          <h4 class="tarjeta-producto__nombre">${nombre}</h4>
          <p class="tarjeta-producto__precio">${Utilidades.escapar(producto.precioFormateado)}</p>
          <p class="tarjeta-producto__descripcion">${descripcion}</p>

          <div class="tarjeta-producto__acciones">
            ${this._accionesAdmin(nombre)}

            <button type="button" class="accion accion--agregar"
                    data-accion="agregar" aria-label="${tituloAgregar}"${deshabilitado}>
              ${ICONOS_ACCION.agregar} Agregar
            </button>
          </div>
        </div>
      </article>
    `;
  }

  _accionesAdmin(nombre) {
    if (!this.modoAdmin) return '';

    return `
      <button type="button" class="accion accion--editar"
              data-accion="editar" aria-label="Editar ${nombre}">
        ${ICONOS_ACCION.editar} Editar
      </button>

      <button type="button" class="accion accion--eliminar"
              data-accion="eliminar" aria-label="Eliminar ${nombre}">
        ${ICONOS_ACCION.eliminar} Eliminar
      </button>
    `;
  }

  _prepararImagenes() {
    Utilidades.qsa('.tarjeta-producto__imagen', this.contenedor).forEach((imagen) => {
      imagen.addEventListener('error', () => {
        if (imagen.dataset.respaldo === 'si') return;
        imagen.dataset.respaldo = 'si';
        imagen.src = Producto.IMAGEN_POR_DEFECTO;
      });
    });
  }

  _actualizarEstadoVacio() {
    const titulo = this.estadoVacio.querySelector('.estado-vacio__titulo');
    const texto = this.estadoVacio.querySelector('.estado-vacio__texto');
    if (!titulo || !texto) return;

    if (this.filtro.trim()) {
      titulo.textContent = 'Sin resultados';
      texto.textContent = `No encontramos productos que coincidan con "${this.filtro.trim()}". Prueba con otra palabra.`;
    } else if (this.modoAdmin) {
      titulo.textContent = 'Tu catálogo está vacío';
      texto.textContent = 'Usa el formulario de la izquierda para cargar tu primer producto.';
    } else {
      titulo.textContent = 'Todavía no hay productos';
      texto.textContent = 'Vuelve pronto para ver las novedades del día.';
    }
  }
}