import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AlumnoLayout } from '@/components/layout/AlumnoLayout';
import { Cargando } from '@/components/Cargando';
import { ProfeLayout } from '@/components/layout/ProfeLayout';
import { BouldersAlumnoPage } from '@/features/alumno/pages/BouldersAlumnoPage';
import { InicioPage } from '@/features/alumno/pages/InicioPage';
import { PerfilPage } from '@/features/alumno/pages/PerfilPage';
import { RutinaPage } from '@/features/alumno/pages/RutinaPage';
import { RutinaDetallePage } from '@/features/alumno/pages/RutinaDetallePage';
import { CrearContrasenaPage } from '@/features/auth/pages/CrearContrasenaPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { OlvideContrasenaPage } from '@/features/auth/pages/OlvideContrasenaPage';
import { RegistroProfePage } from '@/features/auth/pages/RegistroProfePage';
import { RestablecerContrasenaPage } from '@/features/auth/pages/RestablecerContrasenaPage';
import { SinAccesoPage } from '@/features/auth/pages/SinAccesoPage';
import { RequireAutenticado } from '@/features/auth/components/RequireAutenticado';
import { RequireRol } from '@/features/auth/components/RequireRol';
import { RoleRedirect } from '@/features/auth/components/RoleRedirect';
import { MasPage } from '@/features/profe/pages/MasPage';
import {
  FotoBouldersRoute,
  MuroDetalleRoute,
  MurosIndexRoute,
  MurosLayout,
} from '@/features/muros/MurosRoutes';
import { BouldersListPage } from '@/features/muros/pages/BouldersListPage';
import { MuroDetallePage } from '@/features/muros/pages/MuroDetallePage';
import { MurosGestionPage } from '@/features/muros/pages/MurosGestionPage';
import { AlumnosListPage } from '@/features/alumnos/pages/AlumnosListPage';
import { AltaAlumnoPage } from '@/features/alumnos/pages/AltaAlumnoPage';
import { DetalleAlumnoPage } from '@/features/alumnos/pages/DetalleAlumnoPage';
import { ArmarRutinaPage } from '@/features/rutinas/pages/ArmarRutinaPage';
import { BibliotecaEjerciciosPage } from '@/features/rutinas/pages/BibliotecaEjerciciosPage';
import { RutinasListPage } from '@/features/rutinas/pages/RutinasListPage';
import { RutinaVistaPage } from '@/features/rutinas/pages/RutinaVistaPage';

const EditorBoulderPage = lazy(async () => {
  const modulo = await import('@/features/muros/pages/EditorBoulderPage');
  return { default: modulo.EditorBoulderPage };
});

const BoulderDetallePage = lazy(async () => {
  const modulo = await import('@/features/muros/pages/BoulderDetallePage');
  return { default: modulo.BoulderDetallePage };
});

const BoulderAlumnoDetallePage = lazy(async () => {
  const modulo = await import('@/features/alumno/pages/BoulderAlumnoDetallePage');
  return { default: modulo.BoulderAlumnoDetallePage };
});

function PaginaSuspendida({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-foreground">
          <Cargando className="flex-1 py-0" />
        </main>
      }
    >
      {children}
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/registro-profe',
    element: <RegistroProfePage />,
  },
  {
    path: '/olvide-contrasena',
    element: <OlvideContrasenaPage />,
  },
  {
    path: '/restablecer-contrasena',
    element: <RestablecerContrasenaPage />,
  },
  {
    path: '/crear-contrasena',
    element: <CrearContrasenaPage />,
  },
  {
    path: '/sin-acceso',
    element: <SinAccesoPage />,
  },
  {
    path: '/',
    element: <RoleRedirect />,
  },
  {
    element: (
      <RequireAutenticado>
        <MurosLayout />
      </RequireAutenticado>
    ),
    children: [
      {
        path: 'muros',
        element: <MurosIndexRoute />,
      },
      {
        path: 'muros/:muroId',
        element: <MuroDetalleRoute />,
      },
      {
        path: 'muros/:muroId/fotos/:fotoId',
        element: <FotoBouldersRoute />,
      },
    ],
  },
  {
    element: (
      <RequireRol rol="alumno">
        <AlumnoLayout />
      </RequireRol>
    ),
    children: [
      {
        path: 'inicio',
        element: <InicioPage />,
      },
      {
        path: 'rutina',
        element: <RutinaPage />,
      },
      {
        path: 'rutina/:rutinaId',
        element: <RutinaDetallePage />,
      },
      {
        path: 'alumno/boulders',
        element: <BouldersAlumnoPage />,
      },
      {
        path: 'perfil',
        element: <PerfilPage />,
      },
    ],
  },
  {
    element: (
      <RequireRol rol="alumno">
        <AlumnoLayout conNavegacion={false} />
      </RequireRol>
    ),
    children: [
      {
        path: 'alumno/boulders/:boulderId',
        element: (
          <PaginaSuspendida>
            <BoulderAlumnoDetallePage />
          </PaginaSuspendida>
        ),
      },
    ],
  },
  {
    element: (
      <RequireRol rol="profe">
        <ProfeLayout />
      </RequireRol>
    ),
    children: [
      {
        path: 'alumnos',
        element: <AlumnosListPage />,
      },
      {
        path: 'rutinas',
        element: <RutinasListPage />,
      },
      {
        path: 'boulders',
        element: <BouldersListPage />,
      },
      {
        path: 'boulders/muros',
        element: <MurosGestionPage />,
      },
      {
        path: 'mas',
        element: <MasPage />,
      },
    ],
  },
  {
    element: (
      <RequireRol rol="profe">
        <ProfeLayout conNavegacion={false} />
      </RequireRol>
    ),
    children: [
      {
        path: 'rutinas/biblioteca',
        element: <BibliotecaEjerciciosPage />,
      },
      {
        path: 'rutinas/nueva',
        element: <ArmarRutinaPage />,
      },
      {
        path: 'rutinas/:rutinaId',
        element: <ArmarRutinaPage />,
      },
      {
        path: 'rutinas/:rutinaId/vista',
        element: <RutinaVistaPage />,
      },
      {
        path: 'alumnos/nueva',
        element: <AltaAlumnoPage />,
      },
      {
        path: 'alumnos/:alumnoId',
        element: <DetalleAlumnoPage />,
      },
      {
        path: 'boulders/nuevo',
        element: (
          <PaginaSuspendida>
            <EditorBoulderPage />
          </PaginaSuspendida>
        ),
      },
      {
        path: 'boulders/muros/:muroId',
        element: <MuroDetallePage />,
      },
      {
        path: 'boulders/:boulderId',
        element: (
          <PaginaSuspendida>
            <BoulderDetallePage />
          </PaginaSuspendida>
        ),
      },
      {
        path: 'boulders/:boulderId/editar',
        element: (
          <PaginaSuspendida>
            <EditorBoulderPage />
          </PaginaSuspendida>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <RoleRedirect />,
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
