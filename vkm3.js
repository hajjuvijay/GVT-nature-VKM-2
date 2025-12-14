let editingId = null;

// Load products
function loadProducts() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const productsItemsList = document.getElementById('productsItemsList');
    
    if (products.length === 0) {
        productsItemsList.innerHTML = '<p class="empty-message">No products. Add your first product above.</p>';
        return;
    }
    
    productsItemsList.innerHTML = '';
    
    products.forEach(product => {
        const itemCard = document.createElement('div');
        itemCard.className = 'product-item-card';
        itemCard.innerHTML = `
            <div class="product-item-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150?text=${product.name}'">
            </div>
            <div class="product-item-details">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <p class="product-item-price">$${product.price.toFixed(2)}</p>
            </div>
            <div class="product-item-actions">
                <button class="btn-edit" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
            </div>
        `;
        productsItemsList.appendChild(itemCard);
    });
}

// Add or update product
function saveProduct(event) {
    event.preventDefault();
    
    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value.trim();
    const description = document.getElementById('productDescription').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const image = document.getElementById('productImage').value.trim();
    
    if (!name || !description || !price || !image) {
        alert('Please fill in all fields');
        return;
    }
    
    let products = JSON.parse(localStorage.getItem('products') || '[]');
    
    if (id) {
        // Update existing product
        const index = products.findIndex(product => product.id === parseInt(id));
        if (index !== -1) {
            products[index] = {
                id: parseInt(id),
                name,
                description,
                price,
                image
            };
        }
    } else {
        // Add new product
        const newId = products.length > 0 ? Math.max(...products.map(product => product.id)) + 1 : 1;
        products.push({
            id: newId,
            name,
            description,
            price,
            image
        });
    }
    
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    resetForm();
    
    alert(id ? 'Product updated successfully!' : 'Product added successfully!');
}

// Edit product
function editProduct(id) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find(p => p.id === id);
    
    if (!product) return;
    
    editingId = id;
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productImage').value = product.image;
    
    document.getElementById('formTitle').textContent = 'Edit Product';
    document.getElementById('submitBtn').textContent = 'Update Product';
    document.getElementById('cancelBtn').style.display = 'inline-block';
    
    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete product
function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    let products = JSON.parse(localStorage.getItem('products') || '[]');
    products = products.filter(product => product.id !== id);
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    
    alert('Product deleted successfully!');
}

// Reset form
function resetForm() {
    editingId = null;
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Product';
    document.getElementById('submitBtn').textContent = 'Add Product';
    document.getElementById('cancelBtn').style.display = 'none';
}

// Cancel edit
function cancelEdit() {
    resetForm();
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('cancelBtn').addEventListener('click', cancelEdit);
    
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
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;

