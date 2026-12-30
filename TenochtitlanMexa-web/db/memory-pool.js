// ─── Pool en memoria (sin PostgreSQL) ────────────────────────────────────────
// Implementa la interfaz mínima pool.query(sql, params) que usan server.js y
// routes/*.js, para poder desplegar gratis sin DATABASE_URL.
// Los datos viven en RAM: cuentas, skins y ranking se reinician al reiniciar
// el servidor. Si se define DATABASE_URL, server.js usa PostgreSQL real.
const { v4: uuidv4 } = require('uuid');

const SKINS = [
    ['guerrero_base',   'Guerrero Azteca',    'El guerrero clásico del pueblo del sol',        0,     1,  180, 130,  70,  80,  60,  30],
    ['jaguar',          'Caballero Jaguar',   'El guerrero más temido en batalla',           2500,    5,  140,  90,  50, 160, 120,  40],
    ['aguila',          'Caballero Águila',   'Veloz como el viento del cielo',              2500,    5,  200, 170, 120, 220, 200, 160],
    ['sacerdote',       'Sacerdote Guerrero', 'Portador de la magia del Quinto Sol',         5000,    8,  100,  60, 140,  60,  40,  80],
    ['tlaloc',          'Guerrero de Tláloc', 'Bendecido por el dios de la lluvia',          8000,   12,   60, 100, 180,  40,  80, 140],
    ['quetzalcoatl',    'Serpiente Emplumada','El avatar del dios creador',                 12000,   15,  220, 200,  40, 180, 160,  20],
    ['mictlantecuhtli', 'Señor del Inframundo','Regresa de Mictlán para sembrar el caos',    18000,   20,   60,  20,  20, 100,  20,  20],
    ['tonatiuh',        'Hijo del Sol',       'El guerrero del Quinto Sol en persona',      28000,   25,  240, 160,  20, 200, 100,   0],
].map((s, i) => ({
    id: i + 1, clave: s[0], nombre: s[1], descripcion: s[2],
    costo_monedas: s[3], nivel_requerido: s[4],
    color_r: s[5], color_g: s[6], color_b: s[7],
    color_armadura_r: s[8], color_armadura_g: s[9], color_armadura_b: s[10],
}));

