fetch('register.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
        username: usernameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value
    })
})
.then(response => response.json())
.then(data => {
    if (data.success) {
        alert(data.message);
        // Toggle a login o redirige
    } else {
        alert(data.message);
    } 
})
.catch(error => alert('Error de conexión: ' + error));


fetch('login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
        email: loginEmailInput.value.trim(),
        password: loginPasswordInput.value
    })
})
.then(response => response.json())
.then(data => {
    if (data.success) {
        localStorage.setItem('currentUser', JSON.stringify(data.user)); // Opcional para sesión
        alert(data.message);
        // Muestra experto
    } else {
        alert(data.message);
    }
})
.catch(error => alert('Error de conexión: ' + error));



document.addEventListener('DOMContentLoaded', function() { 
    // === CONFIGURACIÓN Y CONSTANTES ===
    const totalQuestions = 25;
    let currentQuestion = 1;
    let selectedArticles = []; 
    const currentUser = null; // Inicial; se setea en login

    // Elementos del DOM para Auth
    const authSection = document.getElementById('authSection');
    const expertSection = document.getElementById('expertSection');
    const pageTitle = document.getElementById('pageTitle');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const toggleForm = document.getElementById('toggleForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    const loginEmailInput = document.getElementById('loginEmail');
    const loginPasswordInput = document.getElementById('loginPassword'); 

    // Elementos para errores de auth
    const errors = {
        username: document.getElementById('usernameError'),
        email: document.getElementById('emailError'),
        password: document.getElementById('passwordError'),
        confirm: document.getElementById('confirmError')
    };

    // Elementos para Sistema Experto
    const progressFill = document.getElementById('progressFill');
    const results = document.getElementById('results');
    const selectedArticle = document.getElementById('selectedArticle');
    const explanation = document.getElementById('explanation');

    // === FUNCIONES UTILITARIAS ===
    /**
     * Muestra un error en un input con animación.
     * @param {HTMLElement} input - El input con error.
     * @param {HTMLElement} errorElement - El elemento de mensaje de error.
     * @param {string} message - Mensaje de error.
     */
    function showError(input, errorElement, message) {
        input.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    /**
     * Oculta un error en un input.
     * @param {HTMLElement} input - El input sin error.
     * @param {HTMLElement} errorElement - El elemento de mensaje de error.
     */
    function hideError(input, errorElement) {
        input.classList.remove('error');
        errorElement.classList.remove('show');
    }

    /**
     * Valida si un email es válido usando regex.
     * @param {string} email - Email a validar.
     * @returns {boolean} - True si es válido.
     */
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Actualiza la barra de progreso del formulario experto.
     */
    function updateProgress() {
        const progress = (currentQuestion / totalQuestions) * 100;
        progressFill.style.width = `${progress}%`;
    }

    /**
     * Muestra resultados del análisis.
     */
    function showResults() {
        for (let i = 1; i <= totalQuestions; i++) {
            document.getElementById(`q${i}`).classList.remove('active');
        }
        const uniqueArticles = [...new Set(selectedArticles)]; // Elimina duplicados
        selectedArticle.textContent = uniqueArticles.join(', ');
        explanation.textContent = `Explicación: El sistema usó reglas IF-THEN para identificar ${uniqueArticles.length > 1 ? 'artículos múltiples' : 'el artículo'}. Consulta un experto legal para asesoría vinculante.`;
        results.classList.add('show');
        updateProgress(); // 100%
    }

    /**
     * Resetea el formulario experto.
     */
    function resetExpertForm() {
        selectedArticles = [];
        currentQuestion = 1;
        results.classList.remove('show');
        for (let i = 1; i <= totalQuestions; i++) {
            const qElement = document.getElementById(`q${i}`);
            qElement.classList.remove('active');
            const radios = qElement.querySelectorAll('input[type="radio"]');
            radios.forEach(radio => radio.checked = false);
        }
        document.getElementById('q1').classList.add('active');
        updateProgress();
    }

    /**
     * Toggle entre formularios de registro y login.
     */
    function toggleToLogin() {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        toggleForm.textContent = '¿No tienes cuenta? Regístrate';
        pageTitle.textContent = 'Iniciar Sesión';
        loginEmailInput.focus();
    }

    function toggleToRegister() {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        toggleForm.textContent = '¿Ya tienes cuenta? Inicia sesión';
        pageTitle.textContent = 'Registro de Usuario';
        usernameInput.focus();
    }

    // === VALIDACIÓN EN TIEMPO REAL PARA REGISTRO ===
    emailInput.addEventListener('blur', () => {
        const value = emailInput.value.trim();
        if (!value) {
            showError(emailInput, errors.email, 'El email es requerido.');
        } else if (!isValidEmail(value)) {
            showError(emailInput, errors.email, 'Formato de email inválido.');
        } else {
            hideError(emailInput, errors.email);
        }
    });

    passwordInput.addEventListener('input', () => {
        if (passwordInput.value.length < 6) {
            showError(passwordInput, errors.password, 'La contraseña debe tener al menos 6 caracteres.');
        } else {
            hideError(passwordInput, errors.password);
        }
    });

    confirmInput.addEventListener('input', () => {
        if (confirmInput.value !== passwordInput.value) {
            showError(confirmInput, errors.confirm, 'Las contraseñas no coinciden.');
        } else if (confirmInput.value.trim()) {
            hideError(confirmInput, errors.confirm);
        }
    });

    usernameInput.addEventListener('blur', () => {
        if (!usernameInput.value.trim()) {
            showError(usernameInput, errors.username, 'El nombre de usuario es requerido.');
        } else {
            hideError(usernameInput, errors.username);
        }
    });

    // Ocultar errores al tipear
    [usernameInput, emailInput, passwordInput, confirmInput].forEach(input => {
        input.addEventListener('input', () => {
            const errorKey = input.id === 'username' ? 'username' :
                             input.id === 'email' ? 'email' :
                             input.id === 'password' ? 'password' :
                             input.id === 'confirmPassword' ? 'confirm' : null;
            if (errorKey && errors[errorKey]) {
                hideError(input, errors[errorKey]);
            }
        });
    });

    // === SUBMIT DE REGISTRO ===
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Validación completa
        if (!usernameInput.value.trim()) {
            showError(usernameInput, errors.username, 'El nombre de usuario es requerido.');
            isValid = false;
        }
        if (!emailInput.value.trim() || !isValidEmail(emailInput.value)) {
            showError(emailInput, errors.email, 'Email inválido o requerido.');
            isValid = false;
        }
        if (passwordInput.value.length < 6) {
            showError(passwordInput, errors.password, 'La contraseña debe tener al menos 6 caracteres.');
            isValid = false;
        }
        if (confirmInput.value !== passwordInput.value) {
            showError(confirmInput, errors.confirm, 'Las contraseñas no coinciden.');
            isValid = false;
        }

        if (isValid) {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const existingUser = users.find(user => user.email === emailInput.value.trim());
            if (existingUser) {
                alert('¡Error: Este email ya está registrado!');
                return;
            }
            const newUser = {
                id: Date.now(),
                username: usernameInput.value.trim(),
                email: emailInput.value.trim(),
                password: passwordInput.value // Nota: En producción, hashear con bcrypt
            };
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            alert(`¡Registro exitoso! Bienvenido, ${newUser.username}. Ahora inicia sesión.`);
            registerForm.reset();
            toggleToLogin();
        }
    });

    // === SUBMIT DE LOGIN ===
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = loginEmailInput.value.trim();
        const password = loginPasswordInput.value;
        if (!email || !password) {
            alert('Por favor, ingresa email y contraseña.');
            return;
        }
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user)); // Simular sesión
            alert(`¡Bienvenido, ${user.username}! Accediendo al Sistema Experto...`);
            // Transición a experto
            authSection.classList.add('hidden');
            expertSection.style.display = 'block';
            pageTitle.textContent = 'Sistema Experto Activo';
            resetExpertForm(); // Reset y focus en q1
            document.querySelector('#q1 input[type="radio"]').focus();
        } else {
            alert('Email o contraseña incorrectos. Verifica e intenta de nuevo.');
            loginForm.reset();
            loginEmailInput.focus();
        }
    });

    // === TOGGLE ENTRE FORMULARIOS ===
    toggleForm.addEventListener('click', () => {
        if (registerForm.classList.contains('hidden')) {
            toggleToRegister();
        } else {
            toggleToLogin();
        }
    });

    // === LOGOUT ===
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        expertSection.style.display = 'none';
        authSection.classList.remove('hidden');
        pageTitle.textContent = 'Registro de Usuario';
        registerForm.reset();
        loginForm.reset();
        toggleForm.textContent = '¿Ya tienes cuenta? Inicia sesión';
        resetExpertForm();
        usernameInput.focus();
    });

    // === VERIFICAR SESIÓN AL CARGAR ===
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        const user = JSON.parse(storedUser);
        alert(`Sesión activa: ${user.username}. Bienvenido de nuevo.`);
        authSection.classList.add('hidden');
        expertSection.style.display = 'block';
        pageTitle.textContent = 'Sistema Experto Activo';
        resetExpertForm();
    } else {
        usernameInput.focus(); // Focus inicial
    }

    // === LÓGICA DEL SISTEMA EXPERTO (ÁRBOL DE DECISIONES) ===
    /**
     * Avanza a la siguiente pregunta con lógica IF-THEN y loading.
     * @param {number} qNum - Número de pregunta actual.
     */
    window.nextQuestion = function(qNum) {
        const selected = document.querySelector(`input[name="q${qNum}"]:checked`);
        if (!selected) {
            alert('Por favor, selecciona una opción.');
            return;
        }
        const value = selected.value;
        const btn = event.target;
        btn.disabled = true;
        btn.classList.add('loading');
        btn.textContent = '';

        setTimeout(() => {
            // Lógica IF-THEN completa y modular (expande según necesidades)
            switch (qNum) {
                case 1:
                    if (value === 'si') {
                        selectedArticles.push('269A');
                        currentQuestion = 2;
                    } else {
                        currentQuestion = 3;
                    }
                    break;
                case 2:
                    if (value === 'si') {
                        selectedArticles.push('269D');
                        showResults();
                        return;
                    } else {
                        currentQuestion = 3;
                    }
                    break;
                // ... (Añade cases para q3 a q25 con ramificaciones IF-THEN como en respuestas previas)
                // Ejemplo para q25
                case 25:
                    if (value === 'si') {
                        if (!selectedArticles.includes('269H')) selectedArticles.push('269H');
                    }
                    showResults();
                    return;
                default:
                    currentQuestion++; // Avance genérico si no ramifica
                    break;
            }

            // Transición suave
            document.getElementById(`q${qNum}`).classList.remove('active');
            if (currentQuestion <= totalQuestions) {
                document.getElementById(`q${currentQuestion}`).classList.add('active');
                document.querySelector(`#q${currentQuestion} input[type="radio"]`).focus();
            } else {
                showResults();
            }
            updateProgress();

            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = currentQuestion > totalQuestions ? 'Finalizar' : 'Siguiente';
        }, 500); // Delay para UX (loading visible)
    };

    /**
     * Retrocede a la pregunta anterior.
     * @param {number} qNum - Número de pregunta actual.
     */
    window.prevQuestion = function(qNum) {
        document.getElementById(`q${qNum}`).classList.remove('active');
        currentQuestion = qNum - 1;
        document.getElementById(`q${currentQuestion}`).classList.add('active');
        updateProgress();
        document.querySelector(`#q${currentQuestion} input[type="radio"]`).focus();
    };

    /**
     * Nuevo análisis (reset).
     */
    window.resetForm = function() {
        resetExpertForm();
        document.querySelector('#q1 input[type="radio"]').focus();
    };

    // Inicializar progreso
    updateProgress();
});




