import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { denunciasAPI, estadisticasAPI } from '../services/api';

export const useComplaints = () => {
  const { user, isAdmin } = useAuth();
  const [denuncias, setDenuncias] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    pendientes: 0,
    enProceso: 0,
    resueltas: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar denuncias al montar el componente
  useEffect(() => {
    if (user) {
      loadDenuncias();
      loadEstadisticas();
    }
  }, [user]);

  const loadDenuncias = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await denunciasAPI.getAll();

      // Transformar datos del backend al formato del frontend
      let transformedData = data.map(denuncia => ({
        ...denuncia,
        usuario_id: denuncia.id_usuario || denuncia.usuario_id, // Asegurar compatibilidad
        ubicacion: denuncia.ubicacion || (denuncia.latitud && denuncia.longitud
          ? `Lat: ${denuncia.latitud.toFixed(6)}, Lon: ${denuncia.longitud.toFixed(6)}`
          : 'Ubicación no especificada'),
        fecha: denuncia.fecha ? denuncia.fecha.split('T')[0] : denuncia.fecha
      }));

      // Filtrar denuncias según el rol del usuario
      if (!isAdmin()) {
        // Usuario normal solo ve sus propias denuncias
        transformedData = transformedData.filter(denuncia => denuncia.usuario_id === user.id);
      }

      setDenuncias(transformedData);
    } catch (err) {
      console.error('Error al cargar denuncias:', err);
      setError('Error al cargar denuncias. Verifica que el servidor esté corriendo.');
      setDenuncias([]);
    } finally {
      setLoading(false);
    }
  };

  const loadEstadisticas = async () => {
    try {
      let stats = await estadisticasAPI.get();

      // Si no es admin, calcular estadísticas solo de sus denuncias
      if (!isAdmin()) {
        const userDenuncias = denuncias.filter(d => d.usuario_id === user.id);
        stats = {
          total: userDenuncias.length,
          pendientes: userDenuncias.filter(d => d.estado === 'pendiente').length,
          enProceso: userDenuncias.filter(d => d.estado === 'en_proceso').length,
          resueltas: userDenuncias.filter(d => d.estado === 'resuelta').length
        };
      }

      setEstadisticas(stats);
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
      // Fallback: calcular estadísticas locales si falla la API
      const userDenuncias = denuncias.filter(d => d.usuario_id === user.id);
      const localStats = {
        total: userDenuncias.length,
        pendientes: userDenuncias.filter(d => d.estado === 'pendiente').length,
        enProceso: userDenuncias.filter(d => d.estado === 'en_proceso').length,
        resueltas: userDenuncias.filter(d => d.estado === 'resuelta').length
      };
      setEstadisticas(localStats);
    }
  };

  const handleSubmit = async (formData) => {
    if (!formData.tipoIncidencia || !formData.descripcion || !formData.ubicacion) {
      alert('Por favor complete todos los campos');
      return;
    }

    try {
      // Transformar datos para el backend
      const denunciaData = {
        tipo: formData.tipoIncidencia, // El backend espera 'tipo'
        descripcion: formData.descripcion,
        ubicacion: formData.ubicacion,
        latitud: formData.latitud || -13.5170, // Coordenadas por defecto de Cusco
        longitud: formData.longitud || -71.9785
      };

      const nuevaDenunciaRaw = await denunciasAPI.create(denunciaData);

      // Transformar la respuesta al formato del frontend
      const nuevaDenuncia = {
        ...nuevaDenunciaRaw,
        usuario_id: user.id,
        ubicacion: nuevaDenunciaRaw.ubicacion || (nuevaDenunciaRaw.latitud && nuevaDenunciaRaw.longitud
          ? `Lat: ${nuevaDenunciaRaw.latitud.toFixed(6)}, Lon: ${nuevaDenunciaRaw.longitud.toFixed(6)}`
          : 'Ubicación no especificada'),
        fecha: nuevaDenunciaRaw.fecha ? nuevaDenunciaRaw.fecha.split('T')[0] : nuevaDenunciaRaw.fecha
      };

      // Agregar la nueva denuncia al inicio de la lista
      setDenuncias([nuevaDenuncia, ...denuncias]);
      // Actualizar estadísticas
      await loadEstadisticas();
      return nuevaDenuncia;
    } catch (err) {
      console.error('Error al crear denuncia:', err);
      alert('Error al crear la denuncia. Por favor intenta de nuevo.');
      throw err;
    }
  };

  const getDenunciaById = async (id) => {
    if (!id) return null;

    // Primero buscar en el estado local
    const idNum = typeof id === 'string' ? parseInt(id, 10) : id;
    const denunciaLocal = denuncias.find(denuncia => denuncia.id === idNum);

    if (denunciaLocal) {
      return denunciaLocal;
    }

    // Si no está en el estado local, buscarlo en la API
    try {
      const denuncia = await denunciasAPI.getById(idNum);

      // Transformar datos del backend al formato del frontend
      const transformedDenuncia = {
        ...denuncia,
        usuario_id: denuncia.id_usuario || denuncia.usuario_id,
        ubicacion: denuncia.ubicacion || (denuncia.latitud && denuncia.longitud
          ? `Lat: ${denuncia.latitud.toFixed(6)}, Lon: ${denuncia.longitud.toFixed(6)}`
          : 'Ubicación no especificada'),
        fecha: denuncia.fecha ? denuncia.fecha.split('T')[0] : denuncia.fecha
      };

      // Verificar permisos: usuarios normales solo pueden ver sus denuncias
      if (!isAdmin() && transformedDenuncia.usuario_id !== user.id) {
        throw new Error('No tienes permisos para ver esta denuncia');
      }

      return transformedDenuncia;
    } catch (err) {
      console.error('Error al obtener denuncia:', err);
      return null;
    }
  };

  const updateEstado = async (id, estadoOrData) => {
    if (!isAdmin()) {
      throw new Error('Solo los administradores pueden cambiar el estado');
    }

    try {
      let payload;

      // Si es un string, es solo el estado
      if (typeof estadoOrData === 'string') {
        payload = { estado: estadoOrData };
      } else {
        // Si es un objeto, contiene estado y posiblemente comentario
        payload = estadoOrData;
      }

      const updatedDenunciaRaw = await denunciasAPI.updateEstado(id, payload);

      // Transformar la respuesta al formato del frontend
      const updatedDenuncia = {
        ...updatedDenunciaRaw,
        usuario_id: updatedDenunciaRaw.id_usuario || updatedDenunciaRaw.usuario_id,
        ubicacion: updatedDenunciaRaw.ubicacion || (updatedDenunciaRaw.latitud && updatedDenunciaRaw.longitud
          ? `Lat: ${updatedDenunciaRaw.latitud.toFixed(6)}, Lon: ${updatedDenunciaRaw.longitud.toFixed(6)}`
          : 'Ubicación no especificada'),
        fecha: updatedDenunciaRaw.fecha ? updatedDenunciaRaw.fecha.split('T')[0] : updatedDenunciaRaw.fecha
      };

      // Actualizar la denuncia en el estado local
      setDenuncias(denuncias.map(d =>
        d.id === id ? updatedDenuncia : d
      ));
      // Actualizar estadísticas
      await loadEstadisticas();
      return updatedDenuncia;
    } catch (err) {
      console.error('Error al actualizar estado:', err);
      throw err;
    }
  };

  return {
    denuncias,
    handleSubmit,
    estadisticas,
    getDenunciaById,
    updateEstado,
    loading,
    error,
    refreshDenuncias: loadDenuncias,
    isAdmin: isAdmin()
  };
};