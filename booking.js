document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('bookingForm');
  const popup = document.getElementById('successPopup');
  const closePopup = document.getElementById('closePopup');
  const msg = document.getElementById('bookingMessage');
  const dateInput = document.getElementById('bookingDate');
  const timeSlot = document.getElementById('timeSlot');
  if (!form) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dateInput) {
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    dateInput.min = y + '-' + m + '-' + d;
  }

  function setSlots() {
    if (!timeSlot) return;
    const slots = [
      '9:00 AM - 10:00 AM',
      '10:00 AM - 11:00 AM',
      '11:00 AM - 12:00 PM',
      '12:00 PM - 1:00 PM',
      '1:00 PM - 2:00 PM',
      '2:00 PM - 3:00 PM',
      '3:00 PM - 4:00 PM',
      '4:00 PM - 5:00 PM',
      '5:00 PM - 6:00 PM',
      '6:00 PM - 7:00 PM',
      '7:00 PM - 8:00 PM',
      '8:00 PM - 9:00 PM',
      '9:00 PM - 10:00 PM'
    ];
    timeSlot.innerHTML = '<option value="">Select Time Slot</option>';
    slots.forEach(function (slot) {
      var opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = slot;
      timeSlot.appendChild(opt);
    });
  }

  if (dateInput) {
    dateInput.addEventListener('change', function () {
      var selected = new Date(this.value + 'T00:00:00');
      if (selected.getDay() === 0) {
        if (msg) {
          msg.textContent = 'Sunday bookings are not allowed.';
          msg.style.color = '#c2410c';
        }
        if (timeSlot) timeSlot.innerHTML = '<option value="">Closed on Sunday</option>';
        return;
      }
      setSlots();
      if (msg) msg.textContent = '';
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var fd = new FormData(form);
    var data = {};
    fd.forEach(function (value, key) {
      data[key] = value;
    });

    var required = ['ownerName', 'phoneNumber', 'email', 'petName', 'petType', 'petAge', 'petSize', 'bookingDate', 'timeSlot'];
    for (var i = 0; i < required.length; i++) {
      var key = required[i];
      if (!data[key] || String(data[key]).trim() === '') {
        msg.textContent = 'Please fill all required fields.';
        msg.style.color = '#c2410c';
        return;
      }
    }

    var selectedDate = new Date(data.bookingDate + 'T00:00:00');
    if (selectedDate.getDay() === 0) {
      msg.textContent = 'Sunday bookings are not allowed.';
      msg.style.color = '#c2410c';
      return;
    }

    if (selectedDate < today) {
      msg.textContent = 'Past dates are not allowed.';
      msg.style.color = '#c2410c';
      return;
    }

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    fetch('https://formspree.io/f/xqevbkep', {
      method: 'POST',
      body: fd,
      headers: { 'Accept': 'application/json' }
    })
      .then(function (response) {
        if (response.ok) {
          form.reset();
          if (timeSlot) timeSlot.innerHTML = '<option value="">Select date first</option>';
          if (msg) msg.textContent = '';
          if (popup) {
            popup.classList.add('show');
            popup.setAttribute('aria-hidden', 'false');
          }
        } else {
          return response.json().then(function (err) { throw err; });
        }
      })
      .catch(function () {
        msg.textContent = 'Something went wrong. Please try again or contact us on WhatsApp.';
        msg.style.color = '#c2410c';
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Booking';
        }
      });
  });

  if (closePopup) {
    closePopup.addEventListener('click', function () {
      if (popup) {
        popup.classList.remove('show');
        popup.setAttribute('aria-hidden', 'true');
      }
    });
  }
});
