document.addEventListener("DOMContentLoaded", () => {
  // 1. Seleciona todas as seções e links do índice
  const sections = document.querySelectorAll(".docs-section");
  const navLinks = document.querySelectorAll(".docs-toc__link");

  // Aborta se não estiver na página de documentos
  if (sections.length === 0 || navLinks.length === 0) return;

  // 2. Configura o Intersection Observer
  const observerOptions = {
    root: null,
    // rootMargin cria uma "linha de gatilho" no meio da tela
    rootMargin: "-20% 0px -70% 0px", 
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Pega o ID da seção atual
        const currentId = entry.target.getAttribute("id");

        // Atualiza a classe 'is-active' usando requestAnimationFrame para evitar reflow
        requestAnimationFrame(() => {
          navLinks.forEach((link) => {
            link.classList.remove("is-active");
            if (link.getAttribute("href") === `#${currentId}`) {
              link.classList.add("is-active");
            }
          });
        });
      }
    });
  }, observerOptions);

  // 3. Inicia a observação de cada seção
  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
});