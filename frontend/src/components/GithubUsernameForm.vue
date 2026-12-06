<template>
  <div class="github-form">
    <div class="input-group">
      <input
        type="text"
        v-model="username"
        placeholder="Введите GitHub username, например: octocat"
        @keyup.enter="syncData"
      />
      <button @click="syncData" :disabled="loading" class="sync-btn">
        {{ loading ? 'Синхронизация...' : 'Синхронизировать' }}
      </button>
    </div>
    <p v-if="error" class="error-message">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/services/api';
import { usePortfolioStore } from '@/stores/portfolio';

const emit = defineEmits(['sync-complete']);
const username = ref('');
const loading = ref(false);
const error = ref('');
const portfolioStore = usePortfolioStore();

const syncData = async () => {
  if (!username.value.trim()) {
    error.value = 'Введите GitHub username';
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    const response = await api.post('/github/sync', { githubUsername: username.value });
    portfolioStore.setGithubData(response.data.data);
    // После синхронизации загружаем настройки портфолио
    emit('sync-complete');
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка синхронизации';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.github-form {
  margin: 0;
}
.input-group {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}
input {
  flex: 1;
  padding: 0.8rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 40px;
  font-size: 1rem;
  outline: none;
  transition: border 0.2s;
}
input:focus {
  border-color: #2c974b;
  box-shadow: 0 0 0 2px rgba(44,151,75,0.2);
}
.sync-btn {
  background: #2c974b;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 40px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}
.sync-btn:hover:not(:disabled) {
  background: #1f6e38;
}
.sync-btn:disabled {
  background: #94d3a2;
  cursor: not-allowed;
}
.error-message {
  color: #dc2626;
  font-size: 0.85rem;
  margin-top: 0.5rem;
}
</style>