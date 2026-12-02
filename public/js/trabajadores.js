const formTrabajador = document.getElementById('formTrabajador');
const btnGuardarTrabajador = document.getElementById('btnGuardarTrabajador');
const btnRefrescarLista = document.getElementById('btnRefrescarLista');
const cuerpoTabla = document.getElementById('cuerpoTablaTrabajadores');
const alertaTrabajador = document.getElementById('alertaTrabajador');

function mostrarAlerta(mensaje, tipo = 'info') {
  alertaTrabajador.textContent = mensaje;
  alertaTrabajador.className = `alert alert-${tipo}`;
}

function ocultarAlerta() {
  alertaTrabajador.textContent = '';
  alertaTrabajador.className = 'alert d-none';
}

function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function formatearFecha(valor) {
  if (!valor) return '';
  return String(valor).slice(0, 10);
}

function renderizarTrabajadores(lista) {
  if (!Array.isArray(lista) || lista.length === 0) {
    cuerpoTabla.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">No hay trabajadores registrados.</td>
      </tr>
    `;
    return;
  }

  cuerpoTabla.innerHTML = lista
    .map(
      (t) => `
        <tr>
          <td>${escapar(t.idtra)}</td>
          <td>${escapar(t.dni)}</td>
          <td>${escapar(t.apellidos)}</td>
          <td>${escapar(t.nombres)}</td>
          <td>${escapar(t.genero)}</td>
          <td>${escapar(formatearFecha(t.fechanacimiento))}</td>
          <td><span class="badge bg-secondary">${escapar(t.tipocontrato)}</span></td>
        </tr>
      `
    )
    .join('');
}

async function cargarTrabajadores() {
  cuerpoTabla.innerHTML = `
    <tr>
      <td colspan="7" class="text-center">Cargando trabajadores...</td>
    </tr>
  `;

  try {
    const resp = await fetch('/api/trabajadores');
    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data.error || `Error HTTP ${resp.status}`);
    }

    renderizarTrabajadores(data);
  } catch (err) {
    console.error('Error al cargar trabajadores:', err);
    cuerpoTabla.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-danger">No se pudo cargar el listado de trabajadores.</td>
      </tr>
    `;
    mostrarAlerta(err.message, 'danger');
  }
}

formTrabajador.addEventListener('submit', async (e) => {
  e.preventDefault();
  ocultarAlerta();

  const payload = {
    dni: document.getElementById('dni').value.trim(),
    apellidos: document.getElementById('apellidos').value.trim(),
    nombres: document.getElementById('nombres').value.trim(),
    genero: document.getElementById('genero').value,
    fechanacimiento: document.getElementById('fechanacimiento').value,
    tipocontrato: document.getElementById('tipocontrato').value
  };

  btnGuardarTrabajador.disabled = true;
  try {
    const resp = await fetch('/api/trabajadores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || `Error HTTP ${resp.status}`);
    }

    mostrarAlerta(data.mensaje || 'Trabajador registrado correctamente.', 'success');
    formTrabajador.reset();
    await cargarTrabajadores();
  } catch (err) {
    mostrarAlerta(err.message, 'danger');
  } finally {
    btnGuardarTrabajador.disabled = false;
  }
});

btnRefrescarLista.addEventListener('click', cargarTrabajadores);
document.addEventListener('DOMContentLoaded', cargarTrabajadores);