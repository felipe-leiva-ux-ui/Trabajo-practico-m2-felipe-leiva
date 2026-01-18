$(document).ready(function () {
  // Creamos contenedor de alertas y lo insertamos al inicio
  const $alertContainer = $('<div></div>');
  $('.container').prepend($alertContainer);

  // Mostrar saldo actual desde localStorage
  let currentBalance = parseFloat(localStorage.getItem("balance")) || 0;
  $('#balanceDisplay').text(`$${currentBalance.toLocaleString("es-CL")}`);

  // Función para mostrar alerta y redirigir
  function handleRedirect($button, message, url) {
    $button.on("click", function (event) {
      event.preventDefault(); // Evita redirección inmediata

      // Limpia alertas anteriores
      $alertContainer.html("");

      // Crea alerta Bootstrap
      const alert = `
        <div class="alert alert-info alert-dismissible fade show mt-3" role="alert">
          ${message}
        </div>
      `;
      $alertContainer.append(alert);

      // Redirige después de 1.5 segundos
      setTimeout(() => {
        window.location.href = url;
      }, 1500);
    });
  }

  // Asignamos eventos a cada botón con jQuery
  handleRedirect($('a[href="deposit.html"]'), "Redirigiendo a Depositar...", "deposit.html");
  handleRedirect($('a[href="sendmoney.html"]'), "Redirigiendo a Enviar Dinero...", "sendmoney.html");
  handleRedirect($('a[href="transactions.html"]'), "Redirigiendo a Últimos Movimientos...", "transactions.html");
});
