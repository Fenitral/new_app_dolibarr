<template>
  <BackofficeLayout>
    <div style="padding: 2rem;">
      <h2>Import des données (Force SQL via Node)</h2>
      
      <div style="border:1px solid #ccc; border-radius:8px; padding:1.5rem; max-width:500px; background:white;">
        <!-- CSV 1 -->
        <div style="margin-bottom:1rem;">
          <label style="display:block; font-weight:500; margin-bottom:6px;">CSV 1 — Employés</label>
          <input type="file" accept=".csv" @change="e => handleFile(e, 'employes')" />
        </div>

        <!-- CSV 2 -->
        <div style="margin-bottom:1.5rem;">
          <label style="display:block; font-weight:500; margin-bottom:6px;">CSV 2 — Salaires / Paiements</label>
          <input type="file" accept=".csv" @change="e => handleFile(e, 'salaires')" />
        </div>

        <button
          @click="importTout"
          :disabled="!files.employes || !files.salaires || loading"
          style="background:#4f46e5; color:white; border:none; padding:10px 24px; border-radius:6px; cursor:pointer; width:100%;"
        >
          {{ loading ? 'Importation et forçage SQL en cours...' : 'Lancer l\'importation globale' }}
        </button>
      </div>

      <!-- Résultats -->
      <div v-if="resultat" style="margin-top:1.5rem; padding:1rem; border-radius:8px; border:1px solid #ccc; background:white;">
        <h3>Résultat de l'importation</h3>
        <p v-if="resultat.success" style="color:#16a34a; font-weight:600;">✅ {{ resultat.message }}</p>
        <p v-else style="color:#dc2626; font-weight:600;">❌ {{ resultat.message }}</p>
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

  try {
    // 1. IMPORT DES EMPLOYÉS D'ABORD (Obligatoire pour que les salaires trouvent les users)
    const formDataEmp = new FormData()
    formDataEmp.append('file', files.employes) // 'file' car multer attend upload.single('file')

    const resEmp = await fetch('http://localhost:3001/api/import/employes', {
      method: 'POST',
      body: formDataEmp
    })
    const dataEmp = await resEmp.json()

    if (!dataEmp.success) {
      throw new Error(`Erreur import employés : ${dataEmp.message}`)
    }

    // 2. IMPORT DES SALAIRES ENSUITE
    const formDataSal = new FormData()
    formDataSal.append('file', files.salaires) // Idem, 'file' pour multer

    const resSal = await fetch('http://localhost:3001/api/import/salaires', {
      method: 'POST',
      body: formDataSal
    })
    const dataSal = await resSal.json()

    if (!dataSal.success) {
      throw new Error(`Erreur import salaires : ${dataSal.message}`)
    }

    // Si tout s'est bien passé, on combine ou affiche le succès
    resultat.value = {
      success: true,
      message: "L'importation globale et le forçage des statuts en base de données ont réussi !"
    }

  } catch (e) {
    console.error(e)
    resultat.value = { 
      success: false, 
      message: e.message || 'Erreur de communication avec le serveur Node.js.' 
    }
  } finally {
    loading.value = false
  }
}
</script>