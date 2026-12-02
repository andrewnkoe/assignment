const WATCHLIST_KEY = 'maluti_stream_my_list';
const USER_KEY = 'maluti_stream_user_session';

const GENRE_SLUGS = {
  action: 'Action & Thriller',
  scifi: 'Sci-Fi & Fantasy',
  drama: 'Drama',
  cartoons: 'Cartoons'
};

window.MOVIES_DATA = [];

function getMovies() {
  if (Array.isArray(window.CATALOGUE_DATA)) {
    window.MOVIES_DATA = window.CATALOGUE_DATA;
    const statusEl = document.getElementById('data-source-status');
    if (statusEl) {
      statusEl.textContent = 'Ready';
    }
    return window.CATALOGUE_DATA;
  }
  return [];
}

function resolveGenreName(value) {
  if (!value) return '';
  const key = value.toLowerCase();
  return GENRE_SLUGS[key] || value;
}

function isValidEmail(email) {
  const atIndex = email.indexOf('@');
  const dotIndex = email.lastIndexOf('.');
  return (
    atIndex > 0 &&
    dotIndex > atIndex + 1 &&
    dotIndex < email.length - 1 &&
    !email.includes(' ')
  );
}

function setFieldValid(input, isValid, showValidStyle) {
  if (!input) return;
  if (isValid) {
    input.classList.remove('is-invalid');
    if (showValidStyle) input.classList.add('is-valid');
  } else {
    input.classList.add('is-invalid');
    if (showValidStyle) input.classList.remove('is-valid');
  }
}

