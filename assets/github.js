/* ==========================================================================
   OpenFW – Public GitHub activity integration
   Vanilla JS, no dependencies, no authentication, no secrets.
   Reused by index.html (repository summary + project cards), updates.html
   (detailed panels), and the project pages (per-repository activity).
   Successful responses are cached in localStorage for 15 minutes to avoid
   excessive unauthenticated API requests. All pages work without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var API_ROOT = 'https://api.github.com';
  var REPO = 'baummarder/open-fw';
  var REPO_URL = 'https://github.com/' + REPO;
  var TIMEOUT_MS = 8000;
  var CACHE_TTL_MS = 15 * 60 * 1000;
  var CACHE_PREFIX = 'openfw:github:v1:';

  var updatesView = Boolean(document.querySelector('[data-github-status]'));
  var homeView = Boolean(document.querySelector('[data-github-home]'));

  // Per-repository scopes (project cards and project detail pages).
  var projectScopesByRepo = {};
  var projectRepos = [];
  Array.prototype.forEach.call(document.querySelectorAll('[data-github-project]'), function (scope) {
    var repo = scope.getAttribute('data-github-project');
    if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
      return;
    }
    if (!projectScopesByRepo[repo]) {
      projectScopesByRepo[repo] = [];
      projectRepos.push(repo);
    }
    projectScopesByRepo[repo].push(scope);
  });

  if (!updatesView && !homeView && projectRepos.length === 0) {
    return;
  }

  var ENDPOINTS = {
    repo: '/repos/' + REPO,
    commits: '/repos/' + REPO + '/commits?per_page=5',
    issues: '/repos/' + REPO + '/issues?state=open&per_page=100',
    releases: '/repos/' + REPO + '/releases?per_page=3'
  };

  var inflight = {};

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

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function readableDate(isoString) {
    var text = formatDate(isoString);
    if (!text) {
      return '';
    }
    var parts = text.split('-');
    return parseInt(parts[2], 10) + ' ' + MONTHS[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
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

  function openIssues(issuesData) {
    // GitHub's issues endpoint also returns pull requests; exclude them.
    if (!Array.isArray(issuesData)) {
      return null;
    }
    return issuesData.filter(function (entry) {
      return !entry.pull_request;
    });
  }

  /* ---------- Cached requests ---------- */

  function readCache(key) {
    try {
      var raw = window.localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) {
        return null;
      }
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.ts === 'number') {
        return parsed;
      }
    } catch (error) {
      // Storage may be disabled; continue without caching.
    }
    return null;
  }

  function writeCache(key, data) {
    try {
      window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({
        ts: Date.now(),
        data: data
      }));
    } catch (error) {
      // Ignore quota or privacy errors.
    }
  }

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
      if (error instanceof Error && /^Repository data/.test(error.message)) {
        throw error;
      }
      throw new Error('Could not reach the GitHub API. Check your network connection.');
    });
  }

  function fetchCached(path) {
    var hit = readCache(path);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return Promise.resolve({ data: hit.data, cached: true });
    }
    if (inflight[path]) {
      return inflight[path];
    }
    var request = fetchJson(path).then(function (data) {
      delete inflight[path];
      writeCache(path, data);
      return { data: data };
    }).catch(function (error) {
      delete inflight[path];
      if (hit) {
        return { data: hit.data, stale: true };
      }
      throw error;
    });
    inflight[path] = request;
    return request;
  }

  function loadAll() {
    return Promise.allSettled(Object.keys(ENDPOINTS).map(function (key) {
      return fetchCached(ENDPOINTS[key]).then(function (result) {
        result.key = key;
        return result;
      });
    })).then(function (results) {
      var values = {};
      results.forEach(function (entry, index) {
        var key = Object.keys(ENDPOINTS)[index];
        values[key] = entry.status === 'fulfilled' ? entry.value : { error: entry.reason };
      });
      return values;
    });
  }

  /* ---------- Updates page renderers ---------- */

  function contentFor(name) {
    return document.querySelector('[data-github-content="' + name + '"]');
  }

  function panelFor(name) {
    return document.querySelector('[data-github-panel="' + name + '"]');
  }

  function setStatus(message, kind) {
    var statusBox = document.querySelector('[data-github-status]');
    var statusText = statusBox && statusBox.querySelector('[data-github-status-text]');
    if (!statusText) {
      return;
    }
    statusText.textContent = message;
    statusBox.classList.remove('is-loading', 'is-ok', 'is-error');
    statusBox.classList.add('is-' + (kind || 'loading'));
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

  function renderCommits(result) {
    var data = result.data;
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

  function renderIssues(result) {
    var issues = openIssues(result.data);
    if (issues === null) {
      showState('issues', 'Issue data is currently unavailable.', true);
      return;
    }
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

  function renderReleases(result) {
    var data = result.data;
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

  function renderRepo(result) {
    var data = result.data;
    var container = contentFor('repo');
    var panel = panelFor('repo');
    if (panel) {
      panel.setAttribute('aria-busy', 'false');
    }
    if (!container || !data || typeof data !== 'object') {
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
    addFact('Forks', typeof data.forks_count === 'number' ? String(data.forks_count) : '');
    addFact('Default branch', data.default_branch);
    addFact('Last update', formatDate(data.pushed_at));
    if (facts.childNodes.length) {
      container.appendChild(facts);
    }
  }

  function renderUpdates(values) {
    var mapping = {
      repo: renderRepo,
      commits: renderCommits,
      issues: renderIssues,
      releases: renderReleases
    };
    var ok = 0;
    var stale = false;
    var cached = 0;

    Object.keys(mapping).forEach(function (key) {
      var result = values[key];
      if (result && result.data !== undefined) {
        mapping[key](result);
        ok += 1;
        if (result.stale) {
          stale = true;
        } else if (result.cached) {
          cached += 1;
        }
      } else {
        showState(key, result && result.error ? result.error.message : 'Data is currently unavailable.', true);
      }
    });

    if (ok === 0) {
      setStatus('GitHub data is currently unavailable. Use the repository link above.', 'error');
    } else if (stale) {
      setStatus('Showing cached GitHub data because the API is currently unavailable.', 'error');
    } else if (ok < Object.keys(mapping).length) {
      setStatus('Some GitHub data could not be loaded. See the affected panels above.', 'error');
    } else if (cached === Object.keys(mapping).length) {
      setStatus('Public GitHub data loaded from cache (15-minute cache).', 'ok');
    } else {
      setStatus('Public GitHub data loaded successfully.', 'ok');
    }
  }

  /* ---------- Homepage compact summary ---------- */

  function homeField(name, text) {
    var node = document.querySelector('[data-home-github="' + name + '"]') ||
      document.querySelector('[data-home-github-link="' + name + '"]');
    if (node) {
      node.textContent = String(text);
    }
  }

  function homeLink(name, url, label, ariaLabel) {
    var node = document.querySelector('[data-home-github-link="' + name + '"]');
    if (!node) {
      return;
    }
    node.textContent = '';
    if (typeof url === 'string' && url.indexOf('https://github.com/') === 0) {
      var link = externalLink(url, label, ariaLabel);
      link.className = 'inline-link';
      node.appendChild(link);
    } else {
      node.textContent = label;
    }
  }

  function renderHome(values) {
    var repo = values.repo && values.repo.data;
    var commits = values.commits && values.commits.data;
    var issues = openIssues(values.issues && values.issues.data);
    var releases = values.releases && values.releases.data;

    homeField('stars', repo && typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 'Unavailable');
    homeField('forks', repo && typeof repo.forks_count === 'number' ? repo.forks_count : 'Unavailable');
    homeField('issues', issues === null ? 'Unavailable' : (issues.length === 100 ? '100+' : issues.length));
    homeField('updated', formatDate(repo && repo.pushed_at) || 'Unavailable');

    if (Array.isArray(commits) && commits.length > 0) {
      var latest = commits[0];
      var message = (latest.commit && latest.commit.message ? latest.commit.message : 'Untitled commit').split('\n')[0];
      homeLink('commit', latest.html_url, message, 'Open latest commit on GitHub');
    } else {
      homeField('commit', 'No commits could be listed.');
    }

    if (Array.isArray(releases)) {
      if (releases.length > 0) {
        var release = releases[0];
        var label = release.name || release.tag_name || 'Release';
        homeLink('release', release.html_url, label, 'Open latest release on GitHub');
      } else {
        homeField('release', 'No releases published');
      }
    } else {
      homeField('release', 'Unavailable');
    }

    var statusText = document.querySelector('[data-home-github-status]');
    var stale = Object.keys(values).some(function (key) {
      return values[key] && values[key].stale;
    });
    var okCount = Object.keys(values).filter(function (key) {
      return values[key] && values[key].data !== undefined;
    }).length;
    if (statusText) {
      if (okCount === 0) {
        statusText.textContent = 'GitHub data is currently unavailable. The repository link remains accessible.';
        statusText.classList.add('is-error');
      } else if (stale) {
        statusText.textContent = 'Showing cached GitHub data (API currently unavailable).';
        statusText.classList.add('is-error');
      } else if (okCount < Object.keys(values).length) {
        statusText.textContent = 'Some GitHub data could not be loaded.';
        statusText.classList.add('is-error');
      } else {
        statusText.textContent = 'Live public data from api.github.com (cached for 15 minutes).';
      }
    }
  }

  /* ---------- Project repositories (cards and detail pages) ---------- */

  function loadProject(repo, wantReadme) {
    var prefix = '/repos/' + repo;
    var paths = [
      prefix,
      prefix + '/commits?per_page=1',
      prefix + '/issues?state=open&per_page=100',
      prefix + '/releases?per_page=1'
    ];
    var keys = ['repo', 'commits', 'issues', 'releases'];
    if (wantReadme) {
      paths.push(prefix + '/readme');
      keys.push('readme');
    }
    return Promise.allSettled(paths.map(function (path) {
      return fetchCached(path);
    })).then(function (results) {
      var values = {};
      results.forEach(function (entry, index) {
        values[keys[index]] = entry.status === 'fulfilled' ? entry.value : { error: entry.reason };
      });
      return values;
    });
  }

  function renderProject(scope, values) {
    var repo = values.repo && values.repo.data ? values.repo.data : null;

    function fieldNodes(name) {
      return Array.prototype.slice.call(scope.querySelectorAll('[data-github-field="' + name + '"]'));
    }

    function setText(name, text) {
      fieldNodes(name).forEach(function (node) {
        node.textContent = String(text);
      });
    }

    function count(value) {
      return typeof value === 'number' ? String(value) : 'Unavailable';
    }

    setText('stars', repo ? count(repo.stargazers_count) : 'Unavailable');
    setText('forks', repo ? count(repo.forks_count) : 'Unavailable');
    var issues = openIssues(values.issues && values.issues.data);
    setText('issues', issues === null ? 'Unavailable' : (issues.length === 100 ? '100+' : String(issues.length)));
    setText('language', repo ? (repo.language || 'Not specified') : 'Unavailable');
    setText('license', repo ? ((repo.license && repo.license.spdx_id) || 'Not specified') : 'Unavailable');

    fieldNodes('updated').forEach(function (node) {
      var iso = repo ? repo.pushed_at : null;
      if (iso && formatDate(iso)) {
        node.setAttribute('datetime', formatDate(iso));
        node.textContent = readableDate(iso);
      } else {
        node.textContent = 'Unavailable';
      }
    });

    fieldNodes('commit').forEach(function (node) {
      var commits = values.commits && values.commits.data;
      if (Array.isArray(commits) && commits.length > 0) {
        var latest = commits[0];
        var message = (latest.commit && latest.commit.message ? latest.commit.message : 'Untitled commit').split('\n')[0];
        node.textContent = '';
        node.appendChild(externalLink(latest.html_url, message, 'Open latest commit on GitHub'));
        var when = latest.commit && latest.commit.author && latest.commit.author.date;
        if (when && readableDate(when)) {
          node.appendChild(document.createTextNode(' \u00b7 ' + readableDate(when)));
        }
      } else if (values.commits && values.commits.error) {
        node.textContent = 'Unavailable';
      } else {
        node.textContent = 'No commits could be listed.';
      }
    });

    fieldNodes('release').forEach(function (node) {
      var releases = values.releases && values.releases.data;
      if (Array.isArray(releases) && releases.length > 0) {
        var release = releases[0];
        var label = release.name || release.tag_name || 'Release';
        node.textContent = '';
        node.appendChild(externalLink(release.html_url, label, 'Open latest release on GitHub'));
        var when = release.published_at;
        if (when && readableDate(when)) {
          var time = document.createElement('time');
          time.setAttribute('datetime', formatDate(when));
          time.textContent = readableDate(when);
          node.appendChild(document.createTextNode(' \u00b7 '));
          node.appendChild(time);
        }
      } else if (Array.isArray(releases)) {
        node.textContent = 'No releases published yet.';
      } else {
        node.textContent = 'Unavailable';
      }
    });

    fieldNodes('readme').forEach(function (node) {
      var readme = values.readme;
      if (readme && readme.data && readme.data.html_url) {
        node.textContent = '';
        node.appendChild(externalLink(readme.data.html_url, 'README on GitHub', 'Open the repository README on GitHub'));
      } else if (readme && readme.error && /could not be found/i.test(readme.error.message || '')) {
        node.textContent = 'No README found in repository.';
      } else {
        node.textContent = 'Unavailable';
      }
    });

    var statusNode = scope.querySelector('[data-github-project-status]');
    if (statusNode) {
      var mainKeys = ['repo', 'commits', 'issues', 'releases'];
      var okCount = mainKeys.filter(function (key) {
        return values[key] && values[key].data !== undefined;
      }).length;
      var stale = mainKeys.some(function (key) {
        return values[key] && values[key].stale;
      });
      if (okCount === 0) {
        statusNode.textContent = 'GitHub data is currently unavailable. The repository links remain accessible.';
        statusNode.classList.add('github-state-error');
      } else if (stale) {
        statusNode.textContent = 'Showing cached GitHub data because the API is currently unavailable.';
        statusNode.classList.add('github-state-error');
      } else if (okCount < mainKeys.length) {
        statusNode.textContent = 'Some GitHub data could not be loaded.';
        statusNode.classList.add('github-state-error');
      } else {
        statusNode.textContent = 'Live public GitHub data from api.github.com (cached for 15 minutes).';
      }
    }
  }

  /* ---------- Start ---------- */

  if (updatesView) {
    setStatus('Loading public GitHub data\u2026', 'loading');
    ['repo', 'commits', 'issues', 'releases'].forEach(function (key) {
      var panel = panelFor(key);
      if (panel) {
        panel.setAttribute('aria-busy', 'true');
      }
    });
  }

  if (updatesView || homeView) {
    loadAll().then(function (values) {
      if (updatesView) {
        renderUpdates(values);
      }
      if (homeView) {
        renderHome(values);
      }
    });
  }

  projectRepos.forEach(function (repo) {
    var scopes = projectScopesByRepo[repo];
    var wantReadme = scopes.some(function (scope) {
      return Boolean(scope.querySelector('[data-github-field="readme"]'));
    });
    loadProject(repo, wantReadme).then(function (values) {
      scopes.forEach(function (scope) {
        renderProject(scope, values);
      });
    });
  });
})();
