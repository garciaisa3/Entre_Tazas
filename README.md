# Entre Tazas · Cafetería y repostería artesanal

Proyecto de **Evaluación #3**: sitio de cuatro vistas (Inicio, Menú, Especialidades y Nosotros) con catálogo de productos, construido con **HTML5, CSS3 y JavaScript orientado a objetos** (clases y objetos, sin frameworks ni librerías externas).

---

## Cómo abrir el proyecto

No requiere instalación ni servidor. Basta con abrir `index.html` en el navegador:

- Doble clic en `index.html`, o
- Clic derecho → *Abrir con* → Google Chrome / Firefox / Edge.

> Los scripts se cargan como archivos clásicos (`<script src="...">`), no como módulos ES, para que todo funcione también con el protocolo `file://`.
>
> Las tipografías (Playfair Display y DM Sans) se descargan de Google Fonts. Sin internet, el CSS usa tipografías del sistema como respaldo y el sitio sigue funcionando igual.

---

## Cómo se navega

La cabecera y el footer se comparten en todas las vistas. Al elegir una opción del menú, el sitio cambia de "página" sin recargar el navegador:

| Vista | URL | Contenido |
|-------|-----|-----------|
| Inicio | `index.html#/inicio` | Solo la portada: hero *"La vida es mejor con algo dulce"* |
| Menú | `index.html#/menu` | Catálogo de productos y acceso de administración |
| Especialidades | `index.html#/especialidades` | Barra de beneficios y las tres tarjetas de especialidades |
| Nosotros | `index.html#/nosotros` | Historia de la marca y sección "Nuestro café" |

Cada cambio deja una entrada en el historial del navegador, así que los botones **Atrás** y **Adelante** funcionan como al pasar las páginas de un libro.

---

## Estructura de archivos

```
Cafeteria/
├── index.html                 Estructura de las cuatro vistas
├── README.md                  Este documento
├── css/
│   ├── base.css               Variables, reset, tipografía, botones y utilidades
│   ├── layout.css             Cabecera, hero, beneficios, especialidades, café, footer y vistas
│   └── catalogo.css           Formulario, tarjetas de producto, administración, bolsa y avisos
├── js/
│   ├── utilidades.js          Funciones auxiliares (escapar HTML, formato de moneda, ids)
│   ├── Producto.js            Clase Producto: atributos, validación y cálculos
│   ├── Almacen.js             Clase Almacen: persistencia en localStorage
│   ├── Bolsa.js               Clase Bolsa: contador y total de la compra
│   ├── Admin.js               Clase Admin: acceso con usuario y contraseña
│   ├── Catalogo.js            Clase Catalogo: CRUD y render de las tarjetas
│   ├── Router.js              Clase Router: cambio de vistas con historial
│   └── app.js                 Conexión de eventos entre el HTML y las clases
└── assets/
    └── img/
        ├── coffee y ponque.jpg          Foto principal del hero
        ├── Torta de Zanahoria.jpg       Producto y tarjeta "Pasteles Clásicos"
        ├── Macarons de frambuesa.jpg    Producto y tarjeta "Postres Artesanales"
        ├── Tarta de Frutos Rojos.jpg    Producto y tarjeta "Creaciones Especiales"
        ├── Taza rosa.jpg                Producto "Latte de la casa"
        ├── Cafe con Dona.jpg            Sección "Nuestro café"
        ├── cafe sin fondo.jpg           Foto de ejemplo del formulario
        ├── producto-por-defecto.svg     Imagen cuando un producto no tiene foto
        └── favicon.svg                  Icono de la pestaña
```

---

## Datos del grupo

Los datos de los integrantes ya están cargados en el `footer` de `index.html` (comentario **`REQUISITO 2`**):

- **Valentina García** — Cédula: 30276353 — Sección: 1
- **Kevin Ramírez Martínez** — Cédula: 31743106 — Sección: 1

Si algún dato cambia, edita el texto dentro de cada `<li class="integrante">`. La rejilla se adapta sola a 2 o 3 tarjetas, así que no hace falta tocar el CSS.

### Datos de contacto (opcional)

En el `footer` puedes cambiar la dirección, el teléfono y el correo de ejemplo por los que prefiera el grupo.

---

## Administración del menú

El visitante puede ver el catálogo y agregar productos a la bolsa, pero **no** puede crear, editar ni eliminar. Para eso hay un botón **Administrar** dentro de la vista Menú que pide las credenciales:

| Campo | Valor |
|-------|-------|
| Usuario | `Admin` |
| Contraseña | `123456` |

Al iniciar sesión:

- Aparece el formulario de productos (crear y editar).
- Cada tarjeta muestra los botones **Editar** y **Eliminar**.
- El botón cambia a **Cerrar sesión**.

La sesión se guarda en `sessionStorage`, así que se mantiene al recargar la página pero se cierra al cerrar la pestaña.

> **Aviso de seguridad:** la comprobación de usuario y contraseña ocurre en el navegador, por lo que cualquiera que abra el código con `F12` puede leer las credenciales. Para el proyecto académico cumple el requisito de "solo administradores", pero en un sitio real la validación debe hacerse en un servidor.

---

## Cómo se cumplen los requisitos

