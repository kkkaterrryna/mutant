import { StrictMode, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider, useLocation } from "react-router";
import "./index.css";
import { StoreProvider } from "./store";
import { BagDrawer, Footer, Header, SearchOverlay, Toasts, useFitDisplay } from "./layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductPage from "./pages/Product";
import { Collections, Finishes, Looks } from "./pages/Discover";
import { Bag, Checkout, OrderView, SearchPage, Wishlist } from "./pages/Commerce";
import { About, Account, Help, NotFound } from "./pages/Info";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}

function Shell() {
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.lang = "en"; }, []);
  useFitDisplay(pathname);
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <Header />
      <main id="main" key={pathname} className="page-in flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <BagDrawer />
      <SearchOverlay />
      <Toasts />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/shop", element: <Shop /> },
      { path: "/shop/:cat", element: <Shop /> },
      { path: "/collections", element: <Collections /> },
      { path: "/collections/:id", element: <Shop /> },
      { path: "/finish", element: <Finishes /> },
      { path: "/looks", element: <Looks /> },
      { path: "/product/:id", element: <ProductPage /> },
      { path: "/search", element: <SearchPage /> },
      { path: "/wishlist", element: <Wishlist /> },
      { path: "/bag", element: <Bag /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/order/:id", element: <OrderView /> },
      { path: "/account", element: <Account /> },
      { path: "/account/orders/:order", element: <Account /> },
      { path: "/account/:tab", element: <Account /> },
      { path: "/about", element: <About /> },
      { path: "/help/:page", element: <Help /> },
      { path: "*", element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  </StrictMode>,
);
