// Holt die Releases von GitHub und füllt die Downloads (Seite downloads.html) und die Versionsangabe (data-latest).
(function () {
  var REPO = 'dtnprt/OpenHolidayIsland';
  var API = 'https://api.github.com/repos/' + REPO + '/releases?per_page=10';

  // Reihenfolge und Beschriftung der Pakete; jede Datei zählt nur einmal
  var KINDS = [
    [/-win-x64-setup\.exe$/i, 'Windows – Installer', 'Windows 10 und 11, ohne Administratorrechte. Empfohlen.'],
    [/-win-x64\.zip$/i, 'Windows – ZIP', 'Zum Entpacken, ohne Installation.'],
    [/-linux-x64\.tar\.gz$/i, 'Linux (x64)', 'Entpacken und OpenHolidayIsland starten.'],
    [/-linux-arm64\.tar\.gz$/i, 'Linux (ARM64)', 'Für ARM-Rechner, nicht erprobt.'],
    [/-osx-arm64\.tar\.gz$/i, 'macOS (Apple Silicon)', 'Nicht erprobt.'],
    [/^SHA256SUMS$/i, 'Prüfsummen (SHA-256)', 'Zum Prüfen der Pakete.']
  ];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function date(s) { return new Date(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); }

  function render(releases) {
    var box = document.getElementById('releases');
    if (!box) { return; }
    if (!releases.length) {
      box.innerHTML = '<div class="rel empty"><h3>Noch kein Release</h3><p>Es gibt noch keine fertigen Pakete. Bis dahin lässt sich das Spiel ' +
        '<a href="anleitung.html#bauen">aus dem Quelltext bauen</a>.</p></div>';
      return;
    }
    var latest = releases.filter(function (r) { return !r.prerelease; })[0];
    box.innerHTML = releases.map(function (r) {
      var rows = KINDS.map(function (k) {
        var a = (r.assets || []).filter(function (x) { return k[0].test(x.name); })[0];
        return a ? '<div class="dl"><div class="what">' + esc(k[1]) + '<small>' + esc(k[2]) + ' · ' + esc(a.name) + ' · ' + size(a.size) + '</small></div>' +
          '<a class="btn' + (k[0].test('-win-x64-setup.exe') ? ' primary' : '') + '" href="' + esc(a.browser_download_url) + '">Herunterladen</a></div>' : '';
      }).join('');
      var tag = (r === latest ? '<span class="tag latest">aktuell</span>' : '') + (r.prerelease ? '<span class="tag">Vorabversion</span>' : '');
      return '<div class="rel"><h3>' + esc(r.name || r.tag_name) + tag + '</h3><div class="meta">' + date(r.published_at) +
        ' · <a href="' + esc(r.html_url) + '">Versionshinweise auf GitHub</a></div>' + (rows || '<p>Keine Pakete angehängt.</p>') + '</div>';
    }).join('');
  }

  function stamp(releases) {
    var latest = releases.filter(function (r) { return !r.prerelease; })[0] || releases[0];
    document.querySelectorAll('[data-latest]').forEach(function (el) {
      if (latest) { el.textContent = latest.tag_name.replace(/^v/, ''); el.parentNode.hidden = false; } else { el.parentNode.remove(); }
    });
  }

  fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
    .then(function (list) { var rel = list.filter(function (r) { return !r.draft; }); render(rel); stamp(rel); })
    .catch(function () {
      var box = document.getElementById('releases');
      if (box) { box.innerHTML = '<div class="rel empty"><p>Die Liste ließ sich nicht laden. Die Pakete stehen auf ' +
        '<a href="https://github.com/' + REPO + '/releases">GitHub unter „Releases“</a>.</p></div>'; }
    });
})();
