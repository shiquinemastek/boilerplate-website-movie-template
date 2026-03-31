import Hero from "../../components/Hero/Hero.jsx";
import TopTen from "../../components/TopTen/TopTen.jsx";
import MediaSlider from "../../components/MediaSlider/MediaSlider.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import mediaLibrary from "../../data/mediaLibrary.json";

function HomePage() {
  return (
    <>
      <Hero />
      <TopTen />
      <MediaSlider
        title="Featured"
        items={mediaLibrary}
        onlyFeatured
        sortBy="featuredRank"
        sortOrder="asc"
        limit={8}
      />
      <MediaSlider
        title="Fantasy Picks"
        items={mediaLibrary}
        genre="Fantasy"
        sortBy="rating"
        sortOrder="desc"
        limit={8}
      />
      <MediaSlider
        title="Top Rated"
        items={mediaLibrary}
        sortBy="rating"
        sortOrder="desc"
        limit={8}
      />
      <Footer />
    </>
  );
}

export default HomePage;
