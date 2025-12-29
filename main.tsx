import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Switch, Route } from "wouter";
import "./index.css";
import { SWRConfig } from "swr";
import { fetcher } from "./lib/fetcher";
import { Toaster } from "@/components/ui/toaster";
import MainNav from "@/components/layout/MainNav";
import MobileNav from "@/components/layout/MobileNav";
import Footer from "@/components/layout/Footer";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateListing from "./pages/CreateListing";
import ListingDetails from "./pages/ListingDetails";
import EditListing from "./pages/EditListing";
import Profile from "./pages/Profile";
import Messages from "./pages/Messages";
import Admin from "./pages/Admin";
import Category from "./pages/Category";
import Saved from "./pages/Saved";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import SellerProfile from "./pages/SellerProfile";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SWRConfig value={{ fetcher }}>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="container mx-auto px-4 py-8 pb-24 md:pb-8 flex-1">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/create" component={CreateListing} />
            <Route path="/listing/:id" component={ListingDetails} />
            <Route path="/edit-listing/:id" component={EditListing} />
            <Route path="/profile" component={Profile} />
            <Route path="/messages" component={Messages} />
            <Route path="/admin" component={Admin} />
            <Route path="/saved" component={Saved} />
            <Route path="/contact" component={Contact} />
            <Route path="/about" component={About} />
            <Route path="/terms" component={Terms} />
            <Route path="/privacy" component={Privacy} />
            <Route path="/seller/:id">
              {(params) => <SellerProfile params={params} />}
            </Route>
            <Route path="/category/:slug">
              {(params) => <Category params={params} />}
            </Route>
            <Route>404 Page Not Found</Route>
          </Switch>
        </main>
        <Footer />
        <MobileNav />
        <Toaster />
      </div>
    </SWRConfig>
  </StrictMode>
);
