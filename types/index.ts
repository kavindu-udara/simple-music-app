export type ArtistType = {
    id: number,
    name: string
}

export type SongType = {
    id: number,
    title: String,
    file: String,
    image: String,
    artists: ArtistType,
}

export type SongResponseType = {
    songs: SongType[],
    message: String,
    success: boolean
}

export type FetchStatusType = {
    loading: boolean,
    error: boolean,
    success: boolean
}
