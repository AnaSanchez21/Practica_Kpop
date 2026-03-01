/**
 * K-Pop Universe - Main JavaScript
 * Funcionalidades dinámicas para la página de promociones con imágenes locales
 */

// ============================================
// CONFIGURACIÓN
// ============================================
const CONFIG = {
    particleCount: 50,
    countdownTargetDays: 30,
    tiltMaxRotation: 15,
    tiltPerspective: 1000,
    imagePath: 'images/',
    supportedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif']
};

// ============================================
// UTILIDADES
// ============================================
const utils = {
    padNumber: (num, places = 2) => String(num).padStart(places, '0'),
    
    random: (min, max) => Math.random() * (max - min) + min,
    
    calculateTilt: (element, event) => {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        return {
            x: ((y - centerY) / centerY) * -CONFIG.tiltMaxRotation,
            y: ((x - centerX) / centerX) * CONFIG.tiltMaxRotation
        };
    },

    /**
     * Crea un SVG placeholder cuando la imagen falla
     */
    createPlaceholderSVG: (artistName) => {
        const colors = {
            'ENHYPEN': '#d4af37',
            'BLACKPINK': '#ff69b4',
            'Stray Kids': '#00bfff',
            'TWICE': '#ff1493',
            'NewJeans': '#87ceeb',
            'SEVENTEEN': '#dda0dd',
            'default': '#ff00ff'
        };
        
        const color = colors[artistName] || colors.default;
        const initial = artistName.charAt(0).toUpperCase();
        
        return `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Cdefs%3E%3ClinearGradient id="g" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:%231a1a2e"/%3E%3Cstop offset="100%25" style="stop-color:%230f3460"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="600" height="400" fill="url(%23g)"/%3E%3Ccircle cx="300" cy="200" r="80" fill="${encodeURIComponent(color)}" opacity="0.3"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="${encodeURIComponent(color)}" font-size="120" font-weight="bold" font-family="Arial"%3E${initial}%3C/text%3E%3Ctext x="50%25" y="85%25" dominant-baseline="middle" text-anchor="middle" fill="%23ffffff" font-size="24" font-family="Arial"%3E${encodeURIComponent(artistName)}%3C/text%3E%3C/svg%3E`;
    }
};

// ============================================
// MÓDULO DE PARTÍCULAS
// ============================================
const particlesModule = {
    container: null,

    init() {
        this.container = document.getElementById('particles');
        if (!this.container) return;
        
        this.createParticles();
    },

    createParticles() {
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < CONFIG.particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const left = utils.random(0, 100);
            const delay = utils.random(0, 15);
            const duration = utils.random(10, 20);
            const size = utils.random(2, 6);
            
            particle.style.cssText = `
                left: ${left}%;
                width: ${size}px;
                height: ${size}px;
                animation-delay: ${delay}s;
                animation-duration: ${duration}s;
                opacity: ${utils.random(0.3, 0.8)};
            `;
            
            fragment.appendChild(particle);
        }

        this.container.appendChild(fragment);
    }
};

// ============================================
// MÓDULO DE COUNTDOWN
// ============================================
const countdownModule = {
    elements: {},
    targetDate: null,
    intervalId: null,

    init() {
        this.elements = {
            days: document.getElementById('days'),
            hours: document.getElementById('hours'),
            minutes: document.getElementById('minutes'),
            seconds: document.getElementById('seconds')
        };

        if (Object.values(this.elements).some(el => !el)) {
            console.warn('Countdown elements not found');
            return;
        }

        this.targetDate = new Date();
        this.targetDate.setDate(this.targetDate.getDate() + CONFIG.countdownTargetDays);
        this.targetDate.setHours(0, 0, 0, 0);

        this.start();
    },

    start() {
        this.update();
        this.intervalId = setInterval(() => this.update(), 1000);
    },

    update() {
        const now = new Date().getTime();
        const distance = this.targetDate - now;

        if (distance < 0) {
            this.stop();
            this.showExpired();
            return;
        }

        const calculations = {
            days: Math.floor(distance / (1000 * 60 * 60 * 24)),
            hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((distance % (1000 * 60)) / 1000)
        };

        Object.keys(calculations).forEach(unit => {
            const value = utils.padNumber(calculations[unit]);
            if (this.elements[unit].textContent !== value) {
                this.elements[unit].textContent = value;
            }
        });
    },

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    },

    showExpired() {
        Object.values(this.elements).forEach(el => {
            el.textContent = '00';
            el.style.color = '#ff0000';
        });
    }
};

