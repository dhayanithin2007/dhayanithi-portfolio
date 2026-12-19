(() => {
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  menuToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const progress = document.getElementById("scrollProgress");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const revealTargets = document.querySelectorAll(".section-heading,.about-text,.stat-card,.skill-panel,.project-card,.timeline-item,.recognition-card,.cert-row");
  revealTargets.forEach(el => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add("visible"));
  }

  const canvas = document.getElementById("starfield");
  const ctx = canvas?.getContext("2d");
  if (canvas && ctx && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let width = 0, height = 0, stars = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(95, Math.floor(width * height / 11500)) }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        r: Math.random() * 1.15 + .25, a: Math.random() * .55 + .15,
        s: Math.random() * .16 + .025
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach(star => {
        star.y -= star.s;
        if (star.y < -2) { star.y = height + 2; star.x = Math.random() * width; }
        ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(157, 224, 225," + star.a + ")";
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    resize(); window.addEventListener("resize", resize); draw();
  }

  // Rotating role text adds a subtle animated introduction.
  const role = document.getElementById("roleText");
  const roles = ["Electrical & Electronics Engineering Student","Web Developer & Creative Builder","Exploring AI, Embedded Systems & IoT","Interested in Smart Energy Solutions"];
  if (role && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let roleIndex = 0;
    setInterval(() => {
      role.style.opacity = "0";
      role.style.transform = "translateY(5px)";
      setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        role.textContent = roles[roleIndex];
        role.style.transition = "opacity .35s ease, transform .35s ease";
        role.style.opacity = "1";
        role.style.transform = "translateY(0)";
      }, 260);
    }, 3200);
  }

})();