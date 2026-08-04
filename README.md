# Óbito 🧟

El zombie que vive en tu escritorio.

<p align="center">
  <img src="docs/rayo.png" width="49%" alt="Un rayo cae sobre la tumba de Óbito">
  <img src="docs/salida.png" width="49%" alt="Óbito saliendo de la tierra">
</p>

## Correr

```
npm install
npm start
```

## Interacciones

| Acción | Qué hace Óbito |
|---|---|
| Nada (dejarlo tranquilo) | Camina, piensa, hace moonwalk, baila, dice frases, canta canciones sobre la muerte (17 temas reales), se le cae un brazo y vuelve a buscarlo, se tropieza (rigor mortis), visita su propia tumba a chequear que sigue muerto, larga olorcito de vez en cuando (que atrae a las moscas), y tiene una costillita a la vista |
| Click | Se asusta y sale corriendo |
| Doble click | Baila Thriller |
| Arrastrarlo | Patalea en el aire; al soltarlo cae desparramado y se rearma |
| Click en la tumba (mientras duerme) | Se despierta ofendido |
| Click derecho | Menú: que baile / que cante / a la tumba / salir |
| Medianoche (00:00) | Baila Thriller sí o sí — es la hora de los muertos |
| Cada hora en punto (5 min) | Recreo: marcha dando saltos con un cartel que va dando vuelta entre mensajes ("¡ARRIBA!", "¡A ESTIRAR!", "¡TOMÁ AGUA!"...) — hora de levantarse de la silla |

De día duerme más en su tumba; de noche está más activo.

## Plataformas

- **Windows** — funciona completo (acá nació).
- **macOS** — debería funcionar completo.
- **Linux** — se ve y anima, pero no se puede clickear ni arrastrar: Electron no
  soporta `forward` en `setIgnoreMouseEvents` en Linux, así que la ventana
  click-through no detecta el mouse sobre el zombie. Además la transparencia
  depende del compositor del escritorio.

## Arranque automático (Windows)

Si querés que arranque solo al iniciar sesión: `Win+R` → `shell:startup` y creá
ahí un acceso directo que apunte a `npm start` en la carpeta del proyecto (o a
`node_modules\.bin\electron.cmd .`). Para desactivarlo, borrá el acceso directo o
deshabilitalo desde el Administrador de tareas → Aplicaciones de inicio.

## Salir

Click derecho sobre Óbito → "✖ Chau, Óbito".

## Licencia

MIT.
