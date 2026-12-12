const homepageText = (source) => window.ZHLanguage?.text(source) ?? source;
const SUPABASE_URL = "https://yawadxzeyyrozmlrokun.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlhd2FkeHpleXlyb3ptbHJva3VuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzMzQ4MTIsImV4cCI6MjEwMDkxMDgxMn0.B53O3gHURnfxUkVGKaZJ5ssx27Bj9FNMU70Yn85tfxE";

// Forum data uses the central identity client; homepage-only widgets stay inactive here.
const supabaseClient = document.body.classList.contains("forum-page") ? null : window.zhSupabaseClient || window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
if (supabaseClient) window.zhSupabaseClient = supabaseClient;
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Public gallery images are raster files from this project's existing bucket.
// Never interpolate a stored URL as HTML or load an arbitrary tracking origin.
function safeGalleryImageUrl(value) {
    if (typeof value !== "string") return "";
    try {
        const url = new URL(value);
        if (url.origin !== SUPABASE_URL || url.username || url.password || url.search || url.hash ||
            !/^\/storage\/v1\/object\/public\/gallery\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(url.pathname)) return "";
        return url.href;
    } catch (_) { return ""; }
}


// Mobiles Menü

const menuToggle = document.querySelector("#menu-toggle");
const navMenu = document.querySelector(".nav-menu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        navMenu.classList.toggle("active");

        menuToggle.textContent =
            navMenu.classList.contains("active") ? "✕" : "☰";

    });

    // Escape closes the menu like on Game and Wiki.
    document.addEventListener("keydown", event => {

        if (event.key !== "Escape" || !navMenu.classList.contains("active")) return;

        navMenu.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", window.ZHLanguage ? window.ZHLanguage.t("navigation.open") : "Navigation öffnen");
        menuToggle.focus();

    });

}

document.querySelectorAll(".nav-menu a").forEach(link => {

    link.addEventListener("click", () => {

        if (navMenu) navMenu.classList.remove("active");

        if (menuToggle) menuToggle.textContent = "☰";

    });

});

// Aktive Navigation und Scrollspy
function initActiveNav() {
    const navLinks = document.querySelectorAll(".nav-menu a");
    if (!navLinks.length) return;

    const currentPath = window.location.pathname.toLowerCase();
    const isForumPage = /\/forum(?:\/(?:index\.html)?)?$/.test(currentPath);
    const isSubpage = isForumPage || currentPath.includes("gallery") || currentPath.includes("wiki") || currentPath.includes("game") || currentPath.includes("play");

    function setActiveLink(targetLink) {
        if (!targetLink) return;
        navLinks.forEach(link => {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        });
        targetLink.classList.add("active");
        targetLink.setAttribute("aria-current", "page");
    }

    if (isSubpage) {
        navLinks.forEach(link => {
            const href = (link.getAttribute("href") || "").toLowerCase();
            if (isForumPage && link.hasAttribute("data-forum-route")) {
                setActiveLink(link);
            } else if (currentPath.includes("gallery") && href.includes("gallery")) {
                setActiveLink(link);
            } else if (currentPath.includes("wiki") && href.includes("wiki")) {
                setActiveLink(link);
            } else if ((currentPath.includes("game") || currentPath.includes("play")) && (href.includes("game") || href.includes("play"))) {
                setActiveLink(link);
            }
        });
        return;
    }

    // Homepage section tracking
    const sections = [
        { id: "hero", link: document.querySelector('.nav-menu a[href="#hero"], .nav-menu a[href="index.html#hero"], .nav-menu a[href="#"]') },
        { id: "history", link: document.querySelector('.nav-menu a[href="#history"], .nav-menu a[href="index.html#history"]') },
        { id: "timeline", link: document.querySelector('.nav-menu a[href="#timeline"], .nav-menu a[href="index.html#timeline"]') },
        { id: "forum", link: document.querySelector('.nav-menu a[href="#forum"], .nav-menu a[href="index.html#forum"]') }
    ].filter(item => item.link && document.getElementById(item.id));

    if (!sections.length) return;

    let isScrollingFromClick = false;
    let scrollClickTimeout = null;

    function updateScrollSpy() {
        if (isScrollingFromClick) return;

        const scrollY = window.scrollY || window.pageYOffset;
        const windowHeight = window.innerHeight;
        const docHeight = document.documentElement.scrollHeight;

        // Top of page -> Start
        if (scrollY < 120) {
            setActiveLink(sections[0].link);
            return;
        }

        // Reached bottom of page -> Community
        if (scrollY + windowHeight >= docHeight - 60) {
            setActiveLink(sections[sections.length - 1].link);
            return;
        }

        // Check sections from top to bottom
        const headerBottom = document.querySelector(".header")?.getBoundingClientRect().bottom || 0;
        const offset = Math.max(140, headerBottom + 32);
        let activeSec = sections[0];
        for (let i = 0; i < sections.length; i++) {
            const el = document.getElementById(sections[i].id);
            if (el) {
                const rect = el.getBoundingClientRect();
                if (rect.top <= offset) {
                    activeSec = sections[i];
                }
            }
        }
        if (activeSec && activeSec.link) {
            setActiveLink(activeSec.link);
        }
    }

    // Handle clicks on in-page links
    sections.forEach(item => {
        item.link.addEventListener("click", () => {
            setActiveLink(item.link);
            isScrollingFromClick = true;
            clearTimeout(scrollClickTimeout);
            scrollClickTimeout = setTimeout(() => {
                isScrollingFromClick = false;
                updateScrollSpy();
            }, 800);
        });
    });

    // Check initial hash or position
    const currentHash = window.location.hash;
    if (currentHash) {
        const hashMatch = sections.find(item => '#' + item.id === currentHash);
        if (hashMatch) {
            setActiveLink(hashMatch.link);
        } else {
            updateScrollSpy();
        }
    } else {
        updateScrollSpy();
    }

    // Smooth scroll event
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateScrollSpy();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener("hashchange", () => {
        const hashMatch = sections.find(item => '#' + item.id === window.location.hash);
        if (hashMatch) setActiveLink(hashMatch.link);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initActiveNav);
} else {
    initActiveNav();
}

// Kopfleiste beim Scrollen
const headerEl = document.querySelector(".header");
if (headerEl) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            headerEl.classList.add("scrolled");
        } else {
            headerEl.classList.remove("scrolled");
        }
    });
}

