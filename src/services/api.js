const API_BASE_URL = 'http://localhost:3001/api';

// Helper para obtener el token del almacenamiento local
const getToken = () => localStorage.getItem('token');

// Función helper para hacer peticiones JSON estándar
async function fetchAPI(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Si hay token, lo agregamos automáticamente
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Intentamos leer el mensaje de error del backend
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en fetchAPI:', error);
    throw error;
  }
}

// --- API DE AUTENTICACIÓN (NUEVO) ---
export const authAPI = {
  login: async (email, password) => {
    // Usamos fetch directo aquí para evitar el header de Authorization innecesario
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error en login');
    return data;
  },

  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error en registro');
    return data;
  }
};

// --- API DE DENUNCIAS ---
export const denunciasAPI = {
  // Obtener todas las denuncias
  getAll: async () => {
    const denuncias = await fetchAPI('/denuncias');
    // Mantenemos tu transformación de fechas original
    return denuncias.map(denuncia => ({
      ...denuncia,
      fecha: denuncia.fecha ? denuncia.fecha.split('T')[0] : denuncia.fecha,
      // Aseguramos que la URL de la foto venga correcta si existe
      foto: denuncia.foto_url || null 
    }));
  },

  // Obtener una denuncia por ID (Restaurado)
  getById: async (id) => {
    const denuncia = await fetchAPI(`/denuncias/${id}`);
    return {
      ...denuncia,
      fecha: denuncia.fecha ? denuncia.fecha.split('T')[0] : denuncia.fecha,
      foto: denuncia.foto_url || null
    };
  },

  // Crear una nueva denuncia (MODIFICADO para soportar fotos y Auth)
  // Ahora recibe un objeto con datos y opcionalmente el archivo de foto
  create: async (denunciaData, fotoFile = null) => {
    // Para subir archivos necesitamos FormData, no JSON
    const formData = new FormData();
    
    // Mapeamos los campos del frontend a lo que espera el backend
    formData.append('tipo_incidencia', denunciaData.tipoIncidencia || denunciaData.tipo); // Compatibilidad
    formData.append('descripcion', denunciaData.descripcion);
    formData.append('latitud', denunciaData.latitud || '');
    formData.append('longitud', denunciaData.longitud || '');
    
    if (fotoFile) {
      formData.append('foto', fotoFile);
    }

    // Nota: No usamos fetchAPI aquí porque FormData requiere headers especiales 
    // que el navegador genera automáticamente (multipart/form-data boundary)
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/denuncias`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}` // Solo enviamos el token
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Error al crear denuncia');
    }
    
    const result = await response.json();
    return result;
  },

  // Actualizar estado (Requiere Auth ahora)
  updateEstado: async (id, estado, comentario = '') => {
    const response = await fetchAPI(`/denuncias/${id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado, comentario }),
    });
    
    return response;
  },
};

// --- API DE ESTADÍSTICAS ---
export const estadisticasAPI = {
  get: async () => {
    return await fetchAPI('/estadisticas');
  },
};