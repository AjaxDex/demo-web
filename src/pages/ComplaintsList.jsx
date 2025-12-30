import DenunciaCard from '../components/ui/DenunciaCard';

const ComplaintsList = ({ denuncias, onViewDetails, loading, error }) => {
  console.log('🔍 DENUNCIAS RECIBIDAS:', denuncias); // ← DEBUG
  
  if (loading) {
    return (
      <div className="denuncias-list">
        <h2 className="denuncias-title">Mis Denuncias</h2>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Cargando denuncias...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="denuncias-list">
        <h2 className="denuncias-title">Mis Denuncias</h2>
        <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>
          <p>{error}</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: '#6b7280' }}>
            Asegúrate de que el servidor backend esté corriendo en http://localhost:3001
          </p>
        </div>
      </div>
    );
  }
  
  if (!denuncias || !Array.isArray(denuncias) || denuncias.length === 0) {
    return (
      <div className="denuncias-list">
        <h2 className="denuncias-title">Mis Denuncias</h2>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>No hay denuncias disponibles</p>
        </div>
      </div>
    );
  }

  return (
    <div className="denuncias-list">
      <h2 className="denuncias-title">Mis Denuncias</h2>
      {denuncias.map((denuncia, index) => {
        console.log(`🔍 DENUNCIA ${index}:`, denuncia); // ← DEBUG
        if (!denuncia || !denuncia.id) {
          console.warn(`⚠️ DENUNCIA INVÁLIDA en índice ${index}:`, denuncia);
          return null;
        }
        return (
          <DenunciaCard 
            key={denuncia.id} 
            denuncia={denuncia} 
            onViewDetails={onViewDetails}
          />
        );
      })}
    </div>
  );
};

export default ComplaintsList;