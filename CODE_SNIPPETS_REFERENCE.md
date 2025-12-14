# 💻 Code Snippets Reference

## Copy-Paste Ready Code Examples

### 1. Core Toggle Functions

#### Toggle Form (Accordion)
```javascript
/**
 * Toggle the booking form open/closed
 * - Smooth collapse/expand animation with chevron rotation
 * - Called from: <div onclick="toggleBookingForm()">
 */
function toggleBookingForm() {
  const formContainer = document.getElementById('formContainer');
  const accordionIcon = document.querySelector('.accordion-icon i');
  
  // Toggle collapsed class to trigger CSS animation
  formContainer.classList.toggle('collapsed');
  accordionIcon.classList.toggle('collapsed');
}
```

#### Toggle Time Adjuster (Show/Hide)
```javascript
/**
 * Show/hide manual time adjuster controls
 * - Appears when user clicks time input or icon
 * - Disappears when user clicks outside
 * - Called from: click events on time input
 */
function toggleTimeAdjuster() {
  const timeAdjusters = document.getElementById('timeAdjusters');
  
  // Toggle between 'none' and 'flex'
  timeAdjusters.style.display = 
    timeAdjusters.style.display === 'none' ? 'flex' : 'none';
}
```

#### Hide Time Adjuster on Outside Click
```javascript
/**
 * Hide time adjuster when clicking outside the time input section
 * - Smart detection: only hides if click is truly outside
 * - Preserves functionality: clicking within stays open
 * - Called from: global document click listener
 */
function hideTimeAdjuster(e) {
  const timeInputWrapper = document.querySelector('.time-input-wrapper');
  const timeAdjusters = document.getElementById('timeAdjusters');
  
  // Only hide if click is outside the entire time input section
  if (timeInputWrapper && !timeInputWrapper.contains(e.target)) {
    timeAdjusters.style.display = 'none';
  }
}
```

---

### 2. Event Listener Setup

#### Complete Event Listener Configuration
```javascript
function setupEventListeners() {
  // Existing listeners...
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', handleFormSubmit);
  }

  if (useWhatsAppCheckbox) {
    useWhatsAppCheckbox.addEventListener('change', toggleWhatsAppField);
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }

  // ===== TIME PICKER LISTENERS (NEW) =====
  // Get the time input and icon elements
  const preferredTimeInput = document.getElementById('preferredTime');
  const timeInputIcon = document.querySelector('.time-input-wrapper .fa-clock');
  
  // Show time adjuster when clicking time input
  if (preferredTimeInput) {
    preferredTimeInput.addEventListener('click', toggleTimeAdjuster);
    preferredTimeInput.addEventListener('focus', toggleTimeAdjuster);
  }
  
  // Show time adjuster when clicking clock icon
  if (timeInputIcon) {
    timeInputIcon.addEventListener('click', toggleTimeAdjuster);
  }
  
  // Hide time adjuster when clicking outside
  // This is a global listener, only needs to be added once
  document.addEventListener('click', hideTimeAdjuster);
}
```

---

### 3. HTML Structure Snippets

#### Accordion Header
```html
<!-- Accordion Header (Always Visible, Clickable) -->
<div class="card-header accordion-header" 
     id="formAccordionHeader" 
     onclick="toggleBookingForm()" 
     style="cursor: pointer;">
  
  <!-- Logo -->
  <div class="header-icon">
    <img src="https://storage.googleapis.com/property-media/homescarealtors.acolead.com/logo/WhatsApp_Image_2025-06-14_at_1.15.31_PM-removebg-preview.png" 
         alt="KD Asset Builder" 
         class="kd-logo">
  </div>
  
  <!-- Header Text -->
  <div class="header-text">
    <h2>Book a Visit</h2>
    <p>Fill in your details to schedule a property visit</p>
  </div>
  
  <!-- Chevron Icon (Rotates on Toggle) -->
  <div class="accordion-icon collapsed">
    <i class="fas fa-chevron-down"></i>
  </div>
</div>
```

#### Form Container (Collapsible Wrapper)
```html
<!-- Form Container - Starts COLLAPSED, contains all form fields -->
<div class="form-container collapsed" id="formContainer">
  <form id="appointmentForm" class="booking-form">
    
    <!-- All form fields go here -->
    
  </form>
</div>
```

