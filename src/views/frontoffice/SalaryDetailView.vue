<template>
  <div style="padding:2rem; max-width:800px; margin:0 auto;">
    <RouterLink to="/frontoffice/salaries" style="color:#4f46e5; font-size:13px;">
      ← Retour à la liste
    </RouterLink>

    <div v-if="loading" style="padding:2rem; text-align:center; color:#6b7280;">
      Chargement...
    </div>

    <div v-else-if="employe">
      <h1 style="font-size:22px; margin:1rem 0;">{{ employe.lastname }}</h1>

      <div style="background:white; border-radius:12px; padding:1.5rem;
                  box-shadow:0 1px 4px rgba(0,0,0,0.08); margin-bottom:1.5rem;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; font-size:13px;">
          <div><span style="color:#6b7280;">Identifiant :</span> {{ employe.login }}</div>
          <div><span style="color:#6b7280;">Genre :</span> {{ employe.genre }}</div>
          <div><span style="color:#6b7280;">Heures/sem :</span> {{ employe.weeklyhours }}h</div>
        </div>
      </div>

      <h2 style="font-size:16px; margin-bottom:1rem;">Historique des salaires</h2>

      <div style="background:white; border-radius:12px; overflow:hidden;
                  box-shadow:0 1px 4px rgba(0,0,0,0.08);">
        <table style="width:100%; border-collapse:collapse;">
          <thead>
            <tr style="background:#f9fafb; border-bottom:1px solid #e5e7eb;">
              <th style="padding:10px 16px; text-align:left; font-size:12px; color:#6b7280;">Libellé</th>
              <th style="padding:10px 16px; text-align:left; font-size:12px; color:#6b7280;">Période</th>
              <th style="padding:10px 16px; text-align:right; font-size:12px; color:#6b7280;">Montant</th>
              <th style="padding:10px 16px; text-align:center; font-size:12px; color:#6b7280;">État</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in salaires" :key="s.rowid" style="border-bottom:1px solid #f3f4f6;">
              <td style="padding:10px 16px; font-size:13px;">{{ s.label }}</td>
              <td style="padding:10px 16px; font-size:13px;">{{ formatDate(s.datesp) }} → {{ formatDate(s.dateep) }}</td>
              <td style="padding:10px 16px; font-size:13px; text-align:right; font-weight:500;">
                {{ parseFloat(s.amount).toFixed(2) }} €
              </td>
              <td style="padding:10px 16px; text-align:center;">
                <span :style="badgeStyle(s.paye)">{{ etatLabel(s.paye) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const employe = ref(null)
const salaires = ref([])
const loading = ref(true)

function formatDate(d) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('fr-FR')
}

function etatLabel(paye) {
  if (paye === 1) return '✅ Payée'
  if (paye === 2) return '⚠️ Partielle'
  return '❌ Impayée'
}

function badgeStyle(paye) {
  const colors = {
    1: { bg: '#f0fdf4', color: '#16a34a' },
    2: { bg: '#fffbeb', color: '#d97706' },
    0: { bg: '#fef2f2', color: '#dc2626' }
  }
  const c = colors[paye] || colors[0]
  return `background:${c.bg}; color:${c.color}; padding:2px 10px; border-radius:99px; font-size:12px;`
}

onMounted(async () => {
  try {
    const res = await fetch(`http://localhost:3001/api/salaries/${route.params.id}`)
    const data = await res.json()
    employe.value = data.employe
    salaires.value = data.salaires
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>