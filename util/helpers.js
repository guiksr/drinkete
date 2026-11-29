import { isValidObjectId } from 'mongoose';

// Monta uma busca "contém o texto", sem diferenciar maiúsculas/minúsculas.
// Escapa caracteres especiais (. * + ? ...) e limita o tamanho do termo.
export function regexBusca(texto) {
  const termo = String(texto ?? '').trim().slice(0, 50);
  return new RegExp(termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

// Garante que o valor vire um array (select multiple com 1 item chega como string).
export function lista(valor) {
  if (valor == null || valor === '') return [];
  return Array.isArray(valor) ? valor : [valor];
}

// Página de mensagem padrão (sucesso, erro, aviso).
export function mensagem(res, { titulo, texto, tipo = 'success', voltar = '/', textoVoltar = 'Continuar', status = 200 }) {
  res.status(status).render('mensagem', { titulo, texto, tipo, voltar, textoVoltar });
}

export function naoEncontrado(res, voltar = '/') {
  mensagem(res, {
    titulo: 'Registro não encontrado',
    texto: 'O registro solicitado não existe ou foi excluído.',
    tipo: 'warning',
    voltar,
    textoVoltar: 'Voltar',
    status: 404
  });
}

// Usado em router.param('id'): responde 404 se o id não for um ObjectId válido.
export function validarId(voltar) {
  return (req, res, next, id) => (isValidObjectId(id) ? next() : naoEncontrado(res, voltar));
}
