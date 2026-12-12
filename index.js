/**
 * @format
 */

import { registerRootComponent } from 'expo';
import { AppRegistry } from 'react-native';
import App from './App';
import { expo } from './app.json';

// Register as "main" for Expo Go and as expo.name ("Travora") for bare native builds
registerRootComponent(App);
AppRegistry.registerComponent(expo.name, () => App);
