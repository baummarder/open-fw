/* ==========================================================================
   OpenFW – Public GitHub activity integration
   Vanilla JS, no dependencies, no authentication, no secrets.
   Loaded only on updates.html. The page remains usable if requests fail.
   ========================================================================== */
(function () {
  'use strict';

  var API_ROOT = 'https://api.github.com';
  var REPO = 'baummarder/open-fw';
  var REPO_URL = 'https://github.com/' + REPO;
  var TIMEOUT_MS = 8000;

  var statusBox = document.querySelector('[data-github-status]');
  if (!statusBox) {
    return; // Nothing to render on this page.
  }

  var statusText = statusBox.querySelector('[data-github-status-text]');

  function contentFor(name) {
    return document.querySelector('[data-github-content="' + name + '"]');
  }

  function panelFor(name) {
    return document.querySelector('[data-github-panel="' + name + '"]');
  }

  /* ---------- DOM helpers (always use textContent for API data) ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      if (typeof text === 'object' && typeof text.nodeType === 'number') {
        node.appendChild(text);
      } else {
        node.textContent = String(text);
      }
    }
    return node;
  }

  function externalLink(url, label, ariaLabel) {
    // Only allow links to GitHub so untrusted API fields cannot create arbitrary links.
    if (typeof url !== 'string' || url.indexOf('https://github.com/') !== 0) {
      return el('span', 'github-item-title', label);
    }
    var link = el('a', 'inline-link', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (ariaLabel) {
      link.setAttribute('aria-label', ariaLabel);
    }
    return link;
  }

  function formatDate(isoString) {
    if (!isoString) {
      return '';
    }
    var date = new Date(isoString);
    if (isNaN(date.getTime())) {
      return '';
    }
    return date.toISOString().slice(0, 10);
  }

  function timezoneDate(isoString) {
    var text = formatDate(isoString);
    if (!text) {
      return null;
    }
    var time = el('time', 'github-item-date', text);
    time.setAttribute('datetime', text);
    return time;
  }

  function showState(name, message, isError) {
    var container = contentFor(name);
    var panel = panelFor(name);
    if (panel) {
      panel.setAttribute('aria-busy', 'false');
    }
    if (!container) {
      return;
    }
    container.textContent = '';
    var p = el('p', isError ? 'github-state github-state-error' : 'github-state', message);
    container.appendChild(p);
  }

  function showList(name, items, buildItem) {
    var container = contentFor(name);
    var panel = panelFor(name);
    if (panel) {
      panel.setAttribute('aria-busy', 'false');
    }
    if (!container) {
      return;
    }
    container.textContent = '';
    var list = el('ul', 'github-list');
    items.forEach(function (item) {
      list.appendChild(buildItem(item));
    });
    container.appendChild(list);
  }

  function setStatus(message, kind) {
    if (!statusText) {
      return;
    }
    statusText.textContent = message;
    statusBox.classList.remove('is-loading', 'is-ok', 'is-error');
    statusBox.classList.add('is-' + (kind || 'loading'));
  }

  /* ---------- Request handling ---------- */

  function fetchJson(path) {
    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, TIMEOUT_MS);

    return fetch(API_ROOT + path, {
      method: 'GET',
      headers: {
        'Accept': 'application/vnd.github+json'
      },
      signal: controller.signal
    }).then(function (response) {
      clearTimeout(timer);
      if (!response.ok) {
        var remaining = response.headers.get('X-RateLimit-Remaining');
        if (response.status === 403 && remaining === '0') {
          throw new Error('GitHub API rate limit reached. Please try again later.');
        }
        if (response.status === 404) {
          throw new Error('Repository data could not be found.');
        }
        throw new Error('GitHub API responded with HTTP ' + response.status + '.');
      }
      return response.json();
    }).catch(function (error) {
      clearTimeout(timer);
      if (error && error.name === 'AbortError') {
        throw new Error('The GitHub API request timed out.');
      }
      if (error instanceof Error && /^GitHub API/.test(error.message)) {
        throw error;
      }
      throw new Error('Could not reach the GitHub API. Check your network connection.');
    });
  }

  /* ---------- Panel renderers ---------- */

  function renderCommits(data) {
    if (!Array.isArray(data) || data.length === 0) {
      showState('commits', 'No commits could be listed.', false);
      return;
    }
    showList('commits', data.slice(0, 5), function (entry) {
      var item = el('li', 'github-item');
      var title = (entry.commit && entry.commit.message ? entry.commit.message : 'Untitled commit').split('\n')[0];
      item.appendChild(el('div', 'github-item-title', externalLink(
        entry.html_url,
        title,
        'Open commit "' + title + '" on GitHub'
      )));
      var meta = el('div', 'github-item-meta');
      var author = (entry.author && entry.author.login) ||
        (entry.commit && entry.commit.author && entry.commit.author.name) || 'Unknown author';
      meta.appendChild(el('span', '', author));
      var date = timezoneDate(entry.commit && entry.commit.author && entry.commit.author.date);
      if (date) {
        meta.appendChild(el('span', 'github-sep', '\u00b7'));
        meta.appendChild(date);
      }
      item.appendChild(meta);
      return item;
    });
  }

  function renderIssues(data) {
    if (!Array.isArray(data)) {
      showState('issues', 'Issue data is currently unavailable.', true);
      return;
    }
    // GitHub's issues endpoint also returns pull requests; exclude them.
    var issues = data.filter(function (entry) {
      return !entry.pull_request;
    });
    if (issues.length === 0) {
      showState('issues', 'No open issues at this time.', false);
      return;
    }
    showList('issues', issues.slice(0, 5), function (issue) {
      var item = el('li', 'github-item');
      var title = '#' + issue.number + ' ' + (issue.title || 'Untitled issue');
      item.appendChild(el('div', 'github-item-title', externalLink(
        issue.html_url,
        title,
        'Open issue ' + title + ' on GitHub'
      )));
      var meta = el('div', 'github-item-meta');
      if (issue.user && issue.user.login) {
        meta.appendChild(el('span', '', issue.user.login));
      }
      var date = timezoneDate(issue.created_at);
      if (date) {
        if (meta.childNodes.length) {
          meta.appendChild(el('span', 'github-sep', '\u00b7'));
        }
        meta.appendChild(date);
      }
      if (meta.childNodes.length) {
        item.appendChild(meta);
      }
      return item;
    });
  }

  function renderReleases(data) {
    if (!Array.isArray(data)) {
      showState('releases', 'Release data is currently unavailable.', true);
      return;
    }
    if (data.length === 0) {
      showState('releases', 'No releases have been published.', false);
      return;
    }
    showList('releases', data.slice(0, 3), function (release) {
      var item = el('li', 'github-item');
      var label = release.name || release.tag_name || 'Release';
      item.appendChild(el('div', 'github-item-title', externalLink(
        release.html_url,
        label,
        'Open release "' + label + '" on GitHub'
      )));
      var meta = el('div', 'github-item-meta');
      if (release.tag_name) {
        meta.appendChild(el('span', '', release.tag_name));
      }
      var date = timezoneDate(release.published_at);
      if (date) {
        if (meta.childNodes.length) {
          meta.appendChild(el('span', 'github-sep', '\u00b7'));
        }
        meta.appendChild(date);
      }
      if (meta.childNodes.length) {
        item.appendChild(meta);
      }
      return item;
    });
  }

  function renderRepo(data) {
    var container = contentFor('repo');
    var panel = panelFor('repo');
    if (panel) {
      panel.setAttribute('aria-busy', 'false');
    }
    if (!container) {
      return;
    }
    container.textContent = '';
    var link = externalLink(data.html_url || REPO_URL, REPO, 'Open ' + REPO + ' on GitHub');
    link.className = 'github-repo-name inline-link';
    container.appendChild(link);

    if (data.description) {
      container.appendChild(el('p', 'github-repo-desc', data.description));
    }

    var facts = el('dl', 'github-repo-facts');
    function addFact(key, value) {
      if (!value) {
        return;
      }
      var row = el('div', 'github-repo-fact');
      row.appendChild(el('dt', '', key));
      row.appendChild(el('dd', '', value));
      facts.appendChild(row);
    }
    addFact('License', data.license && data.license.spdx_id);
    addFact('Stars', typeof data.stargazers_count === 'number' ? String(data.stargazers_count) : '');
    addFact('Default branch', data.default_branch);
    addFact('Last push', formatDate(data.pushed_at));
    if (facts.childNodes.length) {
      container.appendChild(facts);
    }
  }

  /* ---------- Load all panels independently ---------- */

  setStatus('Loading public GitHub data\u2026', 'loading');
  ['repo', 'commits', 'issues', 'releases'].forEach(function (name) {
    var panel = panelFor(name);
    if (panel) {
      panel.setAttribute('aria-busy', 'true');
    }
  });

  var requests = [
    { name: 'repo', path: '/repos/' + REPO, render: renderRepo },
    { name: 'commits', path: '/repos/' + REPO + '/commits?per_page=5', render: renderCommits },
    { name: 'issues', path: '/repos/' + REPO + '/issues?state=open&per_page=5', render: renderIssues },
    { name: 'releases', path: '/repos/' + REPO + '/releases?per_page=3', render: renderReleases }
  ];

  Promise.allSettled(requests.map(function (req) {
    return fetchJson(req.path).then(function (data) {
      req.render(data);
      return true;
    }).catch(function (error) {
      showState(req.name, error.message, true);
      return false;
    });
  })).then(function (results) {
    var ok = results.filter(function (r) {
      return r.status === 'fulfilled' && r.value === true;
    }).length;
    if (ok === requests.length) {
      setStatus('Public GitHub data loaded successfully.', 'ok');
    } else if (ok > 0) {
      setStatus('Some GitHub data could not be loaded. See the affected panels above.', 'error');
    } else {
      setStatus('GitHub data is currently unavailable. Use the repository link above.', 'error');
    }
  });
})();
