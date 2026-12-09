import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Music from "./pages/Music";
import Visuals from "./pages/Visuals";
import Store from "./pages/Store";
import StoreReturn from "./pages/StoreReturn";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/music" element={<Music />} />
      <Route path="/visuals" element={<Visuals />} />
      <Route path="/store" element={<Store />} />
      <Route path="/store/thanks" element={<StoreReturn />} />
    </Routes>
  );
}
