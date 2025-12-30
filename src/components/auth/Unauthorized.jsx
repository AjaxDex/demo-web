import { AlertTriangle } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="unauthorized-container">
      <div className="unauthorized-card">
        <AlertTriangle size={64} className="unauthorized-icon" />
        <h1 className="unauthorized-title">Acceso Denegado</h1>
        <p className="unauthorized-message">
          No tienes permisos para acceder a esta página.
        </p>
        <button
          onClick={() => window.history.back()}
          className="unauthorized-button"
        >
          Volver
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
