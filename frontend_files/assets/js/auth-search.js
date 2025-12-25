// Simple auth and search functionality
function loadAuthButtons() {
  const authDiv = document.getElementById('authButtons');
  if (!authDiv) return;
  
  const token = localStorage.getItem('token');
  
  if (token) {
    fetch('http://localhost:5000/api/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(user => {
      authDiv.innerHTML = `
        <a href="profile.html" class="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20">${user.name || 'Profile'}</a>
        <button onclick="logout()" class="px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white ml-2">Logout</button>
      `;
    })
    .catch(() => {
      localStorage.removeItem('token');
      authDiv.innerHTML = '<a href="auth.html" class="px-3 py-1 rounded-md bg-white text-slate-800">Login</a>';
    });
  } else {
    authDiv.innerHTML = '<a href="auth.html" class="px-3 py-1 rounded-md bg-white text-slate-800">Login</a>';
  }
}

function logout() {
  localStorage.removeItem('token');
  window.location.reload();
}

function setupSearch() {
  const searchInput = document.getElementById('globalSearch');
  const resultsBox = document.getElementById('searchResults');
  
  if (!searchInput || !resultsBox) return;
  
  let timeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(timeout);
    timeout = setTimeout(async () => {
      const term = searchInput.value.trim().toLowerCase();
      if (term.length < 2) {
        resultsBox.classList.add('hidden');
        return;
      }
      
      try {
        const res = await fetch('http://localhost:5000/api/donations/');
        if (!res.ok) throw new Error('API error');
        
        const pets = await res.json();
        const results = pets.filter(p => 
          (p.name && p.name.toLowerCase().includes(term)) ||
          (p.type && p.type.toLowerCase().includes(term)) ||
          (p.description && p.description.toLowerCase().includes(term))
        ).slice(0, 5);
        
        if (results.length > 0) {
          resultsBox.innerHTML = results.map(p => 
            `<div class="px-3 py-2 hover:bg-gray-200 cursor-pointer">
              <div class="font-medium">${p.name || 'Pet'}</div>
              <div class="text-xs text-gray-600">${p.type || 'Animal'} • ${(p.description || '').substring(0, 30)}...</div>
            </div>`
          ).join('');
          resultsBox.classList.remove('hidden');
        } else {
          resultsBox.innerHTML = '<div class="px-3 py-2 text-gray-500">No pets found</div>';
          resultsBox.classList.remove('hidden');
        }
      } catch (e) {
        console.error('Search error:', e);
        resultsBox.innerHTML = '<div class="px-3 py-2 text-red-500">Search unavailable</div>';
        resultsBox.classList.remove('hidden');
      }
    }, 300);
  });
  
  document.addEventListener('click', (e) => {
    if (!resultsBox.contains(e.target) && e.target !== searchInput) {
      resultsBox.classList.add('hidden');
    }
  });
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  loadAuthButtons();
  setupSearch();
});