import axios, { AxiosInstance } from 'axios';

interface Track {
  id: string;
  title: string;
  artists: { name: string }[];
  albums: { title: string }[];
}

interface Movie {
    id: string;
    title: string;
    year: number;
    directors: { name: string }[];
  }

class YandexMusicApi {
  private api: AxiosInstance;
  private readonly baseUrl = 'https://api.music.yandex.net';

  constructor() {
    this.api = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'X-Yandex-Music-User': 'user',
      },
    });
  }

  async searchTracks(query: string): Promise<Track[] | null> {
    try {
      const response = await this.api.get('/search', {
        params: {
          text: query,
          type: 'track',
        },
      });

      if (response.data?.result?.tracks?.items) {
        return response.data.result.tracks.items.map((item: any) => ({
          id: item.id,
          title: item.title,
          artists: item.artists,
          albums: item.albums,
        }));
      } else {
        console.warn('No tracks found for query:', query);
        return null;
      }
    } catch (error) {
      console.error('Error searching tracks:', error);
      return null;
    }
  }

  async searchMovies(query: string): Promise<Movie[] | null> {
    try {
      const response = await this.api.get('/search', {
        params: {
          text: query,
          type: 'movie',
        },
      });

      if (response.data?.result?.movies?.items) {
        return response.data.result.movies.items.map((item: any) => ({
          id: item.id,
          title: item.title,
          year: item.year,
          directors: item.directors,
        }));
      } else {
        console.warn('No movies found for query:', query);
        return null;
      }
    } catch (error) {
      console.error('Error searching movies:', error);
      return null;
    }
  }

  async getTrack(trackId: string): Promise<Track | null> {
    try {
      const response = await this.api.get(`/tracks/${trackId}`);
      if (response.data) {
        const track = response.data.result[0];
        return {
          id: track.id,
          title: track.title,
          artists: track.artists,
          albums: track.albums,
        };
      } else {
        console.warn('Track not found with ID:', trackId);
        return null;
      }
    } catch (error) {
      console.error('Error getting track:', error);
            return null;
    }
  }

  async getMovie(movieId: string): Promise<Movie | null> {
    try {
      const response = await this.api.get(`/movies/${movieId}`);
      if (response.data) {
        const movie = response.data.result;
        return {
          id: movie.id,
          title: movie.title,
          year: movie.year,
          directors: movie.directors,
        };
      } else {
        console.warn('Movie not found with ID:', movieId);
        return null;
      }
    } catch (error) {
      console.error('Error getting movie:', error);
      return null;
    }
  }
}

async function main() {
  const yandexMusicApi = new YandexMusicApi();

  const tracks = await yandexMusicApi.searchTracks('Queen Bohemian Rhapsody');
  if (tracks) {
    console.log('Found tracks:');
    tracks.forEach((track) => {
      console.log(`- ${track.title} - ${track.artists.map(a => a.name).join(', ')}`);
    });
  }

  const movies = await yandexMusicApi.searchMovies('Interstellar');
  if (movies) {
    console.log('Found movies:');
    movies.forEach((movie) => {
      console.log(`- ${movie.title} (${movie.year}) - Directors: ${movie.directors.map(d => d.name).join(', ')}`);
    });
  }

  if(tracks && tracks[0]){
    const trackId = tracks[0].id;
    const trackInfo = await yandexMusicApi.getTrack(trackId);
    if (trackInfo) {
      console.log('Track info:');
      console.log(trackInfo);
    }
  }

  if (movies && movies[0]) {
    const movieId = movies[0].id;
    const movieInfo = await yandexMusicApi.getMovie(movieId);
    if (movieInfo) {
      console.log('Movie info:');
      console.log(movieInfo);
    }
  }
}

main();
