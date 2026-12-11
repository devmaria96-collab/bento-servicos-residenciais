import { iniciarApresentacao, atualizarApresentacao } from './js/apresentacao.js';
import { iniciarSequenciaDeAbertura, manterChamadaNaCena, prepararCena } from './js/animations.js';
import { iniciarGaleria } from './js/galeria.js';
import { iniciarNavegacao } from './js/navigation.js';

document.documentElement.setAttribute('data-script', 'ok');

const imagem = document.querySelector('[data-cena-imagem]');

iniciarNavegacao();
iniciarGaleria();
iniciarApresentacao();
manterChamadaNaCena();

async function iniciar() {
  try {
    await quandoAImagemEstiverPronta(imagem);
    if (!imagem?.naturalWidth) {
      document.documentElement.classList.add('reduce-motion');
      return;
    }
    prepararCena(imagem);
    iniciarSequenciaDeAbertura();
  } catch (erro) {
    console.error(erro);
    document.documentElement.classList.add('reduce-motion');
  } finally {
    const posicao = window.scrollY;
    atualizarApresentacao();
    if (Math.abs(window.scrollY - posicao) > 1) {
      document.documentElement.scrollTop = posicao;
    }
    const liberarRolagemSuave = () => {
      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = '';
      });
    };
    if (document.readyState === 'complete') liberarRolagemSuave();
    else window.addEventListener('load', liberarRolagemSuave, { once: true });
  }
}

function quandoAImagemEstiverPronta(img) {
  if (img?.complete) return Promise.resolve();
  return new Promise((resolver) => {
    img.addEventListener('load', resolver, { once: true });
    img.addEventListener('error', resolver, { once: true });
  });
}

iniciar();
