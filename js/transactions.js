$(document).ready(function() {
  const $transactionsList = $('#transactionsList');
  const $filterType = $('#filterType');
  let transactionsPerPage = 2; // inicialmente mostramos 2
  let currentPage = 1;
  const maxPerPage = 10; // límite al hacer clic "ver más"

  const transactions = JSON.parse(localStorage.getItem('transactions')) || [];

  function getTipoTransaccion(tipo) {
    switch(tipo) {
      case 'compra': return 'Compra';
      case 'deposito': return 'Depósito';
      case 'transferencia': return 'Transferencia enviada';
      default: return 'Desconocido';
    }
  }

  function renderTransactions(page = 1, filtro = 'default') {
    $transactionsList.empty();

    // Filtrar según tipo
    let filtered;
    if (filtro === 'default') {
      filtered = transactions; // mostrar todo
    } else {
      filtered = transactions.filter(tx => filtro === 'all' || tx.type === filtro);
    }

    if (filtered.length === 0) {
      $transactionsList.append(
        $('<li>').addClass('list-group-item text-muted').text('No hay movimientos registrados aún.')
      );
      $('#paginationContainer').empty();
      return;
    }

    const totalTransactions = filtered.length;
    const totalPages = Math.ceil(totalTransactions / transactionsPerPage);

    const start = (page - 1) * transactionsPerPage;
    const end = Math.min(start + transactionsPerPage, totalTransactions);

    const visibleTransactions = filtered.slice(start, end);

    visibleTransactions.forEach(tx => {
      const $li = $('<li>').addClass('list-group-item');
      const $content = $(`
        <div class="d-flex flex-column">
          <strong>${tx.contact}</strong>
          <small class="text-muted">${tx.date}</small>
          <span class="fw-bold text-success">$${tx.amount.toLocaleString('es-CL')}</span>
          <small class="text-muted">Tipo: ${getTipoTransaccion(tx.type)}</small>
        </div>
      `);
      $li.append($content);
      $transactionsList.append($li);
    });

    // Renderizar paginador dentro de la función, solo si hay más de maxPerPage transacciones
    renderPaginator(totalPages, page, totalTransactions);
  }

  function renderPaginator(totalPages, activePage, totalTransactions) {
    const $pagination = $('#paginationContainer');
    $pagination.empty();

    // Mostrar paginador solo si hay más de maxPerPage transacciones
    if (totalTransactions <= maxPerPage) return;

    for (let i = 1; i <= totalPages; i++) {
      const $pageBtn = $(`<button class="btn btn-sm btn-outline-primary mx-1">${i}</button>`);
      if (i === activePage) $pageBtn.addClass('active');

      $pageBtn.on('click', () => {
        currentPage = i;
        renderTransactions(currentPage, $filterType.val());
      });

      $pagination.append($pageBtn);
    }
  }

  // Botón "Ver más"
  $('#viewAllBtn').on('click', () => {
    transactionsPerPage = Math.min(maxPerPage, transactions.length); // mostrar hasta 10
    currentPage = 1;
    renderTransactions(currentPage, $filterType.val());
    $('#viewAllBtn').hide();
  });

  // Filtrar según select
  $filterType.on('change', function() {
    currentPage = 1;
    const selected = $(this).val();
    renderTransactions(currentPage, selected);
  });

  // Mostrar inicial
  renderTransactions(currentPage);
});
