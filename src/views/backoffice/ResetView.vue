<template>
    <BackofficeLayout>
    <!-- contenu existant ici -->
    <div>
      <h2>Réinitialisation des données</h2>
      <p>Cette action supprime toutes les données locales SQLite et dans Dolibarr.</p>
      
      <button @click="confirmer = true" v-if="!confirmer && !loading">
        Réinitialiser les données
      </button>

      <div v-if="confirmer && !loading">
        <p>Êtes-vous sûr ?</p>
        <button @click="reset">Oui, réinitialiser</button>
        <button @click="confirmer = false">Annuler</button>
      </div>
      
      <p v-if="loading">⏳ Réinitialisation en cours...</p>
      <p v-if="message">{{ message }}</p>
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
    message.value = data.success ? '✅ Données réinitialisées.' : '❌ ' + data.message
  } catch (e) {
    message.value = '❌ Erreur de connexion au backend.'
  } finally {
    loading.value = false
  }
}
</script>