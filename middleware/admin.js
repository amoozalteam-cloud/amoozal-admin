export default function ({ $auth, route, app }) {
  if (route.name !== 'login') {
    if ($auth.user.role !== 'ADMIN-PROFILE') {
      app.$toast.error('شما هیچ نقش مدیریتی ندارید؟ اینجا چیکار میکنید؟');
      $auth.logout();
    }
  }
}
