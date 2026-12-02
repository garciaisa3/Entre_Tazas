'use strict';

class Admin {
  constructor() {
    this.usuario = Admin.USUARIO;
    this.clave = Admin.CLAVE;
    this.activo = this._leerSesion();
  }

  autenticar(usuario, clave) {
    const usuarioEscrito = String(usuario || '').trim().toLowerCase();
    const claveEscrita = String(clave || '').trim();

    const coincide =
      usuarioEscrito === this.usuario.toLowerCase() && claveEscrita === this.clave;

    if (coincide) this.iniciarSesion();

    return coincide;
  }

  iniciarSesion() {
    this.activo = true;
    try {
      window.sessionStorage.setItem(Admin.CLAVE_SESION, 'si');
    } catch (error) { /* no-op */ }
  }

  cerrarSesion() {
    this.activo = false;
    try {
      window.sessionStorage.removeItem(Admin.CLAVE_SESION);
    } catch (error) { /* no-op */ }
  }

  _leerSesion() {
    try {
      return window.sessionStorage.getItem(Admin.CLAVE_SESION) === 'si';
    } catch (error) {
      return false;
    }
  }
}

Admin.USUARIO = 'Admin';
Admin.CLAVE = '123456';
Admin.CLAVE_SESION = 'entre-tazas.admin.v1';