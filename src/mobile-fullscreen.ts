interface MobileNavbar {
  hideNavigation(): void;
  restoreNavigation(animate?: boolean): void;
}

interface MobileTabSwitcher {
  show(): void | Promise<void>;
}

export function getMobileControls(app: object) {
  // Obsidian's own mobile full-screen transition, also used by Hobbit.
  const { mobileNavbar, mobileTabSwitcher } = app as {
    mobileNavbar?: MobileNavbar;
    mobileTabSwitcher?: MobileTabSwitcher;
  };
  if (
    typeof mobileNavbar?.hideNavigation !== "function" ||
    typeof mobileNavbar.restoreNavigation !== "function" ||
    typeof mobileTabSwitcher?.show !== "function"
  ) {
    return null;
  }
  return { navbar: mobileNavbar, tabs: mobileTabSwitcher };
}

export class MobileFullscreen {
  private ownsHiddenNavigation = false;
  private readonly body: HTMLElement;
  private readonly navbar: MobileNavbar;

  constructor(body: HTMLElement, navbar: MobileNavbar) {
    this.body = body;
    this.navbar = navbar;
  }

  update(active: boolean): void {
    const classes = this.body.classList;
    const hidden = classes.contains("is-hidden-nav");

    if (active) {
      if (!hidden) {
        this.navbar.hideNavigation();
        this.ownsHiddenNavigation = classes.contains("is-hidden-nav");
      }
      classes.toggle("memoria-mobile-fullscreen", classes.contains("is-hidden-nav"));
      return;
    }

    classes.toggle("memoria-mobile-fullscreen", false);
    if (this.ownsHiddenNavigation && hidden) {
      this.navbar.restoreNavigation(false);
    }
    this.ownsHiddenNavigation = false;
  }
}
