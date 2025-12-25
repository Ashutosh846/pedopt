// Simple global auth system
function renderAuthButtons() {
  const authButtons = document.getElementById('authButtons');
  if (!authButtons) return;
  
  const token = localStorage.getItem('token');
  authButtons.innerHTML = '';
  
  if (token) {
    // Try to get user info
    fetch('http://localhost:5000/api/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(user => {
      const profileLink = document.createElement('a');
      profileLink.href = user.role === 'admin' ? 'admin.html' : 'profile.html';
      profileLink.textContent = user.name || 'Profile';
      profileLink.className = 'px-3 py-1 rounded-md bg-white/10 hover:bg-white/20';
      
      const logoutBtn = document.createElement('button');
      logoutBtn.textContent = 'Logout';
      logoutBtn.className = 'px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white ml-2';
      logoutBtn.onclick = () => {
        localStorage.removeItem('token');
        window.location.reload();
      };
      
      authButtons.appendChild(profileLink);
      authButtons.appendChild(logoutBtn);
    })
    .catch(() => {
      localStorage.removeItem('token');
      showLoginButton();
    });
  } else {
    showLoginButton();
  }
  
  function showLoginButton() {
    const loginLink = document.createElement('a');
    loginLink.href = 'auth.html';
    loginLink.textContent = 'Login';
    loginLink.className = 'px-3 py-1 rounded-md bg-white text-slate-800 hover:bg-white/90';
    authButtons.appendChild(loginLink);
  }
}

// Make it globally available
window.renderAuthButtons = renderAuthButtons;

(function () {
  const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '') ? 'http://localhost:5000/api' : 'https://your-api.example.com/api';
  function getToken() { return localStorage.getItem('token'); }
  function authFetch(url, opts = {}) { opts.headers = opts.headers || {}; opts.headers['Content-Type'] = 'application/json'; const token = getToken(); if (token) opts.headers['Authorization'] = 'Bearer ' + token; return fetch(API_BASE + url, opts); }
  function $(s) { return document.querySelector(s); }
  function $all(s) { return Array.from(document.querySelectorAll(s)); }

 


async function loadPublicItems() {
  const grid = document.getElementById('petGrid'); // ✅ vanilla DOM instead of jQuery
  if (!grid) return;

  grid.innerHTML = 'Loading...';

  try {
    // 🔹 Add token if required (else remove headers block)
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/donations/", {
      headers: token ? { "Authorization": `Bearer ${token}` } : {}
    });
    console.log("Fetch response:", res);
    

    if (!res.ok) throw new Error("Failed to fetch pets");

    const items = await res.json();
    grid.innerHTML = '';

    if (!items.length) {
      grid.innerHTML = '<div class="text-slate-500">No pets found.</div>';
      return;
    }

    items.forEach(i => {
      const card = document.createElement('div');
      card.className = 'bg-white rounded-xl shadow p-3 flex flex-col';

      const img = i.imageUrl || 
        'https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=800&auto=format&fit=crop';

      const imgEl = document.createElement('img');
      imgEl.src = img;
      imgEl.alt = i.title || 'Pet';
      imgEl.className = 'h-44 w-full object-cover rounded-md';
      
      const contentDiv = document.createElement('div');
      contentDiv.className = 'mt-3 flex-1';
      
      const titleEl = document.createElement('h4');
      titleEl.className = 'font-semibold';
      titleEl.textContent = i.title || 'Untitled';
      
      const descSpan = document.createElement('span');
      descSpan.className = 'text-sm text-slate-500';
      descSpan.textContent = '• ' + (i.description || '');
      titleEl.appendChild(descSpan);
      
      const ownerEl = document.createElement('p');
      ownerEl.className = 'text-sm text-slate-500';
      ownerEl.textContent = 'Posted by: ' + (i.owner?.name || 'Shelter');
      
      contentDiv.appendChild(titleEl);
      contentDiv.appendChild(ownerEl);
      
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'mt-3 flex items-center justify-between';
      actionsDiv.innerHTML = `
        <div class="font-bold">Free</div>
        <div class="flex gap-2">
          <a href="#" class="px-3 py-1 rounded-md bg-sky-600 text-white">View</a>
          <a href="#" class="px-3 py-1 rounded-md border">Save</a>
        </div>
      `;
      
      card.appendChild(imgEl);
      card.appendChild(contentDiv);
      card.appendChild(actionsDiv);

      grid.appendChild(card);
    });

  } catch (e) {
    grid.innerHTML = '<div class="text-red-500">Failed to load items.</div>';
    console.error(e);
  }
}

