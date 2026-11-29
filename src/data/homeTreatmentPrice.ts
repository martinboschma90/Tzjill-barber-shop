type PricedMenu = readonly {
  id: string
  groups: readonly { items: readonly { name: string; price: string }[] }[]
}[]

/** Price for a homepage card, taken from the same menu as /prijzen. */
export function priceForTreatmentTitle(title: string, menu: PricedMenu): string {
  const items = menu.flatMap((category) =>
    category.groups.flatMap((group) =>
      group.items.map((item) => ({
        name: item.name.trim().toLowerCase(),
        price: item.price.trim(),
        category: category.id,
      })),
    ),
  )
  const key = title.trim().toLowerCase()
  const exact = (name: string) => items.find((item) => item.name === name)?.price ?? ''
  if (key === 'haircut') return exact('haircut')
  if (key === 'baard') return exact('baard trimmen')
  if (key === 'kids' || key === 'kinderen') {
    return (
      items.find((item) => item.category === 'kinderen' || /kinderen|kids/.test(item.name))
        ?.price ?? ''
    )
  }
  return exact(key)
}
