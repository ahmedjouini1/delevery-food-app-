import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import TheNav from "./components/Header/TheNav";
import Sections from "./components/Sections/Sections";
import Cart from "./components/Cart/Cart";
import CartProvider from "./components/store/CartProvider";
import TheFooter from "./components/Footer/TheFooter";
import Login from "./components/Login.js/Login";
import Checkout from "./components/checkout/Checkout";
import ProtectedRoute from "./components/ProtectedRoute";
import Swal from "sweetalert2";
import Contact from "./components/cantact/ContactUs";
import Rate from "./components/rate/RateUs";
import Dashboard from "./components/dash/Dashboard";
import Settings from "./components/dash/Settings";
import Analytics from "./components/dash/Analytics";
import Products from "./components/dash/Products";
import ContactTable from "./components/dash/ContactTable";
import DeliveryPersonsTable from "./components/dash/DeliveryPersonsTable";
import Feedbacks from "./components/dash/Feedbacks";
import ContactMessages from "./components/dash/ContactMessages";
import Favorites from "./components/Favorites/Favorites";
import AdminUsers from "./components/dash/AdminUsers";
import MyOrders from "./components/orders/MyOrders";
import AdminOrders from "./components/dash/AdminOrders";

const App = () => {
  const [cartIsShown, setCartIsShown] = useState(false);

  const onShowCartHandler = () => {
    setCartIsShown(true);
  };

  const onCloseCartHandler = () => {
    setCartIsShown(false);
  };

  const onOrderHandler = () => {
    setCartIsShown(false);
    Swal.fire({
      title: "Successful!",
      text: "Your order is on the way",
      icon: "success",
    });
  };

  return (
    <CartProvider>
      <Router>
        {cartIsShown && (
          <Cart onCloseCart={onCloseCartHandler} onOrder={onOrderHandler} />
        )}
        
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/rate" element={<Rate />} />
          <Route path="/favorites" element={<Favorites />} />

          {/* Protected Admin Dashboard with Nested Routes */}
          <Route path="/dash/*" element={
            <ProtectedRoute requireAdmin={true}>
              <Dashboard />
            </ProtectedRoute>
          }>
            <Route path="users" element={<AdminUsers />} />
            <Route path="settings" element={<Settings />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="products" element={<Products />} />
            <Route path="contact-viewer" element={<ContactTable />} />
            <Route path="delivery-persons" element={<DeliveryPersonsTable />} />
            <Route path="feedbacks" element={<Feedbacks />} />
            <Route path="contact-messages" element={<ContactMessages />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>

          <Route 
            path="/" 
            element={
              <>
                <TheNav onShowCart={onShowCartHandler} />
                <Sections />
                <TheFooter />
              </>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </CartProvider>
  );
};

export default App;
