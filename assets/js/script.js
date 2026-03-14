// Smooth scrolling for elements with data-scroll-to
document.querySelectorAll("[data-scroll-to]").forEach((el) => {
  el.addEventListener("click", (e) => {
    const target = el.getAttribute("data-scroll-to");
    if (!target) return;
    const section = document.querySelector(target);
    if (section) {
      e.preventDefault();
      section.scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Navbar mobile toggle
const navToggle = document.querySelector(".nav__toggle");
const navList = document.querySelector(".nav__list");

if (navToggle && navList) {
  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    navList.classList.toggle("open");
  });

  navList.addEventListener("click", (e) => {
    if (e.target.closest(".nav__link")) {
      navToggle.classList.remove("open");
      navList.classList.remove("open");
    }
  });
}

// Scrollspy for active nav link
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav__link");

function handleScrollSpy() {
  const scrollY = window.pageYOffset;

  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const top = scrollY + rect.top;
    const height = rect.height;
    const id = section.id;

    if (scrollY >= top - height * 0.35 && scrollY < top + height * 0.35) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    }
  });
}

window.addEventListener("scroll", handleScrollSpy);
window.addEventListener("load", handleScrollSpy);

// Floating action button visibility
const fab = document.querySelector(".fab");
window.addEventListener("scroll", () => {
  if (!fab) return;
  const show = window.scrollY > 400;
  fab.classList.toggle("visible", show);
});

// IntersectionObserver for reveal animations & skill counters
const revealElements = document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right");
const counters = document.querySelectorAll(".counter");
const skillBars = document.querySelectorAll(".skill-bar");
const skillCircles = document.querySelectorAll(".skill-circle");

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-visible");

        // Counters
        if (entry.target.classList.contains("counter")) {
          animateCounter(entry.target);
        }

        // Skill bars
        if (entry.target.classList.contains("skill-bar")) {
          const percent = parseInt(entry.target.getAttribute("data-percent") || "0", 10);
          const fill = entry.target.querySelector(".skill-bar__fill");
          const value = entry.target.querySelector(".skill-bar__value");
          if (fill && value) {
            requestAnimationFrame(() => {
              fill.style.width = `${percent}%`;
            });
            animateNumber(value, percent, "%");
          }
        }

        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((el) => io.observe(el));
counters.forEach((el) => io.observe(el));
skillBars.forEach((el) => io.observe(el));

// Animate skill circles (conic gradient) when skills section visible
const skillsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        skillCircles.forEach((circle) => {
          const percent = parseInt(circle.getAttribute("data-percent") || "0", 10);
          const angle = (percent / 100) * 360;
          circle.style.background = `conic-gradient(from -90deg, #7c3aed ${angle}deg, rgba(148,163,184,0.25) ${angle}deg 360deg)`;
        });
        skillsObserver.disconnect();
      }
    });
  },
  { threshold: 0.2 }
);

const skillsSection = document.querySelector("#skills");
if (skillsSection) {
  skillsObserver.observe(skillsSection);
}

function animateCounter(counterEl) {
  const target = parseInt(counterEl.getAttribute("data-target") || "0", 10);
  animateNumber(counterEl, target, "+");
}

function animateNumber(el, target, suffix = "") {
  const duration = 900;
  let start = null;

  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp + 16 - start) / duration, 1);
    const value = Math.floor(progress * target);
    el.textContent = suffix === "+" ? `${value}` : `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(step);
    } else if (suffix === "+") {
      el.textContent = `${target}`;
    }
  }

  requestAnimationFrame(step);
}

// Typed role effect in hero
const typedSpan = document.querySelector(".hero__role-typed");
if (typedSpan) {
  const roles = JSON.parse(typedSpan.getAttribute("data-roles") || "[]");
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    if (!roles.length) return;
    const currentRole = roles[roleIndex];

    if (!deleting && charIndex <= currentRole.length) {
      typedSpan.textContent = currentRole.slice(0, charIndex);
      charIndex++;
      setTimeout(typeLoop, 90);
    } else if (deleting && charIndex >= 0) {
      typedSpan.textContent = currentRole.slice(0, charIndex);
      charIndex--;
      setTimeout(typeLoop, 50);
    } else {
      if (!deleting) {
        deleting = true;
        setTimeout(typeLoop, 1400);
      } else {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(typeLoop, 200);
      }
    }
  }

  typeLoop();
}

// Simple slider logic (featured projects & testimonials)
function createSlider({ containerSelector, trackSelector, dotContainerSelector, autoPlay = false, interval = 6000 }) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const track = container.querySelector(trackSelector);
  if (!track) return;

  const slides = Array.from(track.children);
  if (!slides.length) return;

  let index = 0;
  let timerId;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    if (dotContainerSelector) {
      const dotContainer = document.querySelector(dotContainerSelector);
      if (dotContainer) {
        const dots = dotContainer.querySelectorAll("button");
        dots.forEach((d, idx) => d.classList.toggle("active", idx === index));
      }
    }
  }

  const prevBtn = container.querySelector(".slider__arrow--prev");
  const nextBtn = container.querySelector(".slider__arrow--next");
  prevBtn?.addEventListener("click", () => {
    goTo(index - 1);
    resetAutoPlay();
  });
  nextBtn?.addEventListener("click", () => {
    goTo(index + 1);
    resetAutoPlay();
  });

  if (dotContainerSelector) {
    const dotContainer = document.querySelector(dotContainerSelector);
    if (dotContainer) {
      slides.forEach((_, i) => {
        const dot = document.createElement("button");
        if (i === 0) dot.classList.add("active");
        dot.addEventListener("click", () => {
          goTo(i);
          resetAutoPlay();
        });
        dotContainer.appendChild(dot);
      });
    }
  }

  function startAutoPlay() {
    if (!autoPlay) return;
    timerId = window.setInterval(() => goTo(index + 1), interval);
  }

  function resetAutoPlay() {
    if (!autoPlay || !timerId) return;
    clearInterval(timerId);
    startAutoPlay();
  }

  container.addEventListener("mouseenter", () => {
    if (autoPlay && timerId) clearInterval(timerId);
  });
  container.addEventListener("mouseleave", () => {
    if (autoPlay) startAutoPlay();
  });

  goTo(0);
  startAutoPlay();
}

// Featured projects slider
createSlider({
  containerSelector: ".featured-slider",
  trackSelector: ".featured-slider__track",
  autoPlay: true,
  interval: 6500,
});

// Testimonials slider
createSlider({
  containerSelector: ".testimonial-slider",
  trackSelector: ".testimonial-slider__track",
  dotContainerSelector: '[data-slider-dots="testimonials"]',
  autoPlay: true,
  interval: 9000,
});

// Fake contact form submit (front-end only)
const contactForm = document.querySelector(".contact__form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const submitBtn = contactForm.querySelector(".contact__submit");
    if (!submitBtn) return;
    submitBtn.classList.add("loading");
    setTimeout(() => {
      submitBtn.classList.remove("loading");
      contactForm.reset();
      alert("Thank you! Your message has been submitted (front-end demo).");
    }, 1200);
  });
}

// Footer year
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear().toString();
}

