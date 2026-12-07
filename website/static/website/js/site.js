const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const siteHeader = document.querySelector(".site-header");
const mobileNavigationQuery = window.matchMedia("(max-width: 800px)");

if (siteHeader) {
  const updateHeaderVisibility = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", updateHeaderVisibility, { passive: true });
  updateHeaderVisibility();
}

if (menuButton && navigation) {
  const setMenuOpen = (isOpen) => {
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    navigation.classList.toggle("is-open", isOpen);
    if (siteHeader) siteHeader.classList.toggle("menu-is-open", isOpen);
    document.documentElement.classList.toggle("menu-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target === navigation || (event.target instanceof Element && event.target.closest("a[href]"))) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (menuButton.getAttribute("aria-expanded") !== "true") return;

    if (event.key === "Escape") {
      setMenuOpen(false);
      menuButton.focus();
      return;
    }

    if (event.key === "Tab") {
      const focusableItems = [menuButton, ...navigation.querySelectorAll("a[href]")];
      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];

      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    if (!mobileNavigationQuery.matches && menuButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
    }
  });
}

const parallaxSections = Array.from(document.querySelectorAll(".service-page [data-parallax-section]"));
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

if (parallaxSections.length && !reducedMotionPreference.matches) {
  let parallaxFrame;

  const updateServiceParallax = () => {
    parallaxFrame = undefined;
    const viewportCenter = window.innerHeight / 2;

    parallaxSections.forEach((section) => {
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom < -150 || bounds.top > window.innerHeight + 150) return;

      const sectionCenter = bounds.top + bounds.height / 2;
      const progress = Math.max(-1, Math.min(1, (viewportCenter - sectionCenter) / (window.innerHeight + bounds.height)));
      section.querySelectorAll("[data-parallax-layer]").forEach((layer) => {
        const speed = Number(layer.dataset.parallaxLayer);
        layer.style.setProperty("--parallax-y", `${progress * (Number.isFinite(speed) ? speed : .12) * 100}px`);
      });
    });
  };

  const requestServiceParallax = () => {
    if (!parallaxFrame) {
      parallaxFrame = window.requestAnimationFrame(updateServiceParallax);
    }
  };

  window.addEventListener("scroll", requestServiceParallax, { passive: true });
  window.addEventListener("resize", requestServiceParallax);
  updateServiceParallax();
}

const experienceSection = document.querySelector("[data-experience-section]");

