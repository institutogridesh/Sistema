// ============================================
// operaciones.js - CRUD y lógica de negocio
// ============================================

// ============================================
// 1. ALUMNOS
// ============================================

async function registraralumno() {
  try {
    const nombre = document.getElementById('nomalumno').value;
    const telefono = document.getElementById('telalumno').value;
    const direccion = document.getElementById('diralumno').value;
    const grado = document.getElementById('gradoalumno').value;
    const curso = document.getElementById('cursoalumno').value;
    const colegiatura = parseFloat(document.getElementById('colealumno').value);
    const inscripcion = parseFloat(document.getElementById('costoinscrip').value);
    const pagan = parseFloat(document.getElementById('pagan').value);

    const { data: idData, error: idError } = await supabase
      .rpc('generar_id_alumno', { curso: curso });

    if (idError) throw new Error('Error al generar ID: ' + idError.message);
    const idalumno = idData;

    const cambio = pagan - inscripcion;
    localStorage.setItem("Cambio", cambio);
    localStorage.setItem("Monto", inscripcion);
    localStorage.setItem("Pagos", 1);
    localStorage.setItem("ID", idalumno);
    localStorage.setItem("Nombre", nombre);
    localStorage.setItem("Concepto", "Inscripción");

    const hoy = new Date();
    const fecha = hoy.toISOString().split('T')[0];

    const { error: alumnoError } = await supabase
      .from('alumnos')
      .insert({
        id: idalumno,
        nombre: nombre,
        telefono: telefono,
        direccion: direccion,
        grado: grado,
        curso: curso,
        colegiatura: colegiatura,
        estado: 'Activo',
        deuda: 1,
        fecha_registro: fecha,
        promedio: 0,
        documentos_completos: false
      });

    if (alumnoError) throw new Error('Error al registrar alumno: ' + alumnoError.message);

    const { error: docsError } = await supabase
      .from('documentos')
      .insert({
        alumno_id: idalumno,
        acta: false,
        curp: false,
        ine: false,
        certificado: false,
        titulo: false,
        cedula: false,
        carta: false
      });

    if (docsError) throw new Error('Error al crear documentos: ' + docsError.message);

    alert("Registro exitoso");
    window.open("ticket.html", "_blank");

  } catch (error) {
    alert(error.message);
  }
}

async function buscarid() {
  const alumno = document.getElementById('idalumno').value;
  if (!alumno) {
    alert("Por favor ingresa un ID");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('alumnos')
      .select('*')
      .eq('id', alumno)
      .single();

    if (error) throw new Error('Alumno no encontrado');

    document.getElementById('txtid').innerText = data.id;
    document.getElementById('txtnom').innerText = data.nombre;
    document.getElementById('txtcurso').innerText = data.curso;
    document.getElementById('txtpendiente').innerText = data.deuda;
    document.getElementById('txtpago').innerText = data.colegiatura;
    document.getElementById('txttotal').innerText = data.deuda * data.colegiatura;

  } catch (error) {
    alert(error.message);
  }
}

async function buscarnombre() {
  const nombre = document.getElementById('idalumno').value;
  if (!nombre || nombre.length < 3) {
    alert("Ingresa al menos 3 letras");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('alumnos')
      .select('*')
      .ilike('nombre', `%${nombre}%`)
      .limit(1);

    if (error || data.length === 0) throw new Error('Alumno no encontrado');

    const alumno = data[0];
    document.getElementById('txtid').innerText = alumno.id;
    document.getElementById('txtnom').innerText = alumno.nombre;
    document.getElementById('txtcurso').innerText = alumno.curso;
    document.getElementById('txtpendiente').innerText = alumno.deuda;
    document.getElementById('txtpago').innerText = alumno.colegiatura;
    document.getElementById('txttotal').innerText = alumno.deuda * alumno.colegiatura;

  } catch (error) {
    alert(error.message);
  }
}

