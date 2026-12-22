const panel = document.querySelector("dialog");
const works = Array.from(document.querySelectorAll("[data-work]"));
const pages = Array.from(document.querySelectorAll(".info-panel"));
const projectNav = document.querySelector(".project-nav");
const previousProject = document.querySelector("#previous-project");
const nextProject = document.querySelector("#next-project");
const sectionBack = document.querySelector("#section-back");
const workScroll = document.querySelector(".work");
const title = document.querySelector("#window-title");
const intro = document.querySelector("#portfolio-intro");
const featuredOrder = ["tinashe", "concerts", "bag", "b2b", "obsesion", "manifesto"];
let routing = false;

function setActive(name) {
  document.querySelectorAll("[data-nav]").forEach(a => {
    const active = a.dataset.nav === name;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

// Artwork ratios come from the actual thumbnail dimensions, so each row can
// make its two images the same height without cropping or letterboxing.
const artworkRatios = {
  tinashe:2047/1158, concerts:1400/2000, bag:1363/936,
  b2b:2048/1329, obsesion:1400/933, manifesto:900/1200,
  bulgari:2048/1198, electronic:2400/1553, avatara:2047/1637,
  artdesign:2048/762
};
const tileColors = {manifesto:"cyan", bulgari:"hot", avatara:"pink", concerts:"acid", b2b:"blue", obsesion:"hot", electronic:"cyan", artdesign:"acid"};
function portfolioTile(p) {
  const tall = ["manifesto", "electronic"].includes(p.id) ? " tall" : p.id === "artdesign" ? " wide" : "";
  return '<a class="portfolio-tile '+(tileColors[p.id] || "white")+tall+'" href="#case/'+p.id+'"><img src="design-assets/'+p.thumb+'" alt="'+p.title+' artwork"><div><h3>'+p.title+'</h3><span>'+p.category+(p.id === "bulgari" ? " · Finalist" : "")+'</span></div></a>';
}
function orderedDesignProjects() {
  const visible = PROJECTS.filter(p => !p.hidden);
  const ordered = [...visible.filter(p => p.featured), ...visible.filter(p => !p.featured)];
  const electronic = ordered.splice(ordered.findIndex(p => p.id === "electronic"), 1)[0];
  ordered.splice(ordered.findIndex(p => p.id === "bulgari") + 1, 0, electronic);
  return ordered;
}
function portfolioRows(items, render) {
  const rows = [];
  for (let i = 0; i < items.length;) {
    const id = items[i];
    const ids = id === "artdesign" || !items[i+1] || items[i+1] === "artdesign"
      ? [id] : [id, items[i+1]];
    rows.push('<div class="portfolio-row">'+ids.map(member =>
      render(member).replace('<a class=', '<a style="--art-ratio:'+ (artworkRatios[member] || 1) +'" class=')
    ).join('')+'</div>');
    i += ids.length;
  }
  return rows.join('');
}
function renderPortfolio() {
  const interaction = {
    tinashe: '<a class="portfolio-tile hot" href="#tinashe"><img src="images/tinashe-popstar-thumbnail.jpg" alt="Tinashe interactive tour poster"><div><h3>Tinashe: A Night With a Popstar</h3><span>Interactive poster</span></div></a>',
    bag: '<a class="portfolio-tile acid" href="#bag"><img src="images/bag-smiley-portfolio.jpg" alt="Interactive bag poster, arranged over the city skyline"><div><h3>What’s in My Bag?</h3><span>Interactive self-portrait</span></div></a>'
  };
  const first = featuredOrder;
  const remaining = orderedDesignProjects().filter(p => !first.includes(p.id));
  document.querySelector("#featured-grid").innerHTML = portfolioRows(first, id => interaction[id] || portfolioTile(PROJECTS.find(p => p.id === id)));
  document.querySelector("#selected-grid").innerHTML = portfolioRows(remaining.map(p => p.id), id => portfolioTile(remaining.find(p => p.id === id)));
}
function projectOrder() {
  return [...featuredOrder, ...orderedDesignProjects().filter(p => !featuredOrder.includes(p.id)).map(p => p.id)];
}
function projectRoute(id) {
  return id === "tinashe" || id === "bag" ? id : "case/" + id;
}
function projectTitle(id) {
  if (id === "tinashe") return "Tinashe: A Night With a Popstar";
  if (id === "bag") return "What’s in My Bag?";
  return PROJECTS.find(p => p.id === id)?.title || "Project";
}
function relativeProject(offset) {
  const order = projectOrder();
  const currentIndex = order.findIndex(id => projectRoute(id) === location.hash.slice(1));
  if (currentIndex < 0) return null;
  return order[(currentIndex + offset + order.length) % order.length];
}
function stepProject(offset) {
  const id = relativeProject(offset);
  if (id) location.hash = "#" + projectRoute(id);
}
function updateProjectControls(isProject) {
  projectNav.hidden = !isProject;
  sectionBack.setAttribute("aria-label", isProject ? "Back to portfolio" : "Back to home");
  sectionBack.title = isProject ? "Back to portfolio" : "Back to home";
  sectionBack.dataset.destination = isProject ? "portfolio" : "home";
  if (!isProject) return;
  const previousLabel = "Previous project: " + projectTitle(relativeProject(-1));
  const nextLabel = "Next project: " + projectTitle(relativeProject(1));
  previousProject.setAttribute("aria-label", previousLabel);
  previousProject.title = previousLabel;
  nextProject.setAttribute("aria-label", nextLabel);
  nextProject.title = nextLabel;
}
function renderCaseGroups(p) {
  if (p.groups) {
    return p.groups.map(group =>
      '<section class="case-group"><h3>'+group.title+'</h3><div class="case-group-grid '+group.layout+'">'+
      group.images.map(([file, label]) => '<figure><a href="design-assets/'+file+'" target="_blank" rel="noopener"><img loading="lazy" src="design-assets/'+file+'" alt="'+label+'"></a><figcaption>'+label+'</figcaption></figure>').join('')+
      '</div></section>'
    ).join('');
  }
  return '<div class="case-study-gallery">'+p.images.map(img => '<a href="design-assets/'+img[0]+'" target="_blank" rel="noopener"><img loading="lazy" src="design-assets/'+img[0]+'" alt="'+img[1]+'"></a>').join('')+'</div>';
}

function renderCase(id) {
  const p = PROJECTS.find(item => item.id === id && !item.hidden);
  if (!p) { location.hash = "#portfolio"; return false; }
  document.querySelector("#case-study").innerHTML =
    '<a href="#portfolio">Back to portfolio</a><h2 style="margin-top:1rem">'+p.title+'</h2><p class="lead">'+p.subtitle+'</p>'+
    (p.hero ? '<a class="case-hero-original" href="design-assets/'+p.hero+'" target="_blank" rel="noopener"><img src="design-assets/'+p.hero+'" alt="'+p.title+' full artwork">View full-size artwork</a>' : '<img src="design-assets/'+p.thumb+'" alt="'+p.title+' selected artwork">')+
    '<p>'+p.description+'</p><dl class="bio-list"><div><dt>My role</dt><dd>'+p.role+'</dd></div><div><dt>Context</dt><dd>'+p.context+'</dd></div><div><dt>Focus / tools</dt><dd>'+p.tools+'</dd></div></dl>'+
    (p.document ? '<p class="case-study-actions"><a class="book-pdf-link" href="design-assets/'+p.document+'" target="_blank" rel="noopener">View complete book (PDF)</a></p>' : '')+
    renderCaseGroups(p)+(p.notes ? '<p>'+p.notes+'</p>' : '')+(p.disclaimer ? '<p style="font-size:.9rem">'+p.disclaimer+'</p>' : '')+'<a href="#portfolio">Back to portfolio</a>';
  return true;
}

function navigate() {
  const hash = location.hash.slice(1) || "home";
  routing = true;
  if (hash === "design") {
    routing = false;
    location.hash = "#portfolio";
    return;
  }
  if (hash === "home") {
    setConcertsActive(false);
    panel.classList.remove("media-mode");
    if (panel.open) panel.close();
    setActive("home");
    routing = false;
    return;
  }
  const showAll = hash === "portfolio" || hash === "all";
  const caseRoute = hash.startsWith("case/");
  const foundWork = works.findIndex(w => w.id === hash);
  const isWork = foundWork >= 0;
  const info = caseRoute ? "case-study" : hash;
  if (!showAll && !isWork && !pages.some(p => p.id === info)) {
    routing = false;
    location.hash = "#home";
    return;
  }
  if (caseRoute && !renderCase(hash.slice(5))) { routing = false; return; }
  if (showAll) renderPortfolio();
  intro.hidden = !showAll;
  works.forEach((w, i) => {
    w.hidden = showAll || i !== foundWork;
  });
  pages.forEach(p => p.hidden = showAll || isWork || p.id !== info);
  updateProjectControls(isWork || caseRoute);
  title.textContent = showAll || isWork || caseRoute ? "Portfolio" : info === "about" ? "About me" : info === "media" ? "Media" : info === "contact" ? "Contact" : "Socials";
  setActive(showAll || isWork || caseRoute ? "portfolio" : hash);
  panel.classList.toggle("media-mode", hash === "media");
  if (!panel.open) panel.showModal();
  setConcertsActive(hash === "media");
  const focusTarget = projectNav.contains(document.activeElement) && !projectNav.hidden ? document.activeElement : sectionBack;
  focusTarget.focus({ preventScroll: true });
  workScroll.scrollTop = 0;
  requestAnimationFrame(() => { if (panel.open && location.hash.slice(1) === hash) workScroll.scrollTop = 0; });
  routing = false;
}
function openProject(name) { location.hash = name === "all" ? "#portfolio" : "#" + name; }
for (const button of document.querySelectorAll("[data-project]")) {
  button.onclick = () => openProject(button.dataset.project);
}
sectionBack.onclick = () => { location.hash = "#" + sectionBack.dataset.destination; };
previousProject.onclick = () => stepProject(-1);
nextProject.onclick = () => stepProject(1);
document.querySelector("#close").onclick = () => { location.hash = "#home"; };
panel.addEventListener("cancel", event => { event.preventDefault(); location.hash = "#home"; });
panel.addEventListener("close", () => { if (!routing && location.hash !== "#home") location.hash = "#home"; });
panel.onclick = event => { if (event.target === panel) location.hash = "#home"; };
window.addEventListener("hashchange", navigate);
navigate();
