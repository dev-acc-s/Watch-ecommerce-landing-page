
const $ = s => document.querySelector(s);

const toast = message => {
    const el = $('#toast');

    el.textContent = message;
    el.classList.add('show');

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(
        () => el.classList.remove('show'),
        2600
    );
};

// Promotion countdown
let remaining = 10 * 3600 + 12 * 60 + 15;
const clock = $('#countdown');

function tick() {
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;

    clock.textContent = [h, m, s]
        .map(v => String(v).padStart(2, '0'))
        .join(':');

    if (remaining > 0) remaining--;
}

tick();
setInterval(tick, 1000);

// Mobile navigation
const menuButton = $('.menu-toggle');
const nav = $('.nav');

function setMenu(open) {
    nav.classList.toggle('open', open);

    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute(
        'aria-label',
        open ? 'Close navigation' : 'Open navigation'
    );

    $('.menu-icon').textContent = open ? '×' : '☰';

    document.body.classList.toggle('menu-open', open);
}

menuButton.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));
});

nav.addEventListener('click', e => {
    if (e.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        setMenu(false);
        closeModals();
    }
});

// Specification callouts
const callouts = [
    ...document.querySelectorAll('.feature-callout')
];

const featureObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            callouts.forEach((el, i) => {
                setTimeout(() => el.classList.add('visible'), i * 480);
            });
        }
    });
}, {
    threshold: 0.35
});

featureObserver.observe($('.feature-stage'));

// Product image variants
const product = $('#product-watch');

const productImages = {
    black: 'assets/watch-black.png',
    white: 'assets/watch-white.png',
    gold: 'assets/watch-gold.png'
};

document.querySelectorAll('.swatch').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.swatch').forEach(b => {
            b.classList.remove('selected');
        });

        btn.classList.add('selected');

        const color = btn.dataset.color;

        if (productImages[color]) {
            product.src = productImages[color];
        }

        product.alt = `${color} Driver Ocean M3 watch`;

        $('#color-name').textContent =
            color[0].toUpperCase() + color.slice(1);
    });
});

// Quantity and pricing
function updatePrice() {
    const q = Math.max(
        1,
        Math.min(99, Number($('#quantity').value) || 1)
    );

    $('#quantity').value = q;

    $('#total').textContent =
        '$' + (548 * q).toLocaleString('en-US');

    $('#payment').textContent =
        '$' + (421 * q).toLocaleString('en-US');
}

$('#quantity').addEventListener('change', updatePrice);
$('#quantity').addEventListener('input', updatePrice);

// Cart and modals
let cartQuantity = 0;
let activeModal = null;

const cartModal = $('#cart-modal');
const checkoutModal = $('#checkout-modal');

function openModal(modal) {
    closeModals();

    activeModal = modal;

    modal.classList.add('visible');
    modal.setAttribute('aria-hidden', 'false');

    document.body.classList.add('modal-open');

    const focusable = modal.querySelector('button, input');

    setTimeout(() => focusable?.focus(), 180);
}

function closeModals() {
    [cartModal, checkoutModal].forEach(m => {
        m.classList.remove('visible');
        m.setAttribute('aria-hidden', 'true');
    });

    activeModal = null;

    document.body.classList.remove('modal-open');
}

function renderCart() {
    const has = cartQuantity > 0;

    $('#cart-empty').hidden = has;
    $('#cart-line').hidden = !has;

    $('#cart-qty').textContent = cartQuantity;

    $('#cart-color').textContent = $('#color-name').textContent;

    const total = 421 * cartQuantity;

    $('#cart-line-price').textContent =
        '$' + total.toLocaleString('en-US');

    $('#cart-subtotal').textContent =
        '$' + total.toLocaleString('en-US');

    $('#checkout-total').textContent =
        '$' + total.toLocaleString('en-US');

    $('#go-checkout').disabled = !has;
}

$('#add-cart').addEventListener('click', () => {
    cartQuantity += Math.max(
        1,
        Math.min(99, Number($('#quantity').value) || 1)
    );

    renderCart();
    openModal(cartModal);
});

$('#cart-minus').addEventListener('click', () => {
    cartQuantity = Math.max(1, cartQuantity - 1);
    renderCart();
});

$('#cart-plus').addEventListener('click', () => {
    cartQuantity = Math.min(99, cartQuantity + 1);
    renderCart();
});

$('#go-checkout').addEventListener('click', () => {
    if (cartQuantity) openModal(checkoutModal);
});

