
import { useState } from 'react'

type CustomerDashboardProps = {
  user: any
  orders: any[]
  loading: boolean
  cartCount: number
  onBack: () => void
  onOpenCart: () => void
  onRefresh: () => void
  onLogout: () => void
}

function CustomerDashboard({
  user,
  orders,
  loading,
  cartCount,
  onBack,
  onOpenCart,
  onRefresh,
  onLogout,
}: CustomerDashboardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activePage, setActivePage] = useState('home')
  const [expandedOrderId, setExpandedOrderId] = useState<string | number | null>(null)

  const openPage = (page: string) => {
    setActivePage(page)
    setMenuOpen(false)
  }

  return (
    <div className="customer-dashboard">

      <header className="dashboard-header">
        <h1>🌱 Bimirekrishi</h1>

        <button
          className="hamburger-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open navigation menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </header>

      {menuOpen && (
        <nav className="customer-menu">
          <button onClick={() => openPage('home')}>🏡 Home</button>
          <button onClick={onOpenCart}>🛒 My Cart ({cartCount})</button>
          <button onClick={() => openPage('orders')}>📦 My Orders</button>
          <button onClick={() => openPage('profile')}>👤 My Profile</button>
        </nav>
      )}

      {activePage === 'home' && (
        <>
          <section className="customer-hero">
            <span>FRESH FROM NATURE 🌿</span>
            <h2>
              Welcome, {user?.user_metadata?.full_name || 'Customer'}!
            </h2>
            <p>
              Fresh fruits, vegetables and quality products
              are waiting for you.
            </p>

            <button onClick={onBack}>
              Explore Our Store →
            </button>
          </section>

          <section className="customer-home-grid">
            <button onClick={onOpenCart}>
              <span>🛒</span>
              <strong>My Cart</strong>
              <small>{cartCount} items</small>
            </button>

            <button onClick={() => openPage('orders')}>
              <span>📦</span>
              <strong>My Orders</strong>
              <small>{orders.length} orders</small>
            </button>

            <button onClick={() => openPage('profile')}>
              <span>👤</span>
              <strong>My Profile</strong>
              <small>Account details</small>
            </button>
          </section>

          <section className="dashboard-orders">
            <h2>Recent Order</h2>

            {loading ? (
              <p>Loading your orders...</p>
            ) : orders.length === 0 ? (
              <p>You haven't placed any orders yet.</p>
            ) : (
              <article className="dashboard-order-card">
                <h3>Order #{String(orders[0].id).slice(0, 8)}</h3>
                <p>
                  Status: {String(orders[0].status || 'Pending').replace(/_/g, ' ')}
                </p>
                <strong>
                  Total: Rs. {Number(orders[0].total).toLocaleString('en-IN')}
                </strong>
                <button onClick={() => openPage('orders')}>
                  View All Orders
                </button>
              </article>
            )}
          </section>
        </>
      )}

      {activePage === 'orders' && (
        <section className="dashboard-orders">
          <div className="dashboard-orders-heading">
            <h2>My Orders</h2>
            <button onClick={onRefresh}>Refresh</button>
          </div>

          {loading ? (
            <p>Loading your orders...</p>
          ) : orders.length === 0 ? (
            <p>You haven't placed any orders yet.</p>
          ) : (
            orders.map(order => {
              const isExpanded = expandedOrderId === order.id

              return (
                <article className="dashboard-order-card" key={order.id}>
                  <button
                    className="order-summary-button"
                    onClick={() =>
                      setExpandedOrderId(isExpanded ? null : order.id)
                    }
                    aria-expanded={isExpanded}
                  >
                    <span>
                      <strong>Order #{String(order.id).slice(0, 8)}</strong>
                      <small>
                        {new Date(order.created_at).toLocaleDateString()}
                      </small>
                    </span>

                    <span className="order-summary-right">
                      <span className="order-status">
                        {String(order.status || 'Pending').replace(/_/g, ' ')}
                      </span>
                      <span>{isExpanded ? '▲' : '▼'}</span>
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="order-expanded-details">
                      <p>
                        <strong>Date:</strong>{' '}
                        {new Date(order.created_at).toLocaleString()}
                      </p>

                      <p>
                        <strong>Fulfillment:</strong>{' '}
                        {String(order.fulfillment_method || 'Not specified')}
                      </p>

                      <p>
                        <strong>Payment:</strong>{' '}
                        {String(order.payment_method || 'Not specified')}
                      </p>

                      <h4>Items</h4>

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
                  )}
                </article>
              )
            })
          )}
        </section>
      )}

      {activePage === 'profile' && (
        <section className="dashboard-profile">
          <h2>My Profile</h2>

          <p>
            <strong>Name:</strong>{' '}
            {user?.user_metadata?.full_name || 'Not provided'}
          </p>

          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          <p>
            <strong>Phone:</strong>{' '}
            {user?.user_metadata?.phone || 'Not provided'}
          </p>

          <button className="dashboard-logout" onClick={onLogout}>
            Logout
          </button>
        </section>
      )}

    </div>
  )
}

export default CustomerDashboard
