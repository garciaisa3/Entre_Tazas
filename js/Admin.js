/* ==========================================================================
   ENTRE TAZAS · Admin.js
   --------------------------------------------------------------------------
   Clase Admin: controla el acceso al área de administración del menú.

   Regla del proyecto:
     - El visitante puede ver el catálogo y usar la bolsa.
     - Solo quien inicie sesión con el usuario y la clave correctos puede
       crear, editar o eliminar productos.

   IMPORTANTE (seguridad): la comprobación ocurre en el navegador, así que
   cualquiera que lea el código puede ver las credenciales. Para un proyecto
   académico es suficiente; en un sitio real la validación iría en un servidor.
   ========================================================================== */
'use strict';

class Admin {
  constructor() {
    /* Credenciales del proyecto (definidas al final del archivo). */
    this.usuario = Admin.USUARIO;
    this.clave = Admin.CLAVE;

    /* La sesión se guarda en sessionStorage: dura mientras la pestaña
       esté abierta y se cierra sola al cerrar el navegador. */
    this.activo = this._leerSesion();
  }

  /**
   * Comprueba las credenciales y, si son correctas, abre la sesión.
   * El usuario no distingue mayúsculas ("Admin" o "admin" sirven);
   * la contraseña sí debe escribirse exactamente igual.
   *
   * @param {string} usuario  Texto escrito en el campo de usuario.
   * @param {string} clave    Texto escrito en el campo de contraseña.
   * @returns {boolean} true si el acceso fue correcto.
   */
  autenticar(usuario, clave) {
    const usuarioEscrito = String(usuario || '').trim().toLowerCase();
    const claveEscrita = String(clave || '').trim();

    const coincide =
      usuarioEscrito === this.usuario.toLowerCase() && claveEscrita === this.clave;

    if (coincide) {
      this.iniciarSesion();
    }

    return coincide;
  }

  /** Abre la sesión de administrador y la recuerda en sessionStorage. */
  iniciarSesion() {
    this.activo = true;
    try {
      window.sessionStorage.setItem(Admin.CLAVE_SESION, 'si');
    } catch (error) {
      /* Si el navegador bloquea sessionStorage, la sesión dura solo esta página. */
    }
  }

  /** Cierra la sesión de administrador. */
  cerrarSesion() {
    this.activo = false;
    try {
      window.sessionStorage.removeItem(Admin.CLAVE_SESION);
    } catch (error) {
      /* Sin sessionStorage no hay nada que borrar. */
    }
  }

  /** Lee si la sesión estaba abierta en esta pestaña. */
  _leerSesion() {
    try {
      return window.sessionStorage.getItem(Admin.CLAVE_SESION) === 'si';
    } catch (error) {
      return false;
    }
  }
}

/* Credenciales y clave de la sesión (constantes de la clase). */
Admin.USUARIO = 'Admin';
Admin.CLAVE = '123456';
Admin.CLAVE_SESION = 'entre-tazas.admin.v1';
