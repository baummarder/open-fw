/* ==========================================================================
   OpenFW – Documentation search
   Progressive enhancement: the search control is hidden unless JavaScript
   runs, so the full documentation index remains usable without it.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('[data-docs-search]');
  var content = document.querySelector('.docs-content');
  if (!form || !content) {
    return;
  }

  var input = form.querySelector('input[type="search"]');
  var status = document.querySelector('[data-docs-search-status]');
  var empty = document.querySelector('[data-docs-search-empty]');
  var sections = Array.prototype.slice.call(content.querySelectorAll('.docs-section'));
  if (!input) {
    return;
  }

  form.hidden = false;

  function normalize(text) {
    return (text || '').toLowerCase().trim();
  }

  function searchableText(item) {
    var link = item.querySelector('a');
    return normalize(item.textContent + ' ' + (link ? link.getAttribute('href') : ''));
  }

  function update() {
    var query = normalize(input.value);
    var visibleCount = 0;

    sections.forEach(function (section) {
      var heading = section.querySelector('.guide-section-title');
      var sectionMatches = Boolean(query && heading && normalize(heading.textContent).indexOf(query) !== -1);
      var shownInSection = 0;

      section.querySelectorAll('.doc-item').forEach(function (item) {
        var matches = !query || sectionMatches || searchableText(item).indexOf(query) !== -1;
        item.hidden = !matches;
        if (matches) {
          shownInSection += 1;
          visibleCount += 1;
        }
      });

      section.hidden = Boolean(query && shownInSection === 0);
    });

    if (empty) {
      empty.hidden = !(query && visibleCount === 0);
    }
    if (status) {
      status.textContent = query
        ? visibleCount + ' documentation ' + (visibleCount === 1 ? 'entry' : 'entries') + ' shown.'
        : '';
    }
  }

  input.addEventListener('input', update);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
  });
})();
