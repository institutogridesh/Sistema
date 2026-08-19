// ============================================
// grupos.js - Grupos, Calificaciones y ACTA DE EXÁMENES (COMPLETO)
// ============================================

// ============================================
// 1. GRUPOS
// ============================================

async function cargarCarreras() {
  try {
    const { data, error } = await supabase
      .from('carreras')
      .select('*')
      .order('nombre');

    if (error) throw new Error(error.message);

    const select = document.getElementById('carreraGrupo');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    data.forEach(c => {
      select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });

  } catch (error) {
    console.error("Error cargando carreras:", error);
  }
}

async function mostrarOptativas() {
  console.log("📌 Ejecutando mostrarOptativas()");
  
  const carrera = document.getElementById('carreraGrupo').value;
  const cuatrimestre = document.getElementById('cuatrimestreGrupo').value;
  const container = document.getElementById('optativaContainer');

  console.log("📌 Carrera:", carrera, "Cuatrimestre:", cuatrimestre);

  if (!carrera || !cuatrimestre) {
    container.style.display = 'none';
    return;
  }

  try {
    // Buscar optativas (es_optativa = true)
    const { data, error } = await supabase
      .from('materias')
      .select('*')
      .eq('carrera_id', carrera)
      .eq('cuatrimestre', parseInt(cuatrimestre))
      .eq('es_optativa', true);

    if (error) throw new Error(error.message);

    console.log("📌 Optativas encontradas:", data);

    const select = document.getElementById('optativaGrupo');
    select.innerHTML = '<option value="">Sin optativa</option>';

    if (data.length === 0) {
      select.innerHTML = '<option value="">No hay optativas disponibles</option>';
      container.style.display = 'block';
      return;
    }

    data.forEach(m => {
      select.innerHTML += `<option value="${m.id}">${m.clave} - ${m.nombre}</option>`;
    });

    container.style.display = 'block';

  } catch (error) {
    console.error("❌ Error cargando optativas:", error);
    alert("Error al cargar optativas: " + error.message);
  }
}

async function crearGrupo() {
  const carrera = document.getElementById('carreraGrupo').value;
  const cuatrimestre = document.getElementById('cuatrimestreGrupo').value;
  const periodo = document.getElementById('periodoGrupo').value;
  const optativa = document.getElementById('optativaGrupo').value;

  if (!carrera || !cuatrimestre || !periodo) {
    alert("Completa todos los campos obligatorios");
    return;
  }

  // Mapa de carreras a números romanos
  const romanos = {
    'MECD': 'I',
    'MPGV': 'II',
    'MPEGA': 'III',
    'BACHIGRIDEHS': 'IV'
  };

  // Obtener año (últimos 2 dígitos)
  const año = new Date().getFullYear().toString().slice(-2);

  // Obtener número romano de la carrera
  const romano = romanos[carrera] || '';

  // Generar nombre del grupo: año + romano + periodo
  const nombreGrupo = año + romano + periodo;

  // Ciclo escolar se genera automáticamente
  const ciclo = `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`;

  try {
    const { error } = await supabase
      .from('grupos')
      .insert({
        carrera_id: carrera,
        cuatrimestre: parseInt(cuatrimestre),
        nombre_grupo: nombreGrupo,
        ciclo_escolar: ciclo,
        optativa_elegida: optativa || null
      });

    if (error) throw new Error(error.message);

    alert(`Grupo ${nombreGrupo} creado con éxito`);
    verGrupos();

  } catch (error) {
    alert("Error al crear grupo: " + error.message);
  }
}

async function cargarGrupos() {
  try {
    const { data, error } = await supabase
      .from('grupos')
      .select(`
        id,
        carrera_id,
        cuatrimestre,
        nombre_grupo,
        ciclo_escolar,
        carreras (nombre)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const select = document.getElementById('grupoAsignar');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    data.forEach(g => {
      const carreraNombre = g.carreras?.nombre || g.carrera_id;
      select.innerHTML += `
        <option value="${g.id}">
          ${carreraNombre} - ${g.cuatrimestre}° - Grupo ${g.nombre_grupo} (${g.ciclo_escolar})
        </option>
      `;
    });

  } catch (error) {
    console.error("Error cargando grupos:", error);
  }
}

async function cargarAlumnosSinGrupo() {
  try {
    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumnos')
      .select('id, nombre, curso')
      .eq('estado', 'Activo');

    if (alumnosError) throw new Error(alumnosError.message);

    const { data: asignados, error: asignadosError } = await supabase
      .from('alumno_grupo')
      .select('alumno_id');

    if (asignadosError) throw new Error(asignadosError.message);

    const asignadosIds = asignados.map(a => a.alumno_id);
    const disponibles = alumnos.filter(a => !asignadosIds.includes(a.id));

    const select = document.getElementById('alumnoAsignar');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    disponibles.forEach(a => {
      select.innerHTML += `<option value="${a.id}" data-curso="${a.curso}">${a.id} - ${a.nombre} (${a.curso})</option>`;
    });

  } catch (error) {
    console.error("Error cargando alumnos:", error);
  }
}

async function cargarGruposPorAlumno() {
  const selectAlumno = document.getElementById('alumnoAsignar');
  const selectedOption = selectAlumno.options[selectAlumno.selectedIndex];
  const carrera = selectedOption?.getAttribute('data-curso');

  if (!carrera) {
    document.getElementById('grupoAsignar').innerHTML = '<option value="">Selecciona un alumno primero</option>';
    return;
  }

  try {
    const { data, error } = await supabase
      .from('grupos')
      .select(`
        id,
        carrera_id,
        cuatrimestre,
        nombre_grupo,
        ciclo_escolar,
        carreras (nombre)
      `)
      .eq('carrera_id', carrera)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const select = document.getElementById('grupoAsignar');
    select.innerHTML = '<option value="">Seleccionar...</option>';

    data.forEach(g => {
      const carreraNombre = g.carreras?.nombre || g.carrera_id;
      select.innerHTML += `
        <option value="${g.id}">
          ${carreraNombre} - ${g.cuatrimestre}° - Grupo ${g.nombre_grupo} (${g.ciclo_escolar})
        </option>
      `;
    });

  } catch (error) {
    console.error("Error cargando grupos por carrera:", error);
    document.getElementById('grupoAsignar').innerHTML = '<option value="">Error al cargar grupos</option>';
  }
}


async function asignarAlumno() {
  const grupoId = document.getElementById('grupoAsignar').value;
  const alumnoId = document.getElementById('alumnoAsignar').value;

  if (!grupoId || !alumnoId) {
    alert("Selecciona un grupo y un alumno");
    return;
  }

  try {
    const { error } = await supabase
      .from('alumno_grupo')
      .insert({
        grupo_id: grupoId,
        alumno_id: alumnoId
      });

    if (error) throw new Error(error.message);

    alert('Alumno asignado al grupo con éxito');
    verAsignarAlumno();

  } catch (error) {
    alert("Error al asignar: " + error.message);
  }
}

async function verGrupos() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <h3 class="m-2">Lista de Grupos</h3>
    <div class="table-container m-2">
      <table class="table">
        <thead>
          <tr>
            <th>Carrera</th>
            <th>Cuatrimestre</th>
            <th>Grupo</th>
            <th>Ciclo Escolar</th>
            <th>Optativa</th>
            <th>Alumnos</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tablaGrupos">
          <tr><td colspan="7" class="text-center">Cargando...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const { data: grupos, error } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (nombre),
        optativa_elegida (clave, nombre),
        alumno_grupo (alumno_id)
      `);

    if (error) throw new Error(error.message);

    const tabla = document.getElementById('tablaGrupos');
    tabla.innerHTML = '';

    if (grupos.length === 0) {
      tabla.innerHTML = '<tr><td colspan="7" class="text-center">No hay grupos creados</td></tr>';
      return;
    }

    for (const grupo of grupos) {
      const alumnos = grupo.alumno_grupo ? grupo.alumno_grupo.length : 0;
      const optativa = grupo.optativa_elegida ? `${grupo.optativa_elegida.clave} - ${grupo.optativa_elegida.nombre}` : 'Sin optativa';

      tabla.innerHTML += `
        <tr>
          <td>${grupo.carreras?.nombre || grupo.carrera_id}</td>
          <td>${grupo.cuatrimestre}°</td>
          <td>${grupo.nombre_grupo}</td>
          <td>${grupo.ciclo_escolar}</td>
          <td>${optativa}</td>
          <td>${alumnos}</td>
          <td>
            <button class="btn btn-info btn-sm" onclick="verDetalleGrupo('${grupo.id}')">Ver</button>
            <button class="btn btn-warning btn-sm" onclick="editarGrupo('${grupo.id}')">✏️ Editar</button>
            <button class="btn btn-danger btn-sm" onclick="eliminarGrupo('${grupo.id}')">Eliminar</button>
          </td>
        </tr>
      `;
    }

  } catch (error) {
    document.getElementById('tablaGrupos').innerHTML = 
      `<tr><td colspan="7" class="text-center" style="color:red;">Error: ${error.message}</td></tr>`;
  }
}

