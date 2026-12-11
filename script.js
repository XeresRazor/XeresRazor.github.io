(function () {
  "use strict";

  var list = document.getElementById("cards");
  if (!list) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function isArray(v) { return Array.isArray(v); }

  function buildCard(item) {
    var li = el("li", "card");
    var h = el("h3", "card-title");
    var a = el("a", "card-link", String(item.title || "Untitled"));
    a.href = String(item.url || "#");
    h.appendChild(a);
    if (item.version) {
      h.appendChild(document.createTextNode(" "));
      var v = el("span", "version", "v" + String(item.version));
      v.setAttribute("title", "Version " + String(item.version));
      h.appendChild(v);
    }
    li.appendChild(h);

    if (item.description) li.appendChild(el("p", "card-desc", String(item.description)));

    if (isArray(item.tags) && item.tags.length) {
      var tags = el("ul", "tags");
      tags.setAttribute("aria-label", "Tags");
      item.tags.forEach(function (t) { tags.appendChild(el("li", "tag", String(t))); });
      li.appendChild(tags);
    }

    var meta = el("p", "card-meta");
    var hasMeta = false;
    if (item.source) {
      var s = el("a", "card-source", "Source code");
      s.href = String(item.source);
      meta.appendChild(s);
      hasMeta = true;
    }
    if (item.source && item.version) {
      if (hasMeta) meta.appendChild(document.createTextNode(" · "));
      var r = el("a", "card-source", "Release notes");
      r.href = String(item.source).replace(/\/+$/, "") + "/releases/tag/" + encodeURIComponent(String(item.version));
      meta.appendChild(r);
      hasMeta = true;
    }
    if (item.updated) {
      if (hasMeta) meta.appendChild(document.createTextNode(" · "));
      meta.appendChild(el("span", "card-updated", "Updated " + String(item.updated)));
      hasMeta = true;
    }
    if (hasMeta) li.appendChild(meta);
    return li;
  }

  function showError() {
    var box = el("li", "message");
    box.setAttribute("role", "alert");
    box.appendChild(el("p", "", "The list of designs could not be loaded. Here are direct links instead."));
    var ul = el("ul", "plain-list");
    [
      ["Gridfinity lidded bin", "/Cadovafinity/bins/lidded/"],
      ["Gridfinity standard bin", "/Cadovafinity/bins/standard/"],
      ["Gridfinity spiral vase bin", "/Cadovafinity/bins/vase/"],
      ["Gridfinity baseplate", "/Cadovafinity/baseplate/"],
      ["Model kit sprue holder", "/SprueHolder/"]
    ].forEach(function (entry) {
      var li = el("li");
      var a = el("a", "", entry[0]);
      a.href = entry[1];
      li.appendChild(a);
      ul.appendChild(li);
    });
    box.appendChild(ul);
    list.appendChild(box);
  }

  fetch("customizers.json", { headers: { "Accept": "application/json" } })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (items) {
      if (!isArray(items)) throw new Error("Unexpected data");
      items.forEach(function (item) { list.appendChild(buildCard(item)); });
    })
    .catch(showError);
})();
