<template>
  <BackofficeLayout>
    <h1 style="font-size:22px; margin-bottom:1.5rem;">Dashboard</h1>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem;">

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
          <span style="font-size:12px; color:#6b7280;">{{ item.nombre }} salaire(s)</span>
        </div>
      </div>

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
              background: '#2563eb',
              height: '8px',
              borderRadius: '99px',
              transition: 'width 0.5s'
            }"></div>
          </div>
        </div>
      </div>

    </div>

    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin-top:1.5rem;">
      <div style="background:#4f46e5; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Total général émis</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ totalGeneral.toFixed(2) }} €</p>
      </div>
      <div style="background:#059669; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Nb Employés</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ nbEmployes }}</p>
      </div>
      <div style="background:#d97706; color:white; border-radius:12px; padding:1.2rem; text-align:center;">
        <p style="font-size:12px; opacity:0.8; margin:0;">Nb Total de Salaires</p>
        <p style="font-size:24px; font-weight:700; margin:4px 0;">{{ nbPaiements }}</p>
      </div>
    </div>
  </BackofficeLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BackofficeLayout from '@/components/BackofficeLayout.vue'
import salaryService from '@/services/salaryService'
import userService from '@/services/userService'

const parGenre = ref([])
const parMois = ref([])
const parMoisreglement = ref([])
const nbEmployes = ref(0)
const nbPaiements = ref(0)

// Propriétés calculées pour le dimensionnement des barres graphiques
const maxGenre = computed(() => Math.max(...parGenre.value.map(i => i.total), 1))
const maxMois = computed(() => Math.max(...parMois.value.map(i => i.total), 1))
const maxMoisReglement = computed(() => Math.max(...parMoisreglement.value.map(i => i.total), 1))
const totalGeneral = computed(() => parMois.value.reduce((s, i) => s + i.total, 0))

// Fonction utilitaire pour extraire le "MM/YYYY" à partir d'un timestamp Unix
const formatMoisAnnee = (timestamp) => {
  if (!timestamp) return 'Inconnu'
  const date = new Date(timestamp * 1000)
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  return `${mm}/${date.getFullYear()}`
}

onMounted(async () => {
  try {
    // 1. Récupération des employés et des salaires bruts directement de Dolibarr
    const [employees, salaries] = await Promise.all([
      userService.getAllEmployees(),
      salaryService.getAllSalaries()
    ])

    nbEmployes.value = employees.length
    nbPaiements.value = salaries.length

    // 2. Traitement dynamique des données dans le Front-end
    const genreMap = {}
    const moisMap = {}
    const reglementMap = {}

    // Remplacement dans la boucle d'analyse du DashboardView.vue
    salaries.forEach(salaire => {
      const montant = parseFloat(salaire.amount || 0)
      
      const userConcerne = employees.find(u => u.id === salaire.fk_user)
      let genre = 'Inconnu'
      if (userConcerne) {
        genre = userConcerne.gender === 'man' ? 'homme' : userConcerne.gender === 'woman' ? 'femme' : 'autre'
      }

      // A. Cumul par Genre
      if (!genreMap[genre]) genreMap[genre] = { total: 0, nombre: 0 }
      genreMap[genre].total += montant
      genreMap[genre].nombre += 1

      // B. Cumul par Mois d'Émission (Date début)
      const moisEmission = formatMoisAnnee(salaire.datesp)
      if (!moisMap[moisEmission]) moisMap[moisEmission] = 0
      moisMap[moisEmission] += montant

      // C. CORRECTION DU GRAPHIQUE : Calcul basé sur les paiements effectifs
      // On vérifie si Dolibarr a stocké des paiements pour ce salaire
      if (salaire.payments && Array.isArray(salaire.payments)) {
        salaire.payments.forEach(p => {
          const moisPaye = formatMoisAnnee(p.datepaye || p.date)
          if (!reglementMap[moisPaye]) reglementMap[moisPaye] = 0
          reglementMap[moisPaye] += parseFloat(p.amount || 0)
        })
      } else if (salaire.paiement) { 
        // Mode de secours si l'objet n'est pas encore rechargé depuis l'API :
        // On parse la chaîne brute sauvegardée
        const paiementsBruts = parsePaiements(salaire.paiement)
        paiementsBruts.forEach(p => {
          const parts = p.date.split('/')
          const moisPaye = `${parts[1]}/${parts[2].length === 2 ? '20'+parts[2] : parts[2]}`
          if (!reglementMap[moisPaye]) reglementMap[moisPaye] = 0
          reglementMap[moisPaye] += p.montant
        })
      }
    })

    // 3. Transformation des Maps en Tableaux triés pour l'affichage de Vue
    parGenre.value = Object.entries(genreMap).map(([genre, data]) => ({
      genre,
      total: data.total,
      nombre: data.nombre
    }))

    parMois.value = Object.entries(moisMap).map(([mois, total]) => ({ mois, total }))
      .sort((a, b) => {
        const [mA, yA] = a.mois.split('/')
        const [mB, yB] = b.mois.split('/')
        return yA !== yB ? yA - yB : mA - mB
      })

    parMoisreglement.value = Object.entries(reglementMap).map(([mois, total]) => ({ mois, total }))
      .sort((a, b) => {
        const [mA, yA] = a.mois.split('/')
        const [mB, yB] = b.mois.split('/')
        return yA !== yB ? yA - yB : mA - mB
      })

  } catch (err) {
    console.error("Erreur lors du calcul du Dashboard autonome:", err)
  }
})
</script>