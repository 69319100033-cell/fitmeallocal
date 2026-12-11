document.addEventListener('DOMContentLoaded', () => {
  // State
  let cart = [];
  let discountRate = 0;

  // Elements
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');
  const cartCountEl = document.getElementById('cartCount');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartModal = document.getElementById('cartModal');
  const cartItemsList = document.getElementById('cartItemsList');
  const subtotalPriceEl = document.getElementById('subtotalPrice');
  const discountPriceEl = document.getElementById('discountPrice');
  const totalPriceEl = document.getElementById('totalPrice');
  const cartPromoInput = document.getElementById('cartPromoInput');
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const promoFeedback = document.getElementById('promoFeedback');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const copyPromoBtn = document.getElementById('copyPromoBtn');
  const claimPromoSetBtn = document.getElementById('claimPromoSetBtn');
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
  const toastEl = document.getElementById('toast');

  // Toast helper
  let toastTimer;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  // Mobile Menu Toggle
  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu when clicking a nav link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
      mainNav.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Highlight active nav item on scroll
  const sections = document.querySelectorAll('section[id], footer[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  // Cart Functions
  function addItemToCart(id, name, price) {
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }
    updateCartUI();
    showToast(`เพิ่ม "${name}" ลงตะกร้าแล้ว`);
  }

  function changeItemQty(id, delta) {
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((entry) => entry.id !== id);
    }
    updateCartUI();
  }

  function updateCartUI() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalQty;

    if (cart.length === 0) {
      cartItemsList.innerHTML = '<p class="empty-cart-msg">ยังไม่มีรายการอาหารในตะกร้า</p>';
    } else {
      cartItemsList.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-item">
            <div class="cart-item-info">
              <strong>${item.name}</strong>
              <span>฿${item.price} x ${item.qty} = ฿${item.price * item.qty}</span>
            </div>
            <div class="cart-item-controls">
              <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="ลดจำนวน">-</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="เพิ่มจำนวน">+</button>
            </div>
          </div>
        `
        )
        .join('');
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = Math.round(subtotal * discountRate);
    const total = subtotal - discount;

    subtotalPriceEl.textContent = `฿${subtotal}`;
    discountPriceEl.textContent = `-฿${discount}`;
    totalPriceEl.textContent = `฿${total}`;
  }

  // Event Listeners for Product Buttons
  addToCartButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      addItemToCart(id, name, price);
    });
  });

  // Quantity Buttons inside Modal
  cartItemsList.addEventListener('click', (e) => {
    const target = e.target;
    if (!target.classList.contains('qty-btn')) return;
    const id = target.dataset.id;
    const delta = target.dataset.action === 'inc' ? 1 : -1;
    changeItemQty(id, delta);
  });

  // Promotion Code Copy
  copyPromoBtn.addEventListener('click', () => {
    const code = document.getElementById('promoCodeText').textContent.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    cartPromoInput.value = code;
    showToast(`คัดลอกโค้ดส่วนลด ${code} แล้ว`);
  });

  // Claim Promotion Set Button
  claimPromoSetBtn.addEventListener('click', () => {
    addItemToCart('promo-set-5', 'เซ็ตคู่สุดคุ้ม 5 วันทำงาน (คละข้าวและสลัด)', 390);
  });

  // Apply Promo Code in Cart
  applyPromoBtn.addEventListener('click', () => {
    const code = cartPromoInput.value.trim().toUpperCase();
    if (code === 'FITLOCAL15') {
      discountRate = 0.15;
      promoFeedback.textContent = 'ใช้โค้ด FITLOCAL15 สำเร็จ! ลดเพิ่ม 15%';
    } else if (!code) {
      discountRate = 0;
      promoFeedback.textContent = 'กรุณากรอกโค้ดส่วนลด';
    } else {
      discountRate = 0;
      promoFeedback.textContent = 'ไม่พบโค้ดส่วนลดนี้ (ลองใช้ FITLOCAL15)';
    }
    updateCartUI();
  });

  // Modal Open / Close
  openCartBtn.addEventListener('click', () => {
    cartModal.classList.add('open');
    cartModal.setAttribute('aria-hidden', 'false');
    mainNav.classList.remove('open');
  });

  function closeModal() {
    cartModal.classList.remove('open');
    cartModal.setAttribute('aria-hidden', 'true');
  }

  closeCartBtn.addEventListener('click', closeModal);
  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) closeModal();
  });

  // Clear & Checkout
  clearCartBtn.addEventListener('click', () => {
    cart = [];
    discountRate = 0;
    cartPromoInput.value = '';
    promoFeedback.textContent = '';
    updateCartUI();
    showToast('ล้างรายการในตะกร้าเรียบร้อย');
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('กรุณาเลือกเมนูอาหารก่อนยืนยันคำสั่งซื้อ');
      return;
    }
    const finalAmount = totalPriceEl.textContent;
    cart = [];
    discountRate = 0;
    cartPromoInput.value = '';
    promoFeedback.textContent = '';
    updateCartUI();
    closeModal();
    showToast(`ส่งคำสั่งซื้อสำเร็จ (${finalAmount}) ขอบคุณที่เลือก FitMeal Local!`);
  });
});