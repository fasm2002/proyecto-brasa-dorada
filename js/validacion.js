document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-contacto');
    if (!form)
        return;
    const inputNombre = document.getElementById('campo-nombre');
    const inputCelular = document.getElementById('campo-celular');
    const selectDistrito = document.getElementById('campo-distrito');
    const selectTipo = document.getElementById('campo-tipo');
    const inputFecha = document.getElementById('campo-fecha');
    const inputMensaje = document.getElementById('campo-mensaje');
    const estadoEnvio = document.getElementById('estado-formulario');
    function obtenerFechaHoyISO() {
        const ahora = new Date();
        return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
    }
    if (inputFecha)
        inputFecha.setAttribute('min', obtenerFechaHoyISO());
    function mostrarError(input, mensaje) {
        const errorEl = document.getElementById(`error-${input.id}`);
        input.setAttribute('aria-invalid', 'true');
        input.classList.add('border-red-700', 'bg-red-50');
        if (errorEl)
            errorEl.textContent = mensaje;
    }
    function limpiarError(input) {
        const errorEl = document.getElementById(`error-${input.id}`);
        input.setAttribute('aria-invalid', 'false');
        input.classList.remove('border-red-700', 'bg-red-50');
        if (errorEl)
            errorEl.textContent = '';
    }
    function validarFormulario() {
        let esValido = true, primerInvalido = null;
        if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,60}$/.test(inputNombre.value.trim())) {
            mostrarError(inputNombre, 'Ingresa tu nombre completo (solo letras, mínimo 3 caracteres).');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = inputNombre;
        }
        else
            limpiarError(inputNombre);
        if (!/^9\d{8}$/.test(inputCelular.value.trim())) {
            mostrarError(inputCelular, 'Ingresa un celular válido de 9 dígitos que empiece con 9 (ej. 987654321).');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = inputCelular;
        }
        else
            limpiarError(inputCelular);
        if (!selectDistrito.value) {
            mostrarError(selectDistrito, 'Selecciona un distrito de la lista.');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = selectDistrito;
        }
        else
            limpiarError(selectDistrito);
        if (!selectTipo.value) {
            mostrarError(selectTipo, 'Selecciona el motivo de tu consulta.');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = selectTipo;
        }
        else
            limpiarError(selectTipo);
        const valFecha = inputFecha.value;
        if (!valFecha) {
            mostrarError(inputFecha, 'Selecciona una fecha y hora deseada.');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = inputFecha;
        }
        else if (valFecha.split('T')[0] < obtenerFechaHoyISO()) {
            mostrarError(inputFecha, 'La fecha deseada no puede ser anterior al día de hoy.');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = inputFecha;
        }
        else
            limpiarError(inputFecha);
        if (inputMensaje.value.trim().length < 10) {
            mostrarError(inputMensaje, 'Escribe un mensaje de al menos 10 caracteres.');
            esValido = false;
            if (!primerInvalido)
                primerInvalido = inputMensaje;
        }
        else
            limpiarError(inputMensaje);
        if (primerInvalido)
            primerInvalido.focus();
        return esValido;
    }
    [inputNombre, inputCelular, selectDistrito, selectTipo, inputFecha, inputMensaje].forEach((c) => c.addEventListener('input', () => limpiarError(c)));
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validarFormulario()) {
            if (estadoEnvio) {
                estadoEnvio.className = 'mt-4 p-4 rounded-lg bg-red-100 text-red-900 font-semibold';
                estadoEnvio.textContent = 'Por favor corrige los campos marcados antes de enviar.';
            }
            return;
        }
        const nombreCliente = inputNombre.value.trim();
        const tipoConsulta = selectTipo.options[selectTipo.selectedIndex].text;
        const distrito = selectDistrito.value;
        if (estadoEnvio) {
            estadoEnvio.className = 'mt-4 p-4 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-700 font-semibold';
            estadoEnvio.textContent = `¡Gracias, ${nombreCliente}! Tu solicitud (${tipoConsulta}) para ${distrito} se validó correctamente. No se enviaron datos.`;
        }
        form.reset();
        if (inputFecha)
            inputFecha.setAttribute('min', obtenerFechaHoyISO());
    });
});
