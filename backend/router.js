import express from "express"
import axios from "axios"
import gemini from "./gemini.js"
import dotenv from "dotenv"

dotenv.config();

export const router = express.Router()

const states = new Set();

async function createSpotifyPlaylist(token, mood, tracks) {
  try {
    const userResponse = await axios.get('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const userId = userResponse.data.id;
    const playlistResponse = await axios.post(
      `https://api.spotify.com/v1/users/${userId}/playlists`,
      {
        name: `${mood} Mood Playlist`,
        description: `A playlist generated for ${mood} mood`
      },
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const playlistId = playlistResponse.data.id;
    const trackUris = tracks.map(track => track.uri);
    console.log('Track URIs:', JSON.stringify(trackUris, null, 2));
    
    await axios.post(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
      { uris: trackUris },
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return playlistResponse.data;
  } catch (error) {
    console.error('Status:', error.response?.status);
    console.error('Error Data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Error Message:', error.message);
    throw new Error("Failed to create playlist: " + (error.response?.data?.error?.message || error.message));
  }
}

async function searchTracks(token, playlistData) {
  try {
    const trackPromises = playlistData.songs.map(async (song) => {
      const query = `${song.song_name} ${song.artist_name}`;
      
      const response = await axios.get(
        "https://api.spotify.com/v1/search",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { q: query, type: "track", limit: 1 }
        }
      );

      const track = response.data.tracks.items[0];
      if (!track) {
        return null;
      }
      return {
        title: track.name,
        artist: track.artists.map(a => a.name).join(", "),
        album: track.album.name,
        image: track.album.images[0]?.url,
        url: track.external_urls.spotify,
        uri: track.uri
      };
    });

    const tracks = await Promise.all(trackPromises);
    const filteredTracks = tracks.filter(track => track !== null);
    return filteredTracks;
  } catch (error) {
    throw new Error("Failed to search tracks: " + error.message);
  }
}

router.get("/auth", (req, res) => {
  const scope = 'playlist-modify-public playlist-modify-private user-read-private user-read-email';
  const state = Math.random().toString(36).substring(7);
  
  states.add(state);

  const authUrl = new URL('https://accounts.spotify.com/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', process.env.SPOTIFY_CLIENT_ID);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('redirect_uri', 'https://localhost.com:3000/callback');
  authUrl.searchParams.set('state', state);
  res.redirect(authUrl.toString());
});

router.get("/callback", async (req, res) => {
  const { code, state } = req.query;
  
  if (!state || !states.has(state)) {
    return res.status(400).json({ error: "Invalid state parameter" });
  }
  
  states.delete(state);

  if (!code) {
    return res.status(400).json({ error: "Authorization code missing" });
  }

  try {
    const redirectUri = 'https://localhost.com:3000/callback';
    
    const response = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: redirectUri,
        client_id: process.env.SPOTIFY_CLIENT_ID,
        client_secret: process.env.SPOTIFY_CLIENT_SECRET,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    res.redirect(`${process.env.FRONTEND_URL}?token=${response.data.access_token}`);
  } catch (error) {
    res.status(500).json({ error: "Authentication failed" });
  }
});
router.post("/generate-playlist", async (req, res) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  const { mood, include, dontInclude, number } = req.body;

  if (!mood || !token) {
    return res.status(400).json({ error: "Mood and authorization token are required" });
  }

  try {
    const playlistData = await gemini(mood,include=null,dontInclude=null,number=25);
    
    if (!playlistData?.songs?.length) {
      throw new Error("No songs generated for the mood");
    }

    const tracks = await searchTracks(token, playlistData);
    
    if (!tracks.length) {
      throw new Error("No tracks found on Spotify");
    }

    const playlist = await createSpotifyPlaylist(token, mood, tracks);
    
    res.json({ 
      success: true,
      playlist: {
        name: playlist.name,
        url: playlist.external_urls.spotify,
        id: playlist.id,
        shareUrl: `https://open.spotify.com/playlist/${playlist.id}`,
        embedUrl: `https://open.spotify.com/embed/playlist/${playlist.id}`,
        trackCount: tracks.length
      },
      tracks: tracks
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});