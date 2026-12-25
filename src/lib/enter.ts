const KEY = "bechedaw:welcome";

/**
 * Opens the first page after login or sign-up with a full load. The router may hold pages it
 * fetched while logged out, and the login page redirects by itself once a session exists, so a
 * client-side move here can race with that redirect and leave a blank page.
 */
export function enter(path: string, welcome: string) {
  try {
    sessionStorage.setItem(KEY, welcome);
  } catch {
    // Storage can be blocked. Only the greeting is lost.
  }
  window.location.replace(path);
  // The page is on its way out. Never resolving keeps the submit button busy until then.
  return new Promise<never>(() => {});
}

/** The greeting left by `enter`, once. */
export function takeWelcome() {
  try {
    const welcome = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return welcome;
  } catch {
    return null;
  }
}
