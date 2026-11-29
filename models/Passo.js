import conexao from '../config/conexao.js';

const PassoSchema = new conexao.Schema({
  receita: { type: conexao.Schema.Types.ObjectId, ref: 'Receita', required: true },
  ordem: { type: Number, required: true },
  descricao: { type: String, required: true },
  dica: String
});

const Passo = conexao.model('Passo', PassoSchema);

export default Passo;
