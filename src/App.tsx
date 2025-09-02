import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./components/home";
import GameContainer from "./components/game/GameContainer";

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<GameContainer />} />
      </Routes>
    </Suspense>
  );
}

export default App;
