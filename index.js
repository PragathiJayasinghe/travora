/**
 * @format
 */

import { registerRootComponent } from 'expo';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Register as "main" for Expo Go and as appName ("Travora") for bare native builds
registerRootComponent(App);
AppRegistry.registerComponent(appName, () => App);
