const tablaBody = document.getElementById('tablaResultadosBody');
const filtroProceso = document.getElementById('filtroProceso');
const btnActualizar = document.getElementById('btnActualizar');
const mensajeEstado = document.getElementById('mensajeEstado');

function mostrarMensaje(texto, tipo = 'info') {
  mensajeEstado.textContent = texto;
  mensajeEstado.className = `alert alert-${tipo}`;
}

function ocultarMensaje() {
  mensajeEstado.className = 'alert alert-info d-none';
  mensajeEstado.textContent = '';
}

function llenarFiltroProcesos(filas) {
  const valorActual = filtroProceso.value;
  const procesosMap = new Map();

  filas.forEach((fila) => {
    if (fila.idpro && !procesosMap.has(fila.idpro)) {
      procesosMap.set(fila.idpro, fila.proceso);
    }
  });

  if (filtroProceso.options.length <= 1 && procesosMap.size > 0) {
    filtroProceso.innerHTML = '<option value="">Todos los procesos</option>';
    procesosMap.forEach((nombre, idpro) => {
      const option = document.createElement('option');
      option.value = idpro;
      option.textContent = nombre;
      filtroProceso.appendChild(option);
    });
    if (valorActual) {
      filtroProceso.value = valorActual;
    }
  }
}

function renderizarTabla(filas) {
  if (!Array.isArray(filas) || filas.length === 0) {
    tablaBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center">No hay resultados para mostrar.</td>
      </tr>
    `;
    return;
  }

  tablaBody.innerHTML = filas
    .map((fila, index) => {
      const habilitado = Boolean(fila.proceso_habilitado);
      const badgeEstado = habilitado
        ? '<span class="badge bg-success">Habilitado</span>'
        : '<span class="badge bg-secondary">Inhabilitado</span>';

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${fila.proceso ?? ''}</td>
          <td>${badgeEstado}</td>
          <td>${fila.candidato ?? ''}</td>
          <td>${fila.slogan ?? ''}</td>
          <td class="text-end fw-bold">${fila.total_votos ?? 0}</td>
        </tr>
      `;
    })
    .join('');
}

async function cargarResultados() {
  ocultarMensaje();
  tablaBody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center">Cargando resultados...</td>
    </tr>
  `;

  try {
    const procesoId = filtroProceso.value;
    const url = procesoId
      ? `/api/inicio?procesoId=${encodeURIComponent(procesoId)}`
      : '/api/inicio';

    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    llenarFiltroProcesos(datos);
    renderizarTabla(datos);
  } catch (error) {
    console.error('Error al cargar resultados:', error);
    tablaBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-danger">No se pudieron cargar los resultados.</td>
      </tr>
    `;
    mostrarMensaje('Ocurrió un error al consultar los resultados en el servidor.', 'danger');
  }
}

filtroProceso.addEventListener('change', cargarResultados);
btnActualizar.addEventListener('click', cargarResultados);
document.addEventListener('DOMContentLoaded', cargarResultados);