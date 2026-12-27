
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'
import CustomerDashboard from './CustomerDashboard'
const products = [
  { name: 'Macadamia Nuts', category: 'Our Specialty', price: 'Rs. 1,200 / kg', emoji: '🥜', description: 'Premium macadamia nuts, carefully selected for freshness and quality.' },
  { name: 'Fresh Tomatoes', category: 'Vegetables', price: 'Rs. 80 / kg', emoji: '🍅', description: 'Fresh, juicy tomatoes, perfect for cooking and salads.' },
  { name: 'Fresh Apples', category: 'Fruits', price: 'Rs. 180 / kg', emoji: '🍎', description: 'Crisp and delicious apples for a healthy snack.' },
  { name: 'Fresh Carrots', category: 'Vegetables', price: 'Rs. 80 / kg', emoji: '🥕', description: 'Fresh carrots, full of natural goodness.' },
  { name: 'Green Spinach', category: 'Vegetables', price: 'Rs. 50 / bunch', emoji: '🥬', description: 'Fresh green spinach for healthy meals.' },
  { name: 'Fresh Bananas', category: 'Fruits', price: 'Rs. 120 / dozen', emoji: '🍌', description: 'Naturally sweet bananas, selected for freshness.' },
  { name: 'Cauliflower', category: 'Vegetables', price: 'Rs. 100 / piece', emoji: '🥦', description: 'Fresh cauliflower for delicious home-cooked meals.' },
  { name: 'Fresh Oranges', category: 'Fruits', price: 'Rs. 160 / kg', emoji: '🍊', description: 'Juicy oranges with a refreshing citrus taste.' },
  { name: 'Fresh Potatoes', category: 'Vegetables', price: 'Rs. 60 / kg', emoji: '🥔', description: 'Quality potatoes for everyday cooking.' },
  { name: 'Fresh Cucumbers', category: 'Vegetables', price: 'Rs. 70 / kg', emoji: '🥒', description: 'Crisp cucumbers, perfect for salads.' },
  { name: 'Green Grapes', category: 'Fruits', price: 'Rs. 250 / kg', emoji: '🍇', description: 'Sweet grapes for a refreshing treat.' },
  { name: 'Fresh Lemons', category: 'Fruits', price: 'Rs. 100 / kg', emoji: '🍋', description: 'Fresh lemons for drinks and cooking.' },
]

type Product = typeof products[number]

function App() {
  const [search, setSearch] = useState('')
  const [user, setUser] = useState<any>(null)
const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
const [authLoading, setAuthLoading] = useState(false)
const [authError, setAuthError] = useState('')
const [authMessage, setAuthMessage] = useState('')
const [checkoutOpen, setCheckoutOpen] = useState(false)
const [myOrdersOpen, setMyOrdersOpen] = useState(false)
const [myOrders, setMyOrders] = useState<any[]>([])
const [dashboardOpen, setDashboardOpen] = useState(false)
const [ordersLoading, setOrdersLoading] = useState(false)

const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()

  if (!user || cartItems.length === 0) {
    alert('Please log in and add products to your cart.')
    return
  }

  const form = new FormData(e.currentTarget)

  const customerName = String(form.get('customerName') || '')
  const phone = String(form.get('phone') || '')
  const fulfillmentMethod = String(form.get('fulfillmentMethod'))
  const address = String(form.get('address') || '')
  const personalRequest = String(form.get('request') || '')
  const paymentMethod = String(form.get('paymentMethod'))

  if (fulfillmentMethod === 'delivery' && !address.trim()) {
    alert('Please enter your delivery address.')
    return
  }

  if (paymentMethod === 'online') {
    alert('Online payment is not connected yet. Please select Cash on Delivery.')
    return
  }

  const items = cartItems.map(product => ({
    name: product.name,
    price: product.price,
    quantity: cart[product.name],
    line_total:
      Number(product.price.replace(/[^\d]/g, '')) *
      cart[product.name],
  }))
  const confirmed = window.confirm(
  'Are you sure you want to place this order?'
)

if (!confirmed) {
  return
}
  const { error } = await supabase.from('orders').insert({
    user_id: user.id,
    customer_name: customerName,
    phone,
    delivery_address: address || null,
    fulfillment_method: fulfillmentMethod,
    payment_method: paymentMethod,
    personal_request: personalRequest,
    items,
    total: cartTotal,
  })

  if (error) {
    alert('Could not place your order: ' + error.message)
    return
  }

  alert('Your order has been placed successfully!')
  setCart({})
  setCheckoutOpen(false)
}

