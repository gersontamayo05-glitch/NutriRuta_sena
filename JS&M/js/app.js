// ===================================================
// J M&S - Plataforma PAE
// Lógica de autenticación (registro / login / sesión)
// + arranque básico del dashboard
// ===================================================

// --------- Utilidades de almacenamiento ---------
const DB = {
    getUsuarios() {
        return JSON.parse(localStorage.getItem('jms_usuarios') || '[]');
    },
    saveUsuarios(usuarios) {
        localStorage.setItem('jms_usuarios', JSON.stringify(usuarios));
    },
    getSesion() {
        return JSON.parse(localStorage.getItem('jms_sesion') || 'null');
    },
    setSesion(usuario) {
        localStorage.setItem('jms_sesion', JSON.stringify(usuario));
    },
    clearSesion() {
        localStorage.removeItem('jms_sesion');
    },
    getEstudiantes() {
        return JSON.parse(localStorage.getItem('jms_estudiantes') || '[]');
    },
    saveEstudiantes(estudiantes) {
        localStorage.setItem('jms_estudiantes', JSON.stringify(estudiantes));
    },
    getGrados() {
        return JSON.parse(localStorage.getItem('jms_grados') || '[]');
    },
    saveGrados(grados) {
        localStorage.setItem('jms_grados', JSON.stringify(grados));
    }
};

// Normaliza texto para comparar sin importar mayúsculas/espacios
function normalizar(txt) {
    return (txt || '').trim().toLowerCase();
}

// Crea un usuario administrador por defecto la primera vez que se usa la app
function asegurarAdminPorDefecto() {
    const usuarios = DB.getUsuarios();
    if (usuarios.length === 0) {
        usuarios.push({
            id: Date.now(),
            nombre: 'Admin',
            apellido: 'Sistema',
            rol: 'administrador',
            password: 'admin123'
        });
        DB.saveUsuarios(usuarios);
    }
}

// Código que debe conocer cualquier persona que se registre con un rol
// distinto a "estudiante" (administrador, docente, coordinador, rector,
// secretario). Cámbialo aquí y compártelo solo con el personal del colegio.
// Nota: al ser una app sin servidor, este código vive en el código fuente
// del navegador; no es seguridad perfecta, pero evita que cualquiera se
// autoasigne un rol de personal por simple curiosidad.
const CODIGO_PERSONAL = 'JMS-PAE-2026';

// --------- Toast simple (si existe el elemento) ---------
function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    if (!toast || !toastMsg) {
        alert(mensaje);
        return;
    }
    toastMsg.textContent = mensaje;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===================================================
// REGISTRO (registro.html)
// ===================================================
function initRegistro() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    asegurarAdminPorDefecto();

    // Mostrar el campo "Código de Personal" solo cuando el rol elegido
    // no sea "estudiante"
    const rolSelect = document.getElementById('rol');
    const codigoGroup = document.getElementById('codigoGroup');
    const codigoInput = document.getElementById('codigoPersonal');
    if (rolSelect && codigoGroup) {
        rolSelect.addEventListener('change', function () {
            const esRolPersonal = this.value && this.value !== 'estudiante';
            codigoGroup.style.display = esRolPersonal ? '' : 'none';
            if (!esRolPersonal && codigoInput) codigoInput.value = '';
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const apellido = document.getElementById('apellido').value.trim();
        const rol = document.getElementById('rol').value;
        const password = document.getElementById('password').value;

        if (!nombre || !apellido || !rol || !password) {
            mostrarToast('Por favor completa todos los campos.');
            return;
        }

        // Cualquier rol que no sea "estudiante" requiere el código de personal
        if (rol !== 'estudiante') {
            const codigo = codigoInput ? codigoInput.value : '';
            if (codigo !== CODIGO_PERSONAL) {
                mostrarToast('Código de personal incorrecto. Solicítalo al administrador.');
                return;
            }
        }

        const usuarios = DB.getUsuarios();

        // Evitar cuentas duplicadas (mismo nombre + apellido)
        const yaExiste = usuarios.some(u =>
            normalizar(u.nombre) === normalizar(nombre) &&
            normalizar(u.apellido) === normalizar(apellido)
        );

        if (yaExiste) {
            mostrarToast('Ya existe una cuenta con ese nombre y apellido.');
            return;
        }

        usuarios.push({
            id: Date.now(),
            nombre,
            apellido,
            rol,
            password // Nota: solo texto plano para fines académicos/demo.
        });

        DB.saveUsuarios(usuarios);

        mostrarToast('Cuenta creada correctamente. Ahora inicia sesión.');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });
}

