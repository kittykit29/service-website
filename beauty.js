// Beauty Services Page JavaScript

// Global variables
let savedAppointments = JSON.parse(localStorage.getItem('beautyAppointments')) || [];
let currentAppointments = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeMobileMenu();
    initializeImageModals();
    initializeSearch();
    initializeAppointments();
    updateAppointmentsLogo();
});

// Mobile Menu Functionality
function initializeMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function() {
            const isOpen = navLinks.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', isOpen);
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.navbar')) {
                navLinks.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }
}

// Image Modal Functionality
function initializeImageModals() {
    // Create modal HTML
    const modalHTML = `
        <div id="imageModal" class="image-modal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <img id="modalImage" src="" alt="Professional Image">
                <div class="modal-info">
                    <h3 id="modalName"></h3>
                    <p id="modalSpecialization"></p>
                    <p id="modalExperience"></p>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add click event to all professional images
    const professionalImages = document.querySelectorAll('.beauty-item img, .beauty-profile img');
    professionalImages.forEach(img => {
        img.style.cursor = 'pointer';
        img.addEventListener('click', function() {
            openImageModal(this);
        });
    });

    // Close modal functionality
    const modal = document.getElementById('imageModal');
    const closeBtn = modal.querySelector('.close-modal');
    
    closeBtn.addEventListener('click', closeImageModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeImageModal();
        }
    });
}

function openImageModal(imgElement) {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const modalName = document.getElementById('modalName');
    const modalSpecialization = document.getElementById('modalSpecialization');
    const modalExperience = document.getElementById('modalExperience');

    // Get professional info
    const professionalCard = imgElement.closest('.beauty-item, .beauty-profile');
    const name = professionalCard.querySelector('h4, h3').textContent;
    const specialization = professionalCard.querySelector('p').textContent;
    const experience = professionalCard.querySelector('.experience')?.textContent || '';

    // Set modal content
    modalImg.src = imgElement.src;
    modalName.textContent = name;
    modalSpecialization.textContent = specialization;
    modalExperience.textContent = experience;

    modal.style.display = 'block';
}

function closeImageModal() {
    document.getElementById('imageModal').style.display = 'none';
}

// Search Functionality
function initializeSearch() {
    // Create search bar HTML
    const searchHTML = `
        <div class="search-container">
            <input type="text" id="searchInput" placeholder="Search beauty professionals, specializations, or services...">
            <div id="searchResults" class="search-results"></div>
        </div>
    `;
    
    const heroSection = document.querySelector('.hero');
    heroSection.insertAdjacentHTML('afterend', searchHTML);

    // Add search event listener
    document.getElementById('searchInput').addEventListener('input', performSearch);
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const searchResults = document.getElementById('searchResults');
    
    if (searchTerm.length < 2) {
        searchResults.innerHTML = '';
        searchResults.style.display = 'none';
        return;
    }

    const allProfessionals = document.querySelectorAll('.beauty-item, .beauty-profile');
    const results = [];

    allProfessionals.forEach(professional => {
        const name = professional.querySelector('h4, h3').textContent.toLowerCase();
        const specialization = professional.querySelector('p').textContent.toLowerCase();
        const experience = professional.querySelector('.experience')?.textContent.toLowerCase() || '';
        
        if (name.includes(searchTerm) || specialization.includes(searchTerm) || experience.includes(searchTerm)) {
            results.push(professional);
        }
    });

    displaySearchResults(results, searchTerm);
}

function displaySearchResults(results, searchTerm) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">No results found for "' + searchTerm + '"</div>';
    } else {
        let resultsHTML = '<div class="results-header">Found ' + results.length + ' result(s):</div>';
        results.forEach(result => {
            const name = result.querySelector('h4, h3').textContent;
            const specialization = result.querySelector('p').textContent;
            resultsHTML += `
                <div class="search-result-item" onclick="scrollToProfessional('${name}')">
                    <strong>${name}</strong> - ${specialization}
                </div>
            `;
        });
        searchResults.innerHTML = resultsHTML;
    }
    
    searchResults.style.display = 'block';
}

function scrollToProfessional(name) {
    const professional = Array.from(document.querySelectorAll('h3, h4')).find(el => el.textContent === name);
    if (professional) {
        professional.scrollIntoView({ behavior: 'smooth', block: 'center' });
        professional.style.backgroundColor = '#ffeb3b';
        setTimeout(() => {
            professional.style.backgroundColor = '';
        }, 2000);
    }
    
    // Clear search
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').style.display = 'none';
}

// Appointments System
function initializeAppointments() {
    // Create appointments logo
    const logoHTML = `
        <div id="appointmentsLogo" class="appointments-logo" onclick="openAppointmentsModal()">
            <span class="logo-icon">📅</span>
            <span class="appointment-count">${savedAppointments.length}</span>
        </div>
    `;
    
    const navbar = document.querySelector('.navbar');
    navbar.appendChild(document.createElement('div')).insertAdjacentHTML('beforeend', logoHTML);

    // Create appointments modal
    const modalHTML = `
        <div id="appointmentsModal" class="appointments-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Saved Appointments</h2>
                    <span id="closeModal" class="close-modal">&times;</span>
                </div>
                <div id="appointmentsList" class="appointments-list">
                    ${renderAppointments()}
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add appointment buttons to all professionals
    addAppointmentButtons();

    // Close modal functionality
    document.getElementById('closeModal').addEventListener('click', closeAppointmentsModal);
    document.getElementById('appointmentsModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeAppointmentsModal();
        }
    });
}

