import doliApi from './doliApi'

export default {
  async resetAll() {
    const errors = []

    // 1. Récupérer et supprimer les salaires d'abord
    try {
      const salaries = await doliApi.get('/salaries?limit=500').then(r => r.data)
      if (Array.isArray(salaries)) {
        for (const s of salaries) {
          try {
            await doliApi.delete(`/salaries/${s.id}`)
            console.log(`✅ Salaire ${s.id} supprimé`)
          } catch (e) {
            errors.push(`Salaire ${s.id}: ${e.message}`)
          }
        }
      }
    } catch (e) {
      errors.push(`Lecture salaires: ${e.message}`)
    }

    // 2. Supprimer les notes de frais
    try {
      const expenses = await doliApi.get('/expensereports?limit=500').then(r => r.data)
      if (Array.isArray(expenses)) {
        for (const e of expenses) {
          try {
            await doliApi.delete(`/expensereports/${e.id}`)
          } catch (err) {
            errors.push(`Note frais ${e.id}: ${err.message}`)
          }
        }
      }
    } catch (e) {
      errors.push(`Lecture notes frais: ${e.message}`)
    }

    // 3. Supprimer les congés
    try {
      const holidays = await doliApi.get('/holidays?limit=500').then(r => r.data)
      if (Array.isArray(holidays)) {
        for (const h of holidays) {
          try {
            await doliApi.delete(`/holidays/${h.id}`)
          } catch (err) {
            errors.push(`Congé ${h.id}: ${err.message}`)
          }
        }
      }
    } catch (e) {
      errors.push(`Lecture congés: ${e.message}`)
    }

    // 4. Supprimer les utilisateurs (pas l'admin)
    try {
      const users = await doliApi.get('/users?limit=500').then(r => r.data)
      if (Array.isArray(users)) {
        for (const u of users) {
          if (u.id === 1 || u.id === '1' || u.login === 'admin' || u.admin === '1') continue
          try {
            await doliApi.delete(`/users/${u.id}`)
            console.log(`✅ User ${u.login} supprimé`)
          } catch (err) {
            errors.push(`User ${u.login}: ${err.message}`)
          }
        }
      }
    } catch (e) {
      errors.push(`Lecture users: ${e.message}`)
    }

    return { success: errors.length === 0, errors }
  }
}