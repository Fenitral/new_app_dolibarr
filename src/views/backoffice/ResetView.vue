<template>
  <BackofficeLayout>
    <div style="padding: 2rem;">
      <h2>Réinitialisation des données</h2>
      <p>Cette action supprime toutes les données via le serveur de nettoyage Node.js.</p>
      
      <button @click="confirmer = true" v-if="!confirmer && !loading" style="background:#dc2626; color:white; border:none; padding:10px 20px; border-radius:6px; cursor:pointer;">
        Réinitialiser les données
      </button>

      <div v-if="confirmer && !loading" style="background:#f3f4f6; padding:1rem; border-radius:8px; max-width:400px;">
        <p style="font-weight:bold; color:#dc2626;">🚨 Êtes-vous sûr ?</p>
        <div style="display:flex; gap:1rem; margin-top:1rem;">
          <button @click="reset" style="background:#dc2626; color:white; border:none; padding:8px 16px; border-radius:4px; cursor:pointer;">Oui, réinitialiser</button>
          <button @click="confirmer = false" style="background:#9ca3af; color:white; border:none; padding:8px 16px; border-radius:4px; cursor:pointer;">Annuler</button>
        </div>
      </div>
      
      <p v-if="loading">⏳ Réinitialisation en cours via le serveur Node...</p>
      <p v-if="message" style="margin-top:1rem; font-weight:600;">{{ message }}</p>
    </div>
  </BackofficeLayout>
</template>

<script setup>
import { ref } from 'vue'
import BackofficeLayout from '@/components/BackofficeLayout.vue'

const confirmer = ref(false)
const loading = ref(false)
const message = ref('')

async function reset() {
  loading.value = true
  confirmer.value = false
  message.value = ''

  try {
    const res = await fetch('http://localhost:3001/api/reset', {
      method: 'POST'
    })
    const data = await res.json()
    // Si nb employee = 1 (admin), c'est un reset parfait.
    message.value = data.success ? '✅ Données réinitialisées (L\'administrateur système est conservé).' : '❌ ' + data.message
  } catch (e) {
    message.value = '❌ Erreur de connexion au serveur Node.js.'
  } finally {
    loading.value = false
  }
}
</script>