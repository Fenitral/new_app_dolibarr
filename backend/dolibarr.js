const axios = require('axios')
const pool = require('./mysql')
require('dotenv').config()

const api = axios.create({
  baseURL: process.env.DOLI_URL,
  headers: {
    DOLAPIKEY: process.env.DOLAPIKEY,
    'Accept-Encoding': 'identity',
    'Content-Type': 'application/json'
  },
  decompress: false,
  responseType: 'text'
})

api.interceptors.response.use(response => {
  try {
    response.data = JSON.parse(response.data)
  } catch (e) {}
  return response
})

async function deleteAll(resource) {
  try {
    const res = await api.get(`/${resource}?limit=100`)
    const items = res.data
    if (!Array.isArray(items) || items.length === 0) {
      console.log(`Aucun élément dans ${resource}`)
      return
    }
    for (const item of items) {
      try {
        await api.delete(`/${resource}/${item.id}`)
        console.log(`✅ Supprimé ${resource} id=${item.id}`)
      } catch (e) {
        console.warn(`⚠️ Erreur suppression ${resource} id=${item.id}: ${e.message}`)
      }
    }
  } catch (e) {
    console.warn(`⚠️ Erreur lecture ${resource}: ${e.message}`)
  }
}

async function deleteEmployesImportes() {
  try {
    const res = await api.get('/users?limit=100')
    const users = res.data
    if (!Array.isArray(users)) return

    for (const user of users) {
      if (user.id === 1 || user.login === 'admin' || user.admin === '1') {
        console.log(`⏭️ Ignoré user admin: ${user.login}`)
        continue
      }
      try {
        await api.delete(`/users/${user.id}`)
        console.log(`✅ Supprimé user id=${user.id} (${user.login})`)
      } catch (e) {
        console.warn(`⚠️ Erreur suppression user ${user.id} (${user.login}):`, e.response?.data, e.message)
      }
    }
  } catch (e) {
    console.warn(`⚠️ Erreur lecture users: ${e.message}`)
  }
}

async function resetDolibarr() {
  console.log('🔄 Reset Dolibarr en cours...')

  // 1. Règlements en premier (table fille de llx_salary)
  try {
    await pool.execute(`DELETE FROM llx_payment_salary`)
    console.log('✅ Règlements supprimés')
  } catch (e) {
    console.warn('⚠️ Erreur règlements:', e.message)
  }

  // 2. Salaires ensuite (table fille de llx_user)
  try {
    await pool.execute(`DELETE FROM llx_salary`)
    console.log('✅ Salaires supprimés')
  } catch (e) {
    console.warn('⚠️ Erreur salaires:', e.message)
  }

  // 3. Autres modules via API (plus de contraintes)
  await deleteAll('expensereports')
  await deleteAll('holidays')
  await deleteAll('products')
  await deleteAll('warehouses')

  // 4. Employés en dernier (plus rien ne les bloque)
  await deleteEmployesImportes()

  console.log('✅ Reset Dolibarr terminé.')
}

module.exports = { resetDolibarr, api }