'use strict';

(function () {
  const PRODUCTOS_DEMO = [
    { imagen: 'assets/img/Torta de Zanahoria.jpg', nombre: 'Torta de zanahoria', precio: '6,50', stock: '12', descripcion: 'Bizcocho húmedo de zanahoria con frosting de queso crema y nueces tostadas.' },
    { imagen: 'assets/img/Macarons de frambuesa.jpg', nombre: 'Macarons de frambuesa', precio: '3,20', stock: '24', descripcion: 'Caja de seis macarons artesanales rellenos de ganache de frambuesa.' },
    { imagen: 'assets/img/Tarta de Frutos Rojos.jpg', nombre: 'Tarta de frutos rojos', precio: '5,90', stock: '8', descripcion: 'Base crocante de mantequilla con crema pastelera y frutos rojos de temporada.' },
    { imagen: 'assets/img/bombas.jpg', nombre: 'Bombas', precio: '2,50', stock: '20', descripcion: 'Bollos fritos y esponjosos espolvoreados con azúcar glas, recién hechos.' },
    { imagen: 'assets/img/Ponques.jpg', nombre: 'Ponqués', precio: '2,80', stock: '18', descripcion: 'Ponqués de chocolate y arándanos horneados en molde de papel.' },
    { imagen: 'assets/img/tartaletas.jpg', nombre: 'Tartaletas de frutos rojos', precio: '3,00', stock: '16', descripcion: 'Mini tartaletas de masa quebrada rellenas de mermelada de frutos rojos.' },
    { imagen: 'assets/img/Cafe con Dona.jpg', nombre: 'Café con dona', precio: '4,20', stock: '14', descripcion: 'Café de la casa acompañado de una dona cubierta de chocolate.' },
    { imagen: 'assets/img/coffee y ponque.jpg', nombre: 'Café y ponqué', precio: '4,50', stock: '12', descripcion: 'Café cremoso servido con un ponqué de chocolate recién horneado.' },
    { imagen: 'assets/img/Taza rosa.jpg', nombre: 'Latte de la casa', precio: '3,50', stock: '30', descripcion: 'Espresso doble con leche vaporizada y un corazón de latte art.' },
  ];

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

  document.addEventListener('DOMContentLoaded', iniciar);

  function iniciar() {
    const el = {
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
      listaProductos: document.getElementById('lista-productos'),
      estadoVacio: document.getElementById('estado-vacio'),
      totalProductos: document.getElementById('total-productos'),
      resumenStock: document.getElementById('resumen-stock'),
      btnBuscar: document.getElementById('btn-buscar'),
      buscador: document.getElementById('buscador'),
      buscadorInput: document.getElementById('buscador-input'),
      buscadorCerrar: document.getElementById('buscador-cerrar'),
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
      modalCompra: document.getElementById('modal-compra'),
      formCompra: document.getElementById('form-compra'),
      compraResumen: document.getElementById('compra-resumen'),
      btnCompraCancelar: document.getElementById('btn-compra-cancelar'),
      modal: document.getElementById('modal-eliminar'),
      modalProducto: document.getElementById('modal-producto'),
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
      vistas: Array.from(document.querySelectorAll('[data-vista]')),
      enlacesNav: Array.from(document.querySelectorAll('.navegacion__enlace')),
      avisos: document.getElementById('avisos'),
      anio: document.getElementById('anio'),
    };

    let idEnEdicion = null;
    let idAEliminar = null;
    let indiceEjemplo = -1;
    let abrirBuscadorAlEntrar = false;

    const almacen = new Almacen();
    const bolsa = new Bolsa(almacen);
    const admin = new Admin();
    const catalogo = new Catalogo({
      contenedor: el.listaProductos,
      estadoVacio: el.estadoVacio,
      almacen,
      alCambiar: actualizarResumen,
    });

    const router = new Router({
      vistas: el.vistas,
      inicio: 'inicio',
      titulos: { inicio: 'Inicio', menu: 'Menú', especialidades: 'Especialidades', nosotros: 'Nosotros' },
      alCambiar: alCambiarVista,
    });

    sembrarCatalogo();
    catalogo.establecerModoAdmin(admin.activo);
    sincronizarAdminUI();
    router.iniciar();

    el.formulario.addEventListener('submit', manejarEnvio);

    el.btnCancelar.addEventListener('click', () => {
      volverACreacion();
      avisar('Edición cancelada. El formulario volvió al modo de creación.');
    });

    el.imagen.addEventListener('input', actualizarVistaPrevia);

    el.vistaPrevia.addEventListener('error', () => {
      if (el.vistaPrevia.dataset.respaldo === 'si') return;
      el.vistaPrevia.dataset.respaldo = 'si';
      el.vistaPrevia.src = Producto.IMAGEN_POR_DEFECTO;
    });

    el.btnEjemplo.addEventListener('click', () => {
      indiceEjemplo = (indiceEjemplo + 1) % IMAGENES_EJEMPLO.length;
      el.imagen.value = IMAGENES_EJEMPLO[indiceEjemplo];
      actualizarVistaPrevia();
      el.imagen.focus();
    });

    el.listaProductos.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion]');
      if (!boton) return;

      const tarjeta = boton.closest('[data-id]');
      if (!tarjeta) return;

      const producto = catalogo.obtener(tarjeta.dataset.id);
      if (!producto) return;

      switch (boton.dataset.accion) {
        case 'editar':
          if (!admin.activo) return;
          cargarEnFormulario(producto);
          break;
        case 'eliminar':
          if (!admin.activo) return;
          pedirConfirmacion(producto);
          break;
        case 'agregar':
          agregarABolsa(producto);
          break;
        default:
          break;
      }
    });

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

    el.btnBolsa.addEventListener('click', () => alternarBolsa());
    el.bolsaCerrar.addEventListener('click', cerrarBolsa);

    el.bolsaLista.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-quitar]');
      if (!boton) return;
      bolsa.quitar(boton.dataset.quitar);
      renderBolsa();
    });

    el.bolsaVaciar.addEventListener('click', () => {
      bolsa.vaciar();
      renderBolsa();
      avisar('Bolsa vaciada.');
    });

    el.bolsaComprar.addEventListener('click', () => {
      if (bolsa.items.length === 0) return;
      const totalItems = bolsa.items.map((item) => `${item.nombre} ×${item.cantidad}`).join(', ');
      el.compraResumen.innerHTML = `
        <strong>Productos:</strong> ${Utilidades.escapar(totalItems)}<br>
        <strong>Total:</strong> ${Utilidades.formatearMoneda(bolsa.totalPrecio)}
      `;
      el.modalCompra.showModal();
    });

    el.btnCompraCancelar.addEventListener('click', () => {
      el.modalCompra.close();
      el.formCompra.reset();
    });

    el.formCompra.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const datos = new FormData(el.formCompra);
      const envio = {
        nombre: datos.get('nombre').trim(),
        email: datos.get('email').trim(),
        telefono: datos.get('telefono').trim(),
        direccion: datos.get('direccion').trim(),
      };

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

    document.addEventListener('click', (evento) => {
      if (el.bolsaPanel.hidden) return;
      if (el.bolsaPanel.contains(evento.target) || el.btnBolsa.contains(evento.target)) return;
      cerrarBolsa();
    });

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

    el.btnAdminEntrar.addEventListener('click', abrirDialogoAdmin);
    el.btnAdminSalir.addEventListener('click', () => aplicarModoAdmin(false));
    el.btnAdminCancelar.addEventListener('click', cerrarDialogoAdmin);
    el.formAdmin.addEventListener('submit', manejarAcceso);

    document.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;
      if (!el.buscador.hidden) alternarBuscador(false);
      if (!el.bolsaPanel.hidden) cerrarBolsa();
      if (el.modalCompra && el.modalCompra.open) {
        el.modalCompra.close();
        el.formCompra.reset();
      }
    });

    el.anio.textContent = String(new Date().getFullYear());
    actualizarVistaPrevia();
    renderBolsa();
    actualizarResumen();

    function sembrarCatalogo() {
      if (almacen.haySemilla()) return;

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

    function leerFormulario() {
      return {
        nombre: el.nombre.value,
        precio: el.precio.value,
        stock: el.stock.value,
        imagen: el.imagen.value,
        descripcion: el.descripcion.value,
      };
    }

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

    function limpiarErrores() {
      ['nombre', 'precio', 'stock', 'imagen', 'descripcion'].forEach((campo) => {
        const control = document.getElementById(campo);
        const mensaje = document.querySelector(`[data-error="${campo}"]`);

        if (mensaje) mensaje.textContent = '';
        if (control) {
          control.removeAttribute('aria-invalid');
          const contenedor = control.closest('.campo');
          if (contenedor) contenedor.classList.remove('campo--invalido');
        }
      });
    }

    function pintarErrores(errores) {
      let primerControl = null;

      Object.entries(errores).forEach(([campo, mensaje]) => {
        const control = document.getElementById(campo);
        const nodoMensaje = document.querySelector(`[data-error="${campo}"]`);

        if (nodoMensaje) nodoMensaje.textContent = mensaje;
        if (control) {
          control.setAttribute('aria-invalid', 'true');
          const contenedor = control.closest('.campo');
          if (contenedor) contenedor.classList.add('campo--invalido');
          if (!primerControl) primerControl = control;
        }
      });

      if (primerControl) primerControl.focus();
    }

    function actualizarVistaPrevia() {
      delete el.vistaPrevia.dataset.respaldo;
      el.vistaPrevia.src = el.imagen.value.trim() || Producto.IMAGEN_POR_DEFECTO;
    }

    function pedirConfirmacion(producto) {
      idAEliminar = producto.id;

      if (typeof el.modal.showModal !== 'function') {
        const aceptado = window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`);
        const id = idAEliminar;
        idAEliminar = null;
        if (aceptado) eliminarProducto(id);
        return;
      }

      el.modalProducto.textContent = producto.nombre;
      el.modal.showModal();
    }

    function eliminarProducto(id) {
      try {
        catalogo.eliminar(id);
        bolsa.quitar(id);
        renderBolsa();
        avisar('Producto eliminado del catálogo.');

        if (idEnEdicion === id) volverACreacion();
      } catch (error) {
        if (error instanceof ErrorAlmacen) {
          avisar(error.message, 'error');
        } else {
          console.error(error);
          avisar('No se pudo eliminar el producto.', 'error');
        }
      }
    }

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

    function alternarBolsa() {
      const abrir = el.bolsaPanel.hidden;
      el.bolsaPanel.hidden = !abrir;
      el.btnBolsa.setAttribute('aria-expanded', String(abrir));

      if (abrir) renderBolsa();
    }

    function cerrarBolsa() {
      el.bolsaPanel.hidden = true;
      el.btnBolsa.setAttribute('aria-expanded', 'false');
    }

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

    function abrirDialogoAdmin() {
      el.errorAdmin.textContent = '';
      el.formAdmin.reset();

      if (typeof el.dialogoAdmin.showModal === 'function') {
        el.dialogoAdmin.showModal();
        el.adminUsuario.focus();
        return;
      }

      const usuario = window.prompt('Usuario de administración:');
      if (usuario === null) return;
      const clave = window.prompt('Contraseña:');
      if (clave === null) return;
      validarAcceso(usuario, clave);
    }

    function cerrarDialogoAdmin() {
      if (typeof el.dialogoAdmin.close === 'function') el.dialogoAdmin.close();
      el.errorAdmin.textContent = '';
    }

    function manejarAcceso(evento) {
      evento.preventDefault();
      validarAcceso(el.adminUsuario.value, el.adminClave.value);
    }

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

    function aplicarModoAdmin(activo) {
      if (activo) admin.iniciarSesion();
      else admin.cerrarSesion();

      sincronizarAdminUI();
      catalogo.establecerModoAdmin(admin.activo);

      if (!admin.activo) {
        volverACreacion();
        avisar('Sesión de administrador cerrada.');
      }
    }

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

    function alCambiarVista(nombre) {
      el.enlacesNav.forEach((enlace) => {
        const destino = (enlace.getAttribute('href') || '').replace(/^#\/?/, '');
        if (destino === nombre) enlace.setAttribute('aria-current', 'page');
        else enlace.removeAttribute('aria-current');
      });

      if (nombre !== 'menu') {
        alternarBuscador(false);
        return;
      }

      if (abrirBuscadorAlEntrar) {
        abrirBuscadorAlEntrar = false;
        alternarBuscador(true);
      }
    }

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