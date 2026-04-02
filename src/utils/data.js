import { categoryNav } from '../mocks/categories.js'

const types = ['in_stock', 'print_on_demand', 'custom_order']

function makeBackcases() {
  const list = []
  for (let i = 0; i < 74; i++) {
    list.push({
      id: 100 + i,
      name: `Premium Backcase ${i + 1}`,
      price: 349 + (i % 7) * 50,
      type: types[i % 3],
      categorySlug: 'mobile-backcases',
    })
  }
  return list
}

export const products = [
  {
    id: 1,
    name: 'Flagship Phone Pro',
    price: 42999,
    type: 'in_stock',
    categorySlug: 'mobile-phones',
  },
  {
    id: 2,
    name: 'Lite Phone SE',
    price: 12999,
    type: 'in_stock',
    categorySlug: 'mobile-phones',
  },
  ...makeBackcases(),
  ...Array.from({ length: 12 }, (_, i) => ({
    id: 300 + i,
    name: `Gadget Accessory ${i + 1}`,
    price: 799 + i * 100,
    type: types[i % 3],
    categorySlug: 'gadgets',
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    id: 400 + i,
    name: `Tempered Glass Guard ${i + 1}`,
    price: 199 + i * 30,
    type: 'in_stock',
    categorySlug: 'tempered-glass',
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    id: 500 + i,
    name: `Device Skin ${i + 1}`,
    price: 499,
    type: 'print_on_demand',
    categorySlug: 'skin',
  })),
]

export { categoryNav }

export function productsInCategory(slug) {
  if (!slug) return products
  return products.filter((p) => p.categorySlug === slug)
}

export function categoryCount(slug) {
  const c = categoryNav.find((x) => x.slug === slug)
  return c ? c.count : products.filter((p) => p.categorySlug === slug).length
}
