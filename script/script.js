// Variável que guarda quanto de água já foi bebido hoje
let consumido = 0;

// Função para atualizar a tela
function atualizarTela() {
  // Pega a meta digitada pelo usuário
  const metaInput = document.getElementById('meta');
  const meta = parseInt(metaInput.value) || 2000;

  // Calcula quanto falta (não deixa ser negativo)
  const faltam = Math.max(meta - consumido, 0);

  // Calcula a porcentagem de progresso
  let porcentagem = (consumido / meta) * 100;
  if (porcentagem > 100) porcentagem = 100;

  // Atualiza os textos na tela
  document.getElementById('consumido').textContent = consumido;
  document.getElementById('metaExibida').textContent = meta;
  document.getElementById('faltam').textContent = faltam;

  // Atualiza a barra de progresso
  document.getElementById('barra').style.width = porcentagem + '%';

  // Mostra mensagem de parabéns se atingiu a meta
  const mensagem = document.getElementById('mensagem');
  if (consumido >= meta) {
    mensagem.classList.remove('hidden');
  } else {
    mensagem.classList.add('hidden');
  }
}

// Função chamada ao clicar nos botões de quantidade
function adicionarAgua(quantidade) {
  consumido = consumido + quantidade;
  salvarRegistroAutomatico(); // Salva sozinho toda vez que bebe água
  atualizarTela();
}

// Pede um valor personalizado ao usuário
function adicionarAguaPersonalizada() {
  const valor = prompt('Quantos ml você bebeu?');
  const quantidade = parseInt(valor);

  // Verifica se o valor é um número válido
  if (!isNaN(quantidade) && quantidade > 0) {
    adicionarAgua(quantidade);
  } else {
    alert('Por favor, digite um número válido.');
  }
}

// Volta o contador para zero
function resetar() {
  if (confirm('Tem certeza que deseja zerar o contador?')) {
    consumido = 0;
    salvarRegistroAutomatico(); // Salva o zero também
    atualizarTela();
  }
}

// Função que pega a data de hoje no formato "2026-12-17"
function obterDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

// Função que pega o mês atual no formato "2026-12"
function obterMesAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  return `${ano}-${mes}`;
}

// Salva o consumo do dia automaticamente no histórico
function salvarRegistroAutomatico() {
  const dataHoje = obterDataHoje();
  const mesAtual = obterMesAtual();

  // Pega os dados já salvos (ou começa com objeto vazio)
  const historico = JSON.parse(localStorage.getItem('historicoAgua')) || {};

  // Salva o valor de hoje no mês atual
  if (!historico[mesAtual]) {
    historico[mesAtual] = {};
  }

  historico[mesAtual][dataHoje] = consumido;

  // Guarda de volta no navegador
  localStorage.setItem('historicoAgua', JSON.stringify(historico));
}

// Carrega o registro do dia atual quando o app abre
function carregarRegistroDoDia() {
  const dataHoje = obterDataHoje();
  const mesAtual = obterMesAtual();
  const historico = JSON.parse(localStorage.getItem('historicoAgua')) || {};

  // Se existir registro para hoje, usa ele. Se não, começa do zero.
  if (historico[mesAtual] && historico[mesAtual][dataHoje] !== undefined) {
    consumido = historico[mesAtual][dataHoje];
  } else {
    consumido = 0;
  }
}

// Calcula a média do mês atual
function calcularMediaDoMes() {
  const mesAtual = obterMesAtual();
  const historico = JSON.parse(localStorage.getItem('historicoAgua')) || {};

  if (!historico[mesAtual]) {
    return { media: 0, dias: 0, registros: {} };
  }

  const registros = historico[mesAtual];
  const dias = Object.keys(registros);
  const total = dias.reduce((soma, dia) => soma + registros[dia], 0);
  const media = dias.length > 0 ? Math.round(total / dias.length) : 0;

  return { media, dias: dias.length, registros };
}

// Mostra ou esconde o histórico
function alternarHistorico() {
  const secao = document.getElementById('historico');
  const estaAtivo = secao.classList.contains('ativo');

  if (estaAtivo) {
    secao.classList.remove('ativo');
  } else {
    atualizarHistorico();
    secao.classList.add('ativo');
  }
}

// Atualiza os números e a lista de dias na tela
function atualizarHistorico() {
  const { media, dias, registros } = calcularMediaDoMes();

  document.getElementById('mediaMes').textContent = media;
  document.getElementById('diasRegistrados').textContent = dias;

  const lista = document.getElementById('listaHistorico');
  lista.innerHTML = '';

  // Coloca os dias em ordem decrescente (o mais recente primeiro)
  const diasOrdenados = Object.keys(registros).sort().reverse();

  for (const dia of diasOrdenados) {
    const item = document.createElement('div');
    item.className = 'dia-registro';
    item.innerHTML = `
      <span class="text-gray-700">${formatarData(dia)}</span>
      <span class="font-bold text-blue-700">${registros[dia]} ml</span>
    `;
    lista.appendChild(item);
  }

  // Se não tiver nenhum dia salvo ainda
  if (diasOrdenados.length === 0) {
    lista.innerHTML = '<p class="text-gray-500 text-sm">Nenhum registro neste mês ainda.</p>';
  }
}

// Transforma "2026-12-17" em "17/12/2026"
function formatarData(dataString) {
  const [ano, mes, dia] = dataString.split('-');
  return `${dia}/${mes}/${ano}`;
}

// Salva a meta diária no celular/navegador
function salvarMeta() {
  const metaInput = document.getElementById('meta');
  const meta = parseInt(metaInput.value) || 2000;
  localStorage.setItem('metaAgua', meta);
}

// Carrega a meta diária salva quando o app abre
function carregarMeta() {
  const metaSalva = localStorage.getItem('metaAgua');
  if (metaSalva !== null) {
    document.getElementById('meta').value = parseInt(metaSalva);
  }
}

// Atualiza a tela sempre que a meta for alterada
document.getElementById('meta').addEventListener('input', function() {
  atualizarTela();
  salvarMeta();
});

// Carrega a meta salva e o registro de hoje
carregarMeta();
carregarRegistroDoDia();
atualizarTela();
