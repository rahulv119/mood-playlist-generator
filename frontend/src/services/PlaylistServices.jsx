const generatePlaylist = async (mood,token) => {
    try {
      const res = await fetch("http://localhost:3000/home", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: mood, token: token }),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Error fetching playlist:", err);
    }
  };
