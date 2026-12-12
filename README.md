# MCO1: APP INTERFACE PROTOTYPE - Personal Expense Tracker_v2

A simple offline prototype. The data is **hardcoded** in `data.js` and kept in
`useState`, so you can add, edit and delete items while the app is open.
Closing the app resets it to the starter data.

## Run it

```bash
npm install
npx expo start -c

```

Scan the QR code with Expo Go.

## Files

```
index.js                       starts the app (rarely edited)
App.js                         data (useState) + add/edit/delete functions + Stack Navigator
data.js                        hardcoded starter categories, transactions, budgets
helpers.js                     colors, peso format, date + budget helper functions
components/                    small pieces used by more than one screen
  TabBar.js                      the Dashboard / Transactions / Budgets bar at the bottom
  MonthStepper.js                "<  September 2026  >"
  CategoryChips.js               tap-to-pick category buttons
  AddButton.js                   the round green "+" button
screens/                       one file per screen
  DashboardScreen.js             totals for a month + spending by category
  TransactionsScreen.js          list + search + filters + sort
  TransactionFormScreen.js       add / edit a transaction
  BudgetsScreen.js               budget cards with progress bars
  BudgetFormScreen.js            add / edit a budget
```

Screen flow:
`Dashboard <-> Transactions <-> Budgets` (the bottom bar), then
`Transactions -> TransactionForm` and `Budgets -> BudgetForm`.

## Where each lesson is used

| Lesson | Topic | Where to see it |
| --- | --- | --- |
| 1 | Procedural concepts (variables, loops, if, functions) | `helpers.js`, the totals loop in `DashboardScreen.js` |
| 1 | OOP concept: objects with properties | every transaction / budget in `data.js` |
| 2 | ES6+ (arrow functions, `map`, `filter`, spread `...`, `import/export`) | `App.js` save/delete functions |
| 2 | Anatomy of a functional component | any file in `screens/` and `components/` |
| 3 | JSX, View, Text, TextInput, ScrollView, StyleSheet | all screens |
| 3 | Flexbox (`flex`, `flexDirection`, `flexWrap`, `justifyContent`, `alignItems`) | the `styles` in each file; the wrapping cards in `DashboardScreen.js` |
| 4 | Touch events (`onPress`) | every `TouchableOpacity` |
| 4 | Text input (`onChangeText`) | search box and form inputs |
| 4 | `useState` | `App.js` (data), `DashboardScreen.js` (month), form screens (inputs) |
| 4 | `FlatList` | `TransactionsScreen.js`, `BudgetsScreen.js` |
| 5 | Stack Navigator | `App.js` |
| 5 | Moving between screens | `navigation.navigate(...)`, `navigation.replace(...)` in `TabBar.js`, `navigation.goBack()` |
| 5 | Passing parameters | `navigate('TransactionForm', { transaction: item })` -> `route.params.transaction` |

# MCO2: Fully Developed App - KACHINGG (Personal Expense Tracker)

Track income and expenses, set monthly budgets per category, and see your
balance, savings and spending charts in pesos. **All data is saved on the phone
(AsyncStorage)** and is still there after the app is closed.

## Run it

```bash
npm install
npx expo install --fix
npx expo start -c
```

(The second command makes Expo pick the exact versions that match the SDK.)
Scan the QR code with Expo Go.

## Files

