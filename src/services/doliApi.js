import axios from 'axios'

const doliApi = axios.create({
  // Utilise l'URL de Dolibarr définie dans ton fichier .env
  baseURL: import.meta.env.VITE_API_URL, 
  headers: {
    // Utilise la clé API définie dans ton fichier .env
    'DOLAPIKEY': import.meta.env.VITE_DOLAPIKEY, 
    'Content-Type': 'application/json'
  }
})

export default doliApi