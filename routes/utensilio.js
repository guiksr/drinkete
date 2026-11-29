import { Router } from 'express';
import Utensilio, { tipos } from '../models/Utensilio.js';
import Receita from '../models/Receita.js';
import { regexBusca, mensagem, naoEncontrado, validarId } from '../util/helpers.js';

const router = Router();
router.param('id', validarId('/utensilio/lst'));

// Listar + pesquisar (GET mostra tudo; POST aplica os filtros do formulário)
async function listar(req, res) {
  const { nome = '', tipo = '' } = req.body ?? {};
  const consulta = {};
  if (String(nome).trim()) consulta.nome = regexBusca(nome);
  if (tipos.includes(tipo)) consulta.tipo = tipo;

  const utensilios = await Utensilio.find(consulta);
  res.render('utensilio/lst', {
    utensilios,
    tipos,
    filtro: { nome, tipo },
    filtrando: Object.keys(consulta).length > 0
  });
}
router.get('/lst', listar);
router.post('/lst', listar);

function dadosDoForm(body) {
  const { nome, tipo, capacidade, descricao } = body;
  return { nome, tipo, capacidade: capacidade === '' ? null : capacidade, descricao };
}

// Cadastrar
router.get('/add', (req, res) => {
  res.render('utensilio/form', { titulo: 'Cadastrar utensílio', acao: '/utensilio/add/ok', utensilio: {}, tipos });
});

router.post('/add/ok', async (req, res) => {
  try {
    const utensilio = await Utensilio.create(dadosDoForm(req.body));
    mensagem(res, { titulo: 'Cadastro concluído', texto: `Utensílio "${utensilio.nome}" cadastrado.`, voltar: '/utensilio/lst' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro no cadastro', texto: 'Não foi possível cadastrar o utensílio. Confira os dados.', tipo: 'danger', voltar: '/utensilio/add', textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Editar
router.get('/edt/:id', async (req, res) => {
  const utensilio = await Utensilio.findById(req.params.id);
  if (!utensilio) return naoEncontrado(res, '/utensilio/lst');
  res.render('utensilio/form', { titulo: 'Editar utensílio', acao: `/utensilio/edt/${utensilio._id}`, utensilio, tipos });
});

router.post('/edt/:id', async (req, res) => {
  try {
    const utensilio = await Utensilio.findByIdAndUpdate(req.params.id, dadosDoForm(req.body), { runValidators: true });
    if (!utensilio) return naoEncontrado(res, '/utensilio/lst');
    mensagem(res, { titulo: 'Alteração salva', texto: `Utensílio "${req.body.nome}" atualizado.`, voltar: '/utensilio/lst' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro ao salvar', texto: 'Não foi possível atualizar o utensílio. Confira os dados.', tipo: 'danger', voltar: `/utensilio/edt/${req.params.id}`, textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Excluir (bloqueia se o utensílio estiver em alguma receita)
router.post('/del/:id', async (req, res) => {
  const emUso = await Receita.find({ utensilios: req.params.id }, 'nome');
  if (emUso.length) {
    return mensagem(res, {
      titulo: 'Exclusão não permitida',
      texto: `Este utensílio é usado em: ${emUso.map(r => r.nome).join(', ')}. Remova-o dessas receitas antes de excluir.`,
      tipo: 'warning',
      voltar: '/utensilio/lst',
      textoVoltar: 'Voltar à lista',
      status: 409
    });
  }
  await Utensilio.findByIdAndDelete(req.params.id);
  res.redirect('/utensilio/lst');
});

// Visualizar
router.get('/:id', async (req, res) => {
  const utensilio = await Utensilio.findById(req.params.id);
  if (!utensilio) return naoEncontrado(res, '/utensilio/lst');
  const receitas = await Receita.find({ utensilios: utensilio._id });
  res.render('utensilio/detalhe', { utensilio, receitas });
});

export default router;
