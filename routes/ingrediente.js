import { Router } from 'express';
import Ingrediente, { categorias } from '../models/Ingrediente.js';
import Receita from '../models/Receita.js';
import { regexBusca, mensagem, naoEncontrado, validarId } from '../util/helpers.js';

const router = Router();
router.param('id', validarId('/ingrediente/lst'));

// Listar + pesquisar (GET mostra tudo; POST aplica os filtros do formulário)
async function listar(req, res) {
  const { nome = '', categoria = '', alcool = '' } = req.body ?? {};
  const consulta = {};
  if (String(nome).trim()) consulta.nome = regexBusca(nome);
  if (categorias.includes(categoria)) consulta.categoria = categoria;
  if (alcool === 'com') consulta.teorAlcoolico = { $gt: 0 };
  if (alcool === 'sem') consulta.teorAlcoolico = 0;

  const ingredientes = await Ingrediente.find(consulta);
  res.render('ingrediente/lst', {
    ingredientes,
    categorias,
    filtro: { nome, categoria, alcool },
    filtrando: Object.keys(consulta).length > 0
  });
}
router.get('/lst', listar);
router.post('/lst', listar);

function dadosDoForm(body) {
  const { nome, categoria, teorAlcoolico, unidadeMedida, observacao } = body;
  return { nome, categoria, teorAlcoolico, unidadeMedida, observacao };
}

// Cadastrar
router.get('/add', (req, res) => {
  res.render('ingrediente/form', { titulo: 'Cadastrar ingrediente', acao: '/ingrediente/add/ok', ingrediente: {}, categorias });
});

router.post('/add/ok', async (req, res) => {
  try {
    const ingrediente = await Ingrediente.create(dadosDoForm(req.body));
    mensagem(res, { titulo: 'Cadastro concluído', texto: `Ingrediente "${ingrediente.nome}" cadastrado.`, voltar: '/ingrediente/lst' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro no cadastro', texto: 'Não foi possível cadastrar o ingrediente. Confira os dados.', tipo: 'danger', voltar: '/ingrediente/add', textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Editar
router.get('/edt/:id', async (req, res) => {
  const ingrediente = await Ingrediente.findById(req.params.id);
  if (!ingrediente) return naoEncontrado(res, '/ingrediente/lst');
  res.render('ingrediente/form', { titulo: 'Editar ingrediente', acao: `/ingrediente/edt/${ingrediente._id}`, ingrediente, categorias });
});

router.post('/edt/:id', async (req, res) => {
  try {
    const ingrediente = await Ingrediente.findByIdAndUpdate(req.params.id, dadosDoForm(req.body), { runValidators: true });
    if (!ingrediente) return naoEncontrado(res, '/ingrediente/lst');
    mensagem(res, { titulo: 'Alteração salva', texto: `Ingrediente "${req.body.nome}" atualizado.`, voltar: '/ingrediente/lst' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro ao salvar', texto: 'Não foi possível atualizar o ingrediente. Confira os dados.', tipo: 'danger', voltar: `/ingrediente/edt/${req.params.id}`, textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Excluir (bloqueia se o ingrediente estiver em alguma receita)
router.post('/del/:id', async (req, res) => {
  const emUso = await Receita.find({ 'ingredientes.ingrediente': req.params.id }, 'nome');
  if (emUso.length) {
    return mensagem(res, {
      titulo: 'Exclusão não permitida',
      texto: `Este ingrediente é usado em: ${emUso.map(r => r.nome).join(', ')}. Remova-o dessas receitas antes de excluir.`,
      tipo: 'warning',
      voltar: '/ingrediente/lst',
      textoVoltar: 'Voltar à lista',
      status: 409
    });
  }
  await Ingrediente.findByIdAndDelete(req.params.id);
  res.redirect('/ingrediente/lst');
});

// Visualizar
router.get('/:id', async (req, res) => {
  const ingrediente = await Ingrediente.findById(req.params.id);
  if (!ingrediente) return naoEncontrado(res, '/ingrediente/lst');
  const receitas = await Receita.find({ 'ingredientes.ingrediente': ingrediente._id });
  res.render('ingrediente/detalhe', { ingrediente, receitas });
});

export default router;
