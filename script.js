       'use strict';

        /**
         * Configurações globais
         */
        const config = {
            animations: {
                threshold: 0.2,
                rootMargin: '0px 0px -100px 0px'
            },
            progress: {
                updateThrottle: 100
            }
        };

        /**
         * Elementos DOM
         */
        const elements = {
            header: document.getElementById('header'),
            navToggle: document.getElementById('navToggle'),
            nav: document.getElementById('nav'),
            progressBar: document.getElementById('progressBar'),
            sections: document.querySelectorAll('.section'),
            checklistItems: document.querySelectorAll('.checklist-item'),
            legalModal: document.getElementById('legalModal'),
            modalClose: document.querySelector('.modal-close'),
            showLegal: document.getElementById('showLegal')
        };

        /**
         * Observer para animações de scroll
         */
        const createScrollObserver = () => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate');
                    }
                });
            }, config.animations);

            elements.sections.forEach(section => observer.observe(section));
        };

        /**
         * Progress Bar de Scroll
         */
        class ProgressBar {
            constructor() {
                this.lastScrollY = 0;
                this.ticking = false;
                this.bindEvents();
            }

            bindEvents() {
                window.addEventListener('scroll', this.throttle(this.update.bind(this), config.progress.updateThrottle));
            }

            update() {
                if (!this.ticking) {
                    requestAnimationFrame(() => {
                        const scrollTop = window.scrollY;
                        const docHeight = document.body.scrollHeight - window.innerHeight;
                        const progress = (scrollTop / docHeight) * 100;
                        
                        elements.progressBar.style.width = `${progress}%`;
                        this.ticking = false;
                    });
                    this.ticking = true;
                }
            }

            throttle(func, limit) {
                let inThrottle;
                return function() {
                    const args = arguments;
                    const context = this;
                    if (!inThrottle) {
                        func.apply(context, args);
                        inThrottle = true;
                        setTimeout(() => inThrottle = false, limit);
                    }
                };
            }
        }

        /**
         * Header Scroll Effects
         */
        class HeaderEffects {
            constructor() {
                this.bindEvents();
            }

            bindEvents() {
                window.addEventListener('scroll', this.handleScroll.bind(this));
                window.addEventListener('resize', this.handleScroll.bind(this));
            }

            handleScroll() {
                const scrolled = window.scrollY > 50;
                elements.header.classList.toggle('header-scrolled', scrolled);
            }
        }

        /**
         * Checklist Interativo Avançado
         */
        class InteractiveChecklist {
            constructor() {
                this.completedCount = 0;
                this.init();
            }

            init() {
                elements.checklistItems.forEach((item, index) => {
                    item.addEventListener('click', () => this.toggleItem(item));
                    item.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            this.toggleItem(item);
                        }
                    });
                });
            }

            toggleItem(item) {
                const isCompleted = item.classList.toggle('completed');
                const icon = item.querySelector('.checklist-icon');
                const ariaChecked = item.getAttribute('aria-checked') === 'true';
                
                item.setAttribute('aria-checked', !ariaChecked);
                
                if (isCompleted) {
                    this.completedCount++;
                    icon.style.animation = 'pulse 0.6s ease';
                } else {
                    this.completedCount--;
                }
                
                // Feedback háptico
                if ('vibrate' in navigator) {
                    navigator.vibrate(50);
                }
            }
        }

        /**
         * Navegação Smooth e Ativa
         */
        class Navigation {
            constructor() {
                this.init();
            }

            init() {
                // Smooth scroll para links internos
                document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                    anchor.addEventListener('click', this.handleNavClick);
                });

                // Nav mobile toggle
                elements.navToggle.addEventListener('click', () => {
                    elements.nav.classList.toggle('active');
                    elements.navToggle.textContent = elements.nav.classList.contains('active') ? '✕' : '☰';
                });

                // Nav ativa
                window.addEventListener('scroll', this.updateActiveNav.bind(this));
            }

            handleNavClick(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
                
                // Fecha mobile nav
                elements.nav.classList.remove('active');
                elements.navToggle.textContent = '☰';
            }

            updateActiveNav() {
                const sections = document.querySelectorAll('.section');
                const navLinks = document.querySelectorAll('nav a[data-section]');
                
                let current = '';
                sections.forEach(section => {
                    const sectionTop = section.offsetTop;
                    if (scrollY >= sectionTop - 200) {
                        current = section.getAttribute('id');
                    }
                });
                
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('data-section') === current);
                });
            }
        }

        /**
         * Modal Controller
         */
        class ModalController {
            constructor() {
                elements.showLegal.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openModal();
                });
                
                elements.modalClose.addEventListener('click', () => this.closeModal());
                elements.legalModal.addEventListener('click', (e) => {
                    if (e.target === elements.legalModal) this.closeModal();
                });
                
                // Escape key
                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && elements.legalModal.classList.contains('active')) {
                        this.closeModal();
                    }
                });
            }

            openModal() {
                elements.legalModal.classList.add('active');
                elements.legalModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
            }

            closeModal() {
                elements.legalModal.classList.remove('active');
                elements.legalModal.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
            }
        }

        /**
         * Service Worker para PWA (Offline)
         */
        class PWA {
            constructor() {
                if ('serviceWorker' in navigator) {
                    window.addEventListener('load', () => {
                        navigator.serviceWorker.register('/sw.js')
                            .then(reg => console.log('SW registered'))
                            .catch(err => console.log('SW registration failed'));
                    });
                }
            }
        }

        /**
         * Inicialização
         */
        class App {
            constructor() {
                new ProgressBar();
                new HeaderEffects();
                new InteractiveChecklist();
                new Navigation();
                new ModalController();
                new PWA();
                createScrollObserver();
                
                // Performance metrics
                if ('performance' in window) {
                    console.log('LCP:', performance.getEntriesByType('largest-contentful-paint')[0]?.startTime);
                }
            }
        }

        // Inicializar quando DOM estiver pronto
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => new App());
        } else {
            new App();
        }

        // Preload para performance
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                // Pré-carregar recursos críticos
                const links = document.querySelectorAll('a[href^="http"]');
                links.forEach(link => {
                    link.addEventListener('mouseenter', () => {
                        const linkEl = document.createElement('link');
                        linkEl.rel = 'preload';
                        linkEl.href = link.href;
                        linkEl.as = 'document';
                        document.head.appendChild(linkEl);
                    });
                });
            });
        }
