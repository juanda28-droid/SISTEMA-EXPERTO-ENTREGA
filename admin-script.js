const API_BASE = '/api'; // Ajusta a tu backend (ej: 'http://localhost:3000/api')
const TOKEN_KEY = 'adminToken';
let currentData = { 
    reglas: [], 
    articulos: [], 
    preguntas: [] 
}; 
let currentSection = 'reglas';

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
        alert('Acceso denegado. Redirigiendo...');
        window.location.href = 'index.html';
        return;
    }
    loadInitialData();
    setupEventListeners();
    loadSection('reglas'); // Por defecto: reglas
});

// Carga Inicial de Datos (Paralela)
async function loadInitialData() {
    try {
        [currentData.reglas, currentData.articulos, currentData.preguntas] = await Promise.all([
            fetchData(`${API_BASE}/reglas`),
            fetchData(`${API_BASE}/articulos`),
            fetchData(`${API_BASE}/preguntas`)
        ]);
        showNotification('Datos cargados desde BD.', 'success');
    } catch (error) {
        showNotification('Error inicial: ' + error.message, 'danger');
        // Fallback a mock si error
        loadMockData();
    }
}

// Fetch con Autenticación
async function fetchData(endpoint, options = {}) {
    const config = {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
            'Content-Type': 'application/json',
        },
        ...options
    };
    const response = await fetch(endpoint, config);
    if (!response.ok) {
        if (response.status === 401) localStorage.removeItem(TOKEN_KEY) || (window.location.href = 'index.html');
        throw new Error(response.statusText);
    }
    return await response.json();
}

// Carga de Sección
function loadSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.getElementById(`${section}-section`).classList.add('active');
    event?.target?.classList.add('active');
    currentSection = section;

    switch (section) {
        case 'reglas': loadRulesTable(); break;
        case 'articulos': loadArticlesTable(); break;
        case 'preguntas': loadQuestionsTable(); break;
    }
}

