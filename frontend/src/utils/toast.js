import { reactive } from 'vue';

export const toastState = reactive({
  items: []
});

let nextId = 1;

export const showToast = (message, type = 'success', duration = 3500) => {
  const id = nextId++;
  toastState.items.push({ id, message, type });
  setTimeout(() => {
    const idx = toastState.items.findIndex((t) => t.id === id);
    if (idx !== -1) toastState.items.splice(idx, 1);
  }, duration);
};
