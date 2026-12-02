import { defineStore } from 'pinia';
import axiosClient from '../api/axiosClient';

export const useBorrowStore = defineStore('borrow', {
  state: () => ({
    myBorrows: [],
    allBorrows: [],
    loading: false
  }),
  actions: {
    async registerBorrow(maSach) {
      return await axiosClient.post('/muonsach/dang-ky', { maSach });
    },
    async fetchMyBorrows() {
      this.loading = true;
      try {
        this.myBorrows = await axiosClient.get('/muonsach/cua-toi');
      } finally {
        this.loading = false;
      }
    },
    async fetchAllBorrows(params = {}) {
      this.loading = true;
      try {
        this.allBorrows = await axiosClient.get('/muonsach', { params });
      } finally {
        this.loading = false;
      }
    },
    async approveBorrow(id) {
      return await axiosClient.put(`/muonsach/${id}/duyet`);
    },
    async rejectBorrow(id, lyDo = '') {
      return await axiosClient.put(`/muonsach/${id}/tuchoi`, { lyDo });
    },
    async cancelBorrow(id) {
      return await axiosClient.put(`/muonsach/${id}/huy`);
    },
    async handOverBook(id) {
      return await axiosClient.put(`/muonsach/${id}/giao-sach`);
    },
    async renewBorrow(id) {
      return await axiosClient.put(`/muonsach/${id}/gia-han`);
    },
    async returnBook(id, payload) {
      return await axiosClient.put(`/muonsach/${id}/tra-sach`, payload);
    },
    async reportLost(id, moTa = '') {
      return await axiosClient.post(`/muonsach/${id}/bao-mat`, { moTa });
    },
    async payFine(id) {
      return await axiosClient.put(`/muonsach/${id}/thanh-toan-phat`);
    }
  }
});
