import { DRONE_OPTION, PHYSICAL_PRODUCTS } from './quickscan/catalog.js'

export const scanPackages = PHYSICAL_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.name,
  price: product.price,
  description: product.description,
  includes: product.items
}))

export const dronePrice = DRONE_OPTION.price

export function formatScanPrice(price: number): string {
  return `€${price.toLocaleString('nl-BE', { minimumFractionDigits: price % 1 ? 2 : 0 })}`
}
