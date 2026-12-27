/* ==========================================================================
   OpenFW – Centralized project metadata (progressive enhancement)
   Reads projects.json and updates elements marked with data-project /
   data-field. Static HTML remains a complete fallback without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var SOURCE = document.body.getAttribute('data-projects-src') || 'projects.json';
  var STATUS_CLASSES = ['status-dev', 'status-planned', 'status-open', 'status-progress'];
  var ROADMAP_CLASSES = {
    'Planned': 'status-planned',
    'Research': 'status-dev',
    'In Progress': 'status-progress',
    'Completed': 'status-dev',
    'On Hold': 'status-open'
  };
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
    if (field === 'repositoryUrl' && project.repositoryUrl && project.repository) {
      // Show the short owner/name form as text; the href stays the full URL.
      return project.repository;
    }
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

    // Explorer filter attributes on project cards
    if (scope.hasAttribute('data-project')) {
      if (project.category) {
        scope.setAttribute('data-category', project.category);
      }
      if (project.status) {
        scope.setAttribute('data-status', project.status);
      }
    }

    // Roadmap (OpenFW-managed metadata from projects.json)
    var roadmapList = scope.querySelector('[data-roadmap-list]');
    if (roadmapList && Array.isArray(project.roadmap)) {
      roadmapList.textContent = '';
      project.roadmap.forEach(function (item) {
        if (!item || !item.title) {
          return;
        }
        var entry = document.createElement('li');
        entry.className = 'roadmap-item';
        var title = document.createElement('span');
        title.className = 'roadmap-item-title';
        title.textContent = String(item.title);
        var badge = document.createElement('span');
        badge.className = 'status-badge ' + (ROADMAP_CLASSES[item.status] || 'status-open');
        var dot = document.createElement('span');
        dot.className = 'status-dot';
        dot.setAttribute('aria-hidden', 'true');
        badge.appendChild(dot);
        badge.appendChild(document.createTextNode(String(item.status || '')));
        entry.appendChild(title);
        entry.appendChild(badge);
        roadmapList.appendChild(entry);
      });
    }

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