// ========================================
// GESTIÓN DE REGLAS (reglas_decision) - CREAR NUEVA REGLA IF-THEN
// ========================================
function loadRulesTable() {
    const tbody = document.getElementById('rulesBody');
    tbody.innerHTML = currentData.reglas.map(regla => `
        <tr>
            <td>${regla.id}</td>
            <td>${regla.condicion_if}</td>
            <td>${regla.accion_then}</td>
            <td>${regla.articulo_codigo}</td>
            <td>${regla.nivel_confianza}</td>
            <td>${regla.descripcion || '-'}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="openEditRuleModal(${regla.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteRule(${regla.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function openAddRuleModal() {
    document.getElementById('modalTitle').textContent = 'Crear Nueva Regla IF-THEN';
    document.getElementById('ruleForm').reset();
    document.getElementById('editRuleId').value = '';
    populateRuleSelects();
    new bootstrap.Modal(document.getElementById('ruleModal')).show();
}

function openEditRuleModal(id) {
    const regla = currentData.reglas.find(r => r.id === id);
    document.getElementById('modalTitle').textContent = 'Editar Regla';
    document.getElementById('condicion_if').value = regla.condicion_if;
    document.getElementById('accion_then').value = regla.accion_then;
    document.getElementById('pregunta_id').value = regla.pregunta_id;
    document.getElementById('articulo_codigo').value = regla.articulo_codigo;
    document.getElementById('nivel_confianza').value = regla.nivel_confianza;
    document.getElementById('descripcion').value = regla.descripcion || '';
    document.getElementById('editRuleId').value = id;
    populateRuleSelects();
    new bootstrap.Modal(document.getElementById('ruleModal')).show();
}

function populateRuleSelects() {
    document.getElementById('pregunta_id').innerHTML = '<option value="">Selecciona Pregunta</option>' + 
        currentData.preguntas.map(p => `<option value="${p.id}">${p.numero}: ${p.texto.substring(0, 40)}...</option>`).join('');
    document.getElementById('articulo_codigo').innerHTML = '<option value="">Selecciona Artículo</option>' + 
        currentData.articulos.map(a => `<option value="${a.codigo}">${a.codigo}: ${a.descripcion.substring(0, 30)}...</option>`).join('');
}

async function saveRule() {
    const data = {
        condicion_if: document.getElementById('condicion_if').value,
        accion_then: document.getElementById('accion_then').value,
        pregunta_id: parseInt(document.getElementById('pregunta_id').value),
        articulo_codigo: document.getElementById('articulo_codigo').value,
        nivel_confianza: document.getElementById('nivel_confianza').value,
        descripcion: document.getElementById('descripcion').value
    };
    const editId = document.getElementById('editRuleId').value;

    if (!data.condicion_if || !data.accion_then || !data.pregunta_id || !data.articulo_codigo || !data.nivel_confianza) {
        return showNotification('Completa todos los campos obligatorios.', 'warning');
    }

    try {
        const endpoint = editId ? `${API_BASE}/reglas/${editId}` : `${API_BASE}/reglas`;
        const response = await fetch(endpoint, {
            method: editId ? 'PUT' : 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error en BD (verifica foreign keys).');

        const saved = await response.json();
        if (editId) {
            const idx = currentData.reglas.findIndex(r => r.id == editId);
            currentData.reglas[idx] = saved;
        } else {
            currentData.reglas.push(saved);
        }
        bootstrap.Modal.getInstance(document.getElementById('ruleModal')).hide();
        loadRulesTable();
        showNotification(`Regla ${editId ? 'actualizada' : 'creada'} en BD.`, 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

async function deleteRule(id) {
    if (!confirm('¿Eliminar regla?')) return;
    try {
        await fetch(`${API_BASE}/reglas/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}` } });
        currentData.reglas = currentData.reglas.filter(r => r.id !== id);
        loadRulesTable();
        showNotification('Regla eliminada.', 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

// ========================================
// GESTIÓN DE ARTÍCULOS (articulos) - CREAR NUEVO ARTÍCULO LEGAL
// ========================================
function loadArticlesTable() {
    const tbody = document.getElementById('articlesBody');
    tbody.innerHTML = currentData.articulos.map(art => `
        <tr>
            <td>${art.codigo}</td>
            <td>${art.descripcion}</td>
            <td>${art.pena}</td>
            <td>${art.consejo || '-'}</td>
            <td>${art.ley_referencia}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="openEditArticleModal('${art.codigo}')"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteArticle('${art.codigo}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function openAddArticleModal() {
    document.getElementById('articleModalTitle').textContent = 'Crear Nuevo Artículo Legal';
    document.getElementById('articleForm').reset();
    document.getElementById('editArticleCodigo').value = '';
    new bootstrap.Modal(document.getElementById('articleModal')).show(); // Asume modal ID 'articleModal'
}

function openEditArticleModal(codigo) {
    const art = currentData.articulos.find(a => a.codigo === codigo);
    document.getElementById('articleModalTitle').textContent = 'Editar Artículo';
    document.getElementById('codigo').value = art.codigo;
    document.getElementById('descripcion').value = art.descripcion;
    document.getElementById('pena').value = art.pena;
    document.getElementById('consejo').value = art.consejo || '';
    document.getElementById('ley_referencia').value = art.ley_referencia;
    document.getElementById('editArticleCodigo').value = codigo;
    new bootstrap.Modal(document.getElementById('articleModal')).show();
}

async function saveArticle() {
    const data = {
        codigo: document.getElementById('codigo').value.toUpperCase(), // PK único
        descripcion: document.getElementById('descripcion').value,
        pena: document.getElementById('pena').value,
        consejo: document.getElementById('consejo').value,
        ley_referencia: document.getElementById('ley_referencia').value || 'Ley 1273/2009'
    };

    if (!data.codigo || !data.descripcion || !data.pena) {
        return showNotification('Código, descripción y pena son obligatorios.', 'warning');
    }

    const editCodigo = document.getElementById('editArticleCodigo').value;
    try {
        const endpoint = editCodigo ? `${API_BASE}/articulos/${data.codigo}` : `${API_BASE}/articulos`;
        const response = await fetch(endpoint, {
            method: editCodigo ? 'PUT' : 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error en BD (código debe ser único).');

        const saved = await response.json();
        if (editCodigo) {
            const idx = currentData.articulos.findIndex(a => a.codigo === editCodigo);
            currentData.articulos[idx] = saved;
        } else {
            currentData.articulos.push(saved);
        }
        bootstrap.Modal.getInstance(document.getElementById('articleModal')).hide();
        loadArticlesTable();
        showNotification(`Artículo ${editCodigo ? 'actualizado' : 'creado'} en BD.`, 'success');
        // Actualiza selects en otros modales
        populateRuleSelects();
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

async function deleteArticle(codigo) {
    if (!confirm('¿Eliminar artículo? Afectará reglas enlazadas.')) return;
    try {
        await fetch(`${API_BASE}/articulos/${codigo}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}` } });
        currentData.articulos = currentData.articulos.filter(a => a.codigo !== codigo);
        loadArticlesTable();
        populateRuleSelects(); // Actualiza selects
        showNotification('Artículo eliminado.', 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

// ========================================
// GESTIÓN DE PREGUNTAS (preguntas) - CREAR NUEVA PREGUNTA
// ========================================
function loadQuestionsTable() {
    const tbody = document.getElementById('questionsBody');
    tbody.innerHTML = currentData.preguntas.map(preg => `
        <tr>
            <td>${preg.id}</td>
            <td>${preg.numero}</td>
            <td>${preg.texto}</td>
            <td>${preg.tipo_respuesta}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="openEditQuestionModal(${preg.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteQuestion(${preg.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function openAddQuestionModal() {
    document.getElementById('questionModalTitle').textContent = 'Crear Nueva Pregunta';
    document.getElementById('questionForm').reset();
    document.getElementById('editQuestionId').value = '';
    new bootstrap.Modal(document.getElementById('questionModal')).show(); // Asume modal ID 'questionModal'
}

function openEditQuestionModal(id) {
    const preg = currentData.preguntas.find(p => p.id === id);
    document.getElementById('questionModalTitle').textContent = 'Editar Pregunta';
    document.getElementById('numero').value = preg.numero;
    document.getElementById('texto').value = preg.texto;
    document.getElementById('tipo_respuesta').value = preg.tipo_respuesta;
    document.getElementById('editQuestionId').value = id;
    new bootstrap.Modal(document.getElementById('questionModal')).show();
}

async function saveQuestion() {
    const data = {
        numero: parseInt(document.getElementById('numero').value),
        texto: document.getElementById('texto').value,
        tipo_respuesta: document.getElementById('tipo_respuesta').value // 'si_no' o 'texto'
    };

    if (!data.numero || !data.texto || !data.tipo_respuesta) {
        return showNotification('Número, texto y tipo son obligatorios.', 'warning');
    }

    const editId = document.getElementById('editQuestionId').value;
    try {
        const endpoint = editId ? `${API_BASE}/preguntas/${editId}` : `${API_BASE}/preguntas`;
        const response = await fetch(endpoint, {
            method: editId ? 'PUT' : 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error en BD (número debe ser único).');

        const saved = await response.json();
        if (editId) {
            const idx = currentData.preguntas.findIndex(p => p.id == editId);
            currentData.preguntas[idx] = saved;
        } else {
            currentData.preguntas.push(saved);
        }
        bootstrap.Modal.getInstance(document.getElementById('questionModal')).hide();
        loadQuestionsTable();
        populateRuleSelects(); // Actualiza selects en reglas
        showNotification(`Pregunta ${editId ? 'actualizada' : 'creada'} en BD.`, 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

async function deleteQuestion(id) {
    if (!confirm('¿Eliminar pregunta? Afectará reglas enlazadas.')) return;
    try {
        await fetch(`${API_BASE}/preguntas/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}` } });
        currentData.preguntas = currentData.preguntas.filter(p => p.id !== id);
        loadQuestionsTable();
        populateRuleSelects();
        showNotification('Pregunta eliminada.', 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'danger');
    }
}

// ========================================
// UTILIDADES
// ========================================
function setupEventListeners() {
    document.querySelector('.navbar-toggler')?.addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('show');
    });
}

function showNotification(msg, type = 'info') {
    const div = document.getElementById('notifications');
    div.innerHTML += `<div class="alert alert-${type} alert-dismissible fade show mt-3">${msg}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

function logout() {
    if (confirm('¿Cerrar sesión?')) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = 'index.html';
    }
}

// MODO MOCK (Para pruebas sin backend - Descomenta loadMockData() en loadInitialData)
function loadMockData() {
    // Datos de ejemplo del script SQL
    currentData.preguntas = [{id:1, numero:1, texto:'¿El escenario involucra acceso no autorizado?', tipo_respuesta:'si_no'}, /* ... agrega los 25 */ ];
    currentData.articulos = [{codigo:'269A', descripcion:'Acceso abusivo...', pena:'48-96 meses...', consejo:'Consulta habeas data...', ley_referencia:'Ley 1273/2009'}, /* ... los 9 */ ];
    currentData.reglas = [{id:1, pregunta_id:1, condicion_if:'q1 = Sí', accion_then:'Agregar 269A', articulo_codigo:'269A', nivel_confianza:'alto', descripcion:'Acceso sin autorización...'}, /* ... las 25 */ ];
    showNotification('Modo mock activado con datos de ejemplo.', 'info');
    loadRulesTable(); loadArticlesTable(); loadQuestionsTable();
}

// Fin
console.log('JS Admin cargado - Listo para crear conocimiento.');



