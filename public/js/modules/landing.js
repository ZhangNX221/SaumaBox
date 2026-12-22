// ============================================================
// SaumaBox — Landing Page & Showcase Module
// Impeccable Design: Critique, Layout, Typeset & Colorize
// ============================================================

Object.assign(app, {
  async renderLanding(container) {
    const [stats, recent] = await Promise.all([
      api.get('/api/settings/stats'),
      api.get('/api/recent')
    ]);
    this.state.recent = recent;
    this.state.recentCategory = this.state.recentCategory || 'all';
    this.state.landingSearch = this.state.landingSearch || '';
    this.state.landingSort = this.state.landingSort || 'newest';

    const allGames = recent.games || [];
    const allCinema = recent.cinema || [];
    const allMusic = recent.music || [];
    const allWeb = recent.web || [];
    const cfg = this.state.publicConfig || {};
    const isPublic = cfg.public_sharing_enabled !== false;
    const isGames = isPublic && cfg.public_games_enabled !== false;
    const isCinema = isPublic && cfg.public_cinema_enabled !== false;
    const isMusic = isPublic && cfg.public_music_enabled !== false;
    const isWeb = isPublic && cfg.public_web_enabled !== false;
    const showPrice = !!this.state.user || (isPublic && cfg.public_show_prices !== false);

    const bannerTitle = escapeHtml(cfg.banner_title || 'Kurasi Digital Game, Sinema & Audio dalam Satu Presisi');
    const bannerSubtitle = escapeHtml(cfg.banner_subtitle || 'Ruang arsip pribadi untuk menyimpan dan mengorganisasi koleksi game PC, emulator retro, serial sinema pilihan, dan arsip audio lossless dalam tampilan bersih dan tenang.');
    const appLogo = escapeHtml(cfg.app_logo_url || '/images/logo.png');
    const appName = escapeHtml(cfg.app_name || 'SaumaBox');

    // The hero backdrop is the owner's own shelf: covers from the public categories only.
    const shelfCovers = [
      ...(isGames ? allGames : []),
      ...(isCinema ? allCinema : []),
      ...(isMusic ? allMusic : [])
    ].map(item => item.cover_url).filter(Boolean).slice(0, 12);

    const countButton = (key, count, label) => `
      <button type="button" class="metric-chip" onclick="app.scrollToCategory('${key}')">
        <span class="metric-num num">${count}</span>
        <span class="metric-lbl">${label}</span>
      </button>`;

    container.innerHTML = `
      <section class="editorial-hero">
        ${shelfCovers.length >= 6 ? `
          <div class="hero-shelf" aria-hidden="true">
            ${shelfCovers.map(src => `<img src="${escapeHtml(src)}" alt="" width="120" height="180" loading="lazy" decoding="async" onerror="this.remove()">`).join('')}
          </div>
        ` : ''}
        <div class="hero-layout-grid">
          <div class="hero-copy-col">
            <h1 class="hero-display-title">${bannerTitle}</h1>
            <p class="hero-lead-text">${bannerSubtitle}</p>

            <div class="hero-metric-strip">
              ${isGames ? countButton('games', stats.totals.games, 'Permainan') : ''}
              ${isCinema ? countButton('cinema', stats.totals.cinema, 'Sinema') : ''}
              ${isMusic ? countButton('music', stats.totals.music, 'Musik') : ''}
              ${isWeb ? countButton('web', stats.totals.web || 0, 'Bookmark Web') : ''}
              ${!isPublic ? `
                <span class="metric-chip metric-chip-static">
                  ${getIcon('lock', 'ui-icon', 16)}
                  <span class="metric-lbl">Katalog privat</span>
                </span>
              ` : ''}
            </div>
            ${showPrice && isGames ? `
              <p class="hero-spend-line">Nilai koleksi game: <strong class="num">${formatRupiah(stats.totals.spending)}</strong></p>
            ` : ''}
          </div>

          <div class="hero-illustration-col">
            <div class="hero-app-showcase-card">
              <div class="app-illustration-frame">
                <img src="${appLogo}" alt="" class="app-illustration-img" width="168" height="168" fetchpriority="high" onerror="this.src='/images/logo.png'">
              </div>
              <h2 class="app-showcase-title">${appName}</h2>
              <p class="app-showcase-desc">Arsip pribadi untuk game, film dan serial, musik, serta bookmark web.</p>
            </div>
          </div>
        </div>
      </section>

      ${isPublic ? `
        <section class="recent-showcase-section" id="public-showcase-section">
          <div class="showcase-control-bar">
            <div class="showcase-heading-group">
              <h2 class="showcase-title">Baru masuk koleksi</h2>
              <p class="showcase-subtitle">Sepuluh entri terakhir dari setiap kategori.</p>
            </div>
          </div>

          <div class="showcase-rows-wrapper" id="recent-media-grid">
            ${this.renderRecentShowcase()}
          </div>
        </section>
      ` : `
        <section class="recent-showcase-section" id="public-showcase-section" style="padding:48px 24px; text-align:center;">
          <div class="state-container" style="max-width:540px; margin:0 auto; padding:36px; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:18px;">
            <div class="state-icon" style="color:var(--accent-color);">${getIcon('lock', 'ui-icon', 40)}</div>
            <h3 class="state-title" style="margin-top:14px;">Katalog ini tidak dibuka untuk publik</h3>
            <p class="state-desc" style="color:var(--text-secondary); margin:8px 0 20px 0; font-size:0.88rem;">
              Pemilik katalog menutup tampilan publik. Masuk sebagai admin untuk melihat seluruh koleksi.
            </p>
            <button class="btn btn-primary btn-sm" onclick="app.openLoginModal()">${getIcon('user', 'ui-icon-btn', 14)} Masuk admin</button>
          </div>
        </section>
      `}

      <footer class="site-public-footer" role="contentinfo" aria-label="Informasi Footer Publik">
        <div class="footer-container">
          <div class="footer-grid">
            <div class="footer-col footer-brand-col">
              <button type="button" class="footer-brand-wrap" onclick="app.navigate('landing')" title="Beranda ${appName}">
                <img src="${appLogo}" alt="" class="footer-brand-logo" width="30" height="30" onerror="this.src='/images/logo-icon.png'">
                <span class="footer-brand-name">${appName}</span>
              </button>
              <p class="footer-brand-desc">
                Katalog media pribadi yang berjalan di server sendiri. Data koleksi disimpan di basis data SQLite lokal.
              </p>
            </div>

            <nav class="footer-col footer-nav-col" aria-label="Navigasi footer">
              <h2 class="footer-col-title">Katalog</h2>
              <ul class="footer-links-list">
                <li><button type="button" class="footer-link-btn" onclick="app.navigate('landing')">Beranda</button></li>
                ${isGames ? `<li><button type="button" class="footer-link-btn" onclick="app.navigate('games')">Games</button></li>` : ''}
                ${isCinema ? `<li><button type="button" class="footer-link-btn" onclick="app.navigate('cinema')">Sinema</button></li>` : ''}
                ${isMusic ? `<li><button type="button" class="footer-link-btn" onclick="app.navigate('music')">Musik</button></li>` : ''}
                ${isWeb ? `<li><button type="button" class="footer-link-btn" onclick="app.navigate('web')">Bookmark web</button></li>` : ''}
              </ul>
            </nav>

            <div class="footer-col footer-meta-col">
              <h2 class="footer-col-title">Proyek</h2>
              <ul class="footer-links-list">
                <li>
                  <a href="https://github.com/ZhangNX221/SaumaBox" target="_blank" rel="noopener noreferrer" class="footer-link-btn">
                    Kode sumber di GitHub ${getIcon('externalLink', 'footer-ext-icon', 12)}
                  </a>
                </li>
                <li>
                  <a href="https://github.com/ZhangNX221/SaumaBox/releases" target="_blank" rel="noopener noreferrer" class="footer-link-btn">
                    Catatan rilis <span class="footer-version-tag">v0.6.3</span>
                  </a>
                </li>
                <li class="footer-plain-item">Lisensi MIT</li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom-bar">
            <div class="footer-copy-text">
              &copy; ${new Date().getFullYear()} ${appName}
            </div>

            <div class="footer-bottom-actions">
              ${!!this.state.user ? `
                <button type="button" class="footer-action-trigger" onclick="app.navigate('dashboard')" title="Buka Dashboard Admin">
                  ${getIcon('dashboard', 'footer-btn-icon', 13)}
                  <span>Dashboard Admin</span>
                </button>
              ` : `
                <button type="button" class="footer-action-trigger" onclick="app.openLoginModal()" title="Masuk Mode Administrator (Pintasan: Ctrl + Shift + L)">
                  ${getIcon('lock', 'footer-btn-icon', 13)}
                  <span>Masuk admin</span>
                </button>
              `}
              <button type="button" class="footer-back-to-top" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })" title="Kembali ke atas halaman" aria-label="Kembali ke atas">
                <span>Ke atas</span>
                ${getIcon('chevronUp', 'footer-btn-icon', 13)}
              </button>
            </div>
          </div>
        </div>
      </footer>
    `;
  },

  scrollToShowcase() {
    const el = document.getElementById('public-showcase-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  scrollToCategory(category) {
    const el = document.getElementById(`row-${category}`) || document.getElementById('public-showcase-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  setRecentCategory(category) {
    this.scrollToCategory(category);
  },

  slideShowcase(category, direction) {
    const track = document.getElementById(`slider-${category}`);
    if (!track) return;
    const card = track.querySelector('.media-card');
    const isMobile = window.innerWidth <= 768;
    const gap = isMobile ? 6 : 16;
    const visibleCount = isMobile ? 4 : 5;
    const step = card ? (card.offsetWidth + gap) * visibleCount : track.clientWidth * 0.85;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  },

  handleLandingSearch(query) {
    this.state.landingSearch = (query || '').trim().toLowerCase();
    const grid = document.getElementById('recent-media-grid');
    if (grid) grid.innerHTML = this.renderRecentShowcase();
  },

  handleLandingSort(sortBy) {
    this.state.landingSort = sortBy;
    const grid = document.getElementById('recent-media-grid');
    if (grid) grid.innerHTML = this.renderRecentShowcase();
  },

  renderRecentShowcase() {
    const recent = this.state.recent || { games: [], cinema: [], music: [] };
    const query = this.state.landingSearch || '';
    const sortBy = this.state.landingSort || 'newest';

    const cfg = this.state.publicConfig || {};
    const isPublic = cfg.public_sharing_enabled !== false;
    const isGames = isPublic && cfg.public_games_enabled !== false;
    const isCinema = isPublic && cfg.public_cinema_enabled !== false;
    const isMusic = isPublic && cfg.public_music_enabled !== false;
    const isWeb = isPublic && cfg.public_web_enabled !== false;

    const categories = [];
    if (isGames) categories.push({ key: 'games', label: 'Games', icon: 'games', link: 'games' });
    if (isCinema) categories.push({ key: 'cinema', label: 'Sinema', icon: 'cinema', link: 'cinema' });
    if (isMusic) categories.push({ key: 'music', label: 'Musik', icon: 'music', link: 'music' });
    if (isWeb) categories.push({ key: 'web', label: 'Bookmark Web', icon: 'globe', link: 'web' });

    const selectedCats = categories;

    const renderedRows = [];

    for (const cat of selectedCats) {
      let items = (recent[cat.key] || []).map(item => ({ ...item, _mediaType: cat.key }));

      if (query) {
        items = items.filter(item => {
          const str = `${item.title || ''} ${item.artist || ''} ${item.album || ''} ${item.genre || ''} ${item.developer || ''} ${item.studio || ''} ${item.publisher || ''}`.toLowerCase();
          return str.includes(query);
        });
      }

      if (sortBy === 'rating') {
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else if (sortBy === 'title') {
        items.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      }

      items = items.slice(0, 10);

      if (items.length > 0) {
        if (cat.key === 'web') {
          renderedRows.push(this.renderShowcaseWebRow(cat, items));
        } else {
          renderedRows.push(this.renderShowcaseCategoryRow(cat, items));
        }
      }
    }

    if (renderedRows.length === 0) {
      return `
        <div class="showcase-empty-state">
          <div class="empty-icon">${getIcon('search', 'ui-icon', 36)}</div>
          <h3 class="empty-title">Koleksi Belum Ditemukan</h3>
          <p class="empty-desc">Tidak ada entri yang cocok dengan kata kunci atau filter saat ini. Coba periksa kembali ejaan atau pilih kategori lain di atas.</p>
        </div>
      `;
    }

    return renderedRows.join('');
  },

  renderShowcaseCategoryRow(cat, items) {
    const cardsHtml = items.map(item => {
      if (cat.key === 'games') return this.renderRecentGameCard(item);
      if (cat.key === 'cinema') return this.renderRecentCinemaCard(item);
      return this.renderRecentMusicCard(item);
    }).join('');

    return `
      <section class="showcase-category-row" id="row-${cat.key}">
        <div class="showcase-row-header">
          <div class="showcase-row-title-wrap">
            <span class="showcase-row-icon" aria-hidden="true">${getIcon(cat.icon, 'ui-icon', 18)}</span>
            <h3 class="showcase-row-title">${cat.label}</h3>
            <button class="showcase-view-all-link" onclick="app.navigate('${cat.link}')">
              Lihat semua
            </button>
          </div>
          <div class="showcase-row-controls">
            <button class="slider-nav-btn" onclick="app.slideShowcase('${cat.key}', -1)" title="Geser ke kiri" aria-label="Geser ke kiri">
              ${getIcon('chevronLeft', 'ui-icon', 16)}
            </button>
            <button class="slider-nav-btn" onclick="app.slideShowcase('${cat.key}', 1)" title="Geser ke kanan" aria-label="Geser ke kanan">
              ${getIcon('chevronRight', 'ui-icon', 16)}
            </button>
          </div>
        </div>
        <div class="media-slider-container">
          <div class="media-slider-track" id="slider-${cat.key}">
            ${cardsHtml}
          </div>
        </div>
      </section>
    `;
  },

  renderShowcaseWebRow(cat, items) {
    const tilesHtml = items.map(item => typeof this.renderWebTile === 'function' ? this.renderWebTile(item, false) : '').join('');

    return `
      <section class="showcase-category-row" id="row-web">
        <div class="showcase-row-header">
          <div class="showcase-row-title-wrap">
            <span class="showcase-row-icon" aria-hidden="true">${getIcon('globe', 'ui-icon', 18)}</span>
            <h3 class="showcase-row-title">${cat.label}</h3>
            <button class="showcase-view-all-link" onclick="app.navigate('web')">
              Lihat semua
            </button>
          </div>
        </div>
        <div class="web-app-grid" style="margin-top:12px;">
          ${tilesHtml}
        </div>
      </section>
    `;
  },

  renderRecentGameCard(g) {
    const coverSrc = g.cover_url || '/images/covers/cyberpunk2077.jpg';
    let platformPill = '';
    if (g.type === 'PC') {
      platformPill = `<span class="badge ${getPlatformBadgeClass(g.platform)}">${escapeHtml(g.platform || 'PC')}</span>`;
    } else if (g.type === 'EMULATOR') {
      platformPill = `<span class="badge badge-neutral">${escapeHtml(g.console || 'Emu')}</span>`;
    } else if (g.type === 'MOBILE') {
      platformPill = `<span class="badge badge-mobile">${escapeHtml(g.platform || 'Mobile')}</span>`;
    } else {
      platformPill = `<span class="badge badge-purple">${escapeHtml(g.port_version || 'Port')}</span>`;
    }

    const cfg = this.state.publicConfig || {};
    const showPrice = !!this.state.user || cfg.public_show_prices !== false;
    const priceText = showPrice && g.type === 'PC' && g.price > 0 ? formatRupiah(g.price) : '';

    return `
      <article class="media-card" onclick="app.openMediaDetail('games', ${g.id})" tabindex="0" onkeydown="if(event.key==='Enter')app.openMediaDetail('games', ${g.id})">
        <div class="media-poster-container">
          <div class="poster-overlay-top">
            ${platformPill}
            <span class="badge badge-rating">${formatRating(g.rating)}</span>
          </div>
          <img class="media-poster-img" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(g.title)}" loading="lazy" onerror="this.onerror=null; this.src='/images/covers/cyberpunk2077.jpg';">
          <div class="poster-gradient"></div>
        </div>
        <div class="media-card-body">
          <div class="card-type-tag">${mediaTypeLabel(g.type)}${g.year ? ` · ${g.year}` : ''}</div>
          <h3 class="card-media-title" title="${escapeHtml(g.title)}">${escapeHtml(g.title)}</h3>
          <div class="card-media-sub">${escapeHtml(g.developer || g.publisher || g.console || 'Katalog Game')}</div>
          <div class="media-card-footer">
            <span class="badge ${getStatusBadgeClass(g.status)}">${escapeHtml(g.status || 'Tersedia')}</span>
            ${priceText ? `<span class="num card-media-extra" style="font-weight:600;">${priceText}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  },

  renderRecentCinemaCard(c) {
    const coverSrc = c.cover_url || '/images/covers/breaking_bad.jpg';
    return `
      <article class="media-card" onclick="app.openMediaDetail('cinema', ${c.id})" tabindex="0" onkeydown="if(event.key==='Enter')app.openMediaDetail('cinema', ${c.id})">
        <div class="media-poster-container">
          <div class="poster-overlay-top">
            <span class="badge ${getCinemaTypeBadgeClass(c.type)}">${c.type}</span>
            <span class="badge badge-rating">${formatRating(c.rating)}</span>
          </div>
          <img class="media-poster-img" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(c.title)}" loading="lazy" onerror="this.onerror=null; this.src='/images/covers/breaking_bad.jpg';">
          <div class="poster-gradient"></div>
        </div>
        <div class="media-card-body">
          <div class="card-type-tag">${mediaTypeLabel(c.type)}${c.year ? ` · ${c.year}` : ''}</div>
          <h3 class="card-media-title" title="${escapeHtml(c.title)}">${escapeHtml(c.title)}</h3>
          <div class="card-media-sub">${escapeHtml(c.genre || c.studio || 'Katalog Cinema')}</div>
          <div class="media-card-footer">
            <span class="badge ${c.watched ? 'badge-success' : 'badge-neutral'}">${c.watched ? 'Ditonton' : 'Watchlist'}</span>
            <span class="card-media-extra">${escapeHtml(c.studio || c.country || '')}</span>
          </div>
        </div>
      </article>
    `;
  },

  renderRecentMusicCard(m) {
    const coverSrc = m.cover_url || '/images/covers/bohemian_rhapsody.jpg';
    return `
      <article class="media-card" onclick="app.openMediaDetail('music', ${m.id})" tabindex="0" onkeydown="if(event.key==='Enter')app.openMediaDetail('music', ${m.id})">
        <div class="media-poster-container music-aspect">
          <div class="poster-overlay-top">
            <span class="badge badge-info">${escapeHtml(m.platform || 'Audio')}</span>
            <span class="badge ${m.is_favorite ? 'badge-danger' : 'badge-neutral'}">${m.is_favorite ? 'Favorit' : 'Trek'}</span>
          </div>
          <img class="media-poster-img" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(m.title)}" loading="lazy" onerror="this.onerror=null; this.src='/images/covers/bohemian_rhapsody.jpg';">
          <div class="poster-gradient"></div>
        </div>
        <div class="media-card-body">
          <div class="card-type-tag">Musik${m.year ? ` · ${m.year}` : ''}</div>
          <h3 class="card-media-title" title="${escapeHtml(m.title)}">${escapeHtml(m.title)}</h3>
          <div class="card-media-sub">${escapeHtml(m.artist || 'Artis')} • ${escapeHtml(m.album || 'Album')}</div>
          <div class="media-card-footer">
            <span class="badge badge-neutral">${escapeHtml(m.genre || 'Musik')}</span>
            <span class="num card-media-extra">${m.rating ? formatRating(m.rating) : (m.year || '')}</span>
          </div>
        </div>
      </article>
    `;
  },

  async openMediaDetail(category, id) {
    try {
      const item = await api.get(`/api/${category}/${id}`);
      const title = escapeHtml(item.title);
      let posterSrc = item.cover_url || '';
      let detailsHtml = '';

      const itemCode = typeof formatItemCode === 'function' ? formatItemCode(category, item.id) : `${category.charAt(0).toUpperCase()}-${String(item.id).padStart(3, '0')}`;
      const idRowHtml = `<tr><td>ID Unik Item</td><td><span class="badge badge-item-id font-mono" onclick="copyItemCode('${itemCode}', event)" title="Klik untuk salin ID unik">${itemCode}</span><span style="font-size:0.75rem; color:var(--text-muted); margin-left:6px;">(Klik untuk salin ID)</span></td></tr>`;

      if (category === 'games') {
        if (!posterSrc) posterSrc = '/images/covers/cyberpunk2077.jpg';
        detailsHtml = `
          <table class="media-detail-table">
            ${idRowHtml}
            <tr><td>Kategori Koleksi</td><td><span class="badge badge-neutral">${item.type}</span></td></tr>
            <tr><td>Tanggal Rilis</td><td><span class="num">${escapeHtml(item.release_date || (item.year ? String(item.year) : '-'))}</span></td></tr>
            <tr><td>Genre Permainan</td><td>${item.genre ? `<span class="badge badge-neutral">${escapeHtml(item.genre)}</span>` : '<span style="color:var(--text-muted);">-</span>'}</td></tr>
            <tr><td>Pengembang (Developer)</td><td>${escapeHtml(item.developer || '-')}</td></tr>
            <tr><td>Penerbit (Publisher)</td><td>${escapeHtml(item.publisher || '-')}</td></tr>
            ${item.type === 'PC' ? `
              <tr><td>Platform</td><td><span class="badge ${getPlatformBadgeClass(item.platform)}">${escapeHtml(item.platform || '-')}</span></td></tr>
              ${(!!this.state.user || !this.state.publicConfig || this.state.publicConfig.public_show_prices !== false) ? `<tr><td>Estimasi Harga</td><td class="num">${item.price ? formatRupiah(item.price) : 'Rp 0'}</td></tr>` : ''}
            ` : ''}
            ${item.type === 'EMULATOR' ? `
              <tr><td>Konsol Asal</td><td><span class="badge badge-neutral">${escapeHtml(item.console || '-')}</span></td></tr>
              <tr><td>Aplikasi Emulator</td><td>${escapeHtml(item.emulator || '-')}</td></tr>
              <tr><td>Format Berkas</td><td class="font-mono">${escapeHtml(item.rom_format || '-')}</td></tr>
            ` : ''}
            ${item.type === 'RECOMP' ? `
              <tr><td>Konsol Asal</td><td><span class="badge badge-neutral">${escapeHtml(item.console || 'Port')}</span></td></tr>
              <tr><td>Pengembang Port</td><td>${escapeHtml(item.port_developer || '-')}</td></tr>
              <tr><td>Versi Port</td><td class="font-mono">${escapeHtml(item.port_version || '-')}</td></tr>
              <tr><td>Peningkatan Fitur</td><td>${escapeHtml(item.enhancements || '-')}</td></tr>
            ` : ''}
            <tr><td>Kapasitas Penyimpanan</td><td class="num">${escapeHtml(item.size_gb ? item.size_gb + ' GB' : '-')}</td></tr>
            <tr><td>Skor Penilaian</td><td class="num">${formatRating(item.rating)}</td></tr>
            <tr><td>Status Main</td><td>${getPlayStatusBadge(item.play_status) || '-'}</td></tr>
            <tr><td>Status Kepemilikan</td><td><span class="badge ${getStatusBadgeClass(item.status)}">${escapeHtml(item.status || '-')}</span></td></tr>
            ${item.download_url ? `<tr><td>Link Download</td><td><a href="${escapeHtml(item.download_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-color); font-weight:600;">Buka halaman unduhan ${getIcon('externalLink', 'ui-icon', 12)}</a></td></tr>` : ''}
          </table>
        `;
      } else if (category === 'cinema') {
        if (!posterSrc) posterSrc = '/images/covers/breaking_bad.jpg';
        detailsHtml = `
          <table class="media-detail-table">
            ${idRowHtml}
            <tr><td>Jenis Tayangan</td><td><span class="badge ${getCinemaTypeBadgeClass(item.type)}">${item.type}</span></td></tr>
            <tr><td>Tahun Rilis</td><td class="num">${item.year || '-'}</td></tr>
            <tr><td>Genre Sinema</td><td>${escapeHtml(item.genre || '-')}</td></tr>
            <tr><td>Studio Produksi</td><td>${escapeHtml(item.studio || '-')}</td></tr>
            <tr><td>Negara Asal</td><td>${escapeHtml(item.country || '-')}</td></tr>
            <tr><td>Klasifikasi Usia</td><td><span class="badge badge-neutral">${escapeHtml(item.age_rating || '-')}</span></td></tr>
            ${item.total_episodes ? `<tr><td>Jumlah Episode</td><td class="num">${item.total_episodes} eps</td></tr>` : ''}
            ${item.total_seasons ? `<tr><td>Jumlah Musim</td><td class="num">${item.total_seasons} musim</td></tr>` : ''}
            <tr><td>Skor IMDb</td><td class="num">${formatRating(item.rating)}</td></tr>
            <tr><td>Status Menonton</td><td><span class="badge ${item.watched ? 'badge-success' : 'badge-neutral'}">${item.watched ? 'Sudah Ditonton' : 'Belum Ditonton'}</span></td></tr>
            ${item.download_url ? `<tr><td>Link Download</td><td><a href="${escapeHtml(item.download_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-color); font-weight:600;">Buka halaman unduhan ${getIcon('externalLink', 'ui-icon', 12)}</a></td></tr>` : ''}
          </table>
        `;
      } else if (category === 'music') {
        if (!posterSrc) posterSrc = '/images/covers/bohemian_rhapsody.jpg';
        detailsHtml = `
          <table class="media-detail-table">
            ${idRowHtml}
            <tr><td>Musisi / Artis</td><td><strong>${escapeHtml(item.artist || '-')}</strong></td></tr>
            <tr><td>Judul Album</td><td>${escapeHtml(item.album || '-')}</td></tr>
            <tr><td>Tahun Rilis</td><td class="num">${item.year || '-'}</td></tr>
            <tr><td>Genre Musik</td><td>${escapeHtml(item.genre || '-')}</td></tr>
            <tr><td>Format / Platform</td><td><span class="badge badge-info">${escapeHtml(item.platform || '-')}</span></td></tr>
            <tr><td>Ukuran Berkas</td><td class="num">${item.size_mb ? item.size_mb + ' MB' : '-'}</td></tr>
            <tr><td>Skor Penilaian</td><td class="num">${formatRating(item.rating)}</td></tr>
            <tr><td>Tanda Favorit</td><td>${item.is_favorite ? '<span class="badge badge-danger">Favorit</span>' : '<span class="badge badge-neutral">Standar</span>'}</td></tr>
            ${item.download_url ? `<tr><td>Link Download</td><td><a href="${escapeHtml(item.download_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-color); font-weight:600;">Buka halaman unduhan ${getIcon('externalLink', 'ui-icon', 12)}</a></td></tr>` : ''}
            ${item.notes ? `<tr><td>Catatan Pribadi</td><td>${escapeHtml(item.notes)}</td></tr>` : ''}
          </table>
        `;
      }

      const modalId = 'modal-media-detail';
      const isAdmin = !!this.state.user;
      const editHeaderBtn = isAdmin ? `
        <button class="btn btn-secondary btn-sm btn-icon" onclick="app.closeModal('${modalId}'); ${category === 'games' ? `app.openEditGameModal(${item.id})` : category === 'cinema' ? `app.openEditCinemaModal(${item.id})` : `app.openEditMusicModal(${item.id})`}" title="Edit Data" aria-label="Edit Data">
          ${getIcon('edit', 'ui-icon', 16)}
        </button>
      ` : '';
      const downloadAction = item.download_url ? `
        <div class="media-detail-actions" style="margin-top:8px;">
          <a href="${escapeHtml(item.download_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="display:inline-flex; align-items:center; gap:6px; text-decoration:none;">${getIcon('download', 'ui-icon-btn', 14)} Unduh Media</a>
        </div>
      ` : '';

      this.createModal(modalId, title, `
        <div class="media-detail-view">
          <div class="media-detail-poster ${category === 'music' ? 'music-aspect' : ''}">
            <img src="${escapeHtml(posterSrc)}" alt="${escapeHtml(item.title)}" onerror="this.onerror=null; this.src='/images/covers/cyberpunk2077.jpg';">
          </div>
          <div class="media-detail-info">
            ${detailsHtml}
            ${downloadAction}
          </div>
        </div>
      `, editHeaderBtn);
    } catch (err) {
      showToast('Rincian media belum dapat dimuat saat ini. Silakan coba kembali.', 'error');
    }
  },

  filterGamesByType(type) {
    this.state.games.type = type;
    this.navigate('games');
  }
});
