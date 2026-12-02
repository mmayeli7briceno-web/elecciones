const formDni = document.getElementById('formDni');
const inputDni = document.getElementById('inputDni');
const btnBuscarDni = document.getElementById('btnBuscarDni');
const alerta = document.getElementById('alerta');
const zonaVoto = document.getElementById('zonaVoto');
const datosVotante = document.getElementById('datosVotante');
const selectProceso = document.getElementById('selectProceso');
const avisoProceso = document.getElementById('avisoProceso');
const contenedorCandidatos = document.getElementById('contenedorCandidatos');
const zonaConfirmar = document.getElementById('zonaConfirmar');
const preguntaConfirmar = document.getElementById('preguntaConfirmar');
const btnCancelar = document.getElementById('btnCancelar');
const btnConfirmar = document.getElementById('btnConfirmar');

let estadoDatos = null;
let candidatoElegido = null;

function mostrarAlerta(msg, tipo = 'info') {
  alerta.textContent = msg;
  alerta.className = `alert alert-${tipo}`;
}

function ocultarAlerta() {
  alerta.textContent = '';
  alerta.className = 'alert d-none';
}

function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function resetConfirmacion() {
  candidatoElegido = null;
  zonaConfirmar.classList.add('d-none');
  preguntaConfirmar.textContent = '';
}

function procesoActual() {
  if (!estadoDatos || !Array.isArray(estadoDatos.procesos)) return null;
  return (
    estadoDatos.procesos.find((p) => String(p.idpro) === String(selectProceso.value)) || null
  );
}

function pintarCandidatos() {
  resetConfirmacion();
  const proc = procesoActual();

  if (!proc) {
    avisoProceso.innerHTML = '';
    contenedorCandidatos.innerHTML = '';
    return;
  }

  if (!proc.estado) {
    avisoProceso.innerHTML = `
      <div class="alert alert-danger mb-0">
        El proceso <strong>${escapar(proc.nombre)}</strong> está <strong>INHABILITADO</strong> (no se puede sufragar).
      </div>
    `;
    contenedorCandidatos.innerHTML = '';
    return;
  }

  if (proc.yaSufrego) {
    avisoProceso.innerHTML = `
      <div class="alert alert-warning mb-0">
        Ya sufragaste en <strong>${escapar(proc.nombre)}</strong>.
      </div>
    `;
    contenedorCandidatos.innerHTML = '';
    return;
  }

  avisoProceso.innerHTML = `
    <div class="alert alert-success mb-0">
      Proceso <strong>${escapar(proc.nombre)}</strong> <strong>HABILITADO</strong>. Selecciona un candidato para confirmar.
    </div>
  `;

  if (!proc.candidatos || proc.candidatos.length === 0) {
    contenedorCandidatos.innerHTML = `
      <div class="col-12">
        <div class="alert alert-secondary">Sin candidatos en este proceso.</div>
      </div>
    `;
    return;
  }

  contenedorCandidatos.innerHTML = proc.candidatos
    .map(
      (c) => `
        <div class="col-md-4">
          <div class="card h-100">
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <h5 class="card-title mb-1">${escapar(c.nombre)}</h5>
                <div class="text-muted small mb-2">DNI: ${escapar(c.dni)}</div>
                <p class="fst-italic text-primary mb-3">"${escapar(c.slogan)}"</p>
              </div>
              <button
                type="button"
                class="btn btn-outline-primary w-100 btn-seleccionar"
                data-idcan="${c.idcan}"
                data-nombre="${escapar(c.nombre)}"
              >
                Elegir candidato
              </button>
            </div>
          </div>
        </div>
      `
    )
    .join('');

  contenedorCandidatos.querySelectorAll('.btn-seleccionar').forEach((btn) => {
    btn.addEventListener('click', () => {
      candidatoElegido = {
        idcan: Number(btn.getAttribute('data-idcan')),
        nombre: btn.getAttribute('data-nombre')
      };

      const texto = `¿Está seguro que desea votar por ${candidatoElegido.nombre} en "${proc.nombre}"?`;
      preguntaConfirmar.textContent = texto;
      zonaConfirmar.classList.remove('d-none');

      if (window.confirm(texto)) {
        enviarVoto();
      }
    });
  });
}

async function cargarPorDni(dni) {
  ocultarAlerta();
  resetConfirmacion();
  zonaVoto.classList.add('d-none');

  const resp = await fetch(`/api/sufragios/datos?dni=${encodeURIComponent(dni)}`);
  const data = await resp.json();

  if (!resp.ok) {
    throw new Error(data.error || `Error HTTP ${resp.status}`);
  }

  estadoDatos = data;

  datosVotante.innerHTML = `
    <strong>Votante:</strong> ${escapar(data.trabajador.nombreCompleto)}
    <span class="text-muted ms-2">DNI: ${escapar(data.trabajador.dni)}</span>
  `;

  selectProceso.innerHTML = '';
  data.procesos.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.idpro;
    const estadoTexto = !p.estado
      ? 'INHABILITADO'
      : p.yaSufrego
      ? 'YA SUFRAGÓ'
      : 'HABILITADO';
    opt.textContent = `${p.nombre} (${estadoTexto})`;
    selectProceso.appendChild(opt);
  });

  zonaVoto.classList.remove('d-none');
  pintarCandidatos();
}

async function enviarVoto() {
  const proc = procesoActual();
  if (!estadoDatos || !proc || !candidatoElegido) return;

  btnConfirmar.disabled = true;
  ocultarAlerta();

  try {
    const resp = await fetch('/api/sufragios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dni: estadoDatos.trabajador.dni,
        idpro: proc.idpro,
        idcan: candidatoElegido.idcan
      })
    });

    const resData = await resp.json();
    if (!resp.ok) {
      throw new Error(resData.error || `Error HTTP ${resp.status}`);
    }

    mostrarAlerta(
      `Voto confirmado: ${resData.votante} votó por ${resData.candidato} en "${resData.proceso}".`,
      'success'
    );

    await cargarPorDni(estadoDatos.trabajador.dni);
  } catch (err) {
    mostrarAlerta(err.message, 'danger');
  } finally {
    btnConfirmar.disabled = false;
  }
}

formDni.addEventListener('submit', async (e) => {
  e.preventDefault();
  const dni = inputDni.value.trim();
  if (!dni) return;

  btnBuscarDni.disabled = true;
  try {
    await cargarPorDni(dni);
  } catch (err) {
    mostrarAlerta(err.message, 'danger');
  } finally {
    btnBuscarDni.disabled = false;
  }
});

selectProceso.addEventListener('change', pintarCandidatos);
btnCancelar.addEventListener('click', resetConfirmacion);
btnConfirmar.addEventListener('click', enviarVoto);