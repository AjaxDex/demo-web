import { Clock, User } from 'lucide-react';

const SeguimientoItem = ({ seguimiento, isLast }) => {
  const formatFecha = (fechaStr) => {
    if (!fechaStr) return '';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`seguimiento-item ${isLast ? 'last' : ''}`}>
      <div className="seguimiento-line"></div>
      <div className="seguimiento-content">
        <div className="seguimiento-header">
          <div className="seguimiento-autor">
            <User style={{ width: '1rem', height: '1rem' }} />
            <span className="seguimiento-autor-name">{seguimiento.autoridad}</span>
          </div>
          <div className="seguimiento-fecha">
            <Clock style={{ width: '0.875rem', height: '0.875rem' }} />
            <span>{formatFecha(seguimiento.fecha)}</span>
          </div>
        </div>
        <p className="seguimiento-comentario">{seguimiento.comentario}</p>
      </div>
    </div>
  );
};

export default SeguimientoItem;