// ===================================================
// LOGIN (index.html)
// ===================================================
function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    asegurarAdminPorDefecto();

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const apellido = document.getElementById('apellido').value.trim();
        const password = document.getElementById('password').value;

        if (!nombre || !apellido || !password) {
            mostrarToast('Por favor completa todos los campos.');
            return;
        }

        const usuarios = DB.getUsuarios();
        const usuario = usuarios.find(u =>
            normalizar(u.nombre) === normalizar(nombre) &&
            normalizar(u.apellido) === normalizar(apellido) &&
            u.password === password
        );

        if (!usuario) {
            mostrarToast('Nombre, apellido o contraseña incorrectos.');
            return;
        }

        // Guardamos la sesión (sin la contraseña) y vamos al dashboard
        DB.setSesion({
            id: usuario.id,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            rol: usuario.rol
        });

        window.location.href = 'dashboard.html';
    });
}

// ===================================================
// DASHBOARD (dashboard.html)
// ===================================================
function initDashboard() {
    const userNameEl = document.getElementById('userName');
    if (!userNameEl) return; // No estamos en el dashboard

    const sesion = DB.getSesion();

    // Si no hay sesión activa, regresar al login
    if (!sesion) {
        window.location.href = 'index.html';
        return;
    }

    // Pintar datos del usuario
    userNameEl.textContent = `${sesion.nombre} ${sesion.apellido}`;
    const userRoleEl = document.getElementById('userRole');
    if (userRoleEl) userRoleEl.textContent = capitalizar(sesion.rol);

    const avatarEl = document.getElementById('userAvatar');
    if (avatarEl) avatarEl.textContent = sesion.nombre.charAt(0).toUpperCase();

    // Rol estudiante: acceso restringido solo a Inicio y Estudiantes.
    // Cualquier otro rol (administrador, docente, coordinador, rector, secretario)
    // tiene acceso total al dashboard.
    const esEstudiante = normalizar(sesion.rol) === 'estudiante';
    const accesoTotal = !esEstudiante;

    if (esEstudiante) {
        document.body.classList.add('role-student');
    }

    // Mostrar/ocultar elementos restringidos (ej. sección Usuarios) según el rol
    document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = accesoTotal ? '' : 'none';
    });

    // Secciones permitidas según el rol
    const seccionesPermitidas = esEstudiante
        ? ['inicio', 'estudiantes']
        : ['inicio', 'estudiantes', 'grados', 'entregas', 'usuarios'];

    // Navegación entre secciones
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            const seccion = this.getAttribute('data-section');
            if (!seccion) return;

            // No permitir acceso a secciones fuera de lo permitido para el rol actual
            if (!seccionesPermitidas.includes(seccion)) return;

            navItems.forEach(n => n.classList.remove('active'));
            this.classList.add('active');

            document.querySelectorAll('.content-section').forEach(sec => {
                sec.classList.remove('active');
            });
            const target = document.getElementById(seccion);
            if (target) target.classList.add('active');
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
            DB.clearSesion();
            window.location.href = 'index.html';
        });
    }

    // ---- Cargar contenido de cada sección ----
    seedGradosPorDefecto();
    renderInicio();
    renderEstudiantes(esEstudiante);
    renderGrados(esEstudiante);
    renderEntregas(esEstudiante);
    if (accesoTotal) renderUsuarios();

    // ---- Botones de edición: SOLO se conectan si el rol no es estudiante ----
    // (esto es lo que faltaba: los botones existían en el HTML pero no
    // tenían ninguna función asociada, por eso nadie podía editar, ni
    // siquiera el administrador)
    bindBotonSiPermitido('addStudentBtn', accesoTotal, abrirModalAgregarEstudiante);
    bindBotonSiPermitido('addGradoBtn', accesoTotal, abrirModalAgregarGrado);
    bindBotonSiPermitido('registrarEntregaBtn', accesoTotal, registrarEntregaHoy);
    bindBotonSiPermitido('addUserBtn', accesoTotal, abrirModalAgregarUsuario);

    // Buscador y filtros de la sección Estudiantes
    const searchStudent = document.getElementById('searchStudent');
    const filterGrado = document.getElementById('filterGrado');
    const filterEstado = document.getElementById('filterEstado');
    if (searchStudent) searchStudent.addEventListener('input', () => renderEstudiantes(esEstudiante));
    if (filterGrado) filterGrado.addEventListener('change', () => renderEstudiantes(esEstudiante));
    if (filterEstado) filterEstado.addEventListener('change', () => renderEstudiantes(esEstudiante));

    // Modal genérico
    const modalClose = document.getElementById('modalClose');
    const modal = document.getElementById('modal');
    if (modalClose) modalClose.addEventListener('click', cerrarModal);
    if (modal) modal.addEventListener('click', function (e) { if (e.target === this) cerrarModal(); });
}

