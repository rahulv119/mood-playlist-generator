# Mood Based Spotify Playlist Generator or MIC Club

An app to generate playlists for you based on your mood with a little help from Gemini.

## How it works

### Frontend
The frontend consists of a login screen with a button, upon clicking which, authenticates the default user into the app  
Then the 4 search bars allow you to specify your mood, as well as to personalise your playlist a bit, by specifying likes and dislikes as well as size.

### Backend
The backend's '/auth' route first authenticates the user upon logging in and fetches the authorisation token from Spotify's API.  
Then the generate-playlist route calls a function to pass the user's entered parameters into a gemini prompt which outputs a list of songs. These songs are then sent to Spotify's API which outputs their data as a list of cards in the frontend.
