// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const appointmentForm = document.getElementById('appointmentForm');
const useWhatsAppCheckbox = document.getElementById('useWhatsApp');
const whatsappGroup = document.getElementById('whatsappGroup');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeForm();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  // Form submission
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', handleFormSubmit);
  }

  // WhatsApp checkbox toggle
  if (useWhatsAppCheckbox) {
    useWhatsAppCheckbox.addEventListener('change', toggleWhatsAppField);
  }

  // Mobile menu toggle
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }

  // Set minimum date to today
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }
}

// Initialize Form
function initializeForm() {
  // Set default date to tomorrow
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }

  // Set default time
  const timeInput = document.getElementById('preferredTime');
  if (timeInput) {
    timeInput.value = '10:00';
  }
}

// Toggle WhatsApp field visibility
function toggleWhatsAppField() {
  if (useWhatsAppCheckbox.checked) {
    whatsappGroup.style.display = 'none';
  } else {
    whatsappGroup.style.display = 'block';
  }
}

// Toggle Mobile Menu
function toggleMobileMenu() {
  mobileMenu.classList.toggle('active');
  const icon = mobileMenuBtn.querySelector('i');
  if (mobileMenu.classList.contains('active')) {
    icon.classList.remove('fa-bars');
    icon.classList.add('fa-times');
  } else {
    icon.classList.remove('fa-times');
    icon.classList.add('fa-bars');
  }
}

// Handle Form Submit
async function handleFormSubmit(e) {
  e.preventDefault();

  const formData = {
    propertyCode: document.getElementById('propertyCode').value.trim(),
    fullName: document.getElementById('fullName').value.trim(),
    countryCode: document.getElementById('countryCode').value,
    contactNumber: document.getElementById('contactNumber').value.trim(),
    useWhatsApp: document.getElementById('useWhatsApp').checked,
    whatsappCountryCode: document.getElementById('whatsappCountryCode').value,
    whatsappNumber: document.getElementById('whatsappNumber').value.trim(),
    email: document.getElementById('email').value.trim(),
    company: document.getElementById('company').value.trim(),
    designation: document.getElementById('designation').value.trim(),
    budget: document.getElementById('budget').value.trim(),
    preferredDate: document.getElementById('preferredDate').value,
    preferredTime: document.getElementById('preferredTime').value,
    preferredLanguage: document.querySelector('input[name="preferredLanguage"]:checked').value
  };

  // Validation
  if (!formData.propertyCode || !formData.fullName || !formData.contactNumber || 
      !formData.preferredDate || !formData.preferredTime) {
    showError('Please fill in all required fields');
    return;
  }

  // Phone validation
  if (formData.contactNumber.length < 10) {
    showError('Please enter a valid contact number');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (result.success) {
      showSuccess();
      resetForm();
    } else {
      showError(result.message || 'Failed to book appointment');
    }
  } catch (error) {
    console.error('Error:', error);
    showError('Unable to connect to server. Please try again later.');
  }
}

// Show Success Modal
function showSuccess() {
  const modal = document.getElementById('successModal');
  modal.classList.add('active');
}

// Show Error Modal
function showError(message) {
  const modal = document.getElementById('errorModal');
  const errorMessage = document.getElementById('errorMessage');
  errorMessage.textContent = message;
  modal.classList.add('active');
}

// Close Modal
function closeModal() {
  document.getElementById('successModal').classList.remove('active');
  document.getElementById('errorModal').classList.remove('active');
}

// Reset Form
function resetForm() {
  if (appointmentForm) {
    appointmentForm.reset();
    initializeForm();
    whatsappGroup.style.display = 'none';
  }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
  const successModal = document.getElementById('successModal');
  const errorModal = document.getElementById('errorModal');
  
  if (e.target === successModal) {
    successModal.classList.remove('active');
  }
  if (e.target === errorModal) {
    errorModal.classList.remove('active');
  }
});

// Format phone number
document.getElementById('contactNumber')?.addEventListener('input', function(e) {
  this.value = this.value.replace(/[^0-9]/g, '');
});

document.getElementById('whatsappNumber')?.addEventListener('input', function(e) {
  this.value = this.value.replace(/[^0-9]/g, '');
});
