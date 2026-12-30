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

  // Filter project cards without changing their content or status labels.
  const filterButtons = document.querySelectorAll(".filter-chip");
  const projectCards = document.querySelectorAll(".project-card[data-project-status]");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach(card => {
      const filteredOut = filter !== "all" && card.dataset.projectStatus !== filter;
      card.hidden = filteredOut;
      card.classList.toggle("is-filtered-out", filteredOut);
    });
  }));

  // Load public profile information directly from GitHub's public API.
  const repoList = document.getElementById("githubReposList");
  const githubStatus = document.getElementById("githubStatus");
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  };
  const loadGithubProfile = async () => {
    if (!repoList) return;
    try {
      const [profileResponse, reposResponse] = await Promise.all([
        fetch("https://api.github.com/users/dhayanithin2007"),
        fetch("https://api.github.com/users/dhayanithin2007/repos?sort=updated&per_page=6")
      ]);
      if (!profileResponse.ok || !reposResponse.ok) throw new Error("GitHub API unavailable");
      const profile = await profileResponse.json();
      const repos = await reposResponse.json();
      setText("githubRepos", profile.public_repos ?? "—");
      setText("githubFollowers", profile.followers ?? "—");
      setText("githubFollowing", profile.following ?? "—");
      const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
      repoList.innerHTML = repos.length ? repos.map(repo => `
        <article class="repo-card">
          <a href="${safe(repo.html_url)}" target="_blank" rel="noreferrer">${safe(repo.name)}</a>
          <p>${safe(repo.description || "A public project from my GitHub workspace.")}</p>
          <small>★ ${repo.stargazers_count} &nbsp; · &nbsp; ${safe(repo.language || "Project")}</small>
        </article>`).join("") : '<div class="repo-loading">No public repositories to display yet.</div>';
      if (githubStatus) githubStatus.textContent = "Updated live from GitHub";
    } catch (error) {
      repoList.innerHTML = '<div class="repo-error">Live GitHub details could not be loaded right now. Visit my profile to see the latest work.</div>';
      if (githubStatus) githubStatus.textContent = "Live data temporarily unavailable";
    }
  };
  loadGithubProfile();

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
/* Hybrid page navigation: each main section opens as a page, while its content remains scrollable. */
(() => {
  const main = document.querySelector("main");
  if (!main) return;
  const pages = Array.from(main.querySelectorAll(":scope > section[id]"));
  if (pages.length < 2) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.add("page-navigation-enabled");
  const showPage = (id, shouldScroll = true) => {
    const active = pages.find(page => page.id === id) || pages[0];
    pages.forEach(page => {
      const isActive = page === active;
      page.hidden = !isActive;
      page.setAttribute("aria-hidden", String(!isActive));
    });
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      const current = link.getAttribute("href") === "#" + active.id;
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (shouldScroll) window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };
  const syncPage = () => showPage(decodeURIComponent(location.hash.slice(1)), true);
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!pages.some(page => page.id === id)) return;
    event.preventDefault();
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    showPage(id, true);
  });
  showPage(decodeURIComponent(location.hash.slice(1)) || "home", false);
  window.addEventListener("hashchange", syncPage);
  window.addEventListener("popstate", syncPage);
})();


/* Submit portfolio enquiries to the shared VEXORIANT secure contact API. */
(() => {
  const form = document.getElementById("portfolioContactForm");
  if (!form) return;
  const status = document.getElementById("portfolioContactStatus");
  const button = form.querySelector('button[type="submit"]');
  const API_URL = "https://qorgtmvilvvvrlukzlhl.supabase.co/functions/v1/vexoriant-api";
  const PUBLIC_API_KEY = "sb_publishable_hdSSiXZ-dsw5Qd22SYi62Q_GYkbBZ9X";
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    button.textContent = "Sending…";
    status.textContent = "";
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": PUBLIC_API_KEY },
        body: JSON.stringify({ ...values, action: "contact", source: "portfolio" })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Message could not be sent. Please try again.");
      status.textContent = "Thank you. Your message has been received.";
      form.reset();
    } catch (error) {
      status.textContent = error.message || "Something went wrong. Please email me directly.";
    } finally {
      button.disabled = false;
      button.textContent = "Send message ↗";
    }
  });
})();