if (experienceSection) {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ideasScene = experienceSection.querySelector("[data-ideas-scene]");
  const depthElements = Array.from(experienceSection.querySelectorAll("[data-parallax-depth]"));
  const particlesContainer = experienceSection.querySelector("[data-intro-particles]");

  // Spawn soft glowing particles
  if (particlesContainer && !motionPreference.matches) {
    const particleCount = window.innerWidth < 640 ? 12 : 24;
    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement("span");
      p.className = "intro__particle";
      const size = Math.random() * 4 + 2;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = `${Math.random() * 100}%`;
      p.style.animationDuration = `${Math.random() * 8 + 6}s`;
      p.style.animationDelay = `${Math.random() * 5}s`;
      particlesContainer.appendChild(p);
    }
  }

  // Intersection observer for section reveal
  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    experienceSection.classList.add("is-visible");
  } else {
    experienceSection.classList.add("has-motion");
    const revealObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        experienceSection.classList.add("is-visible");
        revealObserver.disconnect();
      }
    }, { threshold: 0.15 });
    revealObserver.observe(experienceSection);
  }

  // Mouse 3D perspective & multi-layer parallax
  if (ideasScene && !motionPreference.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mouseFrame;
    experienceSection.addEventListener("pointermove", (event) => {
      const bounds = experienceSection.getBoundingClientRect();
      const nx = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const ny = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;

      if (mouseFrame) cancelAnimationFrame(mouseFrame);
      mouseFrame = requestAnimationFrame(() => {
        ideasScene.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 12}deg)`;
        depthElements.forEach((el) => {
          const depth = parseFloat(el.dataset.parallaxDepth) || 0.1;
          const tx = nx * depth * 45;
          const ty = ny * depth * 40;
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      });
    });

    experienceSection.addEventListener("pointerleave", () => {
      if (mouseFrame) cancelAnimationFrame(mouseFrame);
      ideasScene.style.transform = "rotateY(0deg) rotateX(0deg)";
      depthElements.forEach((el) => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    });
  }
}

const servicesShowcase = document.querySelector("[data-services-showcase]");

if (servicesShowcase) {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    servicesShowcase.classList.add("is-visible");
  } else {
    servicesShowcase.classList.add("has-motion");
    const revealObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        servicesShowcase.classList.add("is-visible");
        revealObserver.disconnect();
      }
    }, { threshold: 0.12 });
    revealObserver.observe(servicesShowcase);
  }
}

const creativeShowcase = document.querySelector("[data-creative-showcase]");

if (creativeShowcase) {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    creativeShowcase.classList.add("is-visible");
  } else {
    creativeShowcase.classList.add("has-motion");
    const revealObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        creativeShowcase.classList.add("is-visible");
        revealObserver.disconnect();
      }
    }, { threshold: 0.16 });
    revealObserver.observe(creativeShowcase);

    const parallaxLayers = Array.from(creativeShowcase.querySelectorAll("[data-creative-parallax]"));
    let parallaxFrame;

    const updateCreativeParallax = () => {
      parallaxFrame = undefined;
      const bounds = creativeShowcase.getBoundingClientRect();
      if (bounds.bottom < -150 || bounds.top > window.innerHeight + 150) return;

      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = bounds.top + bounds.height / 2;
      const progress = Math.max(-1, Math.min(1, (viewportCenter - sectionCenter) / (window.innerHeight + bounds.height)));

      parallaxLayers.forEach((layer) => {
        const speed = Number(layer.dataset.creativeParallax);
        layer.style.setProperty("--creative-parallax-y", `${progress * (Number.isFinite(speed) ? speed : 0) * 100}px`);
      });
    };

    const requestCreativeParallax = () => {
      if (!parallaxFrame) {
        parallaxFrame = window.requestAnimationFrame(updateCreativeParallax);
      }
    };

    window.addEventListener("scroll", requestCreativeParallax, { passive: true });
    window.addEventListener("resize", requestCreativeParallax);
    updateCreativeParallax();
  }

  if (!motionPreference.matches && window.matchMedia("(pointer: fine)").matches) {
    const art = creativeShowcase.querySelector("[data-creative-parallax]");
    const composition = creativeShowcase.querySelector(".creative-image-composition");

    if (art && composition) {
      art.addEventListener("pointermove", (event) => {
        const bounds = art.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
        composition.style.transform = `rotateY(${x * 3.5}deg) rotateX(${y * -2.5}deg) translate3d(${x * 4}px, ${y * 3}px, 0)`;
      });

      art.addEventListener("pointerleave", () => {
        composition.style.transform = "";
      });
    }
  }
}

const processSection = document.querySelector("[data-process]");

if (processSection) {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    processSection.classList.add("is-visible");
  } else {
    processSection.classList.add("has-motion");
    const processRevealObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        processSection.classList.add("is-visible");
        processRevealObserver.disconnect();
      }
    }, { threshold: 0.12 });
    processRevealObserver.observe(processSection);
  }

  const processStages = Array.from(processSection.querySelectorAll("[data-process-stage]"));
  const processPanels = Array.from(processSection.querySelectorAll("[data-process-panel]"));
  const activateProcessStage = (index) => {
    processStages.forEach((stage, stageIndex) => {
      const active = stageIndex === index;
      stage.closest("li").classList.toggle("is-active", active);
      stage.setAttribute("aria-pressed", String(active));
    });
    processPanels.forEach((panel, panelIndex) => {
      panel.classList.toggle("is-active", panelIndex === index);
    });
  };

  processStages.forEach((stage, index) => {
    stage.addEventListener("pointerenter", () => activateProcessStage(index));
    stage.addEventListener("focus", () => activateProcessStage(index));
    stage.addEventListener("click", () => activateProcessStage(index));
  });
}

const neuralCanvas = document.querySelector("[data-neural-background]");

if (neuralCanvas) {
  const neuralSlide = neuralCanvas.closest(".hero__slide");
  const context = neuralCanvas.getContext("2d", { alpha: true });

  if (neuralSlide && context) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let particles = [];
    let width = 0;
    let height = 0;
    let frame;
    let isInView = true;
    let lastTime = 0;
    let elapsed = 0;
    const connectionPaths = Array.from({ length: 8 }, () => []);

    const makeParticles = () => {
      const isSmallScreen = window.matchMedia("(max-width: 640px)").matches;
      const count = Math.max(isSmallScreen ? 60 : 88, Math.min(isSmallScreen ? 84 : 168, Math.round(width * height / 9000)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * .9,
        depth: .18 + Math.random() * .82,
        radius: .8 + Math.random() * 1.1,
        vx: (Math.random() - .5) * 18,
        vy: (Math.random() - .5) * 13,
        hue: Math.random() > .52 ? 192 : 258,
        renderX: 0,
        renderY: 0,
      }));
    };

    const resizeCanvas = () => {
      const bounds = neuralCanvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1);
      width = bounds.width;
      height = bounds.height;
      neuralCanvas.width = Math.round(width * pixelRatio);
      neuralCanvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      makeParticles();
      drawFrame(0, false);
    };

    const drawFrame = (time, animate) => {
      if (!width || !height) return;
      const delta = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
      lastTime = time;
      if (animate) elapsed += delta;
      context.clearRect(0, 0, width, height);

      const pointerX = pointer.x * 30;
      const pointerY = pointer.y * 30;

      context.save();
      context.globalCompositeOperation = "lighter";
      const waveCount = 4;
      for (let wave = 0; wave < waveCount; wave += 1) {
        const baseY = height * (.28 + wave * .16);
        const amplitude = height * (.035 + wave * .008);
        const phase = elapsed * (.4 + wave * .045) + wave * 1.7 + pointerX * .001;
        const gradient = context.createLinearGradient(0, baseY - amplitude, width, baseY + amplitude);
        gradient.addColorStop(0, "rgba(66, 212, 255, 0)");
        gradient.addColorStop(.34, `rgba(73, 171, 255, ${.06 + wave * .008})`);
        gradient.addColorStop(.68, `rgba(154, 91, 255, ${.055 + wave * .006})`);
        gradient.addColorStop(1, "rgba(91, 221, 255, 0)");
        context.beginPath();
        for (let x = 0; x <= width + 24; x += 24) {
          const progress = x / Math.max(width, 1);
          const y = baseY
            + Math.sin(progress * Math.PI * 2.2 + phase) * amplitude
            + Math.sin(progress * Math.PI * 5.1 - phase * .72) * amplitude * .32
            + pointerY * (progress - .5) * .2;
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = gradient;
        context.lineWidth = wave === 1 ? 1.25 : .8;
        context.shadowColor = wave % 2 ? "rgba(119, 87, 255, .36)" : "rgba(53, 201, 255, .34)";
        context.shadowBlur = 0;
        context.stroke();
      }

      context.shadowBlur = 0;
      context.globalCompositeOperation = "source-over";
      connectionPaths.forEach((path) => { path.length = 0; });

      for (let first = 0; first < particles.length; first += 1) {
        const particle = particles[first];
        if (animate) {
          particle.x += particle.vx * particle.depth * delta;
          particle.y += particle.vy * particle.depth * delta;
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
          if (particle.y < -12) particle.y = height + 12;
          if (particle.y > height + 12) particle.y = -12;
        }

        particle.renderX = particle.x + pointerX * particle.depth;
        particle.renderY = particle.y + pointerY * particle.depth;
      }

      for (let first = 0; first < particles.length; first += 1) {
        const particle = particles[first];
        const x = particle.renderX;
        const y = particle.renderY;

        for (let second = first + 1; second < particles.length; second += 1) {
          const neighbor = particles[second];
          const dx = x - neighbor.renderX;
          const dy = y - neighbor.renderY;
          const maxDistance = 122 + (particle.depth + neighbor.depth) * 48;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < maxDistance * maxDistance) {
            const distance = Math.sqrt(distanceSquared);
            const strength = (1 - distance / maxDistance) * Math.min(particle.depth, neighbor.depth) * .36;
            const alphaBand = Math.min(3, Math.floor(strength / .07));
            const colorBand = particle.hue > 220 ? 4 : 0;
            connectionPaths[colorBand + alphaBand].push(x, y, neighbor.renderX, neighbor.renderY);
          }
        }
      }

      context.lineWidth = .65;
      for (let group = 0; group < connectionPaths.length; group += 1) {
        const path = connectionPaths[group];
        if (!path.length) continue;
        context.beginPath();
        for (let index = 0; index < path.length; index += 4) {
          context.moveTo(path[index], path[index + 1]);
          context.lineTo(path[index + 2], path[index + 3]);
        }
        context.strokeStyle = group >= 4 ? "rgb(157, 121, 255)" : "rgb(75, 204, 255)";
        context.globalAlpha = .05 + (group % 4) * .025;
        context.stroke();
      }

      context.globalAlpha = 1;
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        const x = particle.renderX;
        const y = particle.renderY;
        const pulse = animate ? .78 + Math.sin(elapsed * 1.3 + index) * .22 : .8;
        const radius = particle.radius * (.45 + particle.depth * .72);
        context.beginPath();
        context.arc(x, y, radius * 3.1, 0, Math.PI * 2);
        context.fillStyle = `hsla(${particle.hue}, 100%, 68%, ${(.16 + particle.depth * .17) * pulse})`;
        context.fill();
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = `hsla(${particle.hue}, 100%, 86%, ${(.4 + particle.depth * .52) * pulse})`;
        context.fill();
      }
      context.restore();

      if (animate) {
        pointer.x += (pointer.targetX - pointer.x) * .1;
        pointer.y += (pointer.targetY - pointer.y) * .1;
      } else {
        pointer.x = 0;
        pointer.y = 0;
      }
    };

    const stopAnimation = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = undefined;
      lastTime = 0;
    };

    const animate = (time) => {
      frame = undefined;
      if (document.hidden || !isInView || !neuralSlide.classList.contains("is-active") || reducedMotion.matches) return;
      drawFrame(time, true);
      frame = window.requestAnimationFrame(animate);
    };

    const updateAnimation = () => {
      stopAnimation();
      if (document.hidden || !isInView || !neuralSlide.classList.contains("is-active")) return;
      if (reducedMotion.matches) {
        drawFrame(0, false);
        return;
      }
      frame = window.requestAnimationFrame(animate);
    };

    const neuralMedia = neuralCanvas.closest(".hero__media");

    neuralMedia.addEventListener("pointermove", (event) => {
      if (!finePointer.matches || reducedMotion.matches) return;
      const bounds = neuralMedia.getBoundingClientRect();
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
    }, { passive: true });
    neuralMedia.addEventListener("pointerleave", () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    });

    if ("ResizeObserver" in window) {
      new ResizeObserver(resizeCanvas).observe(neuralCanvas);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        updateAnimation();
      }).observe(neuralCanvas);
    }

    new MutationObserver(updateAnimation).observe(neuralSlide, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", updateAnimation);
    reducedMotion.addEventListener("change", updateAnimation);
    resizeCanvas();
    updateAnimation();
  }
}

const heroCarousel = document.querySelector("[data-hero-carousel]");

if (heroCarousel) {
  const slides = Array.from(heroCarousel.querySelectorAll(".hero__slide"));
  const previousButton = heroCarousel.querySelector("[data-carousel-prev]");
  const pauseButton = heroCarousel.querySelector("[data-carousel-pause]");
  const nextButton = heroCarousel.querySelector("[data-carousel-next]");
  const currentCount = heroCarousel.querySelector("[data-slide-current]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
  let autoAdvanceTimer;
  let userPaused = false;
  const slideDuration = 3000;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    const nextIndex = (activeIndex + 1) % slides.length;
    const prevIndex = (activeIndex - 1 + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      const isNext = slideIndex === nextIndex;
      const isPrev = slideIndex === prevIndex;

      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-next-preview", isNext);
      slide.classList.toggle("is-prev", isPrev);

      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
    });

    if (currentCount) {
      currentCount.textContent = String(activeIndex + 1).padStart(2, "0");
    }

    startAutoAdvance();
  };

  const stopAutoAdvance = () => {
    window.clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = undefined;
  };

  const startAutoAdvance = () => {
    stopAutoAdvance();
    if (userPaused || reducedMotion.matches || document.hidden || heroCarousel.matches(":hover") || heroCarousel.contains(document.activeElement)) {
      return;
    }
    autoAdvanceTimer = window.setTimeout(() => {
      autoAdvanceTimer = undefined;
      showSlide(activeIndex + 1);
    }, slideDuration);
  };

  if (slides.length > 1 && previousButton && nextButton) {
    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
    if (pauseButton) {
      pauseButton.addEventListener("click", () => {
        userPaused = !userPaused;
        pauseButton.setAttribute("aria-pressed", String(userPaused));
        pauseButton.setAttribute(
          "aria-label",
          userPaused ? "Resume automatic slide rotation" : "Pause automatic slide rotation",
        );
        pauseButton.textContent = userPaused ? "▶" : "Ⅱ";
        if (userPaused) {
          stopAutoAdvance();
        } else {
          startAutoAdvance();
        }
      });
    }
    heroCarousel.addEventListener("mouseenter", stopAutoAdvance);
    heroCarousel.addEventListener("mouseleave", startAutoAdvance);
    heroCarousel.addEventListener("focusin", stopAutoAdvance);
    heroCarousel.addEventListener("focusout", (event) => {
      if (!heroCarousel.contains(event.relatedTarget)) {
        startAutoAdvance();
      }
    });
    document.addEventListener("visibilitychange", startAutoAdvance);
    reducedMotion.addEventListener("change", startAutoAdvance);
    showSlide(activeIndex >= 0 ? activeIndex : 0);
    startAutoAdvance();

    const sliceComposition = document.querySelector(".hero__slice-composition");
    const graphicSlide = document.querySelector(".hero__slide--graphic");
    if (sliceComposition && graphicSlide && !reducedMotion.matches) {
      let tiltFrame;
      const handleSliceMove = (e) => {
        if (!graphicSlide.classList.contains("is-active")) return;
        const rect = sliceComposition.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        if (tiltFrame) cancelAnimationFrame(tiltFrame);
        tiltFrame = requestAnimationFrame(() => {
          sliceComposition.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
        });
      };
      const handleSliceLeave = () => {
        if (tiltFrame) cancelAnimationFrame(tiltFrame);
        sliceComposition.style.transform = "rotateY(0deg) rotateX(0deg)";
      };
      graphicSlide.addEventListener("mousemove", handleSliceMove, { passive: true });
      graphicSlide.addEventListener("mouseleave", handleSliceLeave);
    }
  }
}
