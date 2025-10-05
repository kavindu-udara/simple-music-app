import { View, Text, StyleSheet, Pressable, TextInput, Appearance, ColorSchemeName, KeyboardAvoidingView, Platform, StatusBar, Image, TouchableOpacity, Dimensions, ScrollView, ActivityIndicator } from 'react-native'
import React, { useState } from 'react'
import H1Text from '../components/text/H1Text'
import PrimaryInput from '../components/inputs/PrimaryInput'
import PrimaryPressable from '../components/buttons/PrimaryPressable'
import { useNavigation, useRoute } from '@react-navigation/native';
import ErrorMessage from '../components/messages/ErrorMessage'
import Label from '../components/text/Label'
import { Header } from 'react-native/Libraries/NewAppScreen'
import { useRouter } from "expo-router";
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Ionicons } from '@expo/vector-icons'
import OtterLogo from "../../assets/Otter.jpeg";
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../types/navigation'

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width, height } = Dimensions.get('window')

const LoginScreen = () => {
    const EXPO_PUBLIC_API_URL = process.env.EXPO_PUBLIC_API_URL;

    const navigation = useNavigation<NavigationProp>();

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);

    const colorScheme: ColorSchemeName = Appearance.getColorScheme();
    const styles = createStyles(colorScheme);

    const handleSubmit = async () => {
        setError(null);
        if (!email || !password) {
            setError("All fields are required");
            return;
        }

        // Simple email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError("Please enter a valid email address");
            return;
        }

        await fetchData();
    }

    const fetchData = async () => {
        setIsLoading(true);

        const data = {
            email,
            password
        };

        try {
            const response = await fetch(`${EXPO_PUBLIC_API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            console.log("Status:", response.status, response.statusText);
            setIsLoading(false);

            if (response.ok) {
                const responseData = await response.json();
                console.log("Success:", responseData);

                if (!responseData.success) {
                    setError(responseData.message);
                    return;
                }

                console.log(responseData);

                await AsyncStorage.setItem("user", JSON.stringify(responseData.user));
                await AsyncStorage.setItem("token", responseData.token);

                navigation.navigate("Home");

            } else {
                const errorData = await response.json().catch(() => null);
                setError(errorData?.message || "Invalid credentials. Please try again.")
                console.log("Server error:", errorData || response.statusText);
            }
        } catch (error: any) {
            setIsLoading(false);
            setError("Network error. Please check your connection and try again.");
        }
    };

    const toggleSecureEntry = () => {
        setSecureTextEntry(!secureTextEntry);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.logoContainer}>
                    <Image
                        source={colorScheme === 'dark'
                            ? OtterLogo
                            : OtterLogo}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.header}>
                        <H1Text text='Welcome Back' />
                        <Text style={styles.subtitle}>Sign in to continue</Text>
                    </View>

                    {error && (
                        <ErrorMessage text={error} />
                    )}

                    <View style={styles.inputGroup}>
                        <Label text='Email' />
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color={colorScheme === 'dark' ? '#a0a0a0' : '#666'}
                                style={styles.inputIcon}
                            />
                            <PrimaryInput
                                placeholder="Enter your email"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                style={styles.input}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Label text='Password' />
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color={colorScheme === 'dark' ? '#a0a0a0' : '#666'}
                                style={styles.inputIcon}
                            />
                            <PrimaryInput
                                secureTextEntry={secureTextEntry}
                                placeholder="Enter your password"
                                value={password}
                                onChangeText={setPassword}
                                style={styles.input}
                            />
                            <TouchableOpacity onPress={toggleSecureEntry} style={styles.eyeIcon}>
                                <Ionicons
                                    name={secureTextEntry ? "eye-off-outline" : "eye-outline"}
                                    size={20}
                                    color={colorScheme === 'dark' ? '#a0a0a0' : '#666'}
                                />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                        </TouchableOpacity>
                    </View>

                    <PrimaryPressable
                        onPress={handleSubmit}
                        disabled={isLoading}
                        style={styles.loginButton}
                    >
                        {isLoading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#fff" />
                                <Text style={styles.loginButtonText}>Signing in...</Text>
                            </View>
                        ) : (
                            <Text style={styles.loginButtonText}>Sign In</Text>
                        )}
                    </PrimaryPressable>

                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>Don't have an account? </Text>
                        <Text
                            style={styles.registerLink}
                            onPress={() => navigation.navigate("Register")}
                        >
                            Sign Up
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default LoginScreen

const createStyles = (theme: ColorSchemeName) => {
    const isDark = theme === "dark";

    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: isDark ? "#121212" : "#f8f9fa",
        },
        scrollContainer: {
            flexGrow: 1,
            justifyContent: "center",
            padding: 20,
        },
        logoContainer: {
            alignItems: 'center',
            marginBottom: 30,
        },
        logo: {
            width: width * 0.4,
            height: width * 0.4,
        },
        formContainer: {
            backgroundColor: isDark ? "#1e1e1e" : "#ffffff",
            borderRadius: 16,
            padding: 24,
            shadowColor: isDark ? "#000" : "#6b46c1",
            shadowOffset: {
                width: 0,
                height: 4,
            },
            shadowOpacity: isDark ? 0.1 : 0.1,
            shadowRadius: 12,
            elevation: 4,
        },
        header: {
            alignItems: 'center',
            marginBottom: 24,
        },
        subtitle: {
            fontSize: 16,
            color: isDark ? "#a0a0a0" : "#666",
            marginTop: 8,
        },
        inputGroup: {
            marginBottom: 20,
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: isDark ? "#333" : "#e2e8f0",
            borderRadius: 12,
            backgroundColor: isDark ? "#2a2a2a" : "#f8fafc",
            marginTop: 8,
        },
        inputIcon: {
            marginLeft: 16,
        },
        input: {
            flex: 1,
            paddingHorizontal: 16,
            paddingVertical: 14,
            color: isDark ? "#fff" : "#000",
        },
        eyeIcon: {
            padding: 16,
        },
        forgotPassword: {
            alignSelf: 'flex-end',
            marginTop: 8,
        },
        forgotPasswordText: {
            color: isDark ? "#6b46c1" : "#6b46c1",
            fontSize: 14,
        },
        loginButton: {
            borderRadius: 12,
            paddingVertical: 16,
            backgroundColor: "#6b46c1",
            marginTop: 10,
        },
        loginButtonText: {
            color: "#fff",
            fontSize: 16,
            fontWeight: "bold",
            textAlign: "center",
        },
        loadingContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
        },
        divider: {
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 24,
        },
        dividerLine: {
            flex: 1,
            height: 1,
            backgroundColor: isDark ? "#333" : "#e2e8f0",
        },
        dividerText: {
            marginHorizontal: 16,
            color: isDark ? "#a0a0a0" : "#718096",
            fontSize: 14,
        },
        socialLoginContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 16,
            marginBottom: 24,
        },
        socialButton: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: isDark ? "#2a2a2a" : "#f1f5f9",
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: isDark ? "#333" : "#e2e8f0",
        },
        socialIcon: {
            width: 24,
            height: 24,
        },
        registerContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
        },
        registerText: {
            color: isDark ? "#a0a0a0" : "#718096",
        },
        registerLink: {
            color: "#6b46c1",
            fontWeight: "bold",
        },
    });
}
