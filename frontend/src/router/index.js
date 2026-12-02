import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

import ClientLayout from '../layouts/ClientLayout.vue';
import AdminLayout from '../layouts/AdminLayout.vue';

import HomeView from '../views/client/HomeView.vue';
import BooksView from '../views/client/BooksView.vue';
import AboutView from '../views/client/AboutView.vue';
import BookDetailView from '../views/client/BookDetailView.vue';
import MyBorrowsView from '../views/client/MyBorrowsView.vue';
import ProfileView from '../views/client/ProfileView.vue';
import AuthView from '../views/client/AuthView.vue';

import DashboardView from '../views/admin/DashboardView.vue';
import BookManageView from '../views/admin/BookManageView.vue';
import BorrowManageView from '../views/admin/BorrowManageView.vue';
import ReaderManageView from '../views/admin/ReaderManageView.vue';
import StaffManageView from '../views/admin/StaffManageView.vue';

const routes = [
  {
    path: '/',
    component: ClientLayout,
    children: [
      { path: '', name: 'Home', component: HomeView },
      { path: 'books', name: 'Books', component: BooksView },
      { path: 'about', name: 'About', component: AboutView },
      { path: 'books/:id', name: 'BookDetail', component: BookDetailView },
      {
        path: 'my-borrows',
        name: 'MyBorrows',
        component: MyBorrowsView,
        meta: { requiresAuth: true, role: 'DocGia' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: ProfileView,
        meta: { requiresAuth: true, role: 'DocGia' }
      },
      { path: 'auth', name: 'Auth', component: AuthView }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresStaff: true },
    children: [
      { path: '', name: 'AdminDashboard', component: DashboardView },
      { path: 'books', name: 'AdminBooks', component: BookManageView },
      { path: 'borrows', name: 'AdminBorrows', component: BorrowManageView },
      { path: 'readers', name: 'AdminReaders', component: ReaderManageView },
      {
        path: 'staff',
        name: 'AdminStaff',
        component: StaffManageView,
        meta: { requiresAdmin: true }
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'Auth' });
  }
  if (to.meta.requiresStaff && !auth.isStaff) {
    return next({ name: 'Home' });
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next({ name: 'AdminDashboard' });
  }
  if (to.meta.role === 'DocGia' && auth.isStaff) {
    return next({ name: 'AdminDashboard' });
  }
  next();
});

export default router;
