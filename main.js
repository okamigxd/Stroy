const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const drawer = $("#drawer");

$("#openMenu")?.addEventListener("click", () => {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
});

$("#closeMenu")?.addEventListener("click", () => {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
});

drawer?.addEventListener("click", (e) => {
    if (e.target === drawer) {
        drawer.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
    }
});

$$("a.link[data-link]").forEach((a) => {
    a.addEventListener("click", (e) => {
        const target = a.getAttribute("href") || "";

        if (target.startsWith("#")) {
            e.preventDefault();

            document
                .querySelectorAll('section[role="page"]')
                .forEach((s) => s.classList.remove("show"));

            const sec = document.querySelector(target);
            if (sec) {
                sec.classList.add("show");
                sec.scrollIntoView({ behavior: "smooth", block: "start" });
            }

            $$(".link").forEach((l) => l.classList.toggle("active", l === a));
            history.replaceState(null, "", target);
            drawer?.classList.remove("open");
        }
    });
});

const root = document.documentElement;
const btnTheme = $("#themeToggle");
const btnThemeM = $("#themeToggleM");
const THEME_KEY = "site_theme_v1";

function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    const isDark = theme === "dark";
    [btnTheme, btnThemeM].forEach((b) => {
        if (!b) return;
        b.setAttribute("aria-pressed", isDark ? "false" : "true");
        b.textContent = isDark ? "🌙 Тема" : "☀️ Тема";
    });

    localStorage.setItem(THEME_KEY, theme);
}

function detectInitialTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;

    return window.matchMedia &&
    matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
}

function toggleTheme() {
    const cur = root.getAttribute("data-theme") || "dark";
    applyTheme(cur === "dark" ? "light" : "dark");
}

[btnTheme, btnThemeM].forEach((b) => b && b.addEventListener("click", toggleTheme));
applyTheme(detectInitialTheme());

(function heroRotator() {
    const el = $(".rotator");
    if (!el) return;

    const words = (el.dataset.words || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    let i = 0;

    setInterval(() => {
        el.classList.remove("rotate-in");
        el.classList.add("rotate-out");

        setTimeout(() => {
            i = (i + 1) % words.length;
            el.textContent = words[i];
            el.classList.remove("rotate-out");
            el.classList.add("rotate-in");
        }, 420);
    }, 2600);
})();

const io = new IntersectionObserver(
    (entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add("in");
                io.unobserve(e.target);
            }
        });
    },
    { threshold: 0.15 }
);

$$("#page-gallery .reveal").forEach((el) => io.observe(el));

(function initAboutRevealAndCounters() {
    const items = $$("#page-about .reveal-up");
    const nums = $$("#page-about .count");

    if (items.length === 0 && nums.length === 0) return;

    const io2 = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;

                e.target.classList.add("in");

                const n = e.target.querySelector?.(".count");
                if (n && !n.dataset.running) animateCount(n);

                io2.unobserve(e.target);
            });
        },
        { threshold: 0.2 }
    );

    items.forEach((el) => io2.observe(el));
    nums.forEach((n) => {
        if (!n.closest(".reveal-up")) io2.observe(n);
    });

    function animateCount(node) {
        const to = parseInt(node.dataset.to || "0", 10);
        const suffix = node.dataset.suffix || "";
        const dur = 1200;
        const start = performance.now();

        node.dataset.running = "1";

        const ease = (t) => 1 - Math.pow(1 - t, 3);

        function frame(now) {
            const p = Math.min((now - start) / dur, 1);
            node.textContent = Math.round(to * ease(p)) + suffix;
            if (p < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }
})();

(function galleryFallbacks() {
    const imgs = $$("#galleryGrid img");
    if (imgs.length === 0) return;

    const FALLBACK = (seed) =>
        `https://picsum.photos/seed/${
            encodeURIComponent(seed)
        }-${Math.random().toString(36).slice(2)}/1200/800`;

    imgs.forEach((img) => {
        img.addEventListener(
            "error",
            () => {
                img.onerror = null;
                img.src = FALLBACK(img.alt || "building");
            },
            { once: true }
        );
    });
})();

(function projectsSearch() {
    const input = $("#projSearch");
    const cards = $$("#projectsList .card");

    if (!input || cards.length === 0) return;

    input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();

        cards.forEach((c) => {
            const hay = c.textContent.toLowerCase();
            c.style.display = hay.includes(q) ? "" : "none";
        });
    });
})();

const form = $("#form");
const formNote = $("#formNote");

form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.phone) {
        formNote.textContent = "Заполните имя и телефон";
        formNote.style.color = "var(--danger)";
        return;
    }

    const leads = JSON.parse(localStorage.getItem("leads") || "[]");
    leads.push({ ...data, date: new Date().toISOString() });
    localStorage.setItem("leads", JSON.stringify(leads));

    form.reset();

    formNote.textContent = "Спасибо! Заявка отправлена.";
    formNote.style.color = "var(--ok)";

    setTimeout(() => {
        formNote.textContent = "Мы ответим в течение дня.";
        formNote.style.color = "";
    }, 4000);
});

(function heroParallax() {
    const hero = $(".hero");
    if (!hero) return;

    hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        hero.style.setProperty("--mx", x.toFixed(3));
    });

    hero.addEventListener("pointerleave", () => {
        hero.style.setProperty("--mx", "0");
    });
})();
