import "./App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Footer from "./components/gen/Footer";
import Header from "./components/gen/Header";
import { StreamingPreferencesProvider } from "./streaming/StreamingPreferences";
import ScrollRestoration from "./components/gen/ScrollRestoration";
import HomePage from "./pages/HomePage";
import TVSeriesDetails from "./pages/TvDetails";
import MovieDetails from "./pages/MovieDetails";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Signin from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import UpcomingMovies from "./pages/UpcomingMovies";
import MoviesList from "./pages/Genres";
import { ToastContainer } from "react-toastify";
import { Profile } from "./pages/profile";
import Watchlist from "./pages/watchlist/Watchlist";
import Recommendations from "./pages/Recommendations";
import { AuthProvider } from "./auth/AuthContext";
import { WatchlistProvider } from "./watchlist/WatchlistContext";

function App() {
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <StreamingPreferencesProvider>
        <AuthProvider>
          <WatchlistProvider>
            <BrowserRouter>
              <ScrollRestoration />
              <ToastContainer
                autoClose={1000}
                hideProgressBar={true}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                draggable
              />
              <div className="min-h-screen flex flex-col">
                <Header />

                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/tv/:id" element={<TVSeriesDetails />} />
                    <Route path="/movie/:id" element={<MovieDetails />} />
                    <Route path="/signin" element={<Signin />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/upcoming" element={<UpcomingMovies />} />
                    <Route path="/browse" element={<MoviesList />} />
                    <Route path="/genres" element={<Navigate to="/browse" replace />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/watchlist" element={<Watchlist />} />
                    <Route path="/recommendations" element={<Recommendations />} />
                  </Routes>
                </main>

                <Footer />
              </div>
            </BrowserRouter>
          </WatchlistProvider>
        </AuthProvider>
      </StreamingPreferencesProvider>
    </QueryClientProvider>
  );
}

export default App;
