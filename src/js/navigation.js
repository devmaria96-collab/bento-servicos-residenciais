export function iniciarNavegacao() {
  const header = document.querySelector('[data-header]');
  const menu = document.querySelector('[data-menu]');
  const botao = document.querySelector('[data-menu-botao]');
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');

  const fecharMenu = () => {
    if (!menu || !botao) return;
    menu.classList.remove('is-open');
    botao.setAttribute('aria-expanded', 'false');
    botao.textContent = 'Menu';
  };

  const abrirMenu = () => {
    menu.classList.add('is-open');
    botao.setAttribute('aria-expanded', 'true');
    botao.textContent = 'Fechar';
    const primeiroLink = menu.querySelector('a');
    primeiroLink?.focus();
  };

  botao?.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) fecharMenu();
    else abrirMenu();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') fecharMenu();
  });

  document.addEventListener('click', (evento) => {
    if (!menu?.classList.contains('is-open')) return;
    if (menu.contains(evento.target) || botao.contains(evento.target)) return;
    fecharMenu();
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (evento) => {
      const id = link.getAttribute('href').slice(1);
      const destino = document.getElementById(id);
      if (!destino) return;

      evento.preventDefault();
      const folga = header?.offsetHeight ?? 0;
      const topo = destino.getBoundingClientRect().top + window.scrollY - folga;
      window.scrollTo({
        top: Math.max(0, topo),
        behavior: reduzir.matches ? 'auto' : 'smooth',
      });
      fecharMenu();
    });
  });

  const secoes = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('[data-menu] a[href^="#"]')];

  if (secoes.length === 0 || links.length === 0) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const id = entrada.target.id;
        links.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0.01 },
  );

  secoes.forEach((secao) => observador.observe(secao));
}
