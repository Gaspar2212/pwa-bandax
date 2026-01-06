/* ----------------------------- */
/* SERVICE WORKER                */
/* ----------------------------- */

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log("✅ Service Worker registrado"))
    .catch(err => console.log("❌ Error:", err));
}

/* ----------------------------- */
/* PUSH NOTIFICATIONS (LOCAL)    */
/* ----------------------------- */

function solicitarPermisoNotif() {
  if (!('Notification' in window)) {
    console.error("Este navegador no soporta notificaciones.");
    return Promise.resolve(false);
  }

  if (Notification.permission === 'granted') {
    return Promise.resolve(true);
  }

  return Notification.requestPermission().then(permission => {
    console.log('Permiso de notificación:', permission);
    return permission === 'granted';
  });
}

function mostrarNotificacionLocal(eventoTitulo) {
  if (!('serviceWorker' in navigator)) {
    alert("Las notificaciones requieren que el Service Worker esté activo.");
    return;
  }

  navigator.serviceWorker.ready.then(registration => {
    const title = '🔔 ¡Evento Próximo de LA XOXTLEÑA!';
    const options = {
      // Cuerpo más específico
      body: `Falta poco para el evento: ${eventoTitulo}. ¡No te lo pierdas!`, 
      icon: 'img/icon_192.png',
      vibrate: [200, 100, 200],
      // ** CLAVE: Usar TAG ÚNICO para que no se reemplacen **
      tag: `evento-xoxtlena-alerta-${eventoTitulo.replace(/[^a-zA-Z0-9]/g, '-')}`,
      // OPCIONAL: Fuerza al Service Worker a re-notificar (útil con el mismo tag, pero ayuda a la pila)
      renotify: true 
    };

    registration.showNotification(title, options);
  });
}

document.querySelectorAll('.btn-notificar').forEach(button => {
  button.addEventListener('click', () => {
    const clickedButton = button; 
    const evento = clickedButton.getAttribute('data-evento');

    solicitarPermisoNotif().then(granted => {
      if (granted) {
        mostrarNotificacionLocal(evento);
        
        // Cambiar estado en caso de éxito
        clickedButton.innerHTML = '✅ Programada';
        clickedButton.classList.remove('btn-outline-danger');
        clickedButton.classList.add('btn-secondary');
        clickedButton.disabled = true; 
        
      } else {
        // Cambiar estado en caso de denegación
        console.log("El usuario denegó el permiso de notificación.");
        clickedButton.innerHTML = '🚫 Permiso Denegado';
        clickedButton.classList.remove('btn-outline-danger');
        clickedButton.classList.add('btn-warning');
        clickedButton.disabled = true; 
      }
    });
  });
});

/* ----------------------------- */
/* SPLASH + OFFLINE              */
/* ----------------------------- */

window.addEventListener('load', () => {
  const banner = document.getElementById('offline-banner');
  const eventosSection = document.getElementById('eventos');
  const integrantesSection = document.getElementById('integrantes');
  const cotizacionSection = document.getElementById('cotizacion');

  function actualizarEstado() {
    const isOnline = navigator.onLine;

    isOnline ? banner.classList.add('oculto') : banner.classList.remove('oculto');

    if (eventosSection)
      eventosSection.classList.toggle('hide-offline-eventos', !isOnline);

    if (integrantesSection)
      integrantesSection.classList.toggle('hide-offline-integrantes', !isOnline);

    if (cotizacionSection)
      cotizacionSection.classList.toggle('hide-offline-integrantes', !isOnline);
  }

  window.addEventListener('online', actualizarEstado);
  window.addEventListener('offline', actualizarEstado);
  actualizarEstado();

  const splash = document.getElementById('splash-screen');
  setTimeout(() => splash?.classList.add('hidden'), 1800);
});

/* ----------------------------- */
/* MANEJAR MENSAJE OFFLINE       */
/* ----------------------------- */

window.addEventListener("offline", () => {
  const banner = document.getElementById("offline-banner");
  if (banner) banner.classList.remove("oculto");
});

window.addEventListener("online", () => {
  const banner = document.getElementById("offline-banner");
  if (banner) banner.classList.add("oculto");
});


/* ----------------------------- */
/* POUCHDB - BASE DE DATOS       */
/* ----------------------------- */

