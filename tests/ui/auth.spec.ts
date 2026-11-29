import { test, expect } from '../fixtures/ui';
import { DEFAULT_PASSWORD, makeUser } from '../fixtures/data';
import { SEED_CREDENTIALS } from '../fixtures/api';
import { LoginPage } from '../pages/loginPage';
import { RegisterPage } from '../pages/registerPage';
import { NavBar } from '../pages/navBar';
import { Toast } from '../pages/toast';

test.describe('UI - authentication', () => {
  test('TC_UI_01 job seeker registers through the form', async ({ page }) => {
    const register = new RegisterPage(page);
    const nav = new NavBar(page);
    await register.open();
    await register.register(makeUser('jobseeker'));
    await expect.soft(nav.logoutButton, 'logged in after sign up').toBeVisible();
    await expect.soft(nav.dashboardLink).toBeVisible();
    expect.soft(await nav.savedSession(), 'session stored').not.toBeNull();
  });

  test('TC_UI_02 login with valid credentials, then logout', async ({ page }) => {
    const login = new LoginPage(page);
    const nav = new NavBar(page);
    await login.open();
    await login.login(SEED_CREDENTIALS.jobseeker.email, SEED_CREDENTIALS.jobseeker.password);
    await expect.soft(nav.logoutButton).toBeVisible();
    await nav.logoutButton.click();
    await expect.soft(nav.loginLink, 'login link is back').toBeVisible();
    expect.soft(await nav.savedSession(), 'session cleared').toBeNull();
  });

  test('TC_UI_03 wrong password shows an error and keeps the user logged out', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(SEED_CREDENTIALS.jobseeker.email, 'Wrong@999');
    await expect.soft(new Toast(page).error).toBeVisible();
    await expect.soft(new NavBar(page).logoutButton).toBeHidden();
  });

  test('TC_UI_04 login form validates the email field', async ({ page }) => {
    const login = new LoginPage(page);
    const nav = new NavBar(page);
    await login.open();
    await login.login('not-an-email', DEFAULT_PASSWORD);
    expect.soft(await login.emailIsInvalid(), 'browser rejects the email').toBe(true);
    await expect.soft(nav.logoutButton).toBeHidden();
  });
});