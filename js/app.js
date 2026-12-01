/* ==========================================================================
   ENTRE TAZAS · app.js
   --------------------------------------------------------------------------
   Punto de entrada de la aplicación. Su único trabajo es CONECTAR:
     - Los modelos (Producto, Almacen, Bolsa, Catalogo, Admin).
     - Las vistas (Router: inicio, menú, especialidades, nosotros).
     - Los elementos del HTML (formulario, vitrina, buscador, bolsa, modales).
     - Los eventos del usuario (submit, click, input, keydown).

   No contiene reglas de negocio: si hay que validar, normalizar o formatear,
   se delega en las clases. Así se cumple el requisito de "usar el objeto y
   la clase creada para optimizar el código con POO".
   ========================================================================== */
'use strict';

(function () {
  /* ------------------------------------------------------------------------
     Catálogo de ejemplo que se carga SOLO la primera vez que se abre la página.
     Se puede borrar con los botones "Eliminar" y no vuelve a aparecer.
     ------------------------------------------------------------------------ */
  const PRODUCTOS_DEMO = [
    {
      imagen: 'assets/img/Torta de Zanahoria.jpg',
      nombre: 'Torta de zanahoria',
      precio: '6,50',
      stock: '12',
      descripcion: 'Bizcocho húmedo de zanahoria con frosting de queso crema y nueces tostadas.',
    },
    {
      imagen: 'assets/img/Macarons de frambuesa.jpg',
      nombre: 'Macarons de frambuesa',
      precio: '3,20',
      stock: '24',
      descripcion: 'Caja de seis macarons artesanales rellenos de ganache de frambuesa.',
    },
    {
      imagen: 'assets/img/Tarta de Frutos Rojos.jpg',
      nombre: 'Tarta de frutos rojos',
      precio: '5,90',
      stock: '8',
      descripcion: 'Base crocante de mantequilla con crema pastelera y frutos rojos de temporada.',
    },
    {
      imagen: 'assets/img/bombas.jpg',
      nombre: 'Bombas',
      precio: '2,50',
      stock: '20',
      descripcion: 'Bollos fritos y esponjosos espolvoreados con azúcar glas, recién hechos.',
    },
    {
      imagen: 'assets/img/Ponques.jpg',
      nombre: 'Ponqués',
      precio: '2,80',
      stock: '18',
      descripcion: 'Ponqués de chocolate y arándanos horneados en molde de papel.',
    },
    {
      imagen: 'assets/img/tartaletas.jpg',
      nombre: 'Tartaletas de frutos rojos',
      precio: '3,00',
      stock: '16',
      descripcion: 'Mini tartaletas de masa quebrada rellenas de mermelada de frutos rojos.',
    },
    {
      imagen: 'assets/img/Cafe con Dona.jpg',
      nombre: 'Café con dona',
      precio: '4,20',
      stock: '14',
      descripcion: 'Café de la casa acompañado de una dona cubierta de chocolate.',
    },
    {
      imagen: 'assets/img/coffee y ponque.jpg',
      nombre: 'Café y ponqué',
      precio: '4,50',
      stock: '12',
      descripcion: 'Café cremoso servido con un ponqué de chocolate recién horneado.',
    },
    {
      imagen: 'assets/img/Taza rosa.jpg',
      nombre: 'Latte de la casa',
      precio: '3,50',
      stock: '30',
      descripcion: 'Espresso doble con leche vaporizada y un corazón de latte art.',
    },
  ];

  /* Fotografías que el botón "Ejemplo" va rotando en el formulario. */
  const IMAGENES_EJEMPLO = [
    'assets/img/Torta de Zanahoria.jpg',
    'assets/img/Macarons de frambuesa.jpg',
    'assets/img/Tarta de Frutos Rojos.jpg',
    'assets/img/bombas.jpg',
    'assets/img/Ponques.jpg',
    'assets/img/tartaletas.jpg',
    'assets/img/Cafe con Dona.jpg',
    'assets/img/coffee y ponque.jpg',
    'assets/img/Taza rosa.jpg',
    'assets/img/Café unido_.jpg',
  ];

  /* Esperamos a que el navegador tenga todo el HTML antes de buscar elementos. */
  document.addEventListener('DOMContentLoaded', iniciar);

  function iniciar() {
    /* ======================================================================
       1) REFERENCIAS AL DOM
       Se guardan en un objeto para no repetir document.getElementById()
       decenas de veces y para tener un único listado de todos los ids.
       ====================================================================== */
    const el = {
      // Formulario
      formulario: document.getElementById('form-producto'),
      panel: document.getElementById('panel-formulario'),
      tituloFormulario: document.getElementById('titulo-formulario'),
      subtituloFormulario: document.getElementById('subtitulo-formulario'),
      nombre: document.getElementById('nombre'),
      precio: document.getElementById('precio'),
      stock: document.getElementById('stock'),
      imagen: document.getElementById('imagen'),
      descripcion: document.getElementById('descripcion'),
      vistaPrevia: document.getElementById('vista-previa-imagen'),
      btnEjemplo: document.getElementById('btn-imagen-ejemplo'),
      btnGuardar: document.getElementById('btn-guardar'),
      btnCancelar: document.getElementById('btn-cancelar'),

      // Vitrina
      listaProductos: document.getElementById('lista-productos'),
      estadoVacio: document.getElementById('estado-vacio'),
      totalProductos: document.getElementById('total-productos'),
      resumenStock: document.getElementById('resumen-stock'),

      // Buscador
      btnBuscar: document.getElementById('btn-buscar'),
      buscador: document.getElementById('buscador'),
      buscadorInput: document.getElementById('buscador-input'),
      buscadorCerrar: document.getElementById('buscador-cerrar'),

      // Bolsa
      btnBolsa: document.getElementById('btn-bolsa'),
      contadorBolsa: document.getElementById('contador-bolsa'),
      bolsaPanel: document.getElementById('bolsa-panel'),
      bolsaCerrar: document.getElementById('bolsa-cerrar'),
      bolsaLista: document.getElementById('bolsa-lista'),
      bolsaVacio: document.getElementById('bolsa-vacio'),
      bolsaPie: document.getElementById('bolsa-pie'),
      bolsaTotal: document.getElementById('bolsa-total'),
      bolsaVaciar: document.getElementById('bolsa-vaciar'),
      bolsaComprar: document.getElementById('bolsa-comprar'),

      // Modal de compra (datos de envío)
      modalCompra: document.getElementById('modal-compra'),
      formCompra: document.getElementById('form-compra'),
      compraResumen: document.getElementById('compra-resumen'),
      btnCompraCancelar: document.getElementById('btn-compra-cancelar'),

      // Modal de eliminación
      modal: document.getElementById('modal-eliminar'),
      modalProducto: document.getElementById('modal-producto'),

      // Administración (usuario y contraseña)
      dialogoAdmin: document.getElementById('dialogo-admin'),
      formAdmin: document.getElementById('form-admin'),
      adminUsuario: document.getElementById('admin-usuario'),
      adminClave: document.getElementById('admin-clave'),
      errorAdmin: document.getElementById('error-admin'),
      btnAdminEntrar: document.getElementById('btn-admin-entrar'),
      btnAdminSalir: document.getElementById('btn-admin-salir'),
      btnAdminCancelar: document.getElementById('btn-admin-cancelar'),
      adminEstado: document.getElementById('admin-estado'),
      menuDiseno: document.getElementById('menu-diseno'),

      // Navegación entre vistas (una "página" a la vez)
      vistas: Array.from(document.querySelectorAll('[data-vista]')),
      enlacesNav: Array.from(document.querySelectorAll('.navegacion__enlace')),

      // Varios
      avisos: document.getElementById('avisos'),
      anio: document.getElementById('anio'),
    };

    /* ======================================================================
       2) ESTADO DE LA INTERFAZ
       ====================================================================== */
    let idEnEdicion = null;   // id del producto que se está editando (null = creando)
    let idAEliminar = null;   // id del producto pendiente de confirmar
    let indiceEjemplo = -1;   // posición actual del botón "Ejemplo"
    let abrirBuscadorAlEntrar = false; // el buscador se abre al entrar al menú

    /* ======================================================================
       3) MODELOS
       El Almacen es la única pieza que conoce localStorage.
       ====================================================================== */
    const almacen = new Almacen();
    const bolsa = new Bolsa(almacen);
    const admin = new Admin();
    const catalogo = new Catalogo({
      contenedor: el.listaProductos,
      estadoVacio: el.estadoVacio,
      almacen,
      alCambiar: actualizarResumen,
    });

    /* Enrutador: decide qué vista se ve según el hash de la URL.
       Los enlaces usan #/inicio, #/menu, #/especialidades y #/nosotros. */
    const router = new Router({
      vistas: el.vistas,
      inicio: 'inicio',
      titulos: {
        inicio: 'Inicio',
        menu: 'Menú',
        especialidades: 'Especialidades',
        nosotros: 'Nosotros',
      },
      alCambiar: alCambiarVista,
    });

    /* Primera carga: productos de ejemplo, estado de administración y
       vista inicial. */
    sembrarCatalogo();
    catalogo.establecerModoAdmin(admin.activo);
    sincronizarAdminUI();
    router.iniciar();

    /* ======================================================================
       4) EVENTOS DEL FORMULARIO (crear y editar)
       ====================================================================== */
    el.formulario.addEventListener('submit', manejarEnvio);

    el.btnCancelar.addEventListener('click', () => {
      volverACreacion();
      avisar('Edición cancelada. El formulario volvió al modo de creación.');
    });

    /* Vista previa de la imagen mientras se escribe la URL. */
    el.imagen.addEventListener('input', actualizarVistaPrevia);

    /* Si la URL no carga, mostramos la ilustración de respaldo. */
    el.vistaPrevia.addEventListener('error', () => {
      if (el.vistaPrevia.dataset.respaldo === 'si') {
        return;
      }
      el.vistaPrevia.dataset.respaldo = 'si';
      el.vistaPrevia.src = Producto.IMAGEN_POR_DEFECTO;
    });

    /* Botón "Ejemplo": rota entre las ilustraciones incluidas en el proyecto. */
    el.btnEjemplo.addEventListener('click', () => {
      indiceEjemplo = (indiceEjemplo + 1) % IMAGENES_EJEMPLO.length;
      el.imagen.value = IMAGENES_EJEMPLO[indiceEjemplo];
      actualizarVistaPrevia();
      el.imagen.focus();
    });

    /* ======================================================================
       5) EVENTOS DE LA VITRINA (delegación de eventos)
       Un solo listener en el contenedor detecta qué tarjeta y qué botón
       se pulsaron. Es más eficiente que poner un listener por tarjeta.
       ====================================================================== */
    el.listaProductos.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion]');
      if (!boton) {
        return;
      }

      const tarjeta = boton.closest('[data-id]');
      if (!tarjeta) {
        return;
      }

      const producto = catalogo.obtener(tarjeta.dataset.id);
      if (!producto) {
        return;
      }

      switch (boton.dataset.accion) {
        case 'editar':
          if (!admin.activo) {
            return;
          }
          cargarEnFormulario(producto);
          break;
        case 'eliminar':
          if (!admin.activo) {
            return;
          }
          pedirConfirmacion(producto);
          break;
        case 'agregar':
          agregarABolsa(producto);
          break;
        default:
          break;
      }
    });

    /* ======================================================================
       6) BUSCADOR
       Filtra el menú. Si el visitante está en otra vista, primero lo lleva
       al menú y después abre la barra de búsqueda.
       ====================================================================== */
    el.btnBuscar.addEventListener('click', () => {
      if (router.actual === 'menu') {
        alternarBuscador();
        return;
      }
      abrirBuscadorAlEntrar = true;
      router.navegar('menu');
    });
    el.buscadorCerrar.addEventListener('click', () => alternarBuscador(false));

    el.buscadorInput.addEventListener('input', () => {
      catalogo.filtrar(el.buscadorInput.value);
    });

    /* ======================================================================
       7) BOLSA DE COMPRA
       ====================================================================== */
    el.btnBolsa.addEventListener('click', () => alternarBolsa());
    el.bolsaCerrar.addEventListener('click', cerrarBolsa);

    /* Quitar un producto desde el panel de la bolsa. */
    el.bolsaLista.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-quitar]');
      if (!boton) {
        return;
      }
      bolsa.quitar(boton.dataset.quitar);
      renderBolsa();
    });

    el.bolsaVaciar.addEventListener('click', () => {
      bolsa.vaciar();
      renderBolsa();
      avisar('Bolsa vaciada.');
    });

    /* Botón "Comprar" en la bolsa: abre el modal con el resumen del pedido. */
    el.bolsaComprar.addEventListener('click', () => {
      if (bolsa.items.length === 0) {
        return;
      }
      const totalItems = bolsa.items.map((item) => `${item.nombre} ×${item.cantidad}`).join(', ');
      el.compraResumen.innerHTML = `
        <strong>Productos:</strong> ${Utilidades.escapar(totalItems)}<br>
        <strong>Total:</strong> ${Utilidades.formatearMoneda(bolsa.totalPrecio)}
      `;
      el.modalCompra.showModal();
    });

    /* Cancelar compra: cierra el modal sin hacer nada. */
    el.btnCompraCancelar.addEventListener('click', () => {
      el.modalCompra.close();
      el.formCompra.reset();
    });

    /* Enviar formulario de compra: valida, finaliza la compra y avisa. */
    el.formCompra.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const datos = new FormData(el.formCompra);
      const envio = {
        nombre: datos.get('nombre').trim(),
        email: datos.get('email').trim(),
        telefono: datos.get('telefono').trim(),
        direccion: datos.get('direccion').trim(),
      };

      /* Validación simple en cliente (el formulario ya tiene required). */
      if (!envio.nombre || !envio.email || !envio.telefono || !envio.direccion) {
        avisar('Completa todos los campos.', 'error');
        return;
      }

      const pedido = bolsa.finalizarCompra(envio);
      el.modalCompra.close();
      el.formCompra.reset();
      renderBolsa();
      cerrarBolsa();
      avisar('¡Tu pedido ya va en camino! Gracias por tu compra.');
    });

    /* Cerrar la bolsa al hacer clic fuera de ella. */
    document.addEventListener('click', (evento) => {
      if (el.bolsaPanel.hidden) {
        return;
      }
      if (el.bolsaPanel.contains(evento.target) || el.btnBolsa.contains(evento.target)) {
        return;
      }
      cerrarBolsa();
    });

    /* ======================================================================
       8) MODAL DE CONFIRMACIÓN
       <dialog> devuelve el valor del botón pulsado en "returnValue".
       ====================================================================== */
    el.modal.addEventListener('close', () => {
      const confirmado = el.modal.returnValue === 'eliminar';
      el.modal.returnValue = '';

      if (!confirmado || !idAEliminar) {
        idAEliminar = null;
        return;
      }

      const id = idAEliminar;
      idAEliminar = null;
      eliminarProducto(id);
    });

    /* ======================================================================
       9) ADMINISTRACIÓN DEL MENÚ
       El formulario y los botones de edición están ocultos hasta que el
       usuario inicie sesión con las credenciales del proyecto.
       ====================================================================== */
    el.btnAdminEntrar.addEventListener('click', abrirDialogoAdmin);
    el.btnAdminSalir.addEventListener('click', () => aplicarModoAdmin(false));
    el.btnAdminCancelar.addEventListener('click', cerrarDialogoAdmin);
    el.formAdmin.addEventListener('submit', manejarAcceso);

    /* ======================================================================
       10) TECLADO
       ====================================================================== */
    document.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') {
        return;
      }
      if (!el.buscador.hidden) {
        alternarBuscador(false);
      }
      if (!el.bolsaPanel.hidden) {
        cerrarBolsa();
      }
      if (el.modalCompra && el.modalCompra.open) {
        el.modalCompra.close();
        el.formCompra.reset();
      }
    });

    /* ======================================================================
       11) ESTADO INICIAL
       ====================================================================== */
    el.anio.textContent = String(new Date().getFullYear());
    actualizarVistaPrevia();
    renderBolsa();
    actualizarResumen();

    /* ======================================================================
       FUNCIONES INTERNAS
       (Se declaran aquí abajo porque las declaraciones de función se
       "elevan" y pueden usarse antes de su definición).
       ====================================================================== */

    /**
     * Carga los productos de ejemplo la primera vez que se abre la página.
     * Si el navegador ya tenía un catálogo de una versión anterior, solo
     * añade los ejemplos que falten por nombre: así las fotografías nuevas
     * aparecen sin duplicar ni borrar lo que el usuario ya tenga guardado.
     */
    function sembrarCatalogo() {
      if (almacen.haySemilla()) {
        return;
      }

      const nombresExistentes = new Set(
        catalogo.productos.map((producto) => producto.nombre.toLowerCase())
      );

      try {
        PRODUCTOS_DEMO
          .filter((datos) => !nombresExistentes.has(datos.nombre.toLowerCase()))
          .forEach((datos) => catalogo.crear(datos));
        almacen.marcarSemilla();
      } catch (error) {
        console.warn('No se pudieron cargar los productos de ejemplo.', error);
      }
    }

    /** Lee los valores actuales del formulario (aún sin validar). */
    function leerFormulario() {
      return {
        nombre: el.nombre.value,
        precio: el.precio.value,
        stock: el.stock.value,
        imagen: el.imagen.value,
        descripcion: el.descripcion.value,
      };
    }

    /**
     * Se ejecuta al enviar el formulario.
     * En modo creación llama a catalogo.crear(); en modo edición, a
     * catalogo.actualizar(). Ambos pueden lanzar ErrorValidacion.
     */
    function manejarEnvio(evento) {
      evento.preventDefault();
      limpiarErrores();

      try {
        if (idEnEdicion) {
          catalogo.actualizar(idEnEdicion, leerFormulario());
          avisar('Producto actualizado correctamente.');
        } else {
          catalogo.crear(leerFormulario());
          avisar('Producto agregado al catálogo.');
        }
        volverACreacion();
      } catch (error) {
        if (error instanceof ErrorValidacion) {
          pintarErrores(error.errores);
          avisar('Revisa los campos marcados en rojo.', 'error');
        } else if (error instanceof ErrorAlmacen) {
          avisar(error.message, 'error');
        } else {
          console.error(error);
          avisar('Ocurrió un error inesperado al guardar el producto.', 'error');
        }
      }
    }

    /** Lleva el formulario al modo creación y lo deja vacío. */
    function volverACreacion() {
      idEnEdicion = null;
      el.formulario.reset();
      limpiarErrores();

      el.panel.classList.remove('panel-formulario--edicion');
      el.tituloFormulario.textContent = 'Nuevo producto';
      el.subtituloFormulario.textContent = 'Completa los datos para añadirlo al catálogo.';
      el.btnGuardar.textContent = 'Guardar producto';
      el.btnCancelar.hidden = true;

      actualizarVistaPrevia();
    }

    /** Rellena el formulario con un producto y activa el modo edición. */
    function cargarEnFormulario(producto) {
      idEnEdicion = producto.id;

      el.nombre.value = producto.nombre;
      el.precio.value = producto.precio.toFixed(2).replace('.', ',');
      el.stock.value = String(producto.stock);
      el.imagen.value = producto.imagen;
      el.descripcion.value = producto.descripcion;

      el.panel.classList.add('panel-formulario--edicion');
      el.tituloFormulario.textContent = 'Editar producto';
      el.subtituloFormulario.textContent = 'Puedes cambiar cualquier dato, incluida la imagen.';
      el.btnGuardar.textContent = 'Guardar cambios';
      el.btnCancelar.hidden = false;

      limpiarErrores();
      actualizarVistaPrevia();

      el.nombre.focus();
      el.panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /** Borra todos los mensajes de error y las marcas rojas. */
    function limpiarErrores() {
      ['nombre', 'precio', 'stock', 'imagen', 'descripcion'].forEach((campo) => {
        const control = document.getElementById(campo);
        const mensaje = document.querySelector(`[data-error="${campo}"]`);

        if (mensaje) {
          mensaje.textContent = '';
        }
        if (control) {
          control.removeAttribute('aria-invalid');
          const contenedor = control.closest('.campo');
          if (contenedor) {
            contenedor.classList.remove('campo--invalido');
          }
        }
      });
    }

    /** Muestra un mensaje debajo de cada campo con error y enfoca el primero. */
    function pintarErrores(errores) {
      let primerControl = null;

      Object.entries(errores).forEach(([campo, mensaje]) => {
        const control = document.getElementById(campo);
        const nodoMensaje = document.querySelector(`[data-error="${campo}"]`);

        if (nodoMensaje) {
          nodoMensaje.textContent = mensaje;
        }
        if (control) {
          control.setAttribute('aria-invalid', 'true');
          const contenedor = control.closest('.campo');
          if (contenedor) {
            contenedor.classList.add('campo--invalido');
          }
          if (!primerControl) {
            primerControl = control;
          }
        }
      });

      if (primerControl) {
        primerControl.focus();
      }
    }

    /** Actualiza la imagen de vista previa del formulario. */
    function actualizarVistaPrevia() {
      // Permite que una URL nueva vuelva a intentar cargar su respaldo si falla.
      delete el.vistaPrevia.dataset.respaldo;
      el.vistaPrevia.src = el.imagen.value.trim() || Producto.IMAGEN_POR_DEFECTO;
    }

    /** Pide confirmación antes de eliminar (dialog o confirm como respaldo). */
    function pedirConfirmacion(producto) {
      idAEliminar = producto.id;

      if (typeof el.modal.showModal !== 'function') {
        const aceptado = window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`);
        const id = idAEliminar;
        idAEliminar = null;
        if (aceptado) {
          eliminarProducto(id);
        }
        return;
      }

      el.modalProducto.textContent = producto.nombre;
      el.modal.showModal();
    }

    /** Elimina el producto, lo saca de la bolsa y refresca la interfaz. */
    function eliminarProducto(id) {
      try {
        catalogo.eliminar(id);
        bolsa.quitar(id);
        renderBolsa();
        avisar('Producto eliminado del catálogo.');

        // Si justo estábamos editando ese producto, salimos del modo edición.
        if (idEnEdicion === id) {
          volverACreacion();
        }
      } catch (error) {
        if (error instanceof ErrorAlmacen) {
          avisar(error.message, 'error');
        } else {
          console.error(error);
          avisar('No se pudo eliminar el producto.', 'error');
        }
      }
    }

    /** Agrega una unidad a la bolsa respetando el stock disponible. */
    function agregarABolsa(producto) {
      if (producto.stock === 0) {
        avisar('Ese producto está agotado.', 'error');
        return;
      }

      try {
        const agregado = bolsa.agregar(producto, producto.stock);
        if (!agregado) {
          avisar('No hay más unidades disponibles de este producto.', 'error');
          return;
        }
        renderBolsa();
        avisar(`${producto.nombre} se agregó a tu bolsa.`);
      } catch (error) {
        if (error instanceof ErrorAlmacen) {
          avisar(error.message, 'error');
        } else {
          console.error(error);
          avisar('No se pudo actualizar la bolsa.', 'error');
        }
      }
    }

    /** Abre o cierra la barra de búsqueda. Al cerrarla se limpia el filtro. */
    function alternarBuscador(abrir) {
      const mostrar = typeof abrir === 'boolean' ? abrir : el.buscador.hidden;

      el.buscador.hidden = !mostrar;
      el.btnBuscar.setAttribute('aria-expanded', String(mostrar));

      if (mostrar) {
        el.buscadorInput.focus();
        return;
      }

      if (el.buscadorInput.value) {
        el.buscadorInput.value = '';
        catalogo.filtrar('');
      }
    }

    /** Abre o cierra el panel de la bolsa. */
    function alternarBolsa() {
      const abrir = el.bolsaPanel.hidden;
      el.bolsaPanel.hidden = !abrir;
      el.btnBolsa.setAttribute('aria-expanded', String(abrir));

      if (abrir) {
        renderBolsa();
      }
    }

    function cerrarBolsa() {
      el.bolsaPanel.hidden = true;
      el.btnBolsa.setAttribute('aria-expanded', 'false');
    }

    /** Dibuja el contenido de la bolsa y sincroniza el contador de la cabecera. */
    function renderBolsa() {
      const items = bolsa.items;
      const total = bolsa.totalUnidades;

      el.contadorBolsa.textContent = total > 99 ? '99+' : String(total);
      el.contadorBolsa.hidden = false;

      el.bolsaLista.innerHTML = items.map((item) => `
        <li class="bolsa__item">
          <span class="bolsa__item-nombre">${Utilidades.escapar(item.nombre)}</span>
          <span class="bolsa__item-cantidad">×${item.cantidad}</span>
          <button type="button" class="bolsa__item-quitar"
                  data-quitar="${Utilidades.escapar(item.id)}"
                  aria-label="Quitar ${Utilidades.escapar(item.nombre)} de la bolsa">×</button>
        </li>
      `).join('');

      el.bolsaLista.hidden = items.length === 0;
      el.bolsaVacio.hidden = items.length > 0;
      el.bolsaPie.hidden = items.length === 0;
      el.bolsaTotal.textContent = Utilidades.formatearMoneda(bolsa.totalPrecio);
    }

    /** Actualiza el contador y el resumen que hay sobre la vitrina. */
    function actualizarResumen() {
      const visibles = catalogo.visibles.length;
      const unidades = catalogo.unidades;
      const palabraProducto = catalogo.total === 1 ? 'producto' : 'productos';
      const palabraUnidad = unidades === 1 ? 'unidad' : 'unidades';

      el.totalProductos.textContent = String(visibles);

      if (catalogo.filtro.trim()) {
        el.resumenStock.textContent = `${visibles} de ${catalogo.total} ${palabraProducto} · ${unidades} ${palabraUnidad} en stock`;
      } else {
        el.resumenStock.textContent = `${catalogo.total} ${palabraProducto} · ${unidades} ${palabraUnidad} en stock`;
      }
    }

    /* ---------------------------------------------------------------------
       ADMINISTRACIÓN
       --------------------------------------------------------------------- */

    /** Abre el diálogo de acceso (o usa prompt si <dialog> no existe). */
    function abrirDialogoAdmin() {
      el.errorAdmin.textContent = '';
      el.formAdmin.reset();

      if (typeof el.dialogoAdmin.showModal === 'function') {
        el.dialogoAdmin.showModal();
        el.adminUsuario.focus();
        return;
      }

      // Respaldo para navegadores muy antiguos sin soporte de <dialog>.
      const usuario = window.prompt('Usuario de administración:');
      if (usuario === null) {
        return;
      }
      const clave = window.prompt('Contraseña:');
      if (clave === null) {
        return;
      }
      validarAcceso(usuario, clave);
    }

    /** Cierra el diálogo de acceso y limpia el mensaje de error. */
    function cerrarDialogoAdmin() {
      if (typeof el.dialogoAdmin.close === 'function') {
        el.dialogoAdmin.close();
      }
      el.errorAdmin.textContent = '';
    }

    /** Se ejecuta al enviar el formulario de acceso. */
    function manejarAcceso(evento) {
      evento.preventDefault();
      validarAcceso(el.adminUsuario.value, el.adminClave.value);
    }

    /** Comprueba las credenciales y activa o rechaza el modo administrador. */
    function validarAcceso(usuario, clave) {
      if (!admin.autenticar(usuario, clave)) {
        el.errorAdmin.textContent = 'Usuario o contraseña incorrectos. Intenta de nuevo.';
        el.adminClave.value = '';
        el.adminClave.focus();
        return;
      }

      cerrarDialogoAdmin();
      aplicarModoAdmin(true);
      avisar('Modo administrador activado.');
    }

    /** Activa o desactiva el modo administrador en toda la interfaz. */
    function aplicarModoAdmin(activo) {
      if (activo) {
        admin.iniciarSesion();
      } else {
        admin.cerrarSesion();
      }

      sincronizarAdminUI();
      catalogo.establecerModoAdmin(admin.activo);

      if (!admin.activo) {
        volverACreacion();
        avisar('Sesión de administrador cerrada.');
      }
    }

    /** Muestra u oculta los controles según el estado de la sesión. */
    function sincronizarAdminUI() {
      const activo = admin.activo;

      el.panel.hidden = !activo;
      el.menuDiseno.classList.toggle('menu__diseno--publico', !activo);
      el.btnAdminEntrar.hidden = activo;
      el.btnAdminSalir.hidden = !activo;

      el.adminEstado.textContent = activo
        ? 'Sesión de administrador activa: puedes crear, editar y eliminar productos.'
        : 'Estás viendo el menú como visitante.';
    }

    /* ---------------------------------------------------------------------
       NAVEGACIÓN ENTRE VISTAS
       --------------------------------------------------------------------- */

    /** Se ejecuta cada vez que el enrutador cambia de vista. */
    function alCambiarVista(nombre) {
      // Marca el enlace activo de la barra de navegación.
      el.enlacesNav.forEach((enlace) => {
        const destino = (enlace.getAttribute('href') || '').replace(/^#\/?/, '');
        if (destino === nombre) {
          enlace.setAttribute('aria-current', 'page');
        } else {
          enlace.removeAttribute('aria-current');
        }
      });

      // El buscador solo tiene sentido dentro del menú.
      if (nombre !== 'menu') {
        alternarBuscador(false);
        return;
      }

      // Si se pulsó la lupa desde otra vista, abrimos el buscador al llegar.
      if (abrirBuscadorAlEntrar) {
        abrirBuscadorAlEntrar = false;
        alternarBuscador(true);
      }
    }

    /**
     * Muestra un aviso flotante temporal (toast).
     * @param {string} mensaje  Texto a mostrar.
     * @param {string} tipo     "exito" (por defecto) o "error".
     */
    function avisar(mensaje, tipo = 'exito') {
      const aviso = document.createElement('div');
      aviso.className = tipo === 'error' ? 'aviso aviso--error' : 'aviso';
      aviso.setAttribute('role', 'status');
      aviso.textContent = mensaje;

      el.avisos.appendChild(aviso);

      window.setTimeout(() => {
        aviso.classList.add('aviso--salida');
        window.setTimeout(() => aviso.remove(), 260);
      }, 3200);
    }
  }
})();
