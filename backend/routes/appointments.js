const express = require('express');
const router = express.Router();

// ===== SECURITY HELPERS =====
const sanitizeInput = (obj) => {
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      // Remove dangerous characters
      sanitized[key] = value.replace(/[<>\"\'%;()&+]/g, '').trim();
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      sanitized[key] = value;
    } else {
      sanitized[key] = String(value).replace(/[<>\"\'%;()&+]/g, '').trim();
    }
  }
  return sanitized;
};

// Validate required fields
const validateAppointment = (data) => {
  const required = ['fullName', 'contactNumber', 'preferredDate', 'preferredTime'];
  for (const field of required) {
    if (!data[field]) {
      return { valid: false, message: `Missing required field: ${field}` };
    }
  }
  
  // Validate phone number (only digits and + allowed)
  if (!/^\d{10,}$/.test(data.contactNumber.replace(/[+\s-]/g, ''))) {
    return { valid: false, message: 'Invalid phone number' };
  }
  
  // Validate email format if provided
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  
  return { valid: true };
};

// ===== CREATE APPOINTMENT =====
router.post('/', (req, res) => {
  try {
    console.log('📝 POST /appointments - Received request');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const appointmentData = req.body;
    
    // ===== SECURITY VALIDATION =====
    const validation = validateAppointment(appointmentData);
    if (!validation.valid) {
      console.log('❌ Validation failed:', validation.message);
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }
    
    const { readDB, writeDB } = req.app.locals;
    const db = readDB();
    
    // Sanitize input to prevent injection attacks
    const sanitizedData = sanitizeInput(appointmentData);
    const newId = ++db.lastId;
    
    const newAppointment = {
      _id: newId.toString(),
      ...sanitizedData,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.appointments.push(newAppointment);
    writeDB(db);
    
    console.log('✅ Appointment saved successfully:', newAppointment._id);
    console.log('📊 Total appointments:', db.appointments.length);
    
    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      data: newAppointment
    });
  } catch (error) {
    console.error('❌ Error booking appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error booking appointment: ' + error.message
    });
  }
});

// Get all appointments
router.get('/', (req, res) => {
  try {
    const { readDB } = req.app.locals;
    const db = readDB();
    
    const appointments = db.appointments.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
    
    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching appointments',
      error: error.message
    });
  }
});

// Get single appointment
router.get('/:id', (req, res) => {
  try {
    const { readDB } = req.app.locals;
    const db = readDB();
    
    const appointment = db.appointments.find(a => a._id === req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.json({
      success: true,
      data: appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching appointment',
      error: error.message
    });
  }
});

// Update appointment
router.put('/:id', (req, res) => {
  try {
    const { readDB, writeDB } = req.app.locals;
    const db = readDB();
    
    const index = db.appointments.findIndex(a => a._id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    db.appointments[index] = {
      ...db.appointments[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    
    writeDB(db);
    
    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: db.appointments[index]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating appointment',
      error: error.message
    });
  }
});

// Delete appointment
router.delete('/:id', (req, res) => {
  try {
    const { readDB, writeDB } = req.app.locals;
    const db = readDB();
    
    const index = db.appointments.findIndex(a => a._id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    db.appointments.splice(index, 1);
    writeDB(db);
    
    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting appointment',
      error: error.message
    });
  }
});

module.exports = router;
