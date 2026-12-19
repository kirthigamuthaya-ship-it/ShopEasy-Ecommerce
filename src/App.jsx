import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams
} from "react-router-dom";
import "./App.css";

function Store() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState(
    () => JSON.parse(localStorage.getItem("shopEasyCart") || "[]")
  );
  const [wishlist, setWishlist] = useState(
    () => JSON.parse(localStorage.getItem("shopEasyWishlist") || "[]")
  );
  const [orders, setOrders] = useState(
    () => JSON.parse(localStorage.getItem("shopEasyOrders") || "[]")
  );
  const [recent, setRecent] = useState(
    () => JSON.parse(localStorage.getItem("shopEasyRecent") || "[]")
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [dark, setDark] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [showWishlist, setShowWishlist] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(data => setProducts(data))
      .catch(() => notify("Products could not be loaded"))
      .finally(() => setLoading(false));

    fetch("https://fakestoreapi.com/products/categories")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem("shopEasyCart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("shopEasyWishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("shopEasyOrders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("shopEasyRecent", JSON.stringify(recent));
  }, [recent]);

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  }

  function addToCart(product) {
    setCart(prev => {
      const exists = prev.find(item => item.id === product.id);

      if (exists) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });

    notify("Added to your cart!");
  }

  function changeQuantity(id, amount) {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  function toggleWishlist(product) {
    setWishlist(prev =>
      prev.includes(product.id)
        ? prev.filter(id => id !== product.id)
        : [...prev, product.id]
    );

    notify("Wishlist updated!");
  }

  function viewProduct(product) {
    setRecent(prev => [
      product.id,
      ...prev.filter(id => id !== product.id)
    ].slice(0, 6));

    navigate(`/product/${product.id}`);
  }

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const finalTotal = Math.max(0, subtotal - discount);

  const filteredProducts = products
    .filter(product =>
      product.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter(product =>
      category === "all" || product.category === category
    )
    .filter(product =>
      !showWishlist || wishlist.includes(product.id)
    )
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      if (sort === "rating") return b.rating.rate - a.rating.rate;
      return 0;
    });

  function applyCoupon() {
    if (coupon.trim().toUpperCase() === "SAVE10" && subtotal > 0) {
      setDiscount(subtotal * 0.10);
      notify("10% discount applied!");
    } else {
      setDiscount(0);
      notify("Invalid coupon code!");
    }
  }

  function placeOrder() {
    if (cart.length === 0) {
      notify("Your cart is empty!");
      return;
    }

    const newOrder = {
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      items: cart,
      total: finalTotal
    };

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setDiscount(0);
    setCoupon("");
    notify("Order placed successfully!");
    navigate("/orders");
  }

  function ProductCard({ product }) {
    return (
      <div className="product-card">
        <button
          className="heart-btn"
          onClick={() => toggleWishlist(product)}
        >
          {wishlist.includes(product.id) ? "❤️" : "♡"}
        </button>

        <div
          className="image-box"
          onClick={() => viewProduct(product)}
        >
          <img src={product.image} alt={product.title} />
        </div>

        <span className="category">{product.category}</span>

        <h3>{product.title}</h3>

        <p className="rating">
          ⭐ {product.rating.rate} ({product.rating.count})
        </p>

        <div className="price-row">
          <strong>${product.price.toFixed(2)}</strong>

          <button onClick={() => addToCart(product)}>
            + Add
          </button>
        </div>

        <button
          className="details-btn"
          onClick={() => viewProduct(product)}
        >
          View Details
        </button>
      </div>
    );
  }

  function Home() {
    const deals = products.slice(0, 4);

    return (
      <>
        <section className="hero">
          <div>
            <span className="tag">WELCOME TO SHOPEASY</span>
            <h1>
              Shopping Made
              <br />
              <span>Simple & Special.</span>
            </h1>
            <p>
              Discover amazing products at amazing prices.
              Your favourite shopping destination!
            </p>

            <button
              className="primary-btn"
              onClick={() =>
                document.getElementById("products").scrollIntoView({
                  behavior: "smooth"
                })
              }
            >
              Shop Now →
            </button>
          </div>

          <div className="hero-icon">🛍️</div>
        </section>

        <section className="benefits">
          <div>🚚 <b>Easy Shopping</b></div>
          <div>🔒 <b>Secure Experience</b></div>
          <div>⭐ <b>Quality Products</b></div>
          <div>💜 <b>Customer First</b></div>
        </section>

        <section className="section">
          <div className="heading">
            <div>
              <span className="tag">SPECIAL COLLECTION</span>
              <h2>🔥 Today's Deals</h2>
            </div>
          </div>

          <div className="products-container">
            {deals.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        <section className="section" id="products">
          <div className="heading">
            <div>
              <span className="tag">DISCOVER MORE</span>
              <h2>Explore Products</h2>
              <p>Find your favourite products here.</p>
            </div>

            <button
              className="wishlist-filter"
              onClick={() => setShowWishlist(!showWishlist)}
            >
              {showWishlist ? "Show All Products" : "❤️ My Wishlist"}
            </button>
          </div>

          <div className="filter-section">
            <input
              placeholder="🔍 Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>

              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="default">Sort Products</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {loading ? (
            <p className="loading">Loading products...</p>
          ) : (
            <div className="products-container">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <p className="empty">No products found.</p>
          )}
        </section>

        <section className="section">
          <h2>🕒 Recently Viewed</h2>

          <div className="products-container">
            {recent.map(id => {
              const product = products.find(p => p.id === id);
              return product ? (
                <ProductCard key={id} product={product} />
              ) : null;
            })}
          </div>

          {recent.length === 0 && (
            <p>Products you view will appear here.</p>
          )}
        </section>
      </>
    );
  }

  function ProductDetails() {
    const { id } = useParams();
    const product = products.find(p => p.id === Number(id));

    if (loading) return <p className="loading">Loading...</p>;

    if (!product) return <h2 className="empty">Product not found.</h2>;

    return (
      <section className="details-page">
        <img src={product.image} alt={product.title} />

        <div>
          <span className="category">{product.category}</span>
          <h1>{product.title}</h1>
          <p className="rating">⭐ {product.rating.rate}</p>
          <h2 className="product-price">${product.price.toFixed(2)}</h2>
          <p>{product.description}</p>

          <button
            className="primary-btn"
            onClick={() => addToCart(product)}
          >
            Add to Cart 🛒
          </button>

          <button
            className="wishlist-filter"
            onClick={() => toggleWishlist(product)}
          >
            ❤️ Wishlist
          </button>
        </div>
      </section>
    );
  }

  function CartPage() {
    return (
      <section className="section">
        <h2>🛒 My Shopping Cart</h2>

        {cart.length === 0 ? (
          <div className="empty">
            <h3>Your cart is empty!</h3>
            <Link to="/" className="primary-btn">Continue Shopping</Link>
          </div>
        ) : (
          <>
            {cart.map(item => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.title} />

                <div>
                  <h3>{item.title}</h3>
                  <p>${item.price.toFixed(2)}</p>

                  <button onClick={() => changeQuantity(item.id, -1)}>
                    -
                  </button>

                  <b> {item.quantity} </b>

                  <button onClick={() => changeQuantity(item.id, 1)}>
                    +
                  </button>

                  <button
                    className="remove-btn"
                    onClick={() => changeQuantity(item.id, -item.quantity)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="summary">
              <h3>Order Summary</h3>
              <p>Subtotal: ${subtotal.toFixed(2)}</p>

              <div className="coupon-box">
                <input
                  placeholder="Enter SAVE10"
                  value={coupon}
                  onChange={e => setCoupon(e.target.value)}
                />
                <button onClick={applyCoupon}>Apply Coupon</button>
              </div>

              <p>Discount: ${discount.toFixed(2)}</p>
              <h2>Final Total: ${finalTotal.toFixed(2)}</h2>

              <button
                className="primary-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </section>
    );
  }

  function Checkout() {
    const [customerName, setCustomerName] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");

    return (
      <section className="section checkout">
        <h2>📦 Checkout</h2>
        <p>Enter your delivery details.</p>

        <form onSubmit={e => {
          e.preventDefault();
          if (cart.length === 0) {
            notify("Your cart is empty!");
            return;
          }
          placeOrder();
        }}>
          <input
            placeholder="Full Name"
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            required
          />

          <input
            placeholder="Phone Number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
          />

          <textarea
            placeholder="Delivery Address"
            value={address}
            onChange={e => setAddress(e.target.value)}
            required
          />

          <h3>Total: ${finalTotal.toFixed(2)}</h3>

          <p className="payment-note">
            Demo checkout only. No real payment will be collected.
          </p>

          <button className="primary-btn" type="submit">
            Place Order
          </button>
        </form>
      </section>
    );
  }

  function Orders() {
    return (
      <section className="section">
        <h2>📦 My Orders</h2>

        {orders.length === 0 ? (
          <p className="empty">No orders yet.</p>
        ) : (
          orders.map(order => (
            <div className="order-card" key={order.id}>
              <h3>Order #{order.id}</h3>
              <p>Date: {order.date}</p>
              <p>Total: ${order.total.toFixed(2)}</p>
              <p>Items: {order.items.length}</p>
              <b className="order-status">Order Placed ✓</b>
            </div>
          ))
        )}
      </section>
    );
  }

  return (
    <div className={dark ? "app dark" : "app"}>

      <nav className="navbar">
        <Link to="/" className="logo">Shop<span>Easy.</span></Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/cart">🛒 Cart ({cartCount})</Link>

          <button onClick={() => setDark(!dark)}>
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="*" element={<h2 className="empty">404 - Page Not Found</h2>} />
      </Routes>

      <footer>
        <h2>ShopEasy.</h2>
        <p>Your Shopping, Your Style, Your Happiness.</p>
        <p>© 2026 ShopEasy. All Rights Reserved.</p>
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Store />
    </BrowserRouter>
  );
}