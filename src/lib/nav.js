// Section links follow the page's section order; Home stays first and links
// to other pages stay last. A link to a section that is not on the page (an
// empty list hides its section) is dropped rather than left pointing nowhere.
export function sortLinks(links, order) {
  const rank = ({ href }) => {
    if (href === '#home') return -1
    const i = order.indexOf(href.slice(1))
    return href.startsWith('#') && i >= 0 ? i : Infinity
  }
  const shown = links.filter(({ href }) => !href.startsWith('#') || href === '#home' || order.includes(href.slice(1)))
  return shown.sort((a, b) => rank(a) - rank(b))
}

// The preferred in-page target if that section is shown, else the first
// section that is, so a hero button never jumps to nothing.
export function sectionHref(preferred, order) {
  const key = preferred.replace(/^#/, '')
  if (order.includes(key)) return `#${key}`
  return order.length > 0 ? `#${order[0]}` : '#home'
}
