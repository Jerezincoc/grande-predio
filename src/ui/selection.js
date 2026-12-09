// Escolha do jogador na tela (só interface, não vai para o save): vaga selecionada e sala escolhida.
let sel = null; // { floor, cell, type }
let revision = 0; // sobe a cada mudança; o laço usa para rolar a câmera até a vaga
export const getSelection = () => sel;
export const selectionRevision = () => revision;
export function setSelection(s) { sel = s; revision++; }
export const clearSelection = () => setSelection(null);
