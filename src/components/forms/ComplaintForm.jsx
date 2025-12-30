import { useState, useRef } from 'react';
import { Upload, MapPin, X, Loader2, Trash2 } from 'lucide-react';
import { TIPOS_INCIDENCIA } from '../../utils/constants';
import { denunciasAPI } from '../../services/api'; // Usamos la API directa para manejar FormData

const ComplaintForm = ({ onSuccess }) => {
  // Estado del formulario
  const [formData, setFormData] = useState({
    descripcion: '',
    tipoIncidencia: '',
    ubicacion: '',
    latitud: '',
    longitud: ''
  });
  
  // Estado para la foto
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  
  // Estados de interfaz
  const [geoLoading, setGeoLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Referencia para el input de archivo oculto
  const fileInputRef = useRef(null);

  // --- LÓGICA DE FOTOS ---
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB límite
        alert('La imagen es demasiado pesada (Máx 5MB)');
        return;
      }
      setFotoFile(file);
      setFotoPreview(URL.createObjectURL(file));
    }
  };

  const handleRemovePhoto = (e) => {
    e.stopPropagation(); // Evitar abrir el selector de archivos
    setFotoFile(null);
    setFotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current.click();
  };

  // --- LÓGICA DE GEOLOCALIZACIÓN ---
  const defaultCoords = { lat: -13.517088, lng: -71.978535 }; // Centro en Cusco

  const getCoords = () => ({
    lat: Number(formData.latitud || defaultCoords.lat),
    lng: Number(formData.longitud || defaultCoords.lng)
  });

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      alert('La geolocalización no es soportada en este navegador.');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          latitud: latitude,
          longitud: longitude,
          ubicacion: prev.ubicacion || `Lat: ${latitude.toFixed(6)}, Lon: ${longitude.toFixed(6)}`
        }));
        setGeoLoading(false);
      },
      (error) => {
        console.error('Error al obtener la ubicación', error);
        alert('No se pudo obtener tu ubicación. Revisa los permisos del navegador.');
        setGeoLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleLocationClick = () => {
    if (!formData.latitud || !formData.longitud) {
      handleGeolocate();
    }
    setShowMap(true);
  };

  // --- ENVÍO DEL FORMULARIO ---
  const onSubmit = async () => {
    setErrorMsg('');
    
    // Validaciones básicas
    if (!formData.tipoIncidencia) return alert('Por favor selecciona un tipo de incidencia');
    if (!formData.descripcion) return alert('Por favor describe el problema');

    setIsSubmitting(true);

    try {
      // Usamos la API directa que soporta FormData (definida en api.js)
      // Mapeamos los datos para asegurar compatibilidad
      const datosEnvio = {
        tipoIncidencia: formData.tipoIncidencia,
        descripcion: formData.descripcion,
        latitud: formData.latitud || '',
        longitud: formData.longitud || ''
      };

      await denunciasAPI.create(datosEnvio, fotoFile);

      // Limpiar formulario tras éxito
      setFormData({ descripcion: '', tipoIncidencia: '', ubicacion: '', latitud: '', longitud: '' });
      setFotoFile(null);
      setFotoPreview(null);
      
      if (onSuccess) onSuccess('mis-denuncias'); 

    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || 'Error al enviar la denuncia');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="complaint-form">
      {/* Tipo de Incidencia */}
      <div className="form-group">
        <label className="form-label">Tipo de Incidencia</label>
        <select
          value={formData.tipoIncidencia}
          onChange={(e) => setFormData({ ...formData, tipoIncidencia: e.target.value })}
          className="form-select"
          disabled={isSubmitting}
        >
          <option value="">Seleccione una opción</option>
          {TIPOS_INCIDENCIA.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>
      </div>

      {/* Descripción */}
      <div className="form-group">
        <label className="form-label">Descripción del Problema</label>
        <textarea
          value={formData.descripcion}
          onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
          rows="4"
          className="form-textarea"
          placeholder="Describe el problema con el mayor detalle posible..."
          disabled={isSubmitting}
        />
      </div>

      {/* Fotografía (ACTUALIZADO CON PREVIEW Y FILE INPUT) */}
      <div className="form-group">
        <label className="form-label">Fotografía (opcional)</label>
        
        {/* Input oculto */}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          style={{ display: 'none' }} 
        />

        {/* Área visual */}
        <div 
          className="upload-area" 
          onClick={triggerFileUpload}
          style={{ 
            cursor: 'pointer', 
            position: 'relative', 
            overflow: 'hidden',
            backgroundImage: fotoPreview ? `url(${fotoPreview})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            height: fotoPreview ? '200px' : 'auto'
          }}
        >
          {fotoPreview ? (
            // Vista con foto seleccionada
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <button 
                onClick={handleRemovePhoto}
                className="location-button" // Reutilizamos estilo de botón pequeño
                style={{ background: 'white', color: 'red' }}
                title="Eliminar foto"
               >
                 <Trash2 size={18} /> Eliminar Foto
               </button>
            </div>
          ) : (
            // Vista por defecto
            <>
              <Upload className="upload-icon" />
              <p className="upload-text">Haz clic para agregar una foto</p>
              <p className="upload-subtext">PNG, JPG hasta 5MB</p>
            </>
          )}
        </div>
      </div>

      {/* Ubicación */}
      <div className="form-group">
        <label className="form-label">Ubicación</label>
        <div className="location-group">
          <input
            type="text"
            value={formData.ubicacion}
            onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
            className="form-input location-input"
            placeholder="Ej: Av. Sol 123, Cusco"
            disabled={isSubmitting}
          />
          <button
            onClick={handleLocationClick}
            className="location-button"
            disabled={geoLoading || isSubmitting}
            title="Obtener ubicación actual"
            type="button"
          >
            {geoLoading ? <Loader2 className="animate-spin" size={20} /> : <MapPin style={{ width: '1.25rem', height: '1.25rem' }} />}
          </button>
        </div>
        
        {(formData.latitud || formData.longitud) && (
          <small className="form-helper-text" style={{ color: 'green' }}>
            ✓ Coordenadas detectadas: {Number(formData.latitud).toFixed(6)}, {Number(formData.longitud).toFixed(6)}
          </small>
        )}
        
        <button type="button" className="map-open-button" onClick={() => setShowMap(true)}>
          Ver mapa
        </button>
      </div>

      {/* Mensaje de Error */}
      {errorMsg && (
        <div className="form-group" style={{ color: 'red', marginTop: '10px' }}>
          <small>{errorMsg}</small>
        </div>
      )}

      {/* Botón de Envío */}
      <button 
        onClick={onSubmit} 
        className="submit-button" 
        disabled={isSubmitting}
        style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
      >
        {isSubmitting ? 'Enviando...' : 'Enviar Denuncia'}
      </button>

      {/* MODAL DEL MAPA (Mantenido igual) */}
      {showMap && (
        <div className="map-modal-backdrop" onClick={() => setShowMap(false)}>
          <div className="map-modal" onClick={(e) => e.stopPropagation()}>
            <div className="map-modal-header">
              <h3>Ubicación en el mapa</h3>
              <button className="map-close-button" onClick={() => setShowMap(false)} aria-label="Cerrar mapa">
                <X size={18} />
              </button>
            </div>
            <div className="map-modal-body">
              <iframe
                title="Mapa de ubicación"
                src={`https://www.google.com/maps?q=${getCoords().lat},${getCoords().lng}&hl=es&z=16&output=embed`}
                allowFullScreen
                loading="lazy"
              />
            </div>
            <div className="map-modal-footer">
              <button className="location-button" onClick={handleGeolocate} disabled={geoLoading}>
                Actualizar con mi ubicación
              </button>
              <p className="form-helper-text">
                Si no ves tu posición exacta, permite el acceso a la ubicación en el navegador o escribe la dirección manualmente.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintForm;