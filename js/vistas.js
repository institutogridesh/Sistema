// ============================================
// vistas.js - Todas las vistas (innerHTML)
// ============================================

// ============================================
// 1. REGISTROS
// ============================================

function verregitro() {
  document.getElementById('herramientas').innerHTML = `
    <label class="form-label m-2 text-white">Nombre completo del Alumno</label>
    <input type="text" placeholder="Nombre completo del Alumno" id="nomalumno" class="form-control m-2 w-100">

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Teléfono</label>
        <input type="number" placeholder="Teléfono" id="telalumno" class="form-control m-2">
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Dirección</label>
        <input type="text" placeholder="Dirección" id="diralumno" class="form-control m-2">
      </div>
    </div>

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Curso</label>
        <select class="form-select m-2" id="cursoalumno">
          <option value="BACHIGRIDEHS">Bachillerato</option>
          <option value="MECD">MECD</option>
          <option value="MPEGA">MPEGA</option>
          <option value="MPGV">MPGV</option>
        </select>
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Grado de Escolaridad</label>
        <select class="form-select m-2" id="gradoalumno">
          <option value="Secundaria">Secundaria</option>
          <option value="Licenciatura">Licenciatura</option>
          <option value="Maestría">Maestría</option>
          <option value="Doctorado">Doctorado</option>
        </select>
      </div>
    </div>

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-3">
        <label class="form-label m-2 text-white">Colegiatura</label>
        <input type="number" placeholder="Colegiatura" id="colealumno" class="form-control m-2">
      </div>
      <div class="col-3">
        <label class="form-label m-2 text-white">Costo inscripción</label>
        <input type="number" placeholder="Inscripción" id="costoinscrip" class="form-control m-2">
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Pago inscripción</label>
        <input type="number" placeholder="Monto" id="pagan" class="form-control m-2">
      </div>
    </div>

    <button class="btn btn-primary m-2 w-100" onclick="registraralumno()">Registrar Alumno</button>
  `;
}

// ============================================
// 2. PAGOS
// ============================================

function vercobrarid() {
  document.getElementById('herramientas').innerHTML = `
    <div class="container">
      <div class="d-flex flex-row justify-content-between flex-wrap m-2">
        <div class="col-5 m-2">
          <input type="text" placeholder="Id del Alumno" id="idalumno" class="form-control">
          <button class="btn btn-primary w-100 mt-2" onclick="buscarid()">Buscar</button>
        </div>
        <div class="col-5 m-2">
          <div id="cardalumno" class="card">
            <div class="card-body bg-secondary text-white">
              <div class="d-flex flex-row"><strong>ID: </strong><span class="mx-2" id="txtid"></span></div>
              <div class="d-flex flex-row"><strong>Nombre: </strong><span class="mx-2" id="txtnom"></span></div>
              <div class="d-flex flex-row"><strong>Curso: </strong><span class="mx-2" id="txtcurso"></span></div>
              <div class="d-flex flex-row"><strong>Pagos pendientes: </strong><span class="mx-2" id="txtpendiente"></span></div>
              <div class="d-flex flex-row"><strong>Costo: </strong><span class="mx-2" id="txtpago"></span></div>
              <div class="d-flex flex-row"><strong>Total: </strong><span class="mx-2" id="txttotal"></span></div>
              <div class="d-flex flex-row"><strong>Número de pagos: </strong><input type="number" value="1" id="numpagos" class="form-control m-2"></div>
              <div class="d-flex flex-row"><strong>Con cuanto pagan: </strong><input type="number" placeholder="Monto de pago" id="pagan" class="form-control m-2"></div>
              <div class="form-check form-switch d-flex justify-content-center align-items-center m-2">
                <input class="form-check-input" type="checkbox" role="switch" id="switchefectivo" checked>
                <label class="form-check-label">Pago en efectivo</label>
              </div>
              <div id="divboton"></div>
              <button class="btn btn-light w-100 mt-2" onclick="cobraralumno()">Cobrar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const switchefectivo = document.getElementById('switchefectivo');
  const divboton = document.getElementById('divboton');

  switchefectivo.addEventListener('change', function () {
    if (!switchefectivo.checked) {
      divboton.innerHTML = `
        <input type="file" class="form-control my-2" id="txtevidencia">
        <button class="btn btn-success w-100 my-2" onclick="subirEvidenciaPago()">Subir Evidencia</button>
      `;
    } else {
      divboton.innerHTML = '';
    }
  });
}

function vercobrarnom() {
  document.getElementById('herramientas').innerHTML = `
    <div class="container">
      <div class="d-flex flex-row justify-content-between flex-wrap m-2">
        <div class="col-5 m-2">
          <input type="text" placeholder="Nombre del Alumno" id="idalumno" class="form-control">
          <button class="btn btn-primary w-100 mt-2" onclick="buscarnombre()">Buscar</button>
        </div>
        <div class="col-5 m-2">
          <div id="cardalumno" class="card">
            <div class="card-body bg-secondary text-white">
              <div class="d-flex flex-row"><strong>ID: </strong><span class="mx-2" id="txtid"></span></div>
              <div class="d-flex flex-row"><strong>Nombre: </strong><span class="mx-2" id="txtnom"></span></div>
              <div class="d-flex flex-row"><strong>Curso: </strong><span class="mx-2" id="txtcurso"></span></div>
              <div class="d-flex flex-row"><strong>Pagos pendientes: </strong><span class="mx-2" id="txtpendiente"></span></div>
              <div class="d-flex flex-row"><strong>Costo: </strong><span class="mx-2" id="txtpago"></span></div>
              <div class="d-flex flex-row"><strong>Total: </strong><span class="mx-2" id="txttotal"></span></div>
              <div class="d-flex flex-row"><strong>Número de pagos: </strong><input type="number" value="1" id="numpagos" class="form-control m-2"></div>
              <div class="d-flex flex-row"><strong>Con cuanto pagan: </strong><input type="number" placeholder="Monto de pago" id="pagan" class="form-control m-2"></div>
              <div class="form-check form-switch d-flex justify-content-center align-items-center m-2">
                <input class="form-check-input" type="checkbox" role="switch" id="switchefectivo" checked>
                <label class="form-check-label">Pago en efectivo</label>
              </div>
              <div id="divboton"></div>
              <button class="btn btn-light w-100 mt-2" onclick="cobraralumno()">Cobrar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const switchefectivo = document.getElementById('switchefectivo');
  const divboton = document.getElementById('divboton');

  switchefectivo.addEventListener('change', function () {
    if (!switchefectivo.checked) {
      divboton.innerHTML = `
        <input type="file" class="form-control my-2" id="txtevidencia">
        <button class="btn btn-success w-100 my-2" onclick="subirEvidenciaPago()">Subir Evidencia</button>
      `;
    } else {
      divboton.innerHTML = '';
    }
  });

  cargarNombres();
}

