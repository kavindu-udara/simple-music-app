import { Image, StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'
import { SongType } from '../../../types'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../../types/navigation'

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SongCard = ({ song }: { song: SongType }) => {
    const EXPO_PUBLIC_API_URL = process.env.EXPO_PUBLIC_API_URL;
    const navigation = useNavigation<NavigationProp>();

    const handlePress = () => {
        navigation.navigate('Song', { id: song.id.toString() });
    };

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress}>
            <Image 
                source={{ uri: `${EXPO_PUBLIC_API_URL}/images/${song.image}` }} 
                style={styles.image} 
            />
            <View style={styles.infoContainer}>
                <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
                <Text style={styles.artist} numberOfLines={1}>{song.artists.name}</Text>
            </View>
            <TouchableOpacity style={styles.playButton}>
                <Ionicons name="play" size={24} color="#6b46c1" />
            </TouchableOpacity>
        </TouchableOpacity>
    )
}

export default SongCard

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        marginBottom: 10,
        backgroundColor: '#fff',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 8,
        marginRight: 15,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        fontWeight: "bold",
        fontSize: 16,
        marginBottom: 4,
        color: '#2d3748',
    },
    artist: {
        fontSize: 14,
        color: '#718096',
    },
    playButton: {
        padding: 8,
    },
})