```
index.js                       starts the app (rarely edited)
App.js                         short: SafeAreaProvider + ExpenseProvider + NavigationContainer + Toast + loading spinner
theme.js                       the look: colors, spacing, corner radius, text styles, shadows
data.js                        starter categories (transactions/budgets start empty)
helpers.js                     peso/date formats, category icons + colors, budget + dashboard calculations
storage.js                     ONLY file that touches AsyncStorage (load / save / clear)
context/
  ExpenseContext.js            ALL app data + add/edit/delete functions + load/save effects + useExpenses() hook
navigation/
  AppNavigator.js              Stack (root) containing a Bottom Tab navigator + the 2 form modals
components/
  Card.js, SectionHeader.js    building blocks every screen uses
  StatCard.js                  one summary card on Home (icon, amount, indicator chip / progress bar)
  BalanceCard.js               emerald total-balance card with the hide/show eye
  QuickActions.js              Add expense / Add income / Transactions / Budgets shortcuts
  TransactionRow.js            one line of "Recent transactions" on Home
  TransactionCard.js           one transaction card on the Transactions tab (memoized)
  TransactionSummary.js        green block: month/period + total income, expenses, count
  TransactionFilters.js        search, All/Income/Expenses, categories, Date + Sort panels
  DateField.js                 date input with -/+ day buttons, Today/Yesterday, readable preview
  PaymentChips.js              optional payment method picker (Cash, GCash, Maya, ...)
  BudgetOverviewRow.js         one budget in Home's "Budget overview"
  FadeInView.js                fade + slide-up entrance animation
  CategoryIcon.js              category picture (icon on a tinted square)
  ProgressBar.js               animated progress bar
  HeaderActions.js             bell (budget alerts) + profile button
  EmptyState.js                "nothing here yet" message
  ActionButtons.js             Edit / Delete pair
  FormError.js, FormButtons.js shared by both forms
  Toast.js, AddButton.js, MonthStepper.js, CategoryChips.js
  charts/
    IncomeExpenseChart.js      money in vs money out
    CategoryBreakdown.js       stacked bar + list of spending per category (tap to highlight)
    TrendChart.js              last 6 months of spending (tap a month to open it)
screens/
  DashboardScreen.js           header, balance card, quick actions, summary cards, 3 charts, recent transactions, budget overview
  TransactionsScreen.js        summary + search + filters + sort + date-grouped list
  TransactionFormScreen.js     add / edit a transaction (per-field validation)
  BudgetsScreen.js             overview card + budget cards with progress bars
  BudgetFormScreen.js          add / edit a budget
  SettingsScreen.js            saved-data summary + "Clear all data"
```

Screen flow:
`Main (tabs: Dashboard | Transactions | Budgets | Settings)`, then
`Transactions -> TransactionForm` and `Budgets -> BudgetForm` (modals over the tabs).

## Where each lesson is used

| Lesson | Topic | Where to see it |
| --- | --- | --- |
| 1 | Procedural concepts | `helpers.js`, the totals loop in `DashboardScreen.js` |
| 1 | OOP concept: objects | every transaction / budget object |
| 2 | ES6+ (arrow fns, `map`, `filter`, spread, `import/export`, async/await) | `ExpenseContext.js`, `storage.js` |
| 2 | Functional components | every file in `screens/` and `components/` |
| 3 | JSX, View, Text, TextInput, ScrollView, StyleSheet, Flexbox | all screens |
| 4 | Touch events, text input, `useState`, `FlatList` | forms, `TransactionsScreen.js`, `BudgetsScreen.js` |
| 5 | Stack Navigator, `navigate`, route params | `AppNavigator.js`, `navigate('TransactionForm', { transaction: item })` |
| 6 | **Lifecycles: `useEffect`** (mount, dependency list, cleanup) | `ExpenseContext.js` (3 effects) |
| 7 | **Advanced navigation**: Tab navigator nested in a Stack | `navigation/AppNavigator.js` |
| 8 | **State management**: Context + custom hook | `context/ExpenseContext.js`, `useExpenses()` in every screen |
| 8 | **AsyncStorage** persistence | `storage.js`, load/save effects in `ExpenseContext.js` |

See `DEFENSE_NOTES.md` for the data-flow explanations.

## MCO-2: KACHINGG - About the App (Defense Notes)

Simple notes to understand our app and explain it. The same explanations are written at the
top of each code file, so you can read them while looking at the code.

---
## 1. What is our app about?

**KACHINGG** is a personal expense tracker. It helps a person know where their money goes.

- Record **income** and **expenses** (in pesos).