function addAppointmentButtons() {
    const allProfessionals = document.querySelectorAll('.beauty-profile');
    
    allProfessionals.forEach(professional => {
        const name = professional.querySelector('h3').textContent;
        const specialization = professional.querySelector('h4').textContent;
        
        // Check if appointment button already exists
        if (!professional.querySelector('.appointment-btn')) {
            const appointmentBtn = document.createElement('button');
            appointmentBtn.className = 'appointment-btn';
            appointmentBtn.textContent = 'Book Appointment';
            appointmentBtn.onclick = () => bookAppointment(name, specialization);
            
            const profileDetails = professional.querySelector('.profile-details');
            profileDetails.appendChild(appointmentBtn);
        }
    });
}

function bookAppointment(name, specialization) {
    const date = prompt('Enter preferred date (MM/DD/YYYY):');
    if (!date) return;
    
    const time = prompt('Enter preferred time (HH:MM AM/PM):');
    if (!time) return;
    
    const phone = prompt('Enter your phone number:');
    if (!phone) return;
    
    const appointment = {
        id: Date.now(),
        name: name,
        specialization: specialization,
        date: date,
        time: time,
        phone: phone,
        status: 'Pending',
        timestamp: new Date().toISOString()
    };
    
    savedAppointments.push(appointment);
    localStorage.setItem('beautyAppointments', JSON.stringify(savedAppointments));
    
    updateAppointmentsLogo();
    updateAppointmentsList();
    
    alert(`Appointment booked with ${name} for ${date} at ${time}. We'll contact you at ${phone} to confirm.`);
}

function renderAppointments() {
    if (savedAppointments.length === 0) {
        return '<div class="no-appointments">No appointments saved yet.</div>';
    }
    
    return savedAppointments.map(appointment => `
        <div class="appointment-item">
            <div class="appointment-header">
                <h4>${appointment.name}</h4>
                <span class="status ${appointment.status.toLowerCase()}">${appointment.status}</span>
            </div>
            <p><strong>Specialization:</strong> ${appointment.specialization}</p>
            <p><strong>Date:</strong> ${appointment.date}</p>
            <p><strong>Time:</strong> ${appointment.time}</p>
            <p><strong>Phone:</strong> ${appointment.phone}</p>
            <button class="cancel-btn" onclick="cancelAppointment(${appointment.id})">Cancel</button>
        </div>
    `).join('');
}

function cancelAppointment(id) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        savedAppointments = savedAppointments.filter(apt => apt.id !== id);
        localStorage.setItem('beautyAppointments', JSON.stringify(savedAppointments));
        updateAppointmentsLogo();
        updateAppointmentsList();
    }
}

function updateAppointmentsLogo() {
    const countElement = document.querySelector('.appointment-count');
    if (countElement) {
        countElement.textContent = savedAppointments.length;
    }
}

function updateAppointmentsList() {
    const appointmentsList = document.getElementById('appointmentsList');
    if (appointmentsList) {
        appointmentsList.innerHTML = renderAppointments();
    }
}

function openAppointmentsModal() {
    document.getElementById('appointmentsModal').style.display = 'block';
}

function closeAppointmentsModal() {
    document.getElementById('appointmentsModal').style.display = 'none';
}

// Close search results when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-container')) {
        const searchResults = document.getElementById('searchResults');
        if (searchResults) {
            searchResults.style.display = 'none';
        }
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add active class to current navigation item
const currentPage = window.location.pathname.split('/').pop();
if (currentPage === 'beauty.html') {
    document.querySelector('a[href="beauty.html"]').classList.add('active');
}
