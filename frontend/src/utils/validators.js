export const validateRegisterForm = ({
  fullName,
  username,
  email,
  password,
  confirmPassword,
}) => {
  const errors = {};

  if (!fullName.trim() || fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  const normalizedUser = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(normalizedUser)) {
    errors.username = "3-24 chars: lowercase letters, numbers, underscores only.";
  }

  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password || password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
};

export const validateLoginForm = ({ identifier, password }) => {
  const errors = {};
  if (!identifier.trim()) {
    errors.identifier = "Email or username is required.";
  }
  if (!password) {
    errors.password = "Password is required.";
  }
  return errors;
};
