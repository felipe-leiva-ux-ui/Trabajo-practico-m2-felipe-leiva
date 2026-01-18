$(document).ready(function () {
  const $addContactBtn = $('.btn-primary:contains("Agregar nuevo contacto")');
  const $newContactForm = $('#newContactForm');
  const $contactList = $('.list-group');
  const $sendMoneyBtn = $('#sendMoneyBtn');
  const $sendAmountInput = $('#sendAmount');
  const $amountContainer = $('#amountContainer');
  const $currentBalanceDisplay = $('#currentBalance');

  // Crear contenedor para alertas generales
  const $alertContainer = $('<div></div>');
  $('.container').prepend($alertContainer);

  // Función para mostrar saldo actual
  function updateBalanceDisplay() {
    const balance = parseFloat(localStorage.getItem('balance')) || 0;
    $currentBalanceDisplay.text(`$${balance.toLocaleString('es-CL')}`);
  }
  updateBalanceDisplay();

  // Funcionalidad de búsqueda en la agenda
  $('#searchContact').closest('form').on('submit', function (e) {
    e.preventDefault(); // Evita recargar la página

    const searchTerm = $('#searchContact').val().trim().toLowerCase();

    // Si no hay término, mostramos todos los contactos
    if (!searchTerm) {
      $contactList.find('.list-group-item').show();
      return;
    }

    // Filtrar contactos por nombre o alias
    $contactList.find('.list-group-item').each(function () {
      const name = $(this).find('h5').text().toLowerCase();
      const aliasText = $(this).find('p').text().toLowerCase();

      if (name.includes(searchTerm) || aliasText.includes(searchTerm)) {
        $(this).show();
      } else {
        $(this).hide();
      }
    });
  });

  // Función para aplicar selección visual
  function setupContactSelection() {
    $contactList
      .find('.list-group-item')
      .off('click')
      .on('click', function (e) {
        e.preventDefault();

        // Quitar selección previa
        $contactList.find('.list-group-item').removeClass('selected-contact');
        $contactList.find('.check-icon').remove();

        // Marcar el contacto actual
        $(this).addClass('selected-contact');
        const $checkIcon = $('<i class="fa-solid fa-check check-icon"></i>').css({
          position: 'absolute',
          top: '8px',
          right: '12px',
          color: '#0d6efd',
          fontSize: '1.2rem',
        });
        $(this).append($checkIcon);

        // Aquí se habilita el botón "Enviar dinero"
        $sendMoneyBtn.prop('disabled', false);

        // Mostrar el campo de monto
        $amountContainer.show();
      });
  }

  setupContactSelection();

  // Formatear monto mientras se escribe
  $sendAmountInput.on('input', function () {
    let value = $(this).val().replace(/\D/g, '');
    if (value) {
      $(this).val(parseInt(value, 10).toLocaleString('es-CL'));
    } else {
      $(this).val('');
    }
  });


  // ---------------nuevo contacto----------------------------------

  // Abrir modal al hacer clic en "Agregar nuevo contacto"
  $addContactBtn.on('click', function (e) {
    e.preventDefault();
    $('#newContactModal').modal('show');
  });

  // Guardar nuevo contacto
  $newContactForm.on('submit', function (e) {
    e.preventDefault();

    const name = $('#contactName').val().trim();
    const rut = $('#contactRUT').val().trim();
    const alias = $('#contactAlias').val().trim();
    const bank = $('#contactBank').val().trim();

    if (!name || !rut || !alias || !bank) {
      showAlert('❌ Todos los campos son obligatorios.', 'danger', 'modal');
      return;
    }

    const rutRegex = /^\d{1,2}\.\d{3}\.\d{3}-[0-9kK]$/;
    if (!rutRegex.test(rut)) {
      showAlert('❌ El RUT debe tener el formato correcto (ej: 12.345.678-9).', 'danger', 'modal');
      return;
    }

    const $newContact = $(`
      <a href="#" class="list-group-item list-group-item-action">
        <div class="d-flex w-100 justify-content-between">
          <h5 class="mb-1">${name}</h5>
        </div>
        <p class="mb-1">${rut} - Alias: ${alias}</p>
        <small>${bank}</small>
      </a>
    `);

    $contactList.append($newContact);
    setupContactSelection();

    $('#newContactModal').modal('hide');
    showAlert(`✅ Contacto "${name}" agregado correctamente.`, 'success');
    $newContactForm[0].reset();
  });

  /* ------------ Modal de confirmacion de Envio ---------------- */

  // Procesar transferencia con modal de confirmación
  $sendMoneyBtn.on('click', function (e) {
    e.preventDefault();

    const amount = parseFloat($sendAmountInput.val().replace(/\./g, ''));
    if (isNaN(amount) || amount <= 0) {
      showAlert('❌ Ingrese un monto válido para transferir.', 'danger');
      return;
    }

    const $selectedContact = $('.selected-contact');
    if ($selectedContact.length === 0) {
      showAlert('❌ Seleccione un contacto antes de transferir.', 'danger');
      return;
    }

    const contactName = $selectedContact.find('h5').text() || 'Contacto';
    // Mostrar modal
    $('#confirmModal').modal('show');
    
    // Mensaje dinámico dentro del modal
    $('#confirmMessage').html(`
      <p>Se enviará <strong>$${amount.toLocaleString(
        'es-CL'
      )}</strong> a <strong>${contactName}</strong></p>
      <p class="mt-2">¿Desea continuar con la operación?</p>`);


    // Botón "Enviar" dentro del modal
    $('#confirmTransferBtn')
      .off('click')
      .on('click', function () {
        let currentBalance = parseFloat(localStorage.getItem('balance')) || 0;
        if (amount > currentBalance) {
          showAlert('❌ Saldo insuficiente para realizar la transferencia.', 'danger');
          $('#confirmModal').modal('hide');
          return;
        }

        currentBalance -= amount;
        localStorage.setItem('balance', currentBalance);

        const transaction = {
          contact: contactName,
          type: "transferencia",
          amount: amount.toString(),
          date: new Date().toLocaleString('es-CL'),
        };
        
        let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        transactions.unshift(transaction);
        localStorage.setItem('transactions', JSON.stringify(transactions));

        showAlert(
          `✅ Transferencia de $${amount.toLocaleString(
            'es-CL'
          )} realizada a ${contactName}. Nuevo saldo: $${currentBalance.toLocaleString('es-CL')}`,
          'success'
        );

        $sendAmountInput.val('');
        $amountContainer.hide();
        amountVisible = false;
        updateBalanceDisplay();

        $('#confirmModal').modal('hide');
      });
  });


  // Función para mostrar alertas Bootstrap
  function showAlert(message, type, target = 'main') {
    const alertHTML = `
    <div class="alert alert-${type} alert-dismissible fade show mt-3" role="alert">
      ${message}
      <button type="button" class="close" data-dismiss="alert" aria-label="Close">
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  `;

    if (target === 'modal') {
      $('#modalAlertContainer').html(alertHTML);
    } else {
      $alertContainer.html(alertHTML);
    }
  }

});
