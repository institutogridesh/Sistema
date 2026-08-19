// ============================================
// profesores.js - Gestión de Profesores con Materias
// ============================================

// ============================================
// 1. REGISTRAR PROFESOR
// ============================================
async function registrarProfesor() {
  try {
    const id = document.getElementById('claveProfesor').value.trim();
    const nombre = document.getElementById('nomProfesor').value;
    const maestria = document.getElementById('maestriaProfesor').value;
    const telefono = document.getElementById('telProfesor').value;
    const correo = document.getElementById('correoProfesor').value;
    const horario = document.getElementById('horarioProfesor').value;
    const selectMaterias = document.getElementById('materiasProfesor');
const materiaIds = Array.from(selectMaterias.selectedOptions).map(opt => opt.value);

    if (!id) {
      alert("La clave del profesor es obligatoria");
      return;
    }
    if (!nombre) {
      alert("El nombre del profesor es obligatorio");
      return;
    }

    // 1. Insertar profesor
    const { error: profError } = await supabase
      .from('profesores')
      .insert({
        id: id,
        clave: id,
        nombre: nombre,
        maestria: maestria,
        telefono: telefono,
        correo: correo,
        horario: horario,
        estado: 'Activo'
      });

    if (profError) throw new Error(profError.message);

    // 2. Asignar materias (si se seleccionaron)
    if (materiaIds && materiaIds.length > 0) {
      const asignaciones = materiaIds.map(mid => ({
        profesor_id: id,
        materia_id: mid
      }));

      const { error: materiaError } = await supabase
        .from('profesor_materia')
        .insert(asignaciones);

      if (materiaError) throw new Error(materiaError.message);
    }

    alert(`Profesor ${nombre} registrado con éxito`);
    verProfesores();

  } catch (error) {
    alert("Error al registrar: " + error.message);
  }
}

