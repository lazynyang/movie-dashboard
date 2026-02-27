// API 키를 발급받으시면 아래에 꼭 넣어주세요!
const API_KEY = "YOUR_TMDB_API_KEY";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const movieGrid = document.getElementById("movieGrid");

async function searchMovies(query) {
  if (!query) return;
  movieGrid.innerHTML = '<div class="status">데이터 로딩 중...</div>';

  try {
    const res = await fetch(
      BASE_URL +
        "/search/movie?api_key=" +
        API_KEY +
        "&query=" +
        encodeURIComponent(query) +
        "&language=ko-KR"
    );
    const data = await res.json();

    if (!data.results || data.results.length === 0) {
      movieGrid.innerHTML = '<div class="status">검색 결과가 없습니다.</div>';
      return;
    }

    // 상세 정보(감독, 배우) 가져오기
    const moviePromises = data.results.slice(0, 10).map(function (movie) {
      return fetch(
        BASE_URL +
          "/movie/" +
          movie.id +
          "?api_key=" +
          API_KEY +
          "&append_to_response=credits&language=ko-KR"
      ).then(function (r) {
        return r.json();
      });
    });

    const detailedMovies = await Promise.all(moviePromises);
    displayMovies(detailedMovies);
  } catch (err) {
    movieGrid.innerHTML =
      '<div class="status">API 키가 없거나 오류가 발생했습니다.</div>';
  }
}

function displayMovies(movies) {
  movieGrid.innerHTML = "";
  movies.forEach(function (movie) {
    if (!movie.poster_path) return;

    // 에러가 났던 부분을 안전한 문법으로 수정
    var crew = movie.credits.crew;
    var directorObj = crew.find(function (p) {
      return p.job === "Director";
    });
    var director = directorObj ? directorObj.name : "정보 없음";

    var cast = movie.credits.cast
      .slice(0, 2)
      .map(function (p) {
        return p.name;
      })
      .join(", ");

    var card = document.createElement("div");
    card.className = "movie-card";
    card.innerHTML = `
            <div class="poster"><img src="${
              IMAGE_URL + movie.poster_path
            }" alt="poster"></div>
            <div class="info">
                <h3>${movie.title}</h3>
                <p>${movie.release_date.split("-")[0]} • ${director} 감독</p>
                <p class="actors">${cast}</p>
            </div>
        `;
    movieGrid.appendChild(card);
  });
}

searchBtn.addEventListener("click", function () {
  searchMovies(searchInput.value);
});
searchInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") searchMovies(searchInput.value);
});
