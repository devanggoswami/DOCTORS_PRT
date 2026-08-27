document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // State Management
  // ==========================================
  const bookingState = {
    step: 1,
    treatment: '',
    date: null, // Date object
    time: '',
    fullName: '',
    email: '',
    phone: '',
    notes: ''
  };

  // DOM Elements
  const steps = {
    1: document.getElementById('step1'),
    2: document.getElementById('step2'),
    3: document.getElementById('step3'),
    success: document.getElementById('stepSuccess')
  };

  const progressSteps = document.querySelectorAll('.progress-step');
  const progressLines = document.querySelectorAll('.progress-line');

  // ==========================================
  // Step Navigation Logic
  // ==========================================
  const navigateToStep = (targetStep) => {
    // Hide current step
    const currentStepEl = document.querySelector('.booking-step.active');
    if (currentStepEl) currentStepEl.classList.remove('active');

    // Show target step
    if (targetStep === 'success') {
      steps.success.classList.add('active');
    } else {
      steps[targetStep].classList.add('active');
    }

    // Scroll to top of booking main
    document.querySelector('.booking-container').scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Update Progress Bar UI
    if (targetStep !== 'success') {
      progressSteps.forEach(stepEl => {
        const stepNum = parseInt(stepEl.dataset.step);
        if (stepNum < targetStep) {
          stepEl.className = 'progress-step completed';
        } else if (stepNum === targetStep) {
          stepEl.className = 'progress-step active';
        } else {
          stepEl.className = 'progress-step';
        }
      });
      bookingState.step = targetStep;
    } else {
      // Success screen hides progress bar
      document.querySelector('.booking-progress-bar').style.display = 'none';
    }
  };

  // ==========================================
  // Step 1: Select Treatment
  // ==========================================
  const treatmentCards = document.querySelectorAll('.treatment-select-card');
  const btnGoToStep2 = document.getElementById('goToStep2');

  treatmentCards.forEach(card => {
    card.addEventListener('click', () => {
      // Remove selected class from others
      treatmentCards.forEach(c => c.classList.remove('selected'));
      
      // Select current card
      card.classList.add('selected');
      bookingState.treatment = card.dataset.value;
      
      // Enable next button
      btnGoToStep2.removeAttribute('disabled');
    });
  });

  btnGoToStep2.addEventListener('click', () => {
    if (bookingState.treatment) {
      navigateToStep(2);
      renderCalendar();
    }
  });

  // ==========================================
  // Step 2: Date & Time Picker
  // ==========================================
  const btnBackToStep1 = document.getElementById('backToStep1');
  const btnGoToStep3 = document.getElementById('goToStep3');
  const selectedDateDisplay = document.getElementById('selectedDateDisplay');
  
  let currentMonth = new Date().getMonth();
  let currentYear = new Date().getFullYear();

  btnBackToStep1.addEventListener('click', () => navigateToStep(1));

  // Calendar render function
  const renderCalendar = () => {
    const calendarDays = document.getElementById('calendarDays');
    const currentMonthYear = document.getElementById('currentMonthYear');
    
    calendarDays.innerHTML = '';
    
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    currentMonthYear.textContent = `${months[currentMonth]} ${currentYear}`;
    
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Previous month padding empty boxes
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'calendar-day empty';
      calendarDays.appendChild(emptyDiv);
    }
    
    const today = new Date();
    
    // Generate actual calendar days
    for (let day = 1; day <= lastDay; day++) {
      const dayButton = document.createElement('button');
      dayButton.className = 'calendar-day';
      dayButton.textContent = day;
      
      const checkDate = new Date(currentYear, currentMonth, day);
      
      // Disable past dates
      const isPast = checkDate.setHours(0,0,0,0) < today.setHours(0,0,0,0);
      
      // Disable Sundays (Day 0 is Sunday)
      const isSunday = checkDate.getDay() === 0;
      
      if (isPast || isSunday) {
        dayButton.classList.add('disabled');
        dayButton.setAttribute('disabled', 'true');
      } else {
        // Active selections
        if (bookingState.date && 
            bookingState.date.getDate() === day && 
            bookingState.date.getMonth() === currentMonth && 
            bookingState.date.getFullYear() === currentYear) {
          dayButton.classList.add('selected');
        }
        
        // Highlight today
        if (day === new Date().getDate() && 
            currentMonth === new Date().getMonth() && 
            currentYear === new Date().getFullYear()) {
          dayButton.classList.add('today');
        }
        
        dayButton.addEventListener('click', () => {
          // Deselect previous
          const prevSelected = calendarDays.querySelector('.calendar-day.selected');
          if (prevSelected) prevSelected.classList.remove('selected');
          
          dayButton.classList.add('selected');
          bookingState.date = new Date(currentYear, currentMonth, day);
          
          // Format & Display selected date
          const formatted = bookingState.date.toLocaleDateString('en-US', { 
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' 
          });
          selectedDateDisplay.textContent = formatted;

          // Enable slots and check slots validity
          enableTimeSlots();
        });
      }
      
      calendarDays.appendChild(dayButton);
    }
  };

  // Month navigation
  document.getElementById('prevMonth').addEventListener('click', () => {
    const today = new Date();
    if (currentYear > today.getFullYear() || (currentYear === today.getFullYear() && currentMonth > today.getMonth())) {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      renderCalendar();
    }
  });

  document.getElementById('nextMonth').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  // Time slot selection logic
  const timeSlots = document.querySelectorAll('.time-slot');
  
  const enableTimeSlots = () => {
    timeSlots.forEach(slot => {
      slot.classList.remove('disabled');
      slot.removeAttribute('disabled');
      
      // Randomly simulate a couple of booked slots for realism
      const randomBooked = Math.random() < 0.22;
      if (randomBooked) {
        slot.classList.add('disabled');
        slot.setAttribute('disabled', 'true');
      }
    });
  };

  // Initially disable slots until a date is chosen
  timeSlots.forEach(slot => {
    slot.classList.add('disabled');
    slot.setAttribute('disabled', 'true');
    
    slot.addEventListener('click', () => {
      if (!slot.classList.contains('disabled')) {
        timeSlots.forEach(s => s.classList.remove('selected'));
        slot.classList.add('selected');
        bookingState.time = slot.dataset.time;
        
        btnGoToStep3.removeAttribute('disabled');
      }
    });
  });

  btnGoToStep3.addEventListener('click', () => {
    if (bookingState.date && bookingState.time) {
      navigateToStep(3);
    }
  });

  // ==========================================
  // Step 3: Patient Info Form
  // ==========================================
  const btnBackToStep2 = document.getElementById('backToStep2');
  const btnSubmitBooking = document.getElementById('submitBooking');
  
  btnBackToStep2.addEventListener('click', () => navigateToStep(2));

  btnSubmitBooking.addEventListener('click', () => {
    const nameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('emailAddress');
    const phoneInput = document.getElementById('phoneNumber');
    const notesInput = document.getElementById('bookingNotes');

    if (nameInput.checkValidity() && emailInput.checkValidity() && phoneInput.checkValidity()) {
      bookingState.fullName = nameInput.value.trim();
      bookingState.email = emailInput.value.trim();
      bookingState.phone = phoneInput.value.trim();
      bookingState.notes = notesInput.value.trim();

      // Show Success screen and summarize details
      document.getElementById('summaryTreatment').textContent = bookingState.treatment;
      document.getElementById('summaryDate').textContent = bookingState.date.toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      });
      document.getElementById('summaryTime').textContent = bookingState.time;

      navigateToStep('success');
    } else {
      // Trigger browser default validation popups
      document.getElementById('bookingForm').reportValidity();
    }
  });

  // ==========================================
  // Custom 3D Tooth Cursor System (Lock DT1 style)
  // ==========================================
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth <= 1024;

  if (!isTouchDevice) {
    const toothCursor = document.createElement('div');
    toothCursor.className = 'single-tooth-cursor';
    toothCursor.innerHTML = `<img src="assets/tooth_cursor.png" alt="3D Tooth Cursor">`;
    document.body.appendChild(toothCursor);

    window.addEventListener('mousemove', (e) => {
      toothCursor.style.transform = `translate3d(${e.clientX - 16}px, ${e.clientY - 16}px, 0)`;
      toothCursor.classList.add('visible');
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      toothCursor.classList.remove('visible');
    });

    document.addEventListener('mouseover', (e) => {
      const hoverSelector = 'a, button, input, textarea, select, label, .treatment-select-card';
      if (e.target.closest(hoverSelector)) {
        toothCursor.classList.add('hover');
      }
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      const hoverSelector = 'a, button, input, textarea, select, label, .treatment-select-card';
      if (e.target.closest(hoverSelector)) {
        toothCursor.classList.remove('hover');
      }
    }, { passive: true });
  }

});