async function recuperardatos() {
  const alumno = document.getElementById('idalumno').value;
  if (!alumno) {
    alert("Ingresa un ID");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('alumnos')
      .select('*')
      .eq('id', alumno)
      .single();

    if (error) throw new Error('Alumno no encontrado');

    document.getElementById('nomalumno').value = data.nombre;
    document.getElementById('telalumno').value = data.telefono || '';
    document.getElementById('diralumno').value = data.direccion || '';
    document.getElementById('cursoalumno').value = data.curso || '';
    document.getElementById('gradoalumno').value = data.grado || '';
    document.getElementById('colealumno').value = data.colegiatura || 0;
    document.getElementById('numadealumno').value = data.deuda || 0;
    document.getElementById('estadoalumno').value = data.estado || 'Activo';
    document.getElementById('switchdocs').checked = data.documentos_completos || false;

  } catch (error) {
    alert(error.message);
  }
}

async function actualizardatos() {
  const id = document.getElementById('idalumno').value;
  const nombre = document.getElementById('nomalumno').value;
  const estado = document.getElementById('estadoalumno').value;
  const telefono = document.getElementById('telalumno').value;
  const direccion = document.getElementById('diralumno').value;
  const curso = document.getElementById('cursoalumno').value;
  const grado = document.getElementById('gradoalumno').value;
  const costo = parseFloat(document.getElementById('colealumno').value);
  const deuda = parseInt(document.getElementById('numadealumno').value);
  const documentos = document.getElementById('switchdocs').checked;

  try {
    const { error } = await supabase
      .from('alumnos')
      .update({
        nombre: nombre,
        telefono: telefono,
        direccion: direccion,
        curso: curso,
        grado: grado,
        colegiatura: costo,
        estado: estado,
        deuda: deuda,
        documentos_completos: documentos
      })
      .eq('id', id);

    if (error) throw new Error(error.message);

    alert("Se actualizó correctamente");

  } catch (error) {
    alert("Error: " + error.message);
  }
}

// ============================================
// 2. PAGOS / COBROS
// ============================================

function cobraralumno() {
  const pagan = parseFloat(document.getElementById('pagan').value);
  const nom = document.getElementById('txtnom').innerText;
  const ida = document.getElementById('txtid').innerText;
  const mon = parseFloat(document.getElementById('txtpago').innerText);
  const deuda = parseInt(document.getElementById('txtpendiente').innerText);
  const pagos = parseInt(document.getElementById('numpagos').value);

  const total = mon * pagos;
  const cambio = pagan - total;

  localStorage.setItem("ID", ida);
  localStorage.setItem("Nombre", nom);
  localStorage.setItem("Concepto", "Colegiatura");
  localStorage.setItem("Monto", total);
  localStorage.setItem("Cambio", cambio);
  localStorage.setItem("Pagos", pagos);
  localStorage.setItem("Deuda", deuda);

  window.open("ticket.html", "_blank");
}

async function cobrar() {
  try {
    const hoy = new Date();
    const fecha = hoy.toISOString().split('T')[0];

    const id = localStorage.getItem("ID");
    const nombre = localStorage.getItem("Nombre");
    const concepto = localStorage.getItem("Concepto");
    const monto = parseFloat(localStorage.getItem("Monto"));
    const cambio = parseFloat(localStorage.getItem("Cambio"));
    const pagos = parseInt(localStorage.getItem("Pagos"));
    const deuda = parseInt(localStorage.getItem("Deuda"));
    const admin = localStorage.getItem("Administrador");

    const { data: folio, error: folioError } = await supabase
      .rpc('siguiente_folio');

    if (folioError) throw new Error('Error al generar folio: ' + folioError.message);

    const { error: insertError } = await supabase
      .from('folios')
      .insert({
        folio: folio,
        matricula: id,
        nombre: nombre,
        concepto: concepto,
        monto: monto,
        cambio: cambio,
        fecha: fecha,
        administrador: admin
      });

    if (insertError) throw new Error('Error al guardar folio: ' + insertError.message);

    const nuevaDeuda = deuda - pagos;
    const { error: updateError } = await supabase
      .from('alumnos')
      .update({ deuda: nuevaDeuda })
      .eq('id', id);

    if (updateError) throw new Error('Error al actualizar deuda: ' + updateError.message);

    document.getElementById('txtfolio').innerText = folio;
    document.getElementById('txtid').innerText = id;
    document.getElementById('txtnom').innerText = nombre;
    document.getElementById('txtcon').innerText = concepto;
    document.getElementById('txtnump').innerText = pagos;
    document.getElementById('txtmon').innerText = monto;
    document.getElementById('txtmonletras').innerText = NumerosALetras(monto);
    document.getElementById('txtcam').innerText = cambio;
    document.getElementById('fecha').innerText = fecha;

    print();

  } catch (error) {
    alert(error.message);
  }
}