function getWatchlist() {
  try {
    const data = localStorage.getItem(WATCHLIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveWatchlist(list) {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
    updateWatchlistBadge();
  } catch (e) {
    console.error('Could not save to list:', e);
  }
}

function isInWatchlist(movieId) {
  const list = getWatchlist();
  return list.includes(String(movieId));
}

function toggleWatchlist(movieId, movieTitle) {
  const title = movieTitle || 'Movie';
  const list = getWatchlist();
  const idStr = String(movieId);
  const index = list.indexOf(idStr);

  if (index > -1) {
    list.splice(index, 1);
    saveWatchlist(list);
    showToast('Removed "' + title + '" from My List', 'info');
  } else {
    list.push(idStr);
    saveWatchlist(list);
    showToast('Added "' + title + '" to My List!', 'success');
  }

  syncWatchlistButtons();

  if (document.getElementById('watchlistGrid')) {
    renderMyListPage();
  }
}

function updateWatchlistBadge() {
  const count = getWatchlist().length;
  const badges = document.querySelectorAll('.nav-watchlist-badge');
  badges.forEach(function (badge) {
    badge.textContent = count;
  });
}

function setDetailWatchlistButton(btn, movieId, baseClasses) {
  if (!btn) return;
  const inList = isInWatchlist(movieId);
  btn.setAttribute('data-id', movieId);
  btn.className = baseClasses + (inList ? ' active' : '');
  if (inList) {
    btn.innerHTML = '<i class="bi bi-check-circle-fill text-danger me-2"></i>In My List';
  } else {
    btn.innerHTML = '<i class="bi bi-plus-circle me-2"></i>Add to My List';
  }
}

function syncWatchlistButtons() {
  const cardBtns = document.querySelectorAll('.btn-watchlist-toggle');
  cardBtns.forEach(function (btn) {
    const id = btn.getAttribute('data-id');
    const inList = isInWatchlist(id);
    if (inList) {
      btn.classList.add('in-list');
      btn.setAttribute('title', 'Remove from My List');
      btn.innerHTML = '<i class="bi bi-check2"></i>';
    } else {
      btn.classList.remove('in-list');
      btn.setAttribute('title', 'Add to My List');
      btn.innerHTML = '<i class="bi bi-plus-lg"></i>';
    }
  });

  const detailBtns = document.querySelectorAll('.btn-watchlist-detail');
  detailBtns.forEach(function (btn) {
    const id = btn.getAttribute('data-id');
    if (!id) return;
    const inList = isInWatchlist(id);
    if (inList) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="bi bi-check-circle-fill text-danger me-2"></i>In My List';
    } else {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="bi bi-plus-circle me-2"></i>Add to My List';
    }
  });
}

function showToast(message, type) {
  const alertType = type || 'info';
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  let icon = '<i class="bi bi-info-circle-fill text-info"></i>';
  if (alertType === 'success') {
    icon = '<i class="bi bi-check-circle-fill text-success"></i>';
  } else if (alertType === 'warning') {
    icon = '<i class="bi bi-exclamation-triangle-fill text-warning"></i>';
  }

  const toast = document.createElement('div');
  toast.className = 'toast-custom';
  toast.innerHTML =
    icon +
    '<div class="flex-grow-1">' + message + '</div>' +
    '<button type="button" class="btn-close btn-close-white ms-2" aria-label="Close"></button>';

  toast.querySelector('.btn-close').addEventListener('click', function () {
    toast.remove();
  });

  container.appendChild(toast);

  setTimeout(function () {
    toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(function () {
      toast.remove();
    }, 400);
  }, 3000);
}

function createMovieCardHTML(movie, isMyListCard) {
  const inList = isInWatchlist(movie.id);
  const safeTitle = (movie.title || '').replace(/"/g, '&quot;');
  const posterPath = movie.poster || movie.id + '.jpeg';
  const ratingText = movie.imdb ? movie.imdb.toFixed(1) : '8.0';

  let badgeHTML = '';
  let tagsHTML = '';
  let actionsHTML = '';

  if (isMyListCard) {
    actionsHTML =
      '<a href="Title.html?id=' + movie.id + '" class="btn-card-action">' +
        '<i class="bi bi-info-circle"></i> Details' +
      '</a>' +
      '<button type="button" class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 btn-remove-watchlist" data-id="' + movie.id + '" data-title="' + safeTitle + '" title="Remove from list">' +
        '<i class="bi bi-x-circle"></i> Remove' +
      '</button>';
  } else {
    if (movie.badge) {
      badgeHTML = '<span class="card-badge">' + movie.badge + '</span>';
    }

    const tags = (movie.tags || []).slice(0, 2);
    const tagPills = tags.map(function (t) {
      return '<span class="card-tag-pill">' + t + '</span>';
    }).join('');
    tagsHTML = '<div class="card-tags">' + tagPills + '</div>';

    const listTitle = inList ? 'Remove from My List' : 'Add to My List';
    const listIcon = inList ? 'bi-check2' : 'bi-plus-lg';
    const listClass = inList ? 'in-list' : '';

    actionsHTML =
      '<a href="Title.html?id=' + movie.id + '" class="btn-card-action">' +
        '<i class="bi bi-info-circle"></i> Details' +
      '</a>' +
      '<button type="button" class="btn-card-action btn-watch-trailer" data-trailer-id="' + movie.id + '">' +
        '<i class="bi bi-play-circle-fill text-danger"></i> Watch' +
      '</button>' +
      '<button type="button" class="btn-watchlist-toggle ' + listClass + '" data-id="' + movie.id + '" data-title="' + safeTitle + '" title="' + listTitle + '">' +
        '<i class="bi ' + listIcon + '"></i>' +
      '</button>';
  }

  const cardIdAttr = isMyListCard ? ' id="card-' + movie.id + '"' : ' data-id="' + movie.id + '"';

  return (
    '<article class="movie-card"' + cardIdAttr + '>' +
      '<div class="card-poster-wrapper">' +
        '<img src="' + posterPath + '" alt="' + safeTitle + ' Poster" class="card-poster-img" loading="lazy" data-fallback="' + movie.id + '.jpg">' +
        badgeHTML +
        '<span class="card-rating-badge"><i class="bi bi-star-fill text-warning"></i> ' + ratingText + '</span>' +
        '<div class="card-play-overlay">' +
          '<button type="button" class="play-circle-btn" data-trailer-id="' + movie.id + '" aria-label="Play trailer for ' + safeTitle + '">' +
            '<i class="bi bi-play-fill fs-3 ms-1"></i>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="card-body-custom">' +
        '<div class="card-meta-row">' +
          '<span>' + movie.genre + '</span>' +
          '<span>' + movie.year + ' • ' + movie.duration + '</span>' +
        '</div>' +
        '<h3 class="card-title-text" title="' + safeTitle + '">' + movie.title + '</h3>' +
        '<p class="card-desc-text">' + movie.description + '</p>' +
        tagsHTML +
        '<div class="card-actions-row">' + actionsHTML + '</div>' +
      '</div>' +
    '</article>'
  );
}

function renderMovieGrid(gridEl, movies, isMyListCard) {
  if (!gridEl) return;
  gridEl.innerHTML = movies.map(function (movie) {
    return createMovieCardHTML(movie, isMyListCard);
  }).join('');
}

function matchesSearch(movie, query) {
  if (!query) return true;
  const text = query.toLowerCase();
  if (movie.title.toLowerCase().includes(text)) return true;
  if (movie.description.toLowerCase().includes(text)) return true;
  if ((movie.director || '').toLowerCase().includes(text)) return true;
  return (movie.cast || []).some(function (actor) {
    return actor.toLowerCase().includes(text);
  });
}

function sortMovies(movies, sortBy) {
  const list = movies.slice();
  if (sortBy === 'rating-desc' || sortBy === 'rating-high') {
    list.sort(function (a, b) { return b.imdb - a.imdb; });
  } else if (sortBy === 'year-desc' || sortBy === 'year-new') {
    list.sort(function (a, b) { return b.year - a.year; });
  } else if (sortBy === 'year-old') {
    list.sort(function (a, b) { return a.year - b.year; });
  } else if (sortBy === 'title-asc' || sortBy === 'title-az') {
    list.sort(function (a, b) { return a.title.localeCompare(b.title); });
  }
  return list;
}

function buildEmbedUrl(baseUrl, autoplay) {
  if (!baseUrl) return '';
  const separator = baseUrl.includes('?') ? '&' : '?';
  const autoParam = autoplay ? 'autoplay=1&' : '';
  return baseUrl + separator + autoParam + 'rel=0&modestbranding=1&iv_load_policy=3&playsinline=1';
}

function getWatchUrl(trailerUrl) {
  if (!trailerUrl) return '';
  const marker = '/embed/';
  const index = trailerUrl.indexOf(marker);
  if (index === -1) return trailerUrl;
  const videoId = trailerUrl.slice(index + marker.length).split('?')[0];
  return 'https://www.youtube.com/watch?v=' + videoId;
}

function loadTrailerIntoIframe(iframeEl, trailerUrl, autoplay) {
  if (!iframeEl) return;
  const wrapper = iframeEl.parentElement;
  const existingNotice = wrapper ? wrapper.querySelector('.video-file-notice') : null;
  if (existingNotice) existingNotice.remove();

  if (window.location.protocol === 'file:') {
    iframeEl.src = '';
    if (wrapper) {
      const watchUrl = getWatchUrl(trailerUrl);
      const notice = document.createElement('div');
      notice.className = 'video-file-notice';
      notice.innerHTML =
        '<i class="bi bi-play-btn-fill text-danger fs-1 mb-2"></i>' +
        '<h5 class="fw-bold mb-2">Watch Trailer on YouTube</h5>' +
        '<p class="small text-secondary-custom mb-3 max-w-480">' +
          'Embedded video players are blocked when opening HTML files directly from disk, so click below to play this trailer on YouTube.' +
        '</p>' +
        '<a href="' + watchUrl + '" target="_blank" rel="noopener noreferrer" class="btn btn-maluti_stream-primary mb-2">' +
          '<i class="bi bi-youtube me-1"></i> Watch on YouTube' +
        '</a>' +
        '<p class="small text-secondary-custom mb-0">' +
          'Or open via <code>Start Maluti Stream.bat</code> to play inside this window.' +
        '</p>';
      wrapper.appendChild(notice);
    }
    return;
  }

  iframeEl.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframeEl.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
  iframeEl.src = buildEmbedUrl(trailerUrl, autoplay);
}

function openTrailerModal(movieId) {
  const movies = getMovies();
  const movie = movies.find(function (m) { return String(m.id) === String(movieId); });
  if (!movie) return;

  const modalEl = document.getElementById('trailerModal');
  if (!modalEl) return;

  const titleEl = document.getElementById('modalMovieTitle');
  const iframeEl = document.getElementById('modalVideoIframe');
  const metaEl = document.getElementById('modalMovieMeta');
  const descEl = document.getElementById('modalMovieDesc');
  const watchlistBtn = document.getElementById('modalWatchlistBtn');
  const fullDetailsLink = document.getElementById('modalFullDetailsLink');

  if (titleEl) titleEl.textContent = movie.title;
  if (iframeEl && movie.trailerUrl) {
    loadTrailerIntoIframe(iframeEl, movie.trailerUrl, true);
  }
  if (metaEl) {
    metaEl.innerHTML =
      '<span class="badge bg-danger">' + movie.genre + '</span>' +
      '<span class="badge bg-secondary">' + movie.year + '</span>' +
      '<span class="badge bg-secondary">' + movie.duration + '</span>' +
      '<span class="badge bg-warning text-dark"><i class="bi bi-star-fill"></i> ' + movie.imdb.toFixed(1) + '</span>' +
      '<span class="badge bg-dark border border-secondary">' + movie.rating + '</span>';
  }
  if (descEl) {
    descEl.innerHTML = '<p class="text-secondary-custom small mb-0">' + movie.description + '</p>';
  }
  if (fullDetailsLink) {
    fullDetailsLink.href = 'Title.html?id=' + movie.id;
  }
  if (watchlistBtn) {
    setDetailWatchlistButton(watchlistBtn, movie.id, 'btn btn-watchlist-detail');
    watchlistBtn.onclick = function () {
      toggleWatchlist(movie.id, movie.title);
      setDetailWatchlistButton(watchlistBtn, movie.id, 'btn btn-watchlist-detail');
    };
  }

  if (window.bootstrap && bootstrap.Modal) {
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }
}

function setupModalCloseHandler() {
  const modalEl = document.getElementById('trailerModal');
  if (!modalEl) return;

  modalEl.addEventListener('hidden.bs.modal', function () {
    const iframeEl = document.getElementById('modalVideoIframe');
    if (iframeEl) {
      iframeEl.src = '';
      const notice = iframeEl.parentElement ? iframeEl.parentElement.querySelector('.video-file-notice') : null;
      if (notice) notice.remove();
    }
  });
}

function checkActiveUser() {
  const slot = document.getElementById('nav-user-slot');
  if (!slot) return;

  try {
    const userStr = localStorage.getItem(USER_KEY);
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user && user.isLoggedIn) {
        slot.innerHTML =
          '<div class="d-flex align-items-center gap-2">' +
            '<span class="text-white small fw-bold">' +
              '<i class="bi bi-person-circle text-danger me-1"></i> ' + user.name +
            '</span>' +
            '<button type="button" class="btn btn-outline-secondary btn-sm py-1 px-2" id="navLogoutBtn" title="Sign Out">' +
              '<i class="bi bi-box-arrow-right"></i>' +
            '</button>' +
          '</div>';
        const navLogoutBtn = document.getElementById('navLogoutBtn');
        if (navLogoutBtn) {
          navLogoutBtn.addEventListener('click', logoutUser);
        }
        return;
      }
    }
  } catch (e) {
    console.error('Error reading user session:', e);
  }

  slot.innerHTML =
    '<a href="SignIn.html" class="btn btn-maluti_stream-primary py-1 px-3">' +
      '<i class="bi bi-person-fill"></i> Sign In' +
    '</a>';
}

