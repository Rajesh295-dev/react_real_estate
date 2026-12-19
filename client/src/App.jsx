import { lazy, Suspense } from "react";
import { Layout, RequireAuth } from "./routes/layout/layout";

const HomePage = lazy(() => import("./routes/homePage/homePage"));
const ListPage = lazy(() => import("./routes/listPage/listPage"));
const SinglePage = lazy(() => import("./routes/singlePage/singlePage"));
const ProfilePage = lazy(() => import("./routes/profile/profilePage"));
const Register = lazy(() => import("./routes/register/register"));
const Login = lazy(() => import("./routes/loginPage/login"));

import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
const ProfileUpdatePage = lazy(() => import("./routes/profileUpdatePage/profileUpdatePage"));
const NewPostPage = lazy(() => import("./routes/newPostPage/newPostPage"));

import {
  listPageLoader,
  profilePageLoader,
  singlePageLoader,
} from "./library/loaders.js";

function RouteError() {
  return <main role="alert" style={{ padding: "2rem" }}><h1>Unable to load this page</h1><p>Please try again or return home.</p><Link to="/">Return home</Link></main>;
}

const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      errorElement: <RouteError />,
      children: [
        {
          path: "/",
          element: <HomePage />,
        },
        {
          path: "/list",
          element: <ListPage />,
          loader: listPageLoader,
        },
        {
          path: "/:id",
          element: <SinglePage />,
          loader: singlePageLoader,
        },

        {
          path: "/register",
          element: <Register />,
        },
        {
          path: "/login",
          element: <Login />,
        },
      ],
    },
    {
      path: "/",
      element: <RequireAuth />,
      errorElement: <RouteError />,
      children: [
        {
          path: "/profile",
          element: <ProfilePage />,
          loader: profilePageLoader,
        },
        {
          path: "/profile/update",
          element: <ProfileUpdatePage />,
        },
        {
          path: "/edit/:id",
          element: <NewPostPage />,
          loader: singlePageLoader,
        },
        {
          path: "/add",
          element: <NewPostPage />,
        },
      ],
    },
  ]);

function App() {
  return <Suspense fallback={<p role="status">Loading page...</p>}><RouterProvider router={router} /></Suspense>;
}

export default App;