document.querySelectorAll('[data-close-modal]').forEach(b => {
    b.addEventListener('click', closeModals);
});

[cartModal, checkoutModal].forEach(m => {
    m.addEventListener('click', e => {
        if (e.target === m) closeModals();
    });
});

// Checkout
$('#checkout-form').addEventListener('submit', e => {
    e.preventDefault();

    $('#checkout-success').classList.add('show');

    $('#checkout-form')
        .querySelectorAll('input, button')
        .forEach(el => el.disabled = true);

    const paidTotal =
        '$' + (421 * cartQuantity).toLocaleString('en-US');

    cartQuantity = 0;

    renderCart();

    $('#checkout-total').textContent = paidTotal;
});

// Discount code
$('#apply-code').addEventListener('click', () => {
    const code = $('#discount-code').value.trim().toUpperCase();

    if (code === 'BRISTON23') {
        $('#payment').textContent =
            '$' + (
                Math.round(548 * 0.7) *
                Number($('#quantity').value || 1)
            );

        toast('Discount code applied');
    } else {
        toast(code ? 'Invalid discount code' : 'Enter a discount code');
    }
});

// More information
$('#more-info').addEventListener('click', () => {
    const details = $('#details');

    const open = !details.classList.contains('open');

    details.classList.toggle('open', open);

    $('#more-info').setAttribute('aria-expanded', String(open));

    $('#more-info .more-label').textContent =
        open ? 'Less information' : 'More information';

    if (open) {
        setTimeout(() => {
            details.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 120);
    }
});

// Paired gallery
const galleryPairs = [
    ['gallery-woman.png', 'gallery-man.png'],
    ['gallery-woman1.png', 'gallery-man1.png'],
    ['gallery-woman2.png', 'gallery-man2.png']
];

let galleryIndex = 0;

setInterval(() => {
    const left = $('#gallery-left');
    const right = $('#gallery-right');

    left.classList.add('leaving-down');
    right.classList.add('leaving-up');

    setTimeout(() => {
        galleryIndex = (galleryIndex + 1) % galleryPairs.length;

        left.src = 'assets/' + galleryPairs[galleryIndex][0];
        right.src = 'assets/' + galleryPairs[galleryIndex][1];

        left.className = 'entering enter-up';
        right.className = 'entering enter-down';

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                left.className = '';
                right.className = '';
            });
        });
    }, 750);
}, 5200);

// Testimonials
const reviews = [
    {
        name: 'Olivia Carter',
        img: 'review-olivia.jpg',
        quote: 'Beautiful craftsmanship and a timeless design. The leather strap feels comfortable, and the watch looks even better in person.'
    },
    {
        name: 'Daniel Brooks',
        img: 'review-man.jpg',
        quote: 'A clean, understated watch with thoughtful details. It works just as well with everyday clothes as it does with a suit.'
    },
    {
        name: 'Sophie Miller',
        img: 'review-woman.jpg',
        quote: 'The finish is elegant and the fit is comfortable. I love the classic look and subtle gold details.'
    }
];

let reviewIndex = 0;

function renderReviews() {
    const prev = (reviewIndex + reviews.length - 1) % reviews.length;
    const next = (reviewIndex + 1) % reviews.length;

    const active = reviews[reviewIndex];

    $('#review-avatar').src = 'assets/' + active.img;
    $('#review-avatar').alt = active.name;

    $('#review-name').textContent = active.name;
    $('#review-quote').textContent = active.quote;

    $('#review-prev').src = 'assets/' + reviews[prev].img;
    $('#review-next').src = 'assets/' + reviews[next].img;
}

function moveReview(dir) {
    reviewIndex = (reviewIndex + dir + reviews.length) % reviews.length;

    const main = $('.review-main');

    main.animate([
        {
            opacity: 0.25,
            transform: `translateX(${-dir * 28}px) scale(.96)`
        },
        {
            opacity: 1,
            transform: 'translateX(0) scale(1)'
        }
    ], {
        duration: 550,
        easing: 'cubic-bezier(.2,.7,.2,1)'
    });

    renderReviews();
}

$('#review-left').addEventListener('click', () => moveReview(-1));
$('#review-right').addEventListener('click', () => moveReview(1));

setInterval(() => moveReview(1), 7500);

// Newsletter
$('#newsletter-form').addEventListener('submit', e => {
    e.preventDefault();

    const email = $('#email');

    if (!email.checkValidity()) {
        email.reportValidity();
        return;
    }

    $('#form-message').textContent = 'Email successfully registered.';

    email.value = '';
});

// Modal focus and background interaction
