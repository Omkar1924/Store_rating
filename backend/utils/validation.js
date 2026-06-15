const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  // Simple yet standard regex for email validation
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  if (!password || typeof password !== 'string') return false;
  // Length 8 to 16
  if (password.length < 8 || password.length > 16) return false;
  // At least one uppercase letter
  if (!/[A-Z]/.test(password)) return false;
  // At least one special character
  // Special characters: ~!@#$%^&*()_+`{}|[]\:";'<>?,./ or similar
  const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':",\\|.<>\/?~`]/;
  if (!specialCharRegex.test(password)) return false;
  return true;
};

const validateUserOrStore = (data) => {
  const errors = {};

  // Validate Name (min 20, max 60)
  if (!data.name || typeof data.name !== 'string') {
    errors.name = 'Name is required';
  } else if (data.name.trim().length < 5 || data.name.trim().length > 60) {
    errors.name = 'Name must be between 5 and 60 characters';
  }

  // Validate Email
  if (!data.email || typeof data.email !== 'string') {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email.trim())) {
    errors.email = 'Please provide a valid email address';
  }

  // Validate Address (max 400)
  if (data.address === undefined || data.address === null) {
    errors.address = 'Address is required';
  } else if (typeof data.address !== 'string') {
    errors.address = 'Address must be a string';
  } else if (data.address.trim().length > 400) {
    errors.address = 'Address must not exceed 400 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateUserOrStore,
};
