import { useNavigation } from '@react-navigation/native';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl, Dimensions } from 'react-native';
import { useTheme } from 'react-native-paper';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FetchStatusType, SongResponseType } from '../../types';
import SongCard from '../components/cards/SongCard';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
    const navigation = useNavigation<NavigationProp>();
    const theme = useTheme();
    const [refreshing, setRefreshing] = useState(false);
    const [userName, setUserName] = useState<string>("");

    const [fetchStatus, setFetchStatus] = useState<FetchStatusType>({
        loading: true,
        error: false,
        success: false
    });
    const [data, setData] = useState<SongResponseType | null>(null);

    const EXPO_PUBLIC_API_URL = process.env.EXPO_PUBLIC_API_URL;

    const checkToken = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem("token");
            if (!jsonValue) {
                navigation.navigate("Login");
                return;
            }
            const rawUser = await AsyncStorage.getItem("user");
            if (rawUser) {
                let userJson = JSON.parse(rawUser);
                if (typeof userJson === "string") {
                    userJson = JSON.parse(userJson); // parse again
                }
                console.log("user:", userJson.firstName);
                setUserName(userJson.firstName)
            }
        } catch (error) {
            console.error('Error checking token:', error);
            navigation.navigate("Login");
        }
    }

    const fetchSongs = async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            console.log("token : ", token)

            const response = await fetch(`${EXPO_PUBLIC_API_URL}/songs?token=${token}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
            });

            if (response.ok) {
                const responseData: SongResponseType = await response.json();

                console.log(responseData);
                if (!responseData.success) {
                    setFetchStatus({
                        loading: false,
                        error: true,
                        success: false
                    });
                    return;
                }

                setFetchStatus({
                    loading: false,
                    error: false,
                    success: true
                });
                setData(responseData);

            } else if (response.status === 401) {
                // Token is invalid or expired
                await AsyncStorage.removeItem("token");
                navigation.navigate("Login");
            } else {
                setFetchStatus({
                    loading: false,
                    error: true,
                    success: false
                });
            }
        } catch (error: any) {
            console.error(error);
            setFetchStatus({
                loading: false,
                error: true,
                success: false
            });
        }
    }

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchSongs();
        setRefreshing(false);
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("user");
            navigation.navigate("Login");
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    useEffect(() => {
        checkToken();
        fetchSongs();
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>

            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Hello {userName} </Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Ionicons name="log-out-outline" size={24} color={theme.colors.text} />
                </TouchableOpacity>
            </View>

            {fetchStatus.error ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="alert-circle-outline" size={64} color="#e74c3c" />
                    <Text style={[styles.errorText, { color: theme.colors.text }]}>Failed to load songs</Text>
                    <TouchableOpacity onPress={fetchSongs} style={styles.retryButton}>
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            ) : fetchStatus.loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#6b46c1" />
                    <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading your music...</Text>
                </View>
            ) : (
                <FlatList
                    data={data?.songs}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <SongCard song={item} />}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={["#6b46c1"]}
                            tintColor="#6b46c1"
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.centerContainer}>
                            <Ionicons name="musical-notes-outline" size={64} color="#a0a0a0" />
                            <Text style={[styles.emptyText, { color: theme.colors.text }]}>No songs available</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        paddingTop: 50
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    logoutButton: {
        padding: 8,
    },
    listContainer: {
        padding: 10,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        marginTop: 16,
        marginBottom: 20,
    },
    loadingText: {
        fontSize: 16,
        marginTop: 16,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 16,
        color: '#a0a0a0',
    },
    retryButton: {
        backgroundColor: '#6b46c1',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        marginTop: 10,
    },
    retryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});