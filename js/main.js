/* Cambridge Mortgage, Inc. — shared UI behavior */
(function () {
  "use strict";

  // Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // Close after choosing a link
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Current year in footer
  var yearEls = document.querySelectorAll("[data-year]");
  for (var i = 0; i < yearEls.length; i++) {
    yearEls[i].textContent = String(new Date().getFullYear());
  }

  // Reveal-on-scroll
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Prevent double-submission on FormSubmit forms (blocks rapid double-clicks
  // and repeat Enter-key submits, and disables the button with feedback).
  var fsForms = document.querySelectorAll('form[action*="formsubmit.co"]');
  for (var f = 0; f < fsForms.length; f++) {
    (function (form) {
      var submitting = false;
      form.addEventListener("submit", function (e) {
        if (submitting) {
          e.preventDefault();
          return false;
        }
        submitting = true;
        var btn = form.querySelector('button[type="submit"], input[type="submit"]');
        if (btn) {
          btn.setAttribute("aria-busy", "true");
          if (!btn.dataset.originalLabel) {
            btn.dataset.originalLabel = btn.textContent;
          }
          btn.textContent = "Submitting…";
          btn.disabled = true;
        }
      });
    })(fsForms[f]);
  }
})();
