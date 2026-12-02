const contenedorProcesos = document.getElementById('contenedorProcesos');
const filtroProceso = document.getElementById('filtroProceso');
const btnRecargar = document.getElementById('btnRecargar');
const mensajeEstado = document.getElementById('mensajeEstado');

let procesosCache = [];

function mostrarError(texto) {
  mensajeEstado.textContent = texto;
  mensajeEstado.classList.remove('d-none');
}

function ocultarError() {
  mensajeEstado.textContent = '';
  mensajeEstado.classList.add('d-none');
}

function escaparTexto(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function poblarFiltro(procesos) {
  const seleccionPrevia = filtroProceso.value;
  filtroProceso.innerHTML = '<option value="">Todos los procesos</option>';

  procesos.forEach((proc) => {
    const option = document.createElement('option');
    option.value = proc.idpro;
    option.textContent = `${proc.nombre} (${proc.estado ? 'HABILITADO' : 'INHABILITADO'})`;
    filtroProceso.appendChild(option);
  });

  if (seleccionPrevia) {
    filtroProceso.value = seleccionPrevia;
  }
}

function renderizarCandidato(cand) {
  const totalPropuestas = Array.isArray(cand.propuestas) ? cand.propuestas.length : 0;
  const alertaPropuestas =
    totalPropuestas < 3
      ? `<div class="text-warning small mt-1">Tiene ${totalPropuestas} propuesta(s) (mínimo recomendado: 3).</div>`
      : '';

  const propuestasHtml =
    totalPropuestas > 0
      ? `<ul class="list-group list-group-flush mt-2">
          ${cand.propuestas
            .map(
              (prop) => `
                <li class="list-group-item px-0 py-1 small">
                  • ${escaparTexto(prop.descripcion)}
                </li>
              `
            )
            .join('')}
        </ul>`
      : '<p class="text-muted small mt-2 mb-0">Sin propuestas registradas.</p>';

  return `
    <div class="col-md-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
            <h5 class="card-title mb-0">${escaparTexto(cand.candidato)}</h5>
            <span class="badge bg-light text-dark border">DNI: ${escaparTexto(cand.dni)}</span>
          </div>
          <p class="text-muted small mb-2">Contrato: ${escaparTexto(cand.tipocontrato)}</p>
          <p class="fst-italic text-primary mb-2">"${escaparTexto(cand.slogan)}"</p>
          <div class="d-flex justify-content-between align-items-center">
            <strong class="small text-uppercase text-secondary">Propuestas (Referencial)</strong>
            <span class="badge bg-secondary">${totalPropuestas}</span>
          </div>
          ${propuestasHtml}
          ${alertaPropuestas}
        </div>
      </div>
    </div>
  `;
}

function renderizarProcesos() {
  const idSeleccionado = filtroProceso.value;
  const listaFiltrada = idSeleccionado
    ? procesosCache.filter((p) => String(p.idpro) === String(idSeleccionado))
    : procesosCache;

  if (!listaFiltrada.length) {
    contenedorProcesos.innerHTML = `
      <div class="alert alert-secondary text-center">
        No hay procesos registrados para mostrar.
      </div>
    `;
    return;
  }

  contenedorProcesos.innerHTML = listaFiltrada
    .map((proc) => {
      const totalCandidatos = Array.isArray(proc.candidatos) ? proc.candidatos.length : 0;
      const estadoBadge = proc.estado
        ? '<span class="badge bg-success">HABILITADO</span>'
        : '<span class="badge bg-danger">INHABILITADO (No se puede sufragar)</span>';

      const avisoLimite =
        totalCandidatos > 5
          ? `<div class="alert alert-warning py-2 small mb-3">
               Este proceso tiene ${totalCandidatos} candidatos inscritos y supera el máximo permitido de 5.
             </div>`
          : '';

      const candidatosHtml =
        totalCandidatos > 0
          ? `${avisoLimite}<div class="row g-3">${proc.candidatos.map(renderizarCandidato).join('')}</div>`
          : '<p class="text-muted mb-0">No hay candidatos inscritos en este proceso.</p>';

      return `
        <section class="card border-secondary">
          <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <span class="text-muted me-2">#${proc.idpro}</span>
              <strong>${escaparTexto(proc.nombre)}</strong>
              <span class="badge bg-info text-dark ms-2">${totalCandidatos}/5 candidatos</span>
            </div>
            ${estadoBadge}
          </div>
          <div class="card-body">
            ${candidatosHtml}
          </div>
        </section>
      `;
    })
    .join('');
}

async function cargarProcesos() {
  ocultarError();
  contenedorProcesos.innerHTML = `
    <div class="text-center py-4 text-muted">Cargando procesos...</div>
  `;

  try {
    const resp = await fetch('/api/procesos');
    if (!resp.ok) {
      let detalle = `Error HTTP ${resp.status}`;
      try {
        const errData = await resp.json();
        if (errData && errData.detalle) detalle = errData.detalle;
        else if (errData && errData.error) detalle = errData.error;
      } catch (_) {}
      throw new Error(detalle);
    }

    const datos = await resp.json();
    procesosCache = Array.isArray(datos) ? datos : [];
    poblarFiltro(procesosCache);
    renderizarProcesos();
  } catch (err) {
    console.error('Error al cargar procesos:', err);
    contenedorProcesos.innerHTML = '';
    mostrarError(`No se pudieron cargar los procesos: ${err.message}`);
  }
}

filtroProceso.addEventListener('change', renderizarProcesos);
btnRecargar.addEventListener('click', cargarProcesos);
document.addEventListener('DOMContentLoaded', cargarProcesos);