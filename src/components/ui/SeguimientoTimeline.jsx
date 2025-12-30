import SeguimientoItem from './SeguimientoItem';

const SeguimientoTimeline = ({ seguimientos }) => {
  if (!seguimientos || seguimientos.length === 0) {
    return (
      <div className="seguimiento-empty">
        <p>No hay seguimientos registrados aún.</p>
        <p className="seguimiento-empty-subtitle">Las actualizaciones aparecerán aquí cuando las autoridades respondan.</p>
      </div>
    );
  }

  // Ordenar seguimientos por fecha (más antiguo primero para mostrar cronológicamente)
  const seguimientosOrdenados = [...seguimientos].sort((a, b) => {
    return new Date(a.fecha) - new Date(b.fecha);
  });

  return (
    <div className="seguimiento-timeline">
      <h3 className="seguimiento-timeline-title">Historial de Seguimiento</h3>
      <div className="seguimiento-list">
        {seguimientosOrdenados.map((seguimiento, index) => (
          <SeguimientoItem 
            key={seguimiento.id} 
            seguimiento={seguimiento}
            isLast={index === seguimientosOrdenados.length - 1}
          />
        ))}
      </div>
    </div>
  );
};

export default SeguimientoTimeline;

