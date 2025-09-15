(function () {
  const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '') ? 'http://localhost:4000/api' : 'https://your-api.example.com/api';
  function setToken(t) { localStorage.setItem('token', t); }
  function getToken() { return localStorage.getItem('token'); }
  function clearToken() { localStorage.removeItem('token'); }
  function authFetch(url, opts = {}) { opts.headers = opts.headers || {}; opts.headers['Content-Type'] = 'application/json'; const token = getToken(); if (token) opts.headers['Authorization'] = 'Bearer ' + token; return fetch(API_BASE + url, opts); }
  function $(s) { return document.querySelector(s); }
  function $all(s) { return Array.from(document.querySelectorAll(s)); }

  async function renderAuthButtons() {
    const roots = document.querySelectorAll('#authButtons');
    for (const root of roots) {
      root.innerHTML = '';

      const token = getToken();
      console.log("Token:", token);

      if (token) {
        try {
          // ✅ Verify token by calling API
          const res = await fetch('http://localhost:4000/api/profile', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          console.log("Response:", res);

          if (res.ok) {
            const user = await res.json();
            console.log("User:", user);

            // ✅ Show Dashboard if role == admin, else Profile
            const link = document.createElement('a');
            if (user.role === 'admin') {
              link.href = 'admin.html'; // Admin dashboard page
              link.textContent = 'Dashboard';
            } else {
              link.href = 'profile.html'; // Normal user profile page
              link.textContent = user.name || 'Profile';
            }
            link.className = 'px-3 py-1 rounded-md bg-white/10 hover:bg-white/20';
            root.appendChild(link);

            // ✅ Logout button
            const logout = document.createElement('button');
            logout.className = 'px-3 py-1 rounded-md bg-red-500 text-white ml-2';
            logout.textContent = 'Logout';
            logout.addEventListener('click', () => {
              clearToken();
              location.reload();
            });
            root.appendChild(logout);

          } else {
            // Token invalid → clear it
            clearToken();
            showLoginButton(root);
          }

        } catch (err) {
          console.error('Auth check failed:', err);
          clearToken();
          showLoginButton(root);
        }

      } else {
        showLoginButton(root);
      }
    }
  }


  // ✅ Helper function for login button
  function showLoginButton(root) {
    const login = document.createElement('a');
    login.href = 'auth.html';
    login.className = 'px-3 py-1 rounded-md bg-white text-slate-800';
    login.textContent = 'Login';
    root.appendChild(login);
  }
  async function loadPublicItems() { const grid = $('#petGrid'); if (!grid) return; grid.innerHTML = 'Loading...'; try { const res = await fetch(API_BASE + '/items/public'); const items = await res.json(); grid.innerHTML = ''; if (!items.length) grid.innerHTML = '<div class="text-slate-500">No pets found.</div>'; items.forEach(i => { const card = document.createElement('div'); card.className = 'bg-white rounded-xl shadow p-3 flex flex-col'; const img = i.imageUrl || 'https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=abc'; card.innerHTML = `<img src="${img}" alt="${i.title}" class="h-44 w-full object-cover rounded-md"><div class="mt-3 flex-1"><h4 class="font-semibold">${escapeHtml(i.title)} <span class="text-sm text-slate-500">• ${i.description ? escapeHtml(i.description) : ''}</span></h4><p class="text-sm text-slate-500">Posted by: ${i.owner?.name || 'Shelter'}</p></div><div class="mt-3 flex items-center justify-between"><div class="font-bold">Free</div><div class="flex gap-2"><a href="#" class="px-3 py-1 rounded-md bg-sky-600 text-white">View</a><a href="#" class="px-3 py-1 rounded-md border">Save</a></div></div>`; grid.appendChild(card); }); } catch (e) { grid.innerHTML = '<div class="text-red-500">Failed to load items.</div>'; console.error(e); } }

  async function submitDonation(name, email, amount, message) { const token = getToken(); if (!token) throw new Error('Login required to donate'); const res = await authFetch('/donations', { method: 'POST', body: JSON.stringify({ amount, message }) }); if (!res.ok) throw new Error((await res.json()).error || 'Donate failed'); return await res.json(); }

  async function loadMissions() { const grid = $('#missionsGrid'); if (!grid) return; grid.innerHTML = 'Loading...'; try { const res = await fetch(API_BASE + '/missions'); const missions = await res.json(); grid.innerHTML = ''; if (!missions.length) grid.innerHTML = '<div class="text-slate-500">No missions yet.</div>'; missions.forEach(m => { const el = document.createElement('div'); el.className = 'bg-white rounded-xl shadow p-3'; const img = m.imageUrl || 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=abc'; el.innerHTML = `<img src="${img}" class="h-44 w-full object-cover rounded"><h4 class="font-semibold mt-2">${escapeHtml(m.title)}</h4><p class="text-sm text-slate-500">${escapeHtml(m.description)}</p><div class="mt-2 flex gap-2"><button class="px-3 py-1 rounded bg-sky-600 text-white">Help</button><button class="px-3 py-1 rounded border">Share</button></div>`; grid.appendChild(el); }); } catch (e) { grid.innerHTML = '<div class="text-red-500">Failed to load missions.</div>'; console.error(e); } }

  async function reportMission(title, description, imageUrl) { const res = await authFetch('/missions', { method: 'POST', body: JSON.stringify({ title, description, imageUrl }) }); if (!res.ok) throw new Error((await res.json()).error || 'Report failed'); return await res.json(); }

  async function loadProfile() {
    const profileName = document.querySelector('#profileName');
    if (!profileName) return;

    try {
      // ✅ Fetch profile data with JWT token
      const token = localStorage.getItem('token');
      if (!token) {
        showProfileAuthForms();
        return;
      }

      const res = await fetch('http://localhost:4000/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        showProfileAuthForms();
        return;
      }

      const user = await res.json();

      // ✅ Set user info
      document.querySelector('#profileName').textContent = user.name || 'User';
      document.querySelector('#profileRole').textContent = user.role || 'Member';
      document.querySelector('#memberSince').textContent = new Date(user.createdAt).toLocaleDateString();

      // ✅ Render Donations
      const dl = document.querySelector('#donationList');
      if (dl) {
        dl.innerHTML = '';
        if (user.donations && user.donations.length) {
          user.donations.forEach(d => {
            const li = document.createElement('li');
            li.textContent = `${new Date(d.createdAt).toLocaleDateString()} — $${d.amount}`;
            dl.appendChild(li);
          });
        } else {
          dl.innerHTML = '<li class="text-sm text-slate-400">No donations yet.</li>';
        }
      }

      // ✅ Render Items
      const il = document.querySelector('#itemList');
      if (il) {
        il.innerHTML = '';
        if (user.items && user.items.length) {
          user.items.forEach(i => {
            const li = document.createElement('li');
            li.textContent = `${i.title} — ${new Date(i.createdAt).toLocaleDateString()}`;
            il.appendChild(li);
          });
        } else {
          il.innerHTML = '<li class="text-sm text-slate-400">No items yet.</li>';
        }
      }

      // ✅ Render Missions
      const ml = document.querySelector('#missionList');
      if (ml) {
        ml.innerHTML = '';
        if (user.missions && user.missions.length) {
          user.missions.forEach(m => {
            const li = document.createElement('li');
            li.textContent = `${m.title} — ${new Date(m.createdAt).toLocaleDateString()}`;
            ml.appendChild(li);
          });
        } else {
          ml.innerHTML = '<li class="text-sm text-slate-400">No missions yet.</li>';
        }
      }

      // ✅ Chart Example (Optional)
      const ctx = document.getElementById('statsChart');
      if (ctx && window.Chart) {
        new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
              { label: 'Activity', data: [1, 2, 1, 3, 2, 4], fill: false, tension: 0.3 }
            ]
          }
        });
      }

    } catch (e) {
      console.error('Profile load error:', e);
      showProfileAuthForms();
    }
  }

  function showProfileAuthForms() { const main = document.querySelector('main'); if (!main) return; main.innerHTML = `<section class="pt-20 max-w-3xl mx-auto p-6"><h2 class="text-2xl font-bold mb-4">Login or Register</h2><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><form id="loginForm" class="space-y-3 bg-white p-4 rounded shadow"><h3 class="font-semibold">Login</h3><input id="loginEmail" placeholder="Email" class="w-full px-3 py-2 border rounded" required /><input id="loginPassword" type="password" placeholder="Password" class="w-full px-3 py-2 border rounded" required /><button class="px-3 py-2 bg-sky-600 text-white rounded">Login</button></form><form id="registerForm" class="space-y-3 bg-white p-4 rounded shadow"><h3 class="font-semibold">Register</h3><input id="regName" placeholder="Name" class="w-full px-3 py-2 border rounded" /><input id="regEmail" placeholder="Email" class="w-full px-3 py-2 border rounded" required /><input id="regPassword" type="password" placeholder="Password" class="w-full px-3 py-2 border rounded" required /><button class="px-3 py-2 bg-green-600 text-white rounded">Register</button></form></div></section>`; const lf = document.getElementById('loginForm'); lf.addEventListener('submit', async (e) => { e.preventDefault(); const email = document.getElementById('loginEmail').value; const password = document.getElementById('loginPassword').value; try { const res = await fetch(API_BASE + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }); if (!res.ok) throw new Error((await res.json()).error || 'Login failed'); const data = await res.json(); setToken(data.token); location.reload(); } catch (err) { alert(err.message || 'Login failed'); } }); const rf = document.getElementById('registerForm'); rf.addEventListener('submit', async (e) => { e.preventDefault(); const name = document.getElementById('regName').value; const email = document.getElementById('regEmail').value; const password = document.getElementById('regPassword').value; try { const res = await fetch(API_BASE + '/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name }) }); if (!res.ok) throw new Error((await res.json()).error || 'Register failed'); alert('Registered — please log in.'); } catch (err) { alert(err.message || 'Register failed'); } }); }

  function escapeHtml(s) { if (!s) return ''; return s.replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
  function bindPageForms() { const donate = document.getElementById('donationForm'); if (donate) donate.addEventListener('submit', async (e) => { e.preventDefault(); try { const name = document.getElementById('donorName').value; const email = document.getElementById('donorEmail').value; const amount = Number(document.getElementById('donorAmount').value); const message = document.getElementById('donorMessage').value; await submitDonation(name, email, amount, message); alert('Donation recorded — thank you!'); donate.reset(); } catch (err) { alert(err.message || 'Donation failed'); } }); const report = document.getElementById('reportForm'); if (report) report.addEventListener('submit', async (e) => { e.preventDefault(); try { const title = document.getElementById('reportTitle').value; const desc = document.getElementById('reportDesc').value; const img = document.getElementById('reportImage').value; await reportMission(title, desc, img); alert('Report submitted — thanks!'); report.reset(); loadMissions(); } catch (err) { alert(err.message || 'Report failed'); } }); const contact = document.getElementById('contactForm'); if (contact) contact.addEventListener('submit', e => { e.preventDefault(); alert('Message sent (simulated).'); contact.reset(); }); }

  async function bindSearch() {
    const searchInput = document.getElementById('globalSearch');
    const resultsBox = document.getElementById('searchResults');
    let petsData = [];

    // ✅ Load pets data once
    try {
      const res = await fetch('./assets/js/pets.json');
      petsData = await res.json();
    } catch (err) {
      console.error("Error loading pets.json:", err);
    }

    // ✅ Search handler
    searchInput.addEventListener('input', () => {
      const term = searchInput.value.trim().toLowerCase();
      resultsBox.innerHTML = '';

      if (!term) {
        resultsBox.classList.add('hidden');
        return;
      }

      // Filter pets
      const results = petsData.filter(pet =>
        pet.name.toLowerCase().includes(term) ||
        pet.type.toLowerCase().includes(term) ||
        pet.breed.toLowerCase().includes(term) ||
        pet.location.toLowerCase().includes(term)
      );

      if (results.length === 0) {
        resultsBox.classList.add('hidden');
        return;
      }

      // ✅ Render results
      results.slice(0, 8).forEach(pet => {
        const item = document.createElement('div');
        item.className = 'px-3 py-2 hover:bg-gray-200 cursor-pointer';
        item.innerHTML = `
        <div class="font-medium">${pet.name} <span class="text-sm text-gray-500">(${pet.type})</span></div>
        <div class="text-xs text-gray-600">${pet.breed}, ${pet.location}</div>
      `;

        item.addEventListener('click', () => {
          // Redirect to pet details page with id
          window.location.href = `pet.html?id=${pet.id}`;
        });


        resultsBox.appendChild(item);
      });

      resultsBox.classList.remove('hidden');
    });

    // ✅ Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!resultsBox.contains(e.target) && e.target !== searchInput) {
        resultsBox.classList.add('hidden');
      }
    });
  }


  function loadRecentSearches() { const listEl = document.getElementById('recentList'); if (!listEl) return; const recent = JSON.parse(localStorage.getItem('pedopt_recent') || '[]'); listEl.textContent = recent.length ? recent.join(', ') : 'none'; }
  document.addEventListener('DOMContentLoaded', () => { renderAuthButtons(); loadPublicItems(); bindSearch(); loadRecentSearches(); bindPageForms(); loadMissions(); loadProfile(); if (window.lucide) window.lucide.createIcons(); });
  window._pedopt = { loadPublicItems, loadMissions, reportMission, submitDonation, loadProfile };
})();
