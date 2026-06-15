export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 16) return false;
  if (!/[A-Z]/.test(password)) return false;
  const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':",\\|.<>\/?~`]/;
  if (!specialCharRegex.test(password)) return false;
  return true;
};

export const validateFormFields = (data) => {
  const errors = {};

  if (!data.name || typeof data.name !== 'string') {
    errors.name = 'Name is required';
  } else if (data.name.trim().length < 5 || data.name.trim().length > 60) {
    errors.name = 'Name must be between 5 and 60 characters';
  }

  if (!data.email || typeof data.email !== 'string') {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email.trim())) {
    errors.email = 'Please provide a valid email address';
  }

  if (data.address === undefined || data.address === null) {
    errors.address = 'Address is required';
  } else if (typeof data.address !== 'string') {
    errors.address = 'Address must be a string';
  } else if (data.address.trim().length > 400) {
    errors.address = 'Address must not exceed 400 characters';
  }

  return errors;
};