function Veradeudos() {
  document.getElementById('herramientas').innerHTML = `
    <div class="d-flex flex-row justify-content-between my-4" align="center">
      <div class="col-9">
        <input type="text" placeholder="Horario" id="horarioalu" class="form-control">
      </div>
      <div class="col-3 mx-2">
        <button class="btn btn-primary w-100" onclick="Veradeudoshorario()">Buscar</button>
      </div>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Teléfono</th>
          <th>N° Adeudos</th>
          <th>Adeudo</th>
          <th>Curso</th>
          <th>Horario</th>
        </tr>
      </thead>
      <tbody id="tabla"></tbody>
    </table>
  `;
}

// ============================================
// 3. ALUMNOS
// ============================================

function vermodificar() {
  document.getElementById('herramientas').innerHTML = `
    <label class="form-label m-2 text-white">ID del Alumno</label>  
    <input type="text" placeholder="ID del Alumno" onchange="recuperardatos()" id="idalumno" class="form-control m-2">

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Nombre completo</label> 
        <input type="text" placeholder="Nombre completo" id="nomalumno" class="form-control m-2">
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Estado</label> 
        <select class="form-select m-2" id="estadoalumno">
          <option value="Activo">Activo</option>
          <option value="Baja">Baja</option>
          <option value="Egresado">Egresado</option>
        </select>
      </div>
    </div>

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Teléfono</label> 
        <input type="number" placeholder="Teléfono" id="telalumno" class="form-control m-2">
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Dirección</label> 
        <input type="text" placeholder="Dirección" id="diralumno" class="form-control m-2">
      </div>
    </div>

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Curso</label> 
        <select class="form-select m-2" id="cursoalumno">
          <option value="MECD">MECD</option>
          <option value="MPEGA">MPEGA</option>
          <option value="MPGV">MPGV</option>
          <option value="BACHIGRIDEHS">Bachillerato</option>
        </select>
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Grado de Escolaridad</label> 
        <select class="form-select m-2" id="gradoalumno">
          <option value="Licenciatura">Licenciatura</option>
          <option value="Maestría">Maestría</option>
          <option value="Doctorado">Doctorado</option>
          <option value="Secundaria">Secundaria</option>
        </select>
      </div>
    </div>

    <div class="d-flex flex-row justify-content-between m-2">
      <div class="col-5">
        <label class="form-label m-2 text-white">Colegiatura</label> 
        <input type="number" placeholder="Colegiatura" id="colealumno" class="form-control m-2">
      </div>
      <div class="col-5">
        <label class="form-label m-2 text-white">Número de pagos pendientes</label> 
        <input type="number" placeholder="Adeudos" id="numadealumno" class="form-control m-2">
      </div>
    </div>

    <div class="form-check form-switch m-2 d-flex flex-row justify-content-center align-items-center">
      <input class="form-check-input" type="checkbox" role="switch" id="switchdocs">
      <label class="form-check-label text-white">Documentos completos</label>
    </div>

    <button class="btn btn-warning m-2 w-100" onclick="actualizardatos()">Modificar Alumno</button>
  `;
}