// ============================================
// 3. DEUDAS
// ============================================

async function aumentardeuda() {
  try {
    const { error } = await supabase.rpc('aumentar_deuda_semanal');
    if (error) throw new Error(error.message);
  } catch (error) {
    alert("Error al aumentar deuda: " + error.message);
  }
}

function Validar() {
  const opcion = confirm("¿Seguro que desea iniciar la semana?");
  if (opcion) {
    aumentardeuda();
    alert("La semana inició con éxito");
  }
}

async function veradeudosgenerales() {
  const cosas = document.getElementById('herramientas');
  cosas.innerHTML = `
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

  try {
    const { data, error } = await supabase
      .from('alumnos_con_deuda')
      .select('*');

    if (error) throw new Error(error.message);

    const tabla = document.getElementById('tabla');
    data.forEach(row => {
      tabla.innerHTML += `
        <tr>
          <td>${row.id}</td>
          <td>${row.nombre}</td>
          <td>${row.telefono}</td>
          <td>${row.deuda}</td>
          <td>$${row.adeudo_total}</td>
          <td>${row.curso}</td>
          <td>${row.horario || ''}</td>
        </tr>
      `;
    });

  } catch (error) {
    alert("Error al cargar adeudos: " + error.message);
  }
}

async function Veradeudoshorario() {
  const horario = document.getElementById('horarioalu').value;
  if (!horario) {
    alert("Ingresa un horario");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('alumnos_con_deuda')
      .select('*')
      .eq('horario', horario);

    if (error) throw new Error(error.message);

    const tabla = document.getElementById('tabla');
    tabla.innerHTML = '';
    data.forEach(row => {
      tabla.innerHTML += `
        <tr>
          <td>${row.id}</td>
          <td>${row.nombre}</td>
          <td>${row.telefono}</td>
          <td>${row.deuda}</td>
          <td>$${row.adeudo_total}</td>
          <td>${row.curso}</td>
          <td>${row.horario || ''}</td>
        </tr>
      `;
    });

  } catch (error) {
    alert("Error al buscar: " + error.message);
  }
}

// ============================================
// 4. FOLIOS
// ============================================

async function verfolios(caso) {
  const id = document.getElementById('txtid').value.trim();
  const tabla = document.getElementById('tabla');
  tabla.innerHTML = '';

  if (!id) {
    alert("Ingresa un valor para buscar");
    return;
  }

  try {
    let query = supabase.from('folios').select('*');

    switch (caso) {
      case 1: // Por fecha
        query = query.eq('fecha', id);
        break;
      case 2: // Por matrícula (ID del alumno)
        query = query.eq('matricula', id);
        break;
      case 3: // Por folio
        query = query.eq('folio', parseInt(id));
        break;
      case 4: // Por concepto
        query = query.eq('concepto', id);
        break;
      default:
        alert("Opción no válida");
        return;
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    if (data.length === 0) {
      tabla.innerHTML = `<tr><td colspan="7" class="text-center">No se encontraron folios para: "${id}"</td></tr>`;
      return;
    }

    data.forEach(row => {
      tabla.innerHTML += `
        <tr>
          <td>${row.folio}</td>
          <td>${row.concepto}</td>
          <td>${row.monto}</td>
          <td>${row.cambio}</td>
          <td>${row.fecha}</td>
          <td>${row.nombre}</td>
          <td>${row.administrador}</td>
        </tr>
      `;
    });

  } catch (error) {
    alert("Error al buscar: " + error.message);
  }
}

// ============================================
// 5. CORTES
// ============================================

async function cortedesglosado() {
  const fecha = localStorage.getItem("fecha");
  document.getElementById('txtfecha').innerText = fecha;
  const tabla = document.getElementById('tablacortes');
  tabla.innerHTML = '';
  let total = 0;

  try {
    const { data, error } = await supabase
      .from('folios')
      .select('*')
      .eq('fecha', fecha);

    if (error) throw new Error(error.message);

    data.forEach(row => {
      total += row.monto;
      tabla.innerHTML += `
        <tr>
          <td>${row.folio}</td>
          <td>${row.matricula}</td>
          <td>${row.concepto}</td>
          <td>${row.monto}</td>
        </tr>
      `;
    });

    document.getElementById('txttotal').innerText = total;

  } catch (error) {
    alert("Error al cargar corte: " + error.message);
  }
}

async function corteins() {
  const hoy = new Date();
  const fecha = hoy.toISOString().split('T')[0];
  let total = 0;

  try {
    const { data, error } = await supabase
      .from('folios')
      .select('monto')
      .eq('fecha', fecha)
      .eq('concepto', 'Inscripción');

    if (error) throw new Error(error.message);
    data.forEach(row => total += row.monto);
    alert("Hoy se lleva cobrado $" + total);

  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function corterapido() {
  const hoy = new Date();
  const fecha = hoy.toISOString().split('T')[0];
  let total = 0;

  try {
    const { data, error } = await supabase
      .from('folios')
      .select('monto')
      .eq('fecha', fecha);

    if (error) throw new Error(error.message);
    data.forEach(row => total += row.monto);
    alert("Hoy se lleva cobrado $" + total);

  } catch (error) {
    alert("Error: " + error.message);
  }
}

// ============================================
// 6. DOCUMENTOS
// ============================================

async function subirDocumento(nombre) {
  const fileInput = document.getElementById('txtdoc');
  const file = fileInput.files[0];

  if (!file) {
    alert("Por favor selecciona una imagen");
    return;
  }

  const idalumno = document.getElementById('idalumno').value.trim();
  if (!idalumno) {
    alert("Primero ingresa el ID del alumno");
    return;
  }

  try {
    const nombreLimpio = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const ruta = `${idalumno}/${nombreLimpio}`;

    // 1. Subir archivo a Storage
    const { error: uploadError } = await supabase.storage
      .from('documentos')
      .upload(ruta, file, { upsert: true });

    if (uploadError) {
      console.error("Error de Storage:", uploadError);
      alert("Error al subir el archivo: " + uploadError.message);
      return;
    }

    console.log("✅ Archivo subido a Storage");

    // 2. Verificar si el registro existe en la tabla documentos
    const { data: existe, error: checkError } = await supabase
      .from('documentos')
      .select('alumno_id')
      .eq('alumno_id', idalumno)
      .maybeSingle();

    console.log("🔍 Registro existe?", existe, "Error:", checkError);

    // 3. Si no existe, crearlo
    if (!existe) {
      console.log("📝 Creando registro para:", idalumno);
      
      const { error: insertError } = await supabase
        .from('documentos')
        .insert({
          alumno_id: idalumno,
          acta: false,
          curp: false,
          ine: false,
          certificado: false,
          titulo: false,
          cedula: false,
          carta: false
        });

      if (insertError) {
        console.error("❌ Error al insertar:", insertError);
        alert("No se pudo crear el registro de documentos: " + insertError.message);
        return;
      }
      
      console.log("✅ Registro creado");
    }

    // 4. Actualizar el campo específico
    const updateObj = {};
    updateObj[nombre] = true;

    console.log("🔄 Actualizando campo:", nombre);

    const { error: updateError } = await supabase
      .from('documentos')
      .update(updateObj)
      .eq('alumno_id', idalumno);

    if (updateError) {
      console.error("❌ Error al actualizar:", updateError);
      alert("El archivo se subió pero no se pudo actualizar el estado: " + updateError.message);
      return;
    }

    console.log("✅ Estado actualizado");

    // 5. Recargar la tabla de documentos automáticamente
    await verdocumentos();

    alert('Documento subido correctamente');

  } catch (error) {
    console.error("❌ Error general:", error);
    alert("Error: " + error.message);
  }
}

async function subirEvidenciaPago() {
  const fileInput = document.getElementById('txtevidencia');
  const file = fileInput.files[0];

  if (!file) {
    alert("Por favor selecciona una imagen");
    return;
  }

  const idalumno = document.getElementById('txtid').innerText;
  if (!idalumno) {
    alert("Primero busca un alumno");
    return;
  }

  try {
    const hoy = new Date();
    const fecha = hoy.toISOString().split('T')[0];
    const hora = hoy.toTimeString().split(' ')[0].replace(/:/g, '-');
    const nombreLimpio = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const nombreArchivo = `${fecha}_${hora}_${nombreLimpio}`;

    const { error } = await supabase.storage
      .from('evidencias')
      .upload(`${idalumno}/${nombreArchivo}`, file);

    if (error) throw new Error(error.message);

    alert('Evidencia subida correctamente');

  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function verdocumentos() {
  const idalumno = document.getElementById('idalumno').value.trim();
  if (!idalumno) {
    alert("Ingresa el ID del alumno");
    return;
  }

  const tabla = document.getElementById('infodocs');

  try {
    const { data, error } = await supabase
      .from('documentos')
      .select('*')
      .eq('alumno_id', idalumno)
      .maybeSingle();

    // Si no existe, crear registro vacío
    if (!data) {
      const { error: insertError } = await supabase
        .from('documentos')
        .insert({
          alumno_id: idalumno,
          acta: false,
          curp: false,
          ine: false,
          certificado: false,
          titulo: false,
          cedula: false,
          carta: false
        });

      if (insertError) {
        console.error("Error al crear registro:", insertError);
        tabla.innerHTML = `<p class="text-danger">Error al crear registro de documentos</p>`;
        return;
      }

      // Volver a consultar después de insertar
      const { data: newData } = await supabase
        .from('documentos')
        .select('*')
        .eq('alumno_id', idalumno)
        .maybeSingle();

      mostrarDocumentos(newData, tabla);
      return;
    }

    mostrarDocumentos(data, tabla);

  } catch (error) {
    console.error("Error:", error);
    tabla.innerHTML = `<p class="text-danger">Error: ${error.message}</p>`;
  }
}

function mostrarDocumentos(data, tabla) {
  if (!data) {
    tabla.innerHTML = '<p class="text-muted">No se encontraron documentos</p>';
    return;
  }

  tabla.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>Documento</th><th>Estado</th></tr>
      </thead>
      <tbody>
        <tr><td>Acta de Nacimiento</td><td>${data.acta ? '✅' : '❌'}</td></tr>
        <tr><td>CURP</td><td>${data.curp ? '✅' : '❌'}</td></tr>
        <tr><td>INE</td><td>${data.ine ? '✅' : '❌'}</td></tr>
        <tr><td>Certificado de Licenciatura</td><td>${data.certificado ? '✅' : '❌'}</td></tr>
        <tr><td>Título de Licenciatura</td><td>${data.titulo ? '✅' : '❌'}</td></tr>
        <tr><td>Cédula de Licenciatura</td><td>${data.cedula ? '✅' : '❌'}</td></tr>
        <tr><td>Carta Compromiso</td><td>${data.carta ? '✅' : '❌'}</td></tr>
      </tbody>
    </table>
  `;
}

