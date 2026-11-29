import conexao from '../config/conexao.js';

export const tipos = ['Copo', 'Ferramenta de bar', 'Eletrodoméstico'];

const UtensilioSchema = new conexao.Schema({
  nome: { type: String, required: true },
  tipo: { type: String, enum: tipos, required: true },
  capacidade: Number,
  descricao: String
});

const Utensilio = conexao.model('Utensilio', UtensilioSchema);

export default Utensilio;