// ============================================
// 2. VER PROFESORES
// ============================================
async function verProfesores() {
  const cosas = document.getElementById('herramientas');

  cosas.innerHTML = `
    <div class="d-flex justify-content-between align-items-center m-2">
      <h2>Lista de Profesores</h2>
      <button class="btn btn-success" onclick="verRegistroProfesor()">+ Nuevo Profesor</button>
    </div>
    <div class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th>Clave</th>
            <th>Nombre</th>
            <th>Maestría</th>
            <th>Teléfono</th>
            <th>Correo</th>
            <th>Materias</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tablaProfesores">
          <tr><td colspan="8" class="text-center">Cargando...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const { data: profesores, error } = await supabase
      .from('profesores')
      .select(`
        *,
        profesor_materia (
          materia_id,
          materias (
            id,
            clave,
            nombre,
            carrera_id,
            carreras (nombre)
          )
        )
      `)
      .order('nombre');

    if (error) throw new Error(error.message);

    const tabla = document.getElementById('tablaProfesores');
    tabla.innerHTML = '';

    if (profesores.length === 0) {
      tabla.innerHTML = '<tr><td colspan="8" class="text-center">No hay profesores registrados</td></tr>';
      return;
    }

    for (const prof of profesores) {
      const materias = prof.profesor_materia || [];
      const materiasTexto = materias.map(m => 
        `${m.materias?.clave || ''} - ${m.materias?.nombre || ''}`
      ).filter(Boolean).join(', ') || 'Sin asignar';

      tabla.innerHTML += `
        <tr>
          <td><strong>${prof.clave || prof.id}</strong></td>
          <td>${prof.nombre}</td>
          <td>${prof.maestria || '-'}</td>
          <td>${prof.telefono || '-'}</td>
          <td>${prof.correo || '-'}</td>
          <td style="font-size:12px;">${materiasTexto}</td>
          <td><span class="badge ${prof.estado === 'Activo' ? 'badge-success' : 'badge-danger'}">${prof.estado}</span></td>
          <td>
            <button class="btn btn-info btn-sm" onclick="editarProfesor('${prof.id}')">✏️</button>
            <button class="btn btn-danger btn-sm" onclick="eliminarProfesor('${prof.id}')">🗑️</button>
          </td>
        </tr>
      `;
    }

  } catch (error) {
    document.getElementById('tablaProfesores').innerHTML = 
      `<tr><td colspan="8" class="text-center" style="color:red;">Error: ${error.message}</td></tr>`;
  }
}

// ============================================
// 3. FORMULARIO REGISTRO PROFESOR
// ============================================
function verRegistroProfesor() {
  const cosas = document.getElementById('herramientas');

  cosas.innerHTML = `
    <h2 class="m-2">Registrar Nuevo Profesor</h2>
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
            <input type="text" placeholder="Ej: Lunes y Miércoles 9-11" id="horarioProfesor" class="form-control">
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
// 4. CARGAR MATERIAS EN SELECT
// ============================================
async function cargarMateriasSelect(selectId) {
  try {
    const { data, error } = await supabase
      .from('materias')
      .select(`
        id,
        clave,
        nombre,
        carrera_id,
        carreras (nombre)
      `)
      .order('clave');

    if (error) throw new Error(error.message);

    const select = document.getElementById(selectId);
    if (!select) return;

    select.innerHTML = '';
    data.forEach(m => {
      const carreraNombre = m.carreras?.nombre || m.carrera_id;
      const option = document.createElement('option');
      option.value = m.id;
      option.textContent = `${m.clave} - ${m.nombre} (${carreraNombre})`;
      select.appendChild(option);
    });

  } catch (error) {
    console.error("Error cargando materias:", error);
    const select = document.getElementById(selectId);
    if (select) {
      select.innerHTML = '<option value="">Error al cargar materias</option>';
    }
  }
}

// ============================================
// 5. EDITAR PROFESOR
// ============================================
async function editarProfesor(id) {
  try {
    const { data: prof, error } = await supabase
      .from('profesores')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);

    // Obtener materias del profesor
    const { data: materiasAsignadas, error: materiasError } = await supabase
      .from('profesor_materia')
      .select('materia_id')
      .eq('profesor_id', id);

    if (materiasError) throw new Error(materiasError.message);

    const materiasIds = materiasAsignadas.map(m => m.materia_id);

    const cosas = document.getElementById('herramientas');

    cosas.innerHTML = `
      <h2 class="m-2">Editar Profesor</h2>
      <div class="card m-2">
        <div class="card-body">
          <input type="hidden" id="editIdProfesor" value="${prof.id}">
          <div class="d-flex flex-wrap">
            <div class="col-6">
              <label class="form-label">Clave</label>
              <input type="text" id="editClaveProfesor" class="form-control" value="${prof.clave || prof.id}" disabled>
              <small class="text-muted">La clave no se puede modificar</small>
            </div>
            <div class="col-6">
              <label class="form-label">Nombre completo *</label>
              <input type="text" id="editNomProfesor" class="form-control" value="${prof.nombre}">
            </div>
            <div class="col-6">
              <label class="form-label">Maestría / Especialidad</label>
              <input type="text" id="editMaestriaProfesor" class="form-control" value="${prof.maestria || ''}">
            </div>
            <div class="col-6">
              <label class="form-label">Teléfono</label>
              <input type="number" id="editTelProfesor" class="form-control" value="${prof.telefono || ''}">
            </div>
            <div class="col-6">
              <label class="form-label">Correo electrónico</label>
              <input type="email" id="editCorreoProfesor" class="form-control" value="${prof.correo || ''}">
            </div>
            <div class="col-6">
              <label class="form-label">Horario</label>
              <input type="text" id="editHorarioProfesor" class="form-control" value="${prof.horario || ''}">
            </div>
            <div class="col-12">
              <label class="form-label">Materias que imparte</label>
              <select id="editMateriasProfesor" class="form-select" multiple style="height:120px;">
                <option value="">Cargando materias...</option>
              </select>
              <small class="text-muted">Mantén presionado Ctrl (Windows) o Cmd (Mac) para seleccionar múltiples materias</small>
            </div>
            <div class="col-12">
              <label class="form-label">Estado</label>
              <select id="editEstadoProfesor" class="form-select">
                <option value="Activo" ${prof.estado === 'Activo' ? 'selected' : ''}>Activo</option>
                <option value="Inactivo" ${prof.estado === 'Inactivo' ? 'selected' : ''}>Inactivo</option>
                <option value="Baja" ${prof.estado === 'Baja' ? 'selected' : ''}>Baja</option>
              </select>
            </div>
          </div>
          <div class="d-flex gap-2 mt-3">
            <button class="btn btn-warning w-100" onclick="actualizarProfesor()">Actualizar</button>
            <button class="btn btn-light w-100" onclick="verProfesores()">Cancelar</button>
          </div>
        </div>
      </div>
    `;

    await cargarMateriasSelect('editMateriasProfesor');

    // Seleccionar materias del profesor
    const select = document.getElementById('editMateriasProfesor');
    if (select) {
      Array.from(select.options).forEach(option => {
        if (materiasIds.includes(option.value)) {
          option.selected = true;
        }
      });
    }

  } catch (error) {
    alert("Error al cargar profesor: " + error.message);
  }
}

