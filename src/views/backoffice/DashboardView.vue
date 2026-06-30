<template>
  <BackofficeLayout>
    <h1 style="font-size:22px; margin-bottom:1.5rem;">Dashboard</h1>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem;">

      <!-- Carte : Salaires par genre -->
      <div style="background:white; border-radius:12px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
        <h3 style="margin-bottom:1rem; font-size:15px; color:#374151;">Salaires par genre</h3>
        <div v-if="parGenre.length === 0" style="color:#9ca3af;">Aucune donnée</div>
        <div v-for="item in parGenre" :key="item.genre" style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="text-transform:capitalize;">{{ item.genre }}</span>
            <strong>{{ item.total.toFixed(2) }} €</strong>
          </div>
          <div style="background:#e5e7eb; border-radius:99px; height:8px;">
            <div :style="{
              width: (item.total / maxGenre * 100) + '%',
              background: item.genre === 'homme' ? '#4f46e5' : '#ec4899',
              height: '8px',
              borderRadius: '99px',
              transition: 'width 0.5s'
            }"></div>
          </div>
          <span style="font-size:12px; color:#6b7280;">{{ item.nombre }} paiement(s)</span>
        </div>
      </div>

        <!-- Carte : Salaires par mois (date début) -->
      <div style="background:white; border-radius:12px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
        <h3 style="margin-bottom:1rem; font-size:15px; color:#374151;">Salaires par mois</h3>
        <div v-if="parMois.length === 0" style="color:#9ca3af;">Aucune donnée</div>
        <div v-for="item in parMois" :key="item.mois" style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span>{{ item.mois }}</span>
            <strong>{{ item.total.toFixed(2) }} €</strong>
          </div>
          <div style="background:#e5e7eb; border-radius:99px; height:8px;">
            <div :style="{
              width: (item.total / maxMois * 100) + '%',
              background: '#059669',
              height: '8px',
              borderRadius: '99px',
              transition: 'width 0.5s'
            }"></div>
          </div>
        </div>
      </div>

      <!-- Carte : Salaires par mois de règlement -->
      <div style="background:white; border-radius:12px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
        <h3 style="margin-bottom:1rem; font-size:15px; color:#374151;">Salaires par mois de règlement</h3>
        <div v-if="parMoisreglement.length === 0" style="color:#9ca3af;">Aucune donnée</div>
        <div v-for="item in parMoisreglement" :key="item.mois" style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span>{{ item.mois }}</span>
            <strong>{{ item.total.toFixed(2) }} €</strong>
          </div>
          <div style="background:#e5e7eb; border-radius:99px; height:8px;">
            <div :style="{
              width: (item.total / maxMoisReglement * 100) + '%',
              background: '#7c3aed',
              height: '8px',
              borderRadius: '99px',
              transition: 'width 0.5s'
            }"></div>
          </div>
        </div>
      </div>

    </div>

    <!-- Totaux -->
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin-top:1.5rem;">
      <div style="background:#4f46e5; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Total salaires</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ totalGeneral.toFixed(2) }} €</p>
      </div>
      <div style="background:#059669; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Nb employés</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ nbEmployes }}</p>
      </div>
      <div style="background:#d97706; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Nb paiements</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ nbPaiements }}</p>
      </div>
    </div>
  </BackofficeLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BackofficeLayout from '@/components/BackofficeLayout.vue'

const parGenre = ref([])
const parMois = ref([])
const nbEmployes = ref(0)
const nbPaiements = ref(0)

const maxGenre = computed(() => Math.max(...parGenre.value.map(i => i.total), 1))
const maxMois = computed(() => Math.max(...parMois.value.map(i => i.total), 1))
const totalGeneral = computed(() => parGenre.value.reduce((s, i) => s + i.total, 0))

const parMoisreglement = ref([])
const maxMoisReglement = computed(() => 
  Math.max(...parMoisreglement.value.map(i => i.total),1)
)

onMounted(async () => {
  // Récupération des autres données du dashboard
  const [g, m] = await Promise.all([
    fetch('http://localhost:3001/api/dashboard/salaires-par-genre').then(r => r.json()),
    fetch('http://localhost:3001/api/dashboard/salaires-par-mois').then(r => r.json()),
  ])
  parGenre.value = g
  parMois.value = m

  const emp = await fetch('http://localhost:3001/api/employes').then(r => r.json())
  nbEmployes.value = emp.length
  nbPaiements.value = parGenre.value.reduce((s, i) => s + i.nombre, 0)

  // 🚀 LA CORRECTION : Stocker la réponse dans parMoisreglement !
  try {
    const r = await fetch('http://localhost:3001/api/dashboard/salaires-par-mois-reglement').then(res => res.json())
    parMoisreglement.value = r
  } catch (err) {
    console.error("Erreur lors de la récupération des règlements:", err)
  }
})
</script>