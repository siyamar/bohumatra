    let JWT_TOKEN = localStorage.getItem('bohumatra_token') || null;

    // Toast Helper
    function showToast(message, isError = false) {
      const toast = document.getElementById('toast');
      const msgSpan = document.getElementById('toastMessage');
      msgSpan.innerText = message;
      toast.style.borderLeftColor = isError ? 'var(--danger)' : 'var(--success)';
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }

    // Modal Helpers
    function openModal(id) {
      document.getElementById(id).style.display = 'flex';
    }

    function closeModal(id) {
      document.getElementById(id).style.display = 'none';
    }

    // Auto-fill credential fields
    function fillCreds(email, password) {
      document.getElementById('loginEmail').value = email;
      document.getElementById('loginPassword').value = password;
    }

    // Auth Handlers
    async function handleLogin(e) {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      const loginBtn = document.getElementById('loginBtn');

      loginBtn.innerText = 'Signing in...';
      loginBtn.disabled = true;

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const resData = await response.json();
        if (resData.success) {
          JWT_TOKEN = resData.data.token;
          localStorage.setItem('bohumatra_token', JWT_TOKEN);
          showToast('Welcome back to Bohumatra!');
          setupDashboardView(resData.data.user);
        } else {
          showToast(resData.message || 'Authentication failed', true);
        }
      } catch (err) {
        showToast('Server connection lost. Is Express running?', true);
      } finally {
        loginBtn.innerText = 'Login to Panel';
        loginBtn.disabled = false;
      }
    }

    function handleLogout() {
      JWT_TOKEN = null;
      localStorage.removeItem('bohumatra_token');
      document.getElementById('dashboardContainer').style.display = 'none';
      document.getElementById('loginContainer').style.display = 'flex';
      showToast('Logged out successfully.');
    }

    async function verifySession() {
      if (!JWT_TOKEN) return;
      try {
        const response = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${JWT_TOKEN}` }
        });
        const resData = await response.json();
        if (resData.success) {
          setupDashboardView(resData.data);
        } else {
          handleLogout();
        }
      } catch (err) {
        console.error('Session validation error:', err);
      }
    }

    function setupDashboardView(user) {
      document.getElementById('loginContainer').style.display = 'none';
      const dash = document.getElementById('dashboardContainer');
      dash.style.display = 'grid';

      // Load Profile Info
      document.getElementById('profileName').innerText = user.name;
      document.getElementById('profileRole').innerText = user.role.toUpperCase();
      document.getElementById('profileAvatar').innerText = user.name.charAt(0).toUpperCase();

      loadAllDashboardData();
    }

    // Switch Tabs
    function switchTab(tabId, el) {
      // Deactivate all
      document.querySelectorAll('.sidebar-item').forEach(item => item.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

      // Activate selected
      el.classList.add('active');
      document.getElementById(`tab-${tabId}`).classList.add('active');
    }

    // Fetch Helper
    async function apiFetch(endpoint) {
      try {
        const res = await fetch(endpoint, {
          headers: { 'Authorization': `Bearer ${JWT_TOKEN}` }
        });
        const json = await res.json();
        return json.success ? json.data : null;
      } catch (err) {
        console.error(`Fetch error at ${endpoint}:`, err);
        return null;
      }
    }

    function openEditProductModal(id) {
      const product = currentProducts.find(p => p.id === id);
      if (product) {
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductSku').value = product.sku;
        document.getElementById('editProductCost').value = product.cost_price;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductStock').value = product.stock_qty;
        document.getElementById('editProductUnit').value = product.unit;
        openModal('editProductModal');
      }
    }

    async function submitEditProductForm(e) {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      const id = data.id;
      delete data.id;

      try {
        const response = await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JWT_TOKEN}`
          },
          body: JSON.stringify(data)
        });

        const resData = await response.json();
        if (resData.success) {
          showToast('Product updated successfully!');
          closeModal('editProductModal');
          loadAllDashboardData();
        } else {
          showToast(resData.message || 'Error occurred', true);
        }
      } catch (err) {
        showToast('Network request failed', true);
      }
    }

    function openEditCustomerModal(id) {
      const customer = currentCustomers.find(c => c.id === id);
      if (customer) {
        document.getElementById('editCustomerId').value = customer.id;
        document.getElementById('editCustomerName').value = customer.name;
        document.getElementById('editCustomerPhone').value = customer.phone || '';
        document.getElementById('editCustomerEmail').value = customer.email || '';
        document.getElementById('editCustomerAddress').value = customer.address || '';
        document.getElementById('editCustomerDue').value = customer.due_amount || 0;
        openModal('editCustomerModal');
      }
    }

    async function submitEditCustomerForm(e) {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      const id = data.id;
      delete data.id;

      try {
        const response = await fetch(`/api/customers/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JWT_TOKEN}`
          },
          body: JSON.stringify(data)
        });

        const resData = await response.json();
        if (resData.success) {
          showToast('Customer updated successfully!');
          closeModal('editCustomerModal');
          loadAllDashboardData();
        } else {
          showToast(resData.message || 'Error occurred', true);
        }
      } catch (err) {
        showToast('Network request failed', true);
      }
    }

    // Invoice customer search
    function searchCustomer(query) {
      const suggestionsBox = document.getElementById('customerSuggestions');
      if (query.length < 2) {
        suggestionsBox.style.display = 'none';
        return;
      }
      const matches = currentCustomers.filter(c => 
        (c.phone && c.phone.includes(query)) || 
        (c.name && c.name.toLowerCase().includes(query.toLowerCase()))
      );
      
      if (matches.length > 0) {
        suggestionsBox.innerHTML = matches.map(c => `
          <div style="padding: 10px; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.05);" onclick="selectCustomer(${c.id}, '${c.name.replace(/'/g, "\\'")} - ${c.phone || ''}')" onmouseover="this.style.background='rgba(79,70,229,0.2)'" onmouseout="this.style.background='transparent'">
            <strong style="color: white;">${c.name}</strong> <span style="color: var(--text-muted); font-size: 12px;">(${c.phone || 'No phone'})</span>
          </div>
        `).join('');
        suggestionsBox.style.display = 'block';
      } else {
        suggestionsBox.innerHTML = '<div style="padding: 10px; color: var(--text-muted);">No matches found</div>';
        suggestionsBox.style.display = 'block';
      }
    }

    function selectCustomer(id, displayText) {
      document.getElementById('invoiceCustomerId').value = id;
      document.getElementById('invoiceCustomerInput').value = displayText;
      document.getElementById('customerSuggestions').style.display = 'none';
    }

    async function deleteProduct(id) {
      if (!confirm('Are you sure you want to delete this product?')) return;
      try {
        const response = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${JWT_TOKEN}` }
        });
        const resData = await response.json();
        if (resData.success) {
          showToast('Product deleted successfully');
          loadAllDashboardData();
        } else {
          showToast(resData.message || 'Error deleting product', true);
        }
      } catch (err) {
        showToast('Network request failed', true);
      }
    }

    // Form Submit Handler
    async function submitForm(e, endpoint, modalId) {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JWT_TOKEN}`
          },
          body: JSON.stringify(data)
        });

        const resData = await response.json();
        if (resData.success) {
          showToast('Record saved successfully!');
          closeModal(modalId);
          form.reset();
          loadAllDashboardData(); // Refresh everything
        } else {
          showToast(resData.message || 'Error occurred', true);
        }
      } catch (err) {
        showToast('Network request failed', true);
      }
    }

    let currentProducts = [];
    let currentCustomers = [];
    // Load Data and Update Lists
    async function loadAllDashboardData() {
      // 1. Fetch Lists in Parallel
      const products = await apiFetch('/api/products') || [];
      currentProducts = products;
      const customers = await apiFetch('/api/customers') || [];
      currentCustomers = customers;
      const invoices = await apiFetch('/api/invoices') || [];
      const users = await apiFetch('/api/users') || [];
      const categories = await apiFetch('/api/categories') || [];
      const suppliers = await apiFetch('/api/suppliers') || [];
      const deliveries = await apiFetch('/api/deliveries') || [];
      const maintenance = await apiFetch('/api/maintenance') || [];
      const transactions = await apiFetch('/api/transactions') || [];

      // 2. Set Overview Counters
      document.getElementById('stat-products').innerText = products.length;
      document.getElementById('stat-customers').innerText = customers.length;
      document.getElementById('stat-invoices').innerText = invoices.length;
      document.getElementById('stat-users').innerText = users.length;

      // 3. Render Tables
      renderProducts(products);
      renderCustomers(customers);
      renderInvoices(invoices);
      renderUsers(users);
      renderCategories(categories);
      renderSuppliers(suppliers);
      renderDeliveries(deliveries);
      renderMaintenance(maintenance);
      renderTransactions(transactions);
      renderAccountsTab(transactions);

      // Low Stock Logic
      const lowStock = products.filter(p => p.stock_qty <= p.low_stock_threshold);
      const lowStockBody = document.getElementById('low-stock-body');
      if (lowStock.length > 0) {
        lowStockBody.innerHTML = lowStock.map(p => `
          <tr>
            <td>${p.name}</td>
            <td><code>${p.sku}</code></td>
            <td style="color: var(--danger); font-weight:600;">${p.stock_qty} / ${p.low_stock_threshold}</td>
          </tr>
        `).join('');
      } else {
        lowStockBody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted);">All stock levels normal</td></tr>`;
      }
    }

    function renderProducts(products) {
      const tbody = document.getElementById('products-table-body');
      if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No products registered yet.</td></tr>`;
        return;
      }
      tbody.innerHTML = products.map(p => `
        <tr>
          <td style="font-weight: 600;">${p.name}</td>
          <td><code>${p.sku}</code></td>
          <td>${p.category ? p.category.name : '<span style="color:var(--text-muted);">None</span>'}</td>
          <td>৳ ${parseFloat(p.cost_price).toFixed(2)}</td>
          <td>৳ ${parseFloat(p.price).toFixed(2)}</td>
          <td style="${p.stock_qty <= p.low_stock_threshold ? 'color: var(--danger); font-weight: 600;' : ''}">${p.stock_qty}</td>
          <td>${p.unit}</td>
          <td>
            <button class="btn-primary-sm" style="padding: 6px 12px; font-size: 12px;" onclick="openEditProductModal(${p.id})">Edit</button>
            <button class="btn-secondary" style="padding: 6px 12px; font-size: 12px; background: rgba(239, 68, 68, 0.1); border-color: var(--danger); color: var(--danger); margin-left: 5px;" onclick="deleteProduct(${p.id})">Delete</button>
          </td>
        </tr>
      `).join('');
    }

    function renderCustomers(customers) {
      const tbody = document.getElementById('customers-table-body');
      if (customers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No customers registered yet.</td></tr>`;
        return;
      }
      tbody.innerHTML = customers.map(c => `
        <tr>
          <td style="font-weight: 600;">${c.name}</td>
          <td>${c.phone || '-'}</td>
          <td>${c.email || '-'}</td>
          <td>${c.address || '-'}</td>
          <td style="${parseFloat(c.due_amount) > 0 ? 'color: var(--warning); font-weight: 600;' : ''}">৳ ${parseFloat(c.due_amount).toFixed(2)}</td>
          <td>
            <button class="btn-primary-sm" style="padding: 6px 12px; font-size: 12px;" onclick="openEditCustomerModal(${c.id})">Edit</button>
          </td>
        </tr>
      `).join('');
    }

    function renderInvoices(invoices) {
      const tbody = document.getElementById('invoices-table-body');
      if (invoices.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No invoice records found.</td></tr>`;
        return;
      }
      tbody.innerHTML = invoices.map(i => {
        let statusBadge = `<span class="badge badge-success">Paid</span>`;
        if (i.status === 'pending') statusBadge = `<span class="badge badge-danger">Unpaid</span>`;
        if (i.status === 'partial') statusBadge = `<span class="badge badge-warning">Partial</span>`;

        return `
          <tr>
            <td>#INV-${i.id}</td>
            <td style="font-weight: 600;">${i.customer ? i.customer.name : 'Walk-in Client'}</td>
            <td>৳ ${parseFloat(i.total_amount).toFixed(2)}</td>
            <td>৳ ${parseFloat(i.paid_amount || 0).toFixed(2)}</td>
            <td>৳ ${parseFloat(i.due_amount || 0).toFixed(2)}</td>
            <td>${statusBadge}</td>
          </tr>
        `;
      }).join('');
    }

    function renderUsers(users) {
      const tbody = document.getElementById('users-table-body');
      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No users found.</td></tr>`;
        return;
      }
      tbody.innerHTML = users.map(u => `
        <tr>
          <td style="font-weight: 600;">${u.name}</td>
          <td>${u.email}</td>
          <td><span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-primary'}">${u.role.toUpperCase()}</span></td>
          <td><span class="badge ${u.active ? 'badge-success' : 'badge-danger'}">${u.active ? 'Active' : 'Suspended'}</span></td>
        </tr>
      `).join('');
    }

    function renderCategories(categories) {
      const tbody = document.getElementById('categories-table-body');
      tbody.innerHTML = categories.map(c => `
        <tr>
          <td style="font-weight: 600;">${c.name}</td>
          <td>${c.description || '-'}</td>
        </tr>
      `).join('');
    }

    function renderSuppliers(suppliers) {
      const tbody = document.getElementById('suppliers-table-body');
      tbody.innerHTML = suppliers.map(s => `
        <tr>
          <td style="font-weight: 600;">${s.name}</td>
          <td>${s.contact_name || '-'}</td>
          <td>${s.phone || '-'}</td>
        </tr>
      `).join('');
    }

    function renderDeliveries(deliveries) {
      const tbody = document.getElementById('deliveries-table-body');
      if (deliveries.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No dispatches scheduled.</td></tr>`;
        return;
      }
      tbody.innerHTML = deliveries.map(d => {
        let statusBadge = `<span class="badge badge-warning">Dispatched</span>`;
        if (d.status === 'delivered') statusBadge = `<span class="badge badge-success">Delivered</span>`;
        if (d.status === 'cancelled') statusBadge = `<span class="badge badge-danger">Cancelled</span>`;
        return `
          <tr>
            <td style="font-weight: 600;">${d.customer ? d.customer.name : 'Unknown Client'}</td>
            <td>${d.product ? d.product.name : 'General Goods'}</td>
            <td>${d.quantity}</td>
            <td>${d.address || '-'}</td>
            <td>${statusBadge}</td>
          </tr>
        `;
      }).join('');
    }

    function renderMaintenance(requests) {
      const tbody = document.getElementById('maintenance-table-body');
      if (requests.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No cases logged.</td></tr>`;
        return;
      }
      tbody.innerHTML = requests.map(r => {
        let pClass = 'badge-primary';
        if (r.priority === 'high') pClass = 'badge-danger';
        if (r.priority === 'medium') pClass = 'badge-warning';

        return `
          <tr>
            <td style="font-weight: 600;">${r.customer ? r.customer.name : 'General Client'}</td>
            <td>${r.product ? r.product.name : '-'}</td>
            <td>${r.issue_description}</td>
            <td><span class="badge ${pClass}">${r.priority.toUpperCase()}</span></td>
            <td><span class="badge badge-warning">${r.status.toUpperCase()}</span></td>
          </tr>
        `;
      }).join('');
    }

    function renderTransactions(transactions) {
      const tbody = document.getElementById('recent-transactions-body');
      if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted);">No recent logs.</td></tr>`;
        return;
      }
      tbody.innerHTML = transactions.slice(0, 5).map(t => {
        const isExp = t.type === 'expense' || t.type === 'debit';
        return `
          <tr>
            <td><span class="badge ${isExp ? 'badge-danger' : 'badge-success'}">${t.type.toUpperCase()}</span></td>
            <td>${t.description || t.reference || '-'}</td>
            <td style="font-weight: 600; ${isExp ? 'color: var(--danger);' : 'color: var(--success);'}">
              ${isExp ? '-' : '+'} ৳ ${parseFloat(t.amount).toFixed(2)}
            </td>
          </tr>
        `;
      }).join('');
    }

    function renderAccountsTab(transactions) {
      let income = 0;
      let expense = 0;
      
      transactions.forEach(t => {
        const isExp = t.type === 'expense' || t.type === 'debit';
        const amt = parseFloat(t.amount) || 0;
        if (isExp) expense += amt;
        else income += amt;
      });

      document.getElementById('stat-income').innerText = `৳ ${income.toFixed(2)}`;
      document.getElementById('stat-expense').innerText = `৳ ${expense.toFixed(2)}`;
      const balance = income - expense;
      document.getElementById('stat-balance').innerText = `৳ ${balance.toFixed(2)}`;

      const tbody = document.getElementById('accounts-table-body');
      if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No transactions found.</td></tr>`;
        return;
      }
      
      tbody.innerHTML = transactions.map(t => {
        const isExp = t.type === 'expense' || t.type === 'debit';
        const dateStr = t.txn_date ? new Date(t.txn_date).toLocaleDateString() : (t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '-');
        return `
          <tr>
            <td>${dateStr}</td>
            <td><span class="badge ${isExp ? 'badge-danger' : 'badge-success'}">${t.type.toUpperCase()}</span></td>
            <td>${t.category || 'general'}</td>
            <td>${t.description || t.reference || '-'}</td>
            <td style="font-weight: 600; ${isExp ? 'color: var(--danger);' : 'color: var(--success);'}">
              ${isExp ? '-' : '+'} ৳ ${parseFloat(t.amount).toFixed(2)}
            </td>
          </tr>
        `;
      }).join('');
    }

    // Auto trigger session validation
    verifySession();
