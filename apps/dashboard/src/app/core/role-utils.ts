export function getRoleBadgeClasses(role: string | undefined): string {
  switch (role) {
    case 'owner':
      return 'bg-accent-orange/10 text-accent-orange dark:bg-accent-orange/15 dark:text-accent-orange';
    case 'admin':
      return 'bg-accent-cyan/10 text-accent-cyan-dim dark:bg-accent-cyan/15 dark:text-accent-cyan';
    default:
      return 'bg-slate-100 text-slate-500 dark:bg-navy-600 dark:text-slate-400';
  }
}
