import { panelRole, roleAllows, ROLE_PAGES } from '~/utils/panel-roles';

export default function ({ $auth, route, redirect, app }) {
  if (route.name === 'login' || !$auth.loggedIn) return;
  const role = panelRole($auth.user);
  if (!role) {
    app.$toast.error('این شماره دسترسی به پنل ندارد');
    return $auth.logout();
  }
  if (!roleAllows(role, route.path)) return redirect(ROLE_PAGES[role][0].path);
}
