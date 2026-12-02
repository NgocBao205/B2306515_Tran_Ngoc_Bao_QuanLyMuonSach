import { defineStore } from 'pinia';
import axiosClient from '../api/axiosClient';

export const useBookStore = defineStore('book', {
  state: () => ({
    books: [],
    pagination: { total: 0, page: 1, limit: 12, totalPages: 1 },
    currentBook: null,
    publishers: [],
    categories: [],
    loading: false
  }),
  actions: {
    async fetchBooks(params = {}) {
      this.loading = true;
      try {
        const res = await axiosClient.get('/sach', { params });
        this.books = res.items || [];
        this.pagination = res.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 };
      } finally {
        this.loading = false;
      }
    },
    async fetchBookById(id) {
      this.loading = true;
      try {
        this.currentBook = await axiosClient.get(`/sach/${id}`);
        return this.currentBook;
      } finally {
        this.loading = false;
      }
    },
    async fetchPublishers() {
      this.publishers = await axiosClient.get('/nhaxuatban');
      return this.publishers;
    },
    async fetchCategories() {
      this.categories = await axiosClient.get('/theloai');
      return this.categories;
    },
    async createBook(payload) {
      return await axiosClient.post('/sach', payload);
    },
    async updateBook(id, payload) {
      return await axiosClient.put(`/sach/${id}`, payload);
    },
    async deleteBook(id) {
      return await axiosClient.delete(`/sach/${id}`);
    },
    async addCopies(id, payload) {
      return await axiosClient.post(`/sach/${id}/bansao`, payload);
    },
    async updateCopy(id, maBanSao, payload) {
      return await axiosClient.put(`/sach/${id}/bansao/${maBanSao}`, payload);
    }
  }
});
