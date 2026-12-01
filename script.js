// ---------- Frases rotativas do hero ----------
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroDesc = document.getElementById('heroDesc');
  const statements = document.querySelectorAll('#heroStatements p');
  let current = 0;

  if (prefersReduced) {
    if (heroDesc) heroDesc.classList.add('is-in');
  } else {
    setTimeout(() => { if (heroDesc) heroDesc.classList.add('is-in'); }, 400);

    if (statements.length > 1) {
      setInterval(() => {
        statements[current].classList.remove('is-active');
        current = (current + 1) % statements.length;
        statements[current].classList.add('is-active');
      }, 2600);
    }
  }

  // ---------- Scroll reveal ----------
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReduced) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px 100px 0px" });
    revealEls.forEach(el => io.observe(el));
  }

  // ---------- Carrosséis (cards de projeto + modal) ----------
  function initCarousel(el) {
    const imgs = Array.from(el.querySelectorAll(':scope > img'));
    const dotsWrap = el.querySelector('.carousel-dots');
    let idx = 0;

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      imgs.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', `Ver imagem ${i + 1}`);
        if (i === 0) dot.classList.add('is-active');
        dot.addEventListener('click', (e) => { e.stopPropagation(); show(i); });
        dotsWrap.appendChild(dot);
      });
    }

    function show(i) {
      idx = (i + imgs.length) % imgs.length;
      imgs.forEach((img, n) => img.classList.toggle('is-active', n === idx));
      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((d, n) => d.classList.toggle('is-active', n === idx));
      }
    }

    const prevBtn = el.querySelector('.carousel-arrow.prev');
    const nextBtn = el.querySelector('.carousel-arrow.next');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); stopAutoplay(); startAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); stopAutoplay(); startAutoplay(); });

    // ---------- Autoplay (avança sozinho a cada 4.5s, pausa no hover) ----------
    let autoplayTimer = null;
    function startAutoplay() {
      if (imgs.length < 2) return;
      clearInterval(autoplayTimer);
      autoplayTimer = setInterval(() => show(idx + 1), 4500);
    }
    function stopAutoplay() {
      clearInterval(autoplayTimer);
    }
    el.addEventListener('mouseenter', stopAutoplay);
    el.addEventListener('mouseleave', startAutoplay);

    show(0);
    startAutoplay();
  }
  document.querySelectorAll('.frame.carousel').forEach(initCarousel);

  // ---------- Modal de projeto com conteúdo incorporado do Behance ----------
  let lastFocusedElement = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    // Evita baixar dezenas de imagens dos projetos antes de o usuário abrir a galeria.
    modal.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeButton = modal.querySelector('.modal-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Interrompe o conteúdo incorporado ao fechar e evita áudio/vídeo em segundo plano.
    const iframe = modal.querySelector('.behance-project-embed');
    if (iframe) {
      const currentSrc = iframe.getAttribute('src');
      iframe.setAttribute('src', 'about:blank');
      requestAnimationFrame(() => iframe.setAttribute('src', currentSrc));
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('.project-modal').forEach(modal => {
    modal.setAttribute('aria-hidden', 'true');
  });

  document.querySelectorAll('.work-item[data-modal]').forEach(item => {
    const trigger = () => openModal(document.getElementById(item.getAttribute('data-modal')));
    item.addEventListener('click', (e) => {
      if (e.target.closest('.carousel-arrow, .carousel-dots, .behance-btn')) return;
      trigger();
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
  });

  document.querySelectorAll('.project-modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal(modal));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.project-modal.is-open').forEach(closeModal);
    }
  });

  // (Bloco antigo que cancelava o wheel e chamava scrollBy foi REMOVIDO.
  //  O scroll agora é tratado só pelo script inline no index.html.)

  // ---------- Menu suspenso (mobile) ----------
  const navToggle = document.getElementById('navToggle');
  const navDropdown = document.getElementById('navDropdown');

  if (navToggle && navDropdown) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navDropdown.classList.remove('is-open');
    };
    navToggle.addEventListener('click', () => {
      const isOpen = navDropdown.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navDropdown.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }
});

