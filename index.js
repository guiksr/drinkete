import express from 'express';
import Ingrediente from './models/Ingrediente.js';
import Utensilio from './models/Utensilio.js';
import Receita from './models/Receita.js';
import Passo from './models/Passo.js';
import ingredienteRotas from './routes/ingrediente.js';
import utensilioRotas from './routes/utensilio.js';
import receitaRotas from './routes/receita.js';
import passoRotas from './routes/passo.js';
import { mensagem } from './util/helpers.js';

const app = express();

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Dashboard
app.get('/', async (req, res) => {
  const [totalReceitas, totalIngredientes, totalUtensilios, totalPassos, ultimasReceitas] = await Promise.all([
    Receita.countDocuments(),
    Ingrediente.countDocuments(),
    Utensilio.countDocuments(),
    Passo.countDocuments(),
    Receita.find().sort('-dataCadastro').limit(5)
  ]);
  res.render('dashboard', { totalReceitas, totalIngredientes, totalUtensilios, totalPassos, ultimasReceitas });
});

app.use('/ingrediente', ingredienteRotas);
app.use('/utensilio', utensilioRotas);
app.use('/receita', receitaRotas);
app.use('/passo', passoRotas);

// Página não encontrada
app.use((req, res) => {
  mensagem(res, {
    titulo: 'Página não encontrada',
    texto: `O endereço ${req.path} não existe.`,
    tipo: 'warning',
    textoVoltar: 'Ir para o painel',
    status: 404
  });
});

// Erros inesperados (o Express 5 encaminha para cá os erros das rotas async)
app.use((erro, req, res, next) => {
  console.error(erro);
  mensagem(res, {
    titulo: 'Erro inesperado',
    texto: 'Não foi possível concluir a operação. Tente novamente.',
    tipo: 'danger',
    textoVoltar: 'Ir para o painel',
    status: 500
  });
});

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`http://localhost:${porta}`));
