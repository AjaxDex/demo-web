# Backend - Denuncia Ciudadana

## Iniciar el servidor

```bash
npm start
```

El servidor se ejecutará en `http://localhost:3001`

## Reiniciar la base de datos

Si necesitas reiniciar la base de datos desde cero:

1. Detén el servidor (Ctrl+C)
2. Elimina el archivo `database/denuncias.db`
3. Inicia el servidor nuevamente: `npm start`

La base de datos se creará automáticamente con los datos iniciales del schema.

## Actualizar denuncias existentes

Si la base de datos ya existe pero quieres actualizar el estado de una denuncia:

```bash
node update-database.js
```

Este script actualizará la denuncia del semáforo a estado 'resuelta' si aún no lo está.



