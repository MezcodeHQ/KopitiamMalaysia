document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Update cart count in header
    updateCartCount();
    
    // Menu page functionality
    if (document.querySelector('.menu-grid')) {
        // Filter functionality
        const filterBtns = document.querySelectorAll('.filter-btn');
        const menuItems = document.querySelectorAll('.menu-item');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const filter = this.getAttribute('data-filter');
                
                menuItems.forEach(item => {
                    if (filter === 'all' || item.getAttribute('data-category') === filter) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
        
        // Add to cart functionality
        const addToCartBtns = document.querySelectorAll('.add-to-cart');
        
        addToCartBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                const name = this.getAttribute('data-name');
                const price = parseFloat(this.getAttribute('data-price'));
                
                // Check if item already in cart
                const existingItem = cart.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({
                        id: id,
                        name: name,
                        price: price,
                        quantity: 1
                    });
                }
                
                // Save cart to localStorage
                localStorage.setItem('cart', JSON.stringify(cart));
                
                // Update cart count
                updateCartCount();
                
                // Show notification
                showNotification(`${name} added to cart!`);
            });
        });
    }
    
    // Cart page functionality
    if (document.querySelector('.cart-items')) {
        renderCartItems();
        updateCartSummary();
        
        // Checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', function(e) {
                if (cart.length === 0) {
                    e.preventDefault();
                    showNotification('Your cart is empty!');
                }
            });
        }
    }
    
    // Checkout page functionality
    if (document.querySelector('.checkout-form')) {
        renderOrderItems();
        updateOrderSummary();
        
        // Payment method selection
        const paymentMethods = document.querySelectorAll('input[name="payment"]');
        const cardDetails = document.getElementById('card-details');
        
        paymentMethods.forEach(method => {
            method.addEventListener('change', function() {
                if (this.value === 'credit-card') {
                    cardDetails.style.display = 'block';
                } else {
                    cardDetails.style.display = 'none';
                }
            });
        });
        
        // Form submission
        const checkoutForm = document.getElementById('checkout-form');
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                city: document.getElementById('city').value,
                postcode: document.getElementById('postcode').value,
                paymentMethod: document.querySelector('input[name="payment"]:checked').value
            };
            
            // Save order data to localStorage
            const orderData = {
                customer: formData,
                items: cart,
                subtotal: calculateSubtotal(),
                tax: calculateTax(),
                delivery: 5.00,
                total: calculateTotal() + 5.00,
                orderNumber: generateOrderNumber(),
                orderDate: new Date().toLocaleDateString(),
                orderTime: new Date().toLocaleTimeString()
            };
            
            localStorage.setItem('orderData', JSON.stringify(orderData));
            
            // Clear cart
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            
            // Redirect to receipt page
            window.location.href = 'receipt.html';
        });
    }
    
    // Receipt page functionality
    if (document.querySelector('.receipt-container')) {
        const orderData = JSON.parse(localStorage.getItem('orderData'));
        
        if (orderData) {
            // Populate receipt data
            document.getElementById('order-number').textContent = orderData.orderNumber;
            document.getElementById('order-date').textContent = orderData.orderDate;
            document.getElementById('order-time').textContent = orderData.orderTime;
            
            document.getElementById('customer-name').textContent = orderData.customer.name;
            document.getElementById('customer-email').textContent = orderData.customer.email;
            document.getElementById('customer-phone').textContent = orderData.customer.phone;
            document.getElementById('customer-address').textContent = 
                `${orderData.customer.address}, ${orderData.customer.city}, ${orderData.customer.postcode}`;
            
            document.getElementById('payment-method').textContent = 
                orderData.customer.paymentMethod === 'credit-card' ? 'Credit Card' :
                orderData.customer.paymentMethod === 'e-wallet' ? 'E-Wallet' : 'Cash on Delivery';
            
            document.getElementById('receipt-subtotal').textContent = `RM ${orderData.subtotal.toFixed(2)}`;
            document.getElementById('receipt-tax').textContent = `RM ${orderData.tax.toFixed(2)}`;
            document.getElementById('receipt-delivery').textContent = `RM ${orderData.delivery.toFixed(2)}`;
            document.getElementById('receipt-total').textContent = `RM ${orderData.total.toFixed(2)}`;
            
            // Populate receipt items
            const receiptItems = document.getElementById('receipt-items');
            receiptItems.innerHTML = '';
            
            orderData.items.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>RM ${item.price.toFixed(2)}</td>
                    <td>RM ${(item.price * item.quantity).toFixed(2)}</td>
                `;
                receiptItems.appendChild(row);
            });
            
            // Print receipt functionality
            const printBtn = document.getElementById('print-receipt');
            printBtn.addEventListener('click', function() {
                window.print();
            });
        }
    }
    
    // Helper functions
    function updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            const count = cart.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = count;
        }
    }
    
    function renderCartItems() {
        const cartItemsContainer = document.getElementById('cart-items-container');
        const cartEmpty = document.getElementById('cart-empty');
        
        if (cart.length === 0) {
            cartItemsContainer.style.display = 'none';
            cartEmpty.style.display = 'block';
        } else {
            cartItemsContainer.style.display = 'block';
            cartEmpty.style.display = 'none';
            
            cartItemsContainer.innerHTML = '';
            
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <img src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" alt="${item.name}">
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>Authentic Malaysian coffee</p>
                        <span class="cart-item-price">RM ${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="decrease-qty" data-id="${item.id}">-</button>
                            <input type="text" value="${item.quantity}" readonly>
                            <button class="increase-qty" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            });
            
            // Add event listeners to quantity controls
            const decreaseBtns = document.querySelectorAll('.decrease-qty');
            const increaseBtns = document.querySelectorAll('.increase-qty');
            const removeBtns = document.querySelectorAll('.remove-item');
            
            decreaseBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    const item = cart.find(item => item.id === id);
                    
                    if (item.quantity > 1) {
                        item.quantity -= 1;
                    } else {
                        cart = cart.filter(item => item.id !== id);
                    }
                    
                    localStorage.setItem('cart', JSON.stringify(cart));
                    renderCartItems();
                    updateCartSummary();
                    updateCartCount();
                });
            });
            
            increaseBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    const item = cart.find(item => item.id === id);
                    
                    item.quantity += 1;
                    
                    localStorage.setItem('cart', JSON.stringify(cart));
                    renderCartItems();
                    updateCartSummary();
                    updateCartCount();
                });
            });
            
            removeBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    cart = cart.filter(item => item.id !== id);
                    
                    localStorage.setItem('cart', JSON.stringify(cart));
                    renderCartItems();
                    updateCartSummary();
                    updateCartCount();
                });
            });
        }
    }
    
    function updateCartSummary() {
        const subtotal = calculateSubtotal();
        const tax = calculateTax();
        const total = calculateTotal();
        
        document.getElementById('subtotal').textContent = `RM ${subtotal.toFixed(2)}`;
        document.getElementById('tax').textContent = `RM ${tax.toFixed(2)}`;
        document.getElementById('total').textContent = `RM ${total.toFixed(2)}`;
    }
    
    function renderOrderItems() {
        const orderItems = document.getElementById('order-items');
        orderItems.innerHTML = '';
        
        cart.forEach(item => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <span>${item.name} x ${item.quantity}</span>
                <span>RM ${(item.price * item.quantity).toFixed(2)}</span>
            `;
            orderItems.appendChild(orderItem);
        });
    }
    
    function updateOrderSummary() {
        const subtotal = calculateSubtotal();
        const tax = calculateTax();
        const delivery = 5.00;
        const total = calculateTotal() + delivery;
        
        document.getElementById('subtotal').textContent = `RM ${subtotal.toFixed(2)}`;
        document.getElementById('tax').textContent = `RM ${tax.toFixed(2)}`;
        document.getElementById('delivery').textContent = `RM ${delivery.toFixed(2)}`;
        document.getElementById('total').textContent = `RM ${total.toFixed(2)}`;
    }
    
    function calculateSubtotal() {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    function calculateTax() {
        return calculateSubtotal() * 0.06;
    }
    
    function calculateTotal() {
        return calculateSubtotal() + calculateTax();
    }
    
    function generateOrderNumber() {
        return 'ORD-' + Math.floor(Math.random() * 1000000);
    }
    
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        // Style notification
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = '#c67c4e';
        notification.style.color = 'white';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '4px';
        notification.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
        notification.style.zIndex = '1000';
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        notification.style.transition = 'all 0.3s ease';
        
        // Add to body
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 10);
        
        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(20px)';
            
            // Remove from DOM after transition
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
});