function crearMemoryPool() {
    const jugadores = new Map();       // id -> jugador
    const jugadorSkins = new Map();    // jugador_id -> Set(clave)
    const partidas = [];
    const partidaJugadores = [];

    const publico = (j) => ({ ...j });
    const skinsDe = (id) => [...(jugadorSkins.get(id) || [])];
    const kd = (j) => j.muertes_total === 0 ? j.kills_total
        : Math.round((j.kills_total / j.muertes_total) * 100) / 100;

    async function query(sql, params = []) {
        const q = sql.replace(/\s+/g, ' ').trim();

        if (/^INSERT INTO jugadores \(nombre, email, contrasena\)/i.test(q)) {
            const [nombre, email, contrasena] = params;
            for (const j of jugadores.values()) {
                if (j.email === email) { const e = new Error('duplicate'); e.code = '23505'; e.detail = 'email'; throw e; }
                if (j.nombre === nombre) { const e = new Error('duplicate'); e.code = '23505'; e.detail = 'nombre'; throw e; }
            }
            const j = {
                id: uuidv4(), nombre, email, contrasena,
                nivel: 1, experiencia: 0, monedas: 0,
                kills_total: 0, muertes_total: 0,
                partidas_jugadas: 0, partidas_ganadas: 0,
                skin_activa: 'guerrero_base', creado_en: new Date().toISOString(),
            };
            jugadores.set(j.id, j);
            return { rows: [{ id: j.id, nombre: j.nombre, email: j.email, nivel: j.nivel, monedas: j.monedas, skin_activa: j.skin_activa }] };
        }

        if (/^INSERT INTO jugador_skins/i.test(q)) {
            const [jugadorId, clave] = params;
            if (!jugadorSkins.has(jugadorId)) jugadorSkins.set(jugadorId, new Set());
            jugadorSkins.get(jugadorId).add(clave);
            return { rows: [] };
        }

        if (/FROM jugadores j WHERE email=\$1/i.test(q)) {
            const j = [...jugadores.values()].find(x => x.email === params[0]);
            return { rows: j ? [{ ...publico(j), skins_desbloqueadas: skinsDe(j.id) }] : [] };
        }

        if (/FROM jugadores j WHERE j\.id=\$1/i.test(q)) {
            const j = jugadores.get(params[0]);
            if (!j) return { rows: [] };
            const { contrasena, ...resto } = publico(j);
            return { rows: [{ ...resto, skins: SKINS.filter(s => skinsDe(j.id).includes(s.clave)) }] };
        }

        if (/^SELECT 1 FROM jugador_skins/i.test(q)) {
            return { rows: skinsDe(params[0]).includes(params[1]) ? [{ '?column?': 1 }] : [] };
        }

        if (/^UPDATE jugadores SET skin_activa/i.test(q)) {
            const j = jugadores.get(params[1]);
            if (j) j.skin_activa = params[0];
            return { rows: [] };
        }

        if (/^SELECT \* FROM skins WHERE clave/i.test(q)) {
            return { rows: SKINS.filter(s => s.clave === params[0]) };
        }

        if (/^SELECT \* FROM skins ORDER BY/i.test(q)) {
            return { rows: [...SKINS].sort((a, b) => a.nivel_requerido - b.nivel_requerido || a.costo_monedas - b.costo_monedas) };
        }

        if (/^SELECT nivel, monedas FROM jugadores/i.test(q)) {
            const j = jugadores.get(params[0]);
            return { rows: j ? [{ nivel: j.nivel, monedas: j.monedas }] : [] };
        }

        if (/^UPDATE jugadores SET monedas=monedas-/i.test(q)) {
            const j = jugadores.get(params[1]);
            if (j) j.monedas -= params[0];
            return { rows: [] };
        }

        if (/FROM partida_jugadores pj/i.test(q)) {
            const rows = partidaJugadores
                .filter(p => p.jugador_id === params[0])
                .slice(-20).reverse()
                .map(p => {
                    const partida = partidas.find(x => x.id === p.partida_id) || {};
                    return { ...p, mapa: partida.mapa, creada_en: partida.creada_en, duracion_segundos: partida.duracion_segundos };
                });
            return { rows };
        }

        if (/FROM jugadores ORDER BY puntos/i.test(q)) {
            const rows = [...jugadores.values()]
                .map(j => ({
                    nombre: j.nombre, nivel: j.nivel, kills_total: j.kills_total,
                    muertes_total: j.muertes_total, partidas_jugadas: j.partidas_jugadas,
                    partidas_ganadas: j.partidas_ganadas, skin_activa: j.skin_activa,
                    kd_ratio: kd(j), puntos: j.kills_total * 10 + j.partidas_ganadas * 50,
                }))
                .sort((a, b) => b.puntos - a.puntos || b.kills_total - a.kills_total)
                .slice(0, 50);
            return { rows };
        }

        if (/FROM jugadores WHERE partidas_jugadas >= 3/i.test(q)) {
            const rows = [...jugadores.values()]
                .filter(j => j.partidas_jugadas >= 3)
                .map(j => ({
                    nombre: j.nombre, nivel: j.nivel, kills_total: j.kills_total,
                    muertes_total: j.muertes_total, skin_activa: j.skin_activa, kd_ratio: kd(j),
                }))
                .sort((a, b) => b.kd_ratio - a.kd_ratio)
                .slice(0, 50);
            return { rows };
        }

        if (/^INSERT INTO partidas /i.test(q)) {
            partidas.push({ id: params[0], mapa: params[1], estado: 'terminada', duracion_segundos: params[2], creada_en: new Date().toISOString() });
            return { rows: [] };
        }

        if (/^INSERT INTO partida_jugadores/i.test(q)) {
            partidaJugadores.push({
                partida_id: params[0], jugador_id: params[1], kills: params[2],
                muertes: params[3], monedas_ganadas: params[4],
                experiencia_ganada: params[5], posicion_final: params[6],
            });
            return { rows: [] };
        }

        if (/^UPDATE jugadores SET kills_total=/i.test(q)) {
            const j = jugadores.get(params[5]);
            if (j) {
                j.kills_total += params[0];
                j.muertes_total += params[1];
                j.monedas += params[2];
                j.experiencia += params[3];
                j.partidas_jugadas += 1;
                j.partidas_ganadas += params[4];
                j.nivel = Math.max(j.nivel, Math.floor(Math.sqrt(j.experiencia / 100)) + 1);
            }
            return { rows: [] };
        }

        console.warn('⚠️  MemoryPool: consulta no soportada:', q.slice(0, 80));
        return { rows: [] };
    }

    return { query, esMemoria: true, _jugadores: jugadores };
}

module.exports = { crearMemoryPool, SKINS };
