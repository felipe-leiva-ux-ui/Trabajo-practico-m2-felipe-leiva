# Alke Wallet - AI Agent Coding Guidelines

## Project Overview
**Alke Wallet** is a client-side banking web application (jQuery + Bootstrap) featuring user authentication, balance management, contacts, and fund transfers. Data persists via `localStorage`; no backend is involved.

## Architecture & Data Flow

### Pages & Responsibilities
- **index.html**: Login/Registration page. Uses `login.js` for form validation and credential management.
- **menu.html**: Dashboard showing account balance and navigation buttons to deposit, send money, or view transactions.
- **deposit.html**: Form to add funds to the balance.
- **sendmoney.html**: Contact management and fund transfers with confirmation modal.
- **transactions.html**: Displays all transaction history with filtering by type.

### State Management Pattern
All app state is stored in `localStorage`:
- `balance`: Float representing current account balance (e.g., `"5000.50"`)
- `users`: JSON object mapping email → password for registered users (e.g., `{"user@email.com": "password123"}`)
- `transactions`: Array of transaction objects with properties: `contact`, `amount`, `date`, `type` (e.g., `[{contact: "John", amount: 1000, date: "17/01/2026 10:30", type: "transferencia"}]`)

Default test user: `felipeleiva@correo.com` / `123456`

### Critical Data Patterns
- **Number formatting**: Use `.toLocaleString('es-CL')` for display; remove punctuation with `.replace(/\./g, "")` before calculations.
- **Form validation**: Check for empty/invalid input before processing (email format, RUT format `XX.XXX.XXX-X`).
- **Form submission**: Always `preventDefault()` to avoid page reload; manually manage redirects with `setTimeout()`.

## Key Implementation Patterns

### jQuery Selectors & DOM Manipulation
- All interaction uses jQuery (e.g., `$('form').on('submit', ...)`).
- Use `.prop()` for attribute changes (`disabled`, `checked`); `.attr()` for HTML attributes.
- Event delegation for dynamic elements: `.off('click').on('click', ...)` to prevent duplicate handlers.

### Alert Display
Standardized alert function across all pages:
```javascript
function showAlert(message, type) {  // type: 'success', 'danger', 'info'
  const $alertContainer = $('<div></div>');
  $alertContainer.html(`<div class="alert alert-${type} alert-dismissible fade show mt-3">${message}...</div>`);
}
```

### Form Field Validation
- **Deposits/Transfers**: Strip non-digits, validate positive amounts.
- **Login/Register**: Require non-empty email & password; check against `users` object in localStorage.
- **Contact creation** (sendmoney.js): Validate RUT format with regex `/^\d{1,2}\.\d{3}\.\d{3}-[0-9kK]$/`.

### Modal Management
- Use Bootstrap modals for confirmations (e.g., `$('#confirmModal').modal('show')`).
- Dynamically populate modal content before displaying: `$('#confirmMessage').html(...)`.
- Clear dynamic event handlers with `.off()` before rebinding in modals.

## File-Specific Conventions

### login.js
- **Dual form pattern**: Hidden register form toggles visibility; both use same alert container.
- **Button enable/disable**: Listen to `input` events on email/password fields; disable submit until both are filled.

### deposit.js
- **Format input live**: On input event, remove non-digits and apply locale formatting.
- **Post-deposit**: Show success alert, redirect to menu after 2 seconds.

### sendmoney.js (Most Complex)
- **Contact selection**: Remove previous `.selected-contact` class before marking new selection.
- **Search filtering**: Filter `.list-group-item` elements by comparing text in `<h5>` (name) and `<p>` (alias/RUT).
- **Transaction tracking**: Store with `type` field (currently unused in capture but prepared for filtering).
- **Balance deduction**: Subtract amount from balance AND add transaction record when confirmed.

### transactions.js
- **Type mapping**: `'compra'` → 'Compra', `'deposito'` → 'Depósito', `'transferencia'` → 'Transferencia recibida'.
- **Reverse-order display**: Use `.unshift()` when adding transactions so newest appears first.

## Common Pitfalls & Solutions
1. **Duplicate event handlers**: Always use `.off()` before `.on()` for dynamic elements.
2. **Number parsing**: Remember to `.replace(/\./g, "")` before `parseFloat()` due to locale formatting.
3. **Modal closure timing**: Close modals AFTER state updates to prevent race conditions.
4. **localStorage sync**: Always re-read `localStorage` before operations; don't cache values across operations that modify state.

## Development Tips
- Use Browser DevTools console to inspect `localStorage.getItem('balance')`, `localStorage.getItem('users')`, etc.
- Test login with both default credentials and newly registered users.
- Contact form submission should dynamically add items to the contact list without page reload.
- Bootstrap classes for styling: leverage `.btn-primary`, `.alert-*`, `.list-group-item`, `.card`, `.shadow-sm`.
