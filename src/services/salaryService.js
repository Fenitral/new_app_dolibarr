import doliApi from './doliApi'

export default {
  // Récupérer tous les salaires enregistrés dans Dolibarr
  getAllSalaries() {
    return doliApi.get('/salaries?limit=100').then(res => res.data)
  },

  // Créer un salaire dans Dolibarr
  createSalary(salaryData, userId) {
    // Fonction interne pour convertir une date DD/MM/YYYY en Timestamp Unix
    const toTimestamp = (dateStr) => {
      const [d, m, y] = dateStr.split('/')
      return Math.floor(new Date(`${y}-${m}-${d}`).getTime() / 1000)
    }

    return doliApi.post('/salaries', {
      fk_user: userId,
      datesp: toTimestamp(salaryData.date_debut),
      dateep: toTimestamp(salaryData.date_fin),
      amount: parseFloat(salaryData.montant),
      label: `Salaire ref ${salaryData.ref_salaire}`
    }).then(res => res.data)
  },

  // Valider et mettre à jour le statut d'un salaire (PUT)
  validateSalary(salaryId, isPaid) {
    return doliApi.put(`/salaries/${salaryId}`, {
      statut: 1,
      paid: isPaid ? 1 : 0
    }).then(res => res.data)
  }
}