import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api'; // Importamos la API real

// Mantenemos las constantes de ROLES para compatibilidad con tu UI actual
export const ROLES = {
  ADMIN: 'ADMINISTRADOR',
  USER: 'USUARIO'
};

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar usuario y token del localStorage al iniciar
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error al cargar usuario guardado:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  // Función de Login actualizada para usar el Backend
  const login = async (email, password) => {
    try {
      // 1. Llamada a la API real
      const data = await authAPI.login(email, password);
      
      // 2. Mapeo de Roles (Backend -> Frontend)
      // El backend devuelve 'autoridad' o 'ciudadano', pero tu frontend usa 'ADMINISTRADOR'/'USUARIO'
      // Hacemos la conversión aquí para no romper el resto de la app.
      const mappedRole = data.user.role === 'autoridad' ? ROLES.ADMIN : ROLES.USER;

      const userData = {
        id: data.user.id,
        nombre: data.user.nombre,
        email: email, // El backend devuelve nombre y id, agregamos el email usado
        role: mappedRole, // Usamos el rol traducido
        originalRole: data.user.role // Guardamos el original por si acaso
      };

      // 3. Guardar estado y localStorage
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', data.token); // Guardamos el JWT

      return userData;
    } catch (error) {
      console.error("Error en login:", error);
      throw error; // Lanzamos el error para que el componente Login.jsx lo muestre
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token'); // Importante: borrar el token
  };

  const isAuthenticated = () => !!user;

  // Estas funciones se mantienen igual para compatibilidad
  const hasRole = (role) => user?.role === role;

  const isAdmin = () => hasRole(ROLES.ADMIN); // Verifica si es 'ADMINISTRADOR' (mapeado de 'autoridad')

  const isUser = () => hasRole(ROLES.USER); // Verifica si es 'USUARIO' (mapeado de 'ciudadano')

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated,
    hasRole,
    isAdmin,
    isUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;