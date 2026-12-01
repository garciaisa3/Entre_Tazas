/* ==========================================================================
   ENTRE TAZAS · Catalogo.js
   --------------------------------------------------------------------------
   El catálogo es la clase que coordina la colección de productos:
     - Se carga desde el Almacen.
     - Crea, actualiza, elimina y busca productos.
     - Sabe dibujar las tarjetas en pantalla (render) usando plantillas.
     - Avisa a la interfaz mediante el callback "alCambiar".

   Toda la lógica de negocio de los productos vive aquí o en Producto;
   app.js solo conecta los eventos del HTML con estos métodos.
   ========================================================================== */
'use strict';

/* Iconos SVG reutilizados en los botones de cada tarjeta.
   Se dibujan con "currentColor" para heredar el color del botón. */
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
  /**
   * @param {Object} opciones
   * @param {HTMLElement} opciones.contenedor  Donde se dibujan las tarjetas.
   * @param {HTMLElement} opciones.estadoVacio Bloque que se muestra sin resultados.
   * @param {Almacen}     opciones.almacen     Fuente de persistencia.
   * @param {Function}    opciones.alCambiar   Callback al terminar cada cambio.
   */
  constructor(opciones) {
    this.contenedor = opciones.contenedor;
    this.estadoVacio = opciones.estadoVacio;
    this.almacen = opciones.almacen;
    this.alCambiar = typeof opciones.alCambiar === 'function' ? opciones.alCambiar : () => {};

    this.productos = this.almacen.leerProductos();
    this.filtro = '';
    this.modoAdmin = false;
  }

  /* =============================== GETTERS =============================== */

  /** Cantidad total de productos (sin contar el filtro de búsqueda). */
  get total() {
    return this.productos.length;
  }

  /** Suma de todas las unidades en stock. */
  get unidades() {
    return this.productos.reduce((total, producto) => total + producto.stock, 0);
  }

  /** Valor monetario total del inventario. */
  get valorInventario() {
    return this.productos.reduce((total, producto) => total + producto.valorInventario, 0);
  }

  /** Productos que cumplen el filtro de búsqueda actual. */
  get visibles() {
    const busqueda = this.filtro.trim().toLowerCase();
    if (!busqueda) {
      return this.productos;
    }
    return this.productos.filter((producto) => {
      const texto = `${producto.nombre} ${producto.descripcion}`.toLowerCase();
      return texto.includes(busqueda);
    });
  }

  /* ============================== CONSULTAS ============================== */

  /** Busca un producto por id. Devuelve null si no existe. */
  obtener(id) {
    return this.productos.find((producto) => producto.id === id) || null;
  }

  /**
   * Verifica que no haya dos productos con el mismo nombre
   * (sin distinguir mayúsculas). Lanza ErrorValidacion si se repite,
   * así el mismo mecanismo de errores del formulario muestra el mensaje.
   */
  _verificarNombreUnico(nombre, idExcluir = null) {
    const repetido = this.productos.some((producto) => {
      return producto.id !== idExcluir && producto.nombre.toLowerCase() === nombre.toLowerCase();
    });

    if (repetido) {
      throw new ErrorValidacion({ nombre: 'Ya existe un producto con ese nombre.' });
    }
  }

  /** Guarda en el almacenamiento. Puede lanzar ErrorAlmacen. */
  _guardar() {
    this.almacen.guardarProductos(this.productos);
  }

  /* ============================== COMANDOS ============================== */

  /**
   * Crea un producto a partir de los datos crudos del formulario.
   * Producto se encarga de normalizar y validar; si falla, el error sube.
   */
  crear(datos) {
    const producto = new Producto(datos);
    this._verificarNombreUnico(producto.nombre);

    this.productos.unshift(producto);
    try {
      this._guardar();
    } catch (error) {
      this.productos.shift(); // Revertimos el cambio en memoria si no se pudo guardar.
      throw error;
    }

    this.render();
    return producto;
  }

  /**
   * Actualiza un producto existente. El producto conserva su id y su fecha
   * de creación; el método actualizar() del modelo valida todo antes de
   * modificar cualquier atributo (incluida la imagen).
   */
  actualizar(id, datos) {
    const producto = this.obtener(id);
    if (!producto) {
      throw new Error('El producto que intentas editar ya no existe.');
    }

    // Validamos el nombre propuesto antes de tocar el objeto.
    const nombrePropuesto = datos.nombre !== undefined
      ? Producto.normalizarTexto(datos.nombre)
      : producto.nombre;
    this._verificarNombreUnico(nombrePropuesto, id);

    // Guardamos una copia para poder revertir si el almacenamiento falla.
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

  /** Elimina definitivamente un producto del catálogo. */
  eliminar(id) {
    const indice = this.productos.findIndex((producto) => producto.id === id);
    if (indice === -1) {
      throw new Error('El producto que intentas eliminar ya no existe.');
    }

    const [eliminado] = this.productos.splice(indice, 1);
    try {
      this._guardar();
    } catch (error) {
      this.productos.splice(indice, 0, eliminado); // Revertimos.
      throw error;
    }

    this.render();
    return eliminado;
  }

  /** Aplica un texto de búsqueda y vuelve a dibujar la vitrina. */
  filtrar(texto = '') {
    this.filtro = String(texto);
    this.render();
  }

  /**
   * Activa o desactiva los controles de administración de las tarjetas.
   * El visitante ve solo el botón "Agregar"; el administrador ve además
   * "Editar" y "Eliminar". Al cambiar, se vuelve a dibujar la vitrina.
   *
   * @param {boolean} activo  true si hay una sesión de administrador abierta.
   */
  establecerModoAdmin(activo) {
    this.modoAdmin = Boolean(activo);
    this.render();
  }

  /* =============================== VISTA =============================== */

  /**
   * Dibuja todas las tarjetas visibles dentro del contenedor.
   * Usamos innerHTML con una sola escritura (más eficiente que crear nodo
   * por nodo) y escapamos todos los textos del usuario con Utilidades.escapar.
   */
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

  /** Plantilla HTML de una tarjeta de producto. */
  _tarjeta(producto) {
    const id = Utilidades.escapar(producto.id);
    const nombre = Utilidades.escapar(producto.nombre);
    const descripcion = Utilidades.escapar(producto.descripcion);
    const imagen = Utilidades.escapar(producto.imagen);

    // Deshabilitamos "Agregar" si no hay stock disponible.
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

  /**
   * Botones de edición y eliminación. Solo se incluyen cuando hay una
   * sesión de administrador activa: así el visitante ni siquiera ve los
   * controles, y no basta con ocultarlos con CSS.
   */
  _accionesAdmin(nombre) {
    if (!this.modoAdmin) {
      return '';
    }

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

  /**
   * Si una imagen no carga (URL rota), la cambia por la ilustración
   * de respaldo. Se usa el atributo data-respaldo para no entrar en un
   * bucle infinito si el respaldo también fallara.
   */
  _prepararImagenes() {
    Utilidades.qsa('.tarjeta-producto__imagen', this.contenedor).forEach((imagen) => {
      imagen.addEventListener('error', () => {
        if (imagen.dataset.respaldo === 'si') {
          return;
        }
        imagen.dataset.respaldo = 'si';
        imagen.src = Producto.IMAGEN_POR_DEFECTO;
      });
    });
  }

  /** Cambia el texto del bloque vacío según si hay filtro o no. */
  _actualizarEstadoVacio() {
    const titulo = this.estadoVacio.querySelector('.estado-vacio__titulo');
    const texto = this.estadoVacio.querySelector('.estado-vacio__texto');
    if (!titulo || !texto) {
      return;
    }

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