// Brilho do Behance: apenas o pequeno cartão reage ao ponteiro.
// Sem listener global de mouse/scroll e sem animação contínua.
(() => {
  const card = document.querySelector('.behance-glow-link');
  if (!card || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let frame = 0;
  card.addEventListener('pointermove', e => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - bounds.left}px`);
      card.style.setProperty('--my', `${e.clientY - bounds.top}px`);
      frame = 0;
    });
  }, { passive: true });
  card.addEventListener('pointerleave', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '50%');
  });
})();


// Evita a sobreposição do WhatsApp com os ícones do rodapé (em todas as páginas).
document.addEventListener('DOMContentLoaded', () => {
  const footer = document.querySelector('footer');
  const floatingButton = document.querySelector('.whatsapp-float');
  if (!footer || !floatingButton || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    floatingButton.classList.toggle('is-footer-visible', entries[0].isIntersecting);
  }, { threshold: 0, rootMargin: '0px 0px -18px 0px' });
  observer.observe(footer);
});


// ---------- Liquid glass: luz acompanha o ponteiro, sem cálculo durante scroll ----------
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.cta-btn, .behance-btn').forEach(button => {
    let frame = 0;
    let clientX = 0, clientY = 0;
    button.addEventListener('pointermove', event => {
      clientX = event.clientX;
      clientY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty('--light-x', `${clientX - rect.left}px`);
        button.style.setProperty('--light-y', `${clientY - rect.top}px`);
        frame = 0;
      });
    }, { passive: true });
    button.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      button.style.removeProperty('--light-x');
      button.style.removeProperty('--light-y');
    });
  });
}


// ---------- Glow dinâmico dos botões ----------
document.querySelectorAll('.cta-btn, .behance-btn').forEach((button) => {
  const updateGlow = (event) => {
    const rect = button.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    button.style.setProperty('--gx', `${x}%`);
    button.style.setProperty('--gy', `${y}%`);
  };
  button.addEventListener('pointermove', updateGlow);
  button.addEventListener('pointerenter', updateGlow);
});




// Áudio e reprodução: mouse no desktop, toque no celular, um vídeo audível por vez.
document.addEventListener('DOMContentLoaded', () => {
  const videos = [...document.querySelectorAll('#videos-single video, #videos-showcase .showcase-a video, #videos-showcase .showcase-c video, #videos video, #videos-feed video, #videos-horizontal video')];
  const sync = video => {
    const host = video.closest('.showcase-card, .single-card, .video-card, .feed-card');
    const button = host?.querySelector('.mute-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(!video.muted));
      button.setAttribute('aria-label', video.muted ? 'Ativar áudio' : 'Desativar áudio');
    }
  };
  const silence = video => { video.muted = true; sync(video); };
  const sound = video => {
    videos.forEach(other => { if (other !== video) silence(other); });
    video.muted = false; sync(video);
    video.play().catch(() => { silence(video); video.play().catch(() => {}); });
  };
  const toggle = video => { if (video.muted) sound(video); else silence(video); };
  videos.forEach(video => {
    silence(video);
    const host = video.closest('.showcase-card, .single-card, .video-card, .feed-card') || video;
    const hoverTarget = video.closest('.frame') || host;
    hoverTarget.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') sound(video); });
    hoverTarget.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      silence(video);
      if (!video.autoplay) video.pause();
    });
    video.tabIndex = 0;
    video.setAttribute('aria-label', 'Vídeo: clique ou toque para alternar o áudio');
    video.addEventListener('click', () => toggle(video));
    video.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(video); }
    });
    const button = host.querySelector('.mute-toggle');
    if (button) button.addEventListener('click', event => { event.stopPropagation(); toggle(video); });
  });
  // Silencia peças que saem da tela; pausa vídeos automáticos fora da área visível.
  const all = [...document.querySelectorAll('main video')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) { silence(target); target.pause(); }
      else if (!target.hidden && (target.autoplay || target.closest('#videos'))) { target.play().catch(() => {}); }
    }), {threshold: 0.08});
    all.forEach(video => observer.observe(video));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) all.forEach(silence); });
  const alpha = document.querySelector('.showcase-b video');
  const fallback = document.querySelector('.veertien-alpha-fallback');
  if (alpha && fallback) {
    const staticImage = () => { alpha.pause(); alpha.removeAttribute('autoplay'); alpha.hidden = true; fallback.hidden = false; };
    alpha.addEventListener('error', staticImage);
    alpha.querySelector('source')?.addEventListener('error', staticImage);
    // Safari pode reproduzir VP9 sem preservar o canal alfa.
    if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR|Android/.test(navigator.userAgent) || /iPhone|iPad|iPod/.test(navigator.userAgent)) staticImage();
  }
});
