export const categories = [
  { name: 'Food', icon: '🍔' },
  { name: 'Travel', icon: '🚕' },
  { name: 'Stay', icon: '🏨' },
  { name: 'Shopping', icon: '🛍️' },
  { name: 'Fun', icon: '🎉' },
  { name: 'Other', icon: '📌' },
]

// find the icon for a category name (old expenses may have no category)
export function getIcon(name) {
  const found = categories.find((c) => c.name === name)
  return found ? found.icon : '📌'
}