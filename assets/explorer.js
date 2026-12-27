/* ==========================================================================
   OpenFW – Project Explorer filtering
   Progressive enhancement: the controls stay hidden without JavaScript and
   every project card remains visible. Filters search the cards' name,
   description, category, and status (synced from projects.json).
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('[data-explorer]');
  if (!form) {
    return;
  }

  var searchInput = form.querySelector('[data-explorer-search]');
  var categorySelect = form.querySelector('[data-explorer-category]');
  var statusSelect = form.querySelector('[data-explorer-status-select]');
  var clearButton = form.querySelector('[data-explorer-clear]');
  var statusText = document.querySelector('[data-explorer-status]');
  var emptyState = document.querySelector('[data-explorer-empty]');
  var grid = document.querySelector('.projects-grid');
  if (!searchInput || !categorySelect || !statusSelect || !grid) {
    return;
  }

  var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-project]'));
  var mutedCard = grid.querySelector('.project-card-muted');
  if (cards.length === 0) {
    return;
  }

  form.hidden = false;

  function normalize(text) {
    return (text || '').toLowerCase();
  }

  function update() {
    var query = normalize(searchInput.value.trim());
    var category = categorySelect.value;
    var status = statusSelect.value;
    var hasFilters = Boolean(query || category || status);
    var visible = 0;

    cards.forEach(function (card) {
      var matchesCategory = !category || card.getAttribute('data-category') === category;
      var matchesStatus = !status || card.getAttribute('data-status') === status;
      var matchesSearch = !query || normalize(card.textContent).indexOf(query) !== -1;
      var show = matchesCategory && matchesStatus && matchesSearch;
      card.hidden = !show;
      if (show) {
        visible += 1;
      }
    });

    if (mutedCard) {
      mutedCard.hidden = hasFilters;
    }

    if (emptyState) {
      emptyState.hidden = visible !== 0;
    }

    if (statusText) {
      statusText.textContent = hasFilters
        ? 'Showing ' + visible + ' of ' + cards.length + ' projects.'
        : '';
    }

    if (clearButton) {
      clearButton.hidden = !hasFilters;
    }
  }

  searchInput.addEventListener('input', update);
  categorySelect.addEventListener('change', update);
  statusSelect.addEventListener('change', update);

  if (clearButton) {
    clearButton.addEventListener('click', function () {
      searchInput.value = '';
      categorySelect.value = '';
      statusSelect.value = '';
      update();
      searchInput.focus();
    });
  }
})();
