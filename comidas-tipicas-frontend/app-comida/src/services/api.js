import axios from 'axios';

const api = axios.create({
  // Substitua pelo IP da sua máquina se o back estiver local (ex: 192.168.1.50:3000)
  baseURL: 'http://192.168.1.78:3000', 
  timeout: 10000,
});

export default api;