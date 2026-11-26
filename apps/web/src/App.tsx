import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProfeLayout } from '@/components/layout/ProfeLayout';
import { InicioPage } from '@/features/alumno/pages/InicioPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { SinAccesoPage } from '@/features/auth/pages/SinAccesoPage';
import { RequireRol } from '@/features/auth/components/RequireRol';
import { RoleRedirect } from '@/features/auth/components/RoleRedirect';
import { MasPage } from '@/features/profe/pages/MasPage';
import { PlaceholderPage } from '@/features/profe/pages/PlaceholderPage';
import { AlumnosListPage } from '@/features/alumnos/pages/AlumnosListPage';
import { AltaAlumnoPage } from '@/features/alumnos/pages/AltaAlumnoPage';
import { DetalleAlumnoPage } from '@/features/alumnos/pages/DetalleAlumnoPage';
import { ArmarRutinaPage } from '@/features/rutinas/pages/ArmarRutinaPage';
import { BibliotecaEjerciciosPage } from '@/features/rutinas/pages/BibliotecaEjerciciosPage';
import { RutinasListPage } from '@/features/rutinas/pages/RutinasListPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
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
    path: '/inicio',
    element: (
      <RequireRol rol="alumno">
        <InicioPage />
      </RequireRol>
    ),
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
        path: 'ejercicios',
        element: <BibliotecaEjerciciosPage />,
      },
      {
        path: 'muros',
        element: (
          <PlaceholderPage
            title="Muros"
            description="Los muros y boulders se habilitan en la próxima etapa."
          />
        ),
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
        path: 'rutinas/nueva',
        element: <ArmarRutinaPage />,
      },
      {
        path: 'rutinas/:rutinaId',
        element: <ArmarRutinaPage />,
      },
      {
        path: 'alumnos/nueva',
        element: <AltaAlumnoPage />,
      },
      {
        path: 'alumnos/:alumnoId',
        element: <DetalleAlumnoPage />,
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
