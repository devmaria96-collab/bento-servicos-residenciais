import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function iniciarApresentacao() {
  const secao = document.querySelector('.sobre');
  if (!secao) return;

  const titulo = secao.querySelector('[data-sobre-titulo]');
  const itens = [...secao.querySelectorAll('[data-sobre-item]')];
  const foto = secao.querySelector('[data-sobre-foto]');
  const alvos = [titulo, ...itens, foto].filter(Boolean);
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');

  const revelar = () => {
    gsap.set(alvos, { opacity: 1, x: 0, y: 0, clearProps: 'transform' });
  };

  if (reduzir.matches || document.documentElement.classList.contains('reduce-motion')) {
    revelar();
    return;
  }

  gsap.set(titulo, { opacity: 0, y: 10 });
  gsap.set(itens, { opacity: 0, y: 18 });
  if (foto) gsap.set(foto, { opacity: 0, x: 32 });

  const linha = gsap.timeline({
    paused: true,
    defaults: { ease: 'power2.out' },
    onComplete: () => gsap.set(alvos, { clearProps: 'transform' }),
  });

  linha.to(titulo, { opacity: 1, y: 0, duration: 0.8 }, 0);
  if (itens.length) linha.to(itens, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.16);
  if (foto) linha.to(foto, { opacity: 1, x: 0, duration: 0.85 }, 0.2);

  const gatilho = ScrollTrigger.create({
    trigger: secao,
    start: 'top 78%',
    once: true,
    onEnter: () => linha.play(),
  });

  const encerrar = () => {
    linha.progress(1).kill();
    gatilho.kill();
    revelar();
  };

  reduzir.addEventListener('change', (evento) => {
    if (evento.matches) encerrar();
  });

  const classe = new MutationObserver(() => {
    if (!document.documentElement.classList.contains('reduce-motion')) return;
    classe.disconnect();
    encerrar();
  });
  classe.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

export function atualizarApresentacao() {
  ScrollTrigger.refresh();
}