#### Time Picker Section (Hidden by Default)
```html
<!-- Time Input Section -->
<div class="time-input-wrapper">
  
  <!-- Time Input Field (Always Visible) -->
  <div class="input-group">
    <i class="fas fa-clock"></i>
    <input type="time" 
           id="preferredTime" 
           name="preferredTime" 
           required 
           onclick="toggleTimeAdjuster()">
  </div>
  
  <!-- Manual Time Adjusters (Hidden by Default, Shows on Click) -->
  <div class="time-adjusters" id="timeAdjusters" style="display: none;">
    
    <!-- Hours Adjuster -->
    <div class="time-adjuster">
      <label>Hours</label>
      <div class="adjuster-controls">
        <!-- Decrease Hour Button -->
        <button type="button" 
                class="adjuster-btn minus" 
                onclick="adjustTime('hour', -1)">
          <i class="fas fa-minus"></i>
        </button>
        
        <!-- Hour Display -->
        <span id="hourDisplay" class="time-display">10</span>
        
        <!-- Increase Hour Button -->
        <button type="button" 
                class="adjuster-btn plus" 
                onclick="adjustTime('hour', 1)">
          <i class="fas fa-plus"></i>
        </button>
      </div>
    </div>
    
    <!-- Minutes Adjuster (Similar structure) -->
    <div class="time-adjuster">
      <label>Minutes</label>
      <div class="adjuster-controls">
        <button type="button" 
                class="adjuster-btn minus" 
                onclick="adjustTime('minute', -1)">
          <i class="fas fa-minus"></i>
        </button>
        <span id="minuteDisplay" class="time-display">00</span>
        <button type="button" 
                class="adjuster-btn plus" 
                onclick="adjustTime('minute', 1)">
          <i class="fas fa-plus"></i>
        </button>
      </div>
    </div>
    
  </div>
</div>
```

---

### 4. CSS Snippets

#### Accordion Header Styles
```css
/* Accordion header - clickable and interactive */
.accordion-header {
  cursor: pointer;
  transition: all 0.3s ease;
  justify-content: space-between;
  position: relative;
  margin-bottom: 16px;
  padding-bottom: 16px;
}

/* Hover effect for better UX */
.accordion-header:hover {
  opacity: 0.8;
}

/* Chevron icon container */
.accordion-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
  font-size: 18px;
  transition: transform 0.4s ease;
  flex-shrink: 0;
}

/* Chevron rotates 180° when collapsed */
.accordion-icon.collapsed {
  transform: rotate(-180deg);
}

/* Flexible header text */
.header-text {
  flex: 1;
  min-width: 0;
}
```

#### Form Container Collapse Animation
```css
/* Form container with smooth transition */
.form-container {
  max-height: 2000px;
  overflow: hidden;
  transition: max-height 0.4s ease, 
              margin-bottom 0.4s ease, 
              opacity 0.4s ease;
  margin-bottom: 0;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 16px;
  opacity: 1;
}

/* Collapsed state - form is hidden */
.form-container.collapsed {
  max-height: 0;
  margin-bottom: 0;
  opacity: 0;
  pointer-events: none;  /* Prevents interaction with hidden content */
  border-bottom: none;
  padding-bottom: 0;
}
```

#### Time Adjuster Animations
```css
/* Time adjusters container */
.time-adjusters {
  display: flex;
  gap: 20px;
  animation: slideDown 0.3s ease forwards;
  background: var(--bg-card);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Slide down animation when showing */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 500px;
  }
}

/* Slide up animation when hiding */
@keyframes slideUp {
  from {
    opacity: 1;
    transform: translateY(0);
    max-height: 500px;
  }
  to {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
}

/* Time adjuster group */
.time-adjuster {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Label for adjuster */
.time-adjuster label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Controls container */
.adjuster-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.adjuster-controls:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(212, 168, 75, 0.1);
}

/* Adjustment buttons */
.adjuster-btn {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--primary), #b8942f);
  border: none;
  border-radius: 6px;
  color: #000;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  font-weight: 600;
}

.adjuster-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(212, 168, 75, 0.3);
}

.adjuster-btn:active {
  transform: scale(0.95);
}

/* Time display text */
.time-display {
  min-width: 32px;
  text-align: center;
  font-weight: 600;
  font-size: 16px;
  color: var(--text-primary);
}
```

---

### 5. Integration Checklist

#### Step-by-Step Integration
```javascript
// 1. Add the three toggle functions to booking.js
✅ Copy toggleBookingForm() function
✅ Copy toggleTimeAdjuster() function
✅ Copy hideTimeAdjuster() function

// 2. Update setupEventListeners() function
✅ Add time input click listener
✅ Add time input focus listener
✅ Add icon click listener
✅ Add global document click listener

// 3. Update HTML structure in index.html
✅ Update accordion header markup
✅ Wrap form in collapsible container
✅ Add collapsed class to form container
✅ Add collapsed class to accordion icon
✅ Add style="display: none" to time-adjusters

// 4. Update CSS in booking.css
✅ Add accordion header styles
✅ Add form container animation styles
✅ Add time adjuster animation styles
✅ Add keyframes for slideDown/slideUp

// 5. Test functionality
✅ Test form toggle on click
✅ Test time adjuster visibility
✅ Test outside click behavior
✅ Test on mobile and desktop
✅ Test animation smoothness
```

---

### 6. Debugging Code Snippets

