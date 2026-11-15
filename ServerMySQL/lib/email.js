const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Client input may be missing or not a string; one stored form (trimmed, lowercase) keeps lookups consistent
const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

const isValidEmail = (email) => EMAIL_PATTERN.test(email);

module.exports = { normalizeEmail, isValidEmail };
