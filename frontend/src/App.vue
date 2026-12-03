<template>
  <router-view />
  <ToastContainer />
</template>

<script setup>
import { onMounted } from 'vue';
import ToastContainer from './components/ToastContainer.vue';
import { useAuthStore } from './stores/authStore';

const auth = useAuthStore();

onMounted(() => {
  if (auth.isAuthenticated) {
    auth.fetchMe().catch(() => {});
  }
});
</script>