#### Debug Form Toggle
```javascript
// Add this to console while testing
function debugFormToggle() {
  const formContainer = document.getElementById('formContainer');
  const icon = document.querySelector('.accordion-icon i');
  
  console.log('Form collapsed?', formContainer.classList.contains('collapsed'));
  console.log('Icon rotated?', icon.classList.contains('collapsed'));
  console.log('Form max-height:', window.getComputedStyle(formContainer).maxHeight);
  console.log('Form opacity:', window.getComputedStyle(formContainer).opacity);
}

// Call in console: debugFormToggle()
```

#### Debug Time Adjuster
```javascript
// Add this to console while testing
function debugTimeAdjuster() {
  const adjusters = document.getElementById('timeAdjusters');
  
  console.log('Time adjuster display:', adjusters.style.display);
  console.log('Is visible?', adjusters.style.display !== 'none');
  console.log('Current hour:', currentHour);
  console.log('Current minute:', currentMinute);
  console.log('Time input value:', document.getElementById('preferredTime').value);
}

// Call in console: debugTimeAdjuster()
```

#### Debug Event Listeners
```javascript
// Verify all listeners are attached
function debugEventListeners() {
  const timeInput = document.getElementById('preferredTime');
  const icon = document.querySelector('.time-input-wrapper .fa-clock');
  
  console.log('Time input listeners:', getEventListeners(timeInput));
  console.log('Icon listeners:', getEventListeners(icon));
  console.log('Document listeners:', getEventListeners(document));
}

// Note: getEventListeners() only works in Chrome DevTools console
```

---

### 7. Performance Monitoring

#### Check Animation FPS
```javascript
// Run this to verify smooth 60fps animations
let lastTime = performance.now();
let frameCount = 0;
let fps = 0;

function checkFPS() {
  const currentTime = performance.now();
  const deltaTime = currentTime - lastTime;
  
  frameCount++;
  
  if (deltaTime >= 1000) {
    fps = frameCount;
    console.log(`FPS: ${fps}`);
    frameCount = 0;
    lastTime = currentTime;
  }
  
  requestAnimationFrame(checkFPS);
}

checkFPS();
// Toggle form while monitoring - should see 60fps or close
```

#### Memory Usage Monitor
```javascript
// Check for memory leaks
if (performance.memory) {
  function checkMemory() {
    const used = performance.memory.usedJSHeapSize / 1048576;
    const total = performance.memory.totalJSHeapSize / 1048576;
    
    console.log(`Memory: ${used.toFixed(2)}MB / ${total.toFixed(2)}MB`);
  }
  
  // Check initial
  checkMemory();
  
  // Toggle form 100 times
  for (let i = 0; i < 100; i++) {
    toggleBookingForm();
    toggleBookingForm();
  }
  
  // Check after - should not increase significantly
  checkMemory();
}
```

---

### 8. Browser Compatibility Testing

#### Test in Different Browsers
```javascript
// Get browser info for testing
function getBrowserInfo() {
  const ua = navigator.userAgent;
  
  let browser = 'Unknown';
  if (ua.indexOf('Chrome') > -1) browser = 'Chrome';
  else if (ua.indexOf('Firefox') > -1) browser = 'Firefox';
  else if (ua.indexOf('Safari') > -1) browser = 'Safari';
  else if (ua.indexOf('Edge') > -1) browser = 'Edge';
  
  console.log(`Browser: ${browser}`);
  console.log(`User Agent: ${ua}`);
  
  return browser;
}

// Call: getBrowserInfo()
```

#### Test CSS Animation Support
```javascript
// Verify CSS animation support
function testAnimationSupport() {
  const el = document.createElement('div');
  const animation = {
    'animation': 'slideDown 0.3s ease',
    'WebkitAnimation': 'slideDown 0.3s ease',
    'MozAnimation': 'slideDown 0.3s ease',
    'OAnimation': 'slideDown 0.3s ease'
  };
  
  for (let prop in animation) {
    if (el.style[prop] !== undefined) {
      console.log(`✅ Animation supported: ${prop}`);
      return true;
    }
  }
  
  console.log('❌ Animation not supported');
  return false;
}

// Call: testAnimationSupport()
```

---

### 9. Mobile Testing Snippets

#### Simulate Mobile Touch
```javascript
// Simulate touch event
function simulateTouchClick(elementId) {
  const element = document.getElementById(elementId);
  
  const touchEvent = new TouchEvent('click', {
    bubbles: true,
    cancelable: true,
    touches: [{ clientX: 0, clientY: 0 }]
  });
  
  element.dispatchEvent(touchEvent);
}

// Use: simulateTouchClick('formAccordionHeader')
```

#### Test Responsive Behavior
```javascript
// Check if running on mobile
function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

console.log('Is mobile?', isMobile());

// Get viewport size
function getViewport() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    isMobile: isMobile()
  };
}

console.log('Viewport:', getViewport());
```

---

**Last Updated:** December 14, 2025
**Total Code Snippets:** 9 categories
**Status:** Ready for copy-paste
