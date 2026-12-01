import { useState, useMemo } from 'react'
import './App.css'

const CATEGORIES = ['Produce', 'Dairy', 'Meat', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Other']

const CATEGORY_ICONS = {
  Produce: '🥦', Dairy: '🧀', Meat: '🥩', Bakery: '🍞',
  Frozen: '🧊', Beverages: '🥤', Snacks: '🍿', Household: '🧹', Other: '🛒'
}

function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Milk', category: 'Dairy', qty: 2, price: 1.5, checked: false },
    { id: 2, name: 'Apples', category: 'Produce', qty: 6, price: 0.5, checked: false },
    { id: 3, name: 'Bread', category: 'Bakery', qty: 1, price: 2.0, checked: true },
  ])
  const [form, setForm] = useState({ name: '', category: 'Produce', qty: 1, price: '' })
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [budget, setBudget] = useState(50)
  const [editBudget, setEditBudget] = useState(false)

  const nextId = () => Math.max(0, ...items.map(i => i.id)) + 1

  const addItem = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setItems([...items, { ...form, id: nextId(), checked: false, price: parseFloat(form.price) || 0 }])
    setForm({ name: '', category: 'Produce', qty: 1, price: '' })
  }

  const toggleItem = (id) => setItems(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i))
  const removeItem = (id) => setItems(items.filter(i => i.id !== id))

  const filtered = useMemo(() => items.filter(i => {
    const catMatch = filter === 'All' || i.category === filter
    const searchMatch = i.name.toLowerCase().includes(search.toLowerCase())
    return catMatch && searchMatch
  }), [items, filter, search])

  const total = items.reduce((sum, i) => sum + (i.price * i.qty), 0)
  const spent = items.filter(i => i.checked).reduce((sum, i) => sum + (i.price * i.qty), 0)
  const remaining = budget - total
  const progress = Math.min((total / budget) * 100, 100)

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <h1>🛒 SmartShopper</h1>
          <span className="item-count">{items.filter(i => !i.checked).length} items left</span>
        </div>

        <div className="budget-section">
          <div className="budget-info">
            <span>Budget: </span>
            {editBudget ? (
              <input
                type="number"
                value={budget}
                onChange={e => setBudget(parseFloat(e.target.value) || 0)}
                onBlur={() => setEditBudget(false)}
                autoFocus
                className="budget-input"
              />
            ) : (
              <span className="budget-value" onClick={() => setEditBudget(true)}>£{budget.toFixed(2)} ✏️</span>
            )}
            <span className={`budget-remaining ${remaining < 0 ? 'over' : ''}`}>
              {remaining < 0 ? `£${Math.abs(remaining).toFixed(2)} over` : `£${remaining.toFixed(2)} left`}
            </span>
          </div>
          <div className="progress-bar">
            <div
              className={`progress-fill ${progress >= 100 ? 'over-budget' : progress > 80 ? 'warning' : ''}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="budget-breakdown">
            <span>Total: £{total.toFixed(2)}</span>
            <span>In cart: £{spent.toFixed(2)}</span>
          </div>
        </div>
      </header>

      <form className="add-form" onSubmit={addItem}>
        <input
          placeholder="Item name..."
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          className="input-name"
        />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <input
          type="number" min="1" placeholder="Qty"
          value={form.qty}
          onChange={e => setForm({ ...form, qty: parseInt(e.target.value) || 1 })}
          className="input-qty"
        />
        <input
          type="number" step="0.01" min="0" placeholder="£ price"
          value={form.price}
          onChange={e => setForm({ ...form, price: e.target.value })}
          className="input-price"
        />
        <button type="submit" className="btn-add">Add</button>
      </form>

      <div className="controls">
        <input
          className="search"
          placeholder="🔍 Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filters">
          {['All', ...CATEGORIES].map(c => (
            <button
              key={c}
              className={`filter-btn ${filter === c ? 'active' : ''}`}
              onClick={() => setFilter(c)}
            >
              {c !== 'All' ? CATEGORY_ICONS[c] : ''} {c}
            </button>
          ))}
        </div>
      </div>

      <div className="list">
        {filtered.length === 0 && (
          <div className="empty">No items found. Add something above!</div>
        )}
        {CATEGORIES.filter(cat => filtered.some(i => i.category === cat)).map(cat => (
          <div key={cat} className="category-group">
            <h3 className="category-heading">{CATEGORY_ICONS[cat]} {cat}</h3>
            {filtered.filter(i => i.category === cat).map(item => (
              <div key={item.id} className={`item ${item.checked ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItem(item.id)}
                />
                <span className="item-name">{item.name}</span>
                <span className="item-qty">x{item.qty}</span>
                <span className="item-price">£{(item.price * item.qty).toFixed(2)}</span>
                <button className="btn-remove" onClick={() => removeItem(item.id)}>✕</button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {items.some(i => i.checked) && (
        <div className="footer">
          <button className="btn-clear" onClick={() => setItems(items.filter(i => !i.checked))}>
            Clear checked ({items.filter(i => i.checked).length})
          </button>
        </div>
      )}
    </div>
  )
}

export default App
