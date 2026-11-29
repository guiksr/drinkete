import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import Receita, { tecnicas, dificuldades, descritores } from '../models/Receita.js';
import Ingrediente from '../models/Ingrediente.js';
import Utensilio from '../models/Utensilio.js';
import Passo from '../models/Passo.js';
import { regexBusca, lista, mensagem, naoEncontrado, validarId } from '../util/helpers.js';

const router = Router();
router.param('id', validarId('/receita/lst'));

// Listar + pesquisar (GET mostra tudo; POST aplica os filtros do formulário)
async function listar(req, res) {
  const { nome = '', tecnica = '', dificuldade = '', descritor = '', ingrediente = '' } = req.body ?? {};
  const consulta = {};
  if (String(nome).trim()) consulta.nome = regexBusca(nome);
  if (tecnicas.includes(tecnica)) consulta.tecnica = tecnica;
  if (dificuldades.includes(dificuldade)) consulta.dificuldade = dificuldade;
  if (descritores.includes(descritor)) consulta.descritores = descritor;
  if (isValidObjectId(ingrediente)) consulta['ingredientes.ingrediente'] = ingrediente;

  const [receitas, ingredientes] = await Promise.all([
    Receita.find(consulta).populate('utensilios'),
    Ingrediente.find()
  ]);
  res.render('receita/lst', {
    receitas,
    ingredientes,
    tecnicas,
    dificuldades,
    descritores,
    filtro: { nome, tecnica, dificuldade, descritor, ingrediente },
    filtrando: Object.keys(consulta).length > 0
  });
}
router.get('/lst', listar);
router.post('/lst', listar);

// Converte o corpo do formulário nos campos do schema.
// Só entram os ingredientes com quantidade preenchida.
function dadosDoForm(body) {
  const { nome, descricao, categoria, tecnica, dificuldade, guarnicao } = body;
  const ingredientes = Object.values(body.ingredientes ?? {})
    .filter(i => Number(i?.quantidade) > 0)
    .map(i => ({ ingrediente: i.ingrediente, quantidade: i.quantidade, unidade: i.unidade }));
  return {
    nome, descricao, categoria, tecnica, dificuldade, guarnicao,
    descritores: lista(body.descritores),
    utensilios: lista(body.utensilios),
    ingredientes
  };
}

const FALTANDO = 'Marque ao menos um descritor e um utensílio e informe a quantidade de ao menos um ingrediente.';
const incompleto = dados => !dados.ingredientes.length || !dados.descritores.length || !dados.utensilios.length;

async function renderForm(res, titulo, acao, receita) {
  const [ingredientes, utensilios] = await Promise.all([
    Ingrediente.find(),
    Utensilio.find()
  ]);
  res.render('receita/form', { titulo, acao, receita, ingredientes, utensilios, tecnicas, dificuldades, descritores });
}

// Cadastrar
router.get('/add', (req, res) => renderForm(res, 'Cadastrar receita', '/receita/add/ok', {}));

router.post('/add/ok', async (req, res) => {
  const dados = dadosDoForm(req.body);
  if (incompleto(dados)) {
    return mensagem(res, { titulo: 'Dados incompletos', texto: FALTANDO, tipo: 'warning', voltar: '/receita/add', textoVoltar: 'Voltar ao formulário', status: 400 });
  }
  try {
    const receita = await Receita.create(dados);
    mensagem(res, { titulo: 'Cadastro concluído', texto: `Receita "${receita.nome}" cadastrada.`, voltar: '/receita/lst' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro no cadastro', texto: 'Não foi possível cadastrar a receita. Confira os dados.', tipo: 'danger', voltar: '/receita/add', textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Editar
router.get('/edt/:id', async (req, res) => {
  const receita = await Receita.findById(req.params.id);
  if (!receita) return naoEncontrado(res, '/receita/lst');
  await renderForm(res, 'Editar receita', `/receita/edt/${receita._id}`, receita);
});

router.post('/edt/:id', async (req, res) => {
  const voltar = `/receita/edt/${req.params.id}`;
  const dados = dadosDoForm(req.body);
  if (incompleto(dados)) {
    return mensagem(res, { titulo: 'Dados incompletos', texto: FALTANDO, tipo: 'warning', voltar, textoVoltar: 'Voltar ao formulário', status: 400 });
  }
  try {
    const receita = await Receita.findByIdAndUpdate(req.params.id, dados, { runValidators: true });
    if (!receita) return naoEncontrado(res, '/receita/lst');
    mensagem(res, { titulo: 'Alteração salva', texto: `Receita "${dados.nome}" atualizada.`, voltar: `/receita/${req.params.id}`, textoVoltar: 'Ver receita' });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro ao salvar', texto: 'Não foi possível atualizar a receita. Confira os dados.', tipo: 'danger', voltar, textoVoltar: 'Voltar ao formulário', status: 400 });
  }
});

// Excluir (remove também os passos da receita)
router.post('/del/:id', async (req, res) => {
  await Passo.deleteMany({ receita: req.params.id });
  await Receita.findByIdAndDelete(req.params.id);
  res.redirect('/receita/lst');
});

// Visualizar (detalhes + passos)
router.get('/:id', async (req, res) => {
  const receita = await Receita.findById(req.params.id).populate('ingredientes.ingrediente').populate('utensilios');
  if (!receita) return naoEncontrado(res, '/receita/lst');
  const passos = await Passo.find({ receita: receita._id }).sort('ordem');
  res.render('receita/detalhe', { receita, passos });
});

// Cadastrar passo de uma receita
router.post('/:id/passo', async (req, res) => {
  const voltar = `/receita/${req.params.id}`;
  if (!(await Receita.exists({ _id: req.params.id }))) return naoEncontrado(res, '/receita/lst');
  const { ordem, descricao, dica } = req.body;
  try {
    await Passo.create({ receita: req.params.id, ordem, descricao, dica });
    mensagem(res, { titulo: 'Cadastro concluído', texto: 'Passo cadastrado.', voltar });
  } catch (erro) {
    mensagem(res, { titulo: 'Erro no cadastro', texto: 'Não foi possível cadastrar o passo. Confira os dados.', tipo: 'danger', voltar, textoVoltar: 'Voltar à receita', status: 400 });
  }
});

export default router;