function logoutUser() {
  localStorage.removeItem(USER_KEY);
  showToast('You have signed out.', 'info');
  setTimeout(function () {
    window.location.reload();
  }, 600);
}

function initHomePage(movies) {
  if (!movies || movies.length === 0) return;

  const featured = movies.find(function (m) { return m.id === '4'; }) || movies[0];
  if (featured) {
    const heroBanner = document.getElementById('heroBanner');
    const heroTitle = document.getElementById('heroTitle');
    const heroMeta = document.getElementById('heroMeta');
    const heroDesc = document.getElementById('heroDescription');
    const heroWatchBtn = document.getElementById('heroWatchBtn');
    const heroDetailsBtn = document.getElementById('heroDetailsBtn');
    const heroWatchlistBtn = document.getElementById('heroWatchlistBtn');

    if (heroBanner && featured.backdrop) {
      heroBanner.style.backgroundImage = "url('" + featured.backdrop + "')";
    }
    if (heroTitle) heroTitle.textContent = featured.title;
    if (heroDesc) heroDesc.textContent = featured.description;
    if (heroMeta) {
      heroMeta.innerHTML =
        '<span class="meta-rating"><i class="bi bi-star-fill"></i> ' + featured.imdb.toFixed(1) + ' IMDB</span>' +
        '<span class="meta-age">' + featured.rating + '</span>' +
        '<span>' + featured.genre + '</span>' +
        '<span>•</span>' +
        '<span>' + featured.year + '</span>' +
        '<span>•</span>' +
        '<span>' + featured.duration + '</span>';
    }
    if (heroWatchBtn) {
      heroWatchBtn.onclick = function () { openTrailerModal(featured.id); };
    }
    if (heroDetailsBtn) {
      heroDetailsBtn.href = 'Title.html?id=' + featured.id;
    }
    if (heroWatchlistBtn) {
      const btnClasses = 'btn btn-maluti_stream-secondary btn-watchlist-detail';
      setDetailWatchlistButton(heroWatchlistBtn, featured.id, btnClasses);
      heroWatchlistBtn.onclick = function () {
        toggleWatchlist(featured.id, featured.title);
        setDetailWatchlistButton(heroWatchlistBtn, featured.id, btnClasses);
      };
    }
  }

  const homeSections = [
    { id: 'trendingGrid', genre: 'Action & Thriller' },
    { id: 'documentaryGrid', genre: 'Drama' },
    { id: 'scifiGrid', genre: 'Sci-Fi & Fantasy' },
    { id: 'familyGrid', genre: 'Cartoons' }
  ];

  homeSections.forEach(function (section) {
    const grid = document.getElementById(section.id);
    if (grid) {
      const list = movies.filter(function (m) { return m.genre === section.genre; }).slice(0, 4);
      renderMovieGrid(grid, list, false);
    }
  });

  syncWatchlistButtons();
}

