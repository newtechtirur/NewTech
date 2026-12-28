// NewTech site: scroll progress, reveals, count-up numbers, service highlight.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year and enquiry count (fixed: count the list, not a missing "q" field)
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();
  try {
    const cart = JSON.parse(localStorage.getItem("nts_cart") || "[]");
    const cnt = document.getElementById("cnt");
    if (cnt) cnt.textContent = cart.length;
  } catch (e) { /* storage blocked or corrupt: keep 0 */ }

  // Scroll progress bar and a slow parallax on the hero glow
  const bar = document.querySelector(".progress");
  const glow = document.querySelector(".glow");
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : "0");
      if (glow && !reduce) glow.style.transform = `translate3d(0, ${Math.round(y * 0.3)}px, 0)`;
      queued = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  const canObserve = "IntersectionObserver" in window && !reduce;

  // Reveal elements as they enter the screen
  const reveals = document.querySelectorAll(".reveal");
  if (!canObserve) {
    reveals.forEach(el => el.classList.add("in"));
  } else {
    const revealIO = new IntersectionObserver((entries, io) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(el => revealIO.observe(el));
  }

  // Count up numbers once they are on screen
  const countUp = el => {
    const to = Number(el.dataset.to);
    const fmt = n => n.toLocaleString("en-IN");
    if (!canObserve) { el.textContent = fmt(to); return; }
    const start = performance.now();
    const dur = 1600;
    const tick = now => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = document.querySelectorAll("[data-to]");
  if (canObserve) {
    const countIO = new IntersectionObserver((entries, io) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          countUp(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => countIO.observe(el));
  } else {
    counters.forEach(countUp);
  }

  // Light up the service that sits in the middle of the screen
  const services = document.querySelectorAll(".svc");
  if (canObserve && services.length) {
    const svcIO = new IntersectionObserver(entries => {
      entries.forEach(e => e.target.classList.toggle("on", e.isIntersecting));
    }, { rootMargin: "-40% 0px -40% 0px" });
    services.forEach(el => svcIO.observe(el));
  }

  // Service enquiry: prepare a message and hand it off to WhatsApp.
  const serviceForm = document.getElementById("serviceForm");
  if (serviceForm) {
    serviceForm.addEventListener("submit", event => {
      event.preventDefault();

      const error = document.getElementById("serviceFormError");
      const data = new FormData(serviceForm);
      const phone = String(data.get("phone") || "").trim();
      const digits = phone.replace(/\D/g, "");

      if (!serviceForm.reportValidity() || digits.length < 7 || digits.length > 15) {
        if (error) error.hidden = false;
        return;
      }
      if (error) error.hidden = true;

      const lines = [
        "Hello New Tech Systems, I would like to enquire about a service.",
        "",
        `Service required: ${data.get("service")}`,
        `Name: ${data.get("name")}`,
        `Phone: ${phone}`,
        data.get("location") ? `Location: ${data.get("location")}` : "",
        data.get("device") ? `Device / model: ${data.get("device")}` : "",
        `Issue / requirement: ${data.get("message")}`,
        "",
        "Please contact me with the next steps."
      ].filter(Boolean);

      const whatsappURL = `https://wa.me/919895064145?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(whatsappURL, "_blank", "noopener,noreferrer");
    });
  }

})();
