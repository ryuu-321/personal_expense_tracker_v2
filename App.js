// App.js
// The main file. It is now SHORT on purpose. It only wires three things together:
//   1. ExpenseProvider  - owns all the data and saves/loads it   (context/)
//   2. NavigationContainer + AppNavigator - the screens          (navigation/)
//   3. Toast - the little message that sits on top of everything
// SafeAreaProvider tells the screens how much space the phone's notch and
// buttons take, so the header and the toast never sit under them.
//
// While AsyncStorage is still being read, we show a spinner instead of the
// screens, so the user never sees an empty app that suddenly fills up.

import { View, Text, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import AppNavigator from './navigation/AppNavigator';
import Toast from './components/Toast';
import { colors } from './helpers';

// This component must be INSIDE <ExpenseProvider> because it calls useExpenses().
function Root() {
  const { loaded } = useExpenses();

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <Image source={require('./assets/images/icon.jpg')} style={styles.logo} />
        <Text style={styles.name}>KACHINGG</Text>
        <ActivityIndicator size="large" color={colors.gold} style={styles.spinner} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <NavigationContainer>
        <StatusBar style="light" />
        <AppNavigator />
      </NavigationContainer>

      <Toast />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ExpenseProvider>
        <Root />
      </ExpenseProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: { flex: 1, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 120, height: 120, borderRadius: 30, borderWidth: 3, borderColor: colors.gold },
  name: { fontSize: 30, fontWeight: 'bold', letterSpacing: 4, color: colors.gold, marginTop: 16 },
  spinner: { marginTop: 24 },
});