// ============================================
// 6. ACTUALIZAR PROFESOR
// ============================================
async function actualizarProfesor() {
  try {
    const id = document.getElementById('editIdProfesor').value;
    const nombre = document.getElementById('editNomProfesor').value;
    const maestria = document.getElementById('editMaestriaProfesor').value;
    const telefono = document.getElementById('editTelProfesor').value;
    const correo = document.getElementById('editCorreoProfesor').value;
    const horario = document.getElementById('editHorarioProfesor').value;
    const estado = document.getElementById('editEstadoProfesor').value;

    // Obtener materias seleccionadas
    const select = document.getElementById('editMateriasProfesor');
    const materiasSeleccionadas = Array.from(select.selectedOptions).map(opt => opt.value);

    if (!nombre) {
      alert("El nombre del profesor es obligatorio");
      return;
    }

    // 1. Actualizar datos del profesor
    const { error: updateError } = await supabase
      .from('profesores')
      .update({
        nombre: nombre,
        maestria: maestria,
        telefono: telefono,
        correo: correo,
        horario: horario,
        estado: estado
      })
      .eq('id', id);

    if (updateError) throw new Error(updateError.message);

    // 2. Eliminar materias anteriores
    const { error: deleteError } = await supabase
      .from('profesor_materia')
      .delete()
      .eq('profesor_id', id);

    if (deleteError) throw new Error(deleteError.message);

    // 3. Insertar nuevas materias (si hay)
    if (materiasSeleccionadas.length > 0) {
      const asignaciones = materiasSeleccionadas.map(mid => ({
        profesor_id: id,
        materia_id: mid
      }));

      const { error: insertError } = await supabase
        .from('profesor_materia')
        .insert(asignaciones);

      if (insertError) throw new Error(insertError.message);
    }

    alert('Profesor actualizado con éxito');
    verProfesores();

  } catch (error) {
    alert("Error al actualizar: " + error.message);
  }
}

// ============================================
// 7. ELIMINAR PROFESOR
// ============================================
async function eliminarProfesor(id) {
  const confirmar = confirm(`¿Seguro que deseas eliminar al profesor con ID: ${id}?`);
  if (!confirmar) return;

  try {
    // Eliminar asignaciones de materias primero
    const { error: deleteMaterias } = await supabase
      .from('profesor_materia')
      .delete()
      .eq('profesor_id', id);

    if (deleteMaterias) throw new Error(deleteMaterias.message);

    // Eliminar profesor
    const { error } = await supabase
      .from('profesores')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);

    alert('Profesor eliminado');
    verProfesores();

  } catch (error) {
    alert("Error al eliminar: " + error.message);
  }
}

// ============================================
// EXPONER FUNCIONES GLOBALMENTE
// ============================================
window.registrarProfesor = registrarProfesor;
window.verProfesores = verProfesores;
window.verRegistroProfesor = verRegistroProfesor;
window.cargarMateriasSelect = cargarMateriasSelect;
window.editarProfesor = editarProfesor;
window.actualizarProfesor = actualizarProfesor;
window.eliminarProfesor = eliminarProfesor;