// script.js
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('nav ul');
  
    navToggle.addEventListener('click', function() {
      navLinks.classList.toggle('active');
    });
  });

  
  const doctors = [
    { name: 'Dr. Olivia Chen', specialty: 'Cardiologist' },
    { name: 'Dr. John Lee', specialty: 'Neurologist' },
    // more doctors...
  ];
  
  function renderDoctors(list) {
    const container = document.getElementById('doctor-list');
    container.innerHTML = '';
    list.forEach(doc => {
      container.innerHTML += `
        <div class="doctor-profile-card">
          <img src="doctor-placeholder.jpg" alt="${doc.name}">
          <h3>${doc.name}</h3>
          <p>${doc.specialty}</p>
          <a href="#" class="view-profile">View Profile</a>
        </div>
      `;
    });
  }
  
  document.getElementById('search-btn').addEventListener('click', function() {
    const query = document.getElementById('doctor-search').value.toLowerCase();
    const results = doctors.filter(doc =>
      doc.name.toLowerCase().includes(query) ||
      doc.specialty.toLowerCase().includes(query)
    );
    renderDoctors(results);
  });
  
  // Initial render
  document.addEventListener('DOMContentLoaded', () => renderDoctors(doctors));
  