import { useEffect, useState } from "react";

const WatchedPage = () => {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    const storedMovies = JSON.parse(localStorage.getItem("watched")) || [];
    setMovies(storedMovies);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-center mb-6">Watched Movies</h1>
      {movies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* {watched.map((item, index) => (
  <div key={index} className="bg-gray-800 text-white p-4 rounded-lg shadow-lg">
    <img
      src={item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : "/placeholder.jpg"}
      alt={item.title || item.name || "Untitled"}
      className="w-full h-60 object-cover rounded-md mb-2"
    />
    <h2 className="text-lg font-semibold">{item.title || item.name || "No Title"}</h2>
    <p className="text-sm text-gray-400">{item.overview || "No description available"}</p>
  </div>
))}
 */}
        </div>
      ) : (
        <p className="text-center text-gray-600">No movies in this list yet.</p>
      )}
    </div>
  );
};

export default WatchedPage;
