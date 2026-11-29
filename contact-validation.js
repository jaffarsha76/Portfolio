const FIELD_LIMITS = {
  name: 100,
  email: 254,
  subject: 120,
  message: 3000
};

function validateContactRequest(body) {
  const fields = {};
  const values = {};
  const request = body && typeof body === "object" && !Array.isArray(body) ? body : {};

  for (const [field, maxLength] of Object.entries(FIELD_LIMITS)) {
    const rawValue = typeof request[field] === "string" ? request[field] : "";
    const value = rawValue.trim();

    if (!value) {
      fields[field] = "must not be blank";
      continue;
    }

    if (rawValue.length > maxLength) {
      fields[field] = `must be at most ${maxLength} characters`;
      continue;
    }

    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      fields[field] = "must be a valid email address";
      continue;
    }

    values[field] = value;
  }

  return { fields, values };
}

module.exports = { validateContactRequest };
