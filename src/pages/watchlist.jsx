
const WatchlistPage = ({title, movies}) => {

  return(
    <div>
      <h1>{title}</h1>
      <ul>
        {movies.map((movie)=>(
          <li key={movie.id}>{movie.title}</li>
        ))}
      </ul>
    </div>
  )
};

export default WatchlistPage;
