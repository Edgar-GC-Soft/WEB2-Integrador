import { Routes } from '@angular/router';
import { authGuard } from './guard/auth.guard';
import { roleGuard } from './guard/role.guard';
import { suscriptorGuard } from './guard/suscriptor.guard';

export const routes: Routes = [
  // Si entran por /, abre /inicio.
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },

  // Abre el formulario para iniciar sesión.
  // Carga login.component.ts.
  { path: 'login', title: 'Iniciar sesión', loadComponent: () => import('./componentes/login/login.component').then((m) => m.LoginComponent) },
  // Abre el formulario para crear una cuenta.
  // Carga registro.component.ts.
  { path: 'registro', title: 'Crear cuenta', loadComponent: () => import('./componentes/registro/registro.component').then((m) => m.RegistroComponent) },
  // Abre la pantalla que pide el correo de recuperación.
  // Carga recuperar.component.ts.
  { path: 'recuperar', title: 'Recuperar contraseña', loadComponent: () => import('./componentes/recuperar/recuperar.component').then((m) => m.RecuperarComponent) },
  // Abre el formulario de contraseña nueva con el token del correo.
  // Carga restablecer.component.ts.
  { path: 'restablecer/:token', title: 'Nueva contraseña', loadComponent: () => import('./componentes/restablecer/restablecer.component').then((m) => m.RestablecerComponent) },
  // Muestra los planes que ofrece BookFlix.
  // Carga planes.component.ts.
  { path: 'planes', title: 'Planes', loadComponent: () => import('./componentes/planes/planes.component').then((m) => m.PlanesComponent) },
  // Recibe al usuario cuando vuelve de PayPal para confirmar el pago.
  // Carga pago-paypal-retorno.component.ts.
  { path: 'pago-paypal', title: 'Confirmar pago', canActivate: [authGuard], loadComponent: () => import('./componentes/pago-paypal/pago-paypal-retorno.component').then((m) => m.PagoPaypalRetornoComponent) },
  // Abre el aviso de privacidad.
  // Carga privacidad.component.ts.
  { path: 'privacidad', title: 'Aviso de privacidad', loadComponent: () => import('./componentes/privacidad/privacidad.component').then((m) => m.PrivacidadComponent) },
  // Abre los términos de uso.
  // Carga terminos.component.ts.
  { path: 'terminos', title: 'Términos y condiciones', loadComponent: () => import('./componentes/terminos/terminos.component').then((m) => m.TerminosComponent) },
  // Muestra el aviso de permisos insuficientes.
  // Carga sin-acceso.component.ts.
  { path: 'sin-acceso', title: 'Sin acceso', loadComponent: () => import('./componentes/sin-acceso/sin-acceso.component').then((m) => m.SinAccesoComponent) },

  // Muestra recomendaciones y lecturas en curso.
  // Carga inicio.component.ts.
  { path: 'inicio', title: 'Inicio', canActivate: [authGuard], loadComponent: () => import('./componentes/inicio/inicio.component').then((m) => m.InicioComponent) },
  // Abre el catálogo con sus filtros.
  // Carga catalogo.component.ts.
  { path: 'catalogo', title: 'Catálogo', canActivate: [authGuard], loadComponent: () => import('./componentes/catalogo/catalogo.component').then((m) => m.CatalogoComponent) },
  // Muestra la ficha del libro indicado por :id.
  // Carga detalle-libro.component.ts.
  { path: 'libro/:id', title: 'Detalle del libro', canActivate: [authGuard], loadComponent: () => import('./componentes/detalle-libro/detalle-libro.component').then((m) => m.DetalleLibroComponent) },
  // Abre el texto del libro indicado por :id.
  // Carga lector.component.ts.
  { path: 'leer/:id', title: 'Lector', canActivate: [authGuard], loadComponent: () => import('./componentes/lector/lector.component').then((m) => m.LectorComponent) },
  // Muestra los favoritos de la cuenta.
  // Carga favoritos.component.ts.
  { path: 'favoritos', title: 'Favoritos', canActivate: [authGuard], loadComponent: () => import('./componentes/favoritos/favoritos.component').then((m) => m.FavoritosComponent) },
  // Abre la lista de colecciones.
  // Carga colecciones.component.ts.
  { path: 'colecciones', title: 'Colecciones', canActivate: [authGuard], loadComponent: () => import('./componentes/colecciones/colecciones.component').then((m) => m.ColeccionesComponent) },
  // Muestra los libros de la colección indicada por :id.
  // Carga coleccion-detalle.component.ts.
  { path: 'colecciones/:id', title: 'Colección', canActivate: [authGuard], loadComponent: () => import('./componentes/coleccion-detalle/coleccion-detalle.component').then((m) => m.ColeccionDetalleComponent) },
  // Abre los ajustes de la cuenta.
  // Carga perfil.component.ts.
  { path: 'perfil', title: 'Mi perfil', canActivate: [authGuard], loadComponent: () => import('./componentes/perfil/perfil.component').then((m) => m.PerfilComponent) },

  // Muestra el historial a los suscriptores.
  // Carga historial.component.ts.
  { path: 'historial', title: 'Historial', canActivate: [authGuard, suscriptorGuard], loadComponent: () => import('./componentes/historial/historial.component').then((m) => m.HistorialComponent) },

  // Abre el panel para administrar el catálogo.
  // Carga admin.component.ts.
  { path: 'admin', title: 'Administración', canActivate: [authGuard, roleGuard], loadComponent: () => import('./componentes/admin/admin.component').then((m) => m.AdminComponent) },

  // Si la ruta no existe, abre /inicio.
  { path: '**', redirectTo: 'inicio' }
];
