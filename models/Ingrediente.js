import conexao from '../config/conexao.js';

export const categorias = ['Destilado', 'Licor', 'Xarope', 'Suco', 'Fruta', 'Mixer', 'Outro'];

const IngredienteSchema = new conexao.Schema({
  nome: { type: String, required: true },
  categoria: { type: String, enum: categorias, required: true },
  teorAlcoolico: { type: Number, required: true },
  unidadeMedida: { type: String, required: true },
  observacao: String
});

const Ingrediente = conexao.model('Ingrediente', IngredienteSchema);

export default Ingrediente;