function versubirdocs() {
  document.getElementById('herramientas').innerHTML = `
    <input type="text" placeholder="ID del Alumno" id="idalumno" class="form-control m-2">
    <button class="btn btn-info w-100 m-2" onclick="verdocumentos(); abrirModal('ModalSubir');">Subir Documentos</button>
  `;
}

// ============================================
// 4. PROFESORES
// ============================================

function verregitroProf() {
  document.getElementById('herramientas').innerHTML = `
    <h2 class="m-2">Registrar Profesor</h2>
    <div class="card m-2">
      <div class="card-body">
        <div class="d-flex flex-wrap">
          <div class="col-6">
            <label class="form-label">Clave *</label>
            <input type="text" placeholder="Ej: PROF-001" id="claveProfesor" class="form-control">
          </div>
          <div class="col-6">
            <label class="form-label">Nombre completo *</label>
            <input type="text" placeholder="Nombre completo" id="nomProfesor" class="form-control">
          </div>
          <div class="col-6">
            <label class="form-label">Maestría / Especialidad</label>
            <input type="text" placeholder="Maestría" id="maestriaProfesor" class="form-control">
          </div>
          <div class="col-6">
            <label class="form-label">Teléfono</label>
            <input type="number" placeholder="Teléfono" id="telProfesor" class="form-control">
          </div>
          <div class="col-6">
            <label class="form-label">Correo electrónico</label>
            <input type="email" placeholder="Correo" id="correoProfesor" class="form-control">
          </div>
          <div class="col-6">
            <label class="form-label">Horario</label>
            <input type="text" placeholder="Horario" id="horarioProfesor" class="form-control">
          </div>
          <div class="col-12">
            <label class="form-label">Materias que imparte</label>
            <select id="materiasProfesor" class="form-select" multiple style="height:120px;">
              <option value="">Cargando materias...</option>
            </select>
            <small class="text-muted">Mantén presionado Ctrl (Windows) o Cmd (Mac) para seleccionar múltiples materias</small>
          </div>
        </div>
        <div class="d-flex gap-2 mt-3">
          <button class="btn btn-success w-100" onclick="registrarProfesor()">Guardar Profesor</button>
          <button class="btn btn-light w-100" onclick="verProfesores()">Cancelar</button>
        </div>
      </div>
    </div>
  `;

  cargarMateriasSelect('materiasProfesor');
}

// ============================================
// 5. GRUPOS
// ============================================

