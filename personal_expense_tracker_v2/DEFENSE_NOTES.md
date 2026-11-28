# Defense notes (data flow per screen)

Use these to find the code fast during the presentation.

## 1. App start -> data appears (LOAD)
1. `index.js` -> `App.js` renders `<ExpenseProvider>`.
2. `ExpenseContext.js` -> **Effect 1** (`useEffect(..., [])`) runs once on mount and calls `loadData()` (`storage.js`).
3. `storage.js` -> `AsyncStorage.getItem` returns TEXT -> `JSON.parse` -> object.
4. The effect calls `setTransactions / setBudgets / setCategories`, then `setLoaded(true)`.
5. `App.js` `Root` shows a spinner while `loaded` is false, then the navigator.

Q: Why a `loaded` flag? Reading storage is async (takes time). Without it the app would flash empty data, and the save effect could overwrite saved data with the empty starter data.

## 2. Add a transaction (the full round trip)
`TransactionsScreen` "+" -> `navigate('TransactionForm')` -> user fills inputs (`useState` per input)
-> Save -> `handleSave` validates -> `onSave(...)` = `saveTransaction` from context
-> `setTransactions(newList)` -> every screen using `useExpenses()` re-renders
-> **Effect 2** sees `transactions` changed -> `saveData(...)` -> `AsyncStorage.setItem(JSON.stringify(...))`
-> `showToast` -> **Effect 3** hides the toast after 2s (cleanup clears the timer).

## 3. Edit a transaction
Edit button -> `navigate('TransactionForm', { transaction: item })` -> form reads `route.params.transaction`
-> prefilled `useState` -> Save sends the same `id` -> `saveTransaction` sees `item.id` and uses `map` to replace it.

## 4. Dashboard
Reads `transactions` and `budgets` from `useExpenses()`; loops compute income / expenses / category totals for the selected month
(`useState` for the month).

## 5. Navigation
`AppNavigator.js`: root Stack -> `Main` (Bottom Tabs) + two modal forms. `navigate('TransactionForm')` from a tab works because
React Navigation bubbles the action up to the parent Stack when the tab navigator doesn't know that name.

## 6. Why Context instead of props?
In MCO1, `App.js` passed data through render functions to each screen (prop drilling). Context lets any screen call
`useExpenses()`. Trade-off: every consumer re-renders when any value changes. Fine for an app this size.

## Likely tough questions
- *useEffect dependency array: `[]` vs `[x]` vs none?* mount only / when x changes / every render.
- *Why JSON.stringify?* AsyncStorage stores strings only.
- *Why `setCategories(current => ...)` (functional update)?* It always gets the latest state even if several updates happen in one tap.
- *What would you improve?* Debounce saves, use a reducer (`useReducer`) for the data, use a real id generator instead of `Date.now()`.

## 7. UI design: why it looks like this (KACHINGG = cash register "ka-ching!")
- **Theme:** money green (`primary`), gold coin (`gold`), cream receipt paper (`background`). All colors live in `helpers.js`, so the whole look can change from one place.
- **Home:** a dark-green "register display" (`hero` style) shows the balance first; money in / money out sit side by side using Flexbox (`flexDirection: 'row'`, `flex: 1` children). The piggy-bank logo is an `Image` component (`require('../assets/images/icon.jpg')`). Adding a transaction is done from the Transactions tab (gold "Add" button -> `navigation.navigate('TransactionForm')`).
- **Transactions:** each `FlatList` row looks like a receipt (category picture, amount in green/red, dashed tear-off line, Edit / Delete buttons).
- **Category pictures:** `getCategoryIcon()` in `helpers.js` maps a category name to an emoji (custom categories get a coin).
- **Easy to understand:** plain-language labels ("How much?", "What was it for?"), empty states that tell the user what to do next, a peso sign inside the amount box, gold border on the active/primary actions, and a "Ka-ching!" toast after saving.
- **Navigation is unchanged** (Stack containing Bottom Tabs + 2 modal forms); only titles and icons were made friendlier (Dashboard tab is labelled "Home").

## 8. Rubric checklist (where to point during the defense)
- **UI design & Flexbox (10%)**: `DashboardScreen.js` (`hero` card, `heroRow` with `flex: 1` children, `grid` with `flexWrap`), core components `View`, `Text`, `Image`, `ScrollView`, `TextInput`, `StyleSheet`.
- **Screen navigation (20%)**: `AppNavigator.js` - Stack -> Bottom Tabs (Home / Transactions / Budgets / Settings) + 2 modal forms; Edit passes a route param, Save/Cancel use `navigation.goBack()`.
- **Interactivity (20%)**: buttons (`TouchableOpacity`, they dim when pressed), `TextInput`s with `useState`, `FlatList` in Transactions and Budgets, search/filter/sort that update the list instantly, confirm `Alert` before delete, "Ka-ching!" toast after saving, red error message for bad input.
- **Q&A (50%)**: sections 1-7 above.

