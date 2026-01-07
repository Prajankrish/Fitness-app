/**
 * Major Fitness - Heritage B17 Product Page JavaScript
 * =====================================================
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all modules
    ProductGallery.init();
    ProductTabs.init();
    ProductAddons.init();
    QuantitySelector.init();
    FAQAccordion.init();
    SmoothScroll.init();
    CartFunctionality.init();
});

/**
 * Product Image Gallery Module
 */
const ProductGallery = {
    mainImage: null,
    thumbnails: null,

    init() {
        this.mainImage = document.getElementById('mainImage');
        this.thumbnails = document.querySelectorAll('.thumbnail');

        if (!this.mainImage || !this.thumbnails.length) return;

        this.bindEvents();
    },

    bindEvents() {
        this.thumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', (e) => this.changeImage(e));
        });

        // Zoom functionality
        const zoomBtn = document.querySelector('.zoom-btn');
        if (zoomBtn) {
            zoomBtn.addEventListener('click', () => this.openZoom());
        }
    },

    changeImage(e) {
        const thumbnail = e.currentTarget;
        const newImageSrc = thumbnail.dataset.image;

        // Update main image with fade effect
        this.mainImage.style.opacity = '0';
        
        setTimeout(() => {
            this.mainImage.src = newImageSrc;
            this.mainImage.style.opacity = '1';
        }, 150);

        // Update active state
        this.thumbnails.forEach(t => t.classList.remove('active'));
        thumbnail.classList.add('active');
    },

    openZoom() {
        // Create lightbox
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-overlay"></div>
            <div class="lightbox-content">
                <img src="${this.mainImage.src}" alt="${this.mainImage.alt}">
                <button class="lightbox-close" aria-label="Close">&times;</button>
            </div>
        `;

        document.body.appendChild(lightbox);
        document.body.style.overflow = 'hidden';

        // Add styles dynamically
        const style = document.createElement('style');
        style.textContent = `
            .lightbox {
                position: fixed;
                inset: 0;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: fadeIn 0.3s ease;
            }
            .lightbox-overlay {
                position: absolute;
                inset: 0;
                background: rgba(0, 0, 0, 0.9);
            }
            .lightbox-content {
                position: relative;
                max-width: 90vw;
                max-height: 90vh;
            }
            .lightbox-content img {
                max-width: 100%;
                max-height: 90vh;
                object-fit: contain;
            }
            .lightbox-close {
                position: absolute;
                top: -40px;
                right: 0;
                font-size: 32px;
                color: white;
                background: none;
                border: none;
                cursor: pointer;
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        // Close handlers
        lightbox.querySelector('.lightbox-overlay').addEventListener('click', () => this.closeLightbox(lightbox));
        lightbox.querySelector('.lightbox-close').addEventListener('click', () => this.closeLightbox(lightbox));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeLightbox(lightbox);
        });
    },

    closeLightbox(lightbox) {
        lightbox.remove();
        document.body.style.overflow = '';
    }
};

/**
 * Product Tabs Module
 */
const ProductTabs = {
    tabs: null,
    contents: null,

    init() {
        this.tabs = document.querySelectorAll('.tab-btn');
        this.contents = document.querySelectorAll('.tab-content');

        if (!this.tabs.length) return;

        this.bindEvents();
    },

    bindEvents() {
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e));
        });
    },

    switchTab(e) {
        const tab = e.currentTarget;
        const targetId = tab.dataset.tab;

        // Update tab states
        this.tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Update content visibility
        this.contents.forEach(content => {
            content.classList.remove('active');
            if (content.id === targetId) {
                content.classList.add('active');
            }
        });
    }
};

/**
 * Product Add-ons Module
 */
