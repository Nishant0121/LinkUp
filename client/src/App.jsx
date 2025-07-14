import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./layout/MainLayout";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import ProtectedRoute from "./components/custom/ProtectedRoute";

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
        <Route path="about" element={<p>About us page content</p>} />
        <Route path="trending" element={<p>Trending page content</p>} />
        <Route path="events" element={<p>Events page content</p>} />
      </Route>

    </Routes>
  );
}

export default App;

