$(document).ready(function () {
  // =====================================
  // Función para mostrar alertas Bootstrap
  // =====================================
  function showAlert(container, message, type) {
    const alert = `
      <div class="alert alert-${type} alert-dismissible fade show mt-3" role="alert">
        ${message}
        <button type="button" class="close" data-dismiss="alert" aria-label="Close"><span aria-hidden="true">&times;</span></button>
      </div>
    `;
    $(container).append(alert);
  }
  // =====================================
  // Habilitar botones solo si los campos están completos
  // =====================================

  // Función genérica para validar campos
  function toggleButtonState(formSelector, emailSelector, passwordSelector, buttonSelector) {
    function validate() {
      const email = $(emailSelector).val().trim();
      const password = $(passwordSelector).val().trim();
      $(buttonSelector).prop('disabled', !(email && password));
    }

    $(formSelector).on('input', `${emailSelector}, ${passwordSelector}`, validate);
    validate(); // Validación inicial
  }

  // Aplicar a login y registro
  toggleButtonState('#loginForm', '#loginEmail', '#loginPassword', '#loginForm button[type="submit"]');
  toggleButtonState('#registerForm', '#registerEmail', '#registerPassword', '#registerForm button[type="submit"]');

  // =====================================
  // LOGIN
  // =====================================
  $('#loginForm').submit(function (event) {
    event.preventDefault();

    const email = $('#loginEmail').val().trim();
    const password = $('#loginPassword').val().trim();

    // Limpiamos alertas anteriores
    $('#loginAlert').html('');

    // Validación con usuario de prueba + usuarios registrados en localStorage
    const validEmail = "felipeleiva@correo.com";
    const validPassword = "123456";
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if ((email === validEmail && password === validPassword) || (users[email] && users[email] === password)) {
      showAlert('#loginAlert', "Inicio de sesión exitoso ✅", "success");
      setTimeout(() => {
        window.location.href = "menu.html"; // Redirección
      }, 1500);
    } else {
      showAlert('#loginAlert', "❌ Credenciales incorrectas. Intenta nuevamente.", "danger");
    }
  });

  // =====================================
  // REGISTRO
  // =====================================
  $('#registerForm').submit(function (event) {
    event.preventDefault();

    const email = $('#registerEmail').val().trim();
    const password = $('#registerPassword').val().trim();
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    // Limpiamos alertas anteriores
    $('#registerAlert').html('');

    if (users[email]) {
      showAlert('#registerAlert', "❌ El usuario ya existe", "danger");
      return;
    }

    // Guardamos usuario en localStorage
    users[email] = password;
    localStorage.setItem('users', JSON.stringify(users));

    showAlert('#registerAlert', "Usuario registrado con éxito ✅", "success");

    // Cambiar a sección login automáticamente
    $('#registerSection').hide();
    $('#loginForm').parent().show();
  });

  // =====================================
  // Cambiar entre Login y Registro
  // =====================================
  $('#showRegister').click(function (e) {
    e.preventDefault();
    $('#loginForm').parent().hide();
    $('#registerSection').show();
    $('#loginAlert').html('');
  });

  $('#showLogin').click(function (e) {
    e.preventDefault();
    $('#registerSection').hide();
    $('#loginForm').parent().show();
    $('#registerAlert').html('');
  });
});