// Nach oben

const backToTop = document.querySelector("#backToTop");

if (backToTop) {
    window.addEventListener("scroll", () => {

        if (window.scrollY > 500) {

            backToTop.classList.add("show");

        } else {

            backToTop.classList.remove("show");

        }

    });

    backToTop.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });
}
// Neueste Community Screenshots

const latestGallery = document.getElementById("latestGallery");

if (latestGallery) {

    loadLatestGallery();

}

async function loadLatestGallery() {

    const { data, error } = await supabaseClient
        .from("gallery")
        .select("id,image_url,uploader,description,approved,created_at")
        .eq("approved", true)
        .order("created_at", { ascending: false })
        .limit(6);

    if (error) {

        console.error(error);
        return;

    }

    latestGallery.innerHTML = "";

    data.forEach(entry => {
        const isApproved = Boolean(entry.approved);
        const imageUrl = safeGalleryImageUrl(entry.image_url);
        if (!imageUrl) return;

        if (isApproved) {
            latestGallery.innerHTML += `

                <article class="gallery-card">

                    <div class="gallery-image">

                        <img
                            src="${escapeHtml(imageUrl)}"
                            alt="${escapeHtml(entry.description ?? "")}">

                    </div>

                    <div class="gallery-info">

                        <span>${escapeHtml(entry.uploader)}</span>

                        <p>${escapeHtml(entry.description ?? "")}</p>

                    </div>

                </article>

            `;
        } else {
            latestGallery.innerHTML += `

                <article class="gallery-card gallery-card--pending">

                    <div class="gallery-image gallery-image--pending">

                        <div class="gallery-pending-placeholder">
                            <span class="gallery-pending-badge">IN QUARANTÄNE</span>
                            <small class="gallery-pending-hint">Screenshot wartet auf Freigabe</small>
                        </div>

                    </div>

                    <div class="gallery-info">

                        <span>${escapeHtml(entry.uploader)}</span>

                        <p class="gallery-pending-sub"><em>[Inhalt in Sicherheitsprüfung]</em></p>

                    </div>

                </article>

            `;
        }

    });

}

// Community-Voting über Supabase
window.ZHCommunityVoting?.init(supabaseClient);

// Pixel-Fortschrittsbalken
function initPixelProgressBar() {
    const bars = document.querySelectorAll(".pixel-countdown-bar");
    if (!bars.length) return;

    bars.forEach((container) => {
        const track = container.querySelector(".pixel-bar-track");
        const percentEl = container.querySelector(".pixel-bar-percent");
        const targetStr = container.dataset.target || "2026-10-24T18:00:00+02:00";
        const startStr = container.dataset.start || "2026-08-24T00:00:00+02:00";
        const targetTime = new Date(targetStr).getTime();
        const startTime = new Date(startStr).getTime();
        const totalBlocks = 24;

        function update() {
            const now = Date.now();
            const total = targetTime - startTime;
            const elapsed = Math.max(0, now - startTime);
            const diff = Math.max(0, targetTime - now);
            let progress = Math.min(1, Math.max(0, elapsed / total));
            if (now >= targetTime) progress = 1;

            const percent = Math.floor(progress * 100);
            if (percentEl) percentEl.textContent = percent + "%";

            const filledBlocks = Math.min(totalBlocks, Math.floor(progress * totalBlocks));

            if (track) {
                track.replaceChildren();
                for (let i = 0; i < totalBlocks; i++) {
                    const block = document.createElement("div");
                    block.className = "pixel-box-segment";
                    if (i < filledBlocks) {
                        block.classList.add("is-filled");
                        if (i === filledBlocks - 1 && progress < 1) {
                            block.classList.add("is-pulse");
                        }
                    }
                    track.appendChild(block);
                }
            }
        }

        update();
        setInterval(update, 1000);
    });
}
initPixelProgressBar();