// Conecta un botón con su función SOLO si el rol tiene permiso.
// Si no tiene permiso, el botón queda deshabilitado (no solo oculto).
function bindBotonSiPermitido(id, permitido, handler) {
    const el = document.getElementById(id);
    if (!el) return;
    if (permitido) {
        el.addEventListener('click', handler);
    } else {
        el.disabled = true;
    }
}

function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
}

function abrirModal(titulo, htmlBody) {
    document.getElementById('modalTitle').textContent = titulo;
    document.getElementById('modalBody').innerHTML = htmlBody;
    document.getElementById('modal').classList.add('active');
}
function cerrarModal() {
    document.getElementById('modal').classList.remove('active');
}

function seedGradosPorDefecto() {
    if (DB.getGrados().length === 0) {
        DB.saveGrados(['1', '2', '3', '4', '5']);
    }
}

/* ---------------- Inicio (estadísticas) ---------------- */
function renderInicio() {
    const estudiantes = DB.getEstudiantes();
    const total = estudiantes.length;
    const entregados = estudiantes.filter(s => s.estado === 'Entregado').length;
    const pendientes = total - entregados;
    const actividad = total ? Math.round((entregados / total) * 100) : 0;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('totalEstudiantes', total);
    set('entregados', entregados);
    set('pendientes', pendientes);
    set('actividad', actividad + '%');

    const recentList = document.getElementById('recentList');
    if (recentList) {
        recentList.innerHTML = estudiantes.slice(-5).reverse().map(s => `
            <tr>
                <td>${escapeHtml(s.nombre)}</td>
                <td>${escapeHtml(s.apellido)}</td>
                <td>${escapeHtml(s.grado)}</td>
                <td><span class="badge ${s.estado === 'Entregado' ? 'badge-entregado' : 'badge-pendiente'}">${s.estado}</span></td>
            </tr>
        `).join('') || '<tr><td colspan="4">Sin registros aún</td></tr>';
    }
}

