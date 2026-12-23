// EMBER — The Last Forest

document.addEventListener("DOMContentLoaded", () => {

    initReadingProgress();
    initInteractiveMap();
    initImageComparison();
    initChapterNavigation();

    // Check if GSAP has loaded successfully.

    if (
        typeof gsap !== "undefined" &&
        typeof ScrollTrigger !== "undefined"
    ) {
        initGSAP();
    } else {
        console.warn("GSAP could not be loaded.");
    }

});


// ========================================
// 1. GSAP INITIALIZATION
// ========================================

function initGSAP() {

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {

            initHeroAnimation();
            initStickyStorytelling();
            initImageSequence();
            initVideoScene();
            initMapAnimation();
            initFinalScene();

        }
    );

    mm.add(
        "(min-width: 769px) and (prefers-reduced-motion: no-preference)",
        () => {

            initHorizontalTimeline();

        }
    );

    window.addEventListener("load", () => {
        ScrollTrigger.refresh();
    });

    if (document.fonts) {
        document.fonts.ready.then(() => {
            ScrollTrigger.refresh();
        });
    }

}


// ========================================
// 2. READING PROGRESS
// ========================================

function initReadingProgress() {

    const progressBar =
        document.getElementById("progress-bar");

    function updateProgress() {

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress = documentHeight > 0
            ? (scrollTop / documentHeight) * 100
            : 0;

        progressBar.style.width =
            Math.min(progress, 100) + "%";

    }

    window.addEventListener(
        "scroll",
        updateProgress,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateProgress
    );

    updateProgress();

}


// ========================================
// 3. HERO ANIMATION
// ========================================

