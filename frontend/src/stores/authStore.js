import { defineStore } from 'pinia';
import axiosClient from '../api/axiosClient';
import { useBookStore } from './bookStore';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    userType: localStorage.getItem('userType') || null // 'DocGia' | 'NhanVien'
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    isStaff: (state) => state.userType === 'NhanVien',
    isAdmin: (state) => state.userType === 'NhanVien' && state.user?.ChucVu === 'QuanLy',
    isReader: (state) => state.userType === 'DocGia',
    favoriteIds: (state) => (state.user?.sachYeuThich || []).map((id) => (typeof id === 'object' ? id._id : id))
  },
  actions: {
    setSession(token, user, userType) {
      this.token = token;
      this.user = user;
      this.userType = userType;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('userType', userType);
    },
    async registerDocGia(payload) {
      const res = await axiosClient.post('/auth/docgia/register', payload);
      this.setSession(res.token, res.user, 'DocGia');
      return res;
    },
    async loginDocGia(payload) {
      const res = await axiosClient.post('/auth/docgia/login', payload);
      this.setSession(res.token, res.user, 'DocGia');
      return res;
    },
    async loginNhanVien(payload) {
      const res = await axiosClient.post('/auth/nhanvien/login', payload);
      this.setSession(res.token, res.user, 'NhanVien');
      return res;
    },
    async fetchMe() {
      if (!this.token) return;
      const res = await axiosClient.get('/auth/me');
      this.user = res.user;
      this.userType = res.userType;
      localStorage.setItem('user', JSON.stringify(res.user));
      localStorage.setItem('userType', res.userType);
      return res.user;
    },
    logout() {
      this.token = null;
      this.user = null;
      this.userType = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
    },
    async toggleFavorite(sachId) {
      const res = await axiosClient.post(`/docgia/yeu-thich/${sachId}`);
      if (this.user) {
        const list = [...(this.user.sachYeuThich || [])].map((id) => (typeof id === 'object' ? id._id : id));
        if (res.liked) {
          if (!list.includes(sachId)) list.push(sachId);
        } else {
          const idx = list.indexOf(sachId);
          if (idx !== -1) list.splice(idx, 1);
        }
        this.user.sachYeuThich = list;
        localStorage.setItem('user', JSON.stringify(this.user));
      }
      const bookStore = useBookStore();
      const target = bookStore.books.find((b) => b._id === sachId);
      if (target) target.luotThich = res.luotThich;
      if (bookStore.currentBook && bookStore.currentBook._id === sachId) {
        bookStore.currentBook.luotThich = res.luotThich;
      }
      return res;
    }
  }
});