const ProductAddons = {
    basePrice: 1999.00,
    addons: null,
    totalPriceElement: null,
    quantityInput: null,

    init() {
        this.addons = document.querySelectorAll('input[name="addon"]');
        this.totalPriceElement = document.getElementById('totalPrice');
        this.quantityInput = document.getElementById('quantity');

        if (!this.addons.length) return;

        this.bindEvents();
    },

    bindEvents() {
        this.addons.forEach(addon => {
            addon.addEventListener('change', () => this.updateTotal());
        });
    },

    updateTotal() {
        let addonsTotal = 0;

        this.addons.forEach(addon => {
            if (addon.checked) {
                addonsTotal += parseFloat(addon.dataset.price);
            }
        });

        const quantity = parseInt(this.quantityInput.value) || 1;
        const total = (this.basePrice + addonsTotal) * quantity;

        this.totalPriceElement.textContent = this.formatPrice(total);
    },

    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    },

    getSelectedAddons() {
        const selected = [];
        this.addons.forEach(addon => {
            if (addon.checked) {
                selected.push({
                    id: addon.value,
                    price: parseFloat(addon.dataset.price)
                });
            }
        });
        return selected;
    }
};

/**
 * Quantity Selector Module
 */
const QuantitySelector = {
    input: null,
    minusBtn: null,
    plusBtn: null,

    init() {
        this.input = document.getElementById('quantity');
        this.minusBtn = document.querySelector('.qty-btn.minus');
        this.plusBtn = document.querySelector('.qty-btn.plus');

        if (!this.input) return;

        this.bindEvents();
    },

    bindEvents() {
        if (this.minusBtn) {
            this.minusBtn.addEventListener('click', () => this.decrease());
        }

        if (this.plusBtn) {
            this.plusBtn.addEventListener('click', () => this.increase());
        }

        this.input.addEventListener('change', () => this.validate());
        this.input.addEventListener('input', () => this.validate());
    },

    decrease() {
        const current = parseInt(this.input.value) || 1;
        const min = parseInt(this.input.min) || 1;

        if (current > min) {
            this.input.value = current - 1;
            this.triggerUpdate();
        }
    },

    increase() {
        const current = parseInt(this.input.value) || 1;
        const max = parseInt(this.input.max) || 10;

        if (current < max) {
            this.input.value = current + 1;
            this.triggerUpdate();
        }
    },

    validate() {
        let value = parseInt(this.input.value) || 1;
        const min = parseInt(this.input.min) || 1;
        const max = parseInt(this.input.max) || 10;

        if (value < min) value = min;
        if (value > max) value = max;

        this.input.value = value;
        this.triggerUpdate();
    },

    triggerUpdate() {
        ProductAddons.updateTotal();
    }
};

/**
 * FAQ Accordion Module
 */
const FAQAccordion = {
    items: null,

    init() {
        this.items = document.querySelectorAll('.faq-item');

        if (!this.items.length) return;

        this.bindEvents();
    },

    bindEvents() {
        this.items.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => this.toggleItem(item));
            }
        });
    },

    toggleItem(item) {
        const isActive = item.classList.contains('active');

        // Close all items
        this.items.forEach(i => i.classList.remove('active'));

        // Open clicked item if it wasn't already open
        if (!isActive) {
            item.classList.add('active');
        }
    }
};

/**
 * Smooth Scroll Module
 */
