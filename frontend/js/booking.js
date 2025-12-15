// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const appointmentForm = document.getElementById('appointmentForm');
const useWhatsAppCheckbox = document.getElementById('useWhatsApp');
const whatsappGroup = document.getElementById('whatsappGroup');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

// Time adjustment tracking
let currentHour = 10;
let currentMinute = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeForm();
  setupEventListeners();
  updateTimeDisplay();
});

// Setup Event Listeners
function setupEventListeners() {
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', handleFormSubmit);
  }

  if (useWhatsAppCheckbox) {
    useWhatsAppCheckbox.addEventListener('change', toggleWhatsAppField);
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }

  // Set minimum date to today
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // Phone number validation
  document.getElementById('contactNumber')?.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  document.getElementById('whatsappNumber')?.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  // ===== TIME PICKER LISTENERS =====
  // Show time adjuster when clicking time input
  const preferredTimeInput = document.getElementById('preferredTime');
  const timeInputIcon = document.querySelector('.time-input-wrapper .fa-clock');
  
  if (preferredTimeInput) {
    preferredTimeInput.addEventListener('click', toggleTimeAdjuster);
    preferredTimeInput.addEventListener('focus', toggleTimeAdjuster);
  }
  
  if (timeInputIcon) {
    timeInputIcon.addEventListener('click', toggleTimeAdjuster);
  }
  
  // Hide time adjuster when clicking outside
  document.addEventListener('click', hideTimeAdjuster);
}

// Initialize Form
function initializeForm() {
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }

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

// Time Adjustment Functions
function adjustTime(type, value) {
  if (type === 'hour') {
    currentHour = (currentHour + value + 24) % 24;
  } else if (type === 'minute') {
    currentMinute = (currentMinute + value + 60) % 60;
  }
  updateTimeDisplay();
}

function updateTimeDisplay() {
  document.getElementById('hourDisplay').textContent = String(currentHour).padStart(2, '0');
  document.getElementById('minuteDisplay').textContent = String(currentMinute).padStart(2, '0');
  
  const preferredTimeInput = document.getElementById('preferredTime');
  if (preferredTimeInput) {
    preferredTimeInput.value = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
  }
}

// Handle Form Submit
async function handleFormSubmit(e) {
  e.preventDefault();

  // Clear previous error highlights
  clearErrorHighlights();

  const submitBtn = appointmentForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;

  const formData = {
    propertyCode: 'Not Specified',
    fullName: document.getElementById('fullName')?.value.trim() || '',
    countryCode: document.getElementById('countryCode')?.value || '+91',
    contactNumber: document.getElementById('contactNumber')?.value.trim() || '',
    useWhatsApp: document.getElementById('useWhatsApp')?.checked || false,
    whatsappCountryCode: document.getElementById('whatsappCountryCode')?.value || '+91',
    whatsappNumber: document.getElementById('whatsappNumber')?.value.trim() || '',
    email: document.getElementById('email')?.value.trim() || '',
    company: document.getElementById('company')?.value.trim() || '',
    designation: document.getElementById('designation')?.value.trim() || '',
    budget: document.getElementById('budget')?.value.trim() || '',
    preferredDate: document.getElementById('preferredDate')?.value || '',
    preferredTime: document.getElementById('preferredTime')?.value || '',
    preferredLanguage: document.querySelector('input[name="preferredLanguage"]:checked')?.value || 'English'
  };

  // Validation - Check required fields
  const errors = [];
  
  if (!formData.fullName) {
    errors.push('fullName');
  }
  if (!formData.contactNumber) {
    errors.push('contactNumber');
  }
  if (!formData.preferredDate) {
    errors.push('preferredDate');
  }
  if (!formData.preferredTime) {
    errors.push('preferredTime');
  }
  if (!formData.budget) {
    errors.push('budget');
  }

  // Highlight empty fields with red border
  if (errors.length > 0) {
    highlightErrors(errors);
    showError('Please fill in all required fields');
    return;
  }

  if (formData.contactNumber.length < 10) {
    document.getElementById('contactNumber').parentElement.classList.add('error');
    showError('Please enter a valid contact number (10+ digits)');
    return;
  }

  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
  submitBtn.disabled = true;

  try {
    // Create abort controller for timeout (10 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    console.log('📤 Sending appointment data to:', `${API_BASE_URL}/appointments`);
    console.log('📋 Form data:', formData);

    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    
    console.log('📡 Response status:', response.status);
    const result = await response.json();
    console.log('✅ Response data:', result);

    if (result.success) {
      showSuccess();
      resetForm();
      toggleBookingForm(); // Close form after success
    } else {
      showError(result.message || 'Failed to book appointment');
    }
  } catch (error) {
    console.error('❌ Error:', error);
    
    if (error.name === 'AbortError') {
      showError('Request timeout. Server not responding. Please check if backend is running and try again.');
    } else {
      showError('Unable to connect to server. Please try again later.');
    }
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

// Highlight empty required fields with red border
function highlightErrors(errorFields) {
  errorFields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      const inputGroup = field.parentElement;
      if (inputGroup) {
        inputGroup.classList.add('error');
      }
    }
  });
}

// Clear error highlights
function clearErrorHighlights() {
  const errorElements = document.querySelectorAll('.input-group.error');
  errorElements.forEach(el => {
    el.classList.remove('error');
  });
}

// ===== ACCORDION FORM TOGGLE =====
/**
 * Toggle the booking form open/closed
 * Smooth collapse/expand animation with chevron rotation
 */
function toggleBookingForm() {
  const formContainer = document.getElementById('formContainer');
  const accordionIcon = document.querySelector('.accordion-icon i');
  
  formContainer.classList.toggle('collapsed');
  accordionIcon.classList.toggle('collapsed');
}

// ===== TIME PICKER TOGGLE =====
/**
 * Show/hide manual time adjuster controls
 * Triggered by clicking on the time input or clock icon
 */
function toggleTimeAdjuster() {
  const timeAdjusters = document.getElementById('timeAdjusters');
  timeAdjusters.style.display = timeAdjusters.style.display === 'none' ? 'flex' : 'none';
}

/**
 * Hide time adjuster when clicking outside
 */
function hideTimeAdjuster(e) {
  const timeInputWrapper = document.querySelector('.time-input-wrapper');
  const timeAdjusters = document.getElementById('timeAdjusters');
  
  // Only hide if click is outside the entire time input section
  if (timeInputWrapper && !timeInputWrapper.contains(e.target)) {
    timeAdjusters.style.display = 'none';
  }
}

// Header Modal Functions
function openHeaderModal() {
  document.getElementById('headerModal').classList.add('active');
}

function closeHeaderModal() {
  document.getElementById('headerModal').classList.remove('active');
}

// Show Success Modal
function showSuccess() {
  document.getElementById('successModal').classList.add('active');
}

// Show Error Modal
function showError(message) {
  document.getElementById('errorMessage').textContent = message;
  document.getElementById('errorModal').classList.add('active');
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
    if (whatsappGroup) whatsappGroup.style.display = 'none';
  }
}

// Close modal on outside click
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    closeModal();
  }
});