function verCrearGrupo() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Crear Nuevo Grupo</h3>
        <div class="d-flex flex-wrap">
          <div class="col-5 m-2">
            <label class="form-label">Carrera</label>
            <select id="carreraGrupo" class="form-select">
              <option value="">Seleccionar...</option>
            </select>
          </div>
          <div class="col-5 m-2">
            <label class="form-label">Cuatrimestre</label>
            <select id="cuatrimestreGrupo" class="form-select">
              <option value="">Seleccionar...</option>
              <option value="1">1° Cuatrimestre</option>
              <option value="2">2° Cuatrimestre</option>
              <option value="3">3° Cuatrimestre</option>
              <option value="4">4° Cuatrimestre</option>
              <option value="5">5° Cuatrimestre</option>
            </select>
          </div>
          <div class="col-5 m-2">
            <label class="form-label">Período</label>
            <select id="periodoGrupo" class="form-select">
              <option value="">Seleccionar...</option>
              <option value="A">Enero - Abril (A)</option>
              <option value="B">Mayo - Agosto (B)</option>
              <option value="C">Septiembre - Diciembre (C)</option>
            </select>
          </div>
          <div class="col-5 m-2" id="optativaContainer" style="display:none;">
            <label class="form-label">Optativa</label>
            <select id="optativaGrupo" class="form-select">
              <option value="">Sin optativa</option>
            </select>
          </div>
        </div>
        <div class="d-flex gap-2 m-2">
          <button class="btn btn-success w-100" onclick="crearGrupo()">Crear Grupo</button>
          <button class="btn btn-light w-100" onclick="limpiarHerramientas()">Cancelar</button>
        </div>
      </div>
    </div>
  `;

  cargarCarreras();
  
  // Asignar event listeners después de crear el HTML
  document.getElementById('carreraGrupo').addEventListener('change', mostrarOptativas);
  document.getElementById('cuatrimestreGrupo').addEventListener('change', mostrarOptativas);
}

function verAsignarAlumno() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Asignar Alumno a Grupo</h3>
        <div class="d-flex flex-wrap">
          <div class="col-5 m-2">
            <label class="form-label">Alumno</label>
            <select id="alumnoAsignar" class="form-select" onchange="cargarGruposPorAlumno()">
              <option value="">Seleccionar...</option>
            </select>
          </div>
          <div class="col-5 m-2">
            <label class="form-label">Grupo</label>
            <select id="grupoAsignar" class="form-select">
              <option value="">Seleccionar...</option>
            </select>
          </div>
        </div>
        <div class="d-flex gap-2 m-2">
          <button class="btn btn-success w-100" onclick="asignarAlumno()">Asignar</button>
          <button class="btn btn-light w-100" onclick="limpiarHerramientas()">Cancelar</button>
        </div>
      </div>
    </div>
  `;

  cargarAlumnosSinGrupo();
}

// ============================================
// 6. FOLIOS
// ============================================

function verbuscarFecha() {
  document.getElementById('herramientas').innerHTML = `
    <div class="d-flex flex-row justify-content-between" align="center">
      <div class="col-9 m-2">
        <input type="date" placeholder="Buscar por fecha" id="txtid" class="form-control">
      </div>
      <div class="col-3 m-2">
        <button class="btn btn-primary w-100" onclick="verfolios(1)">Buscar</button>
      </div>
    </div>
    <table class="table m-2">
      <thead>
        <tr>
          <th>Folio</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Cambio</th>
          <th>Fecha</th>
          <th>Nombre</th>
          <th>Administrador</th>
        </tr>
      </thead>
      <tbody id="tabla"></tbody>
    </table>
  `;
}

function verbuscarAlumno() {
  document.getElementById('herramientas').innerHTML = `
    <div class="d-flex flex-row justify-content-between" align="center">
      <div class="col-9 m-2">
        <input type="text" placeholder="Buscar por ID del Alumno" id="txtid" class="form-control">
      </div>
      <div class="col-3 m-2">
        <button class="btn btn-primary w-100" onclick="verfolios(2)">Buscar</button>
      </div>
    </div>

    <table class="table m-2">
      <thead>
        <tr>
          <th>Folio</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Cambio</th>
          <th>Fecha</th>
          <th>Nombre</th>
          <th>Administrador</th>
        </tr>
      </thead>
      <tbody id="tabla">
      </tbody>
    </table>
  `;
}

function verbuscarId() {
  document.getElementById('herramientas').innerHTML = `
    <div class="d-flex flex-row justify-content-between" align="center">
      <div class="col-9 m-2">
        <input type="number" placeholder="Buscar por ID del folio" id="txtid" class="form-control">
      </div>
      <div class="col-3 m-2">
        <button class="btn btn-primary w-100" onclick="verfolios(3)">Buscar</button>
      </div>
    </div>
    <table class="table m-2">
      <thead>
        <tr>
          <th>Folio</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Cambio</th>
          <th>Fecha</th>
          <th>Nombre</th>
          <th>Administrador</th>
        </tr>
      </thead>
      <tbody id="tabla"></tbody>
    </table>
  `;
}

function verbuscarConcepto() {
  document.getElementById('herramientas').innerHTML = `
    <div class="d-flex flex-row justify-content-between" align="center">
      <div class="col-9 m-2">
        <select class="form-select" id="txtid">
          <option value="Colegiatura">Colegiatura</option>
          <option value="Inscripción">Inscripción</option>
        </select>
      </div>
      <div class="col-3 m-2">
        <button class="btn btn-primary w-100" onclick="verfolios(4)">Buscar</button>
      </div>
    </div>
    <table class="table m-2">
      <thead>
        <tr>
          <th>Folio</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Cambio</th>
          <th>Fecha</th>
          <th>Nombre</th>
          <th>Administrador</th>
        </tr>
      </thead>
      <tbody id="tabla"></tbody>
    </table>
  `;
}


