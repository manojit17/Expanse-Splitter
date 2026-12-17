import { useState, useEffect } from 'react'
import PeopleSection from '../components/PeopleSection.jsx'
import ExpenseSection from '../components/ExpenseSection.jsx'
import ResultsSection from '../components/ResultsSection.jsx'

// read saved data from the browser (or use the default if nothing is saved)
function loadSaved(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : defaultValue
  } catch {
    return defaultValue
  }
}

function Calculator() {
  const [people, setPeople] = useState(() => loadSaved('people', []))
  const [expenses, setExpenses] = useState(() => loadSaved('expenses', []))
  const [payments, setPayments] = useState(() => loadSaved('payments', []))
  const [groupName, setGroupName] = useState(() => loadSaved('groupName', ''))
  const [message, setMessage] = useState('')

  // save to the browser every time the data changes
  useEffect(() => {
    localStorage.setItem('people', JSON.stringify(people))
  }, [people])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem('payments', JSON.stringify(payments))
  }, [payments])

  useEffect(() => {
    localStorage.setItem('groupName', JSON.stringify(groupName))
  }, [groupName])

  function addPerson(name) {
    if (!name) {
      setMessage('Please type a name.')
      return false
    }
    if (people.includes(name)) {
      setMessage(name + ' is already in the group.')
      return false
    }
    setPeople([...people, name])
    setMessage('')
    return true
  }

  function removePerson(name) {
    const inUse = expenses.some((e) => e.paidBy === name || e.splitAmong.includes(name))
    if (inUse) {
      setMessage('Delete the expenses involving ' + name + ' before removing them.')
      return
    }
    setPeople(people.filter((p) => p !== name))
    setMessage('')
  }

  // shared check used by both add and update
  function checkExpense(expense) {
    if (!expense.description || !(expense.amount > 0)) {
      setMessage('Please enter a description and an amount greater than 0.')
      return false
    }
    if (expense.splitAmong.length === 0) {
      setMessage('Select at least one person to share the expense.')
      return false
    }
    return true
  }

  function addExpense(expense) {
    if (!checkExpense(expense)) return false
    setExpenses([...expenses, { ...expense, id: Date.now() }])
    setMessage('')
    return true
  }

  function updateExpense(id, expense) {
    if (!checkExpense(expense)) return false

    // changing an expense changes the balances, so old payments no longer match
    if (payments.length > 0) {
      const ok = window.confirm(
        'Editing this expense changes the balances, so payments already marked as paid will be cleared. Continue?'
      )
      if (!ok) return false
      setPayments([])
    }

    setExpenses(expenses.map((e) => (e.id === id ? { ...expense, id } : e)))
    setMessage('')
    return true
  }

  function deleteExpense(id) {
    if (payments.length > 0) {
      const ok = window.confirm(
        'Deleting this expense changes the balances, so payments already marked as paid will be cleared too. Continue?'
      )
      if (!ok) return
      setPayments([])
    }
    setExpenses(expenses.filter((e) => e.id !== id))
    setMessage('')
  }

  function settle(from, to, amount, method) {
    setPayments([...payments, { from, to, amount, method }])
    setMessage('')
  }

  function clearAll() {
    setPeople([])
    setExpenses([])
    setPayments([])
    setGroupName('')
    setMessage('')
  }

  return (
    <div className="page">
      <div className="title-row">
        <h1>Expense Calculator</h1>
        <div className="row">
          <button className="btn-small danger" onClick={clearAll}>Clear all</button>
        </div>
      </div>
      <p className="hint">Follow the 3 steps below. Your results update automatically.</p>

      <input
        className="group-input"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        placeholder="Group or event name, e.g. Goa Trip"
      />

      {message && <p className="error">{message}</p>}

      <PeopleSection people={people} onAdd={addPerson} onRemove={removePerson} />
      <ExpenseSection
        people={people}
        expenses={expenses}
        onAdd={addExpense}
        onUpdate={updateExpense}
        onDelete={deleteExpense}
      />
      <ResultsSection
        people={people}
        expenses={expenses}
        payments={payments}
        groupName={groupName}
        onSettle={settle}
      />
    </div>
  )
}

export default Calculator