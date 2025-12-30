import { Link } from 'react-router-dom';
import { Plus, List, BarChart3, Settings, MapPin, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../hooks/useComplaints';

const Home = () => {
  const { user, isAdmin } = useAuth();
  const { estadisticas, loading } = useComplaints();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Bienvenida */}
      <div className="dashboard-welcome">
        <h1 className="dashboard-title">
          ¡Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}!
        </h1>
        <p className="dashboard-subtitle">
          {isAdmin()
            ? 'Panel de administración del sistema de denuncias'
            : 'Sistema de denuncias ciudadanas - Tu voz cuenta'
          }
        </p>
      </div>

      {/* Estadísticas rápidas */}
      <div className="dashboard-stats">
        <div className="stat-card total">
          <div className="stat-icon">
            <List size={24} />
          </div>
          <div>
            <div className="stat-label">Total Denuncias</div>
            <div className="stat-value">{estadisticas.total}</div>
          </div>
        </div>
        <div className="stat-card pendientes">
          <div className="stat-icon">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="stat-label">Pendientes</div>
            <div className="stat-value">{estadisticas.pendientes}</div>
          </div>
        </div>
        <div className="stat-card en-proceso">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-label">En Proceso</div>
            <div className="stat-value">{estadisticas.enProceso}</div>
          </div>
        </div>
        <div className="stat-card resueltas">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-label">Resueltas</div>
            <div className="stat-value">{estadisticas.resueltas}</div>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="dashboard-actions">
        <h2 className="dashboard-section-title">Acciones Rápidas</h2>
        <div className="actions-grid">
          <Link to="/nueva-denuncia" className="action-card">
            <div className="action-icon">
              <Plus size={24} />
            </div>
            <div className="action-content">
              <h3>Nueva Denuncia</h3>
              <p>Reporta un problema en tu ciudad</p>
            </div>
          </Link>

          <Link to="/mis-denuncias" className="action-card">
            <div className="action-icon">
              <List size={24} />
            </div>
            <div className="action-content">
              <h3>Mis Denuncias</h3>
              <p>Ve el estado de tus reportes</p>
            </div>
          </Link>

          {isAdmin() && (
            <>
              <Link to="/admin" className="action-card admin">
                <div className="action-icon">
                  <Settings size={24} />
                </div>
                <div className="action-content">
                  <h3>Panel Admin</h3>
                  <p>Gestionar todas las denuncias</p>
                </div>
              </Link>

              <Link to="/estadisticas" className="action-card admin">
                <div className="action-icon">
                  <BarChart3 size={24} />
                </div>
                <div className="action-content">
                  <h3>Estadísticas</h3>
                  <p>Ver métricas del sistema</p>
                </div>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Información adicional */}
      <div className="dashboard-info">
        <div className="info-card">
          <MapPin className="info-icon" />
          <div className="info-content">
            <h3>Geolocalización</h3>
            <p>Tus denuncias incluyen ubicación automática para mejor atención</p>
          </div>
        </div>

        <div className="info-card">
          <CheckCircle className="info-icon" />
          <div className="info-content">
            <h3>Seguimiento</h3>
            <p>Sigue el progreso de tus denuncias en tiempo real</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;