// ============================================
// MÓDULO DE CARDS CON IMÁGENES LOCALES
// ============================================
const cardsModule = {
    cards: [],

    init() {
        this.cards = document.querySelectorAll('.card');
        this.setupImages();
        this.bindEvents();
    },

    setupImages() {
        this.cards.forEach(card => {
            const img = card.querySelector('.card-img');
            const imageContainer = card.querySelector('.card-image');
            const artistName = card.dataset.artist;
            
            if (!img || !imageContainer) return;

            // Estado inicial de carga
            imageContainer.classList.add('loading');

            // Evento cuando la imagen carga correctamente
            img.addEventListener('load', () => {
                imageContainer.classList.remove('loading');
                img.classList.add('loaded');
                console.log(`✅ Imagen cargada: ${artistName}`);
            });

            // Evento cuando la imagen falla
            img.addEventListener('error', () => {
                this.handleImageError(img, imageContainer, artistName);
            });

            // Verificar si la imagen ya está en caché (carga instantánea)
            if (img.complete && img.naturalHeight !== 0) {
                imageContainer.classList.remove('loading');
                img.classList.add('loaded');
            }
        });
    },

    handleImageError(img, container, artistName) {
        console.warn(`❌ Error cargando imagen para: ${artistName}`);
        
        container.classList.remove('loading');
        container.classList.add('has-error');
        img.classList.add('error');
        
        // Usar SVG placeholder generado dinámicamente
        img.src = utils.createPlaceholderSVG(artistName);
        img.alt = `${artistName} - Imagen no disponible`;
        
        // Agregar mensaje de error visual
        const errorMsg = document.createElement('div');
        errorMsg.className = 'image-error-msg';
        errorMsg.innerHTML = `📷<br>Imagen no encontrada<br><small>Revisa: images/${artistName.toLowerCase().replace(' ', '-')}.jpg</small>`;
        container.appendChild(errorMsg);
    },

    bindEvents() {
        this.cards.forEach(card => {
            card.addEventListener('mousemove', (e) => this.handleMouseMove(e, card));
            card.addEventListener('mouseleave', () => this.handleMouseLeave(card));
            card.addEventListener('click', () => this.handleClick(card));
        });
    },

    handleMouseMove(event, card) {
        // Solo aplicar tilt si la imagen cargó correctamente
        const img = card.querySelector('.card-img');
        if (!img.classList.contains('loaded')) return;
        
        const rotation = utils.calculateTilt(card, event);
        
        card.style.transform = `
            perspective(${CONFIG.tiltPerspective}px) 
            rotateX(${rotation.x}deg) 
            rotateY(${rotation.y}deg) 
            translateY(-10px)
        `;
    },

    handleMouseLeave(card) {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    },

    handleClick(card) {
        const artist = card.dataset.artist;
        if (artist) {
            console.log(`🎵 Artista seleccionado: ${artist}`);
            this.showArtistModal(artist);
        }
    },

    showArtistModal(artist) {
        // Remover modal existente si hay
        const existingModal = document.querySelector('.artist-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.className = 'artist-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'modal-title');
        
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" aria-label="Cerrar modal">&times;</button>
                <h3 id="modal-title">${artist}</h3>
                <p>¡Próximamente más información sobre ${artist}!<br>Conciertos, merchandise y contenido exclusivo.</p>
                <button class="cta-button modal-cta">Notificarme cuando haya novedades</button>
            </div>
        `;
        
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden'; // Prevenir scroll
        
        // Cerrar modal al hacer clic fuera o en la X
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.classList.contains('modal-close')) {
                this.closeModal(modal);
            }
        });

        // Cerrar con tecla Escape
        const closeOnEscape = (e) => {
            if (e.key === 'Escape') {
                this.closeModal(modal);
                document.removeEventListener('keydown', closeOnEscape);
            }
        };
        document.addEventListener('keydown', closeOnEscape);
        
        // Acción del botón CTA
        modal.querySelector('.modal-cta').addEventListener('click', () => {
            alert(`¡Te notificaremos sobre ${artist}!`);
            this.closeModal(modal);
        });
    },

    closeModal(modal) {
        modal.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 300);
    }
};

// ============================================
// MÓDULO DE PARALLAX
// ============================================
const parallaxModule = {
    header: null,
    ticking: false,

    init() {
        this.header = document.querySelector('.main-header');
        if (!this.header) return;
        
        window.addEventListener('scroll', () => this.handleScroll(), { passive: true });
    },

    handleScroll() {
        if (!this.ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                this.header.style.transform = `translateY(${scrolled * 0.5}px)`;
                this.ticking = false;
            });
            this.ticking = true;
        }
    }
};

// ============================================
// MÓDULO DE VALIDACIÓN DE IMÁGENES
// ============================================
const imageValidationModule = {
    init() {
        this.checkImagesExist();
    },

    checkImagesExist() {
        const requiredImages = [
            'enhypen.jpg',
            'blackpink.jpg',
            'stray-kids.jpg',
            'twice.jpg',
            'newjeans.jpg',
            'seventeen.jpg'
        ];

        console.log('📁 Verificando imágenes requeridas:');
        requiredImages.forEach(img => {
            console.log(`   📷 ${CONFIG.imagePath}${img}`);
        });
        
        console.log('💡 Asegúrate de colocar las imágenes en la carpeta "images/"');
    }
};

// ============================================
// INICIALIZACIÓN PRINCIPAL
// ============================================
const App = {
    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.boot());
        } else {
            this.boot();
        }
    },

    boot() {
        console.log('🎵 K-Pop Universe initialized');
        console.log('🧛 Artista destacado: ENHYPEN');
        console.log('📁 Modo: Imágenes locales');
        
        particlesModule.init();
        countdownModule.init();
        cardsModule.init();
        parallaxModule.init();
        imageValidationModule.init();

        // Exponer utilidades globalmente para debugging
        window.KpopApp = {
            config: CONFIG,
            modules: {
                particles: particlesModule,
                countdown: countdownModule,
                cards: cardsModule,
                parallax: parallaxModule,
                validation: imageValidationModule
            },
            utils: utils
        };
        
        console.log('✅ Aplicación lista. Escribe "KpopApp" en consola para debug.');
    }
};

// Iniciar aplicación
App.init();