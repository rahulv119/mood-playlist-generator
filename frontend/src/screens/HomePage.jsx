import { useEffect, useState } from "react";

function HomePage() {
  const [accessToken, setAccessToken] = useState(null);
  const [moodInput, setMoodInput] = useState("");
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [include, setInclude] = useState("");
  const [dontInclude, setDontInclude] = useState("");
  const [number, setNumber] = useState(25);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      localStorage.setItem("spotify_access_token", token);
      setAccessToken(token);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    else {
      const storedToken = localStorage.getItem("spotify_access_token");
      if (storedToken) {
        setAccessToken(storedToken);
      }
    }
  }, []);

  const generatePlaylist = async (mood) => {
    if (!accessToken || !mood) {
      setError('Please login and enter a mood');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://localhost.com:3000/generate-playlist', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ mood, include, dontInclude, number })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate playlist');
      }

      const data = await response.json();
      setPlaylist(data);
      setMoodInput('');
    } catch (error) {
      setError(error.message);
      if (error.message.includes('authentication')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    setAccessToken(null);
    window.location.href = 'https://localhost.com:3000/auth';
  };

  const handleLogout = () => {
    setAccessToken(null);
    setPlaylist(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-black to-green-950">
      <div className="px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h1 className="text-7xl font-light text-white mb-6 tracking-tight">
              Transform Your Mood
            </h1>
            <h2 className="text-3xl font-normal text-white/90 mb-8">
              Into the Perfect Soundtrack
            </h2>
            <p className="text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
              Advanced AI curates personalized Spotify playlists that match your emotional state
              and musical preferences with precision
            </p>
          </div>

          {!accessToken ? (
            <div className="max-w-2xl mx-auto">
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-12 border border-green-500/20">
                <div className="text-center space-y-8">
                  <div className="w-16 h-16 bg-green-500 rounded-full mx-auto flex items-center justify-center">
                    <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-medium text-white mb-4">Connect Your Account</h3>
                    <p className="text-white/70 mb-8">
                      Link your Spotify account to access millions of tracks and create your personalized playlist
                    </p>
                  </div>
                  <button
                    onClick={handleLogin}
                    className="bg-green-500 text-black font-semibold py-4 px-12 rounded-full border-none text-lg"
                  >
                    Authorize Access
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-12">
              <div className="flex justify-end">
                <button
                  onClick={handleLogout}
                  className="text-white/60 font-medium px-6 py-2 border border-white/20 rounded-full"
                >
                  Disconnect
                </button>
              </div>
              <div className="bg-black/40 backdrop-blur-sm rounded-3xl p-10 border border-green-500/20">
                <div className="space-y-8">
                  <div>
                    <label className="block text-lg font-medium text-white mb-4">
                      Current Mood
                    </label>
                    <input
                      type="text"
                      placeholder="Describe how you're feeling right now..."
                      value={moodInput}
                      onChange={(e) => setMoodInput(e.target.value)}
                      className="w-full bg-white text-black px-6 py-4 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-green-500 text-lg"
                      disabled={loading}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-lg font-medium text-white mb-4">
                        Musical Preferences
                      </label>
                      <input
                        type="text"
                        placeholder="Include specific artists, genres, or eras"
                        value={include}
                        onChange={(e) => setInclude(e.target.value)}
                        className="w-full bg-white text-black px-6 py-4 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-green-500"
                        disabled={loading}
                      />
                    </div>

                    <div>
                      <label className="block text-lg font-medium text-white mb-4">
                        Avoid
                      </label>
                      <input
                        type="text"
                        placeholder="Exclude specific sounds or styles"
                        value={dontInclude}
                        onChange={(e) => setDontInclude(e.target.value)}
                        className="w-full bg-white text-black px-6 py-4 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-green-500"
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-medium text-white mb-4">
                        Number of tracks
                      </label>
                      <input
                        type="text"
                        placeholder="Number of tracks (default 25)"
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        className="w-full bg-white text-black px-6 py-4 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-green-500 text-lg" disabled={loading}
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => generatePlaylist(moodInput)}
                    disabled={loading || !moodInput.trim()}
                    className="w-full bg-green-500 text-black font-bold py-5 rounded-full border-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-black border-t-transparent mr-4"></div>
                        Curating Your Playlist
                      </div>
                    ) : (
                      'Create Playlist'
                    )}
                  </button>
                </div>
              </div>
              {playlist && (
                <div className="space-y-10">
                  <div className="text-center border-t border-white/10 pt-12">
                    <h2 className="text-4xl font-light text-white mb-4">Your Curated Selection</h2>
                    <p className="text-white/70 text-lg">Tailored specifically to your current state of mind</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {playlist.tracks?.map((track, index) => (
                      <div key={index} className="bg-black/50 rounded-2xl p-5 border border-white/10">
                        <div className="relative mb-5">
                          <img
                            src={track.image || "https://via.placeholder.com/300x300/000000/1f2937?text=♪"}
                            alt={track.title}
                            className="w-full aspect-square object-cover rounded-xl"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl"></div>
                        </div>

                        <div className="space-y-3">
                          <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2">
                            {track.title}
                          </h3>
                          <p className="text-white/60 text-xs">{track.artist}</p>

                          <a
                            href={track.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full bg-green-500 text-black text-center py-2.5 rounded-full font-semibold border-none text-sm"
                          >
                            Listen Now
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                  {playlist.playlist && (
                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8 border-t border-white/10">
                      <a
                        href={playlist.playlist.shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-500 text-black px-10 py-4 rounded-full font-bold border-none text-center"
                      >
                        Open Full Playlist
                      </a>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(playlist.playlist.shareUrl);
                          setError('Playlist link copied successfully');
                          setTimeout(() => setError(null), 3000);
                        }}
                        className="border border-white/30 text-white px-10 py-4 rounded-full font-semibold bg-transparent"
                      >
                        Share Playlist
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {error && (
            <div className="fixed top-8 right-8 bg-black/80 backdrop-blur-sm border border-green-500/50 text-white px-8 py-4 rounded-2xl shadow-2xl">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomePage;