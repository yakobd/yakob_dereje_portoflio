// Shared by the contact form (client) and /api/contact (server).

import { findCountry } from "@/lib/data/country-codes";

export type ContactInput = {
  name: string;
  email: string;
  /** ISO 3166-1 alpha-2 code of the selected country calling code, e.g. "ET". */
  country: string;
  /** The phone number without the country code. */
  phone: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const limits = {
  name: 100,
  email: 254,
  phone: 30,
  phoneDigitsMin: 6,
  // E.164 caps a full number, country code included, at 15 digits.
  phoneDigitsMaxTotal: 15,
  messageMin: 10,
  messageMax: 5000,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Digits with optional spaces, dots, dashes and parentheses.
const phonePattern = /^[\d\s().-]+$/;

const digitCount = (text: string) => text.replace(/\D/g, "").length;

/** The full number as it appears in the email, e.g. "+251 91 123 4567". */
export function formatPhone(country: string, phone: string) {
  const dial = findCountry(country)?.dial ?? "";
  return `${dial} ${phone.trim()}`.trim();
}

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();
  const country = findCountry(input.country);

  if (!name) errors.name = "Please enter your name.";
  else if (name.length > limits.name)
    errors.name = `Please keep your name under ${limits.name} characters.`;

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > limits.email || !emailPattern.test(email))
    errors.email = "Please enter a valid email address.";

  // Country code problems are shown under the phone number, next to the picker.
  if (!country) errors.phone = "Please choose a country code.";
  else if (!phone) errors.phone = "Please enter your phone number.";
  else if (phone.startsWith("+"))
    errors.phone =
      "Please enter the number without the country code. Choose the code from the list.";
  else if (
    phone.length > limits.phone ||
    !phonePattern.test(phone) ||
    digitCount(phone) < limits.phoneDigitsMin ||
    digitCount(country.dial) + digitCount(phone) > limits.phoneDigitsMaxTotal
  )
    errors.phone = "Please enter a valid phone number.";

  if (!message) errors.message = "Please enter a message.";
  else if (message.length < limits.messageMin)
    errors.message = `Please write at least ${limits.messageMin} characters.`;
  else if (message.length > limits.messageMax)
    errors.message = `Please keep your message under ${limits.messageMax} characters.`;

  return errors;
}