## 9. UI redesign (fintech look) - what to say
- **One theme file:** `theme.js` holds colors, spacing, radius, text styles and shadows. `helpers.js` re-exports `colors` and `shadow`, so changing a value in `theme.js` changes every screen.
- **Reusable components (Lesson 2: props):** `Card`, `StatCard`, `CategoryIcon`, `ProgressBar`, `EmptyState`, `ActionButtons`, `FormError`, `FormButtons`, `SectionHeader`. Each replaces code that was copy-pasted in several screens.
- **Home numbers are real:** `getMonthTotals`, `getTotalBalance`, `getBudgetTotals`, `getTrend` in `helpers.js` loop over the saved transactions/budgets. Total balance = all income minus all expenses (every month). Income, expenses, savings and the charts use the selected month. Remaining budget only counts spending in categories that have a budget.
- **Charts without a chart library:** bars are `View`s sized with Flexbox (`flex`, percent widths). `ProgressBar` and `TrendChart` animate with React Native's built-in `Animated` + `useEffect` (Lesson 6).
- **Bell icon:** `getBudgetAlerts()` lists this month's budgets at 70% or more; the red badge is that count.
- **Profile icon:** opens the Settings tab (the app has no accounts).
- **Navigation is unchanged:** Stack containing Bottom Tabs + 2 modal forms. Home hides the native header (`headerShown: false`) and draws its own.

## 10. Home screen (Step 3) - data flow and rules
- **Everything is derived, nothing is stored:** `DashboardScreen` calls `useExpenses()` and works the numbers out on every render with helpers (`getTotalBalance`, `getMonthTotals`, `getBudgetTotals`, `getBudgetRows`, `getRecentTransactions`, `getTrend`). When a transaction is added, edited or deleted the context state changes, so Home re-draws and the charts update by themselves.
- **Rules:** Total balance = all income - all expenses (every month, even future-dated ones). The balance card shows those same all-time totals, so it always adds up. The three summary cards and the charts use the SELECTED month. Remaining budget = that month's budget limits - spending in categories that have a budget (a category is counted once, even if it has two budgets).
- **Recent transactions:** all months, newest date first; same date -> the one added later (bigger id) first; first 5 only.
- **Interactions:** month stepper + tapping a month in the trend chart both call `setMonth`; the eye icon toggles a `hidden` state; tapping a category highlights it (local state in `CategoryBreakdown`); pull-to-refresh returns to the current month (the data itself is already live).
- **Quick actions:** `navigation.navigate('TransactionForm', { type: 'income' })` opens the same form with that type pre-selected. `route.params.transaction` still means Edit, so the title says Add or Edit correctly. Transactions / Budgets buttons navigate to the tabs.
- **Animations:** `Animated` + `useEffect` only (`FadeInView`, `ProgressBar`, `TrendChart` columns). No extra packages.
- **Gradient:** faked with see-through circles on the green card, so no extra package is needed (`expo-linear-gradient` could replace it later).

## 11. Transactions (Step 4) - how it works
- **Three steps, always in this order:** all transactions -> `filterTransactions()` -> `sortTransactions()` -> screen. They are separate pure functions in `helpers.js`, so search, filters and sorting always work together.
- **Search is instant:** the TextInput's `onChangeText` sets state on every keystroke, and the filter runs on that state, so even the first letter filters. Every typed word must appear in the description, category or payment method (case-insensitive).
- **Period:** the month stepper picks one month ("All months" shows everything). A Date filter (Today / Last 7 days / Last 30 days / one specific day) replaces the month, so they never conflict.
- **Summary block:** `summarize(shown)` adds up exactly the list under it, so the totals and the count always match what you see.
- **Payment method** is a new optional field, `paymentMethod`, saved with the transaction. Old transactions without it still work (it is treated as empty).
- **Form validation:** `parseAmount()` accepts `250`, `1,250.50` (max 2 decimals) and rejects everything else; `isValidDate()` now rejects dates like 2026-02-31. Each field shows its own message. A `useRef` flag stops a double-tap on Save from saving twice.
- **Ids and editing:** `makeId()` in the context always returns an id bigger than every existing one, so ids are unique even if two items are saved in the same millisecond. A transaction with an `id` is UPDATED (`map`), never added again; editing one that was deleted meanwhile shows an error toast and creates nothing.
- **Categories ignore capital letters:** typing "food" reuses "Food" instead of making a second category.
- **Speed:** `useMemo` for the filtered/sorted list, `React.memo` on `TransactionCard`, `useCallback` for the handlers, and FlatList's `windowSize` / `initialNumToRender`.
- **Toast:** `showToast(message, kind)` - kind is 'success' (green check) or 'error' (red alert).
