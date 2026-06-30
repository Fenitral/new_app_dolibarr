<template>
  <BackofficeLayout>
    
    <div style="padding: 2rem;">
      <h2>Import des données</h2>
      
      <div style="border:1px solid #ccc; border-radius:8px; padding:1.5rem; max-width:500px;">
        
        <!-- CSV 1 -->
        <div style="margin-bottom:1rem;">
          <label style="display:block; font-weight:500; margin-bottom:6px;">
            CSV 1 — Employés
          </label>
          <input type="file" accept=".csv" @change="e => handleFile(e, 'employes')" />
        </div>

        <!-- CSV 2 -->
        <div style="margin-bottom:1.5rem;">
          <label style="display:block; font-weight:500; margin-bottom:6px;">
            CSV 2 — Salaires / Paiements
          </label>
          <input type="file" accept=".csv" @change="e => handleFile(e, 'salaires')" />
        </div>

        <!-- Un seul bouton -->
        <button
          @click="importTout"
          :disabled="!files.employes || !files.salaires || loading"
          style="background:#4f46e5;color:white;border:none;padding:10px 24px;border-radius:6px;cursor:pointer;width:100%;">
          {{ loading ? 'Import en cours...' : 'Importer les 2 fichiers' }}
        </button>
      </div>

      <!-- Résultats -->
      <div v-if="resultat" style="margin-top:1.5rem; padding:1rem; border-radius:8px; border:1px solid #ccc;">
        <h3>Résultat</h3>

        <div style="margin-bottom:8px;">
          <strong>Employés :</strong>
          <span v-if="resultat.employes?.success" style="color:#16a34a;">
            ✅ {{ resultat.employes.results.sqlite }} dans SQLite,
            {{ resultat.employes.results.dolibarr }} dans Dolibarr
          </span>
          <span v-else style="color:#dc2626;">❌ {{ resultat.employes?.message }}</span>
          <ul v-if="resultat.employes?.results?.errors?.length">
            <li v-for="err in resultat.employes.results.errors" :key="err"
              style="color:#dc2626;font-size:13px;">{{ err }}</li>
          </ul>
        </div>

        <div>
          <strong>Salaires :</strong>
          <span v-if="resultat.salaires?.success" style="color:#16a34a;">
            ✅ {{ resultat.salaires.results.sqlite }} dans SQLite,
            {{ resultat.salaires.results.dolibarr }} dans Dolibarr
          </span>
          <span v-else style="color:#dc2626;">❌ {{ resultat.salaires?.message }}</span>
          <ul v-if="resultat.salaires?.results?.errors?.length">
            <li v-for="err in resultat.salaires.results.errors" :key="err"
              style="color:#dc2626;font-size:13px;">{{ err }}</li>
            </ul>
          </div>
        </div>
      </div>
    </BackofficeLayout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import BackofficeLayout from '@/components/BackofficeLayout.vue'

const files = reactive({ employes: null, salaires: null })
const loading = ref(false)
const resultat = ref(null)

function handleFile(e, type) {
  files[type] = e.target.files[0]
  resultat.value = null
}

async function importTout() {
  if (!files.employes || !files.salaires) return
  loading.value = true
  resultat.value = null

  async function envoyer(type) {
    const formData = new FormData()
    formData.append('file', files[type])
    const res = await fetch(`http://localhost:3001/api/import/${type}`, {
      method: 'POST',
      body: formData
    })
    return await res.json()
  }

  try {
    // Import CSV 1 d'abord, puis CSV 2 (ordre important)
    const employes = await envoyer('employes')
    const salaires = await envoyer('salaires')
    resultat.value = { employes, salaires }
  } catch (e) {
    resultat.value = {
      employes: { success: false, message: 'Erreur de connexion.' },
      salaires: { success: false, message: 'Erreur de connexion.' }
    }
  } finally {
    loading.value = false
  }
}
</script>