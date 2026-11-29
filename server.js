const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORTA = 3000;

app.use(cors());
app.use(express.json());

const caminhoArquivo = path.join(__dirname, 'db.json');

function lerBanco() {
  const dados = fs.readFileSync(caminhoArquivo, 'utf-8');
  return JSON.parse(dados);
}

function salvarBanco(dados) {
  fs.writeFileSync(caminhoArquivo, JSON.stringify(dados, null, 2));
}

app.get('/tarefas', (req, res) => {
  try {
    const banco = lerBanco();
    res.json(banco.tarefas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao ler as tarefas' });
  }
});

app.post('/tarefas', (req, res) => {
  try {
    const banco = lerBanco();
    const novaTarefa = {
      id: Date.now(),
      titulo: req.body.titulo,
      concluida: false
    };

    banco.tarefas.push(novaTarefa);
    salvarBanco(banco);

    res.status(201).json(novaTarefa);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao criar a tarefa' });
  }
});

app.patch('/tarefas/:id', (req, res) => {
  try {
    const banco = lerBanco();
    const id = req.params.id;
    const tarefa = banco.tarefas.find(t => t.id == id);

    if (!tarefa) {
      return res.status(404).json({ erro: 'Tarefa não encontrada' });
    }

    tarefa.concluida = req.body.concluida !== undefined ? req.body.concluida : !tarefa.concluida;
    salvarBanco(banco);

    res.json(tarefa);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar a tarefa' });
  }
});

app.delete('/tarefas/:id', (req, res) => {
  try {
    const banco = lerBanco();
    const id = req.params.id;
    const tamanhoInicial = banco.tarefas.length;

    banco.tarefas = banco.tarefas.filter(t => t.id != id);

    if (banco.tarefas.length === tamanhoInicial) {
      return res.status(404).json({ erro: 'Tarefa não encontrada' });
    }

    salvarBanco(banco);
    res.status(204).send();
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao deletar a tarefa' });
  }
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
});
