# TenochtitlanMexa (web) — Guía de despliegue

Juego FPS multijugador en el navegador: Node + Express + Socket.io.
Corre **sin base de datos** (modo memoria: jugar como invitado o con cuentas
efímeras que se reinician cuando el servidor reinicia). Si defines
`DATABASE_URL` de un PostgreSQL, las cuentas/ranking se vuelven permanentes.

## Recomendación: Render (gratis)

- Plan free sin tarjeta, soporta WebSockets (Socket.io).
- **Ojo:** el servicio gratuito se duerme tras 15 minutos sin visitas y la
  primera visita tarda ~1 minuto en despertar. Mientras hay gente jugando, no
  se duerme.
- Alternativa siempre encendida: Railway Hobby (~US$5/mes, ya tenías cuenta
  ahí) o Render Starter (US$7/mes). Fly.io/Koyeb piden tarjeta y sus planes
  gratuitos ya casi no aceptan cuentas nuevas.

## Paso 1 — Sube el código a tu GitHub

1. Descomprime `TenochtitlanMexa-web.zip`.
2. En github.com crea un repositorio nuevo, por ejemplo `tenochtitlan-mexa`
   (puede ser público o privado).
3. Sube **el contenido** de la carpeta (no la carpeta zip): `server.js`,
   `package.json`, `render.yaml`, `public/`, `routes/`, `db/`, etc.
   - Desde la web de GitHub: "uploading an existing file" y arrastra todo.
   - O con git: `git init`, `git add .`, `git commit -m "TenochtitlanMexa"`,
     `git branch -M main`, `git remote add origin <url-de-tu-repo>`,
     `git push -u origin main`.
   - No subas `node_modules/` (el `.gitignore` ya lo excluye).

## Paso 2 — Despliega en Render (gratis, ~5 minutos)

1. Entra a **render.com** y crea tu cuenta (puedes entrar con GitHub).
2. **New +** → **Blueprint** → conecta tu GitHub y elige el repo
   `tenochtitlan-mexa`. Render lee el `render.yaml` incluido y crea el
   servicio solo (plan free, `npm install`, `node server.js`, y genera el
   `JWT_SECRET` automáticamente).
   - Si prefieres manual: **New +** → **Web Service** → tu repo →
     Runtime: Node · Build Command: `npm install` ·
     Start Command: `node server.js` · Plan: **Free**.
3. En **Environment** verifica/ agrega:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = un texto largo y aleatorio (con Blueprint se genera solo)
   - `DATABASE_URL` = **no la pongas** por ahora (modo memoria).
   - No definas `PORT`: Render lo inyecta y el servidor ya lo lee.
4. **Deploy**. Cuando termine te da una URL tipo
   `https://tenochtitlan-mexa.onrender.com`. Ábrela, dale
   **"Jugar como invitado"** y a la batalla. Comparte ese enlace: quien entre
   cae a la misma sala (hasta 8 jugadores).

> La primera visita tras 15+ min sin uso tarda ~1 minuto (el plan free
> duerme). Avísale a tus amigos que esperen a que cargue.

## Paso 3 (opcional) — Cuentas permanentes con PostgreSQL

Sin base de datos, cuentas y ranking viven en memoria y se borran al
reiniciar/dormir el servicio. Para que persistan:

1. Crea un PostgreSQL gratis (ej. Neon o Supabase; el Postgres free de Render
   caduca a los 30 días, por eso mejor externo).
2. Copia su cadena de conexión y agrégala en Render → Environment como
   `DATABASE_URL`.
3. Redeploy: el servidor crea las tablas solo con `db/schema.sql`.

## Alternativa: Railway (donde estaba antes)

Tu despliegue anterior (`aztecamultijugador-production.up.railway.app`) está
apagado. Si quieres volver ahí: railway.com → tu proyecto (o uno nuevo) →
**Deploy from GitHub repo** → elige el repo; el `railway.json`/`nixpacks.toml`
incluidos ya traen el comando de arranque. Agrega `JWT_SECRET` (y
`DATABASE_URL` si agregas el plugin de Postgres). El plan gratuito de Railway
se duerme tras 5–10 min sin tráfico y tiene crédito mensual limitado; Hobby
(~US$5/mes) queda siempre encendido.

## Correr local (tu PC o laptop Linux)

```bash
npm install
node server.js
# abre http://localhost:3000
```

Sin variables corre en modo memoria en el puerto 3000 (o el de `PORT`).
