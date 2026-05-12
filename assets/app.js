document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================
     1. VARIÁVEIS GLOBAIS DO HEADER E ACESSIBILIDADE
     ========================================== */
  const header = document.getElementById("main-header");

  if (header) {
    const menuBtn = header.querySelector(".header__menu-btn");
    const navLinks = header.querySelectorAll(".nav__link");
    const navMenu = header.querySelector(".header__nav");

    const toggleMenu = () => {
      const isActive = header.classList.toggle("is-active");
      menuBtn.setAttribute("aria-expanded", isActive);
      document.body.style.overflow = isActive ? "hidden" : "";
    };

    if (menuBtn) {
      menuBtn.addEventListener("click", toggleMenu);
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (header.classList.contains("is-active")) {
          toggleMenu();
        }
      });
    });

    /* --- EFEITO DE SCROLL OTIMIZADO (GPU / rAF) --- */
    let ticking = false;
    const updateHeaderScroll = () => {
      if (window.scrollY > 50) {
        header.classList.add("header--scrolled");
      } else {
        header.classList.remove("header--scrolled");
      }
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeaderScroll);
          ticking = true;
        }
      },
      { passive: true },
    );
  }

  /* ==========================================
     2. HERO LCP OPTIMIZATION (Load-Aware)
     ========================================== */
  const heroSection = document.querySelector(".hero");
  const heroImage = document.querySelector(".hero__image");

  if (heroSection && heroImage) {
    const revealHeroContent = () => {
      requestAnimationFrame(() => {
        heroSection.classList.add("is-loaded");
      });
    };

    if (heroImage.complete) {
      revealHeroContent();
    } else {
      heroImage.addEventListener("load", revealHeroContent, { once: true });
      // Fallback seguro de 2.5s para evitar que o usuário fique aguardando texto indefinidamente em conexões 3G instáveis
      setTimeout(revealHeroContent, 2500);
    }
  }
  /* ==========================================
     3. GLOBAL INTERSECTION OBSERVER (Performance)
     ========================================== */
  // Unificamos as observações de Features e Trust para poupar recursos do navegador
  const observerOptions = {
    root: null,
    rootMargin: "0px 0px -10% 0px",
    threshold: 0.1,
  };

  const scrollRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Usamos requestAnimationFrame para garantir que a classe seja adicionada no frame perfeito da pintura
        requestAnimationFrame(() => {
          entry.target.classList.add("is-visible");
        });
        observer.unobserve(entry.target); // Libera o elemento da memória
      }
    });
  }, observerOptions);

  // Captura todos os elementos que precisam animar ao rolar (Features, Header da Seção, Trust)
  const elementsToReveal = document.querySelectorAll(".scroll-reveal");
  elementsToReveal.forEach((el) => scrollRevealObserver.observe(el));

  /* ==========================================
     4. PAINEL DE SERVIÇOS (Event Delegation Otimizado)
     ========================================== */
  const servicesShowcase = document.querySelector(".services__showcase");

  if (servicesShowcase) {
    const serviceCards = servicesShowcase.querySelectorAll(".services__card");

    const activateServiceCard = (targetCard) => {
      if (targetCard.classList.contains("is-active")) return;

      // Protege contra layout thrashing empacotando as mudanças no rAF
      requestAnimationFrame(() => {
        serviceCards.forEach((card) => card.classList.remove("is-active"));
        targetCard.classList.add("is-active");
      });
    };

    servicesShowcase.addEventListener("mouseover", (event) => {
      const hoveredCard = event.target.closest(".services__card");
      if (hoveredCard) {
        activateServiceCard(hoveredCard);
      }
    });

    servicesShowcase.addEventListener("focusin", (event) => {
      const focusedCard = event.target.closest(".services__card");
      if (focusedCard) {
        activateServiceCard(focusedCard);
      }
    });
  } /* ==========================================
     5. PORTFÓLIO: SLIDER ANTES E DEPOIS (Pointer Events)
     ========================================== */
  const comparisonSlider = document.getElementById("portfolio-comparison");

  if (comparisonSlider) {
    const beforeWrapper = comparisonSlider.querySelector(
      ".portfolio__img-before-wrapper",
    );
    const handle = comparisonSlider.querySelector(".portfolio__handle");
    let isDragging = false;

    const moveSlider = (e) => {
      if (!isDragging) return;

      const rect = comparisonSlider.getBoundingClientRect();
      let x = (e.clientX - rect.left) / rect.width;

      if (x < 0) x = 0;
      if (x > 1) x = 1;

      const percentage = x * 100;

      // requestAnimationFrame empacota a mudança visual para evitar Layout Thrashing
      requestAnimationFrame(() => {
        beforeWrapper.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
        handle.style.left = `${percentage}%`;
      });
    };

    // Uso de pointer events unifica mouse e touch de forma performática
    comparisonSlider.addEventListener(
      "pointerdown",
      (e) => {
        isDragging = true;
        comparisonSlider.setPointerCapture(e.pointerId);
        moveSlider(e);
      },
      { passive: true },
    ); // passive: true diz ao navegador que não vamos bloquear o scroll nativo

    comparisonSlider.addEventListener("pointermove", moveSlider, {
      passive: true,
    });

    comparisonSlider.addEventListener("pointerup", (e) => {
      isDragging = false;
      comparisonSlider.releasePointerCapture(e.pointerId);
    });

    comparisonSlider.addEventListener("pointercancel", (e) => {
      isDragging = false;
      comparisonSlider.releasePointerCapture(e.pointerId);
    });
  }

  /* ==========================================
     6. GOOGLE REVIEWS: AUTOPLAY INTELIGENTE (Intersection Observer)
     ========================================== */
  const carousel = document.getElementById("reviews-carousel");

  if (carousel) {
    let isAutoPlaying = true;
    let scrollInterval;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const startAutoPlay = () => {
      if (prefersReducedMotion || scrollInterval) return;

      scrollInterval = setInterval(() => {
        if (!isAutoPlaying) return;

        const firstCard = carousel.querySelector(".reviews__card");
        if (!firstCard) return;

        const cardWidth = firstCard.offsetWidth + 16;
        const isAtEnd =
          carousel.scrollLeft + carousel.offsetWidth >=
          carousel.scrollWidth - 10;

        if (isAtEnd) {
          carousel.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          carousel.scrollBy({ left: cardWidth, behavior: "smooth" });
        }
      }, 5000);
    };

    const stopAutoPlay = () => {
      clearInterval(scrollInterval);
      scrollInterval = null;
    };

    // Pausa via interação
    const pauseAutoPlay = () => (isAutoPlaying = false);
    const resumeAutoPlay = () => (isAutoPlaying = true);

    carousel.addEventListener("mouseenter", pauseAutoPlay, { passive: true });
    carousel.addEventListener("mouseleave", resumeAutoPlay, { passive: true });
    carousel.addEventListener("touchstart", pauseAutoPlay, { passive: true });
    carousel.addEventListener("touchend", resumeAutoPlay, { passive: true });

    // A MÁGICA: Só executa o setInterval se o carrossel estiver visível na tela
    const carouselObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAutoPlay();
          } else {
            stopAutoPlay(); // Economiza bateria e CPU do usuário
          }
        });
      },
      { threshold: 0.1 },
    );

    carouselObserver.observe(carousel);
  } /* ==========================================
     7. FAQ: FILTRAGEM DINÂMICA (Event Delegation & rAF)
     ========================================== */
  const faqNav = document.querySelector(".faq__nav");
  const faqItems = document.querySelectorAll(".faq__item");
  const faqBtns = document.querySelectorAll(".faq__nav-btn");

  if (faqNav && faqItems.length > 0) {
    // Apenas UM event listener para a navegação inteira
    faqNav.addEventListener("click", (e) => {
      const targetBtn = e.target.closest(".faq__nav-btn");
      if (!targetBtn) return; // Se não clicou num botão, ignora

      const filterValue = targetBtn.getAttribute("data-filter");

      // requestAnimationFrame empacota todas as leituras/escritas do DOM
      requestAnimationFrame(() => {
        // 1. Atualiza botões
        faqBtns.forEach((btn) =>
          btn.classList.toggle("is-active", btn === targetBtn),
        );

        // 2. Filtra os itens
        faqItems.forEach((item) => {
          const itemCategory = item.getAttribute("data-category");
          const isMatch = filterValue === "all" || itemCategory === filterValue;

          // Fecha o acordeão caso ele esteja aberto e não for "all"
          if (!isMatch || filterValue !== "all") {
            item.removeAttribute("open");
          }

          // Usa classe CSS nativa em vez de injetar inline styles
          item.classList.toggle("is-hidden", !isMatch);
        });
      });
    });
  }

  /* ==========================================
     8. RODAPÉ: ACORDEÕES MOBILE E AUTOMAÇÕES
     ========================================== */

  // Atualiza o ano automaticamente com baixo custo
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Acordeão Mobile via Event Delegation
  const footer = document.querySelector(".footer");

  if (footer) {
    footer.addEventListener("click", (e) => {
      // Regra de Ouro: Só executa se for Mobile
      if (window.innerWidth > 768) return;

      const title = e.target.closest(".footer__title");
      if (!title) return;

      const parentCol = title.parentElement;

      requestAnimationFrame(() => {
        // Opção: Fecha outros acordeões abertos para foco total
        const openCols = footer.querySelectorAll(".footer__col.is-open");
        openCols.forEach((col) => {
          if (col !== parentCol) col.classList.remove("is-open");
        });

        // Alterna o estado do clicado
        parentCol.classList.toggle("is-open");
      });
    });
  }
  /* ==========================================
     9. COOKIE BANNER (Performance & LGPD)
     ========================================== */
  const cookieBanner = document.getElementById("cookie-consent-banner");
  const acceptBtn = document.getElementById("cookie-accept-btn");
  const settingsBtn = document.getElementById("cookie-settings-btn");

  if (cookieBanner && acceptBtn) {
    // 1. Verificação ultrarrápida no cache local do navegador
    const hasAccepted = localStorage.getItem("vmg_cookie_consent");

    // Se não aceitou, mostra o banner de forma otimizada
    if (!hasAccepted) {
      // Delay de 2.5s protege o LCP (Largest Contentful Paint)
      setTimeout(() => {
        // rAF garante que a animação rode na GPU no frame perfeito
        requestAnimationFrame(() => {
          cookieBanner.classList.add("is-visible");
          cookieBanner.setAttribute("aria-hidden", "false");
        });
      }, 2500);
    }

    // 2. Lógica de Aceite e Limpeza de Memória
    const acceptCookies = () => {
      // Grava a permissão no navegador do usuário
      localStorage.setItem("vmg_cookie_consent", "accepted");

      requestAnimationFrame(() => {
        // Aciona a animação de saída (CSS transition)
        cookieBanner.classList.remove("is-visible");
        cookieBanner.setAttribute("aria-hidden", "true");

        // Remove o elemento do HTML após a animação (400ms definidos no CSS)
        // Isso economiza processamento e memória RAM em sessões longas
        setTimeout(() => {
          cookieBanner.remove();
        }, 400);
      });
    };

    // 3. Delegação de Eventos
    acceptBtn.addEventListener("click", acceptCookies);

    // Ação do botão Secundário (Preferências)
    if (settingsBtn) {
      settingsBtn.addEventListener("click", () => {
        // Direciona para a página de Privacidade que mapeamos no Footer
        window.location.href = "termos/privacidade.html";
      });
    }
  }
});
