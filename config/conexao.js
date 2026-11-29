import mongoose from 'mongoose';

// No Atlas/Render a URL vem da variável de ambiente MONGODB_URI (arquivo .env localmente).
// Sem ela, usa o MongoDB local.
const url = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/drinkete';
const conexao = await mongoose.connect(url);

export default conexao;
