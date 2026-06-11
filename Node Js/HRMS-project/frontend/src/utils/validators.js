export const isEmailValid = (email) => email.includes("@");

export const passwordStrength = (password) => password.length >= 6;
