import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "./screens/HomePage";
import { createContext, useContext, useState } from "react";

const AuthContext = createContext({
  accessToken: null,
  setAccessToken: () => {},
});

export const useAuth = () => useContext(AuthContext);

function AppRouter() {
  const { accessToken } = useAuth();

  const router = createBrowserRouter([
    {
      path: "/",
      element: <HomePage />
    },
  ]);

  return <RouterProvider router={router} />;
}

function App() {
  const [accessToken, setAccessToken] = useState(null);

  return (
      <AuthContext.Provider
        value={{
          accessToken,
          setAccessToken,
        }}
      >
        <AppRouter />
      </AuthContext.Provider>
  );
}
export default App;