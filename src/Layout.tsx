import { StyleSheet } from 'react-native'
import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import { PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import SingleSongScreen from './screens/SingleSongScreen';
import { RootStackParamList } from '../types/navigation';

// Create the navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

const Layout = () => {

    return (
        <PaperProvider>
            <NavigationContainer>
                <Stack.Navigator>

                    <Stack.Screen
                        name="Home"
                        component={HomeScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen name="Song" component={SingleSongScreen} options={{ headerShown: false }} />

                    <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />

                    <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />

                </Stack.Navigator>
            </NavigationContainer>
        </PaperProvider>
    )
}

export default Layout

const styles = StyleSheet.create({})