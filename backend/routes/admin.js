const express = require('express');
const router = express.Router();

// ===== SECURITY MIDDLEWARE =====
// Input validation helper
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>]/g, '').trim();
};

// Validate MongoDB ObjectId format (for appointment IDs)
const isValidId = (id) => {
  return /^[a-zA-Z0-9_-]{10,}$/.test(id);
};

// ===== ADMIN ROUTES =====
router.get('/stats', (req, res) => {
  try {
    const { readDB } = req.app.locals;
    const db = readDB();
    const appointments = db.appointments;
    
    const total = appointments.length;
    const pending = appointments.filter(a => a.status === 'Pending').length;
    const confirmed = appointments.filter(a => a.status === 'Confirmed').length;
    const completed = appointments.filter(a => a.status === 'Completed').length;
    const cancelled = appointments.filter(a => a.status === 'Cancelled').length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayAppointments = appointments.filter(a => {
      const appointmentDate = new Date(a.preferredDate);
      appointmentDate.setHours(0, 0, 0, 0);
      return appointmentDate.getTime() === today.getTime();
    }).length;
    
    res.json({
      success: true,
      data: {
        total,
        pending,
        confirmed,
        completed,
        cancelled,
        todayAppointments
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message
    });
  }
});

// Update appointment status
router.patch('/appointments/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    const { readDB, writeDB } = req.app.locals;
    
    // ===== SECURITY VALIDATION =====
    // Validate ID format (prevent injection)
    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID'
      });
    }
    
    // Validate status (whitelist only allowed values)
    if (!['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }
    
    const db = readDB();
    const index = db.appointments.findIndex(a => a._id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    db.appointments[index].status = sanitizeInput(status);
    db.appointments[index].updatedAt = new Date().toISOString();
    writeDB(db);
    
    res.json({
      success: true,
      message: 'Status updated successfully',
      data: db.appointments[index]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating status',
      error: error.message
    });
  }
});

// Search appointments
router.get('/search', (req, res) => {
  try {
    const { query, status, dateFrom, dateTo } = req.query;
    const { readDB } = req.app.locals;
    const db = readDB();
    
    let appointments = [...db.appointments];
    
    if (query) {
      const searchQuery = query.toLowerCase();
      appointments = appointments.filter(a => 
        a.fullName?.toLowerCase().includes(searchQuery) ||
        a.contactNumber?.includes(searchQuery) ||
        a.email?.toLowerCase().includes(searchQuery) ||
        a.propertyCode?.toLowerCase().includes(searchQuery)
      );
    }
    
    if (status) {
      appointments = appointments.filter(a => a.status === status);
    }
    
    if (dateFrom) {
      appointments = appointments.filter(a => 
        new Date(a.preferredDate) >= new Date(dateFrom)
      );
    }
    
    if (dateTo) {
      appointments = appointments.filter(a => 
        new Date(a.preferredDate) <= new Date(dateTo)
      );
    }
    
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching appointments',
      error: error.message
    });
  }
});

module.exports = router;
