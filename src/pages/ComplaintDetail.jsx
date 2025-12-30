import { ArrowLeft, MapPin, Calendar, Tag } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import SeguimientoTimeline from '../components/ui/SeguimientoTimeline';

const ComplaintDetail = ({ denuncia, onBack }) => {
  if (!denuncia) {
    return (
      <div className="complaint-detail-error">
        <p>Denuncia no encontrada</p>
        <button onClick={onBack} className="back-button">
          <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
          Volver
        </button>
      </div>
    );
  }

  const formatFecha = (fechaStr) => {
    if (!fechaStr) return '';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="complaint-detail">
      <button onClick={onBack} className="back-button">
        <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
        Volver a Mis Denuncias
      </button>

      <div className="complaint-detail-header">
        <div className="complaint-detail-status">
          <StatusBadge estado={denuncia.estado} />
        </div>
        <h1 className="complaint-detail-title">{denuncia.tipo}</h1>
      </div>

      <div className="complaint-detail-info">
        <div className="complaint-info-item">
          <Calendar style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
          <div>
            <span className="complaint-info-label">Fecha de denuncia:</span>
            <span className="complaint-info-value">{formatFecha(denuncia.fecha)}</span>
          </div>
        </div>

        {denuncia.ubicacion && (
          <div className="complaint-info-item">
            <MapPin style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
            <div>
              <span className="complaint-info-label">Ubicación:</span>
              <span className="complaint-info-value">{denuncia.ubicacion}</span>
            </div>
          </div>
        )}

        <div className="complaint-info-item">
          <Tag style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
          <div>
            <span className="complaint-info-label">Tipo de incidencia:</span>
            <span className="complaint-info-value">{denuncia.tipo}</span>
          </div>
        </div>
      </div>

      <div className="complaint-detail-description">
        <h2 className="complaint-section-title">Descripción</h2>
        <p className="complaint-description-text">{denuncia.descripcion}</p>
      </div>

      <div className="complaint-detail-seguimiento">
        <SeguimientoTimeline seguimientos={denuncia.seguimientos || []} />
      </div>
    </div>
  );
};

export default ComplaintDetail;

