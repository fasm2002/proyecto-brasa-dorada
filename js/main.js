document.addEventListener('DOMContentLoaded', () => {
    initMenuHamburguesa();
    initAcordeonFAQ();
    initCarruselTestimonios();
    initLightboxGaleria();
});
function initMenuHamburguesa() {
    const btnToggle = document.getElementById('btn-menu-toggle');
    const navLinks = document.getElementById('nav-principal');
    if (!btnToggle || !navLinks)
        return;
    btnToggle.addEventListener('click', () => {
        const isExpanded = btnToggle.getAttribute('aria-expanded') === 'true';
        btnToggle.setAttribute('aria-expanded', String(!isExpanded));
        navLinks.classList.toggle('is-open');
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
            btnToggle.setAttribute('aria-expanded', 'false');
            navLinks.classList.remove('is-open');
            btnToggle.focus();
        }
    });
}
function initAcordeonFAQ() {
    const triggers = document.querySelectorAll('.accordion-trigger');
    if (!triggers.length)
        return;
    triggers.forEach((trigger, index) => {
        trigger.addEventListener('click', () => {
            const expanded = trigger.getAttribute('aria-expanded') === 'true';
            const panel = document.getElementById(trigger.getAttribute('aria-controls'));
            triggers.forEach((btn) => {
                btn.setAttribute('aria-expanded', 'false');
                const p = document.getElementById(btn.getAttribute('aria-controls'));
                if (p)
                    p.hidden = true;
                const icon = btn.querySelector('.acc-icon');
                if (icon)
                    icon.textContent = '+';
            });
            if (!expanded && panel) {
                trigger.setAttribute('aria-expanded', 'true');
                panel.hidden = false;
                const icon = trigger.querySelector('.acc-icon');
                if (icon)
                    icon.textContent = '−';
            }
        });
        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                triggers[(index + 1) % triggers.length].focus();
            }
            else if (e.key === 'ArrowUp') {
                e.preventDefault();
                triggers[(index - 1 + triggers.length) % triggers.length].focus();
            }
        });
    });
}
function initCarruselTestimonios() {
    const slides = document.querySelectorAll('.testimonio-slide');
    const btnPrev = document.getElementById('btn-testimonio-prev');
    const btnNext = document.getElementById('btn-testimonio-next');
    const statusEl = document.getElementById('carrusel-estado');
    if (!slides.length || !btnPrev || !btnNext)
        return;
    let currentIndex = 0;
    function mostrarSlide(idx) {
        currentIndex = (idx + slides.length) % slides.length;
        slides.forEach((slide, i) => { slide.hidden = i !== currentIndex; });
        if (statusEl)
            statusEl.textContent = `${currentIndex + 1} / ${slides.length}`;
    }
    btnPrev.addEventListener('click', () => mostrarSlide(currentIndex - 1));
    btnNext.addEventListener('click', () => mostrarSlide(currentIndex + 1));
    const carruselRegion = document.getElementById('carrusel-testimonios');
    if (carruselRegion) {
        carruselRegion.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                mostrarSlide(currentIndex - 1);
            }
            else if (e.key === 'ArrowRight') {
                e.preventDefault();
                mostrarSlide(currentIndex + 1);
            }
        });
    }
    mostrarSlide(0);
}
function initLightboxGaleria() {
    const items = Array.from(document.querySelectorAll('.galeria-item'));
    const backdrop = document.getElementById('lightbox-modal');
    const lbImg = document.getElementById('lightbox-img');
    const lbCaption = document.getElementById('lightbox-caption');
    const btnClose = document.getElementById('lightbox-close');
    const btnPrev = document.getElementById('lightbox-prev');
    const btnNext = document.getElementById('lightbox-next');
    if (!items.length || !backdrop || !lbImg || !lbCaption)
        return;
    let activeIdx = 0;
    let lastFocusedEl = null;
    function openLightbox(idx) {
        activeIdx = (idx + items.length) % items.length;
        const item = items[activeIdx];
        const img = item.querySelector('img');
        const title = item.dataset.titulo || img.alt;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCaption.textContent = `${title} (${activeIdx + 1} de ${items.length})`;
        if (backdrop.hidden)
            lastFocusedEl = document.activeElement;
        backdrop.hidden = false;
        btnClose.focus();
    }
    function closeLightbox() {
        backdrop.hidden = true;
        lbImg.src = '';
        if (lastFocusedEl)
            lastFocusedEl.focus();
    }
    items.forEach((item, idx) => {
        item.addEventListener('click', () => openLightbox(idx));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(idx);
            }
        });
    });
    if (btnClose)
        btnClose.addEventListener('click', closeLightbox);
    if (btnPrev)
        btnPrev.addEventListener('click', () => openLightbox(activeIdx - 1));
    if (btnNext)
        btnNext.addEventListener('click', () => openLightbox(activeIdx + 1));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop)
        closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (backdrop.hidden)
            return;
        if (e.key === 'Escape')
            closeLightbox();
        if (e.key === 'ArrowLeft')
            openLightbox(activeIdx - 1);
        if (e.key === 'ArrowRight')
            openLightbox(activeIdx + 1);
    });
}
