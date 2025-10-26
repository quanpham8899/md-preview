const preview = document.getElementById('preview');
const sidebarHiddenButton = document.getElementById('sidebar-toggle-button');
const previewThemeToggleButton = document.getElementById('md-theme-toggle');

const sidebar = document.getElementById('sidebar');
const listMdContainer = document.getElementById('md-list');

let sidebarCollapsed = sidebar && sidebar.getAttribute("sidebar-collapsed") === "true";
let mdTheme = localStorage.getItem('md-theme') || 'light';

// ----------------------------------------------------------------------

marked.setOptions({ gfm: true, breaks: false, headerIds: true, mangle: false });


// ----------------------------------------------------------------------
function renderMarkdown(md, sourceName = '') {
  const rawHtml = marked.parse(md || '');
  const clean = DOMPurify.sanitize(rawHtml, { USE_PROFILES: { html: true } });

  preview.innerHTML = `<div class="rendered">${clean}</div>`;

  const anchors = preview.querySelectorAll('a[href]');
  anchors.forEach(a => {
    try {
      const href = a.getAttribute('href') || '';
      const isLocal =
        href.startsWith('#') ||
        href.startsWith('/') ||
        href.startsWith(window.location.origin);

      if (!isLocal) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      } else {
        a.removeAttribute('target');
        a.removeAttribute('rel');
      }
    } catch (e) {
      console.warn('anchor post-process error', e, a);
    }
  });

  preview.querySelectorAll('pre code').forEach(block => {
    try { hljs.highlightElement(block); } catch (e) {}
  });

  if (sourceName) document.title = `MD: ${sourceName}`;
}

async function tryFetchReadme() {
  try {
    const res = await fetch('./README.md', { cache: 'no-store' });
    if (!res.ok) throw new Error('not found');
    const text = await res.text();
    renderMarkdown(text, 'README.md');
  } catch (e) {
    preview.innerHTML = `<div style="color:#9fb0c8">Could not fetch ./README.md — ${e.message}. Use Open file or drag/drop instead.</div>`;
  }
}

async function fetchMdFileLocal(path = "./weekly-planner.md") {
  try {
    const res = await fetch(path, { cache: 'no-store' });
    if (!res.ok) throw new Error('not found');
    const text = await res.text();
    renderMarkdown(text, path);
  } catch (e) {
    preview.innerHTML = `<div style="color:#9fb0c8">Could not fetch ${path} — ${e.message}. Use Open file or drag/drop instead.</div>`;
    console.error(e);
  }
}

async function getMDFiles(dir = './planner/') {
  const res = await fetch(dir, { cache: 'no-store' });
  if (!res.ok) throw new Error('not found');
  const text = await res.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'text/html');
  const links = Array.from(doc.querySelectorAll('a'));
  const mdFiles = links
    .map(link => link.getAttribute('href'))
    .filter(href => href.endsWith('.md'))
    .map(href => dir + href);
  return mdFiles;
}

function handleFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => renderMarkdown(ev.target.result, file.name);
  reader.readAsText(file);
}

// ----------------------------------------------------------------------

if (sidebarHiddenButton) {
  sidebarHiddenButton.addEventListener('click', () => {
    sidebar.setAttribute("sidebar-collapsed", !sidebarCollapsed);
    sidebarCollapsed = !sidebarCollapsed;
  });
}

if (previewThemeToggleButton) {
  previewThemeToggleButton.addEventListener('click', () => {
    mdTheme = mdTheme === 'light' ? 'dark' : 'light';
    preview.setAttribute('preview-theme', mdTheme);
    localStorage.setItem('md-theme', mdTheme);
  });
}

if (listMdContainer) {
  listMdContainer.innerHTML = `<div>No md file at root directory...</div>`

  function formatFileName(filename) {
    const nameWithoutExtension = filename.replace('.md', '');
    const words = nameWithoutExtension.split(/[-_ ]+/);
    const capitalizedWords = words.map(word => word.charAt(0).toUpperCase() + word.slice(1));
    return capitalizedWords.join(' ');
  }

  const files = getMDFiles();

  files.then(mdFiles => {
    if (mdFiles.length === 0) {
      listMdContainer.innerHTML = `<div>No md file at root directory...</div>`;
      return;
    }
    listMdContainer.innerHTML = '';
    mdFiles.forEach(mdFile => {
      const fileName = mdFile.split('/').pop();
      const fileItem = document.createElement('div');
      fileItem.className = 'md-file-item';
      fileItem.textContent = formatFileName(fileName);
      fileItem.addEventListener('click', () => {
        fetchMdFileLocal(mdFile);
      });
      listMdContainer.appendChild(fileItem);
    });
  }).catch(err => {
    listMdContainer.innerHTML = `<div style="color:#9fb0c8">Could not fetch md files — ${err.message}.</div>`;
  });
}

// ----------------------------------------------------------------------

preview.setAttribute('preview-theme', mdTheme);
async function init() {
  // Fetch github avatar
  const githubUsername = 'quanpham8899';
  const url = `https://api.github.com/users/` + `${githubUsername}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    const avatarUrl = data.avatar_url;
    const avatarImg = document.getElementById('github-avatar');
    if (avatarImg) {
      avatarImg.src = avatarUrl;
    } else {
      console.warn('Avatar image element not found');
      avatarImg.src = 'https://gravatar.com/avatar/6186ba6947c2e62f86b8c8ad54eede4f?s=200&d=robohash&r=x';
    }
  } catch (error) {
    console.error('Error fetching GitHub avatar:', error);
  }
}
init();