const loadMyOrders = async () => {
  if (!user) return

  setOrdersLoading(true)

  try {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession()

    if (sessionError) throw sessionError

    const token = sessionData.session?.access_token

    if (!token) {
      throw new Error('Please log in again.')
    }

    const response = await fetch(
      'http://localhost:5000/api/orders',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Could not load orders.')
    }

    setMyOrders(result.orders || [])
  } catch (error) {
    alert(
      error instanceof Error
        ? error.message
        : 'Could not load orders.'
    )
  } finally {
    setOrdersLoading(false)
  }
}

 


useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    const currentUser = data.session?.user ?? null
    setUser(currentUser)
    setDashboardOpen(Boolean(currentUser))
  })

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    const currentUser = session?.user ?? null
    setUser(currentUser)
    setDashboardOpen(Boolean(currentUser))
  })

  return () => subscription.unsubscribe()
}, [])
const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  setAuthError('')
  setAuthMessage('')
  setAuthLoading(true)

  const form = new FormData(e.currentTarget)
  const email = String(form.get('email'))
  const password = String(form.get('password'))

  try {
    if (authMode === 'register') {
      const fullName = String(form.get('fullName'))
      const phone = String(form.get('phone'))

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
          },
        },
      })

      if (error) throw error

      setAuthMessage('Registration successful! Check your email to confirm your account.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      setLoginOpen(false)
setDashboardOpen(true)
setAuthMessage('Welcome back!')
    }
  } catch (error) {
    setAuthError(error instanceof Error ? error.message : 'Something went wrong.')
  } finally {
    setAuthLoading(false)
  }
}
const [selected, setSelected] = useState<Product | null>(null)
const [loginOpen, setLoginOpen] = useState(false)
const [cartOpen, setCartOpen] = useState(false)
const [cart, setCart] = useState<Record<string, number>>({})

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  )
  const addToCart = (product: Product) => {
  setCart(previous => ({
    ...previous,
    [product.name]: (previous[product.name] || 0) + 1
  }))
}

const updateQuantity = (name: string, change: number) => {
  setCart(previous => {
    const newQuantity = (previous[name] || 0) + change
    const updated = { ...previous }

    if (newQuantity <= 0) {
      delete updated[name]
    } else {
      updated[name] = newQuantity
    }

    return updated
  })
}

const cartItems = products.filter(product => cart[product.name])

const cartCount = Object.values(cart).reduce(
  (total, quantity) => total + quantity, 0
)

const cartTotal = cartItems.reduce((total, product) => {
  const price = Number(product.price.replace(/[^\d]/g, ''))
  return total + price * cart[product.name]
}, 0)

  const requireLogin = () => {
    setSelected(null)
    setCartOpen(false)
    setLoginOpen(true)
  }

 if (dashboardOpen && user) {
  return (
    <CustomerDashboard
      user={user}
      orders={myOrders}
      loading={ordersLoading}
      cartCount={cartCount}
      onBack={() => setDashboardOpen(false)}
      onOpenCart={() => setCartOpen(true)}
      onRefresh={loadMyOrders}
      onLogout={async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
          alert(error.message)
        } else {
          setUser(null)
          setDashboardOpen(false)
          setMyOrdersOpen(false)
        }
      }}
    />
  )
}

 

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-mark">B</span>
          <span>Bimirekrishi<small>FRESH FROM NATURE</small></span>
        </a>

        <nav>
          <a href="#">Home</a>
          <a href="#products">Products</a>
          <a href="#about">About Us</a>
        </nav>

        <div className="nav-actions">
          <input
            className="search-bar"
            placeholder="Search products..."
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              document.getElementById('products')?.scrollIntoView()
            }}
          />
 
