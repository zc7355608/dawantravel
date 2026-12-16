import { createRootRoute, createRoute, Outlet, redirect } from '@tanstack/react-router';
import { Layout } from './components/Layout';
import { useAuthStore } from './stores/auth';

import HomePage from './pages/Home';
import SpotListPage from './pages/SpotList';
import SpotDetailPage from './pages/SpotDetail';
import CityDetailPage from './pages/CityDetail';
import SearchPage from './pages/Search';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import ProfilePage from './pages/Profile';
import FavoritesPage from './pages/Favorites';
import PlanPage from './pages/Plan';

import { AdminLayout } from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminSpots from './pages/admin/Spots';
import AdminCities from './pages/admin/Cities';
import AdminComments from './pages/admin/Comments';

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'layout',
  component: Layout,
});

const indexRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/', component: HomePage });
const spotsRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/spots', component: SpotListPage });
const spotDetailRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/spot/$id', component: SpotDetailPage });
const cityDetailRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/city/$id', component: CityDetailPage });
const searchRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/search',
  validateSearch: (s: Record<string, unknown>) => ({ q: (s.q as string) || '' }),
  component: SearchPage,
});
const loginRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/login', component: LoginPage });
const registerRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/register', component: RegisterPage });
const profileRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/profile',
  beforeLoad: () => {
    if (!useAuthStore.getState().token) throw redirect({ to: '/login' });
  },
  component: ProfilePage,
});
const favoritesRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/favorites',
  beforeLoad: () => {
    if (!useAuthStore.getState().token) throw redirect({ to: '/login' });
  },
  component: FavoritesPage,
});
const planRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/plan', component: PlanPage });

// Admin
const adminRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/admin',
  beforeLoad: () => {
    const u = useAuthStore.getState().user;
    if (!useAuthStore.getState().token) throw redirect({ to: '/login' });
    if (!u || u.role !== 1) throw redirect({ to: '/' });
  },
  component: AdminLayout,
});
const adminDashRoute = createRoute({ getParentRoute: () => adminRoute, path: '/dashboard', component: AdminDashboard });
const adminSpotsRoute = createRoute({ getParentRoute: () => adminRoute, path: '/spots', component: AdminSpots });
const adminCitiesRoute = createRoute({ getParentRoute: () => adminRoute, path: '/cities', component: AdminCities });
const adminCommentsRoute = createRoute({ getParentRoute: () => adminRoute, path: '/comments', component: AdminComments });

const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    indexRoute,
    spotsRoute,
    spotDetailRoute,
    cityDetailRoute,
    searchRoute,
    loginRoute,
    registerRoute,
    profileRoute,
    favoritesRoute,
    planRoute,
    adminRoute.addChildren([
      adminDashRoute,
      adminSpotsRoute,
      adminCitiesRoute,
      adminCommentsRoute,
    ]),
  ]),
]);

export { routeTree };
