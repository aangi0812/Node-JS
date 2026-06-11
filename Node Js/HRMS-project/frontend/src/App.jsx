import { BrowserRouter, useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

const Layout = () => {
  const location = useLocation();
  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  return (
    <div className={`app-shell ${isAuthPage ? "auth-mode" : ""}`}>
      <Navbar />
      <div className={`app-content ${isAuthPage ? "auth-content" : ""}`}>
        {!isAuthPage && <Sidebar />}
        <main className="page-content">
          <AppRoutes />
        </main>
      </div>
    </div>
  );
};

export default App;