{user ? (
  <div className="account-menu">
    <span className="login-button">
      Hi, {user.user_metadata?.full_name || user.email}
    </span>

<button
  className="login-button"
  onClick={() => {
    setMyOrdersOpen(true)
    loadMyOrders()
  }}
>
  My Orders
</button>
<button
  className="login-button"
  onClick={() => {
    setDashboardOpen(true)
    loadMyOrders()
  }}
>
  My Dashboard
</button>
    <button
      className="login-button"
      onClick={async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
          alert(error.message)
        } else {
          setUser(null)
          setMyOrdersOpen(false)
        }
      }}
    >
      Logout
    </button>
  </div>
) : (
  <button
    className="login-button"
    onClick={() => {
      setAuthMode('login')
      setLoginOpen(true)
    }}
  >
    Login
  </button>
)}
          <button className="cart-button" onClick={() => setCartOpen(true)}>
  My Cart 🛒 ({cartCount})
</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">A LITTLE FRESHNESS EVERY DAY</span>
            <h1>Fresh From Farm,<br />Straight to Your Home.</h1>
            <p>
              Discover fresh fruits, vegetables and our specialty
              macadamia nuts. Carefully selected for your family
              in Fulbari, Pokhara.
            </p>
            <a href="#products" className="shop-button">Explore Products →</a>
            <div className="hero-note">✓ Fresh produce &nbsp; ✓ Local store &nbsp; ✓ Customer care</div>
          </div>

          <div className="farm-scene">
            <div className="sun">☀️</div>
            <div className="farm-house">
              <div className="roof"></div>
              <div className="house">
                <div className="shop-sign">BIMIREKRISHI FARM SHOP</div>
                <div className="window"></div>
                <div className="door"></div>
              </div>
            </div>
            <div className="farm-ground">🌳 &nbsp; 🥕 &nbsp; 🌱 &nbsp; 🍅 &nbsp; 🌳</div>
            <div className="scene-caption">Welcome to our store</div>
          </div>
        </section>

        <section className="special-section">
          <span className="eyebrow">OUR SPECIAL PICKS</span>
          <h2>Freshness Worth Sharing</h2>
          <div className="special-grid">
            <button className="special-card nut-card" onClick={() => setSelected(products[0])}>
              <span className="special-emoji">🥜</span>
              <span><small>OUR SPECIALTY</small><strong>Macadamia Nuts</strong><p>Premium quality, carefully selected.</p>Discover more →</span>
            </button>
            <button className="special-card tomato-card" onClick={() => setSelected(products[1])}>
              <span className="special-emoji">🍅</span>
              <span><small>FARM FRESH</small><strong>Fresh Tomatoes</strong><p>Fresh, juicy and ready for your kitchen.</p>Discover more →</span>
            </button>
          </div>
        </section>

        <section className="products-section" id="products">
          <span className="eyebrow">FRESHNESS YOU CAN TRUST</span>
          <h2>Explore Our Products</h2>
          <p className="section-description">
            Choose a product to see its price and description.
          </p>

          <div className="product-grid">
            {filteredProducts.map(product => (
              <article className="product-card" key={product.name}>
                <button className="product-click" onClick={() => setSelected(product)}>
                  <div className="product-image"><span>{product.emoji}</span></div>
                  <div className="product-info">
                    <span className="category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <span className="view-details">View product →</span>
                  </div>
                </button>
              </article>
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <p className="empty-message">No products found. Try another search.</p>
          )}
        </section>

        
<section className="about-section" id="about">
  <div className="about-icon">🏡</div>
  <div>
    <span className="eyebrow">OUR STORY</span>
    <h2>17 Years of Trust, Freshness & Quality</h2>
    <p>
      Welcome to Bimirekrishi! For 17 years, we have been
      serving our community with a commitment to freshness,
      quality and customer satisfaction.
    </p>
    <p>
      Located in Bhalam, Pokhara, Nepal, Bimirekrishi is
      dedicated to bringing fresh fruits, vegetables and
      quality products closer to your home.
    </p>
    <p>
      From everyday vegetables to our specialty macadamia
      nuts, we aim to make fresh shopping simple and convenient.
    </p>
    <strong className="history-note">
      17 Years of Experience • Quality You Can Trust
    </strong>
  </div>
</section>


        <section className="service-section">
          <h2>Shopping Made Convenient</h2>
          <div className="service-grid">
            <div>🚚<h3>Home Delivery</h3><p>Get fresh products delivered to your home.</p></div>
            <div>🏪<h3>Store Pickup</h3><p>Order ahead and collect from our store.</p></div>
            <div>💳<h3>Payment Options</h3><p>Cash and online payment options are planned.</p></div>
          </div>
        </section>
      </main>

<footer id="contact">
  <div className="footer-grid">
    <div>
      <h2>🌱 Bimirekrishi</h2>
      <p>Freshness from our place to yours.</p>
      <p>17 Years of Trust & Quality.</p>
    </div>

    <div>
      <h3>Visit Our Store</h3>
      <p>📍 Bhalam, Pokhara, Nepal</p>
    </div>

    <div>
      <h3>Contact Us</h3>
      <p>📞 9856038943</p>
      <p>✉️ bimirekrishi19@gmail.com</p>
      <a href="tel:9856038943">Call Our Store</a>
      <a href="mailto:bimirekrishi19@gmail.com">Email Us</a>
    </div>

    <div>
      <h3>Quick Links</h3>
      <a href="#">Home</a>
      <a href="#products">Products</a>
      <a href="#about">About Us</a>
    </div>
  </div>

  <div className="copyright">
    © 2026 Bimirekrishi. All rights reserved.
  </div>
</footer>


      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="product-modal" onClick={e => e.stopPropagation()}>
            <button className="close-button" onClick={() => setSelected(null)}>×</button>
            <div className="modal-product-image">{selected.emoji}</div>
            <span className="category">{selected.category}</span>
            <h2>{selected.name}</h2>
            <strong className="modal-price">{selected.price}</strong>
            <p>{selected.description}</p>
            <div className="modal-actions">
              <button
  className="shop-button"
  onClick={() => {
    addToCart(selected)
    setSelected(null)
    setCartOpen(true)
  }}
>
  Add to Cart
</button>

<button
  className="order-button"
  onClick={() => {
    addToCart(selected)
    setSelected(null)
    setCartOpen(true)
  }}
>
  Order Now
</button>
            </div>
            <small className="modal-note">Login is required to continue with ordering.</small>
          </div>
        </div>
      )}
      {cartOpen && (
  <div className="modal-backdrop" onClick={() => setCartOpen(false)}>
    <div className="cart-modal" onClick={e => e.stopPropagation()}>
      <button className="close-button" onClick={() => setCartOpen(false)}>
        ×
      </button>

      <h2>My Shopping Cart 🛒</h2>

      {cartItems.length === 0 ? (
        <p>Your cart is empty. Explore our fresh products!</p>
      ) : (
        <>
          {cartItems.map(product => (
            <div className="cart-line" key={product.name}>
              <div>
                <strong>{product.emoji} {product.name}</strong>
                <p>{product.price}</p>
                <p>
                  Subtotal: Rs. {Number(
                    product.price.replace(/[^\d]/g, '')
                  ) * cart[product.name]}
                </p>
              </div>

              <div className="quantity-controls">
                <button onClick={() => updateQuantity(product.name, -1)}>
                  −
                </button>
                <span>{cart[product.name]}</span>
                <button onClick={() => updateQuantity(product.name, 1)}>
                  +
                </button>
              </div>
            </div>
          ))}

          <h3 className="cart-total">
            Total: Rs. {cartTotal.toLocaleString('en-IN')}
          </h3>

         <button
  className="shop-button"
  onClick={() => {
    if (!user) {
      setCartOpen(false)
      setAuthMode('login')
      setLoginOpen(true)
      return
    }

    setCartOpen(false)
    setCheckoutOpen(true)
  }}
>
  Proceed to Checkout
</button>
        </>
      )}
    </div>
  </div>
)}
      