/* ---------------- Estudiantes ---------------- */
function renderEstudiantes(esEstudiante) {
    const filterGrado = document.getElementById('filterGrado');
    if (filterGrado) {
        const actual = filterGrado.value;
        const grados = DB.getGrados();
        filterGrado.innerHTML = '<option value="">Todos los Grados</option>' +
            grados.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
        filterGrado.value = actual;
    }

    const search = (document.getElementById('searchStudent')?.value || '').toLowerCase();
    const fGrado = filterGrado?.value || '';
    const fEstado = document.getElementById('filterEstado')?.value || '';

    let estudiantes = DB.getEstudiantes().filter(s => {
        const matchSearch = !search || `${s.nombre} ${s.apellido}`.toLowerCase().includes(search);
        const matchGrado = !fGrado || s.grado === fGrado;
        const matchEstado = !fEstado || s.estado === fEstado;
        return matchSearch && matchGrado && matchEstado;
    });

    const tbody = document.getElementById('studentsList');
    if (!tbody) return;
    tbody.innerHTML = estudiantes.map(s => `
        <tr>
            <td>${escapeHtml(s.nombre)}</td>
            <td>${escapeHtml(s.apellido)}</td>
            <td>${escapeHtml(s.grado)}</td>
            <td><span class="badge ${s.estado === 'Entregado' ? 'badge-entregado' : 'badge-pendiente'}">${s.estado}</span></td>
            <td class="student-hide">
                <button class="btn-action btn-edit" data-edit="${s.id}">Editar</button>
                <button class="btn-action btn-delete" data-del="${s.id}">Eliminar</button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="5">Sin estudiantes registrados</td></tr>';

    // Las funciones de editar/eliminar SOLO se conectan si el rol no es estudiante
    if (!esEstudiante) {
        tbody.querySelectorAll('[data-edit]').forEach(b =>
            b.addEventListener('click', () => abrirModalEditarEstudiante(b.dataset.edit)));
        tbody.querySelectorAll('[data-del]').forEach(b =>
            b.addEventListener('click', () => eliminarEstudiante(b.dataset.del)));
    }
}

function abrirModalAgregarEstudiante() {
    const grados = DB.getGrados();
    if (grados.length === 0) {
        mostrarToast('Primero crea al menos un grado en la sección Grados.');
        return;
    }
    abrirModal('Agregar Estudiante', `
        <form id="studentForm">
            <div class="form-group"><label>Nombre</label><input type="text" id="sNombre" required></div>
            <div class="form-group"><label>Apellido</label><input type="text" id="sApellido" required></div>
            <div class="form-group"><label>Grado</label>
                <select id="sGrado" required>${grados.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}</select>
            </div>
            <div class="form-group"><label>Estado</label>
                <select id="sEstado">
                    <option value="Pendiente">Pendiente</option>
                    <option value="Entregado">Entregado</option>
                </select>
            </div>
            <button type="submit" class="btn-primary">Guardar</button>
        </form>
    `);
    document.getElementById('studentForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const estudiantes = DB.getEstudiantes();
        estudiantes.push({
            id: Date.now(),
            nombre: document.getElementById('sNombre').value.trim(),
            apellido: document.getElementById('sApellido').value.trim(),
            grado: document.getElementById('sGrado').value,
            estado: document.getElementById('sEstado').value
        });
        DB.saveEstudiantes(estudiantes);
        cerrarModal();
        mostrarToast('Estudiante agregado.');
        renderEstudiantes(false); renderInicio(); renderEntregas(false);
    });
}

function abrirModalEditarEstudiante(id) {
    const estudiantes = DB.getEstudiantes();
    const s = estudiantes.find(e => e.id == id);
    if (!s) return;
    const grados = DB.getGrados();
    abrirModal('Editar Estudiante', `
        <form id="studentForm">
            <div class="form-group"><label>Nombre</label><input type="text" id="sNombre" value="${escapeHtml(s.nombre)}" required></div>
            <div class="form-group"><label>Apellido</label><input type="text" id="sApellido" value="${escapeHtml(s.apellido)}" required></div>
            <div class="form-group"><label>Grado</label>
                <select id="sGrado" required>${grados.map(g => `<option value="${escapeHtml(g)}" ${g === s.grado ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}</select>
            </div>
            <div class="form-group"><label>Estado</label>
                <select id="sEstado">
                    <option value="Pendiente" ${s.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="Entregado" ${s.estado === 'Entregado' ? 'selected' : ''}>Entregado</option>
                </select>
            </div>
            <button type="submit" class="btn-primary">Guardar cambios</button>
        </form>
    `);
    document.getElementById('studentForm').addEventListener('submit', function (e) {
        e.preventDefault();
        s.nombre = document.getElementById('sNombre').value.trim();
        s.apellido = document.getElementById('sApellido').value.trim();
        s.grado = document.getElementById('sGrado').value;
        s.estado = document.getElementById('sEstado').value;
        DB.saveEstudiantes(estudiantes);
        cerrarModal();
        mostrarToast('Cambios guardados.');
        renderEstudiantes(false); renderInicio(); renderEntregas(false);
    });
}

function eliminarEstudiante(id) {
    if (!confirm('¿Eliminar este estudiante?')) return;
    const estudiantes = DB.getEstudiantes().filter(e => e.id != id);
    DB.saveEstudiantes(estudiantes);
    mostrarToast('Estudiante eliminado.');
    renderEstudiantes(false); renderInicio(); renderEntregas(false);
}

/* ---------------- Grados ---------------- */
function renderGrados(esEstudiante) {
    const grid = document.getElementById('gradosGrid');
    if (!grid) return;
    const grados = DB.getGrados();
    grid.innerHTML = grados.map(g => `
        <div class="grado-card">
            <h4>Grado ${escapeHtml(g)}</h4>
            ${esEstudiante ? '' : `<button class="btn-action btn-delete" data-grado="${escapeHtml(g)}">Eliminar</button>`}
        </div>
    `).join('') || '<p>No hay grados registrados</p>';

    if (!esEstudiante) {
        grid.querySelectorAll('[data-grado]').forEach(b =>
            b.addEventListener('click', () => eliminarGrado(b.dataset.grado)));
    }
}
function abrirModalAgregarGrado() {
    abrirModal('Agregar Grado', `
        <form id="gradoForm">
            <div class="form-group"><label>Nombre del grado</label><input type="text" id="gNombre" placeholder="Ej. 6" required></div>
            <button type="submit" class="btn-primary">Guardar</button>
        </form>
    `);
    document.getElementById('gradoForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const nombre = document.getElementById('gNombre').value.trim();
        const grados = DB.getGrados();
        if (nombre && !grados.includes(nombre)) {
            grados.push(nombre);
            DB.saveGrados(grados);
            mostrarToast('Grado agregado.');
            renderGrados(false); renderEstudiantes(false);
        }
        cerrarModal();
    });
}
function eliminarGrado(nombre) {
    if (!confirm(`¿Eliminar el grado ${nombre}?`)) return;
    DB.saveGrados(DB.getGrados().filter(g => g !== nombre));
    renderGrados(false); renderEstudiantes(false);
}

/* ---------------- Entregas PAE ---------------- */
function renderEntregas(esEstudiante) {
    const estudiantes = DB.getEstudiantes();
    const total = estudiantes.length;
    const entregados = estudiantes.filter(s => s.estado === 'Entregado').length;
    const pct = total ? Math.round((entregados / total) * 100) : 0;

    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = pct + '%';
    const pctEl = document.getElementById('progressPercent');
    if (pctEl) pctEl.textContent = pct + '%';

    const tbody = document.getElementById('entregasList');
    if (!tbody) return;
    tbody.innerHTML = estudiantes.map(s => `
        <tr>
            <td>${escapeHtml(s.nombre)}</td>
            <td>${escapeHtml(s.apellido)}</td>
            <td>${escapeHtml(s.grado)}</td>
            <td><span class="badge ${s.estado === 'Entregado' ? 'badge-entregado' : 'badge-pendiente'}">${s.estado}</span></td>
            <td>
                ${esEstudiante ? '' : `<button class="btn-action btn-toggle" data-toggle="${s.id}">
                    ${s.estado === 'Entregado' ? 'Marcar Pendiente' : 'Marcar Entregado'}
                </button>`}
            </td>
        </tr>
    `).join('') || '<tr><td colspan="5">Sin registros</td></tr>';

    if (!esEstudiante) {
        tbody.querySelectorAll('[data-toggle]').forEach(b =>
            b.addEventListener('click', () => toggleEntrega(b.dataset.toggle)));
    }
}
function toggleEntrega(id) {
    const estudiantes = DB.getEstudiantes();
    const s = estudiantes.find(e => e.id == id);
    if (!s) return;
    s.estado = s.estado === 'Entregado' ? 'Pendiente' : 'Entregado';
    DB.saveEstudiantes(estudiantes);
    renderEntregas(false); renderEstudiantes(false); renderInicio();
}
function registrarEntregaHoy() {
    const fecha = document.getElementById('fechaEntrega').value;
    if (!fecha) { mostrarToast('Selecciona una fecha.'); return; }
    mostrarToast('Entrega registrada para ' + fecha);
}

/* ---------------- Usuarios ---------------- */
function renderUsuarios() {
    const tbody = document.getElementById('usersList');
    if (!tbody) return;
    const usuarios = DB.getUsuarios();
    tbody.innerHTML = usuarios.map(u => `
        <tr>
            <td>${escapeHtml(u.nombre)}</td>
            <td>${escapeHtml(u.apellido)}</td>
            <td><span class="badge ${u.rol === 'estudiante' ? 'badge-estudiante' : 'badge-admin'}">${escapeHtml(u.rol)}</span></td>
            <td>
                <button class="btn-action btn-edit" data-rol="${u.id}">Cambiar rol</button>
                <button class="btn-action btn-delete" data-deluser="${u.id}">Eliminar</button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4">Sin usuarios</td></tr>';

    tbody.querySelectorAll('[data-rol]').forEach(b =>
        b.addEventListener('click', () => cambiarRolUsuario(b.dataset.rol)));
    tbody.querySelectorAll('[data-deluser]').forEach(b =>
        b.addEventListener('click', () => eliminarUsuario(b.dataset.deluser)));
}
function abrirModalAgregarUsuario() {
    abrirModal('Agregar Usuario', `
        <form id="userForm">
            <div class="form-group"><label>Nombre</label><input type="text" id="uNombre" required></div>
            <div class="form-group"><label>Apellido</label><input type="text" id="uApellido" required></div>
            <div class="form-group"><label>Rol</label>
                <select id="uRol" required>
                    <option value="estudiante">Estudiante</option>
                    <option value="administrador">Administrador</option>
                    <option value="docente">Docente</option>
                    <option value="coordinador">Coordinadora</option>
                    <option value="rector">Rectora</option>
                    <option value="secretario">Secretario</option>
                </select>
            </div>
            <div class="form-group"><label>Contraseña</label><input type="password" id="uPassword" required></div>
            <button type="submit" class="btn-primary">Guardar</button>
        </form>
    `);
    document.getElementById('userForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const usuarios = DB.getUsuarios();
        usuarios.push({
            id: Date.now(),
            nombre: document.getElementById('uNombre').value.trim(),
            apellido: document.getElementById('uApellido').value.trim(),
            rol: document.getElementById('uRol').value,
            password: document.getElementById('uPassword').value
        });
        DB.saveUsuarios(usuarios);
        cerrarModal();
        mostrarToast('Usuario agregado.');
        renderUsuarios();
    });
}
function cambiarRolUsuario(id) {
    const usuarios = DB.getUsuarios();
    const u = usuarios.find(x => x.id == id);
    if (!u) return;
    const roles = ['estudiante', 'administrador', 'docente', 'coordinador', 'rector', 'secretario'];
    abrirModal('Cambiar rol de ' + u.nombre, `
        <form id="roleForm">
            <div class="form-group"><label>Nuevo rol</label>
                <select id="nuevoRol">${roles.map(r => `<option value="${r}" ${r === u.rol ? 'selected' : ''}>${r}</option>`).join('')}</select>
            </div>
            <button type="submit" class="btn-primary">Actualizar</button>
        </form>
    `);
    document.getElementById('roleForm').addEventListener('submit', function (e) {
        e.preventDefault();
        u.rol = document.getElementById('nuevoRol').value;
        DB.saveUsuarios(usuarios);
        cerrarModal();
        mostrarToast('Rol actualizado.');
        renderUsuarios();
    });
}
function eliminarUsuario(id) {
    if (!confirm('¿Eliminar este usuario?')) return;
    DB.saveUsuarios(DB.getUsuarios().filter(u => u.id != id));
    renderUsuarios();
}

function capitalizar(txt) {
    if (!txt) return '';
    return txt.charAt(0).toUpperCase() + txt.slice(1);
}

// ===================================================
// Arranque según la página
// ===================================================
document.addEventListener('DOMContentLoaded', function () {
    initLogin();
    initRegistro();
    initDashboard();
});
