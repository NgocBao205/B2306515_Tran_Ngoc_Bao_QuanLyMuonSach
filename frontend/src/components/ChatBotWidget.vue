<template>
  <div class="fixed bottom-5 right-5 z-40">
    <!-- Chat Window -->
    <div
      v-if="isOpen"
      class="mb-3 flex h-[480px] w-[350px] sm:w-[390px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
    >
      <div class="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-white">
        <div class="flex items-center gap-2">
          <Bot class="h-5 w-5" />
          <div>
            <p class="text-sm font-bold">Trợ lý Thư viện AI</p>
            <p class="text-[11px] text-indigo-100">Hỗ trợ tra cứu & đặt mượn sách</p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button
            type="button"
            title="Xóa lịch sử chat"
            class="rounded-lg p-1.5 text-indigo-100 hover:bg-white/15 hover:text-white"
            @click="clearHistory"
          >
            <Trash2 class="h-4 w-4" />
          </button>
          <button
            type="button"
            class="rounded-lg p-1.5 text-indigo-100 hover:bg-white/15 hover:text-white"
            @click="isOpen = false"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref="messagesRef" class="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-sm">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="flex flex-col"
          :class="msg.role === 'user' ? 'items-end' : 'items-start'"
        >
          <div
            class="max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line"
            :class="
              msg.role === 'user'
                ? 'bg-indigo-600 text-white rounded-br-sm'
                : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-xs'
            "
          >
            {{ msg.content }}
          </div>

          <!-- Thẻ sách gợi ý -->
          <div v-if="msg.books?.length" class="mt-2 w-full max-w-[90%] space-y-2">
            <router-link
              v-for="b in msg.books"
              :key="b._id"
              :to="`/books/${b._id}`"
              class="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2 shadow-xs hover:border-indigo-300 hover:bg-indigo-50/40 transition"
              @click="isOpen = false"
            >
              <img
                v-if="b.AnhBia"
                :src="b.AnhBia"
                :alt="b.TenSach"
                class="h-12 w-9 rounded object-cover flex-shrink-0"
              />
              <div v-else class="flex h-12 w-9 items-center justify-center rounded bg-indigo-50 text-indigo-400 flex-shrink-0">
                <BookOpen class="h-4 w-4" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-xs font-bold text-slate-800">{{ b.TenSach }}</p>
                <p class="text-[11px]" :class="b.SoQuyenKhaDung > 0 ? 'text-emerald-600' : 'text-rose-600'">
                  {{ b.SoQuyenKhaDung > 0 ? `Còn ${b.SoQuyenKhaDung} quyển` : 'Hết sách' }}
                </p>
              </div>
            </router-link>
          </div>

          <!-- Nút mượn nhanh -->
          <button
            v-if="msg.borrowAction?.shouldBorrow && msg.borrowAction?.bookId && auth.isReader"
            type="button"
            class="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 active:scale-95 transition"
            @click="quickBorrow(msg.borrowAction.bookId)"
          >
            Đặt mượn quyển này
          </button>
        </div>

        <div v-if="loading" class="flex items-center gap-1.5 text-xs text-slate-400">
          <span class="h-2 w-2 animate-bounce rounded-full bg-indigo-400"></span>
          <span class="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:0.15s]"></span>
          <span class="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:0.3s]"></span>
          <span>Đang suy nghĩ...</span>
        </div>
      </div>

      <form class="flex items-center gap-2 border-t border-slate-200 bg-white p-3" @submit.prevent="sendMessage">
        <input
          v-model="inputText"
          type="text"
          placeholder="Hỏi về sách, nội quy, đặt mượn..."
          class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        />
        <button
          type="submit"
          :disabled="loading || !inputText.trim()"
          class="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-700 disabled:opacity-50 active:scale-95 transition"
        >
          <Send class="h-4 w-4" />
        </button>
      </form>
    </div>

    <!-- Floating Toggle Button -->
    <button
      type="button"
      class="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all"
      @click="isOpen = !isOpen"
    >
      <X v-if="isOpen" class="h-6 w-6" />
      <MessageCircle v-else class="h-6 w-6" />
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { Bot, MessageCircle, Send, Trash2, X, BookOpen } from 'lucide-vue-next';
import axiosClient from '../api/axiosClient';
import { useAuthStore } from '../stores/authStore';
import { useBorrowStore } from '../stores/borrowStore';
import { showToast } from '../utils/toast';

const auth = useAuthStore();
const borrowStore = useBorrowStore();

const isOpen = ref(false);
const inputText = ref('');
const loading = ref(false);
const messagesRef = ref(null);

const defaultGreeting = {
  role: 'assistant',
  content: 'Xin chào! Tôi là Trợ lý Thư viện AI. Bạn cần tìm sách gì hoặc hỏi về nội quy mượn/trả sách?'
};

const messages = ref([{ ...defaultGreeting }]);

const scrollToBottom = async () => {
  await nextTick();
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
  }
};

const clearHistory = () => {
  messages.value = [{ ...defaultGreeting }];
};

const sendMessage = async () => {
  const text = inputText.value.trim();
  if (!text || loading.value) return;

  messages.value.push({ role: 'user', content: text });
  inputText.value = '';
  loading.value = true;
  await scrollToBottom();

  try {
    const history = messages.value.slice(-8).map((m) => ({ role: m.role, content: m.content }));
    const res = await axiosClient.post('/chat', { message: text, history });
    messages.value.push({
      role: 'assistant',
      content: res.reply || 'Xin lỗi, tôi chưa có câu trả lời.',
      books: res.books || [],
      borrowAction: res.borrowAction || null
    });
  } catch (err) {
    messages.value.push({
      role: 'assistant',
      content: err.reply || err.message || 'Không thể kết nối tới Trợ lý AI.'
    });
  } finally {
    loading.value = false;
    await scrollToBottom();
  }
};

const quickBorrow = async (bookId) => {
  try {
    const res = await borrowStore.registerBorrow(bookId);
    showToast(res.message);
    await auth.fetchMe();
    messages.value.push({ role: 'assistant', content: `✅ ${res.message}` });
    await scrollToBottom();
  } catch (err) {
    showToast(err.message || 'Không thể đặt mượn.', 'error');
  }
};
</script>
