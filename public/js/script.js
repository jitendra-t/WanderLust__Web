(() => {
  "use strict";

  // Bootstrap-style client validation for forms marked .needs-validation.
  document.querySelectorAll(".needs-validation").forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
        const firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
      } else {
        // Prevent double submits while uploads/geocoding run.
        form.querySelectorAll("[type=submit], button:not([type])").forEach((btn) => {
          btn.disabled = true;
          if (btn.dataset.loadingText) btn.textContent = btn.dataset.loadingText;
        });
      }
      form.classList.add("was-validated");
    });
  });

  // Ask before destructive actions (forms marked data-confirm).
  document.querySelectorAll("form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!window.confirm(form.dataset.confirm)) event.preventDefault();
    });
  });

  // Mobile navigation toggle.
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.getElementById("nav-actions");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  // "Display total after taxes" switch, remembered across pages.
  const taxSwitch = document.querySelector("[data-tax-toggle]");
  const grid = document.querySelector("[data-price-grid]");
  if (taxSwitch) {
    const KEY = "wanderlust:show-tax";
    const apply = (on) => {
      taxSwitch.checked = on;
      if (grid) grid.classList.toggle("show-tax", on);
    };
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "1"; } catch (e) { /* storage unavailable */ }
    apply(saved);
    taxSwitch.addEventListener("change", () => {
      apply(taxSwitch.checked);
      try { localStorage.setItem(KEY, taxSwitch.checked ? "1" : "0"); } catch (e) { /* ignore */ }
    });
  }
})();
