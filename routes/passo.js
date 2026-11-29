import { Router } from 'express';
import Passo from '../models/Passo.js';
import { mensagem, naoEncontrado, validarId } from '../util/helpers.js';

// Os passos são listados e cadastrados na página de cada receita (/receita/:id).
// Aqui ficam a edição e a exclusão de um passo.
const router = Router();
router.param('id', validarId('/receita/lst'));

router.get('/edt/:id', async (req, res) => {
  const passo = await Passo.findById(req.params.id).populate('receita', 'nome');
  if (!passo) return naoEncontrado(res, '/receita/lst');
  res.render('passo/form', { passo });
});

router.post('/edt/:id', async (req, res) => {
  const { ordem, descricao, dica } = req.body;
  try {
    const passo = await Passo.findByIdAndUpdate(req.params.id, { ordem, descricao, dica }, { runValidators: true });
    if (!passo) return naoEncontrado(res, '/receita/lst');
    res.redirect(`/receita/${passo.receita}`);
  } catch (erro) {
    mensagem(res, { titulo: 'Erro ao salvar', texto: 'Não foi possível atualizar o passo. Confira os dados.', tipo: 'danger', voltar: `/passo/edt/${req.params.id}`, textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

router.post('/del/:id', async (req, res) => {
  const passo = await Passo.findByIdAndDelete(req.params.id);
  if (!passo) return naoEncontrado(res, '/receita/lst');
  res.redirect(`/receita/${passo.receita}`);
});

export default router;
