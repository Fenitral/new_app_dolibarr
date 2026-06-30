<template>
  <div style="display:flex; min-height:100vh;">
    <!-- Sidebar -->
    <aside style="width:220px; background:#1e1b4b; color:white; padding:1.5rem; display:flex; flex-direction:column; gap:8px;">
      <h2 style="font-size:16px; margin-bottom:1rem; color:#a5b4fc;">Backoffice</h2>
      
      <RouterLink to="/backoffice/dashboard" class="nav-link">📊 Dashboard</RouterLink>
      <RouterLink to="/backoffice/import" class="nav-link">📥 Import CSV</RouterLink>
      <RouterLink to="/backoffice/reset" class="nav-link">🗑️ Réinitialiser</RouterLink>
      
      <div style="margin-top:auto;">
        <button @click="logout"
          style="width:100%;background:#dc2626;color:white;border:none;padding:8px;border-radius:6px;cursor:pointer;">
          Déconnexion
        </button>
      </div>
    </aside>

    <!-- Contenu -->
    <main style="flex:1; padding:2rem; background:#f8fafc;">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.nav-link {
  display: block;
  padding: 10px 12px;
  border-radius: 6px;
  color: #c7d2fe;
  text-decoration: none;
  font-size: 14px;
  transition: background 0.15s;
}
.nav-link:hover, .nav-link.router-link-active {
  background: #3730a3;
  color: white;
}
</style>