// ============================================
// 7. EXPEDIENTE
// ============================================

async function obtenerdatos() {
  const alumnoId = localStorage.getItem("Idalumno");
  if (!alumnoId) return;

  try {
    // Obtener promedio desde la tabla alumnos
    const { data, error } = await supabase
      .from('alumnos')
      .select('id, nombre, curso, promedio')
      .eq('id', alumnoId)
      .single();

    if (error) throw new Error('Alumno no encontrado');

    document.getElementById('txtid').innerText = data.id;
    document.getElementById('txtnom').innerText = data.nombre;
    document.getElementById('txtcon').innerText = data.curso;
    document.getElementById('txtprom').innerText = data.promedio || 0;

  } catch (error) {
    alert(error.message);
  }
}

async function imprimirmaterias() {
  const alumnoId = localStorage.getItem("Idalumno");
  if (!alumnoId) return;

  try {
    const { data, error } = await supabase
      .from('calificaciones')
      .select(`
        id,
        calificacion,
        materias (id, clave, nombre)
      `)
      .eq('alumno_id', alumnoId)
      .order('materias(clave)', { ascending: true });

    if (error) throw new Error(error.message);

    const tabla = document.getElementById('tablamate');
    tabla.innerHTML = '';

    if (data.length === 0) {
      tabla.innerHTML = '<tr><td colspan="3" class="text-center">No hay calificaciones registradas</td></tr>';
      return;
    }

    data.forEach(row => {
      const materia = row.materias || {};
      tabla.innerHTML += `
        <tr>
          <td>${materia.clave || row.id}</td>
          <td>${materia.nombre || 'Sin materia'}</td>
          <td>${row.calificacion || 0}</td>
        </tr>
      `;
    });

  } catch (error) {
    alert("Error al cargar calificaciones: " + error.message);
  }
}

