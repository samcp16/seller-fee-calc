/* SellerFeeCalc — shared shell, calculators wiring and JSON-LD helpers. */
(function () {
  "use strict";

  var api = globalThis.SellerFeeCalc;
  if (!api) {
    console.error("SellerFeeCalc.rates.js must load before common.js");
    return;
  }

  function rootPrefix() {
    return document.body.dataset.root || "";
  }

  function href(path) {
    var prefix = rootPrefix();
    if (!path || /^https?:|^mailto:|^#/.test(path)) return path;
    return prefix + path;
  }

  function element(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { node.appendChild(child); });
    return node;
  }

  function buildHeader() {
    var slot = document.getElementById("site-header");
    if (!slot) return;
    var brand = element("a", { class: "brand", href: href("index.html"), text: api.SITE.name });
    var nav = element("nav", { class: "nav", "aria-label": "Main" });
    [
      { label: "Tools", path: "index.html" },
      { label: "About", path: "about/index.html" },
      { label: "Contact", path: "contact/index.html" },
      { label: "Privacy", path: "privacy/index.html" }
    ].forEach(function (item) {
      var anchor = element("a", { href: href(item.path), text: item.label });
      if (document.body.dataset.active === item.label.toLowerCase()) anchor.className = "active";
      nav.appendChild(anchor);
    });
    slot.appendChild(brand);
    slot.appendChild(nav);
  }

  function buildFooter() {
    var slot = document.getElementById("site-footer");
    if (!slot) return;
    var year = new Date().getFullYear();
    slot.appendChild(element("p", {
      text: "© " + year + " " + api.SITE.name + ". Rates checked " + api.SITE.checked +
            ". Tools are estimates, not tax or accounting advice."
    }));
    var links = element("p", { class: "footer-links" });
    ["about/index.html", "contact/index.html", "privacy/index.html"].forEach(function (path, index) {
      if (index) links.appendChild(document.createTextNode(" · "));
      var label = ["About", "Contact", "Privacy"][index];
      links.appendChild(element("a", { href: href(path), text: label }));
    });
    links.appendChild(document.createTextNode(" · "));
    links.appendChild(element("a", {
      href: "https://solo-ai-ops-nicwxf.subscribepage.io",
      target: "_blank",
      rel: "noopener noreferrer",
      text: "Free Solo AI Ops Sampler"
    }));
    links.appendChild(document.createTextNode(" · "));
    links.appendChild(element("a", {
      href: "https://samcp16.github.io/lny-2027-kit/",
      target: "_blank",
      rel: "noopener noreferrer",
      text: "2027 Lunar New Year Brand Kit"
    }));
    slot.appendChild(links);
  }

  function collectFields(form) {
    var values = {};
    var overrides = {};
    form.querySelectorAll("[data-field]").forEach(function (input) {
      values[input.dataset.field] = input.type === "checkbox" ? input.checked : input.value;
    });
    form.querySelectorAll("[data-override]").forEach(function (input) {
      if (input.value !== "") overrides[input.dataset.override] = input.value;
    });
    return { values: values, overrides: overrides };
  }

  function resultRow(row) {
    var line = element("div", { class: "result-row" + (row.primary ? " primary" : "") });
    line.appendChild(element("span", { class: "result-label", text: row.label }));
    line.appendChild(element("strong", { class: "result-value", text: row.value }));
    return line;
  }

  function mountCalculator() {
    var slug = document.body.dataset.tool;
    if (!slug) return;
    var form = document.getElementById("calc-form");
    var output = document.getElementById("calc-result");
    var calculator = api.CALCULATORS[slug];
    if (!form || !output || !calculator) {
      if (output) output.textContent = "Calculator unavailable.";
      return;
    }

    function run() {
      var collected = collectFields(form);
      var result = calculator(collected.values, collected.overrides);
      output.textContent = "";
      if (!result.ok) {
        output.appendChild(element("p", { class: "result-error", role: "alert", text: result.error }));
        return;
      }
      result.rows.forEach(function (row) { output.appendChild(resultRow(row)); });
      var copy = element("button", { type: "button", class: "copy-btn", text: "Copy result" });
      copy.addEventListener("click", function () {
        var text = result.rows.map(function (row) { return row.label + ": " + row.value; }).join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { copy.textContent = "Copied"; });
        } else {
          copy.textContent = "Copy unavailable";
        }
      });
      output.appendChild(copy);
    }

    form.addEventListener("input", run);
    form.addEventListener("change", run);
    run();
  }

  function injectFaqJsonLd() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
    if (!items.length) return;
    var main = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map(function (item) {
        var question = item.querySelector(".faq-q");
        var answer = item.querySelector(".faq-a");
        return {
          "@type": "Question",
          name: question ? question.textContent.trim() : "",
          acceptedAnswer: {
            "@type": "Answer",
            text: answer ? answer.textContent.trim() : ""
          }
        };
      })
    };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(main, null, 2);
    script.dataset.generated = "faq";
    document.head.appendChild(script);
  }

  buildHeader();
  buildFooter();
  mountCalculator();
  injectFaqJsonLd();
})();