function initHeroAnimation() {

    const heroTimeline = gsap.timeline({
        defaults: {
            ease: "power3.out"
        }
    });

    heroTimeline
        .from(".hero .eyebrow", {
            y: 25,
            opacity: 0,
            duration: 0.8
        })
        .from(".hero h1", {
            y: 80,
            opacity: 0,
            duration: 1.3
        }, "-=0.4")
        .from(".hero h2", {
            y: 30,
            opacity: 0,
            duration: 0.8
        }, "-=0.7")
        .from(".hero .intro, .hero .credits, .hero .scroll-button", {
            y: 20,
            opacity: 0,
            duration: 0.7,
            stagger: 0.15
        }, "-=0.5");

    // Cinematic background parallax.

    gsap.to(".hero-image", {
        scale: 1.18,
        yPercent: 12,
        ease: "none",

        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.to(".hero-content", {
        y: 100,
        opacity: 0,
        ease: "none",

        scrollTrigger: {
            trigger: ".hero",
            start: "40% top",
            end: "bottom top",
            scrub: true
        }
    });

}


// ========================================
// 4. STICKY STORYTELLING / SLIDESHOW
// ========================================

function initStickyStorytelling() {

    const steps =
        document.querySelectorAll(".step");

    const images =
        document.querySelectorAll(".story-image");

    function activateStep(index) {

        steps.forEach((step, i) => {

            step.classList.toggle(
                "active",
                i === index
            );

        });

        images.forEach((image, i) => {

            gsap.to(image, {
                opacity: i === index ? 1 : 0,
                scale: i === index ? 1.04 : 1,
                duration: 1,
                ease: "power2.inOut",
                overwrite: true
            });

            image.classList.toggle(
                "active",
                i === index
            );

        });

    }

    steps.forEach((step, index) => {

        ScrollTrigger.create({

            trigger: step,

            start: "top 65%",

            end: "bottom 35%",

            onEnter: () => {
                activateStep(index);
            },

            onEnterBack: () => {
                activateStep(index);
            }

        });

    });

    activateStep(0);

}


// ========================================
// 5. CINEMATIC IMAGE SEQUENCE
// ========================================

function initImageSequence() {

    const sequence = gsap.timeline({

        scrollTrigger: {
            trigger: ".cinematic",
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 1,
            anticipatePin: 1
        }

    });

    sequence
        .to(".cinema-image", {
            scale: 1.3,
            duration: 1,
            ease: "none"
        })
        .to(".smoke-layer", {
            backgroundColor: "rgba(30, 15, 10, 0.6)",
            duration: 0.5
        }, 0.3)
        .to(".cinema-fire", {
            opacity: 1,
            scale: 1.08,
            duration: 1,
            ease: "power1.inOut"
        }, 0.7)
        .fromTo(".cinema-text", {
            y: 70,
            opacity: 0
        }, {
            y: 0,
            opacity: 1,
            duration: 0.6
        }, 1.2);

}


// ========================================
// 6. HORIZONTAL TIMELINE
// ========================================

function initHorizontalTimeline() {

    const section =
        document.querySelector(".timeline-section");

    const track =
        document.querySelector(".timeline-track");

    const windowElement =
        document.querySelector(".timeline-window");

    const cards =
        document.querySelectorAll(".timeline-card");

    const fill =
        document.getElementById("timeline-fill");

    const distance = () => Math.max(
        0,
        track.scrollWidth - windowElement.clientWidth
    );

    gsap.set(windowElement, {
        overflow: "hidden"
    });

    const horizontalTween = gsap.to(track, {

        x: () => -distance(),

        ease: "none",

        scrollTrigger: {

            trigger: section,

            start: "top top",

            end: () => "+=" + distance(),

            pin: true,

            scrub: 1,

            invalidateOnRefresh: true,

            onUpdate: (self) => {

                fill.style.width =
                    (self.progress * 100) + "%";

                const activeIndex = Math.min(
                    cards.length - 1,
                    Math.floor(
                        self.progress * cards.length
                    )
                );

                cards.forEach((card, index) => {

                    card.classList.toggle(
                        "active",
                        index === activeIndex
                    );

                });

            }

        }

    });

    // Restore normal layout when switching to mobile.

    return () => {

        horizontalTween.scrollTrigger?.kill();
        horizontalTween.kill();

        gsap.set(track, {
            clearProps: "transform"
        });

        windowElement.style.overflow = "";
        fill.style.width = "0%";

    };

}


// ========================================
// 7. VIDEO SCENE
// ========================================

function initVideoScene() {

    const video =
        document.getElementById("forest-video");

    // Keep the poster visible if the video fails.

    video.addEventListener("error", () => {
        video.pause();
    });

    gsap.from(".video-text", {

        y: 70,
        opacity: 0,
        duration: 1,

        scrollTrigger: {
            trigger: ".video-scene",
            start: "top 60%",
            toggleActions: "play none none reverse"
        }

    });

    // Play video only while the scene is visible.

    ScrollTrigger.create({

        trigger: ".video-scene",

        start: "top bottom",

        end: "bottom top",

        onEnter: () => {
            video.play().catch(() => {});
        },

        onEnterBack: () => {
            video.play().catch(() => {});
        },

        onLeave: () => {
            video.pause();
        },

        onLeaveBack: () => {
            video.pause();
        }

    });

}


// ========================================
// 8. INTERACTIVE MAP
// ========================================

function initInteractiveMap() {

    const locations = {

        village: {

            title: "Ashwood Village",

            description:
                "A small fictional community surrounded by dense forest and mountain roads. The village was evacuated as the fire approached.",

            image:
                "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80"

        },

        ridge: {

            title: "Northern Ridge",

            description:
                "The first signs of smoke appeared above this forested ridge. The fire later spread toward the village.",

            image:
                "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80"

        },

        shelter: {

            title: "Valley Shelter",

            description:
                "A temporary shelter where the evacuated families gathered while waiting for news from Ashwood.",

            image:
                "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=800&q=80"

        }

    };

    const markers =
        document.querySelectorAll(".map-marker");

    const title =
        document.getElementById("location-title");

    const description =
        document.getElementById("location-description");

    const image =
        document.getElementById("location-image");

    function selectLocation(marker) {

        const location =
            locations[marker.dataset.location];

        if (!location) return;

        title.textContent = location.title;

        description.textContent =
            location.description;

        image.src = location.image;
        image.alt = location.title;

        markers.forEach(item => {

            item.classList.remove("selected");
            item.setAttribute("aria-pressed", "false");

        });

        marker.classList.add("selected");
        marker.setAttribute("aria-pressed", "true");

    }

    markers.forEach(marker => {

        marker.addEventListener("click", () => {
            selectLocation(marker);
        });

        marker.addEventListener("focus", () => {
            selectLocation(marker);
        });

        marker.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();
                selectLocation(marker);

            }

        });

    });

    if (markers.length) {
        selectLocation(markers[0]);
    }

}


