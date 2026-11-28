// data.js
// The HARDCODED starter data. Every transaction and budget is an object
// (Lesson 1: an object has properties like description and amount).
// The context loads these into state on the very first launch. After that,
// everything you add, edit or delete is saved on the phone (see storage.js).

export const starterCategories = [
  'Food',
  'Transportation',
  'Education',
  'Bills',
  'Entertainment',
  'Shopping',
  'Health',
  'Other',
];

// A new install starts with no transactions or budgets.
export const starterTransactions = [];

export const starterBudgets = [];

// Payment methods the user can pick in the transaction form (optional field).
export const paymentMethods = ['Cash', 'GCash', 'Maya', 'Card', 'Bank transfer', 'Other'];
