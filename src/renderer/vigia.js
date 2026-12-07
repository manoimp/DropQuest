// Vigia do painel: carrega antes dos outros arquivos. Se algum quebrar, avisa o app, que se atualiza sozinho (resgate).
window.addEventListener('error', e => { try { window.imp.telaErro(String(e.message || e.error || 'erro')); } catch {} });
window.addEventListener('unhandledrejection', e => { try { window.imp.telaErro(String(e.reason && e.reason.message || e.reason || 'erro')); } catch {} });
