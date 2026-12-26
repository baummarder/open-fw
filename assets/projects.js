/* ==========================================================================
   OpenFW – Centralized project metadata (progressive enhancement)
   Reads projects.json and updates elements marked with data-project /
   data-field. Static HTML remains a complete fallback without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var SOURCE = document.body.getAttribute('data-projects-src') || 'projects.json';
  var STATUS_CLASSES = ['status-dev', 'status-planned', 'status-open'];
  var FALLBACK = {
    license: 'Not specified yet',
    repositoryUrl: 'Not available yet',
    documentation: 'Coming Soon'
  };

  function isSafeHref(url) {
    if (typeof url !== 'string' || !url) {
      return false;
    }
    // Relative paths, the verified OpenFW GitHub organization, or the official
    // Apache-2.0 license text only.
    var isScheme = /^[a-z][a-z0-9+.-]*:/i.test(url);
    var isRelative = !isScheme && url.charAt(0) !== '/' && url.indexOf('//') !== 0;
    return isRelative ||
      url.indexOf('https://github.com/baummarder/') === 0 ||
      url === 'https://www.apache.org/licenses/LICENSE-2.0';
  }

  function valueFor(project, field) {
    if (field === 'repositoryUrl' && !project.repositoryUrl) {
      return FALLBACK.repositoryUrl;
    }
    if (field === 'license' && !project.license) {
      return FALLBACK.license;
    }
    if (field === 'documentation' && !project.documentation) {
      return FALLBACK.documentation;
    }
    return project[field];
  }

  function applyTo(scope, project) {
    // Status badge class and label
    var badge = scope.querySelector('[data-status-badge]');
    if (badge) {
      STATUS_CLASSES.forEach(function (cls) {
        badge.classList.remove(cls);
      });
      if (STATUS_CLASSES.indexOf(project.statusClass) !== -1) {
        badge.classList.add(project.statusClass);
      }
    }

    // Plain text fields
    scope.querySelectorAll('[data-field]').forEach(function (node) {
      var field = node.getAttribute('data-field');
      var value = valueFor(project, field);
      if (value !== undefined && value !== null) {
        node.textContent = String(value);
      }
    });

    // Link hrefs (never inject arbitrary URLs)
    scope.querySelectorAll('[data-link-field]').forEach(function (link) {
      var field = link.getAttribute('data-link-field');
      var url = project[field];
      if (isSafeHref(url)) {
        link.setAttribute('href', url);
        if (url.indexOf('https://github.com/') === 0) {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        }
      }
    });
  }

  fetch(SOURCE, { headers: { 'Accept': 'application/json' } })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Could not load project metadata');
      }
      return response.json();
    })
    .then(function (data) {
      if (!data || !Array.isArray(data.projects)) {
        return;
      }
      data.projects.forEach(function (project) {
        if (!project || !project.id) {
          return;
        }
        document.querySelectorAll('[data-project="' + project.id + '"]').forEach(function (scope) {
          applyTo(scope, project);
        });
      });
    })
    .catch(function () {
      // Keep the static HTML as-is; no visible error or broken content.
    });
})();