async function verDetalleGrupo(grupoId) {
  const cosas = document.getElementById('herramientas');

  cosas.innerHTML = `
    <h3 class="m-2">Detalle del Grupo</h3>
    <div id="detalleGrupo" class="m-2">
      <p class="text-center">Cargando...</p>
    </div>
    <button class="btn btn-light m-2" onclick="verGrupos()">⬅ Volver</button>
  `;

  try {
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (nombre),
        optativa_elegida (clave, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumno_grupo')
      .select(`
        alumno_id,
        alumnos (id, nombre, curso)
      `)
      .eq('grupo_id', grupoId);

    if (alumnosError) throw new Error(alumnosError.message);

    const { data: materias, error: materiasError } = await supabase
      .from('materias')
      .select('*')
      .eq('carrera_id', grupo.carrera_id)
      .eq('cuatrimestre', grupo.cuatrimestre)
      .eq('es_optativa', false)
      .order('clave');

    if (materiasError) throw new Error(materiasError.message);

    if (grupo.optativa_elegida) {
      const { data: optativa, error: optativaError } = await supabase
        .from('materias')
        .select('*')
        .eq('id', grupo.optativa_elegida)
        .single();

      if (!optativaError && optativa) {
        materias.push(optativa);
      }
    }

    const container = document.getElementById('detalleGrupo');
    container.innerHTML = `
      <div class="card">
        <div class="card-body">
          <h4>${grupo.carreras?.nombre}</h4>
          <p><strong>Cuatrimestre:</strong> ${grupo.cuatrimestre}°</p>
          <p><strong>Grupo:</strong> ${grupo.nombre_grupo}</p>
          <p><strong>Ciclo Escolar:</strong> ${grupo.ciclo_escolar}</p>
          <p><strong>Optativa:</strong> ${grupo.optativa_elegida ? `${grupo.optativa_elegida.clave} - ${grupo.optativa_elegida.nombre}` : 'Sin optativa'}</p>
          <p><strong>Total de Alumnos:</strong> ${alumnos.length}</p>
        </div>
      </div>
      <div class="card mt-2">
        <div class="card-body">
          <h5>Materias del Cuatrimestre</h5>
          <ul>
            ${materias.map(m => `<li>${m.clave} - ${m.nombre} (${m.creditos} créditos)</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="card mt-2">
        <div class="card-body">
          <h5>Alumnos del Grupo</h5>
          <ul>
            ${alumnos.map(a => `<li>${a.alumnos?.id || a.alumno_id} - ${a.alumnos?.nombre || 'Sin nombre'}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

  } catch (error) {
    document.getElementById('detalleGrupo').innerHTML = 
      `<p style="color:red;">Error: ${error.message}</p>`;
  }
}

async function eliminarGrupo(grupoId) {
  const confirmar = confirm(`¿Seguro que deseas eliminar este grupo y todas sus asignaciones?`);
  if (!confirmar) return;

  try {
    const { error: deleteAsignaciones } = await supabase
      .from('alumno_grupo')
      .delete()
      .eq('grupo_id', grupoId);

    if (deleteAsignaciones) throw new Error(deleteAsignaciones.message);

    const { error } = await supabase
      .from('grupos')
      .delete()
      .eq('id', grupoId);

    if (error) throw new Error(error.message);

    alert('Grupo eliminado con éxito');
    verGrupos();

  } catch (error) {
    alert("Error al eliminar: " + error.message);
  }
}

// ===== EDITAR GRUPO =====
async function editarGrupo(grupoId) {
  try {
    const { data: grupo, error } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (nombre),
        optativa_elegida (clave, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (error) throw new Error(error.message);

    const cosas = document.getElementById('herramientas');

    cosas.innerHTML = `
      <div class="card m-2">
        <div class="card-body">
          <h3 class="m-2">Editar Grupo</h3>
          <input type="hidden" id="editGrupoId" value="${grupo.id}">
          <div class="d-flex flex-wrap">
            <div class="col-5 m-2">
              <label class="form-label">Carrera</label>
              <select id="editCarreraGrupo" class="form-select" disabled>
                <option value="${grupo.carrera_id}">${grupo.carreras?.nombre || grupo.carrera_id}</option>
              </select>
              <small class="text-muted">La carrera no se puede modificar</small>
            </div>
            <div class="col-5 m-2">
              <label class="form-label">Cuatrimestre</label>
              <select id="editCuatrimestreGrupo" class="form-select">
                <option value="1" ${grupo.cuatrimestre === 1 ? 'selected' : ''}>1° Cuatrimestre</option>
                <option value="2" ${grupo.cuatrimestre === 2 ? 'selected' : ''}>2° Cuatrimestre</option>
                <option value="3" ${grupo.cuatrimestre === 3 ? 'selected' : ''}>3° Cuatrimestre</option>
                <option value="4" ${grupo.cuatrimestre === 4 ? 'selected' : ''}>4° Cuatrimestre</option>
                <option value="5" ${grupo.cuatrimestre === 5 ? 'selected' : ''}>5° Cuatrimestre</option>
              </select>
            </div>
            <div class="col-5 m-2">
              <label class="form-label">Nombre del Grupo</label>
              <input type="text" placeholder="Ej: A, B, ÚNICO" id="editNombreGrupo" class="form-control" value="${grupo.nombre_grupo}">
            </div>
            <div class="col-5 m-2">
              <label class="form-label">Ciclo Escolar</label>
              <input type="text" placeholder="Ej: 2026-2027" id="editCicloGrupo" class="form-control" value="${grupo.ciclo_escolar}">
            </div>
            <div class="col-5 m-2" id="editOptativaContainer">
              <label class="form-label">Optativa</label>
              <select id="editOptativaGrupo" class="form-select">
                <option value="">Sin optativa</option>
              </select>
            </div>
          </div>
          <div class="d-flex gap-2 m-2">
            <button class="btn btn-warning w-100" onclick="actualizarGrupo()">Actualizar Grupo</button>
            <button class="btn btn-light w-100" onclick="verGrupos()">Cancelar</button>
          </div>
        </div>
      </div>
    `;

    await cargarOptativasEditar(grupo.carrera_id, grupo.cuatrimestre, grupo.optativa_elegida);

  } catch (error) {
    alert("Error al cargar grupo: " + error.message);
  }
}

async function cargarOptativasEditar(carreraId, cuatrimestre, optativaActual) {
  try {
    const { data, error } = await supabase
      .from('materias')
      .select('*')
      .eq('carrera_id', carreraId)
      .eq('cuatrimestre', cuatrimestre)
      .eq('es_optativa', true);

    if (error) throw new Error(error.message);

    const select = document.getElementById('editOptativaGrupo');
    if (!select) return;

    select.innerHTML = '<option value="">Sin optativa</option>';

    data.forEach(m => {
      const selected = optativaActual && m.id === optativaActual ? 'selected' : '';
      select.innerHTML += `<option value="${m.id}" ${selected}>${m.clave} - ${m.nombre}</option>`;
    });

  } catch (error) {
    console.error("Error cargando optativas:", error);
  }
}

async function actualizarGrupo() {
  const grupoId = document.getElementById('editGrupoId').value;
  const cuatrimestre = document.getElementById('editCuatrimestreGrupo').value;
  const nombreGrupo = document.getElementById('editNombreGrupo').value;
  const ciclo = document.getElementById('editCicloGrupo').value;
  const optativa = document.getElementById('editOptativaGrupo').value;

  if (!nombreGrupo || !ciclo) {
    alert("Completa todos los campos obligatorios");
    return;
  }

  try {
    const { error } = await supabase
      .from('grupos')
      .update({
        cuatrimestre: parseInt(cuatrimestre),
        nombre_grupo: nombreGrupo,
        ciclo_escolar: ciclo,
        optativa_elegida: optativa || null
      })
      .eq('id', grupoId);

    if (error) throw new Error(error.message);

    alert('Grupo actualizado con éxito');
    verGrupos();

  } catch (error) {
    alert("Error al actualizar grupo: " + error.message);
  }
}

// ============================================
// 2. CALIFICACIONES
// ============================================

function verCapturarCalificaciones() {
  const cosas = document.getElementById('herramientas');
  
  cosas.innerHTML = `
    <div class="card m-2">
      <div class="card-body">
        <h3 class="m-2">Capturar Calificaciones</h3>
        <div class="d-flex flex-wrap">
          <div class="col-5 m-2">
            <label class="form-label">Grupo</label>
            <select id="grupoCalif" class="form-select" onchange="cargarAlumnosMateriasCalif()">
              <option value="">Seleccionar...</option>
            </select>
          </div>
        </div>
        <div id="capturaCalifContainer">
          <p class="text-center m-4">Selecciona un grupo para comenzar</p>
        </div>
        <div class="d-flex gap-2 m-2" id="btnGuardarCalif" style="display:none;">
          <button class="btn btn-success w-100" onclick="guardarCalificaciones()">Guardar Calificaciones</button>
          <button class="btn btn-light w-100" onclick="limpiarHerramientas()">Cancelar</button>
        </div>
      </div>
    </div>
  `;

  cargarGruposCalif();
}

async function cargarGruposCalif() {
  try {
    const { data, error } = await supabase
      .from('grupos')
      .select(`
        id,
        carrera_id,
        cuatrimestre,
        nombre_grupo,
        ciclo_escolar,
        carreras (nombre)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const select = document.getElementById('grupoCalif');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    data.forEach(g => {
      const carreraNombre = g.carreras?.nombre || g.carrera_id;
      select.innerHTML += `
        <option value="${g.id}">
          ${carreraNombre} - ${g.cuatrimestre}° - Grupo ${g.nombre_grupo} (${g.ciclo_escolar})
        </option>
      `;
    });

  } catch (error) {
    console.error("Error cargando grupos:", error);
  }
}

async function cargarAlumnosMateriasCalif() {
  const grupoId = document.getElementById('grupoCalif').value;
  const container = document.getElementById('capturaCalifContainer');
  const btnGuardar = document.getElementById('btnGuardarCalif');

  if (!grupoId) {
    container.innerHTML = '<p class="text-center m-4">Selecciona un grupo para comenzar</p>';
    btnGuardar.style.display = 'none';
    return;
  }

  try {
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select('*')
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumno_grupo')
      .select(`
        alumno_id,
        alumnos (id, nombre)
      `)
      .eq('grupo_id', grupoId);

    if (alumnosError) throw new Error(alumnosError.message);

    if (alumnos.length === 0) {
      container.innerHTML = '<p class="text-center m-4">Este grupo no tiene alumnos asignados</p>';
      btnGuardar.style.display = 'none';
      return;
    }

    let { data: materias, error: materiasError } = await supabase
      .from('materias')
      .select('*')
      .eq('carrera_id', grupo.carrera_id)
      .eq('cuatrimestre', grupo.cuatrimestre)
      .eq('es_optativa', false)
      .order('clave');

    if (materiasError) throw new Error(materiasError.message);

    if (grupo.optativa_elegida) {
      const { data: optativa, error: optativaError } = await supabase
        .from('materias')
        .select('*')
        .eq('id', grupo.optativa_elegida)
        .single();

      if (!optativaError && optativa) {
        materias.push(optativa);
      }
    }

    let html = `
      <div class="table-container m-2" style="overflow-x:auto;">
        <table class="table" id="tablaCalif" style="font-size:13px;">
          <thead>
            <tr>
              <th style="min-width:150px; position:sticky; left:0; background:#2d3748; color:white; z-index:2;">Alumno</th>
              ${materias.map(m => `
                <th style="min-width:130px; text-align:center; font-size:12px;">
                  <strong>${m.clave}</strong><br>
                  <span style="font-weight:normal; font-size:10px; color:#ccc;">${m.nombre.length > 25 ? m.nombre.substring(0, 25) + '...' : m.nombre}</span>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
    `;

    const { data: califExistentes, error: califError } = await supabase
      .from('calificaciones')
      .select('*')
      .eq('grupo_id', grupoId);

    if (califError) throw new Error(califError.message);

    for (const alumno of alumnos) {
      const alumnoId = alumno.alumno_id;
      const alumnoNombre = alumno.alumnos?.nombre || 'Sin nombre';
      
      html += `<tr><td style="min-width:150px; position:sticky; left:0; background:white; z-index:1; font-weight:600;">${alumnoNombre}</td>`;
      
      for (const materia of materias) {
        const calif = califExistentes.find(c => 
          c.alumno_id === alumnoId && c.materia_id === materia.id
        );
        const valor = calif ? calif.calificacion : '';
        html += `
          <td style="text-align:center;">
            <input type="number" 
                   class="form-control input-calif" 
                   data-alumno="${alumnoId}" 
                   data-materia="${materia.id}"
                   value="${valor}" 
                   min="0" 
                   max="100" 
                   step="0.01"
                   placeholder="Calif."
                   style="width:80px; margin:0 auto; text-align:center; font-size:14px; padding:6px;">
          </td>
        `;
      }
      html += `</tr>`;
    }

    html += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = html;
    btnGuardar.style.display = 'block';

    window._grupoIdActual = grupoId;
    window._materiasActuales = materias.map(m => m.id);

  } catch (error) {
    container.innerHTML = `<p class="text-center m-4" style="color:red;">Error: ${error.message}</p>`;
    btnGuardar.style.display = 'none';
  }
}

async function guardarCalificaciones() {
  const grupoId = window._grupoIdActual;
  if (!grupoId) {
    alert("No hay grupo seleccionado");
    return;
  }

  const inputs = document.querySelectorAll('.input-calif');
  const calificaciones = [];

  inputs.forEach(input => {
    const valor = parseFloat(input.value);
    if (!isNaN(valor) && valor >= 0 && valor <= 100) {
      calificaciones.push({
        alumno_id: input.dataset.alumno,
        materia_id: input.dataset.materia,
        grupo_id: grupoId,
        calificacion: valor
      });
    }
  });

  if (calificaciones.length === 0) {
    alert("No hay calificaciones válidas para guardar");
    return;
  }

  try {
    // 1. Guardar calificaciones
    for (const calif of calificaciones) {
      const { error } = await supabase
        .from('calificaciones')
        .upsert({
          alumno_id: calif.alumno_id,
          materia_id: calif.materia_id,
          grupo_id: calif.grupo_id,
          calificacion: calif.calificacion
        }, {
          onConflict: 'alumno_id, materia_id, grupo_id'
        });

      if (error) throw new Error(error.message);
    }

    // 2. Actualizar promedio de cada alumno
    const alumnosUnicos = [...new Set(calificaciones.map(c => c.alumno_id))];
    
    for (const alumnoId of alumnosUnicos) {
      const { data: califs, error: selectError } = await supabase
        .from('calificaciones')
        .select('calificacion')
        .eq('alumno_id', alumnoId);

      if (selectError) throw new Error(selectError.message);

      if (califs.length > 0) {
        const suma = califs.reduce((acc, c) => acc + c.calificacion, 0);
        const promedio = Number((suma / califs.length).toFixed(2));

        const { error: updateError } = await supabase
          .from('alumnos')
          .update({ promedio: promedio })
          .eq('id', alumnoId);

        if (updateError) throw new Error(updateError.message);
      }
    }

    alert('Calificaciones guardadas con éxito');

  } catch (error) {
    alert("Error al guardar: " + error.message);
  }
}

// ============================================
// 3. ACTA DE EXÁMENES
// ============================================

async function cargarGruposCaratula() {
  try {
    const { data, error } = await supabase
      .from('grupos')
      .select(`
        id,
        carrera_id,
        cuatrimestre,
        nombre_grupo,
        ciclo_escolar,
        carreras (nombre)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const select = document.getElementById('grupoCaratula');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    data.forEach(g => {
      const carreraNombre = g.carreras?.nombre || g.carrera_id;
      select.innerHTML += `
        <option value="${g.id}">
          ${carreraNombre} - ${g.cuatrimestre}° - Grupo ${g.nombre_grupo} (${g.ciclo_escolar})
        </option>
      `;
    });

  } catch (error) {
    console.error("Error cargando grupos:", error);
  }
}

// ============================================
// 1. cargarDatosActa() - Formulario ACTA DE EXÁMENES
// ============================================
async function cargarDatosActa() {
  const grupoId = document.getElementById('grupoCaratula').value;
  const container = document.getElementById('actaDatosContainer');
  
  if (!grupoId) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';

  try {
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (id, nombre),
        optativa_elegida (id, clave, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumno_grupo')
      .select('alumno_id')
      .eq('grupo_id', grupoId);

    if (alumnosError) throw new Error(alumnosError.message);
    const totalAlumnos = alumnos.length;

    const { data: materias, error: materiasError } = await supabase
      .from('materias')
      .select(`
        *,
        profesor_materia (
          profesor_id,
          profesores (id, clave, nombre)
        )
      `)
      .eq('carrera_id', grupo.carrera_id)
      .eq('cuatrimestre', grupo.cuatrimestre)
      .eq('es_optativa', false)
      .order('clave');

    if (materiasError) throw new Error(materiasError.message);

    if (grupo.optativa_elegida) {
      const { data: optativa, error: optativaError } = await supabase
        .from('materias')
        .select(`
          *,
          profesor_materia (
            profesor_id,
            profesores (id, clave, nombre)
          )
        `)
        .eq('id', grupo.optativa_elegida)
        .single();

      if (!optativaError && optativa) {
        materias.push(optativa);
      }
    }

    const containerMaterias = document.getElementById('materiasDocentesContainer');
    let html = `
      <div style="overflow-x:auto;">
        <table class="table table-sm" style="font-size:11px; min-width:1400px;">
          <thead>
            <tr>
              <th colspan="2" style="border:1px solid #333; padding:4px; text-align:center;">MATERIA</th>
              <th colspan="2" style="border:1px solid #333; padding:4px; text-align:center;">DOCENTE</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">FECHA DE APLICACIÓN</th>
              <th colspan="4" style="border:1px solid #333; padding:4px; text-align:center;">No. DE ALUMNOS QUE SUSTENTARON EL EXAMEN</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">SD</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">NP</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">APROBARÓN</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">REPROBARÓN</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">OBSERVACIONES</th>
            </tr>
            <tr>
              <th style="border:1px solid #333; padding:4px; text-align:center;">CLAVE</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">EJE DE ENSEÑANZA</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">CATEDRATICO RPD</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">NOMBRE</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">ORDINARIO</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">EXTRAORDINARIO</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">TÍT/SUFIC.</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">RECURSÓ</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
              <th style="border:1px solid #333; padding:4px; text-align:center;"></th>
            </tr>
          </thead>
          <tbody>
    `;

    for (const materia of materias) {
      const profesor = materia.profesor_materia?.[0]?.profesores || {};
      const rpd = profesor.clave || '';
      const docente = profesor.nombre || '';

      html += `
        <tr>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><strong>${materia.clave}</strong></td>
          <td style="border:1px solid #333; padding:4px;">${materia.nombre}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="text" class="form-control form-control-sm" id="rpd_${materia.id}" value="${rpd}" placeholder="RPD" style="width:100px;"></td>
          <td style="border:1px solid #333; padding:4px;"><input type="text" class="form-control form-control-sm" id="docente_${materia.id}" value="${docente}" placeholder="Docente"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="date" class="form-control form-control-sm" id="fecha_${materia.id}" style="width:120px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="ord_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="ext_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="tit_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="rec_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="sd_${materia.id}" value="0" style="width:50px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="np_${materia.id}" value="0" style="width:50px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="aprob_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px; text-align:center;"><input type="number" class="form-control form-control-sm" id="reprob_${materia.id}" value="0" style="width:60px;"></td>
          <td style="border:1px solid #333; padding:4px;"><input type="text" class="form-control form-control-sm" id="obs_${materia.id}" placeholder="-" style="width:120px;"></td>
        </tr>
      `;
    }

    html += `
          </tbody>
        </table>
      </div>
    `;
    containerMaterias.innerHTML = html;

    window._totalAlumnosActa = totalAlumnos;

  } catch (error) {
    alert("Error al cargar datos: " + error.message);
  }
}


// ============================================
// 2. generarActaPDF() - Genera el PDF con celdas combinadas
// ============================================
async function generarActaPDF() {
  const grupoId = document.getElementById('grupoCaratula').value;
  if (!grupoId) {
    alert("Selecciona un grupo");
    return;
  }

  const container = document.getElementById('caratulaContainer');
  container.innerHTML = '<p class="text-center">Generando Acta...</p>';

  try {
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (id, nombre),
        optativa_elegida (id, clave, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    let { data: materias, error: materiasError } = await supabase
      .from('materias')
      .select(`
        *,
        profesor_materia (
          profesor_id,
          profesores (id, clave, nombre)
        )
      `)
      .eq('carrera_id', grupo.carrera_id)
      .eq('cuatrimestre', grupo.cuatrimestre)
      .eq('es_optativa', false)
      .order('clave');

    if (materiasError) throw new Error(materiasError.message);

    if (grupo.optativa_elegida) {
      const { data: optativa, error: optativaError } = await supabase
        .from('materias')
        .select(`
          *,
          profesor_materia (
            profesor_id,
            profesores (id, clave, nombre)
          )
        `)
        .eq('id', grupo.optativa_elegida)
        .single();

      if (!optativaError && optativa) {
        materias.push(optativa);
      }
    }

    const modalidad = document.getElementById('actaModalidad')?.value || 'No especificada';
    const acuerdo = document.getElementById('actaAcuerdo')?.value || 'N/A';
    const clave = document.getElementById('actaClave')?.value || 'N/A';
    const turno = document.getElementById('actaTurno')?.value || 'No especificado';
    const fechaGeneral = document.getElementById('actaFecha')?.value || new Date().toISOString().split('T')[0];
    const totalAlumnos = window._totalAlumnosActa || 0;

    let html = `
      <div class="acta-pdf" style="background:white; padding:30px; border:2px solid #333; border-radius:8px; font-family:'Times New Roman',serif; font-size:11px; max-width:1100px; margin:0 auto;">
        
        <!-- Encabezado con logos -->
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:3px double #333; padding-bottom:10px; margin-bottom:15px;">
          <div style="width:80px;"><img src="img/logo.png" style="max-width:80px; max-height:80px;" alt="Logo"></div>
          <div style="text-align:center; flex:1;">
            <h2 style="font-size:18px; margin:0;">COMPLEJO UNIVERSITARIO GRIDEHS</h2>
            <h3 style="font-size:16px; margin:5px 0;">ACTA DE EXÁMENES</h3>
          </div>
          <div style="width:80px; text-align:right;"><img src="img/escudo.svg" style="max-width:80px; max-height:80px;" alt="Escudo"></div>
        </div>

        <!-- Datos del programa -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px 15px; margin-bottom:15px; font-size:11px; padding:0 5px;">
          <div><strong>PROGRAMA ACADÉMICO:</strong> ${grupo.carreras?.nombre || grupo.carrera_id}</div>
          <div><strong>MODALIDAD:</strong> ${modalidad}</div>
          <div></div>
          
          <div><strong>ACUERDO No.:</strong> ${acuerdo}</div>
          <div><strong>FECHA:</strong> ${fechaGeneral}</div>
          <div><strong>CLAVE:</strong> ${clave}</div>
          
          <div><strong>CICLO ESCOLAR:</strong> ${grupo.ciclo_escolar}</div>
          <div><strong>CUATRIMESTRE:</strong> ${grupo.cuatrimestre}°</div>
          <div><strong>TURNO:</strong> ${turno}</div>
        </div>

        <!-- Tabla con celdas combinadas (colspan + rowspan) -->
        <table style="width:100%; border-collapse:collapse; font-size:10px; margin:10px 0;">
          <thead>
            <tr>
              <th colspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:25%;">MATERIA</th>
              <th colspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:25%;">DOCENTE</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:10%;">FECHA DE APLICACIÓN</th>
              <th colspan="4" style="border:1px solid #333; padding:4px; text-align:center; width:20%;">No. DE ALUMNOS QUE SUSTENTARON EL EXAMEN</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:4%;">SD</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:4%;">NP</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:6%;">APROBARÓN</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:6%;">REPROBARÓN</th>
              <th rowspan="2" style="border:1px solid #333; padding:4px; text-align:center; width:10%;">OBSERVACIONES</th>
            </tr>
            <tr>
              <th style="border:1px solid #333; padding:4px; text-align:center;">CLAVE</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">EJE DE ENSEÑANZA</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">CATEDRATICO RPD</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">NOMBRE</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">ORDINARIO</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">EXTRAORDINARIO</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">TÍT/SUFIC.</th>
              <th style="border:1px solid #333; padding:4px; text-align:center;">RECURSÓ</th>
            </tr>
          </thead>
          <tbody>
    `;

    for (const materia of materias) {
      const profesor = materia.profesor_materia?.[0]?.profesores || {};
      const rpd = document.getElementById(`rpd_${materia.id}`)?.value || profesor.clave || '';
      const docente = document.getElementById(`docente_${materia.id}`)?.value || profesor.nombre || '';
      const fecha = document.getElementById(`fecha_${materia.id}`)?.value || '';
      const ordinario = document.getElementById(`ord_${materia.id}`)?.value || 0;
      const extraordinario = document.getElementById(`ext_${materia.id}`)?.value || 0;
      const tit = document.getElementById(`tit_${materia.id}`)?.value || 0;
      const rec = document.getElementById(`rec_${materia.id}`)?.value || 0;
      const sd = document.getElementById(`sd_${materia.id}`)?.value || 0;
      const np = document.getElementById(`np_${materia.id}`)?.value || 0;
      const aprob = document.getElementById(`aprob_${materia.id}`)?.value || 0;
      const reprob = document.getElementById(`reprob_${materia.id}`)?.value || 0;
      const obs = document.getElementById(`obs_${materia.id}`)?.value || '';

      html += `
        <tr>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${materia.clave}</td>
          <td style="border:1px solid #333; padding:4px;">${materia.nombre}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${rpd}</td>
          <td style="border:1px solid #333; padding:4px;">${docente}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${fecha}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${ordinario}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${extraordinario}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${tit}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${rec}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${sd}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${np}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${aprob}</td>
          <td style="border:1px solid #333; padding:4px; text-align:center;">${reprob}</td>
          <td style="border:1px solid #333; padding:4px;">${obs}</td>
        </tr>
      `;
    }

    html += `
          </tbody>
        </table>

        <!-- Firmas -->
        <div style="display:flex; justify-content:space-between; margin-top:20px; padding-top:15px; border-top:2px solid #333;">
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">MTRA. MAGDALENA LUDMILA GARCIA GOMEZ</p>
            <p style="margin:0; font-size:9px;">NOMBRE CARGO Y FIRMA</p>
          </div>
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">MARCO TULIO GARCIA GOMEZ</p>
            <p style="margin:0; font-size:9px;">NOMBRE CARGO Y FIRMA</p>
          </div>
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">AUTORIZÓ (SSEMSyS)</p>
            <p style="margin:0; font-size:9px;">NOMBRE CARGO Y FIRMA</p>
          </div>
        </div>

        <div style="text-align:center; margin-top:5px;">
          <p style="margin:0; font-weight:bold; font-size:10px;">SELLO DE RECIBIDO (SSEMyS)</p>
          <p style="margin:0;">_________________</p>
        </div>

        <div style="text-align:center; margin-top:15px; font-size:9px; border-top:1px solid #ccc; padding-top:10px;">
          <p style="margin:0;">Para entregar en digital e impreso al área de control escolar. (Deberá de ingresar con oficio de solicitud de trámite y pago de derechos).</p>
        </div>
      </div>
      <div style="text-align:center; margin-top:15px;">
        <button class="btn btn-primary" onclick="imprimirActa()">🖨️ Imprimir / PDF</button>
      </div>
    `;

    container.innerHTML = html;

  } catch (error) {
    container.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
  }
}

// ============================================
// 3. imprimirActa()
// ============================================
function imprimirActa() {
  const contenido = document.querySelector('.acta-pdf');
  if (!contenido) return;

  const ventana = window.open('', '', 'width=1100,height=800');
  ventana.document.write(`
    <html>
      <head>
        <title>Acta de Exámenes</title>
        <style>
          body { margin:0; padding:20px; background:white; }
          @media print {
            body { padding:10px; }
            .no-print { display:none; }
          }
        </style>
      </head>
      <body>${contenido.outerHTML}</body>
    </html>
  `);
  ventana.document.close();
  ventana.print();
}

// ============================================
// 4. FORMATO DE INSCRIPCION
// ============================================

async function cargarGruposInscripcion() {
  try {
    const { data, error } = await supabase
      .from('grupos')
      .select(`
        id,
        carrera_id,
        cuatrimestre,
        nombre_grupo,
        ciclo_escolar,
        carreras (nombre)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const select = document.getElementById('grupoInscripcion');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar...</option>';
    data.forEach(g => {
      const carreraNombre = g.carreras?.nombre || g.carrera_id;
      select.innerHTML += `
        <option value="${g.id}">
          ${carreraNombre} - ${g.cuatrimestre}° - Grupo ${g.nombre_grupo} (${g.ciclo_escolar})
        </option>
      `;
    });

  } catch (error) {
    console.error("Error cargando grupos:", error);
  }
}

async function cargarDatosInscripcion() {
  const grupoId = document.getElementById('grupoInscripcion').value;
  const container = document.getElementById('inscripcionDatosContainer');
  
  if (!grupoId) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';

  try {
    // Obtener grupo
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (id, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    // Obtener alumnos del grupo
    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumno_grupo')
      .select(`
        alumno_id,
        alumnos (id, nombre)
      `)
      .eq('grupo_id', grupoId);

    if (alumnosError) throw new Error(alumnosError.message);

    // Pre-cargar ciclo escolar
    document.getElementById('insCuatrimestre').value = `${grupo.cuatrimestre}°`;

    // Mostrar alumnos
    const containerAlumnos = document.getElementById('alumnosInscripcionContainer');
    let alumnosHtml = `
      <div style="overflow-x:auto;">
        <table class="table table-sm" style="font-size:12px; min-width:1200px;">
          <thead>
            <tr>
              <th style="min-width:40px;">No.</th>
              <th style="min-width:100px;">Matrícula</th>
              <th style="min-width:150px;">Nombre del Alumno (A)</th>
              <th style="min-width:120px;">CURP</th>
              <th style="min-width:100px;">Acta Nac.</th>
              <th style="min-width:100px;">Calidad Migr.</th>
              <th style="min-width:120px;">Cert. Lic.</th>
              <th style="min-width:120px;">Carta Acept.</th>
              <th style="min-width:80px;">Título</th>
              <th style="min-width:100px;">Cédula Prof.</th>
              <th style="min-width:120px;">Revalidación</th>
              <th style="min-width:120px;">Cert. Maestría</th>
              <th style="min-width:120px;">Dictamen Equiv.</th>
              <th style="min-width:100px;">Baja Temp.</th>
              <th style="min-width:100px;">Baja Def.</th>
              <th style="min-width:150px;">Observaciones</th>
            </tr>
          </thead>
          <tbody>
    `;

    alumnos.forEach((a, idx) => {
      const alumnoId = a.alumno_id;
      alumnosHtml += `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${a.alumnos?.id || alumnoId}</td>
          <td>${a.alumnos?.nombre || 'Sin nombre'}</td>
          <td><input type="text" class="form-control form-control-sm" id="ins_curp_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_acta_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_migra_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_certlic_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_carta_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_titulo_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_cedula_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_reval_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_certmaes_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_dictamen_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_bajatemp_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_bajadef_${alumnoId}" placeholder="-"></td>
          <td><input type="text" class="form-control form-control-sm" id="ins_obs_${alumnoId}" placeholder="-"></td>
        </tr>
      `;
    });

    alumnosHtml += `
          </tbody>
        </table>
      </div>
    `;
    containerAlumnos.innerHTML = alumnosHtml;

  } catch (error) {
    alert("Error al cargar datos: " + error.message);
  }
}

async function generarInscripcionPDF() {
  const grupoId = document.getElementById('grupoInscripcion').value;
  if (!grupoId) {
    alert("Selecciona un grupo");
    return;
  }

  const container = document.getElementById('inscripcionContainer');
  container.innerHTML = '<p class="text-center">Generando Formato...</p>';

  try {
    const { data: grupo, error: grupoError } = await supabase
      .from('grupos')
      .select(`
        *,
        carreras (id, nombre)
      `)
      .eq('id', grupoId)
      .single();

    if (grupoError) throw new Error(grupoError.message);

    const { data: alumnos, error: alumnosError } = await supabase
      .from('alumno_grupo')
      .select(`
        alumno_id,
        alumnos (id, nombre)
      `)
      .eq('grupo_id', grupoId);

    if (alumnosError) throw new Error(alumnosError.message);

    const modalidad = document.getElementById('insModalidad').value || '';
    const acuerdo = document.getElementById('insAcuerdo').value || '';
    const clave = document.getElementById('insClave').value || '';
    const turno = document.getElementById('insTurno').value || '';
    const fecha = document.getElementById('insFecha').value || new Date().toISOString().split('T')[0];
    const cuatrimestre = document.getElementById('insCuatrimestre').value || `${grupo.cuatrimestre}°`;
    const tipo = document.getElementById('insTipo').value || 'INSCRIPCION';

    let html = `
      <div class="inscripcion-pdf" style="background:white; padding:15px; border:2px solid #333; border-radius:8px; font-family:'Times New Roman',serif; font-size:10px; max-width:1100px; margin:0 auto;">
        
        <!-- Encabezado con logos -->
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:3px double #333; padding-bottom:10px; margin-bottom:15px;">
          <div style="width:80px;"><img src="img/logo.png" style="max-width:80px; max-height:80px;" alt="Logo"></div>
          <div style="text-align:center; flex:1;">
            <h2 style="font-size:18px; margin:0;">COMPLEJO UNIVERSITARIO GRIDEHS</h2>
            <h3 style="font-size:16px; margin:5px 0;">${tipo}</h3>
          </div>
          <div style="width:80px; text-align:right;"><img src="img/escudo.svg" style="max-width:80px; max-height:80px;" alt="Escudo"></div>
        </div>

        <!-- Datos del programa -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px 20px; margin-bottom:15px; font-size:11px;">
          <div><strong>PROGRAMA ACADÉMICO:</strong> ${grupo.carreras?.nombre || grupo.carrera_id}</div>
          <div><strong>MODALIDAD:</strong> ${modalidad}</div>
          <div></div>
          <div><strong>ACUERDO No.:</strong> ${acuerdo}</div>
          <div><strong>DE FECHA:_</strong> ${fecha}</div>
          <div><strong>CLAVE:</strong> ${clave}</div>
          <div><strong>CICLO ESCOLAR:</strong> ${grupo.ciclo_escolar}</div>
          <div><strong>CUATRIMESTRE:</strong> ${cuatrimestre}</div>
          <div><strong>TURNO:</strong> ${turno}</div>
        </div>

        <!-- Tabla de 16 columnas -->
        <table style="width:100%; border-collapse:collapse; font-size:9px; margin:10px 0; table-layout:fixed;">
          <thead>
            <tr style="background:#f0f0f0;">
              <th style="border:1px solid #333; padding:3px; text-align:center; width:4%;">No.</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:8%;">MATRÍCULA</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:12%;">NOMBRE DEL ALUMNO (A)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:6%;">CURP (ACTUALIZADO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:6%;">ACTA DE NACIMIENTO</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:6%;">CALIDAD MIGRATORIA (EN SU CASO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:7%;">CERTIFICADO TOTAL DE LICENCIATURA (LEGALIZADO EN SU CASO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:7%;">CARTA DE ACEPTACIÓN (CUANDO SEA MODALIDAD DE TITULACIÓN)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:5%;">TÍTULO</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:6%;">CÉDULA PROFESIONAL</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:7%;">RESOLUCIÓN DE REVALIDACIÓN DE ESTUDIOS DE LICENCIATURA (EN SU CASO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:7%;">CERTIFICADO PARCIAL Y/O TOTAL DE MAESTRÍA (EN SU CASO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:7%;">DICTAMEN DE RESOLUCIÓN DE EQUIVALENCIA (EN SU CASO)</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:5%;">BAJA TEMPORAL</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:5%;">BAJA DEFINITIVA</th>
              <th style="border:1px solid #333; padding:3px; text-align:center; width:9%;">OBSERVACIONES</th>
            </tr>
          </thead>
          <tbody>
    `;

    for (const a of alumnos) {
      const alumnoId = a.alumno_id;
      const curp = document.getElementById(`ins_curp_${alumnoId}`)?.value || '';
      const acta = document.getElementById(`ins_acta_${alumnoId}`)?.value || '';
      const migra = document.getElementById(`ins_migra_${alumnoId}`)?.value || '';
      const certlic = document.getElementById(`ins_certlic_${alumnoId}`)?.value || '';
      const carta = document.getElementById(`ins_carta_${alumnoId}`)?.value || '';
      const titulo = document.getElementById(`ins_titulo_${alumnoId}`)?.value || '';
      const cedula = document.getElementById(`ins_cedula_${alumnoId}`)?.value || '';
      const reval = document.getElementById(`ins_reval_${alumnoId}`)?.value || '';
      const certmaes = document.getElementById(`ins_certmaes_${alumnoId}`)?.value || '';
      const dictamen = document.getElementById(`ins_dictamen_${alumnoId}`)?.value || '';
      const bajatemp = document.getElementById(`ins_bajatemp_${alumnoId}`)?.value || '';
      const bajadef = document.getElementById(`ins_bajadef_${alumnoId}`)?.value || '';
      const obs = document.getElementById(`ins_obs_${alumnoId}`)?.value || '';

      html += `
        <tr>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${alumnos.indexOf(a) + 1}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${a.alumnos?.id || alumnoId}</td>
          <td style="border:1px solid #333; padding:3px;">${a.alumnos?.nombre || 'Sin nombre'}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${curp}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${acta}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${migra}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${certlic}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${carta}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${titulo}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${cedula}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${reval}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${certmaes}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${dictamen}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${bajatemp}</td>
          <td style="border:1px solid #333; padding:3px; text-align:center;">${bajadef}</td>
          <td style="border:1px solid #333; padding:3px;">${obs}</td>
        </tr>
      `;
    }

    html += `
          </tbody>
        </table>

        <!-- Firmas -->
        <div style="display:flex; justify-content:space-between; margin-top:20px; padding-top:15px; border-top:2px solid #333;">
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">MTRA. MAGDALENA LUDMILA GARCIA GOMEZ</p>
            <p style="margin:0; font-size:8px;">NOMBRE CARGO Y FIRMA</p>
          </div>
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">MARCO TULIO GARCIA GOMEZ</p>
            <p style="margin:0; font-size:8px;">NOMBRE CARGO Y FIRMA</p>
          </div>
          <div style="text-align:center; flex:1;">
            <p style="margin:0;">_________________</p>
            <p style="margin:0; font-weight:bold; font-size:10px;">AUTORIZÓ (SSEMSyS)</p>
            <p style="margin:0; font-size:8px;">NOMBRE CARGO Y FIRMA</p>
          </div>
        </div>

        <div style="text-align:center; margin-top:5px;">
          <p style="margin:0; font-weight:bold; font-size:10px;">SELLO DE RECIBIDO (SSEMyS)</p>
          <p style="margin:0;">_________________</p>
        </div>

        <div style="text-align:center; margin-top:15px; font-size:8px; border-top:1px solid #ccc; padding-top:10px;">
          <p style="margin:0;">Para entregar en digital e impreso al área de control escolar. (Deberá de ingresar con oficio de solicitud de trámite y pago de derechos).</p>
        </div>
      </div>
      <div style="text-align:center; margin-top:15px;">
        <button class="btn btn-primary" onclick="imprimirInscripcion()">🖨️ Imprimir / PDF</button>
      </div>
    `;

    container.innerHTML = html;

  } catch (error) {
    container.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
  }
}

function imprimirInscripcion() {
  const contenido = document.querySelector('.inscripcion-pdf');
  if (!contenido) {
    alert("No hay formato para imprimir");
    return;
  }

  const ventana = window.open('', '', 'width=1100,height=800');
  ventana.document.write(`
    <html>
      <head>
        <title>Formato de Inscripción</title>
        <style>
          @page {
            margin: 5px !important;
            size: landscape !important;
          }
          body { 
            margin: 0; 
            padding: 5px; 
            background: white; 
            font-family: 'Times New Roman', serif;
            font-size: 8px !important;
          }
          .inscripcion-pdf {
            padding: 8px !important;
            font-size: 8px !important;
            max-width: 100% !important;
          }
          .inscripcion-pdf table {
            font-size: 7px !important;
            width: 100% !important;
            table-layout: fixed !important;
          }
          .inscripcion-pdf th,
          .inscripcion-pdf td {
            padding: 2px 3px !important;
            word-wrap: break-word !important;
            overflow-wrap: break-word !important;
            white-space: normal !important;
          }
          .inscripcion-pdf img {
            max-width: 60px !important;
            max-height: 60px !important;
          }
          @media print {
            body { padding: 3px; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>${contenido.outerHTML}</body>
    </html>
  `);
  ventana.document.close();
  setTimeout(() => {
    ventana.print();
  }, 500);
}


// ============================================
// ASISTENCIA SIMPLIFICADA
// ============================================

// ============================================
// ASISTENCIA - ALUMNOS (SOLO ENTRADA)
// ============================================

let _alumnoSeleccionado = null;

async function buscarAlumnoAsistencia() {
  const input = document.getElementById('buscarAlumno');
  let query = input.value.trim();
  const container = document.getElementById('resultadoAlumno');

  if (query.length === 0) {
    container.innerHTML = '<p class="text-muted">Escribe o escanea un código...</p>';
    _alumnoSeleccionado = null;
    return;
  }

  console.log("🔍 Buscando alumno:", query);

  try {
    // Buscar por ID exacto
    const { data: alumnos, error } = await supabase
      .from('alumnos')
      .select('id, nombre')
      .eq('id', query)
      .limit(1);

    if (error) {
      console.error("Error en búsqueda de alumno:", error);
      container.innerHTML = `<p class="text-danger">Error al buscar: ${error.message}</p>`;
      return;
    }

    if (alumnos && alumnos.length > 0) {
      const a = alumnos[0];
      _alumnoSeleccionado = { id: a.id, tipo: 'alumno', nombre: a.nombre };
      mostrarResultadoAlumno(_alumnoSeleccionado);
      return;
    }

    container.innerHTML = `<p class="text-muted">No encontrado: "${query}"</p>`;
    _alumnoSeleccionado = null;

  } catch (error) {
    console.error("Error en buscarAlumnoAsistencia:", error);
    container.innerHTML = `<p class="text-danger">Error: ${error.message}</p>`;
  }
}

function mostrarResultadoAlumno(persona) {
  const container = document.getElementById('resultadoAlumno');

  container.innerHTML = `
    <div class="card mt-2" style="background:#f8f9fa; border: 2px solid #28a745;">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-1">${persona.nombre}</h5>
            <p class="mb-0 text-muted">👨‍🎓 Alumno | ID: ${persona.id}</p>
          </div>
          <button class="btn btn-success btn-lg" onclick="registrarAsistenciaAlumno()" style="min-width: 180px;">
            ✅ Registrar Entrada
          </button>
        </div>
      </div>
    </div>
  `;
}

async function registrarAsistenciaAlumno() {
  if (!_alumnoSeleccionado) {
    alert("Primero busca un alumno");
    return;
  }

  const ahora = new Date();
  const fecha = ahora.toISOString().split('T')[0];
  const hora = ahora.toTimeString().split(' ')[0];

  try {
    const { error } = await supabase
      .from('asistencia')
      .insert({
        tipo_persona: 'alumno',
        persona_id: _alumnoSeleccionado.id,
        fecha: fecha,
        hora: hora,
        tipo: 'Entrada'
      });

    if (error) throw new Error(error.message);

    alert(`✅ Entrada registrada para ${_alumnoSeleccionado.nombre} a las ${hora}`);
    document.getElementById('buscarAlumno').value = '';
    document.getElementById('buscarAlumno').focus();
    _alumnoSeleccionado = null;
    document.getElementById('resultadoAlumno').innerHTML = '<p class="text-muted">¡Registrado! Escanea el siguiente...</p>';

  } catch (error) {
    console.error("Error en registrarAsistenciaAlumno:", error);
    alert("Error al registrar: " + error.message);
  }
}


// ============================================
// ASISTENCIA - PROFESORES (ENTRADA O SALIDA)
// ============================================

let _profesorSeleccionado = null;

async function buscarProfesorAsistencia() {
  const input = document.getElementById('buscarProfesor');
  let query = input.value.trim();
  const container = document.getElementById('resultadoProfesor');

  if (query.length === 0) {
    container.innerHTML = '<p class="text-muted">Escribe o escanea un código...</p>';
    _profesorSeleccionado = null;
    return;
  }

  console.log("🔍 Buscando profesor:", query);

  try {
    // Buscar por RPD (clave) exacto
    const { data: profesores, error } = await supabase
      .from('profesores')
      .select('id, clave, nombre')
      .eq('clave', query)
      .limit(1);

    if (error) {
      console.error("Error en búsqueda de profesor:", error);
      container.innerHTML = `<p class="text-danger">Error al buscar: ${error.message}</p>`;
      return;
    }

    if (profesores && profesores.length > 0) {
      const p = profesores[0];
      _profesorSeleccionado = { id: p.id, tipo: 'profesor', nombre: p.nombre, rpd: p.clave };
      mostrarResultadoProfesor(_profesorSeleccionado);
      return;
    }

    // Buscar por nombre (exacto)
    const { data: profesoresPorNombre } = await supabase
      .from('profesores')
      .select('id, clave, nombre')
      .eq('nombre', query)
      .limit(1);

    if (profesoresPorNombre && profesoresPorNombre.length > 0) {
      const p = profesoresPorNombre[0];
      _profesorSeleccionado = { id: p.id, tipo: 'profesor', nombre: p.nombre, rpd: p.clave };
      mostrarResultadoProfesor(_profesorSeleccionado);
      return;
    }

    container.innerHTML = `<p class="text-muted">No encontrado: "${query}"</p>`;
    _profesorSeleccionado = null;

  } catch (error) {
    console.error("Error en buscarProfesorAsistencia:", error);
    container.innerHTML = `<p class="text-danger">Error: ${error.message}</p>`;
  }
}

function mostrarResultadoProfesor(persona) {
  const container = document.getElementById('resultadoProfesor');

  container.innerHTML = `
    <div class="card mt-2" style="background:#f8f9fa; border: 2px solid #007bff;">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-1">${persona.nombre}</h5>
            <p class="mb-0 text-muted">🧑‍🏫 Profesor | RPD: ${persona.rpd}</p>
          </div>
          <div class="d-flex gap-2 align-items-center">
            <label class="form-label mb-0 me-1" style="font-weight:bold;">Tipo:</label>
            <select id="tipoProfesorSelect" class="form-select" style="width:140px;">
              <option value="Entrada" selected>🔴 Entrada</option>
              <option value="Salida">🟢 Salida</option>
            </select>
            <button class="btn btn-primary btn-lg" onclick="registrarAsistenciaProfesor()" style="min-width: 140px;">
              📝 Registrar
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function registrarAsistenciaProfesor() {
  if (!_profesorSeleccionado) {
    alert("Primero busca un profesor");
    return;
  }

  const tipo = document.getElementById('tipoProfesorSelect').value;
  const ahora = new Date();
  const fecha = ahora.toISOString().split('T')[0];
  const hora = ahora.toTimeString().split(' ')[0];

  try {
    const { error } = await supabase
      .from('asistencia')
      .insert({
        tipo_persona: 'profesor',
        persona_id: _profesorSeleccionado.id,
        fecha: fecha,
        hora: hora,
        tipo: tipo
      });

    if (error) throw new Error(error.message);

    alert(`✅ ${tipo} registrada para ${_profesorSeleccionado.nombre} a las ${hora}`);
    document.getElementById('buscarProfesor').value = '';
    document.getElementById('buscarProfesor').focus();
    _profesorSeleccionado = null;
    document.getElementById('resultadoProfesor').innerHTML = '<p class="text-muted">¡Registrado! Escanea el siguiente...</p>';

  } catch (error) {
    console.error("Error en registrarAsistenciaProfesor:", error);
    alert("Error al registrar: " + error.message);
  }
}








async function generarReporteAsistencia() {
  const container = document.getElementById('reporteContainer');
  container.innerHTML = '<p class="text-center">Generando reporte...</p>';

  const tipoPersona = document.getElementById('reporteTipoPersona').value;
  const personaId = document.getElementById('reportePersonaId').value.trim();
  const fechaDesde = document.getElementById('reporteFechaDesde').value;
  const fechaHasta = document.getElementById('reporteFechaHasta').value;

  try {
    let query = supabase.from('asistencia').select('*');

    if (tipoPersona) query = query.eq('tipo_persona', tipoPersona);
    if (personaId) query = query.eq('persona_id', personaId);
    if (fechaDesde) query = query.gte('fecha', fechaDesde);
    if (fechaHasta) query = query.lte('fecha', fechaHasta);

    const { data, error } = await query.order('fecha', { ascending: false });

    if (error) throw new Error(error.message);

    if (data.length === 0) {
      container.innerHTML = '<p class="text-center">No se encontraron registros</p>';
      return;
    }

    let html = `
      <div class="reporte-asistencia" style="background:white; padding:20px; border:1px solid #333; border-radius:8px; font-family:'Times New Roman',serif; font-size:12px;">
        <h4 style="text-align:center;">Reporte de Asistencia</h4>
        <p style="text-align:center; font-size:10px; margin-bottom:15px;">
          ${fechaDesde ? `Desde: ${fechaDesde}` : ''} ${fechaHasta ? `Hasta: ${fechaHasta}` : ''}
          ${tipoPersona ? `| Tipo: ${tipoPersona}` : ''}
          ${personaId ? `| ID: ${personaId}` : ''}
        </p>
        <table style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f0f0f0;">
              <th style="border:1px solid #333; padding:6px; text-align:center;">Fecha</th>
              <th style="border:1px solid #333; padding:6px; text-align:center;">Hora</th>
              <th style="border:1px solid #333; padding:6px; text-align:center;">Persona</th>
              <th style="border:1px solid #333; padding:6px; text-align:center;">ID/RPD</th>
              <th style="border:1px solid #333; padding:6px; text-align:center;">Tipo</th>
            </tr>
          </thead>
          <tbody>
    `;

    for (const row of data) {
      let nombre = row.persona_id;
      let id = row.persona_id;

      if (row.tipo_persona === 'profesor') {
        const { data: persona } = await supabase
          .from('profesores')
          .select('nombre, clave, id')
          .eq('id', row.persona_id)
          .single();
        
        if (persona) {
          nombre = persona.nombre;
          id = persona.clave || persona.id;
        }
      } else {
        const { data: persona } = await supabase
          .from('alumnos')
          .select('nombre, id')
          .eq('id', row.persona_id)
          .single();
        
        if (persona) {
          nombre = persona.nombre;
          id = persona.id;
        }
      }

     
      const tipoColor = row.tipo === 'Entrada' ? 'color:green;' : 'color:red;';

      html += `
        <tr>
          <td style="border:1px solid #333; padding:6px; text-align:center;">${row.fecha}</td>
          <td style="border:1px solid #333; padding:6px; text-align:center;">${row.hora}</td>
          <td style="border:1px solid #333; padding:6px;">${nombre}</td>
          <td style="border:1px solid #333; padding:6px; text-align:center;">${id}</td>
          <td style="border:1px solid #333; padding:6px; text-align:center; ${tipoColor}"> ${row.tipo}</td>
        </tr>
      `;
    }

    html += `
          </tbody>
        </table>
        <div style="text-align:center; margin-top:15px; font-size:10px;">
          <p>Total de registros: ${data.length}</p>
        </div>
      </div>
      <div style="text-align:center; margin-top:15px;">
        <button class="btn btn-primary" onclick="imprimirReporteAsistencia()">🖨️ Imprimir / PDF</button>
      </div>
    `;

    container.innerHTML = html;

  } catch (error) {
    container.innerHTML = `<p class="text-danger">Error: ${error.message}</p>`;
  }
}


function imprimirReporteAsistencia() {
  const contenido = document.querySelector('.reporte-asistencia');
  if (!contenido) {
    alert("No hay reporte para imprimir");
    return;
  }

  const ventana = window.open('', '', 'width=1100,height=800');
  ventana.document.write(`
    <html>
      <head>
        <title>Reporte de Asistencia</title>
        <style>
          body { 
            margin: 20px; 
            padding: 20px; 
            background: white; 
            font-family: 'Times New Roman', serif;
          }
          .reporte-asistencia {
            max-width: 1100px;
            margin: 0 auto;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
          }
          th, td {
            border: 1px solid #333;
            padding: 6px;
            text-align: center;
          }
          th {
            background: #f0f0f0;
          }
          h4 {
            text-align: center;
            margin-bottom: 5px;
          }
          .filtros {
            text-align: center;
            font-size: 10px;
            margin-bottom: 15px;
          }
          .total {
            text-align: center;
            margin-top: 15px;
            font-size: 10px;
          }
          @media print {
            body { margin: 10px; padding: 10px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>${contenido.outerHTML}</body>
    </html>
  `);
  ventana.document.close();
  setTimeout(() => {
    ventana.print();
  }, 500);
}

// ============================================
// EXPONER FUNCIONES GLOBALMENTE
// ============================================
window.cargarCarreras = cargarCarreras;
window.mostrarOptativas = mostrarOptativas;
window.crearGrupo = crearGrupo;
window.cargarGrupos = cargarGrupos;
window.cargarAlumnosSinGrupo = cargarAlumnosSinGrupo;
window.asignarAlumno = asignarAlumno;
window.verGrupos = verGrupos;
window.verDetalleGrupo = verDetalleGrupo;
window.eliminarGrupo = eliminarGrupo;
window.editarGrupo = editarGrupo;
window.cargarOptativasEditar = cargarOptativasEditar;
window.actualizarGrupo = actualizarGrupo;
window.verCapturarCalificaciones = verCapturarCalificaciones;
window.cargarGruposCalif = cargarGruposCalif;
window.cargarAlumnosMateriasCalif = cargarAlumnosMateriasCalif;
window.guardarCalificaciones = guardarCalificaciones;
window.cargarGruposCaratula = cargarGruposCaratula;
window.cargarDatosActa = cargarDatosActa;
window.generarActaPDF = generarActaPDF;
window.imprimirActa = imprimirActa;
window.cargarGruposInscripcion = cargarGruposInscripcion;
window.cargarDatosInscripcion = cargarDatosInscripcion;
window.generarInscripcionPDF = generarInscripcionPDF;
window.imprimirInscripcion = imprimirInscripcion;


window.buscarAlumnoAsistencia = buscarAlumnoAsistencia;
window.mostrarResultadoAlumno = mostrarResultadoAlumno;
window.registrarAsistenciaAlumno = registrarAsistenciaAlumno;
window.buscarProfesorAsistencia = buscarProfesorAsistencia;
window.mostrarResultadoProfesor = mostrarResultadoProfesor;
window.registrarAsistenciaProfesor = registrarAsistenciaProfesor;

window.generarReporteAsistencia = generarReporteAsistencia;
window.imprimirReporteAsistencia = imprimirReporteAsistencia;
window.cargarGruposPorAlumno = cargarGruposPorAlumno;