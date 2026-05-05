export function initDevToolsBlocker() {
  // 1. Bloquear o clique com o botão direito (Menu de Contexto)
  document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  // 2. Bloquear atalhos de teclado comuns para abrir o DevTools
  document.addEventListener('keydown', (event) => {
    // Bloquear F12
    if (event.key === 'F12' || event.keyCode === 123) {
      event.preventDefault();
      return false;
    }

    // Bloquear Ctrl+Shift+I / Cmd+Option+I (Inspecionar)
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'I' || event.key === 'i')) {
      event.preventDefault();
      return false;
    }

    // Bloquear Ctrl+Shift+C / Cmd+Option+C (Inspecionar Elemento)
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'C' || event.key === 'c')) {
      event.preventDefault();
      return false;
    }

    // Bloquear Ctrl+Shift+J / Cmd+Option+J (Console)
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'J' || event.key === 'j')) {
      event.preventDefault();
      return false;
    }

    // Bloquear Ctrl+U / Cmd+Option+U (Ver código-fonte)
    if ((event.ctrlKey || event.metaKey) && (event.key === 'U' || event.key === 'u')) {
      event.preventDefault();
      return false;
    }
  });

  // 3. Loop do Debugger (Anti-debugging)
  // Se o DevTools for aberto de alguma outra forma, isso congela a execução
  const detectDevTools = () => {
    setInterval(() => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      
      // Se a diferença entre a janela externa e interna for grande, 
      // provavelmente o DevTools foi aberto e está dividindo a tela.
      if (widthThreshold || heightThreshold) {
        // Cria um loop infinito de "debugger" que trava o uso do console
        (function() { return false; }['constructor']('debugger')['call']());
      }
    }, 1000);
  };

  detectDevTools();
}
