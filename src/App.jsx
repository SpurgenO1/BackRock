import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import Home from './pages/store/Home.jsx'
import Products from './pages/store/Products.jsx'
import ProductDetail from './pages/store/ProductDetail.jsx'
import Cart from './pages/store/Cart.jsx'
import Checkout from './pages/store/Checkout.jsx'
import OrderSuccess from './pages/store/OrderSuccess.jsx'
import About from './pages/store/About.jsx'
import Contact from './pages/store/Contact.jsx'
import Login from './pages/store/Login.jsx'
import AdminDashboard from './pages/admin/Dashboard.jsx'
import AdminProducts from './pages/admin/Products.jsx'
import AddProduct from './pages/admin/AddProduct.jsx'
import POS from './pages/pos/POS.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/pos" element={<POS />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AddProduct />} />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  )
}
