const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('imp', {
  estado: () => ipcRenderer.invoke('estado'),
  dados: () => ipcRenderer.invoke('dados'),
  atualizarApp: () => ipcRenderer.invoke('atualizarApp'),
  atualizar: () => ipcRenderer.invoke('atualizar'),
  atualizarSozinho: v => ipcRenderer.invoke('atualizarSozinho', v),
  aoSair: fn => ipcRenderer.on('sair', fn),
  aoMudar: fn => ipcRenderer.on('estado', (_, e) => fn(e)),
  ir: (a, p) => ipcRenderer.invoke('ir', a, p),
  avancar: () => ipcRenderer.invoke('avancar'),
  voltar: () => ipcRenderer.invoke('voltar'),
  zerar: () => ipcRenderer.invoke('zerar'),
  idioma: l => ipcRenderer.invoke('idioma', l),
  build: id => ipcRenderer.invoke('build', id),
  hud: mudanca => ipcRenderer.invoke('hud', mudanca),
  acharLog: () => ipcRenderer.invoke('acharLog'),
  escolherLog: () => ipcRenderer.invoke('escolherLog'),
  abrirPastaBuilds: () => ipcRenderer.invoke('abrirPastaBuilds'),
  abrirLink: url => ipcRenderer.invoke('abrirLink', url),
  posicao: p => ipcRenderer.invoke('posicao', p),
  controleAcao: a => ipcRenderer.invoke('controleAcao', a),
  controleEstado: e => ipcRenderer.invoke('controleEstado', e),
  speedrun: m => ipcRenderer.invoke('speedrun', m),
  controleCfg: m => ipcRenderer.invoke('controleCfg', m),
  hudAltura: h => ipcRenderer.invoke('hudAltura', h)
});
