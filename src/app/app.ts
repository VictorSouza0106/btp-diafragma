import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, HostListener, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

type Theme = 'light' | 'dark';
const THEME_KEY = 'diafragma.theme';
const SIDEBAR_KEY = 'diafragma.sidebar.collapsed';
const MOBILE_MAX_WIDTH = 720;

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  @ViewChild('sidebar') private sidebar?: ElementRef<HTMLElement>;
  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mainContent') private mainContent?: ElementRef<HTMLElement>;

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private hasNavigated = this.router.navigated;
  protected readonly mobile = signal((this.document.defaultView?.innerWidth ?? 1024) <= MOBILE_MAX_WIDTH);
  protected readonly menuOpen = signal(false);
  protected readonly collapsed = signal(this.readPreference(SIDEBAR_KEY) === 'true');
  protected readonly theme = signal<Theme>(this.readPreference(THEME_KEY) === 'dark' ? 'dark' : 'light');

  constructor() {
    this.applyTheme(this.theme());
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        if (this.hasNavigated) {
          this.closeMenu(false);
          this.focusMain();
        }
        this.hasNavigated = true;
      }
    });
  }

  protected toggleTheme(): void {
    this.applyTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  protected toggleSidebar(): void {
    this.collapsed.update((value) => !value);
    this.savePreference(SIDEBAR_KEY, String(this.collapsed()));
  }

  protected openMenu(): void {
    this.menuOpen.set(true);
    setTimeout(() => {
      if (this.mobile() && this.menuOpen()) {
        this.sidebar?.nativeElement.querySelector<HTMLElement>('a')?.focus();
      }
    });
  }

  protected closeMenu(restoreFocus: boolean): void {
    const wasOpen = this.menuOpen();
    const active = this.document.activeElement;
    if (wasOpen && active instanceof HTMLElement && this.sidebar?.nativeElement.contains(active)) {
      active.blur();
    }
    this.menuOpen.set(false);
    if (wasOpen && restoreFocus) setTimeout(() => this.menuButton?.nativeElement.focus());
  }

  protected followLink(): void {
    this.closeMenu(false);
    this.focusMain();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    const mobile = (this.document.defaultView?.innerWidth ?? 1024) <= MOBILE_MAX_WIDTH;
    if (mobile === this.mobile()) return;
    const focusWasInSidebar = this.sidebar?.nativeElement.contains(this.document.activeElement);
    if (mobile && focusWasInSidebar && this.document.activeElement instanceof HTMLElement) {
      this.document.activeElement.blur();
    }
    this.menuOpen.set(false);
    this.mobile.set(mobile);
    if (mobile && focusWasInSidebar) setTimeout(() => this.menuButton?.nativeElement.focus());
  }

  @HostListener('window:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (!this.mobile() || !this.menuOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMenu(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = this.sidebar?.nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && this.document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && this.document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusMain(): void {
    setTimeout(() => {
      this.mainContent?.nativeElement.focus({ preventScroll: true });
      this.document.documentElement.scrollTop = 0;
      this.document.body.scrollTop = 0;
    });
  }

  private applyTheme(theme: Theme): void {
    this.theme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    this.savePreference(THEME_KEY, theme);
  }

  private readPreference(key: string): string | null {
    try { return this.document.defaultView?.localStorage.getItem(key) ?? null; }
    catch { return null; }
  }

  private savePreference(key: string, value: string): void {
    try { this.document.defaultView?.localStorage.setItem(key, value); }
    catch { /* Navigation and theme remain usable for this session. */ }
  }
}
