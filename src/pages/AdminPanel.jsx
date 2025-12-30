import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../hooks/useComplaints';
import { Search, Filter, Edit3, Eye, MapPin, X, MessageCircle, Calendar, User, CheckCircle, Clock, AlertTriangle, BarChart3, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminPanel = () => {
  const { user } = useAuth();
  const { denuncias, estadisticas, loading, updateEstado, getDenunciaById } = useComplaints();
  const [filteredDenuncias, setFilteredDenuncias] = useState([]);
  const [filters, setFilters] = useState({
    estado: '',
    sede: '',
    fechaDesde: '',
    fechaHasta: '',
    search: ''
  });
  const [selectedDenuncia, setSelectedDenuncia] = useState(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [newEstado, setNewEstado] = useState('');
  const [newComentario, setNewComentario] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState('denuncias'); // 'denuncias' o 'estadisticas'

  const ESTADOS = ['pendiente', 'en_proceso', 'resuelta'];
  const SEDES = ['Cusco', 'Arequipa', 'Puno', 'Lima', 'Central'];

  useEffect(() => {
    if (denuncias) {
      let filtered = [...denuncias];

      if (filters.estado) {
        filtered = filtered.filter(d => d.estado === filters.estado);
      }

      if (filters.sede) {
        filtered = filtered.filter(d => d.sede === filters.sede);
      }

      if (filters.fechaDesde) {
        filtered = filtered.filter(d => new Date(d.fecha) >= new Date(filters.fechaDesde));
      }

      if (filters.fechaHasta) {
        filtered = filtered.filter(d => new Date(d.fecha) <= new Date(filters.fechaHasta));
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(d =>
          d.tipo.toLowerCase().includes(searchLower) ||
          d.descripcion.toLowerCase().includes(searchLower) ||
          d.ubicacion.toLowerCase().includes(searchLower)
        );
      }

      setFilteredDenuncias(filtered);
    }
  }, [denuncias, filters]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const getEstadoBadgeClass = (estado) => {
    switch (estado) {
      case 'pendiente': return 'status-badge pendiente';
      case 'en_proceso': return 'status-badge en-proceso';
      case 'resuelta': return 'status-badge resuelta';
      default: return 'status-badge';
    }
  };

  const handleManageDenuncia = async (denunciaId) => {
    const denuncia = await getDenunciaById(denunciaId);
    if (denuncia) {
      setSelectedDenuncia(denuncia);
      setNewEstado(denuncia.estado);
      setNewComentario('');
      setShowManageModal(true);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedDenuncia || !newEstado) return;

    try {
      setUpdatingStatus(true);
      // Crear el payload con estado y comentario opcional
      const updateData = {
        estado: newEstado,
        ...(newComentario.trim() && { comentario: newComentario.trim() })
      };

      await updateEstado(selectedDenuncia.id, updateData);
      setShowManageModal(false);
      setSelectedDenuncia(null);

      // Refrescar las denuncias para obtener los datos actualizados
      // Esto se hará automáticamente por el useEffect cuando cambien las denuncias
    } catch (error) {
      alert('Error al actualizar el estado: ' + error.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'pendiente':
        return <AlertTriangle size={16} />;
      case 'en_proceso':
        return <Clock size={16} />;
      case 'resuelta':
        return <CheckCircle size={16} />;
      default:
        return <AlertTriangle size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando panel administrativo...</p>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Panel Administrativo</h1>
        <p>Bienvenido, {user.nombre}</p>
      </div>

      {/* Pestañas de navegación */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'denuncias' ? 'active' : ''}`}
          onClick={() => setActiveTab('denuncias')}
        >
          <Edit3 size={16} />
          Gestión de Denuncias
        </button>
        <button
          className={`admin-tab ${activeTab === 'estadisticas' ? 'active' : ''}`}
          onClick={() => setActiveTab('estadisticas')}
        >
          <BarChart3 size={16} />
          Estadísticas Detalladas
        </button>
      </div>

      {/* Estadísticas rápidas */}
      <div className="stats-overview">
        <div className="stat-card total">
          <div className="stat-icon">
            <Edit3 size={24} />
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

      {/* Contenido según la pestaña activa */}
      {activeTab === 'denuncias' && (
        <>
          {/* Filtros */}
          <div className="filters-section">
            <h2>Filtros y Búsqueda</h2>
            <div className="filters-grid">
              <div className="form-group">
                <label className="form-label">Buscar</label>
                <div className="search-input-container">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Buscar por tipo, descripción o ubicación..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Estado</label>
                <select
                  value={filters.estado}
                  onChange={(e) => handleFilterChange('estado', e.target.value)}
                  className="form-select"
                >
                  <option value="">Todos los estados</option>
                  {ESTADOS.map(estado => (
                    <option key={estado} value={estado}>
                      {estado.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Sede</label>
                <select
                  value={filters.sede}
                  onChange={(e) => handleFilterChange('sede', e.target.value)}
                  className="form-select"
                >
                  <option value="">Todas las sedes</option>
                  {SEDES.map(sede => (
                    <option key={sede} value={sede}>{sede}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Fecha Desde</label>
                <input
                  type="date"
                  value={filters.fechaDesde}
                  onChange={(e) => handleFilterChange('fechaDesde', e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Fecha Hasta</label>
                <input
                  type="date"
                  value={filters.fechaHasta}
                  onChange={(e) => handleFilterChange('fechaHasta', e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          {/* Lista de denuncias */}
          <div className="denuncias-admin-section">
            <h2>Denuncias ({filteredDenuncias.length})</h2>
            <div className="denuncias-admin-list">
              {filteredDenuncias.map((denuncia) => (
                <div key={denuncia.id} className="denuncia-admin-card">
                  <div className="denuncia-admin-header">
                    <div className="denuncia-admin-info">
                      <h3>Denuncia #{denuncia.id}</h3>
                      <p className="denuncia-admin-tipo">{denuncia.tipo}</p>
                    </div>
                    <div className={`status-badge ${getEstadoBadgeClass(denuncia.estado)}`}>
                      {getEstadoIcon(denuncia.estado)}
                      <span>{denuncia.estado.replace('_', ' ').toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="denuncia-admin-content">
                    <p className="denuncia-admin-descripcion">{denuncia.descripcion}</p>
                    <div className="denuncia-admin-details">
                      <span>📍 {denuncia.ubicacion}</span>
                      <span>📅 {denuncia.fecha}</span>
                      {denuncia.sede && <span>🏢 {denuncia.sede}</span>}
                    </div>
                  </div>

                  <div className="denuncia-admin-actions">
                    <Link
                      to={`/denuncia/${denuncia.id}`}
                      className="admin-action-button view"
                    >
                      <Eye size={16} />
                      Ver Detalles
                    </Link>
                    <button
                      className="admin-action-button edit"
                      onClick={() => handleManageDenuncia(denuncia.id)}
                    >
                      <Edit3 size={16} />
                      Gestionar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredDenuncias.length === 0 && (
              <div className="empty-state">
                <p>No se encontraron denuncias con los filtros aplicados.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Pestaña de Estadísticas Detalladas */}
      {activeTab === 'estadisticas' && (
        <div className="estadisticas-detalladas">
          <div className="estadisticas-header">
            <h2>Estadísticas Detalladas</h2>
            <p>Análisis completo del sistema de denuncias</p>
          </div>

          {/* Gráfico de distribución por estado */}
          <div className="estadistica-card">
            <h3>Distribución por Estado</h3>
            <div className="estado-chart">
              <div className="chart-item">
                <div className="chart-header">
                  <div className="chart-label">
                    <AlertTriangle size={16} style={{color: '#f59e0b'}} />
                    Pendientes
                  </div>
                  <div className="chart-value">{estadisticas.pendientes}</div>
                </div>
                <div className="chart-bar-bg">
                  <div
                    className="chart-bar pendiente"
                    style={{
                      width: estadisticas.total > 0 ? `${(estadisticas.pendientes / estadisticas.total) * 100}%` : '0%'
                    }}
                  ></div>
                </div>
              </div>

              <div className="chart-item">
                <div className="chart-header">
                  <div className="chart-label">
                    <Clock size={16} style={{color: '#3b82f6'}} />
                    En Proceso
                  </div>
                  <div className="chart-value">{estadisticas.enProceso}</div>
                </div>
                <div className="chart-bar-bg">
                  <div
                    className="chart-bar en-proceso"
                    style={{
                      width: estadisticas.total > 0 ? `${(estadisticas.enProceso / estadisticas.total) * 100}%` : '0%'
                    }}
                  ></div>
                </div>
              </div>

              <div className="chart-item">
                <div className="chart-header">
                  <div className="chart-label">
                    <CheckCircle size={16} style={{color: '#10b981'}} />
                    Resueltas
                  </div>
                  <div className="chart-value">{estadisticas.resueltas}</div>
                </div>
                <div className="chart-bar-bg">
                  <div
                    className="chart-bar resuelta"
                    style={{
                      width: estadisticas.total > 0 ? `${(estadisticas.resueltas / estadisticas.total) * 100}%` : '0%'
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Métricas adicionales */}
          <div className="metricas-grid">
            <div className="estadistica-card">
              <h3>Resumen General</h3>
              <div className="metricas-list">
                <div className="metrica-item">
                  <span className="metrica-label">Tasa de Resolución:</span>
                  <span className="metrica-value">
                    {estadisticas.total > 0 ? Math.round((estadisticas.resueltas / estadisticas.total) * 100) : 0}%
                  </span>
                </div>
                <div className="metrica-item">
                  <span className="metrica-label">Denuncias Activas:</span>
                  <span className="metrica-value">
                    {estadisticas.pendientes + estadisticas.enProceso}
                  </span>
                </div>
                <div className="metrica-item">
                  <span className="metrica-label">Promedio por Estado:</span>
                  <span className="metrica-value">
                    {ESTADOS.length > 0 ? Math.round(estadisticas.total / ESTADOS.length) : 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="estadistica-card">
              <h3>Actividad Reciente</h3>
              <div className="actividad-list">
                <div className="actividad-item">
                  <TrendingUp size={16} />
                  <span>Total de denuncias en el sistema</span>
                </div>
                <div className="actividad-item">
                  <Calendar size={16} />
                  <span>Última actualización: Hoy</span>
                </div>
                <div className="actividad-item">
                  <User size={16} />
                  <span>Usuarios activos en el sistema</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="filters-section">
        <h2>Filtros y Búsqueda</h2>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Buscar</label>
            <div className="search-input-container">
              <Search size={16} />
              <input
                type="text"
                placeholder="Buscar por tipo, descripción o ubicación..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Estado</label>
            <select
              value={filters.estado}
              onChange={(e) => handleFilterChange('estado', e.target.value)}
              className="form-select"
            >
              <option value="">Todos los estados</option>
              {ESTADOS.map(estado => (
                <option key={estado} value={estado}>
                  {estado.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Sede</label>
            <select
              value={filters.sede}
              onChange={(e) => handleFilterChange('sede', e.target.value)}
              className="form-select"
            >
              <option value="">Todas las sedes</option>
              {SEDES.map(sede => (
                <option key={sede} value={sede}>{sede}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Fecha Desde</label>
            <input
              type="date"
              value={filters.fechaDesde}
              onChange={(e) => handleFilterChange('fechaDesde', e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fecha Hasta</label>
            <input
              type="date"
              value={filters.fechaHasta}
              onChange={(e) => handleFilterChange('fechaHasta', e.target.value)}
              className="form-input"
            />
          </div>
        </div>
      </div>

      {/* Lista de denuncias */}
      <div className="denuncias-admin-section">
        <h2>Denuncias ({filteredDenuncias.length})</h2>
        <div className="denuncias-admin-list">
          {filteredDenuncias.map((denuncia) => (
            <div key={denuncia.id} className="denuncia-admin-card">
              <div className="denuncia-admin-header">
                <div className="denuncia-admin-info">
                  <h3>Denuncia #{denuncia.id}</h3>
                  <p className="denuncia-admin-tipo">{denuncia.tipo}</p>
                </div>
                <div className={`status-badge ${getEstadoBadgeClass(denuncia.estado)}`}>
                  {denuncia.estado.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div className="denuncia-admin-content">
                <p className="denuncia-admin-descripcion">{denuncia.descripcion}</p>
                <div className="denuncia-admin-details">
                  <span>📍 {denuncia.ubicacion}</span>
                  <span>📅 {denuncia.fecha}</span>
                  {denuncia.sede && <span>🏢 {denuncia.sede}</span>}
                </div>
              </div>

              <div className="denuncia-admin-actions">
                <Link
                  to={`/denuncia/${denuncia.id}`}
                  className="admin-action-button view"
                >
                  <Eye size={16} />
                  Ver Detalles
                </Link>
                <button className="admin-action-button edit">
                  <Edit3 size={16} />
                  Gestionar
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDenuncias.length === 0 && (
          <div className="empty-state">
            <p>No se encontraron denuncias con los filtros aplicados.</p>
          </div>
        )}
      </div>

      {/* Modal de Gestión de Denuncia */}
      {showManageModal && selectedDenuncia && (
        <div className="modal-backdrop" onClick={() => setShowManageModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Gestionar Denuncia #{selectedDenuncia.id}</h3>
              <button
                className="modal-close"
                onClick={() => setShowManageModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Información de la denuncia */}
              <div className="denuncia-info-section">
                <h4>Información de la Denuncia</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Tipo:</label>
                    <span>{selectedDenuncia.tipo}</span>
                  </div>
                  <div className="info-item">
                    <label>Estado Actual:</label>
                    <span className={`status-badge ${getEstadoBadgeClass(selectedDenuncia.estado)}`}>
                      {getEstadoIcon(selectedDenuncia.estado)}
                      {selectedDenuncia.estado.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Fecha:</label>
                    <span>{selectedDenuncia.fecha}</span>
                  </div>
                  <div className="info-item">
                    <label>Ubicación:</label>
                    <span>{selectedDenuncia.ubicacion}</span>
                  </div>
                </div>
                <div className="denuncia-description">
                  <label>Descripción:</label>
                  <p>{selectedDenuncia.descripcion}</p>
                </div>
              </div>

              {/* Seguimiento actual */}
              {selectedDenuncia.seguimientos && selectedDenuncia.seguimientos.length > 0 && (
                <div className="seguimiento-section">
                  <h4>Historial de Seguimiento</h4>
                  <div className="seguimiento-list-modal">
                    {selectedDenuncia.seguimientos.map((seguimiento, index) => (
                      <div key={seguimiento.id} className="seguimiento-item-modal">
                        <div className="seguimiento-header-modal">
                          <div className="seguimiento-autor">
                            <User size={14} />
                            <span>{seguimiento.autoridad}</span>
                          </div>
                          <div className="seguimiento-fecha">
                            <Calendar size={14} />
                            <span>{seguimiento.fecha}</span>
                          </div>
                        </div>
                        <div className="seguimiento-comentario">
                          {seguimiento.comentario}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Formulario de gestión */}
              <div className="gestion-form">
                <h4>Actualizar Estado</h4>
                <div className="form-group">
                  <label className="form-label">Nuevo Estado</label>
                  <select
                    value={newEstado}
                    onChange={(e) => setNewEstado(e.target.value)}
                    className="form-select"
                    disabled={updatingStatus}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="resuelta">Resuelta</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Comentario (opcional)</label>
                  <textarea
                    value={newComentario}
                    onChange={(e) => setNewComentario(e.target.value)}
                    className="form-textarea"
                    placeholder="Agregar un comentario sobre la actualización..."
                    rows="3"
                    disabled={updatingStatus}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-secondary"
                onClick={() => setShowManageModal(false)}
                disabled={updatingStatus}
              >
                Cancelar
              </button>
              <button
                className="btn-primary"
                onClick={handleUpdateStatus}
                disabled={updatingStatus || !newEstado}
              >
                {updatingStatus ? 'Actualizando...' : 'Actualizar Estado'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
