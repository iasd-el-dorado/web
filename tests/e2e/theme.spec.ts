import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Tema visual (sistema / claro / oscuro)', () => {
  test('respeta prefers-color-scheme: dark y permite alternar y persistir', async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/', { waitUntil: 'networkidle' });

    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);
    const initialScheme = await html.evaluate((el) => el.style.colorScheme);
    expect(initialScheme).toBe('dark');

    const width = page.viewportSize()?.width ?? 0;
    const isMobile = width < 640;

    if (isMobile) {
      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('#menu-movil')).toBeVisible();
    }

    const toggleContainer = isMobile
      ? page.locator('#menu-movil')
      : page.locator('header > div').first();
    const lightBtn = toggleContainer.locator('[data-theme-option="light"]');
    const systemBtn = toggleContainer.locator('[data-theme-option="system"]');
    const darkBtn = toggleContainer.locator('[data-theme-option="dark"]');

    await expect(systemBtn).toHaveAttribute('aria-pressed', 'true');

    await lightBtn.click();
    await expect(html).not.toHaveClass(/dark/);
    await expect(lightBtn).toHaveAttribute('aria-pressed', 'true');
    const storedLight = await page.evaluate(() =>
      window.localStorage.getItem('iasd-theme')
    );
    expect(storedLight).toBe('light');

    // Persiste tras recarga aunque el sistema prefiera oscuro
    await page.reload({ waitUntil: 'networkidle' });
    await expect(html).not.toHaveClass(/dark/);

    if (isMobile) {
      await page.locator('[data-menu-toggle]').click();
    }
    await darkBtn.click();
    await expect(html).toHaveClass(/dark/);
    const storedDark = await page.evaluate(() =>
      window.localStorage.getItem('iasd-theme')
    );
    expect(storedDark).toBe('dark');

    // Al navegar a otra página conserva el modo oscuro
    await page.goto('/programas', { waitUntil: 'networkidle' });
    await expect(html).toHaveClass(/dark/);

    // Volver a sistema
    if (isMobile) {
      await page.locator('[data-menu-toggle]').click();
    }
    await systemBtn.click();
    await expect(html).toHaveClass(/dark/);
  });

  test('en modo oscuro: menú móvil, errores y confirmación de formulario son accesibles', async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    const width = page.viewportSize()?.width ?? 0;

    // Verificar contraste de menú móvil abierto y barra de acciones en móvil
    if (width < 1024) {
      await page.goto('/', { waitUntil: 'networkidle' });
      const actionBarBg = await page
        .locator('nav[aria-label="Acciones rápidas"]')
        .evaluate((el) => window.getComputedStyle(el).backgroundColor);
      // Debe ser oscuro (no marfil claro rgb(254, 252, 247))
      expect(actionBarBg).not.toContain('254, 252, 247');

      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('#menu-movil')).toBeVisible();
      const menuAxe = await new AxeBuilder({ page })
        .include('#menu-movil')
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const menuSerious = menuAxe.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      );
      expect(menuSerious).toEqual([]);
    }

    // Verificar errores de validación y panel de éxito en /contacto oscuro
    await page.goto('/contacto', { waitUntil: 'networkidle' });
    const form = page.locator('form[data-form="contacto"]');
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[data-form-alert]')).toBeVisible();

    const errorAxe = await new AxeBuilder({ page })
      .include('[data-form-root="contacto"]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      errorAxe.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      )
    ).toEqual([]);

    await form.locator('#pagina-contacto-nombre').fill('Carlos');
    await form.locator('#pagina-contacto-email').fill('carlos@correo.com');
    await form.locator('#pagina-contacto-motivo').selectOption('oracion');
    await form
      .locator('#pagina-contacto-mensaje')
      .fill('Agradezco su oración por nuestra familia.');
    await form.locator('#pagina-contacto-consentimiento').check();
    await form.locator('button[type="submit"]').click();

    await expect(page.locator('#pagina-contacto-exito')).toBeVisible();
    const successAxe = await new AxeBuilder({ page })
      .include('#pagina-contacto-exito')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      successAxe.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      )
    ).toEqual([]);
  });

  test('en modo oscuro: filtros de programas y FAQ abiertas mantienen contraste', async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });

    await page.goto('/programas', { waitUntil: 'networkidle' });
    await page.locator('[data-filter="familias"]').click();
    await expect(page.locator('[data-program]:visible')).toHaveCount(2);

    const programsAxe = await new AxeBuilder({ page })
      .include('[data-programs-root]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      programsAxe.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      )
    ).toEqual([]);

    await page.goto('/visitanos', { waitUntil: 'networkidle' });
    await page.locator('#preguntas details summary').first().click();
    await expect(page.locator('#preguntas details').first()).toHaveAttribute(
      'open',
      ''
    );
    const faqAxe = await new AxeBuilder({ page })
      .include('#preguntas')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      faqAxe.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      )
    ).toEqual([]);
  });
});
