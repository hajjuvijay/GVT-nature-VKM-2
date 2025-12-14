function loadSalesReport() {
    const sales = JSON.parse(localStorage.getItem('sales') || '[]');
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    
    // Populate years
    const years = new Set();
    sales.forEach(sale => {
        const date = new Date(sale.date);
        years.add(date.getFullYear());
    });
    
    const currentYear = new Date().getFullYear();
    if (years.size === 0) {
        years.add(currentYear);
    }
    
    yearSelect.innerHTML = '<option value="all">All Years</option>';
    Array.from(years).sort().reverse().forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (year === currentYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    });
    
    generateReport();
}

// Generate report based on filters
function generateReport() {
    const sales = JSON.parse(localStorage.getItem('sales') || '[]');
    const selectedMonth = document.getElementById('monthSelect').value;
    const selectedYear = document.getElementById('yearSelect').value;
    
    let filteredSales = sales;
    
    // Filter by month and year
    if (selectedMonth !== 'all' || selectedYear !== 'all') {
        filteredSales = sales.filter(sale => {
            const date = new Date(sale.date);
            const month = date.getMonth();
            const year = date.getFullYear();
            
            if (selectedMonth !== 'all' && selectedYear !== 'all') {
                return month === parseInt(selectedMonth) && year === parseInt(selectedYear);
            } else if (selectedMonth !== 'all') {
                return month === parseInt(selectedMonth);
            } else if (selectedYear !== 'all') {
                return year === parseInt(selectedYear);
            }
            return true;
        });
    }
    
    displaySummary(filteredSales);
    displaySalesTable(filteredSales);
    displayProductWiseSales(filteredSales);
}

// Display summary cards
function displaySummary(sales) {
    const summaryCards = document.getElementById('summaryCards');
    
    const totalTransactions = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalTax = sales.reduce((sum, sale) => sum + sale.tax, 0);
    const totalSubtotal = sales.reduce((sum, sale) => sum + sale.subtotal, 0);
    
    summaryCards.innerHTML = `
        <div class="summary-card">
            <h3>Total Transactions</h3>
            <p class="summary-value">${totalTransactions}</p>
        </div>
        <div class="summary-card">
            <h3>Total Revenue</h3>
            <p class="summary-value">$${totalRevenue.toFixed(2)}</p>
        </div>
        <div class="summary-card">
            <h3>Total Tax</h3>
            <p class="summary-value">$${totalTax.toFixed(2)}</p>
        </div>
        <div class="summary-card">
            <h3>Subtotal</h3>
            <p class="summary-value">$${totalSubtotal.toFixed(2)}</p>
        </div>
    `;
}

// Display sales table
function displaySalesTable(sales) {
    const tableBody = document.getElementById('salesTableBody');
    
    if (sales.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="empty-message">No sales data available for the selected period.</td></tr>';
        return;
    }
    
    // Sort by date (newest first)
    sales.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    tableBody.innerHTML = sales.map(sale => {
        const date = new Date(sale.date);
        const dateStr = date.toLocaleDateString();
        const timeStr = date.toLocaleTimeString();
        const productsList = sale.items.map(item => `${item.name} (${item.quantity})`).join(', ');
        
        return `
            <tr>
                <td>${dateStr}<br><small>${timeStr}</small></td>
                <td>${sale.id}</td>
                <td>${productsList}</td>
                <td>$${sale.subtotal.toFixed(2)}</td>
                <td>$${sale.tax.toFixed(2)}</td>
                <td>$${sale.total.toFixed(2)}</td>
            </tr>
        `;
    }).join('');
}

// Display product-wise sales
function displayProductWiseSales(sales) {
    const tableBody = document.getElementById('productSalesTableBody');
    
    if (sales.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" class="empty-message">No sales data available for the selected period.</td></tr>';
        return;
    }
    
    // Aggregate product sales
    const productSales = {};
    
    sales.forEach(sale => {
        sale.items.forEach(item => {
            if (!productSales[item.name]) {
                productSales[item.name] = {
                    name: item.name,
                    quantity: 0,
                    revenue: 0
                };
            }
            productSales[item.name].quantity += item.quantity;
            productSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    // Convert to array and sort by revenue
    const productSalesArray = Object.values(productSales).sort((a, b) => b.revenue - a.revenue);
    
    tableBody.innerHTML = productSalesArray.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>${product.quantity}</td>
            <td>$${product.revenue.toFixed(2)}</td>
        </tr>
    `).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadSalesReport();
    
    document.getElementById('generateReport').addEventListener('click', generateReport);
    document.getElementById('monthSelect').addEventListener('change', generateReport);
    document.getElementById('yearSelect').addEventListener('change', generateReport);
    
    // Mobile navigation
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
});

