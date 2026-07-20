document.addEventListener('DOMContentLoaded', function () {
  var contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  var messageDiv = document.createElement('div');
  messageDiv.className = 'message';
  messageDiv.setAttribute('aria-live', 'polite');
  contactForm.parentNode.insertBefore(messageDiv, contactForm.nextSibling);

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var formData = new FormData(contactForm);
    var data = {};
    formData.forEach(function (value, key) {
      data[key] = value;
    });

    var errors = [];

    if (!data.name || data.name.trim().length < 2) {
      errors.push('Please enter a valid name (at least 2 characters).');
    }

    if (!data.email || !isValidEmail(data.email)) {
      errors.push('Please enter a valid email address.');
    }

    if (data.phone && !isValidPhone(data.phone)) {
      errors.push('Please enter a valid phone number.');
    }

    if (!data.message || data.message.trim().length < 10) {
      errors.push('Please enter a message (at least 10 characters).');
    }

    if (errors.length > 0) {
      messageDiv.textContent = errors.join(' ');
      messageDiv.style.color = '#c2410c';
      return;
    }

    var submitBtn = contactForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    messageDiv.textContent = 'Sending your message...';
    messageDiv.style.color = '#1c8b4c';

    fetch('https://formspree.io/f/xjgqrodd', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
      .then(function (response) {
        if (response.ok) {
          contactForm.reset();
          messageDiv.textContent = 'Message sent successfully! We\'ll get back to you soon.';
          messageDiv.style.color = '#1c8b4c';
        } else {
          return response.json().then(function (err) { throw err; });
        }
      })
      .catch(function () {
        messageDiv.textContent = 'Something went wrong. Please try again or contact us on WhatsApp.';
        messageDiv.style.color = '#c2410c';
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message';
        }
      });
  });

  function isValidEmail(email) {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function isValidPhone(phone) {
    var phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }
});
