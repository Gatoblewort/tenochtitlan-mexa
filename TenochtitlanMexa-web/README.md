# ☀️ TenochtitlanMexa (web)

**FPS multijugador pixelart con raíces mexicas, en el navegador.**
Motor raycaster estilo Doom/Wolfenstein. 2 a 8 jugadores por partida
(con NPCs conquistadores y jefe final). PWA: funciona en Windows y móvil.

Antes se llamaba Aztec War / Guerreros de Tenochtitlan; ahora es
**TenochtitlanMexa**, igual que la versión de escritorio en C/SDL2.

## Arranque rápido

```bash
npm install
node server.js
# http://localhost:3000
```

- **Sin `DATABASE_URL`**: modo memoria — botón "Jugar como invitado" y
  cuentas efímeras. Ideal para desplegar gratis.
- **Con `DATABASE_URL`** (PostgreSQL): cuentas, skins y ranking permanentes;
  el esquema (`db/schema.sql`) se aplica solo al arrancar.
- `JWT_SECRET`: define uno propio en producción (si falta, usa uno de
  desarrollo y avisa en el log). `PORT` lo inyecta el host.

## Despliegue en la nube

Ver **[GUIA-DESPLIEGUE.md](GUIA-DESPLIEGUE.md)**. Recomendado: Render free
con el `render.yaml` incluido (WebSockets sí; duerme a los 15 min sin uso).
También trae `railway.json`/`nixpacks.toml` y `Procfile`.

## Controles

| Acción | Teclado | Móvil |
|--------|---------|-------|
| Moverse | WASD | Joystick izquierdo |
| Girar | ← → / Mouse | Deslizar pantalla derecha |
| Disparar | Click / Espacio / F / Ctrl | Botón 🔥 |
| Cambiar arma | Q | Botón 🗡️ |
| Chat | T | — |

## Estructura

```
server.js          Servidor + Socket.io + matchmaking + salas
config.js          JWT_SECRET compartido
routes/            auth (registro/login/invitado/perfil/skins), game, ranking
db/schema.sql      Tablas PostgreSQL
db/memory-pool.js  Pool en memoria cuando no hay DATABASE_URL
public/            Lobby (index.html), juego (game.html), JS del cliente
render.yaml        Blueprint de Render (free)
railway.json       Config de Railway
```

## Armas y guerreros

Macuahuitl (15, muy rápida) · Atlatl (25, media) · Arco (40, lenta).
8 guerreros desbloqueables con monedas: Guerrero Azteca, Caballero Jaguar,
Caballero Águila, Sacerdote Guerrero, Guerrero de Tláloc, Serpiente
Emplumada, Señor del Inframundo e Hijo del Sol.