let browseActiveGenre = 'all';

function initBrowsePage(movies) {
  const grid = document.getElementById('browseGrid');
  if (!grid) return;

  const urlParams = new URLSearchParams(window.location.search);
  const genreParam = urlParams.get('genre');
  if (genreParam) {
    browseActiveGenre = resolveGenreName(genreParam);
    updateGenrePillsUI(browseActiveGenre);
  }

  const pillButtons = document.querySelectorAll('#genrePillsBar .filter-pill');
  pillButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      browseActiveGenre = btn.getAttribute('data-genre');
      updateGenrePillsUI(browseActiveGenre);
      renderBrowseResults(movies);
    });
  });

  const searchInput = document.getElementById('browseSearchInput');
  const sortSelect = document.getElementById('browseSortSelect');
  const typeSelect = document.getElementById('browseTypeSelect');
  const resetBtn = document.getElementById('resetBrowseFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyStateResetBtn');

  if (searchInput) searchInput.addEventListener('input', function () { renderBrowseResults(movies); });
  if (sortSelect) sortSelect.addEventListener('change', function () { renderBrowseResults(movies); });
  if (typeSelect) typeSelect.addEventListener('change', function () { renderBrowseResults(movies); });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      browseActiveGenre = 'all';
      updateGenrePillsUI('all');
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      if (typeSelect) typeSelect.value = 'all';
      renderBrowseResults(movies);
    });
  }
  if (emptyResetBtn && resetBtn) {
    emptyResetBtn.addEventListener('click', function () { resetBtn.click(); });
  }

  renderBrowseResults(movies);
}

