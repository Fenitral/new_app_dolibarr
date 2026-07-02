import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    DOLAPIKEY: import.meta.env.VITE_DOLAPIKEY
  }
})

export default api