const db = new PouchDB("cotizacionesDB");
console.log("📁 Base de datos creada:", db);

/* ----------------------------- */
/* GUARDAR FORMULARIO            */
/* ----------------------------- */

const formCot = document.getElementById("form-cotizacion");

if (formCot) {
  formCot.addEventListener("submit", async (e) => {
    e.preventDefault();

    const registro = {
      _id: new Date().toISOString(),
      nombre: document.getElementById("nombre-cot").value,
      correo: document.getElementById("email-cot").value,
      telefono: document.getElementById("tel-cot").value,
      tipoEvento: document.getElementById("tipo-evento").value,
      fechaEvento: document.getElementById("fecha-evento").value,
      ciudad: document.getElementById("ciudad-evento").value,
      detalles: document.getElementById("detalles-cot").value
    };

    try {
      await db.put(registro);
      alert("✔ Solicitud enviada correctamente (guardada en PouchDB)");
      formCot.reset();
    } catch (error) {
      console.error("❌ Error al guardar:", error);
      alert("⚠ Ocurrió un error al guardar los datos.");
    }
  });
}

/* ----------------------------- */
/* VER COTIZACIONES (ADMIN)      */
/* ----------------------------- */

async function verCotizaciones() {
  const resultado = await db.allDocs({ include_docs: true });
  console.log("📌 Cotizaciones guardadas:", resultado.rows);
}


/* ===================================================
                LOGIN ADMIN
=================================================== */

// Crear credenciales una sola vez
if (!localStorage.getItem("admin_creado")) {
    localStorage.setItem("admin_user", "admin");
    localStorage.setItem("admin_pass", "xoxtlena123");
    localStorage.setItem("admin_creado", "true");
}

// Elementos
const adminLoginBtn = document.getElementById("btn-admin-login");
const adminPanel = document.getElementById("admin-panel");

// Evento de login
if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", () => {
        let user = document.getElementById("admin-user").value;
        let pass = document.getElementById("admin-pass").value;

        let userLS = localStorage.getItem("admin_user");
        let passLS = localStorage.getItem("admin_pass");

        if (user === userLS && pass === passLS) {
            alert("Acceso concedido");

            document.getElementById("admin-login").style.display = "none";
            adminPanel.style.display = "block";

            cargarCotizaciones();
        } else {
            alert("Usuario o contraseña incorrectos.");
        }
    });
}


/* ===================================================
            CARGAR TABLA DESDE POUCHDB
=================================================== */

function cargarCotizaciones() {
    const tabla = document.getElementById("tabla-cotizaciones");

    db.allDocs({ include_docs: true }).then(res => {
        tabla.innerHTML = "";

        res.rows.forEach(item => {
            const c = item.doc;

            tabla.innerHTML += `
            <tr>
                <td>${c.nombre}</td>
                <td>${c.correo}</td>
                <td>${c.telefono}</td>
                <td>${c.tipoEvento}</td>
                <td>${c.fechaEvento}</td>
                <td>${c.ciudad}</td>
                <td>${c.detalles}</td>

                <td>
                    <button class="btn btn-danger btn-sm" 
                        onclick="eliminarCotizacion('${c._id}', '${c._rev}')">
                        Eliminar
                    </button>
                </td>
            </tr>`;
        });
    });
}


/* ===================================================
                ELIMINAR REGISTRO
=================================================== */

function eliminarCotizacion(id, rev) {
    db.remove(id, rev)
        .then(() => {
            alert("Registro eliminado");
            cargarCotizaciones();
        })
        .catch(err => console.error(err));
}


/* ===================================================
                EXPORTAR JSON
=================================================== */

document.getElementById("export-json").addEventListener("click", async () => {
    const data = await db.allDocs({ include_docs: true });

    const jsonData = JSON.stringify(data.rows.map(r => r.doc), null, 2);

    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "cotizaciones.json";
    a.click();
});

/* ===================================================
                EXPORTAR EXCEL
=================================================== */

// Necesita SheetJS CDN
// <script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>

document.getElementById("export-excel").addEventListener("click", async () => {
    const data = await db.allDocs({ include_docs: true });

    const registros = data.rows.map(r => r.doc);

    const worksheet = XLSX.utils.json_to_sheet(registros);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Cotizaciones");

    XLSX.writeFile(workbook, "cotizaciones.xlsx");
});