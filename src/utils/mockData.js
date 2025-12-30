export const denunciasIniciales = [
  {
    id: 1,
    usuario_id: 2, // usuario1
    tipo: 'Infraestructura Vial',
    descripcion: 'Bache grande en Av. Sol que está causando problemas de tráfico y posibles daños a vehículos',
    estado: 'pendiente',
    fecha: '2025-10-05',
    ubicacion: 'Av. Sol, Cusco',
    sede: 'Cusco',
    seguimientos: [
      {
        id: 1,
        id_denuncia: 1,
        autoridad: 'Departamento de Obras Públicas',
        comentario: 'Denuncia recibida y registrada en el sistema. Se asignará cuadrilla para evaluación.',
        fecha: '2025-10-05 10:30:00'
      }
    ]
  },
  {
    id: 2,
    usuario_id: 2, // usuario1
    tipo: 'Residuos Sólidos',
    descripcion: 'Basura acumulada en esquina sin recoger por más de una semana',
    estado: 'en_proceso',
    fecha: '2025-10-04',
    ubicacion: 'Esquina Jr. Arequipa y Av. Ejército',
    sede: 'Cusco',
    seguimientos: [
      {
        id: 2,
        id_denuncia: 2,
        autoridad: 'Servicio de Limpieza Pública',
        comentario: 'Cuadrilla asignada para recolección mañana temprano',
        fecha: '2025-10-04 14:20:00'
      },
      {
        id: 3,
        id_denuncia: 2,
        autoridad: 'Servicio de Limpieza Pública',
        comentario: 'Basura recogida exitosamente. Se programará recolección regular en esta zona.',
        fecha: '2025-10-05 08:15:00'
      },
      {
        id: 4,
        id_denuncia: 2,
        autoridad: 'Servicio de Limpieza Pública',
        comentario: 'Denuncia en proceso de verificación final. Se confirmará estado resuelto después de inspección.',
        fecha: '2025-10-05 16:45:00'
      }
    ]
  },
  {
    id: 3,
    usuario_id: 3, // usuario2
    tipo: 'Señalización',
    descripcion: 'Semáforo dañado en cruce principal, no funciona la luz roja',
    estado: 'resuelta',
    fecha: '2025-10-03',
    ubicacion: 'Intersección Av. El Sol y Jr. Mantas',
    sede: 'Arequipa',
    seguimientos: [
      {
        id: 5,
        id_denuncia: 3,
        autoridad: 'Departamento de Tránsito',
        comentario: 'Denuncia recibida. Se asignará técnico para revisión.',
        fecha: '2025-10-03 11:00:00'
      },
      {
        id: 6,
        id_denuncia: 3,
        autoridad: 'Departamento de Tránsito',
        comentario: 'Técnico enviado a ubicación. Evaluando daños y repuestos necesarios.',
        fecha: '2025-10-03 15:30:00'
      },
      {
        id: 7,
        id_denuncia: 3,
        autoridad: 'Departamento de Tránsito',
        comentario: 'Semáforo reparado exitosamente. Todas las luces funcionando correctamente. Denuncia resuelta.',
        fecha: '2025-10-04 09:20:00'
      }
    ]
  },
  {
    id: 4,
    usuario_id: 1, // admin puede ver todas
    tipo: 'Iluminación Pública',
    descripcion: 'Poste de luz roto en plaza principal, zona oscura por las noches',
    estado: 'pendiente',
    fecha: '2025-10-06',
    ubicacion: 'Plaza Mayor, Cusco',
    sede: 'Cusco',
    seguimientos: []
  }
];