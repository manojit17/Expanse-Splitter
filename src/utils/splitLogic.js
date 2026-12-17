

export function calculateBalances(people, expenses, payments) {
  const rows = {}
  people.forEach((name) => {
    rows[name] = { name, paid: 0, share: 0, settled: 0, net: 0 }
  })

  expenses.forEach((exp) => {
    
    rows[exp.paidBy].paid += exp.amount

    
    const part = exp.amount / exp.splitAmong.length
    exp.splitAmong.forEach((name) => {
      rows[name].share += part
    })
  })

 
  payments.forEach((p) => {
    rows[p.from].settled += p.amount
    rows[p.to].settled -= p.amount
  })

 
  people.forEach((name) => {
    const r = rows[name]
    r.net = r.paid - r.share + r.settled
  })

  return Object.values(rows)
}
export function simplifyDebts(balances) {
  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ name: b.name, amount: -b.net }))
  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ name: b.name, amount: b.net }))

  const result = []
  let i = 0
  let j = 0

  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount)
    result.push({ from: debtors[i].name, to: creditors[j].name, amount: pay })

    debtors[i].amount -= pay
    creditors[j].amount -= pay

    if (debtors[i].amount < 0.01) i++
    if (creditors[j].amount < 0.01) j++
  }

  return result
}

export function money(value) {
  return '₹' + value.toFixed(2)
}
