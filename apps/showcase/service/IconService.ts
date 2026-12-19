export interface IconItem {
  properties: {
    id?: string | number
    name: string
  }
  icon: {
    tags: string[]
  }
}

const icons: IconItem[] = []
let selectedIcon: IconItem | undefined

export const IconService = {
  getIcons(): Promise<IconItem[]> {
    return fetch('/demo/data/icons.json', {
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then(res => res.json())
      .then((d: { icons: IconItem[] }) => d.icons)
  },

  getIcon(id: string | number): IconItem | undefined {
    if (icons) {
      selectedIcon = icons.find(x => x.properties.id === id)

      return selectedIcon
    }
  },
}
