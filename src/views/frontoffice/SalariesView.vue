<template>
  <div style="padding:2rem; max-width:1100px; margin:0 auto;">
    <h1 style="font-size:22px; margin-bottom:1.5rem;">Liste des salariés</h1>

    <!-- Recherche multi-critère -->
    <div style="background:white; border-radius:12px; padding:1.2rem; 
                box-shadow:0 1px 4px rgba(0,0,0,0.08); margin-bottom:1.5rem;
                display:flex; gap:12px; flex-wrap:wrap; align-items:flex-end;">
      
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:12px; color:#6b7280;">Nom</label>
        <input
          v-model="filtres.nom"
          @keyup.enter="rechercher"
          placeholder="Rechercher par nom..."
          style="border:1px solid #d1d5db; border-radius:6px; padding:8px 12px; font-size:13px; width:180px;"
        />
      </div>

      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:12px; color:#6b7280;">Identifiant</label>
        <input
          v-model="filtres.identifiant"
          @keyup.enter="rechercher"
          placeholder="Login..."
          style="border:1px solid #d1d5db; border-radius:6px; padding:8px 12px; font-size:13px; width:140px;"
        />
      </div>

      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:12px; color:#6b7280;">Genre</label>
        <select
          v-model="filtres.genre"
          style="border:1px solid #d1d5db; border-radius:6px; padding:8px 12px; font-size:13px;">
          <option value="">Tous</option>
          <option value="homme">Homme</option>
          <option value="femme">Femme</option>
        </select>
      </div>

      <button
        @click="rechercher"
        style="background:#4f46e5; color:white; border:none; padding:8px 20px; 
               border-radius:6px; cursor:pointer; font-size:13px; height:36px;">
        Rechercher
      </button>

      <button
        @click="reinitialiser"
        style="background:transparent; color:#6b7280; border:1px solid #d1d5db; 
               padding:8px 16px; border-radius:6px; cursor:pointer; font-size:13px; height:36px;">
        Réinitialiser
      </button>
    </div>

    <!-- Tableau -->
    <div style="background:white; border-radius:12px; 
                box-shadow:0 1px 4px rgba(0,0,0,0.08); overflow:hidden;">
      
      <div v-if="loading" style="padding:2rem; text-align:center; color:#6b7280;">
        Chargement...
      </div>

      <div v-else-if="salaries.length === 0" style="padding:2rem; text-align:center; color:#6b7280;">
        Aucun salarié trouvé
      </div>

      <table v-else style="width:100%; border-collapse:collapse;">
        <thead>
          <tr style="background:#f9fafb; border-bottom:1px solid #e5e7eb;">
            <th style="padding:12px 16px; text-align:left; font-size:12px; color:#6b7280;">Réf</th>
            <th style="padding:12px 16px; text-align:left; font-size:12px; color:#6b7280;">Nom</th>
            <th style="padding:12px 16px; text-align:left; font-size:12px; color:#6b7280;">Genre</th>
            <th style="padding:12px 16px; text-align:left; font-size:12px; color:#6b7280;">Identifiant</th>
            <th style="padding:12px 16px; text-align:left; font-size:12px; color:#6b7280;">Heures/sem</th>
            <th style="padding:12px 16px; text-align:right; font-size:12px; color:#6b7280;">Total salaires</th>
            <th style="padding:12px 16px; text-align:center; font-size:12px; color:#6b7280;">Nb salaires</th>
            <th style="padding:12px 16px; text-align:center; font-size:12px; color:#6b7280;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in salaries" :key="s.ref_employe"
              style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 16px; font-size:13px; color:#6b7280;">{{ s.ref_employe }}</td>
            <td style="padding:12px 16px; font-size:13px; font-weight:500;">{{ s.nom }}</td>
            <td style="padding:12px 16px; font-size:13px;">
              <span :style="{
                background: s.genre === 'homme' ? '#eff6ff' : '#fdf2f8',
                color: s.genre === 'homme' ? '#1d4ed8' : '#be185d',
                padding: '2px 10px', borderRadius: '99px', fontSize: '12px'
              }">{{ s.genre }}</span>
            </td>
            <td style="padding:12px 16px; font-size:13px; font-family:monospace;">{{ s.identifiant }}</td>
            <td style="padding:12px 16px; font-size:13px;">{{ s.heure_travail_semaine }}h</td>
            <td style="padding:12px 16px; font-size:13px; text-align:right; font-weight:500;">
              {{ s.total_salaire.toFixed(2) }} €
            </td>
            <td style="padding:12px 16px; font-size:13px; text-align:center;">{{ s.nb_salaires }}</td>
            <td style="padding:12px 16px; text-align:center;">
              <RouterLink
                :to="`/frontoffice/salaries/${s.ref_employe}`"
                style="background:#4f46e5; color:white; text-decoration:none;
                       padding:4px 12px; border-radius:6px; font-size:12px;">
                Détail
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="salaries.length > 0"
           style="padding:12px 16px; background:#f9fafb; border-top:1px solid #e5e7eb;
                  display:flex; justify-content:space-between; font-size:13px;">
        <span style="color:#6b7280;">{{ salaries.length }} salarié(s) trouvé(s)</span>
        <strong>Total : {{ totalGeneral.toFixed(2) }} €</strong>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const salaries = ref([])
const loading = ref(false)
const filtres = ref({ nom: '', genre: '', identifiant: '' })

const totalGeneral = computed(() =>
  salaries.value.reduce((s, e) => s + e.total_salaire, 0)
)

async function rechercher() {
  loading.value = true
  const params = new URLSearchParams()
  if (filtres.value.nom) params.append('nom', filtres.value.nom)
  if (filtres.value.genre) params.append('genre', filtres.value.genre)
  if (filtres.value.identifiant) params.append('identifiant', filtres.value.identifiant)

  try {
    const res = await fetch(`http://localhost:3001/api/salaries?${params}`)
    salaries.value = await res.json()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function reinitialiser() {
  filtres.value = { nom: '', genre: '', identifiant: '' }
  rechercher()
}

onMounted(() => rechercher())
</script>