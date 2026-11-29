import conexao from '../config/conexao.js';

export const tecnicas = ['Batido', 'Mexido', 'Macerado', 'Montado', 'Liquidificado'];
export const dificuldades = ['Fácil', 'Média', 'Difícil'];
export const descritores = [
  'Cítrico', 'Doce', 'Amargo', 'Azedo', 'Refrescante', 'Frutado',
  'Herbal', 'Picante', 'Defumado', 'Cremoso', 'Forte', 'Leve'
];

const ReceitaSchema = new conexao.Schema({
  nome: { type: String, required: true },
  descricao: String,
  categoria: { type: String, required: true },
  tecnica: { type: String, enum: tecnicas, required: true },
  dificuldade: { type: String, enum: dificuldades, required: true },
  guarnicao: String,
  descritores: { type: [{ type: String, enum: descritores }], required: true },
  ingredientes: {
    type: [{
      ingrediente: { type: conexao.Schema.Types.ObjectId, ref: 'Ingrediente', required: true },
      quantidade: { type: Number, required: true },
      unidade: { type: String, required: true }
    }],
    required: true
  },
  utensilios: {
    type: [{ type: conexao.Schema.Types.ObjectId, ref: 'Utensilio' }],
    required: true
  },
  dataCadastro: { type: Date, default: Date.now, required: true }
});

const Receita = conexao.model('Receita', ReceitaSchema);

export default Receita;
