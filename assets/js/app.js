(function () {
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.querySelector("[data-site-nav]");
  const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

  document.querySelectorAll(".site-nav a").forEach((link) => {
    const page = link.getAttribute("href").split("?")[0].toLowerCase();
    if (page === currentPage) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Cerrar menu" : "Abrir menu");
    });

    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const storage = {
    get(key, fallback) {
      try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        return false;
      }
      return true;
    }
  };

  const cartCountNodes = document.querySelectorAll("[data-cart-count]");
  const updateCartCount = () => {
    const items = storage.get("patitasSanasCarrito", []);
    cartCountNodes.forEach((node) => {
      node.textContent = String(items.length);
    });
  };

  updateCartCount();

  const toast = document.querySelector("[data-toast]");
  let toastTimeout;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  };

  document.querySelectorAll("[data-add-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = button.dataset.product || "Producto";
      const items = storage.get("patitasSanasCarrito", []);
      items.push({ product, addedAt: new Date().toISOString() });
      storage.set("patitasSanasCarrito", items);
      updateCartCount();
      showToast(`${product} agregado al carrito.`);
    });
  });

  const filterButtons = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll("[data-category]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      productCards.forEach((card) => {
        const visible = filter === "todos" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  const appointmentForm = document.querySelector("[data-appointment-form]");
  const confirmation = document.querySelector("[data-confirmation]");
  const dateInput = document.querySelector("#fecha");
  const serviceSelect = document.querySelector("#servicio");

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get("servicio");
    if (requestedService) {
      Array.from(serviceSelect.options).forEach((option) => {
        if (option.textContent.toLowerCase() === requestedService.toLowerCase()) {
          serviceSelect.value = option.textContent;
        }
      });
    }
  }

  if (appointmentForm && confirmation) {
    const setSummary = (data) => {
      const summaryPet = document.querySelector("[data-summary-pet]");
      const summaryService = document.querySelector("[data-summary-service]");
      const summaryDate = document.querySelector("[data-summary-date]");
      if (summaryPet) summaryPet.textContent = data.mascota;
      if (summaryService) summaryService.textContent = data.servicio;
      if (summaryDate) summaryDate.textContent = `${data.fecha}, ${data.hora}`;
    };

    appointmentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(appointmentForm).entries());
      storage.set("patitasSanasUltimaCita", data);
      setSummary(data);
      confirmation.hidden = false;
      confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
      appointmentForm.reset();
      if (dateInput) dateInput.dispatchEvent(new Event("input"));
    });

    const newAppointmentButton = document.querySelector("[data-new-appointment]");
    if (newAppointmentButton) {
      newAppointmentButton.addEventListener("click", () => {
        confirmation.hidden = true;
        appointmentForm.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const success = document.querySelector("[data-contact-success]");
      contactForm.reset();
      if (success) {
        success.hidden = false;
      }
    });
  }
})();
