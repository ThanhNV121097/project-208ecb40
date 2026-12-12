import { lazy, Suspense, type ReactNode } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import ContactDock from "./components/ContactDock";
import { Motion } from "./motion";
import RequireRole from "./components/RequireRole";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { T } from "./editable";
import { useSession } from "./lib/session";
import About from "./pages/About";
import Account from "./pages/Account";
import Bag from "./pages/Bag";
import Checkout from "./pages/Checkout";
import Contact from "./pages/Contact";
import Home from "./pages/Home";
import Order from "./pages/Order";
import Policy from "./pages/Policy";
import Product from "./pages/Product";
import Register from "./pages/Register";
import Shop from "./pages/Shop";
import SignIn from "./pages/SignIn";

// The management area is a file of its own, fetched when the owner opens it:
// imported here, every customer downloaded it before the first screen drew.
const AdminCategories = lazy(() => import("./pages/AdminCategories"));
const AdminOrder = lazy(() => import("./pages/AdminOrder"));
const AdminOrders = lazy(() => import("./pages/AdminOrders"));
const AdminOverview = lazy(() => import("./pages/AdminOverview"));
const AdminProduct = lazy(() => import("./pages/AdminProduct"));
const AdminProducts = lazy(() => import("./pages/AdminProducts"));
const AdminReviews = lazy(() => import("./pages/AdminReviews"));
const AdminSettings = lazy(() => import("./pages/AdminSettings"));
const AdminSignIn = lazy(() => import("./pages/AdminSignIn"));
const AdminTeam = lazy(() => import("./pages/AdminTeam"));

/**
 * Two sites in one address: the shop a customer visits, and the side the
 * bakery runs itself from.
 *
 * They do not share a shell. A customer's page sits inside the page's
 * measure, above the footer's cream panel; a management page sits in
 * <DashboardLayout>, which each of them brings with it. So the shop's routes
 * are children of one layout route and the management routes are not.
 *
 * THE HOME PAGE DRAWS ITS OWN HEADER. There the header lies across the top of
 * the hero photograph, so the hero places it (pages/Home.tsx); on every other
 * page it is the row above the content.
 */
function Shell() {
  const home = useLocation().pathname === "/";
  return (
    <div className="min-h-screen bg-ground font-body text-ink">
      {/* The motion the owner chose, on every page (src/motion). */}
      <Motion />
      {!home && <SiteHeader />}
      <main className="mx-auto max-w-page px-[var(--gutter)]"><Outlet /></main>
      <SiteFooter />
      <ContactDock />
    </div>
  );
}

/**
 * The management area's door, for the owner and the admins only. A visitor
 * who is not signed in is sent to the staff sign-in; one who is signed in as
 * a customer is told the area is not theirs. Through the scaffold's own
 * session (src/lib/session.ts) and nothing else.
 */
function Staff({ children }: { children: ReactNode }) {
  const session = useSession();
  if (!session) return <Navigate to="/admin/sign-in" replace />;
  return <RequireRole roles={["owner", "admin"]}>{children}</RequireRole>;
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 py-32 text-center">
      <T k="pages.notfound.title" as="h1" className="text-[length:var(--size-h1)] leading-[1.1] text-ink" />
      <T k="pages.notfound.line" as="p" className="max-w-[28rem] text-sm text-ink-soft" />
      <Link to="/shop" className="rounded-[var(--radius-sm)] bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"><T k="pages.bag.browse" /></Link>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={null}>
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:id" element={<Product />} />
        <Route path="/bag" element={<Bag />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:id" element={<Order />} />
        <Route path="/account" element={<Account />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/policies/returns" element={<Policy name="returns" />} />
        <Route path="/policies/delivery" element={<Policy name="delivery" />} />
        <Route path="/policies/privacy" element={<Policy name="privacy" />} />
        <Route path="/policies/terms" element={<Policy name="terms" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/sign-in" element={<AdminSignIn />} />
      <Route path="/admin" element={<Staff><AdminOverview /></Staff>} />
      <Route path="/admin/orders" element={<Staff><AdminOrders /></Staff>} />
      <Route path="/admin/orders/:id" element={<Staff><AdminOrder /></Staff>} />
      <Route path="/admin/products" element={<Staff><AdminProducts /></Staff>} />
      <Route path="/admin/products/:id" element={<Staff><AdminProduct /></Staff>} />
      <Route path="/admin/categories" element={<Staff><AdminCategories /></Staff>} />
      <Route path="/admin/reviews" element={<Staff><AdminReviews /></Staff>} />
      <Route path="/admin/team" element={<Staff><AdminTeam /></Staff>} />
      <Route path="/admin/settings" element={<Staff><AdminSettings /></Staff>} />
    </Routes>
    </Suspense>
  );
}