function imprimirexpediente() {
  const hoy = new Date();
  document.getElementById('fecha').innerText = hoy.toISOString().split('T')[0];
  obtenerdatos();
  imprimirmaterias();
}



// ============================================
// 9. MODALES Y AUXILIARES
// ============================================

function mandardatosexp() {
  const id = document.getElementById('idAlumnoE').value;
  localStorage.setItem("Idalumno", id);
  window.open("Expediente.html", "_blank");
}

function iradesglose() {
  const fecha = document.getElementById('fechacorte').value;
  localStorage.setItem("fecha", fecha);
  window.open("cortes.html", "_blank");
}

function abrirModal(id) {
  document.getElementById(id).classList.add('show');
}

function cerrarModal(id) {
  document.getElementById(id).classList.remove('show');
}

function limpiarHerramientas() {
  document.getElementById('herramientas').innerHTML = `
    <div class="text-center text-white m-5">
      <h4>Selecciona una opción del menú</h4>
    </div>
  `;
}

async function cargarNombres() {
  try {
    const { data, error } = await supabase
      .from('alumnos')
      .select('nombre');

    if (error) throw new Error(error.message);

    const datalist = document.createElement('datalist');
    datalist.id = 'nombres-list';
    data.forEach(row => {
      const option = document.createElement('option');
      option.value = row.nombre;
      datalist.appendChild(option);
    });
    document.body.appendChild(datalist);

    const input = document.getElementById('idalumno');
    if (input) input.setAttribute('list', 'nombres-list');

  } catch (error) {
    console.error("Error cargando nombres:", error);
  }
}

// ============================================
// EXPONER FUNCIONES GLOBALMENTE
// ============================================
window.registraralumno = registraralumno;
window.buscarid = buscarid;
window.buscarnombre = buscarnombre;
window.recuperardatos = recuperardatos;
window.actualizardatos = actualizardatos;
window.cobraralumno = cobraralumno;
window.cobrar = cobrar;
window.aumentardeuda = aumentardeuda;
window.Validar = Validar;
window.veradeudosgenerales = veradeudosgenerales;
window.Veradeudoshorario = Veradeudoshorario;
window.verfolios = verfolios;
window.cortedesglosado = cortedesglosado;
window.corteins = corteins;
window.corterapido = corterapido;
window.subirDocumento = subirDocumento;
window.subirEvidenciaPago = subirEvidenciaPago;
window.verdocumentos = verdocumentos;
window.obtenerdatos = obtenerdatos;
window.imprimirmaterias = imprimirmaterias;
window.imprimirexpediente = imprimirexpediente;

window.mandardatosexp = mandardatosexp;
window.iradesglose = iradesglose;
window.abrirModal = abrirModal;
window.cerrarModal = cerrarModal;
window.limpiarHerramientas = limpiarHerramientas;
window.cargarNombres = cargarNombres;