| # | Requisito | Dónde se cumple |
|---|-----------|-----------------|
| 1 | Clase `Producto` con imagen, nombre, precio, stock y descripción | `js/Producto.js` |
| 2 | Datos del grupo (Nombre, Apellido, Cédula, Sección) en header/footer | `index.html`, footer, comentario `REQUISITO 2` |
| 3 | Formulario para cargar productos y mostrarlos | `index.html` (vista Menú) + `js/app.js` |
| 4 | Tarjetas con imagen, nombre, precio, stock y descripción | `js/Catalogo.js` + `css/catalogo.css` |
| 5 | Persistencia con `localStorage` | `js/Almacen.js` |
| 6 | Editar (todos los atributos, incluida la imagen) y eliminar cada producto | `js/Catalogo.js` + `js/app.js` |
| — | Todas las funciones usan la clase y sus objetos | `js/Producto.js`, `Catalogo.js`, `Almacen.js`, `Bolsa.js`, `Admin.js`, `app.js` |
| — | Archivos separados y organizados | Ver estructura de arriba |
| — | Secciones como páginas independientes con historial | `js/Router.js` |

---

## Programación orientada a objetos aplicada

### `Producto` (`js/Producto.js`)

Modelo del producto. Guarda los atributos y concentra las reglas de negocio:

- **Atributos:** `imagen`, `nombre`, `precio`, `stock`, `descripcion`.
- **Validación:** nombre de 3 a 60 caracteres, precio mayor que 0 (acepta coma decimal, ej. `4,50`), stock entero de 0 a 9999, descripción de 10 a 300 caracteres e imagen opcional (enlace, ruta local con espacios o imagen incrustada).
- **Normalización:** recorta espacios, convierte el precio a número y usa `assets/img/producto-por-defecto.svg` si no hay imagen.
- **Métodos útiles:** `get precioFormateado`, `get agotado`, `get stockBajo`, `aObjeto()` / `Producto.desdeObjeto()` para guardar y recuperar de `localStorage`.
- Lanza `ErrorValidacion` con los mensajes de los campos inválidos.

### `Almacen` (`js/Almacen.js`)

Encapsula el acceso a `localStorage`:

- `cargarProductos()` / `guardarProductos()`.
- `cargarBolsa()` / `guardarBolsa()`.
- Si `localStorage` no está disponible (por ejemplo, modo privado), mantiene los datos en memoria para que el sitio no se rompa.

### `Catalogo` (`js/Catalogo.js`)

Administra la colección de productos:

- `agregar()`, `actualizar()`, `eliminar()`, `buscar()`.
- Evita nombres duplicados.
- `establecerModoAdmin()` decide si las tarjetas incluyen los botones Editar y Eliminar.
- `render()` dibuja las tarjetas con plantillas escapadas para prevenir inyección de HTML.

### `Bolsa` (`js/Bolsa.js`)

Carrito simple: agrega productos, calcula cantidad total y monto total, y persiste su estado con `Almacen`.

### `Admin` (`js/Admin.js`)

Controla el acceso al área de administración: compara usuario y contraseña, abre o cierra la sesión y la recuerda en `sessionStorage`.

### `Router` (`js/Router.js`)

Muestra una vista a la vez según el hash de la URL, actualiza el título de la pestaña, marca el enlace activo y mueve el foco al título de la vista nueva.

### `app.js`

No define reglas de negocio: solo conecta los eventos del formulario, los botones de cada tarjeta, el buscador, la bolsa, los modales y el acceso de administración con los objetos de las clases.

---

## Persistencia: claves de almacenamiento

| Clave | Almacén | Contenido |
|-------|---------|-----------|
| `entre-tazas.productos.v1` | `localStorage` | Lista de productos guardados |
| `entre-tazas.bolsa.v1` | `localStorage` | Contenido de la bolsa |
| `entre-tazas.semilla.v1` | `localStorage` | Bandera que evita volver a sembrar los productos de ejemplo |
| `entre-tazas.admin.v1` | `sessionStorage` | Indica que la sesión de administrador está abierta |

Para reiniciar el catálogo a su estado inicial, abre la consola del navegador y ejecuta:

```js
localStorage.clear();
location.reload();
```

---

## Funciones adicionales incluidas

Además de lo exigido, el sitio incorpora:

- Cuatro vistas separadas con navegación por URL e historial (Atrás / Adelante).
- Administración protegida con usuario y contraseña.
- Fotografías reales de los productos y de las secciones.
- Buscador que filtra por nombre y descripción en tiempo real.
- Mini bolsa lateral con contador, lista y total.
- Modal de confirmación antes de eliminar.
- Avisos (toasts) de éxito al crear, editar y eliminar.
- Validación por campo con mensajes debajo de cada input.
- Diseño responsive (escritorio, tableta y móvil).
- Cuatro productos de ejemplo cargados la primera vez.

---

## Verificación realizada

- Pruebas de las clases en Node: **14/14** correctas (formato de precios, validaciones, rutas con espacios, modo administrador, edición completa incluida la imagen, persistencia, búsqueda, bolsa y eliminación).
- Pruebas de interfaz con Chrome headless: **76/76** correctas (vistas separadas, URL e historial, footer en todas las vistas, acceso con clave correcta e incorrecta, creación, edición, búsqueda, bolsa, modal, persistencia tras recargar, fotos cargadas y vista móvil sin desbordamiento horizontal).
- Todos los identificadores usados en JavaScript existen en el HTML y todos los recursos locales referenciados existen.

---

## Notas

- Precios en **USD** con formato venezolano (`USD 3,50`).
- No se usa ninguna dependencia externa de JavaScript.
- Todo el código está comentado en español para facilitar la revisión académica.
- La foto `cafe sin fondo.jpg` tiene un damero gris pintado en los píxeles (no es transparencia real), por eso se usa solo como ejemplo dentro del formulario y no sobre los fondos de color del sitio.
# Entre_Tazas