const SmoothScroll = {
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                
                if (target) {
                    const headerOffset = 100;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
};

/**
 * Cart Functionality Module
 */
const CartFunctionality = {
    cartItems: [],
    cartCount: null,

    init() {
        this.cartCount = document.querySelector('.cart-count');
        this.loadCart();
        this.bindEvents();
    },

    bindEvents() {
        const addToCartBtn = document.getElementById('addToCart');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => this.addToCart());
        }

        // Quick add buttons for related products
        document.querySelectorAll('.quick-add').forEach(btn => {
            btn.addEventListener('click', (e) => this.quickAdd(e));
        });

        // Write review button
        const writeReviewBtn = document.querySelector('.write-review-btn');
        if (writeReviewBtn) {
            writeReviewBtn.addEventListener('click', () => this.showReviewForm());
        }

        // Helpful buttons
        document.querySelectorAll('.helpful-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.markHelpful(e));
        });

        // Load more reviews
        const loadMoreBtn = document.querySelector('.load-more-reviews');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMoreReviews());
        }
    },

    addToCart() {
        const quantity = parseInt(document.getElementById('quantity').value) || 1;
        const selectedAddons = ProductAddons.getSelectedAddons();

        const item = {
            id: 'HERITAGE-B17',
            name: 'Heritage Series B17 All-in-One Functional Trainer with Smith Machine',
            price: ProductAddons.basePrice,
            quantity: quantity,
            addons: selectedAddons
        };

        this.cartItems.push(item);
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Product added to cart!', 'success');
        
        // Animate button
        const btn = document.getElementById('addToCart');
        btn.innerHTML = '<i class="fas fa-check"></i> Added to Cart';
        btn.style.background = '#28a745';
        
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-shopping-cart"></i> Add to Cart';
            btn.style.background = '';
        }, 2000);
    },

    quickAdd(e) {
        const card = e.target.closest('.product-card');
        const name = card.querySelector('h3').textContent;
        const priceText = card.querySelector('.price').textContent;
        const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));

        const item = {
            id: name.toLowerCase().replace(/\s+/g, '-'),
            name: name,
            price: price,
            quantity: 1,
            addons: []
        };

        this.cartItems.push(item);
        this.saveCart();
        this.updateCartCount();
        this.showNotification(`${name} added to cart!`, 'success');
        
        // Animate button
        e.target.textContent = 'Added!';
        setTimeout(() => {
            e.target.textContent = 'Add to Cart';
        }, 1500);
    },

    updateCartCount() {
        if (this.cartCount) {
            const totalItems = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
            this.cartCount.textContent = totalItems;
        }
    },

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cartItems));
    },

    loadCart() {
        const saved = localStorage.getItem('cart');
        if (saved) {
            this.cartItems = JSON.parse(saved);
            this.updateCartCount();
        }
    },

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                bottom: 24px;
                right: 24px;
                padding: 16px 24px;
                background: #1a1a2e;
                color: white;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 12px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
                animation: slideIn 0.3s ease;
                z-index: 9999;
            }
            .notification-success {
                background: #28a745;
            }
            .notification i {
                font-size: 20px;
            }
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    showReviewForm() {
        this.showNotification('Review form coming soon!', 'info');
    },

    markHelpful(e) {
        const btn = e.currentTarget;
        btn.style.background = 'var(--bg-primary)';
        btn.style.borderColor = 'var(--primary-color)';
        btn.style.color = 'var(--primary-color)';
        
        // Update count if it's a "Yes" button
        if (btn.textContent.includes('Yes')) {
            const text = btn.textContent;
            const match = text.match(/\((\d+)\)/);
            if (match) {
                const count = parseInt(match[1]) + 1;
                btn.innerHTML = `<i class="fas fa-thumbs-up"></i> Yes (${count})`;
            }
        }
    },

    loadMoreReviews() {
        this.showNotification('Loading more reviews...', 'info');
        
        const btn = document.querySelector('.load-more-reviews');
        btn.textContent = 'Loading...';
        btn.disabled = true;

        setTimeout(() => {
            btn.textContent = 'No more reviews';
            btn.disabled = true;
            btn.style.opacity = '0.5';
        }, 1000);
    }
};

/**
 * Newsletter Form Handler
 */
document.addEventListener('DOMContentLoaded', function() {
    const newsletterForm = document.querySelector('.newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = this.querySelector('input[type="email"]').value;
            
            if (email && email.includes('@')) {
                const notification = document.createElement('div');
                notification.style.cssText = `
                    position: fixed;
                    bottom: 24px;
                    right: 24px;
                    padding: 16px 24px;
                    background: #28a745;
                    color: white;
                    border-radius: 8px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
                    z-index: 9999;
                `;
                notification.textContent = 'Successfully subscribed!';
                document.body.appendChild(notification);
                
                this.querySelector('input[type="email"]').value = '';
                
                setTimeout(() => notification.remove(), 3000);
            }
        });
    }
});

/**
 * Header Scroll Effect
 */
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '';
    }
});

/**
 * Lazy Load Images
 */
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
});