function updateGenrePillsUI(targetGenre) {
  const pillButtons = document.querySelectorAll('#genrePillsBar .filter-pill');
  pillButtons.forEach(function (btn) {
    if (btn.getAttribute('data-genre') === targetGenre) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function renderBrowseResults(movies) {
  const searchInput = document.getElementById('browseSearchInput');
  const sortSelect = document.getElementById('browseSortSelect');
  const typeSelect = document.getElementById('browseTypeSelect');

  const searchVal = searchInput ? searchInput.value.trim() : '';
  const sortVal = sortSelect ? sortSelect.value : 'featured';
  const typeVal = typeSelect ? typeSelect.value : 'all';

  let filtered = movies.filter(function (movie) {
    const matchGenre = browseActiveGenre === 'all' || movie.genre === browseActiveGenre;
    const matchType = typeVal === 'all' || movie.type === typeVal;
    return matchGenre && matchType && matchesSearch(movie, searchVal);
  });

  filtered = sortMovies(filtered, sortVal);

  const grid = document.getElementById('browseGrid');
  const noResults = document.getElementById('noResultsState');
  const countBadge = document.getElementById('resultsCountBadge');

  if (countBadge) {
    countBadge.textContent = 'Showing ' + filtered.length + ' of ' + movies.length + ' Movies';
  }

  if (filtered.length === 0) {
    if (grid) grid.innerHTML = '';
    if (noResults) noResults.classList.remove('d-none');
  } else {
    if (noResults) noResults.classList.add('d-none');
    renderMovieGrid(grid, filtered, false);
  }

  syncWatchlistButtons();
}

function initSearchPage(movies) {
  const grid = document.getElementById('searchResultsGrid');
  if (!grid) return;

  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const typeFilter = document.getElementById('typeFilter');
  const yearFilter = document.getElementById('yearFilter');
  const sortFilter = document.getElementById('sortFilter');
  const ratingRange = document.getElementById('ratingRange');
  const ratingValLabel = document.getElementById('ratingRangeValue');
  const resetBtn = document.getElementById('resetSearchBtn');

  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q');
  const genreParam = urlParams.get('genre');

  if (qParam && searchInput) searchInput.value = qParam;
  if (genreParam && genreFilter) genreFilter.value = resolveGenreName(genreParam);

  function runFilter() {
    filterAndRenderSearch(movies);
  }

  if (searchInput) searchInput.addEventListener('input', runFilter);
  if (genreFilter) genreFilter.addEventListener('change', runFilter);
  if (typeFilter) typeFilter.addEventListener('change', runFilter);
  if (yearFilter) yearFilter.addEventListener('change', runFilter);
  if (sortFilter) sortFilter.addEventListener('change', runFilter);

  if (ratingRange) {
    ratingRange.addEventListener('input', function () {
      if (ratingValLabel) {
        ratingValLabel.textContent = parseFloat(ratingRange.value).toFixed(1) + '+';
      }
      runFilter();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      if (genreFilter) genreFilter.value = 'all';
      if (typeFilter) typeFilter.value = 'all';
      if (yearFilter) yearFilter.value = 'all';
      if (sortFilter) sortFilter.value = 'featured';
      if (ratingRange) ratingRange.value = '0';
      if (ratingValLabel) ratingValLabel.textContent = '0.0+';
      runFilter();
      showToast('Filters reset.', 'info');
    });
  }

  const searchForm = document.getElementById('searchFilterForm');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  const emptySearchResetBtn = document.getElementById('emptySearchResetBtn');
  if (emptySearchResetBtn && resetBtn) {
    emptySearchResetBtn.addEventListener('click', function () { resetBtn.click(); });
  }

  runFilter();
}

function filterAndRenderSearch(movies) {
  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const typeFilter = document.getElementById('typeFilter');
  const yearFilter = document.getElementById('yearFilter');
  const sortFilter = document.getElementById('sortFilter');
  const ratingRange = document.getElementById('ratingRange');

  const keyword = searchInput ? searchInput.value.trim() : '';
  const genre = genreFilter ? genreFilter.value : 'all';
  const type = typeFilter ? typeFilter.value : 'all';
  const yearSelection = yearFilter ? yearFilter.value : 'all';
  const sortBy = sortFilter ? sortFilter.value : 'featured';
  const minRating = ratingRange ? parseFloat(ratingRange.value) || 0 : 0;

  let results = movies.filter(function (movie) {
    const matchesGenre = genre === 'all' || movie.genre === genre;
    const matchesType = type === 'all' || movie.type === type;
    const matchesRating = movie.imdb >= minRating;

    let matchesYear = true;
    if (yearSelection === '2024') matchesYear = movie.year === 2024;
    else if (yearSelection === '2023') matchesYear = movie.year === 2023;
    else if (yearSelection === '2022') matchesYear = movie.year === 2022;
    else if (yearSelection === 'older') matchesYear = movie.year <= 2021;

    return matchesSearch(movie, keyword) && matchesGenre && matchesType && matchesYear && matchesRating;
  });

  results = sortMovies(results, sortBy);

  const grid = document.getElementById('searchResultsGrid');
  const noResults = document.getElementById('noSearchState');
  const badge = document.getElementById('searchCountBadge');

  if (badge) {
    const label = results.length === 1 ? ' Movie Found' : ' Movies Found';
    badge.textContent = results.length + label;
  }

  if (results.length === 0) {
    if (grid) grid.innerHTML = '';
    if (noResults) noResults.classList.remove('d-none');
  } else {
    if (noResults) noResults.classList.add('d-none');
    renderMovieGrid(grid, results, false);
  }

  syncWatchlistButtons();
}

function renderMyListPage() {
  const grid = document.getElementById('watchlistGrid');
  if (!grid) return;

  const movies = getMovies();
  const savedIds = getWatchlist();
  const emptyState = document.getElementById('emptyWatchlistState');
  const countBadge = document.getElementById('watchlistCountBadge');
  const clearBtn = document.getElementById('clearAllWatchlistBtn');

  if (countBadge) {
    const label = savedIds.length === 1 ? ' Movie Saved' : ' Movies Saved';
    countBadge.textContent = savedIds.length + label;
  }

  if (savedIds.length === 0) {
    grid.innerHTML = '';
    if (emptyState) emptyState.classList.remove('d-none');
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.classList.add('d-none');
  if (clearBtn) clearBtn.style.display = 'inline-flex';

  const savedMovies = movies.filter(function (movie) {
    return savedIds.includes(String(movie.id));
  });

  renderMovieGrid(grid, savedMovies, true);
}

function initMyListPage() {
  renderMyListPage();
  const clearAllBtn = document.getElementById('clearAllWatchlistBtn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', confirmClearWatchlist);
  }
  const confirmExecuteBtn = document.getElementById('confirmClearExecuteBtn');
  if (confirmExecuteBtn) {
    confirmExecuteBtn.addEventListener('click', executeClearWatchlist);
  }
}

function confirmClearWatchlist() {
  const modalEl = document.getElementById('confirmClearModal');
  if (modalEl && window.bootstrap && bootstrap.Modal) {
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }
}

function executeClearWatchlist() {
  saveWatchlist([]);
  const modalEl = document.getElementById('confirmClearModal');
  if (modalEl && window.bootstrap && bootstrap.Modal) {
    const bsModal = bootstrap.Modal.getInstance(modalEl);
    if (bsModal) bsModal.hide();
  }
  showToast('All movies removed from your list.', 'info');
  renderMyListPage();
}

function initTitlePage(movies) {
  if (!movies || movies.length === 0) return;

  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('id') || '4';
  const movie = movies.find(function (m) { return String(m.id) === String(movieId); }) || movies[0];
  if (!movie) return;

  document.title = 'Maluti Stream | ' + movie.title + ' (' + movie.year + ')';

  const breadcrumbTitle = document.getElementById('breadcrumbTitle');
  const detailTitle = document.getElementById('detailTitle');
  const sidebarTitle = document.getElementById('sidebarTitle');
  const sidebarSub = document.getElementById('sidebarSub');
  const detailBadge = document.getElementById('detailBadge');
  const detailImdb = document.getElementById('detailImdb');
  const detailRating = document.getElementById('detailRating');
  const detailGenre = document.getElementById('detailGenre');
  const detailYear = document.getElementById('detailYear');
  const detailDuration = document.getElementById('detailDuration');
  const heroBanner = document.getElementById('detailHeroBanner');
  const posterEl = document.getElementById('detailPosterImg');
  const detailDescription = document.getElementById('detailDescription');
  const detailDirector = document.getElementById('detailDirector');
  const detailCast = document.getElementById('detailCast');
  const detailType = document.getElementById('detailType');
  const tagsContainer = document.getElementById('detailTags');
  const iframeEl = document.getElementById('mainTrailerIframe');
  const heroWatchlistBtn = document.getElementById('detailWatchlistBtn');
  const sidebarWatchlistBtn = document.getElementById('sidebarWatchlistBtn');

  if (breadcrumbTitle) breadcrumbTitle.textContent = movie.title;
  if (detailTitle) detailTitle.textContent = movie.title;
  if (sidebarTitle) sidebarTitle.textContent = movie.title;
  if (sidebarSub) sidebarSub.textContent = movie.year + ' • ' + movie.genre;
  if (detailBadge) detailBadge.textContent = movie.badge || movie.genre;

  const ratingScore = movie.imdb ? movie.imdb.toFixed(1) : '8.0';
  if (detailImdb) detailImdb.innerHTML = '<i class="bi bi-star-fill text-warning"></i> ' + ratingScore + ' IMDB';
  if (detailRating) detailRating.textContent = movie.rating;
  if (detailGenre) detailGenre.textContent = movie.genre;
  if (detailYear) detailYear.textContent = movie.year;
  if (detailDuration) detailDuration.textContent = movie.duration;

  const backdropPath = movie.backdrop || movie.id + '.jpeg';
  if (heroBanner) heroBanner.style.backgroundImage = "url('" + backdropPath + "')";

  const posterPath = movie.poster || movie.id + '.jpeg';
  if (posterEl) {
    posterEl.src = posterPath;
    posterEl.alt = movie.title + ' Poster';
    posterEl.onerror = function () {
      this.onerror = null;
      this.src = movie.id + '.jpg';
    };
  }

  if (detailDescription) detailDescription.textContent = movie.description;
  if (detailDirector) detailDirector.textContent = movie.director;
  if (detailCast) detailCast.textContent = (movie.cast || []).join(', ');
  if (detailType) detailType.textContent = movie.type;

  if (tagsContainer) {
    tagsContainer.innerHTML = (movie.tags || []).map(function (t) {
      return '<span class="badge bg-secondary">' + t + '</span>';
    }).join(' ');
  }

  if (iframeEl && movie.trailerUrl) {
    loadTrailerIntoIframe(iframeEl, movie.trailerUrl, false);
  }

  const restartBtn = document.getElementById('restartVideoBtn');
  if (restartBtn) {
    restartBtn.addEventListener('click', restartVideo);
  }

  function updateDetailButtons() {
    setDetailWatchlistButton(heroWatchlistBtn, movie.id, 'btn btn-maluti_stream-secondary btn-watchlist-detail');
    if (sidebarWatchlistBtn) {
      const inList = isInWatchlist(movie.id);
      sidebarWatchlistBtn.className = 'btn ' + (inList ? 'btn-danger' : 'btn-maluti_stream-primary');
      sidebarWatchlistBtn.innerHTML = inList
        ? '<i class="bi bi-check2 me-1"></i> Added to My List'
        : '<i class="bi bi-bookmark-plus me-1"></i> Add to My List';
    }
  }

  if (heroWatchlistBtn) {
    heroWatchlistBtn.onclick = function () {
      toggleWatchlist(movie.id, movie.title);
      updateDetailButtons();
    };
  }
  if (sidebarWatchlistBtn) {
    sidebarWatchlistBtn.onclick = function () {
      toggleWatchlist(movie.id, movie.title);
      updateDetailButtons();
    };
  }

  updateDetailButtons();

  const select = document.getElementById('switchTitleSelect');
  if (select) {
    const options = movies.map(function (m) {
      const selected = String(m.id) === String(movie.id) ? ' selected' : '';
      return '<option value="' + m.id + '"' + selected + '>' + m.title + ' (' + m.year + ') - ' + m.genre + '</option>';
    }).join('');

    select.innerHTML = '<option value="">Choose another movie...</option>' + options;
    select.addEventListener('change', function (e) {
      if (e.target.value) {
        window.location.href = 'Title.html?id=' + e.target.value;
      }
    });
  }

  const relatedGrid = document.getElementById('relatedTitlesGrid');
  if (relatedGrid) {
    let related = movies.filter(function (m) {
      return m.genre === movie.genre && String(m.id) !== String(movie.id);
    });
    if (related.length < 3) {
      const extra = movies.filter(function (m) {
        return String(m.id) !== String(movie.id) && !related.includes(m);
      });
      related = related.concat(extra);
    }
    renderMovieGrid(relatedGrid, related.slice(0, 4), false);
    syncWatchlistButtons();
  }
}

function restartVideo() {
  const iframeEl = document.getElementById('mainTrailerIframe');
  if (iframeEl && iframeEl.src) {
    const src = iframeEl.src;
    iframeEl.src = '';
    iframeEl.src = src;
  }
}

function initAboutPage() {
  const form = document.getElementById('contactHelpForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('contactName');
    const email = document.getElementById('contactEmail');
    const message = document.getElementById('contactMessage');

    const nameValid = name.value.trim().length >= 3;
    const emailValid = isValidEmail(email.value.trim());
    const messageValid = message.value.trim().length >= 10;

    setFieldValid(name, nameValid, false);
    setFieldValid(email, emailValid, false);
    setFieldValid(message, messageValid, false);

    if (!nameValid || !emailValid || !messageValid) {
      showToast('Please correct the highlighted form errors.', 'warning');
      return;
    }

    showToast('Thank you, ' + name.value.trim() + '! Your message has been received. Our team will get back to you shortly.', 'success');
    form.reset();
  });
}

function renderAuthSessionState() {
  const activeCard = document.getElementById('activeSessionCard');
  const formsContainer = document.getElementById('authFormsContainer');
  if (!activeCard && !formsContainer) return;

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch (e) {
    user = null;
  }

  if (user && user.isLoggedIn) {
    if (formsContainer) formsContainer.classList.add('d-none');
    if (activeCard) {
      activeCard.classList.remove('d-none');
      const nameEl = document.getElementById('sessionUserName');
      const emailEl = document.getElementById('sessionUserEmail');
      if (nameEl) nameEl.textContent = 'Welcome, ' + user.name + '!';
      if (emailEl) emailEl.textContent = user.email + ' • Preferred: ' + (user.genre || 'All Genres');
    }
  } else {
    if (activeCard) activeCard.classList.add('d-none');
    if (formsContainer) formsContainer.classList.remove('d-none');
  }
}

function switchAuthTab(mode) {
  const tabSignIn = document.getElementById('tabSignInBtn');
  const tabSignUp = document.getElementById('tabSignUpBtn');
  const formSignIn = document.getElementById('signInForm');
  const formSignUp = document.getElementById('signUpForm');
  const alertBox = document.getElementById('formAlertBox');

  if (alertBox) alertBox.classList.add('d-none');

  if (mode === 'signin') {
    if (tabSignIn) tabSignIn.classList.add('active');
    if (tabSignUp) tabSignUp.classList.remove('active');
    if (formSignIn) formSignIn.classList.remove('d-none');
    if (formSignUp) formSignUp.classList.add('d-none');
  } else {
    if (tabSignIn) tabSignIn.classList.remove('active');
    if (tabSignUp) tabSignUp.classList.add('active');
    if (formSignIn) formSignIn.classList.add('d-none');
    if (formSignUp) formSignUp.classList.remove('d-none');
  }
}

function showFormAlert(alertBox, isSuccess, html) {
  if (!alertBox) return;
  alertBox.className = 'alert ' + (isSuccess ? 'alert-success' : 'alert-danger') + ' py-2 small';
  alertBox.innerHTML = html;
  alertBox.classList.remove('d-none');
}

function initAuthPage() {
  const formsContainer = document.getElementById('authFormsContainer');
  if (!formsContainer) return;

  renderAuthSessionState();

  const sessionLogoutBtn = document.getElementById('sessionLogoutBtn');
  if (sessionLogoutBtn) {
    sessionLogoutBtn.addEventListener('click', logoutUser);
  }

  const tabSignIn = document.getElementById('tabSignInBtn');
  const tabSignUp = document.getElementById('tabSignUpBtn');
  const signInForm = document.getElementById('signInForm');
  const signUpForm = document.getElementById('signUpForm');
  const alertBox = document.getElementById('formAlertBox');
  const forgotBtn = document.getElementById('forgotPasswordBtn');

  if (tabSignIn) tabSignIn.addEventListener('click', function () { switchAuthTab('signin'); });
  if (tabSignUp) tabSignUp.addEventListener('click', function () { switchAuthTab('signup'); });

  if (forgotBtn) {
    forgotBtn.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('Password recovery is disabled in demo mode.', 'warning');
    });
  }

  if (signInForm) {
    signInForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = document.getElementById('signInEmail');
      const pass = document.getElementById('signInPassword');

      const emailValid = isValidEmail(email.value.trim());
      const passValid = pass.value.length >= 6;

      setFieldValid(email, emailValid, true);
      setFieldValid(pass, passValid, true);

      if (!emailValid || !passValid) {
        showFormAlert(alertBox, false, '<i class="bi bi-exclamation-triangle-fill me-1"></i> Please correct highlighted errors above.');
        return;
      }

      const userName = email.value.split('@')[0] || 'Subscriber';
      const user = {
        name: userName,
        email: email.value.trim(),
        isLoggedIn: true,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      checkActiveUser();

      showFormAlert(alertBox, true, '<i class="bi bi-check-circle-fill me-1"></i> Authentication successful! Welcome back, <strong>' + userName + '</strong>.');
      showToast('Welcome back, ' + userName + '!', 'success');

      setTimeout(renderAuthSessionState, 1000);
    });
  }

  if (signUpForm) {
    signUpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('signUpName');
      const email = document.getElementById('signUpEmail');
      const pass = document.getElementById('signUpPassword');
      const confirmPass = document.getElementById('signUpConfirmPassword');
      const genreInput = document.getElementById('signUpGenre');
      const terms = document.getElementById('termsCheck');

      const nameValid = name.value.trim().length >= 3;
      const emailValid = isValidEmail(email.value.trim());
      const passValid = pass.value.length >= 6;
      const confirmValid = Boolean(confirmPass.value) && confirmPass.value === pass.value;
      const termsValid = !terms || terms.checked;

      setFieldValid(name, nameValid, true);
      setFieldValid(email, emailValid, true);
      setFieldValid(pass, passValid, true);
      setFieldValid(confirmPass, confirmValid, true);
      setFieldValid(terms, termsValid, false);

      if (!nameValid || !emailValid || !passValid || !confirmValid || !termsValid) {
        showFormAlert(alertBox, false, '<i class="bi bi-exclamation-triangle-fill me-1"></i> Please correct the highlighted errors.');
        return;
      }

      const user = {
        name: name.value.trim(),
        email: email.value.trim(),
        genre: genreInput ? genreInput.value : 'All Genres',
        isLoggedIn: true,
        registeredAt: new Date().toISOString()
      };
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      checkActiveUser();

      showFormAlert(alertBox, true, '<i class="bi bi-check-circle-fill me-1"></i> Demo account created successfully! Welcome to Maluti Stream, <strong>' + user.name + '</strong>.');
      showToast('Account created for ' + user.name + '!', 'success');

      setTimeout(renderAuthSessionState, 1200);
    });
  }
}

