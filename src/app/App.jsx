import { Outlet, useLocation, matchPath } from "react-router-dom";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

export default function App() {
  const location = useLocation();
  const isViewer = !!matchPath({ path: "/shape/:key" }, location.pathname);

  return (
    <>
      <Navbar />

      <main key={location.pathname} className="pageMain">
        <Outlet />
        {!isViewer && <Footer />}
      </main>
    </>
  );
}
