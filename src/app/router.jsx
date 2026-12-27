import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import App from "./App";

import Home from "../pages/Home/Home";
import About from "../pages/About/About";
import Shapes from "../pages/Shapes/Shapes";
import ShapeViewerRoute from "../pages/ShapeViewer/ShapeViewerRoute";

import NotFound from "../pages/NotFound/NotFound";

const QuizPage = lazy(() => import("../pages/Quiz/QuizPage"));
const CalculatorPage = lazy(() => import("../pages/Calculator/CalculatorPage"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      /* Pages */
      { index: true, element: <Home /> },
      { path: "shapes", element: <Shapes /> },
      {
        path: "calculator",
        element: (
          <Suspense
            fallback={
              <div className="container" style={{ paddingBlock: 48 }}>
                Memuat kalkulator...
              </div>
            }
          >
            <CalculatorPage />
          </Suspense>
        ),
      },
      {
        path: "quiz",
        element: (
          <Suspense
            fallback={
              <div className="container" style={{ paddingBlock: 48 }}>
                Memuat halaman latihan...
              </div>
            }
          >
            <QuizPage />
          </Suspense>
        ),
      },
      { path: "about", element: <About /> },

      /* Viewer */
      { path: "shape/:key", element: <ShapeViewerRoute /> },

      /* 404 */
      { path: "*", element: <NotFound /> },
    ],
  },
]);
