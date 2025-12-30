import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api'; // Importamos API para el registro

const Login = () => {
  // Estado para saber si estamos en modo Login o Registro
  const [isLoginView, setIsLoginView] = useState(true);
  
  const [credentials, setCredentials] = useState({
    nombre: '', // Solo para registro
    email: '',  // Cambiado de username a email
    password: '',
    tipo_usuario: 'ciudadano' // Solo para registro
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (!authLoading && isAuthenticated()) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="login-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Verificando sesión...</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isLoginView) {
        // --- LÓGICA DE LOGIN ---
        await login(credentials.email, credentials.password);
        navigate('/', { replace: true });
      } else {
        // --- LÓGICA DE REGISTRO ---
        await authAPI.register({
          nombre: credentials.nombre,
          email: credentials.email,
          password: credentials.password,
          tipo_usuario: credentials.tipo_usuario
        });
        
        setSuccessMsg('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.');
        setIsLoginView(true); // Volver a la vista de login
        setCredentials(prev => ({ ...prev, password: '' })); // Limpiar password
      }
    } catch (err) {
      setError(err.message || 'Error en la operación');
    } finally {
      setLoading(false);
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setSuccessMsg('');
    setCredentials({ nombre: '', email: '', password: '', tipo_usuario: 'ciudadano' });
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            {isLoginView ? <LogIn size={32} /> : <UserPlus size={32} />}
          </div>
          <h1 className="login-title">
            {isLoginView ? 'Sistema de Denuncias' : 'Crear Cuenta'}
          </h1>
          <p className="login-subtitle">
            {isLoginView ? 'Inicia sesión para continuar' : 'Regístrate para realizar denuncias'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          
          {/* Campo Nombre (Solo visible en Registro) */}
          {!isLoginView && (
            <div className="form-group">
              <label className="form-label">Nombre Completo</label>
              <input
                type="text"
                name="nombre"
                value={credentials.nombre}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej. Juan Pérez"
                required={!isLoginView}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Correo Electrónico</label>
            <input
              type="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              className="form-input"
              placeholder="correo@ejemplo.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <div className="password-input-container">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={credentials.password}
                onChange={handleChange}
                className="form-input password-input"
                placeholder="Ingresa tu contraseña"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Selector de Tipo (Solo en Registro - Opcional, por defecto ciudadano) */}
          {!isLoginView && (
            <div className="form-group">
                <label className="form-label">Tipo de Cuenta</label>
                <select 
                  name="tipo_usuario" 
                  value={credentials.tipo_usuario}
                  onChange={handleChange}
                  className="form-input"
                >
                <option value="ciudadano">Ciudadano</option>
                <option value="autoridad">Autoridad (Demo)</option>
              </select>
            </div>
          )}

          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
          
          {successMsg && (
            <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-lg">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Procesando...' : (isLoginView ? 'Iniciar Sesión' : 'Registrarse')}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            type="button"
            onClick={toggleView}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {isLoginView 
              ? '¿No tienes cuenta? Regístrate aquí' 
              : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>

        {/* Información de Demo actualizada a los datos de SQLite */}
        <div className="login-demo-info">
          <h3>Usuarios de prueba (Base de Datos):</h3>
          <div className="demo-users">
            <div className="demo-user">
              <strong>Autoridad:</strong> carlos@municipio.gob.pe / admin123
            </div>
            <div className="demo-user">
              <strong>Ciudadano:</strong> juan@email.com / password123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;