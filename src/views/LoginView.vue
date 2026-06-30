<template>
  <div class="login-wrapper">
    <div class="login-card">
      <h2>Backoffice</h2>
      <p>Entrez le code d'accès</p>
      <input
        v-model="code"
        type="password"
        placeholder="Code unique"
      />
      <p v-if="error" class="error">Code incorrect</p>
      <button @click="handleLogin">Accéder</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const code = ref(import.meta.env.VITE_BACKOFFICE_CODE) // pré-rempli
const error = ref(false)
const router = useRouter()
const auth = useAuthStore()

function handleLogin() {
  if (auth.login(code.value)) {
    router.push('/backoffice/dashboard')
  } else {
    error.value = true
  }
}
</script>