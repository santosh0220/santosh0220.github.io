const D = window.PORTFOLIO;
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const list = (a, f) => (a || []).map(f).join("");
const link = u => /^https?:\/\//i.test(u) ? esc(u) : "#";
const timeline = a => list(a, e => `<div class="card"><span class="tag">${esc(e.period)}</span><h3>${esc(e.role)}</h3><p>${esc(e.place)}</p></div>`);

document.title = `${D.name} | ${D.title}`;
document.getElementById("app").innerHTML = `
<section class="hero">
  <div>
    <h1>${esc(D.name)}</h1>
    <div class="role">${esc(D.title)} @ ${esc(D.company)}</div>
    <p class="about">${esc(D.about)}</p>
    <a class="btn main" href="#projects">View Projects</a>
  </div>
  
</section>
<section class="grid">${list(D.stats, s => `<div class="card stat"><strong>${esc(s.value)}</strong>${esc(s.label)}</div>`)}</section>
<h2>Design Flow</h2><div class="flow">${list(D.workflow, w => `<span>${esc(w)}</span>`)}</div>
<h2 id="skills">Skills</h2><div class="grid">${list(D.skills, s => `<div class="card"><h3>${esc(s.group)}</h3>${list(s.items.split(",").filter(x => x.trim()), i => `<span class="chip">${esc(i.trim())}</span>`)}</div>`)}</div>
<h2 id="projects">Projects</h2><div class="grid">${list(D.projects, p => `<div class="card"><span class="tag">${esc(p.tag)}</span><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p></div>`)}</div>
<h2 id="journey">Experience</h2><div class="grid">${timeline(D.experience)}</div>
<h2>Education</h2><div class="grid">${timeline(D.education)}</div>
<h2 id="contact">Contact</h2><div class="card"><p>${esc(D.location)}</p>
<a class="btn" href="mailto:${esc(D.email)}">${esc(D.email)}</a>${D.phone ? `<a class="btn" href="tel:${esc(D.phone)}">${esc(D.phone)}</a>` : ""}<a class="btn" href="${link(D.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${link(D.github)}" target="_blank" rel="noopener">GitHub</a></div>`;
document.getElementById("foot").textContent = `© ${new Date().getFullYear()} ${D.name}`;

// Photo: uploaded in the editor, or the file assets/photo.jpg. Nothing shows until then.
const img = new Image();
img.alt = D.name;
img.onload = () => {
  const box = document.createElement("div");
  box.className = "photo";
  box.append(img);
  document.querySelector(".hero").append(box);
  dispatchEvent(new Event("photo-ready"));
};
img.src = D.photo || "assets/photo.jpg";
