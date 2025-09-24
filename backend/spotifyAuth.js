const generateCodeVerifier = () => {
    const array = new Uint32Array(56);
    window.crypto.getRandomValues(array);
    return base64UrlEncode(array);
};

const generateCodeChallenge = async (codeVerifier) => {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
    return base64UrlEncode(new Uint8Array(hash));
};

const base64UrlEncode = (arrayBuffer) => {
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const authUrl = new URL('https://accounts.spotify.com/authorize');
authUrl.searchParams.set('response_type', 'code');
authUrl.searchParams.set('client_id', SPOTIFY_CLIENT_ID);
authUrl.searchParams.set('redirect_uri',"https://localhost:3000/home");
authUrl.searchParams.set('scope', 'user-read-private user-read-email');
authUrl.searchParams.set('state', generateRandomState());
authUrl.searchParams.set('code_challenge', generateCodeChallenge(generateCodeVerifier()));
authUrl.searchParams.set('code_challenge_method', 'S256');

window.location.href = authUrl.toString();
const urlParams = new URLSearchParams(window.location.search);
const authorizationCode = urlParams.get('code');
const state = urlParams.get('state');

if (state !== expectedState) {
    throw new Error('State mismatch');
}
const tokenUrl = 'https://accounts.spotify.com/api/token';
 const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: authorizationCode,
    redirect_uri: "https://localhost:3000/home",
    client_id: SPOTIFY_CLIENT_ID,
    code_verifier: generateCodeVerifier(),
});

const tokenResponse = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
});

const data = await tokenResponse.json();
const accessToken = data.access_token;
const refreshToken = data.refresh_token;
const apiUrl = 'https://api.spotify.com/v1/me';
const userResponse = await fetch(apiUrl, {
    headers: {
        Authorization: `Bearer ${accessToken}`,
    },
});
const userData = await userResponse.json();