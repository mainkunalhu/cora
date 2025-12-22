/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import RootStack from './src/navigation/main-navigation';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { store } from './src/store/store';

function App() {
  const queryClient = new QueryClient();
  return (
    <NavigationContainer>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider>
            <StatusBar hidden={true} barStyle={'light-content'} />
            <RootStack />
          </SafeAreaProvider>
        </QueryClientProvider>
      </Provider>
    </NavigationContainer>
  );
}

export default App;
