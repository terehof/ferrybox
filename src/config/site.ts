// Shapes the layout components take; the content comes from Sanity `siteSettings`.

export interface NavLink {
  label: string
  href: string
}

export interface FooterColumn {
  title: string
  links: NavLink[]
}

export const LOGIN_NOTE = "Demo site – there's no app behind this"