// ========================================
// 9. MAP ANIMATION
// ========================================

function initMapAnimation() {

    gsap.from(".fire-perimeter", {

        opacity: 0,
        scale: 0.7,
        transformOrigin: "center",

        scrollTrigger: {
            trigger: ".map-section",
            start: "top 70%",
            end: "center center",
            scrub: 1
        }

    });

    gsap.from(".evacuation-route", {

        opacity: 0,
        strokeDashoffset: 150,

        scrollTrigger: {
            trigger: ".map-section",
            start: "top 65%",
            end: "center center",
            scrub: 1
        }

    });

    gsap.from(".map-marker", {

        opacity: 0,
        stagger: 0.15,
        duration: 0.5,

        scrollTrigger: {
            trigger: ".map-svg",
            start: "top 75%"
        }

    });

}


// ========================================
// 10. BEFORE / AFTER COMPARISON
// ========================================

function initImageComparison() {

    const slider =
        document.getElementById("compare-slider");

    const comparison =
        document.querySelector(".comparison");

    function updateComparison() {

        comparison.style.setProperty(
            "--split",
            slider.value + "%"
        );

    }

    slider.addEventListener(
        "input",
        updateComparison
    );

    updateComparison();

}


// ========================================
// 11. CHAPTER NAVIGATION
// ========================================

function initChapterNavigation() {

    const links =
        document.querySelectorAll("nav a");

    const sections = Array.from(links)
        .map(link =>
            document.querySelector(
                link.getAttribute("href")
            )
        )
        .filter(Boolean);

    function updateNavigation() {

        let current = 0;

        sections.forEach((section, index) => {

            if (
                section.getBoundingClientRect().top
                <= window.innerHeight * 0.4
            ) {

                current = index;

            }

        });

        links.forEach((link, index) => {

            link.classList.toggle(
                "active",
                index === current
            );

        });

    }

    window.addEventListener(
        "scroll",
        updateNavigation,
        { passive: true }
    );

    updateNavigation();

}


// ========================================
// 12. FINAL SCENE
// ========================================

function initFinalScene() {

    gsap.from(".aftermath-content h2", {

        y: 60,
        opacity: 0,
        duration: 1,

        scrollTrigger: {
            trigger: ".aftermath-content",
            start: "top 80%",
            toggleActions: "play none none reverse"
        }

    });

    gsap.from(".photo-grid img", {

        y: 50,
        opacity: 0,
        stagger: 0.2,
        duration: 1,

        scrollTrigger: {
            trigger: ".photo-grid",
            start: "top 85%",
            toggleActions: "play none none reverse"
        }

    });

    gsap.from(".conclusion-content", {

        y: 60,
        opacity: 0,
        duration: 1.2,

        scrollTrigger: {
            trigger: ".conclusion",
            start: "top 60%",
            toggleActions: "play none none reverse"
        }

    });

    gsap.to(".conclusion > img", {

        scale: 1.15,
        ease: "none",

        scrollTrigger: {
            trigger: ".conclusion",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }

    });

}