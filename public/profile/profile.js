(function () {
  "use strict";

  var data = window.PROFILE_DATA;
  if (!data) return;

  function create(tag, className, value) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = value;
    return node;
  }

  document.title = data.displayName + " · 个人介绍";
  document.getElementById("display-name").textContent = data.displayName;
  document.getElementById("hero-sub").textContent = data.heroSub;
  document.getElementById("hero-meta").textContent = data.heroMeta;
  document.getElementById("summary").textContent = data.summary;
  document.getElementById("education").textContent = data.education;
  document.getElementById("year").textContent = new Date().getFullYear();

  function renderList(id, rows) {
    var list = document.getElementById(id);
    rows.forEach(function (value) {
      var item = create("li");
      item.appendChild(create("span", "skill-text", value));
      list.appendChild(item);
    });
  }

  renderList("skill-list", data.skills);
  renderList("focus-list", data.focus);

  data.projects.forEach(function (project, index) {
    var card = create("article", "project-card");
    card.appendChild(create("span", "project-no", String(index + 1).padStart(2, "0")));
    var body = create("div", "project-body");
    body.appendChild(create("h3", "project-name", project.name));
    body.appendChild(create("p", "project-desc", project.desc));
    var links = create("p", "project-links");
    project.links.forEach(function (link) {
      var anchor = create("a", "project-link", link.label + " ↗");
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      links.appendChild(anchor);
    });
    body.appendChild(links);
    card.appendChild(body);
    document.getElementById("project-list").appendChild(card);
  });

  data.links.forEach(function (link, index) {
    var card = create("a", "link-card");
    card.href = link.url;
    if (link.url.indexOf("mailto:") !== 0) {
      card.target = "_blank";
      card.rel = "noopener noreferrer";
    }
    card.appendChild(create("span", "link-no", String(index + 1).padStart(2, "0")));
    card.appendChild(create("span", "link-name", link.name));
    card.appendChild(create("span", "link-role", link.role));
    card.appendChild(create("span", "link-handle", link.handle));
    card.appendChild(create("span", "link-arrow", "↗"));
    document.getElementById("link-grid").appendChild(card);
  });
})();