function verGenerarCaratula() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Generar Acta de Exámenes</h3>
        
        <!-- Paso 1: Seleccionar grupo -->
        <div class="d-flex flex-wrap">
          <div class="col-5 m-2">
            <label class="form-label">Grupo</label>
            <select id="grupoCaratula" class="form-select" onchange="cargarDatosActa()">
              <option value="">Seleccionar...</option>
            </select>
          </div>
        </div>

        <!-- Paso 2: Datos del acta -->
        <div id="actaDatosContainer" style="display:none;">
          <hr>
          <h4>Datos del Acta</h4>
          <div class="d-flex flex-wrap">
            <div class="col-3 m-2">
              <label class="form-label">Modalidad</label>
              <input type="text" id="actaModalidad" class="form-control" placeholder="Ej: Escolarizada">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Acuerdo No.</label>
              <input type="text" id="actaAcuerdo" class="form-control" placeholder="Ej: ACU-001">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Clave</label>
              <input type="text" id="actaClave" class="form-control" placeholder="Ej: CLV-001">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Turno</label>
              <select id="actaTurno" class="form-select">
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
                <option value="Nocturno">Nocturno</option>
                <option value="Mixto">Mixto</option>
              </select>
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Fecha de Aplicación</label>
              <input type="date" id="actaFecha" class="form-control">
            </div>
          </div>

          <hr>
          <h4>Materias</h4>
          <div id="materiasDocentesContainer">
            <p class="text-muted">Cargando materias...</p>
          </div>

          <div class="d-flex gap-2 m-2 mt-3">
            <button class="btn btn-primary w-100" onclick="generarActaPDF()">Generar PDF</button>
            <button class="btn btn-light w-100" onclick="limpiarHerramientas()">Cancelar</button>
          </div>
        </div>

        <div id="caratulaContainer" class="mt-3"></div>
      </div>
    </div>
  `;

  cargarGruposCaratula();
}

function verFormatoInscripcion() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Formato de Inscripción / Reinscripción</h3>
        
        <!-- Seleccionar grupo -->
        <div class="d-flex flex-wrap">
          <div class="col-5 m-2">
            <label class="form-label">Grupo</label>
            <select id="grupoInscripcion" class="form-select" onchange="cargarDatosInscripcion()">
              <option value="">Seleccionar...</option>
            </select>
          </div>
        </div>

        <!-- Datos del formato -->
        <div id="inscripcionDatosContainer" style="display:none;">
          <hr>
          <h4>Datos del Formato</h4>
          <div class="d-flex flex-wrap">
            <div class="col-3 m-2">
              <label class="form-label">Modalidad</label>
              <input type="text" id="insModalidad" class="form-control" placeholder="Ej: Escolarizada">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Acuerdo No.</label>
              <input type="text" id="insAcuerdo" class="form-control" placeholder="Ej: ACU-001">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Clave</label>
              <input type="text" id="insClave" class="form-control" placeholder="Ej: CLV-001">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Turno</label>
              <select id="insTurno" class="form-select">
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
                <option value="Nocturno">Nocturno</option>
                <option value="Mixto">Mixto</option>
              </select>
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Fecha</label>
              <input type="date" id="insFecha" class="form-control">
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Cuatrimestre</label>
              <select id="insCuatrimestre" class="form-select">
                <option value="1°">1°</option>
                <option value="2°">2°</option>
                <option value="3°">3°</option>
                <option value="4°">4°</option>
                <option value="5°">5°</option>
              </select>
            </div>
            <div class="col-3 m-2">
              <label class="form-label">Tipo</label>
              <select id="insTipo" class="form-select">
                <option value="INSCRIPCION">INSCRIPCION</option>
                <option value="REINSCRIPCION">REINSCRIPCION</option>
              </select>
            </div>
          </div>

          <hr>
          <h4>Alumnos</h4>
          <div id="alumnosInscripcionContainer">
            <p class="text-muted">Cargando alumnos...</p>
          </div>

          <div class="d-flex gap-2 m-2 mt-3">
            <button class="btn btn-primary w-100" onclick="generarInscripcionPDF()">Generar PDF</button>
            <button class="btn btn-light w-100" onclick="limpiarHerramientas()">Cancelar</button>
          </div>
        </div>

        <div id="inscripcionContainer" class="mt-3"></div>
      </div>
    </div>
  `;

  cargarGruposInscripcion();
}


