/* ==========================================================================
   OpenFW – Knowledge Base search & category filtering
   Progressive enhancement: controls stay hidden without JavaScript and all
   articles remain visible. Also collapses the on-this-page sidebar on
   narrow screens (it ships open in the HTML, as on docs.html).
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('[data-kb-search]');
  var content = document.querySelector('.docs-content');
  if (!form || !content) {
    return;
  }

  var input = form.querySelector('[data-kb-query]');
  var categorySelect = form.querySelector('[data-kb-category]');
  var clearButton = form.querySelector('[data-kb-clear]');
  var status = document.querySelector('[data-kb-status]');
  var empty = document.querySelector('[data-kb-empty]');
  var articles = Array.prototype.slice.call(content.querySelectorAll('[data-article]'));
  var sections = Array.prototype.slice.call(content.querySelectorAll('[data-kb-section]'));
  var curated = Array.prototype.slice.call(content.querySelectorAll('[data-kb-curated]'));
  if (!input || !categorySelect || articles.length === 0) {
    return;
  }

  form.hidden = false;

  function normalize(text) {
    return (text || '').toLowerCase();
  }

  function update() {
    var query = normalize(input.value.trim());
    var category = categorySelect.value;
    var hasFilters = Boolean(query || category);
    var visible = 0;

    articles.forEach(function (article) {
      var matchesCategory = !category || article.getAttribute('data-category') === category;
      var haystack = normalize(article.textContent + ' ' + (article.getAttribute('data-tags') || ''));
      var matchesQuery = !query || haystack.indexOf(query) !== -1;
      var show = matchesCategory && matchesQuery;
      article.hidden = !show;
      if (show) {
        visible += 1;
      }
    });

    sections.forEach(function (section) {
      var anyVisible = section.querySelectorAll('[data-article]').length > 0 &&
        Array.prototype.some.call(section.querySelectorAll('[data-article]'), function (a) {
          return !a.hidden;
        });
      section.hidden = hasFilters && !anyVisible;
    });

    curated.forEach(function (section) {
      section.hidden = hasFilters;
    });

    if (empty) {
      empty.hidden = visible !== 0;
    }
    if (status) {
      status.textContent = hasFilters
        ? 'Showing ' + visible + ' of ' + articles.length + ' articles.'
        : '';
    }
    if (clearButton) {
      clearButton.hidden = !hasFilters;
    }
  }

  input.addEventListener('input', update);
  categorySelect.addEventListener('change', update);

  if (clearButton) {
    clearButton.addEventListener('click', function () {
      input.value = '';
      categorySelect.value = '';
      update();
      input.focus();
    });
  }

  /* Collapse the on-this-page sidebar on narrow screens (ships open). */
  var sidebarDetails = document.querySelector('.docs-sidebar-details');
  if (sidebarDetails && window.matchMedia('(max-width: 900px)').matches) {
    sidebarDetails.open = false;
  }
})();
