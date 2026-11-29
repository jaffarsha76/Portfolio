const assert = require("node:assert/strict");
const test = require("node:test");
const { validateContactRequest } = require("../contact-validation");

test("valid contact requests are trimmed for storage", () => {
  const result = validateContactRequest({
    name: "  Asha  ",
    email: " asha@example.com ",
    subject: "  Opportunity ",
    message: "  Let's talk.  "
  });

  assert.deepEqual(result.fields, {});
  assert.deepEqual(result.values, {
    name: "Asha",
    email: "asha@example.com",
    subject: "Opportunity",
    message: "Let's talk."
  });
});

test("blank fields and invalid email are returned as field errors", () => {
  const result = validateContactRequest({
    name: " ",
    email: "not-an-email",
    subject: "",
    message: ""
  });

  assert.deepEqual(Object.keys(result.fields), ["name", "email", "subject", "message"]);
});

test("fields exceeding the API limits are rejected", () => {
  const result = validateContactRequest({
    name: "A".repeat(101),
    email: "asha@example.com",
    subject: "x".repeat(121),
    message: "x".repeat(3001)
  });

  assert.deepEqual(Object.keys(result.fields), ["name", "subject", "message"]);
});
