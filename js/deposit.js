$(document).ready(function () {
  const $form = $('#depositForm');
  const $depositInput = $('#depositAmount');
  const $balanceDisplay = $('#balanceDisplay');

  // Saldo inicial
  let currentBalance = BigInt(localStorage.getItem("balance") || "0");
  $balanceDisplay.text(`$${formatWithThousands(currentBalance)}`);

  // Contenedor de alertas
  const $alertContainer = $('<div></div>');
  $form.prepend($alertContainer);

  // Valor interno sin formato
  let rawValue = "";

  // Función de formateo para mostrar con puntos de miles
  function formatWithThousands(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // Input dinámico: formatear mientras escribe
  $depositInput.on("input", function () {
    let digits = $(this).val().replace(/\D/g, "");
    rawValue = digits;
    if (digits) {
      $(this).val(formatWithThousands(digits));
    } else {
      $(this).val("");
    }
  });

  // Manejo del submit
  $form.on("submit", function (e) {
    e.preventDefault();

    if (!rawValue || BigInt(rawValue) <= 0n) {
      showAlert("❌ Ingrese un monto válido para depositar.", "danger");
      return;
    }

    const amount = BigInt(rawValue);

    // Actualizar saldo
    currentBalance += amount;
    localStorage.setItem("balance", currentBalance.toString());

    // Registrar transacción como "Depósito"
    const transaction = {
      contact: "Cuenta Alke Wallet",
      type: "deposito",
      amount: amount.toString(),
      date: new Date().toLocaleString("es-CL")
    };
    const transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
    transactions.unshift(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));

    // Mostrar saldo actualizado
    $balanceDisplay.text(`$${formatWithThousands(currentBalance)}`);

    // Alerta de éxito
    showAlert(
      `✅ Depósito realizado: $${formatWithThousands(amount)}. Nuevo saldo: $${formatWithThousands(currentBalance)}`,
      "success"
    );

    // Limpiar input
    rawValue = "";
    $depositInput.val("");

    // Redirigir tras 2s
    setTimeout(() => {
      window.location.href = "menu.html";
    }, 2000);
  });

  // Función de alertas
  function showAlert(message, type) {
    $alertContainer.html(`
      <div class="alert alert-${type} alert-dismissible fade show mt-3" role="alert">
        ${message}
      </div>`);
  }
});
