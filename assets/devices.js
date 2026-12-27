/* ==========================================================================
   OpenFW – Device Database search & filtering
   Progressive enhancement: controls stay hidden without JavaScript and all
   device cards remain visible. Filters match manufacturer/model text,
   device category, research status, and manufacturer.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('[data-device-search-form]');
  if (!form) {
    return;
  }

  var input = form.querySelector('[data-device-query]');
  var categorySelect = form.querySelector('[data-device-category]');
  var statusSelect = form.querySelector('[data-device-status]');
  var manufacturerSelect = form.querySelector('[data-device-manufacturer]');
  var clearButton = form.querySelector('[data-device-clear]');
  var status = document.querySelector('[data-device-status-text]');
  var empty = document.querySelector('[data-device-empty]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-device]'));
  if (!input || !categorySelect || !statusSelect || !manufacturerSelect || cards.length === 0) {
    return;
  }

  form.hidden = false;

  function normalize(text) {
    return (text || '').toLowerCase();
  }

  function update() {
    var query = normalize(input.value.trim());
    var category = categorySelect.value;
    var researchStatus = statusSelect.value;
    var manufacturer = manufacturerSelect.value;
    var hasFilters = Boolean(query || category || researchStatus || manufacturer);
    var visible = 0;

    cards.forEach(function (card) {
      var matchesCategory = !category || card.getAttribute('data-category') === category;
      var matchesStatus = !researchStatus || card.getAttribute('data-status') === researchStatus;
      var matchesManufacturer = !manufacturer || card.getAttribute('data-manufacturer') === manufacturer;
      var matchesQuery = !query || normalize(card.textContent).indexOf(query) !== -1;
      var show = matchesCategory && matchesStatus && matchesManufacturer && matchesQuery;
      card.hidden = !show;
      if (show) {
        visible += 1;
      }
    });

    if (empty) {
      empty.hidden = visible !== 0;
    }
    if (status) {
      status.textContent = hasFilters
        ? 'Showing ' + visible + ' of ' + cards.length + ' devices.'
        : '';
    }
    if (clearButton) {
      clearButton.hidden = !hasFilters;
    }
  }

  input.addEventListener('input', update);
  categorySelect.addEventListener('change', update);
  statusSelect.addEventListener('change', update);
  manufacturerSelect.addEventListener('change', update);

  if (clearButton) {
    clearButton.addEventListener('click', function () {
      input.value = '';
      categorySelect.value = '';
      statusSelect.value = '';
      manufacturerSelect.value = '';
      update();
      input.focus();
    });
  }
})();
