function initializeProducts() {
    if (!localStorage.getItem('products')) {
        const defaultProducts = [
            {
                id: 1,
                name: 'Counter Sugar',
                description: 'Premium quality counter sugar for all your cooking needs',
                price: 25.00,
                image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 2,
                name: 'Gingeli Oil',
                description: 'Pure gingeli (sesame) oil, cold-pressed and unrefined',
                price: 45.00,
                image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 3,
                name: 'Coconut Oil',
                description: 'Virgin coconut oil, extracted from fresh coconuts',
                price: 50.00,
                image: 'https://images.unsplash.com/photo-1603561596110-67d3d2b0e64c?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 4,
                name: 'Groundnut Oil',
                description: 'Pure groundnut (peanut) oil, perfect for cooking',
                price: 40.00,
                image: 'https://images.unsplash.com/photo-1603561596110-67d3d2b0e64c?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 5,
                name: 'Jaggery',
                description: 'Natural jaggery, unrefined and rich in minerals',
                price: 30.00,
                image: 'https://images.unsplash.com/photo-1603561596110-67d3d2b0e64c?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 6,
                name: 'Puffed Millet',
                description: 'Crispy puffed millet, healthy and nutritious snack',
                price: 35.00,
                image: 'https://images.unsplash.com/photo-1603561596110-67d3d2b0e64c?w=400&h=300&fit=crop&q=80'
            },
            {
                id: 7,
                name: 'Puffed Wheat',
                description: 'Light and crispy puffed wheat, perfect for breakfast',
                price: 32.00,
                image: 'https://images.unsplash.com/photo-1603561596110-67d3d2b0e64c?w=400&h=300&fit=crop&q=80'
            }
        ];
        localStorage.setItem('products', JSON.stringify(defaultProducts));
    }
}

// Load products and display
function loadProducts() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const productsGrid = document.getElementById('productsGrid');
    
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=${product.name}'">
            <div class="product-card-content">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-card-footer">
                    <span class="price">$${product.price.toFixed(2)}</span>
                    <button class="btn-add" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

// Cart functions
function getCart() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    let cart = getCart();
    const existingItem = cart.find(c => c.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    saveCart(cart);
    updateCartDisplay();
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    updateCartDisplay();
}

function updateQuantity(productId, change) {
    let cart = getCart();
    const item = cart.find(c => c.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        saveCart(cart);
        updateCartDisplay();
    }
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        updateCartDisplay();
    }
}

function updateCartDisplay() {
    const cart = getCart();
    const cartItems = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        subtotalEl.textContent = '$0.00';
        taxEl.textContent = '$0.00';
        totalEl.textContent = '$0.00';
        return;
    }
    
    let subtotal = 0;
    cartItems.innerHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)} each</p>
            </div>
            <div class="cart-item-controls">
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">×</button>
            </div>
            <div class="cart-item-total">
                $${itemTotal.toFixed(2)}
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    const tax = subtotal * 0.10;
    const total = subtotal + tax;
    
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    taxEl.textContent = `$${tax.toFixed(2)}`;
    totalEl.textContent = `$${total.toFixed(2)}`;
}

// Payment functions
function showQRCode() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;
    
    const transactionId = 'TXN' + Date.now();
    const paymentData = {
        amount: total.toFixed(2),
        transactionId: transactionId,
        timestamp: new Date().toISOString()
    };
    
    const qrText = JSON.stringify(paymentData);
    
    document.getElementById('paymentAmount').textContent = `$${total.toFixed(2)}`;
    document.getElementById('qrModal').style.display = 'block';
    
    const canvas = document.getElementById('qrcode');
    QRCode.toCanvas(canvas, qrText, {
        width: 300,
        margin: 2
    }, function (error) {
        if (error) console.error(error);
    });
}

function confirmPayment() {
    const cart = getCart();
    if (cart.length === 0) return;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;
    
    // Save to sales
    const sales = JSON.parse(localStorage.getItem('sales') || '[]');
    const transaction = {
        id: 'TXN' + Date.now(),
        date: new Date().toISOString(),
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        subtotal: subtotal,
        tax: tax,
        total: total
    };
    
    sales.push(transaction);
    localStorage.setItem('sales', JSON.stringify(sales));
    
    // Clear cart
    saveCart([]);
    updateCartDisplay();
    
    // Close modal
    document.getElementById('qrModal').style.display = 'none';
    
    alert('Payment confirmed! Transaction saved.');
}

function printBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Bill - VKM groups</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { text-align: center; color: #2c3e50; }
                    .company-name { text-align: center; font-size: 1.2em; margin-bottom: 10px; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .total-row { font-weight: bold; }
                    .text-right { text-align: right; }
                </style>
            </head>
            <body>
                <div class="company-name"><strong>VKM groups</strong></div>
                <h1>Invoice</h1>
                <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cart.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>$${item.price.toFixed(2)}</td>
                                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                        <tr>
                            <td colspan="3" class="text-right">Subtotal:</td>
                            <td>$${subtotal.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td colspan="3" class="text-right">Tax (10%):</td>
                            <td>$${tax.toFixed(2)}</td>
                        </tr>
                        <tr class="total-row">
                            <td colspan="3" class="text-right">Total:</td>
                            <td>$${total.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
                <p style="text-align: center; margin-top: 30px;">Thank you for your purchase!</p>
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Modal functions
function closeModal() {
    document.getElementById('qrModal').style.display = 'none';
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeProducts();
    loadProducts();
    updateCartDisplay();
    
    document.getElementById('payNow').addEventListener('click', showQRCode);
    document.getElementById('printBill').addEventListener('click', printBill);
    document.getElementById('clearCart').addEventListener('click', clearCart);
    document.getElementById('confirmPayment').addEventListener('click', confirmPayment);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('qrModal');
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // Mobile navigation
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
});

// Make functions globally available
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
