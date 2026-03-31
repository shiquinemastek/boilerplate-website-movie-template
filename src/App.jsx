import "./App.css";
import "./style.css";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header/Header.jsx";
import HomePage from "./pages/Home/HomePage.jsx";
import TVShowsPage from "./pages/TV/TVShowsPage.jsx";
import MoviesPage from "./pages/Movies/MoviesPage.jsx";
import AnimePage from "./pages/Anime/AnimePage.jsx";
import TitleDetailPage from "./pages/Title/TitleDetailPage.jsx";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tv" element={<TVShowsPage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/anime" element={<AnimePage />} />
        <Route path="/title/:slug" element={<TitleDetailPage />} />
      </Routes>
    </>
  );
}

export default App;
