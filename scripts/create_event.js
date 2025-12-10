const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const API_BASE = process.env.API_BASE || 'http://localhost:3003/api';

async function main() {
  try {
    console.log('API base:', API_BASE);

    // 1) Register ONG
    const email = `ong+${Date.now()}@example.local`;
    const regRes = await fetch(`${API_BASE}/auth/register/ong`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Password123!', name: 'Org de Prueba' })
    });

    if (!regRes.ok) {
      const txt = await regRes.text();
      throw new Error(`Registro ONG falló: ${regRes.status} ${txt}`);
    }

    const regBody = await regRes.json();
    console.log('Registro ONG OK. User id:', regBody.user?.id);
    const token = regBody.access_token;

    // 2) Create project with user-provided data
    const start = new Date('2025-12-09T18:33:00Z');
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // +2 horas

    const projectPayload = {
      title: 'Limpieza en los olivos',
      description: 'limpiear los parques y veredas de los olivos',
      location: 'frente a real plaza',
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      volunteersNeeded: 28,
      category: 'Limpieza ambiental'
    };

    const projRes = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(projectPayload)
    });

    if (!projRes.ok) {
      const txt = await projRes.text();
      throw new Error(`Crear proyecto falló: ${projRes.status} ${txt}`);
    }

    const proj = await projRes.json();
    console.log('Proyecto creado OK. id:', proj.id);

    // 3) Verify via GET /projects
    const listRes = await fetch(`${API_BASE}/projects`);
    if (!listRes.ok) {
      const txt = await listRes.text();
      throw new Error(`Listar proyectos falló: ${listRes.status} ${txt}`);
    }

    const list = await listRes.json();
    const found = Array.isArray(list.data) ? list.data.find(p => p.title === projectPayload.title) : null;
    if (found) {
      console.log('Verificación: proyecto encontrado en list /api/projects. ID:', found.id);
    } else {
      console.warn('Verificación: no encontré el proyecto en /api/projects. Respuesta:', list);
    }

  } catch (err) {
    console.error('Error:', err.message || err);
    process.exitCode = 1;
  }
}

main();