function setupGlobalDelegation() {
  document.addEventListener('click', function (e) {
    const playBtn = e.target.closest('.play-circle-btn[data-trailer-id], .btn-watch-trailer[data-trailer-id]');
    if (playBtn) {
      openTrailerModal(playBtn.getAttribute('data-trailer-id'));
      return;
    }

    const toggleBtn = e.target.closest('.btn-watchlist-toggle[data-id]');
    if (toggleBtn) {
      toggleWatchlist(toggleBtn.getAttribute('data-id'), toggleBtn.getAttribute('data-title'));
      return;
    }

    const removeBtn = e.target.closest('.btn-remove-watchlist[data-id]');
    if (removeBtn) {
      toggleWatchlist(removeBtn.getAttribute('data-id'), removeBtn.getAttribute('data-title'));
    }
  });

  document.addEventListener('error', function (e) {
    const img = e.target;
    if (img && img.tagName === 'IMG' && img.dataset && img.dataset.fallback) {
      const fallback = img.dataset.fallback;
      delete img.dataset.fallback;
      img.src = fallback;
    }
  }, true);
}

document.addEventListener('DOMContentLoaded', function () {
  setupGlobalDelegation();
  updateWatchlistBadge();
  checkActiveUser();
  setupModalCloseHandler();

  const movies = getMovies();

  if (document.getElementById('trendingGrid') || document.getElementById('heroBanner')) {
    initHomePage(movies);
  }
  if (document.getElementById('browseGrid')) {
    initBrowsePage(movies);
  }
  if (document.getElementById('searchResultsGrid')) {
    initSearchPage(movies);
  }
  if (document.getElementById('watchlistGrid')) {
    initMyListPage();
  }
  if (document.getElementById('detailTitle') || document.getElementById('detailPosterImg')) {
    initTitlePage(movies);
  }
  if (document.getElementById('contactHelpForm')) {
    initAboutPage();
  }
  if (document.getElementById('authFormsContainer') || document.getElementById('signInForm')) {
    initAuthPage();
  }
});