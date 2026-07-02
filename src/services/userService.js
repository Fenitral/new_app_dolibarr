import doliApi from './doliApi'

export default {
  // Récupérer la liste de tous les employés/utilisateurs
  getAllEmployees() {
    return doliApi.get('/users?limit=100').then(res => res.data)
  },

  // Créer un nouvel employé dans Dolibarr
  createEmployee(employeeData) {
    return doliApi.post('/users', {
      login: employeeData.identifiant,
      lastname: employeeData.nom,
      gender: employeeData.genre === 'homme' ? 'man' : 'woman',
      password: employeeData.mdp,
      weeklyhours: parseFloat(employeeData.heure_travail_semaine),
      employee: 1,
      salary: 1, 
      statut: 1
    }).then(res => res.data)
  }
}