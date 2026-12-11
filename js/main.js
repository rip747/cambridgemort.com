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

  // AJAX form submission via Web3Forms — no page reload, with double-submit
  // protection and inline success/error feedback.
  function setStatus(el, type, message) {
    if (!el) return;
    el.className = "form-status";
    el.textContent = "";
    if (type) {
      el.classList.add("form-status--" + type);
      el.textContent = message;
    }
  }

  var ajaxForms = document.querySelectorAll("form[data-ajax]");
  for (var f = 0; f < ajaxForms.length; f++) {
    (function (form) {
      var submitting = false;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (submitting) return false;
        submitting = true;

        var btn = form.querySelector('button[type="submit"], input[type="submit"]');
        var status = form.querySelector(".form-status");
        var originalLabel = btn ? btn.textContent : "";

        if (btn) {
          btn.setAttribute("aria-busy", "true");
          btn.textContent = "Submitting…";
          btn.disabled = true;
        }
        setStatus(status, "");

        fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (data && data.success) {
              setStatus(status, "success",
                form.getAttribute("data-success") ||
                "Thank you! Your submission has been received.");
              form.reset();
            } else {
              throw new Error((data && data.message) || "Submission failed.");
            }
          })
          .catch(function () {
            setStatus(status, "error",
              "Something went wrong and your message wasn't sent. Please try again, or call (561) 756-5428.");
          })
          .then(function () {
            submitting = false;
            if (btn) {
              btn.textContent = originalLabel;
              btn.disabled = false;
              btn.removeAttribute("aria-busy");
            }
          });
      });
    })(ajaxForms[f]);
  }
})();
