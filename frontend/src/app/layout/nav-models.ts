export interface NavItem {
  label: string;
  route: string;
  badge?: string;
  permissions?: string[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}
