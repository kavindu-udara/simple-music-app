import { Button, Image, StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { FetchStatusType, SongResponseType } from '../../types';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../types/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type SongScreenRouteProp = RouteProp<RootStackParamList, 'Song'>;

type Props = {
  route: SongScreenRouteProp;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SingleSongScreen : React.FC<Props> = ({route}) => {
  const { id } = route.params;
      const navigation = useNavigation<NavigationProp>();

  const [token, setToken] = useState<string | null>();
    const [fetchStatus, setFetchStatus] = useState<FetchStatusType>({
        loading: true,
        error: false,
        success: false
    });
    const [data, setData] = useState<SongResponseType | null>(null);
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [audioLoading, setAudioLoading] = useState(false);
    const [playbackStatus, setPlaybackStatus] = useState<any>(null);

    const EXPO_PUBLIC_API_URL = process.env.EXPO_PUBLIC_API_URL;

    const checkToken = async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            console.log("token", token)
            if (!token) {
                navigation.navigate("Login");
            }
            setToken(token);
        } catch (error) {
            console.error('Error checking token:', error);
            navigation.navigate("Login");
        }
    }

    const fetchSongs = async () => {
        if (!id) return; 
        try {
            const response = await fetch(`${EXPO_PUBLIC_API_URL}/songs/${id}?token=${token}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
            });

            if (response.ok) {
                const responseData: SongResponseType = await response.json();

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

    const loadAndPlaySound = async () => {
        if (!data?.songs[0]?.file) return;
        
        setAudioLoading(true);
        try {
            // If we already have a sound, just play it
            if (sound) {
                await sound.playAsync();
                setIsPlaying(true);
                setAudioLoading(false);
                return;
            }

            // Otherwise, create a new sound
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: `${EXPO_PUBLIC_API_URL}/music/${data.songs[0].file}?token=${token}` },
                { shouldPlay: true },
                onPlaybackStatusUpdate
            );
            
            setSound(newSound);
            setIsPlaying(true);
        } catch (error) {
            console.error('Error playing sound:', error);
        } finally {
            setAudioLoading(false);
        }
    };

    const pauseSound = async () => {
        if (!sound) return;
        
        try {
            await sound.pauseAsync();
            setIsPlaying(false);
        } catch (error) {
            console.error('Error pausing sound:', error);
        }
    };

    const onPlaybackStatusUpdate = (status: any) => {
        setPlaybackStatus(status);
        if (status.didJustFinish) {
            setIsPlaying(false);
        }
    };

    const togglePlayPause = async () => {
        if (isPlaying) {
            await pauseSound();
        } else {
            await loadAndPlaySound();
        }
    };

    useEffect(() => {

        checkToken();
        fetchSongs();
        
        // Set up audio mode
        Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            staysActiveInBackground: true,
            playsInSilentModeIOS: true,
            shouldDuckAndroid: true,
        });
        
        // Cleanup function to unload sound
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, []);

    if (fetchStatus.loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#6b46c1" />
                <Text style={styles.loadingText}>Loading song info...</Text>
            </View>
        );
    }
    
    if (fetchStatus.error) {
        return (
            <View style={styles.centerContainer}>
                <Ionicons name="alert-circle" size={64} color="#e53e3e" />
                <Text style={styles.errorText}>Error loading song</Text>
                <TouchableOpacity style={styles.retryButton} onPress={fetchSongs}>
                    <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const song = data?.songs[0];
    const progress = playbackStatus?.positionMillis / playbackStatus?.durationMillis || 0;

    return (
        <View style={styles.container}>
            <View style={styles.albumArtContainer}>
                <Image 
                    source={{ uri: `${EXPO_PUBLIC_API_URL}/images/${song?.image}` }} 
                    style={styles.albumArt} 
                />
            </View>
            
            <View style={styles.songInfo}>
                <Text style={styles.title}>{song?.title}</Text>
                <Text style={styles.artist}>{song?.artists?.name}</Text>
            </View>
            
            <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                    <View style={[styles.progress, { width: `${progress * 100}%` }]} />
                </View>
                <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>
                        {playbackStatus ? formatTime(playbackStatus.positionMillis) : '0:00'}
                    </Text>
                    <Text style={styles.timeText}>
                        {playbackStatus ? formatTime(playbackStatus.durationMillis) : '0:00'}
                    </Text>
                </View>
            </View>
            
            <View style={styles.controls}>
                <TouchableOpacity style={styles.controlButton}>
                    <Ionicons name="play-skip-back" size={32} color="#4a5568" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.playButton} 
                    onPress={togglePlayPause}
                    disabled={audioLoading}
                >
                    {audioLoading ? (
                        <ActivityIndicator size="large" color="white" />
                    ) : isPlaying ? (
                        <Ionicons name="pause" size={42} color="white" />
                    ) : (
                        <Ionicons name="play" size={42} color="white" />
                    )}
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.controlButton}>
                    <Ionicons name="play-skip-forward" size={32} color="#4a5568" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

// Helper function to format time
const formatTime = (millis: number) => {
    if (!millis) return '0:00';
    const minutes = Math.floor(millis / 1000 / 60);
    const seconds = Math.floor((millis / 1000) % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export default SingleSongScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
        padding: 20,
        justifyContent: 'space-between',
        paddingBottom: 40,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        padding: 20,
    },
    albumArtContainer: {
        alignItems: 'center',
        marginTop: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    albumArt: {
        width: 300,
        height: 300,
        borderRadius: 20,
    },
    songInfo: {
        alignItems: 'center',
        marginVertical: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2d3748',
        textAlign: 'center',
        marginBottom: 5,
    },
    artist: {
        fontSize: 20,
        color: '#718096',
        textAlign: 'center',
    },
    progressContainer: {
        marginVertical: 20,
    },
    progressBar: {
        height: 5,
        backgroundColor: '#e2e8f0',
        borderRadius: 5,
        overflow: 'hidden',
    },
    progress: {
        height: '100%',
        backgroundColor: '#6b46c1',
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    timeText: {
        color: '#718096',
        fontSize: 14,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
    },
    controlButton: {
        padding: 20,
    },
    playButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#6b46c1',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 20,
        shadowColor: '#6b46c1',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    loadingText: {
        marginTop: 20,
        fontSize: 18,
        color: '#4a5568',
    },
    errorText: {
        marginTop: 20,
        fontSize: 18,
        color: '#e53e3e',
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: '#6b46c1',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});