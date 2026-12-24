import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { KanbanStore } from './modules/kanban/stores/kanban.store';

const SIDEBAR_KEY = 'diafragma.sidebar.collapsed';
const THEME_KEY = 'diafragma.theme';

async function render(path = '/', width = 1440): Promise<{ fixture: ComponentFixture<App>; router: Router; root: HTMLElement }> {
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(width);
  await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
  const router = TestBed.inject(Router);
  await router.navigateByUrl(path);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, router, root: fixture.nativeElement as HTMLElement };
}

async function tick(fixture: ComponentFixture<App>): Promise<void> {
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
}

describe('Navegação global', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('abre Propostas diretamente, marca somente a rota ativa e preserva o tema ao navegar', async () => {
    localStorage.setItem(THEME_KEY, 'dark');
    const { fixture, router, root } = await render('/propostas');
    const links = root.querySelectorAll<HTMLAnchorElement>('.sidebar__link');
    expect(root.querySelector('h1')?.textContent).toContain('Propostas');
    expect(root.textContent).toContain('Ainda não há propostas.');
    expect(root.querySelector('.proposals button, .proposals form, .proposals input')).toBeNull();
    expect(links[0].getAttribute('aria-current')).toBeNull();
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(document.documentElement.dataset['theme']).toBe('dark');

    await router.navigateByUrl('/');
    await tick(fixture);
    expect(root.querySelector('.kanban-grid')).not.toBeNull();
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].getAttribute('aria-current')).toBeNull();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.activeElement).toBe(root.querySelector('main'));
  });

  it('mantém quadro, tarefa e vista Gantt ao voltar e fecha o editor ao sair', async () => {
    const { fixture, router, root } = await render();
    const store = TestBed.inject(KanbanStore);
    store.createBoard('Entrega');
    store.addTask('Marco', 'new');
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.view-switch button')[1].click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.gantt__undated-row button')!.click();
    fixture.detectChanges();
    expect(root.querySelector('.task-editor')).not.toBeNull();

    await router.navigateByUrl('/propostas');
    await tick(fixture);
    expect(root.querySelector('.task-editor')).toBeNull();
    await router.navigateByUrl('/');
    await tick(fixture);
    expect(root.querySelector('.gantt__undated-row')?.textContent).toContain('Marco');
    expect(root.querySelector('.board-tab--active')?.textContent).toContain('Entrega');
    expect(store.activeTasks()).toHaveLength(1);
    expect(root.querySelector('.task-editor')).toBeNull();
  });

  it('persiste a preferência desktop e mantém nomes acessíveis ao recolher', async () => {
    const { fixture, root } = await render();
    let toggle = root.querySelector<HTMLButtonElement>('.sidebar__toggle')!;
    expect(toggle.getAttribute('aria-label')).toBe('Recolher menu lateral');
    toggle.click();
    fixture.detectChanges();
    expect(root.querySelector('.app-shell--collapsed')).not.toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('true');
    expect(root.querySelector('.sidebar__link')?.getAttribute('aria-label')).toBe('Kanban');
    fixture.destroy();

    const restored = TestBed.createComponent(App);
    restored.detectChanges();
    toggle = (restored.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.sidebar__toggle')!;
    expect(toggle.getAttribute('aria-label')).toBe('Expandir menu lateral');
    toggle.click();
    restored.detectChanges();
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('false');
    restored.destroy();
  });

  it('abre o menu móvel, limita foco e devolve foco após Escape e clique fora', async () => {
    const { fixture, root } = await render('/', 720);
    const menu = root.querySelector<HTMLButtonElement>('.app-shell__menu-button')!;
    const sidebar = root.querySelector<HTMLElement>('.sidebar')!;
    expect(sidebar.getAttribute('aria-hidden')).toBe('true');
    expect(sidebar.hasAttribute('inert')).toBe(true);

    menu.click();
    await tick(fixture);
    const links = sidebar.querySelectorAll<HTMLAnchorElement>('a');
    expect(document.activeElement).toBe(links[0]);
    expect(root.querySelector('.app-shell__content')?.hasAttribute('inert')).toBe(true);
    links[1].focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    window.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Fechar menu');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await tick(fixture);
    expect(document.activeElement).toBe(menu);
    expect(root.querySelector('.menu-backdrop')).toBeNull();
    expect(root.querySelector('.app-shell__content')?.hasAttribute('inert')).toBe(false);

    menu.click();
    await tick(fixture);
    root.querySelector<HTMLButtonElement>('.menu-backdrop')!.click();
    await tick(fixture);
    expect(document.activeElement).toBe(menu);
    expect(sidebar.hasAttribute('inert')).toBe(true);
  });

  it('fecha o overlay ao navegar e não altera a preferência ao cruzar 720 px', async () => {
    localStorage.setItem(SIDEBAR_KEY, 'true');
    const width = vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(720);
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    root.querySelector<HTMLButtonElement>('.app-shell__menu-button')!.click();
    await tick(fixture);
    root.querySelectorAll<HTMLAnchorElement>('.sidebar__link')[1].click();
    await fixture.whenStable();
    await tick(fixture);
    expect(router.url).toBe('/propostas');
    expect(root.querySelector('.menu-backdrop')).toBeNull();
    expect(document.activeElement).toBe(root.querySelector('main'));
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('true');

    root.querySelector<HTMLButtonElement>('.app-shell__menu-button')!.click();
    await tick(fixture);
    width.mockReturnValue(721);
    window.dispatchEvent(new Event('resize'));
    await tick(fixture);
    expect(root.querySelector('.menu-backdrop')).toBeNull();
    expect(root.querySelector('.sidebar__toggle')?.getAttribute('aria-label')).toBe('Expandir menu lateral');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('true');
    width.mockReturnValue(720);
    window.dispatchEvent(new Event('resize'));
    await tick(fixture);
    expect(root.querySelector('.sidebar')?.hasAttribute('inert')).toBe(true);
  });

  it('permanece operável quando o armazenamento local está indisponível', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('indisponível'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('indisponível'); });
    const { fixture, root, router } = await render();
    root.querySelector<HTMLButtonElement>('.sidebar__toggle')!.click();
    root.querySelector<HTMLButtonElement>('.app-shell__theme-toggle')!.click();
    fixture.detectChanges();
    expect(root.querySelector('.app-shell--collapsed')).not.toBeNull();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    await router.navigateByUrl('/propostas');
    await tick(fixture);
    expect(root.querySelector('h1')?.textContent).toContain('Propostas');
  });
});
