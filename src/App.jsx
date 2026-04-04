import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import StaffRoute from './components/StaffRoute.jsx'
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
import PodQueue from './pages/admin/PodQueue.jsx'
import VendorCases from './pages/admin/VendorCases.jsx'
import PriceListsAdmin from './pages/admin/PriceListsAdmin.jsx'
import AnalyticsAdmin from './pages/admin/AnalyticsAdmin.jsx'
import CategoriesAdmin from './pages/admin/CategoriesAdmin.jsx'
import StaffOrders from './pages/admin/StaffOrders.jsx'
import StaffOrderDetail from './pages/admin/StaffOrderDetail.jsx'
import InventoryStock from './pages/admin/InventoryStock.jsx'
import StockTransfers from './pages/admin/StockTransfers.jsx'
import SalesReport from './pages/admin/SalesReport.jsx'
import SupportAdmin from './pages/admin/SupportAdmin.jsx'
import UsersAdmin from './pages/admin/UsersAdmin.jsx'
import SetupAdmin from './pages/admin/SetupAdmin.jsx'
import POS from './pages/pos/POS.jsx'
import Orders from './pages/account/Orders.jsx'
import OrderDetail from './pages/account/OrderDetail.jsx'
import Wishlist from './pages/account/Wishlist.jsx'
import Reviews from './pages/account/Reviews.jsx'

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
            <Route
              path="/account/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account/orders/:id"
              element={
                <ProtectedRoute>
                  <OrderDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account/reviews"
              element={
                <ProtectedRoute>
                  <Reviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pos"
              element={
                <StaffRoute>
                  <POS />
                </StaffRoute>
              }
            />
          </Route>
          <Route
            path="/admin"
            element={
              <StaffRoute>
                <AdminLayout />
              </StaffRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AddProduct />} />
            <Route path="pod-queue" element={<PodQueue />} />
            <Route path="vendor-cases" element={<VendorCases />} />
            <Route path="price-lists" element={<PriceListsAdmin />} />
            <Route path="analytics" element={<AnalyticsAdmin />} />
            <Route path="categories" element={<CategoriesAdmin />} />
            <Route path="orders" element={<StaffOrders />} />
            <Route path="orders/:id" element={<StaffOrderDetail />} />
            <Route path="inventory" element={<InventoryStock />} />
            <Route path="transfers" element={<StockTransfers />} />
            <Route path="sales" element={<SalesReport />} />
            <Route path="support" element={<SupportAdmin />} />
            <Route path="users" element={<UsersAdmin />} />
            <Route path="setup" element={<SetupAdmin />} />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  )
}
