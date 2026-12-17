/* ============================================================
   Mi Aguiar Nails — ajustes do site
   Tudo que a Mi pode querer mudar fica aqui.
   ============================================================ */
window.MI = {
  // Link do App da Web do Google Apps Script (termina em /exec).
  // Enquanto estiver vazio, o site roda em MODO DEMONSTRAÇÃO (horários de mentira).
  API_URL: 'https://script.google.com/macros/s/AKfycbzNtx7KQJ6gFhwOL_m6eYv-dhKeGa8AyFL9zVphYfDMmTbvNJm5hAazhdxmV-Q35auJ/exec',

  // Crédito no rodapé
  LINKEDIN_SARAH: '',          // ← link do LinkedIn da Sarah (vazio = o link não aparece)

  WHATSAPP: '5511978894796',
  INSTAGRAM: 'miaguiar.nails',

  // Sinal para garantir o horário
  SINAL: 'R$ 30,00',          // ← confirmar valor com a Mi
  // A chave Pix NÃO fica aqui (este arquivo é público). Ela fica no Code.gs (CONFIG.PIX_CHAVE)
  // e só é enviada pra cliente depois que ela reserva. Na tela aparece mascarada.
  PIX_CHAVE: '',
  PIX_NOME: '',               // ← nome que aparece no Pix (ajuda a cliente a conferir)
  PIX_CIDADE: 'Sao Paulo',     // cidade que vai dentro do QR Code do Pix
  PRAZO_SINAL_HORAS: 6,       // mesmo valor do Code.gs (tempo pra pagar antes do horário ser liberado)

  // Pix automático pelo Mercado Pago: o site liga SOZINHO quando o MP_TOKEN está no Apps Script.
  // (este valor só vale enquanto o site não conseguiu perguntar à agenda)
  PIX_AUTOMATICO: false,
  PRAZO_PIX_MIN: 30,          // mesmo valor do Code.gs

  ENDERECO: 'Rua Monteiro de Melo, 115 – sala 1 – Lapa, São Paulo',
  HORARIOS: 'Terça a sexta, das 9h às 19h · Sábado e domingo, das 10h às 15h',

  // Serviços: preço em reais, duração em minutos (estimativas — ajuste à vontade)
  SERVICOS: [
    { id: 'apl-fibra',  grupo: 'Aplicações',   nome: 'Fibra de vidro',  preco: 145, min: 150, desc: 'Alongamento com fibra, formato e comprimento à sua escolha.', remocao: true },
    { id: 'apl-gel',    grupo: 'Aplicações',   nome: 'Banho de gel',    preco: 100, min: 120, desc: 'Gel sobre a unha natural, pra deixar mais firme e durável.', remocao: true },
    { id: 'remocao',    grupo: 'Aplicações',   nome: 'Remoção',         preco: 30,  min: 40,  desc: 'Retirada segura do material, sem agredir a unha.' },
    { id: 'man-fibra',  grupo: 'Manutenções',  nome: 'Fibra de vidro',  preco: 115, min: 120, desc: 'Manutenção da sua fibra.' },
    { id: 'pacote-15',  grupo: 'Manutenções',  nome: 'Pacote 15 dias',  preco: 150, min: 120, desc: 'Manutenção no esquema de pacote quinzenal.' },
    { id: 'man-gel',    grupo: 'Manutenções',  nome: 'Banho de gel',    preco: 100, min: 90,  desc: 'Manutenção do seu banho de gel.' },
    // Só aparece abrindo o site com ?teste no fim do link (ex.: .../index.html?teste). Sinal de R$ 0,10.
    // Funciona só enquanto MODO_TESTE estiver true no Code.gs.
    { id: 'teste',      grupo: 'Teste',        nome: 'Serviço de teste', preco: 0.10, min: 30, desc: 'Só pra testar o Pix automático (sinal de R$ 0,10).', teste: true },
  ],

  // Reposição de unha (cobrada por unha, avisada na observação)
  REPOSICAO_UNHA: 5,

  // Remoção junto com aplicação (material de outro lugar)
  REMOCAO_EXTRA: { preco: 30, min: 40 },

  NAIL_ART: [
    { id: 'nenhuma', nome: 'Sem nail art', preco: 0,  min: 0 },
    { id: 'facil',   nome: 'Fácil',        preco: 15, min: 15 },
    { id: 'media',   nome: 'Média',        preco: 25, min: 30 },
    { id: 'dificil', nome: 'Difícil',      preco: 40, ate: 60, min: 45 },
  ],
};
