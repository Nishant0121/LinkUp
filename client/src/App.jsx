import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./layout/MainLayout";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import ProtectedRoute from "./components/custom/ProtectedRoute";
import Room from "./pages/Room";
import { ConfessionBooth } from "./pages/ConfessionBooth";
import Game from "./pages/Games";
import ConfessionRooms from "./pages/AllConfectionBoothRooms";
import WhisperWar from "./pages/WisperWarGame";
import AllWisperWarRooms from "./pages/AllWisperWarRooms";
import RateMyOutfit from "./pages/UserOutfitsPage";
import UserOutfitsPage from "./pages/MyOutfits";
import { BlindChatMatchmaking } from "./pages/BlindChatPage";
import OneLieStartPage from "./pages/OneLieStartPage";
import OneLieGamePage from "./pages/OneLieGamePage";
import ReelsPage from "./pages/ReelsPage";
import TypingTestPage from "./pages/TypingTestPage";
import NotFound from "./pages/404NotFound";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/signup" element={<SignUp />} />
      <Route path="/signin" element={<SignIn />} />

      {/* Root or landing page */}
      <Route path="/" element={<Layout />} >
        <Route index element={<Home />} />
      </Route>

      {/* Protected Routes */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="home" element={<p>Home page content</p>} />
        <Route path="about/:roomId" element={<Room />} />
        <Route path="confession_room/:roomId" element={<ConfessionBooth />} />
        <Route path="wisper_war/:roomId" element={<WhisperWar />} />
        <Route path="all/games" element={<Game />} />
        <Route path="all/confession_rooms" element={<ConfessionRooms />} />
        <Route path="all/wisper_war" element={< AllWisperWarRooms />} />
        <Route path="all/rate_outfit" element={< RateMyOutfit />} />
        <Route path="user/outfit" element={< UserOutfitsPage />} />
        <Route path="blind_chat" element={< BlindChatMatchmaking />} />
        <Route path="onelie" element={<OneLieStartPage />} />
        <Route path="onelie/new" element={<OneLieGamePage />} />
        <Route path="onelie/:roomId" element={<OneLieGamePage />} />
        <Route path="reels" element={<ReelsPage />} />
        <Route path="typing_race" element={<TypingTestPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Layout />} >
        <Route path="*" element={<NotFound />} />
      </Route>

    </Routes>
  );
}

export default App;