// Helper to safely escape text
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}








  async function submitDonation(name, description, image, type) {
    console.log("donation ")
    const token = getToken();
    if (!token) throw new Error('Login required to donate a pet');

    const res = await authFetch('/donations/pet', {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        image,
        type
      })
    });


    if (!res.ok) throw new Error((await res.json()).error || 'Pet donation failed');
    return await res.json();
  }

  async function loadMissions() { 
    const grid = $('#missionsGrid'); 
    if (!grid) return; 
    grid.innerHTML = 'Loading...'; 
    try { 
      const res = await fetch('http://localhost:5000/api/missions'); 
      const missions = await res.json(); 
      grid.innerHTML = ''; 
      if (!missions.length) {
        grid.innerHTML = '<div class="text-slate-500">No missions yet.</div>'; 
        return;
      }
      missions.forEach(m => { 
        const el = document.createElement('div'); 
        el.className = 'bg-white rounded-xl shadow p-3'; 
        
        const img = document.createElement('img');
        img.src = m.imageUrl || 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=abc';
        img.className = 'h-44 w-full object-cover rounded';
        
        const title = document.createElement('h4');
        title.className = 'font-semibold mt-2';
        title.textContent = m.title;
        
        const desc = document.createElement('p');
        desc.className = 'text-sm text-slate-500';
        desc.textContent = m.description;
        
        const actions = document.createElement('div');
        actions.className = 'mt-2 flex gap-2';
        actions.innerHTML = '<button class="px-3 py-1 rounded bg-sky-600 text-white">Help</button><button class="px-3 py-1 rounded border">Share</button>';
        
        el.appendChild(img);
        el.appendChild(title);
        el.appendChild(desc);
        el.appendChild(actions);
        grid.appendChild(el); 
      }); 
    } catch (e) { 
      grid.innerHTML = '<div class="text-red-500">Failed to load missions.</div>'; 
      console.error(e); 
    } 
  }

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

      const res = await fetch('http://localhost:5000/api/profile', {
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
      const profileName = document.querySelector('#profileName');
      const profileRole = document.querySelector('#profileRole');
      const memberSince = document.querySelector('#memberSince');
      const profileInitials = document.querySelector('#profileInitials');
      const profileEmail = document.querySelector('#profileEmail');
      const profilePhone = document.querySelector('#profilePhone');
      const userEmail = document.querySelector('#userEmail');
      const userPhone = document.querySelector('#userPhone');
      const userAddress = document.querySelector('#userAddress');
      const userCity = document.querySelector('#userCity');
      const userState = document.querySelector('#userState');
      
      if (profileName) profileName.textContent = user.name || 'User';
      if (profileRole) profileRole.textContent = user.role || 'Member';
      if (memberSince) memberSince.textContent = 'Member since: ' + new Date(user.createdAt).toLocaleDateString();
      if (profileInitials) {
        const initials = (user.name || 'User').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        profileInitials.textContent = initials;
      }
      if (profileEmail) profileEmail.textContent = user.email || '';
      if (profilePhone) profilePhone.textContent = user.phone || '';
      if (userEmail) userEmail.textContent = user.email || 'Not provided';
      if (userPhone) userPhone.textContent = user.phone || 'Not provided';
      if (userAddress) userAddress.textContent = user.address || 'Not provided';
      if (userCity) userCity.textContent = user.city || 'Not provided';
      if (userState) userState.textContent = user.state || 'Not provided';
      
      const displayName = document.querySelector('#displayName');
      const userZip = document.querySelector('#userZip');
      if (displayName) displayName.textContent = user.name || 'Not provided';
      if (userZip) userZip.textContent = user.zipCode || 'Not provided';
      
      // Store user data globally for editing
      window.currentUser = user;

      // ✅ Render Pet Donations
      const dl = document.querySelector('#donationList');
      if (dl) {
        dl.innerHTML = '';
        // Fetch user's pet donations
        try {
          const donationsRes = await fetch('http://localhost:5000/api/donations/', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (donationsRes.ok) {
            const donations = await donationsRes.json();
            const userDonations = donations.filter(d => d.owner === user._id || (d.owner && d.owner._id === user._id));
            
            if (userDonations.length) {
              userDonations.forEach(d => {
                const div = document.createElement('div');
                div.className = 'flex items-center gap-3 p-3 bg-gray-50 rounded-lg';
                div.innerHTML = `
                  <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span class="text-green-600 font-semibold">${(d.type || 'pet')[0].toUpperCase()}</span>
                  </div>
                  <div class="flex-1">
                    <h4 class="font-medium text-gray-800">${d.name || 'Pet'}</h4>
                    <p class="text-sm text-gray-600">${new Date(d.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span class="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">${d.status || 'Available'}</span>
                `;
                dl.appendChild(div);
              });
              document.querySelector('#petsDonatedCount').textContent = userDonations.length;
            } else {
              dl.innerHTML = '<div class="text-center py-8 text-gray-500"><p>No pet donations yet</p><p class="text-sm mt-1">Start by <a href="donate.html" class="text-sky-600 underline">donating a pet</a></p></div>';
            }
          }
        } catch (e) {
          dl.innerHTML = '<div class="text-center py-4 text-red-500">Failed to load donations</div>';
        }
      }



      // ✅ Render Rescue Missions
      const ml = document.querySelector('#missionList');
      if (ml) {
        ml.innerHTML = '';
        try {
          const missionsRes = await fetch('http://localhost:5000/api/missions', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (missionsRes.ok) {
            const missions = await missionsRes.json();
            const userMissions = missions.filter(m => m.reporter === user._id || (m.reporter && m.reporter._id === user._id));
            
            if (userMissions.length) {
              userMissions.forEach(m => {
                const div = document.createElement('div');
                div.className = 'flex items-center gap-3 p-3 bg-gray-50 rounded-lg';
                div.innerHTML = `
                  <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    </svg>
                  </div>
                  <div class="flex-1">
                    <h4 class="font-medium text-gray-800">${m.title}</h4>
                    <p class="text-sm text-gray-600">${new Date(m.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span class="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">${m.status || 'Active'}</span>
                `;
                ml.appendChild(div);
              });
              document.querySelector('#missionsCount').textContent = userMissions.length;
            } else {
              ml.innerHTML = '<div class="text-center py-8 text-gray-500"><p>No rescue missions yet</p><p class="text-sm mt-1">Start by <a href="rescue.html" class="text-orange-600 underline">reporting a mission</a></p></div>';
            }
          }
        } catch (e) {
          ml.innerHTML = '<div class="text-center py-4 text-red-500">Failed to load missions</div>';
        }
      }
      
      // Update total activity count
      const totalCount = (document.querySelector('#petsDonatedCount').textContent || 0) + (document.querySelector('#missionsCount').textContent || 0);
      document.querySelector('#totalActivityCount').textContent = totalCount;



    } catch (e) {
      console.error('Profile load error:', e);
      showProfileAuthForms();
    }
  }
  
  // Add profile update route handler
  async function updateUserProfile(userData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    const res = await fetch('http://localhost:5000/api/profile/update', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userData)
    });
    
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Update failed');
    }
    
    return await res.json();
  }
  
  // Export for global access
  window.updateUserProfile = updateUserProfile;

  function showProfileAuthForms() { 
    window.location.href = 'auth.html';
  }

  function escapeHtml(s) { 
    if (!s) return ''; 
    return s.toString().replace(/[&<>"']/g, m => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[m]));
  }
  function bindPageForms() { const donate = document.getElementById('donationForm'); if (donate) donate.addEventListener('submit', async (e) => { e.preventDefault(); try { const name = document.getElementById('donorName').value; const email = document.getElementById('donorEmail').value; const amount = Number(document.getElementById('donorAmount').value); const message = document.getElementById('donorMessage').value; await submitDonation(name, email, amount, message); alert('Donation recorded — thank you!'); donate.reset(); } catch (err) { alert(err.message || 'Donation failed'); } }); const report = document.getElementById('reportForm'); if (report) report.addEventListener('submit', async (e) => { e.preventDefault(); try { const title = document.getElementById('reportTitle').value; const desc = document.getElementById('reportDesc').value; const img = document.getElementById('reportImage').value; await reportMission(title, desc, img); alert('Report submitted — thanks!'); report.reset(); loadMissions(); } catch (err) { alert(err.message || 'Report failed'); } }); const contact = document.getElementById('contactForm'); if (contact) contact.addEventListener('submit', e => { e.preventDefault(); alert('Message sent (simulated).'); contact.reset(); }); }

  function bindSearch() {
    const searchInput = document.getElementById('globalSearch');
    const resultsBox = document.getElementById('searchResults');
    
    if (!searchInput || !resultsBox) return;
    
    let searchTimeout;

    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(async () => {
        const term = searchInput.value.trim().toLowerCase();
        resultsBox.innerHTML = '';

        if (!term || term.length < 2) {
          resultsBox.classList.add('hidden');
          return;
        }

        try {
          // Search donations/pets from API
          const res = await fetch('http://localhost:5000/api/donations/');
          const pets = await res.json();
          
          const results = pets.filter(pet =>
            pet.name?.toLowerCase().includes(term) ||
            pet.type?.toLowerCase().includes(term) ||
            pet.description?.toLowerCase().includes(term)
          ).slice(0, 5);

          if (results.length === 0) {
            resultsBox.innerHTML = '<div class="px-3 py-2 text-gray-500">No pets found</div>';
            resultsBox.classList.remove('hidden');
            return;
          }

          results.forEach(pet => {
            const item = document.createElement('div');
            item.className = 'px-3 py-2 hover:bg-gray-200 cursor-pointer';
            item.innerHTML = `
              <div class="font-medium">${pet.name || 'Pet'}</div>
              <div class="text-xs text-gray-600">${pet.type || ''} • ${pet.description?.substring(0, 50) || ''}...</div>
            `;
            item.onclick = () => {
              searchInput.value = pet.name || '';
              resultsBox.classList.add('hidden');
            };
            resultsBox.appendChild(item);
          });
          
          resultsBox.classList.remove('hidden');
        } catch (e) {
          console.error('Search error:', e);
        }
      }, 300);
    });

    document.addEventListener('click', (e) => {
      if (!resultsBox.contains(e.target) && e.target !== searchInput) {
        resultsBox.classList.add('hidden');
      }
    });
  }


  function loadRecentSearches() { const listEl = document.getElementById('recentList'); if (!listEl) return; const recent = JSON.parse(localStorage.getItem('pedopt_recent') || '[]'); listEl.textContent = recent.length ? recent.join(', ') : 'none'; }
  document.addEventListener('DOMContentLoaded', () => { 
    renderAuthButtons(); 
    loadPublicItems(); 
    bindSearch(); 
    loadRecentSearches(); 
    bindPageForms(); 
    loadMissions(); 
    loadProfile(); 
    if (window.lucide) window.lucide.createIcons(); 
  });
  window._pedopt = { loadPublicItems, loadMissions, reportMission, submitDonation, loadProfile };
})();