function verAsistencia() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="asistencia-container">
      <div class="card m-2">
        <div class="card-body">
          <h3 class="m-2">📋 Registrar Asistencia</h3>
          
          <div style="display:flex; flex-wrap:wrap; gap:20px;">
            <!-- CARD ALUMNOS -->
            <div style="flex:1; min-width:300px;">
              <div class="card" style="border:2px solid #28a745;">
                <div class="card-header" style="background:#e3f2fd; padding:12px 20px; border-radius:12px 12px 0 0;">
                  <h5 class="mb-0">👨‍🎓 Alumnos</h5>
                </div>
                <div class="card-body" style="padding:20px;">
                  <div style="display:flex; gap:8px;">
                    <input type="text" id="buscarAlumno" class="form-control" 
                           placeholder="Escanear o escribir ID/Nombre..." 
                           onchange="buscarAlumnoAsistencia()" style="flex:1;">
                    <button class="btn btn-primary" onclick="buscarAlumnoAsistencia()">🔍 Buscar</button>
                  </div>
                  <div id="resultadoAlumno" style="margin-top:12px;">
                    <p class="text-muted">Escribe o escanea un código...</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- CARD PROFESORES -->
            <div style="flex:1; min-width:300px;">
              <div class="card" style="border:2px solid #007bff;">
                <div class="card-header" style="background:#fce4ec; padding:12px 20px; border-radius:12px 12px 0 0;">
                  <h5 class="mb-0">🧑‍🏫 Profesores</h5>
                </div>
                <div class="card-body" style="padding:20px;">
                  <div style="display:flex; gap:8px;">
                    <input type="text" id="buscarProfesor" class="form-control" 
                           placeholder="Escanear o escribir RPD/Nombre..." 
                           onchange="buscarProfesorAsistencia()" style="flex:1;">
                    <button class="btn btn-primary" onclick="buscarProfesorAsistencia()">🔍 Buscar</button>
                  </div>
                  <div id="resultadoProfesor" style="margin-top:12px;">
                    <p class="text-muted">Escribe o escanea un código...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
function verReporteAsistencia() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Reporte de Asistencia</h3>
        
        <div class="d-flex flex-wrap" style="gap: 12px; align-items: flex-end;">
          <div style="flex:1; min-width:150px;">
            <label class="form-label">Tipo</label>
            <select id="reporteTipoPersona" class="form-select">
              <option value="">Todos</option>
              <option value="profesor">Profesor</option>
              <option value="alumno">Alumno</option>
            </select>
          </div>
          <div style="flex:1; min-width:150px;">
            <label class="form-label">ID/RPD</label>
            <input type="text" id="reportePersonaId" class="form-control" placeholder="ID específico">
          </div>
          <div style="flex:1; min-width:130px;">
            <label class="form-label">Fecha Desde</label>
            <input type="date" id="reporteFechaDesde" class="form-control">
          </div>
          <div style="flex:1; min-width:130px;">
            <label class="form-label">Fecha Hasta</label>
            <input type="date" id="reporteFechaHasta" class="form-control">
          </div>
          <div style="flex:0 0 auto;">
            <button class="btn btn-primary" onclick="generarReporteAsistencia()" style="padding: 10px 28px; min-height:44px;">Generar Reporte</button>
          </div>
        </div>

        <div id="reporteContainer" class="mt-3"></div>
      </div>
    </div>
  `;
}


// ============================================
// EXPONER FUNCIONES GLOBALMENTE
// ============================================
window.verregitro = verregitro;
window.vercobrarid = vercobrarid;
window.vercobrarnom = vercobrarnom;
window.Veradeudos = Veradeudos;
window.vermodificar = vermodificar;
window.versubirdocs = versubirdocs;
window.verregitroProf = verregitroProf;
window.verCrearGrupo = verCrearGrupo;
window.verAsignarAlumno = verAsignarAlumno;
window.verbuscarFecha = verbuscarFecha;
window.verbuscarAlumno = verbuscarAlumno;
window.verbuscarId = verbuscarId;
window.verbuscarConcepto = verbuscarConcepto;
window.verGenerarCaratula = verGenerarCaratula;
window.verFormatoInscripcion = verFormatoInscripcion;
window.verAsistencia = verAsistencia;
window.verReporteAsistencia = verReporteAsistencia;