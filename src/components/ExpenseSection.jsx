import { useState, useRef } from 'react'
import { money } from '../utils/splitLogic.js'
import { categories, getIcon } from '../utils/categories.js'

function today() {
  return new Date().toISOString().slice(0, 10) // e.g. 2026-12-17
}

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function ExpenseSection({ people, expenses, onAdd, onUpdate, onDelete }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(today())
  const [excluded, setExcluded] = useState([]) // people who did NOT share this expense
  const [editingId, setEditingId] = useState(null) // null = adding, otherwise editing

  const formRef = useRef(null)

  const payer = paidBy || people[0] || ''
  const sharedBy = people.filter((p) => !excluded.includes(p))

  function toggleShare(name) {
    if (excluded.includes(name)) {
      setExcluded(excluded.filter((p) => p !== name))
    } else {
      setExcluded([...excluded, name])
    }
  }

  function resetForm() {
    setDescription('')
    setAmount('')
    setPaidBy('')
    setCategory('Food')
    setDate(today())
    setExcluded([])
    setEditingId(null)
  }

  // fill the form with the expense that is being edited
  function startEdit(expense) {
    setEditingId(expense.id)
    setDescription(expense.description)
    setAmount(String(expense.amount))
    setPaidBy(expense.paidBy)
    setCategory(expense.category || 'Other')
    setDate(expense.date || today())
    setExcluded(people.filter((p) => !expense.splitAmong.includes(p)))
    formRef.current.scrollIntoView({ behavior: 'smooth' })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const data = {
      description: description.trim(),
      amount: Number(amount),
      paidBy: payer,
      category,
      date,
      splitAmong: sharedBy,
    }

    // update if editing, otherwise add
    const done = editingId ? onUpdate(editingId, data) : onAdd(data)
    if (done) resetForm()
  }

  if (people.length < 2) {
    return (
      <section className="card">
        <h2>Step 2: Add expenses</h2>
        <p className="hint">Add at least 2 people in Step 1 to start adding expenses.</p>
      </section>
    )
  }

  return (
    <section className="card" ref={formRef}>
      <h2>{editingId ? 'Step 2: Edit expense' : 'Step 2: What was spent?'}</h2>

      <form onSubmit={handleSubmit}>
        <div className="row">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was it for? e.g. Hotel"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (₹)"
          />
        </div>

        <div className="row">
          <div className="field">
            <label className="label">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <label className="label">Who paid?</label>
        <select value={payer} onChange={(e) => setPaidBy(e.target.value)}>
          {people.map((p) => <option key={p}>{p}</option>)}
        </select>

        <label className="label">Who shared this expense? (untick anyone who did not)</label>
        <div className="chips">
          {people.map((p) => (
            <label key={p} className="check">
              <input
                type="checkbox"
                checked={!excluded.includes(p)}
                onChange={() => toggleShare(p)}
              />
              {p}
            </label>
          ))}
        </div>

        {Number(amount) > 0 && sharedBy.length > 0 && (
          <p className="note">
            Each of the {sharedBy.length} people will pay{' '}
            <b>{money(Number(amount) / sharedBy.length)}</b>.
          </p>
        )}

        <div className="row">
          <button className="btn">{editingId ? 'Save changes' : 'Add expense'}</button>
          {editingId && (
            <button type="button" className="btn btn-gray" onClick={resetForm}>Cancel</button>
          )}
        </div>
      </form>

      {expenses.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Expense</th><th>Paid by</th><th>Shared by</th><th>Amount</th><th></th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.date)}</td>
                <td>{getIcon(e.category)} {e.description}</td>
                <td>{e.paidBy}</td>
                <td>{e.splitAmong.length === people.length ? 'Everyone' : e.splitAmong.join(', ')}</td>
                <td>{money(e.amount)}</td>
                <td className="actions">
                  <button className="btn-small" onClick={() => startEdit(e)}>Edit</button>
                  <button
                    className="btn-small danger"
                    onClick={() => onDelete(e.id)}
                    disabled={editingId !== null}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default ExpenseSection