{loginOpen && (
  <div className="modal-backdrop" onClick={() => setLoginOpen(false)}>
    <div className="login-modal" onClick={e => e.stopPropagation()}>
      <button
        className="close-button"
        onClick={() => setLoginOpen(false)}
      >
        ×
      </button>

      <div className="login-logo">B</div>

      <h2>Welcome to Bimirekrishi</h2>

      <p>
        {authMode === 'login'
          ? 'Sign in to continue shopping.'
          : 'Create your Bimirekrishi customer account.'}
      </p>

      <form onSubmit={handleAuth}>
        {authMode === 'register' && (
          <>
            <label>Full Name</label>
            <input
              name="fullName"
              required
              placeholder="Enter your full name"
            />

            <label>Phone Number</label>
            <input
              name="phone"
              type="tel"
              required
              placeholder="Enter your phone number"
            />
          </>
        )}

        <label>Email Address</label>
        <input
          name="email"
          type="email"
          required
          placeholder="Enter your email"
        />

        <label>Password</label>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          placeholder="Enter your password"
        />

        <button
          className="shop-button login-submit"
          type="submit"
          disabled={authLoading}
        >
          {authLoading
            ? 'Please wait...'
            : authMode === 'login'
              ? 'Login'
              : 'Create Account'}
        </button>
      </form>

      {authError && (
        <p style={{ color: 'red' }}>{authError}</p>
      )}

      {authMessage && (
        <p style={{ color: 'green' }}>{authMessage}</p>
      )}

      <p className="signup-note">
        {authMode === 'login'
          ? 'New customer?'
          : 'Already have an account?'}
        {' '}
        <button
          type="button"
          onClick={() => {
            setAuthMode(authMode === 'login' ? 'register' : 'login')
            setAuthError('')
            setAuthMessage('')
          }}
        >
          {authMode === 'login' ? 'Create Account' : 'Login'}
        </button>
      </p>
    </div>
  </div>
)}
{myOrdersOpen && (
  <div
    className="modal-backdrop"
    onClick={() => setMyOrdersOpen(false)}
  >
    <div
      className="cart-modal"
      onClick={e => e.stopPropagation()}
    >
      <button
        className="close-button"
        onClick={() => setMyOrdersOpen(false)}
      >
        ×
      </button>

      <h2>My Orders</h2>

      {ordersLoading ? (
        <p>Loading your orders...</p>
      ) : myOrders.length === 0 ? (
        <p>You haven't placed any orders yet.</p>
      ) : (
        myOrders.map(order => (
          <div className="my-order-card" key={order.id}>
            <h3>Order #{order.id.slice(0, 8)}</h3>

            <p>
              Date: {new Date(order.created_at).toLocaleString()}
            </p>

            <p>
              Status: {order.status.replace(/_/g, ' ')}
            </p>

            {Array.isArray(order.items) &&
              order.items.map((item: any, index: number) => (
                <p key={index}>
                  {item.name} × {item.quantity}
                </p>
              ))}

            <strong>
              Total: Rs. {Number(order.total).toLocaleString('en-IN')}
            </strong>
          </div>
        ))
      )}
    </div>
  </div>
)}
{checkoutOpen && (
  <div className="modal-overlay">
    <div className="modal-content">
      <button
        className="close-button"
        onClick={() => setCheckoutOpen(false)}
      >
        ✕
      </button>

      <h2>Complete Your Order</h2>
<p>Please provide your delivery details.</p>

<div className="checkout-summary">
  <h3>Order Summary</h3>

  {cartItems.map((item) => {
    const quantity = cart[item.name]
    const price = Number(item.price.replace(/[^\d]/g, ''))

    return (
      <div key={item.name} className="cart-item">
        <span>
          {item.emoji} {item.name} × {quantity}
        </span>
        <strong>
          Rs. {(price * quantity).toLocaleString('en-IN')}
        </strong>
      </div>
    )
  })}

  <hr />

  <h3>Total: Rs. {cartTotal.toLocaleString('en-IN')}</h3>
</div>


      <form onSubmit={handleCheckout}>
        <label>Full Name</label>
        <input
          name="customerName"
          type="text"
          defaultValue={user?.user_metadata?.full_name || ''}
          required
        />

        <label>Phone Number</label>
        <input
          name="phone"
          type="tel"
          placeholder="Your phone number"
          required
        />

        <label>Delivery Method</label>
        <select name="fulfillmentMethod" required>
          <option value="delivery">Home Delivery</option>
          <option value="pickup">Store Pickup</option>
        </select>

        <label>Delivery Address</label>
        <textarea
          name="address"
          placeholder="Enter your delivery address"
          rows={3}
        />

        <label>Personal Request</label>
        <textarea
          name="request"
          placeholder="Any special requests for your order?"
          rows={3}
        />

        <label>Payment Method</label>
        <select name="paymentMethod" required>
          <option value="cod">Cash on Delivery</option>
          <option value="online">Online Payment</option>
        </select>

        <button type="submit" className="shop-button">
          Continue
        </button>
      </form>
    </div>
  </div>
)}

</div>
)
}

export default App

