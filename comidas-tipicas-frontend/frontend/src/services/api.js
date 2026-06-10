import axios from 'axios';

/**
 * =====================================================
 * 🌐 CONFIGURAÇÃO DA URL DA API
 * =====================================================
 *
 * Após fazer o deploy no Railway, substitua a URL abaixo
 * pela URL pública gerada. Exemplo:
 *
 *   'https://comidas-tipicas-api-production.up.railway.app/api'
 *
 * Para rodar LOCALMENTE (sem deploy):
 *   - Emulador Android : 'http://10.0.2.2:3000/api'
 *   - iOS Simulator    : 'http://localhost:3000/api'
 *   - Dispositivo físico: 'http://SEU_IP_LOCAL:3000/api'
 *     (descubra seu IP com: ipconfig no Windows ou ifconfig no Mac/Linux)
 *
 * A porta 3000 é exibida no terminal quando o backend sobe:
 *   "🍽️ Servidor rodando na porta 3000"
 * =====================================================
 */
const BASE_URL = 'https://SUA-URL-DO-RAILWAY.up.railway.app/api';
// const BASE_URL = 'http://10.0.2.2:3000/api'; // descomente para emulador Android local

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export const comidasService = {
  listar: () => api.get('/comidas'),

  buscarPorId: (id) => api.get(`/comidas/${id}`),

  criar: (dados, fotoUri) => {
    const form = buildFormData(dados, fotoUri);
    return api.post('/comidas', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  atualizar: (id, dados, fotoUri) => {
    const form = buildFormData(dados, fotoUri);
    return api.put(`/comidas/${id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  deletar: (id) => api.delete(`/comidas/${id}`),
};

function buildFormData(dados, fotoUri) {
  const form = new FormData();
  Object.entries(dados).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key === 'ingredientes') {
      form.append('ingredientes', JSON.stringify(value));
    } else {
      form.append(key, String(value));
    }
  });
  if (fotoUri) {
    const filename = fotoUri.split('/').pop();
    const ext = /\.(\w+)$/.exec(filename);
    const type = ext ? `image/${ext[1].toLowerCase()}` : 'image/jpeg';
    form.append('foto', { uri: fotoUri, name: filename, type });
  }
  return form;
}

/** Monta URL completa para exibir imagens do servidor */
export const getImageUrl = (foto) => {
  if (!foto) return null;
  if (foto.startsWith('http')) return foto;
  return `${BASE_URL.replace('/api', '')}${foto}`;
};

export default api;