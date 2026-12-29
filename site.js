const section = document.getElementById('work');
const articles = [...section.querySelectorAll('article')];
const toggle = document.getElementById('toggle');
const heading = document.getElementById('collection');
const modal = document.querySelector('dialog');
const caption = modal.querySelector('.caption');
const hero = modal.querySelector('img');
const detailTitle = document.getElementById('detail-name');
const detailBody = modal.querySelector('.info');
const position = modal.querySelector('.position');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let active = [];
let opener;

function setCollection(all) {
  articles.forEach(article => {
    article.hidden = !all && article.classList.contains('archive');
    if (all) article.querySelector('img').loading = 'eager';
  });
  active = articles.filter(article => !article.hidden);
  toggle.setAttribute('aria-expanded', String(all));
  heading.textContent = all ? 'All projects' : 'Selected work';
  toggle.textContent = all ? 'Show selected' : 'All projects ';
  if (!all) {
    const count = document.createElement('span');
    count.textContent = '(' + articles.length + ')';
    toggle.append(count);
  }
}

function displayProject(next) {
  index = (next + active.length) % active.length;
  const project = active[index];
  const name = project.querySelector('h3').textContent;
  hero.src = 'assets/' + project.id + '.webp';
  detailTitle.textContent = name;
  const description = project.querySelector('.description');
  detailBody.replaceChildren(...[...description.children].map(child => child.cloneNode(true)));
  position.textContent = (index + 1) + ' / ' + active.length;
  modal.scrollTop = 0;
  if (modal.open && !motion.matches && caption.animate) {
    caption.animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:185});
  }
}

function linkedWork() {
  const target = document.getElementById(location.hash.slice(1));
  return target?.closest('article');
}

function followProjectLink() {
  const project = linkedWork();
  if (!project) return;
  if (project.hidden) setCollection(true);
  project.scrollIntoView({block:'center'});
  if (location.hash.endsWith('-info')) {
    opener = project.querySelector('.project');
    displayProject(active.indexOf(project));
    if (!modal.open) modal.showModal();
  }
}

if (typeof modal.showModal === 'function') {
  setCollection(Boolean(linkedWork()?.classList.contains('archive')));
  toggle.hidden = false;
  toggle.addEventListener('click', () => setCollection(toggle.getAttribute('aria-expanded') !== 'true'));

  for (const item of articles) {
    if (item.classList.contains('private')) {
      const lock = item.querySelector('.privacy svg').cloneNode(true);
      const kind = item.querySelector('.kind');
      kind.prepend(lock);
      kind.title = 'Private project';
    }
    item.querySelector('.description').hidden = true;
    const link = item.querySelector('.project');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      displayProject(active.indexOf(item));
      modal.showModal();
    });
  }

  modal.querySelector('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  modal.addEventListener('close', () => opener?.focus({preventScroll:true}));
  modal.querySelector('.next').addEventListener('click', () => displayProject(index+1));
  modal.querySelector('.previous').addEventListener('click', () => displayProject(index-1));
  modal.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      displayProject(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  window.addEventListener('hashchange', followProjectLink);
  followProjectLink();
}
