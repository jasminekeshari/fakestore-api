import { useEffect, useState, useMemo, useRef } from 'react'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(() => {
    return localStorage.getItem('selectedCategory') || 'all'
  })
  const [sortOption, setSortOption] = useState(() => {
    return localStorage.getItem('sortOption') || ''
  })

  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [selectedProduct, setSelectedProduct] = useState(null)

  // throttling flag for input change
  const throttleRef = useRef(false)

  // Persist selectedCategory and sortOption
  useEffect(() => {
    localStorage.setItem('selectedCategory', selectedCategory)
  }, [selectedCategory])

  useEffect(() => {
    localStorage.setItem('sortOption', sortOption)
  }, [sortOption])

  // Fetch products (respecting category)
  useEffect(() => {
    setLoading(true)
    setError(null)
    let url = 'https://fakestoreapi.com/products'
    if (selectedCategory !== 'all') {
      url = `https://fakestoreapi.com/products/category/${selectedCategory}`
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch products')
        return res.json()
      })
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error(err)
        setError(err.message || 'An error occurred')
      })
      .finally(() => setLoading(false))
  }, [selectedCategory])

  // Fetch categories
  useEffect(() => {
    fetch('https://fakestoreapi.com/products/categories')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch categories')
        return res.json()
      })
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error(err)
      })
  }, [])

  // Debounce searchQuery (apply search after user stops typing)
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput.trim())
    }, 500) // 500ms debounce

    return () => clearTimeout(handler)
  }, [searchInput])

  // Throttled input onChange handler: updates searchInput at most once every 200ms
  const handleSearchChange = (e) => {
    const val = e.target.value
    if (!throttleRef.current) {
      setSearchInput(val)
      throttleRef.current = true
      setTimeout(() => {
        throttleRef.current = false
      }, 200) // 200ms throttle
    }
    // if throttled, drop intermediate events; debounce will still catch final value
  }

  // Derived list: filter by searchQuery and sort
  const displayedProducts = useMemo(() => {
    let list = [...products]

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      list = list.filter((p) => p.title.toLowerCase().includes(q))
    }

    if (sortOption === 'price-asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortOption === 'price-desc') {
      list.sort((a, b) => b.price - a.price)
    } else if (sortOption === 'rating-desc') {
      list.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0))
    }

    return list
  }, [products, searchQuery, sortOption])

  // Modal close on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const styles = {
    container: { padding: '20px', maxWidth: 1200, margin: '0 auto' },
    controlsRow: {
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: '20px',
      alignItems: 'center'
    },
    controlGroup: { display: 'flex', gap: '8px', alignItems: 'center' },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))',
      gap: '20px'
    },
    card: {
      border: '1px solid #e3e3e3',
      borderRadius: '10px',
      padding: '12px',
      textAlign: 'center',
      background: '#fff',
      cursor: 'pointer',
      minHeight: 360,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    },
    image: { width: '100%', height: '200px', objectFit: 'contain' },
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modal: {
      width: '90%',
      maxWidth: 800,
      background: '#fff',
      borderRadius: 8,
      padding: 20,
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    spinner: {
      display: 'inline-block',
      width: 24,
      height: 24,
      border: '3px solid #ccc',
      borderTop: '3px solid #333',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  }

  return (


    <div style={styles.container}>
      <div style={styles.controlsRow}>
        <div style={styles.controlGroup}>
          <label>Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label>Sort:</label>
          <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
            <option value="">Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: High to Low</option>
          </select>
        </div>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
          <input
            type="search"
            placeholder="Search products..."
            defaultValue={searchInput}
            onChange={handleSearchChange}
            style={{ padding: '8px 10px', width: 260 }}
          />
        </div>
      </div>

      <h1 style={{ textAlign: 'center' }}>Fake Store products🏪</h1>

      {loading ? (
        <div style={{ textAlign: 'center', margin: 30 }}>
          <div style={styles.spinner} />
          <div style={{ marginTop: 10 }}>Loading products...</div>
        </div>
      ) : error ? (
        <div style={{ color: 'red', textAlign: 'center', margin: 20 }}>
          {error}
        </div>
      ) : (
        <div style={styles.grid}>
          {displayedProducts.map((product) => (
            <div
              key={product.id}
              style={styles.card}
              onClick={() => setSelectedProduct(product)}
              role="button"
            >
              <div>
                <img src={product.image} alt={product.title} style={styles.image} />
                <h3 style={{ fontSize: 16 }}>{product.title}</h3>
                <p style={{ margin: '6px 0' }}>
                  <b>Price:</b> ${product.price}
                </p>
                <p style={{ margin: '6px 0' }}>
                  <b>Category:</b> {product.category}
                </p>
              </div>

              <div style={{ marginTop: 8 }}>
                <p style={{ margin: 0 }}>
                  <b>Rating:</b> {product.rating?.rate ?? 'N/A'}⭐ (
                  {product.rating?.count ?? 0})
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProduct && (
        <div
          style={styles.modalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null)
          }}
        >
          <div style={styles.modal}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
              <img
                src={selectedProduct.image}
                alt={selectedProduct.title}
                style={{ width: 200, height: 200, objectFit: 'contain' }}
              />
              <div style={{ flex: 1 }}>
                <h2>{selectedProduct.title}</h2>
                <p style={{ marginTop: 8 }}>{selectedProduct.description}</p>
                <p>
                  <b>Price:</b> ${selectedProduct.price}
                </p>
                <p>
                  <b>Category:</b> {selectedProduct.category}
                </p>
                <p>
                  <b>Rating:</b> {selectedProduct.rating?.rate ?? 'N/A'}⭐ (
                  {selectedProduct.rating?.count ?? 0})
                </p>
                <div style={{ marginTop: 12 }}>
                  <button onClick={() => setSelectedProduct(null)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        /* small responsive improvements */
        @media (max-width: 600px) {
          .App { padding: 10px; }
        }
      `}</style>
    </div>
  )
}

export default App
