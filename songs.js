// Catálogo de músicas (vídeos de karaokê do YouTube, com letra no próprio vídeo).
// cat: favoritas | sertanejo | romanticas | mpb | festa
window.SONGS = [
  { id: 'tfhwXKd1W_o', t: 'Evidências', a: 'Chitãozinho e Xororó', cat: ['favoritas', 'sertanejo'] },
  { id: '_lMLH9L9kk8', t: 'Detalhes', a: 'Roberto Carlos', cat: ['favoritas', 'romanticas'] },
  { id: 'uT7M6wvUujY', t: 'Como É Grande o Meu Amor por Você', a: 'Roberto Carlos', cat: ['favoritas', 'romanticas'] },
  { id: 'PVM12ypMmn8', t: 'Sonhos', a: 'Peninha', cat: ['favoritas', 'romanticas'] },
  { id: 'Zsiqy-LicOc', t: 'Pense em Mim', a: 'Leandro e Leonardo', cat: ['favoritas', 'sertanejo'] },
  { id: 'NCKubQ71T3o', t: 'É o Amor', a: 'Zezé Di Camargo e Luciano', cat: ['favoritas', 'sertanejo'] },
  { id: 'SHT33jxUHsE', t: 'Boate Azul', a: 'Bruno e Marrone', cat: ['favoritas', 'sertanejo'] },
  { id: 'paEuuY8hyXs', t: 'Garçom', a: 'Reginaldo Rossi', cat: ['favoritas', 'romanticas'] },
  { id: 'Xa6jihxiZOM', t: 'Gostava Tanto de Você', a: 'Tim Maia', cat: ['favoritas', 'romanticas'] },
  { id: 'g80CAlUYb9c', t: 'Ah! Como Eu Amei', a: 'Benito di Paula', cat: ['favoritas', 'romanticas'] },
  { id: 'D0rNKAEgh28', t: 'Whisky a Go Go', a: 'Roupa Nova', cat: ['favoritas', 'romanticas'] },
  { id: 'WsnHBnpo7ZU', t: 'Aquarela', a: 'Toquinho', cat: ['favoritas', 'mpb'] },

  { id: 'nzDhX3zVJzo', t: 'Choram as Rosas', a: 'Bruno e Marrone', cat: ['sertanejo'] },
  { id: 'ud7wdN3RMXw', t: 'Dormi na Praça', a: 'Bruno e Marrone', cat: ['sertanejo'] },
  { id: 'yfKp2CDoCsQ', t: 'Eu Juro', a: 'Leandro e Leonardo', cat: ['sertanejo'] },
  { id: 'xhIUyZx-el4', t: 'Talismã', a: 'Leandro e Leonardo', cat: ['sertanejo'] },
  { id: '-Bo8lcgYEGM', t: 'Alô', a: 'Chitãozinho e Xororó', cat: ['sertanejo'] },
  { id: 'K9Q9f1TYmlk', t: 'Sinônimos', a: 'Chitãozinho e Xororó', cat: ['sertanejo'] },
  { id: 'iRRR586XqcA', t: 'Borboletas', a: 'Victor e Léo', cat: ['sertanejo'] },
  { id: 'onuY7JQWqLo', t: 'Folha Seca', a: 'Amado Batista', cat: ['sertanejo', 'romanticas'] },
  { id: 'Zlt7pgTOFQ0', t: 'Meu Ex Amor', a: 'Amado Batista', cat: ['sertanejo', 'romanticas'] },
  { id: 'i0RsVQxkQJ8', t: 'De Quem É a Culpa?', a: 'Marília Mendonça', cat: ['sertanejo'] },
  { id: 'ZlHrV6WJ-sY', t: 'Eu Sei de Cor', a: 'Marília Mendonça', cat: ['sertanejo'] },
  { id: 'N7bchxCxYlQ', t: 'Flor e o Beija-Flor', a: 'Henrique e Juliano, Marília Mendonça', cat: ['sertanejo'] },
  { id: 'bG4yFYsTTV8', t: 'Medo Bobo', a: 'Maiara e Maraisa', cat: ['sertanejo'] },
  { id: 'lWmWNHuMUgo', t: 'Cobaia', a: 'Lauana Prado', cat: ['sertanejo'] },
  { id: '1690AEHPOxw', t: 'Escrito nas Estrelas', a: 'Lauana Prado', cat: ['sertanejo'] },
  { id: 'HPlaCYrRU4Q', t: 'Que Sorte a Nossa', a: 'Paula Mattos', cat: ['sertanejo'] },
  { id: 'O4bAmeP-3a0', t: 'Pássaro de Fogo', a: 'Paula Fernandes, Ana Castela', cat: ['sertanejo'] },

  { id: 'qbCUViw6-5I', t: 'Cheia de Manias', a: 'Raça Negra', cat: ['romanticas', 'festa'] },
  { id: 'SzMEcN6YAsw', t: 'Beijos, Blues e Poesia', a: 'Seu Desejo', cat: ['romanticas'] },
  { id: 'BDqBqXZqPmc', t: 'Menina Veneno', a: 'Ritchie', cat: ['romanticas', 'mpb'] },

  { id: 'Il806ZdULEk', t: 'Sangue Latino', a: 'Secos e Molhados', cat: ['mpb'] },
  { id: 'j3ddfgRtBCY', t: 'Exagerado', a: 'Cazuza', cat: ['mpb'] },
  { id: 'oPEsF8Rj0w8', t: 'Tempo Perdido', a: 'Legião Urbana', cat: ['mpb'] },
  { id: 'HycjqQvu7pM', t: 'Pais e Filhos', a: 'Legião Urbana', cat: ['mpb'] },
  { id: '_vvsLBBBP_U', t: 'Pelados em Santos', a: 'Mamonas Assassinas', cat: ['mpb', 'festa'] },

  { id: 'au6pl4bL_e0', t: 'Eva', a: 'Banda Eva', cat: ['festa'] },
  { id: '1rQPqjhMl5g', t: 'Mal Acostumado', a: 'Ara Ketu', cat: ['festa'] },
  { id: 'gF73KklLX6M', t: 'Quando a Chuva Passar', a: 'Ivete Sangalo', cat: ['festa', 'romanticas'] },
  { id: 'kLeTK9Onlkg', t: 'Voando pro Pará', a: 'Joelma', cat: ['festa'] },
  { id: 'ILZU_Z7Vbr8', t: 'Príncipe Encantado', a: 'Rey Vaqueiro, Joelma', cat: ['festa'] }
];

window.CATS = [
  { k: 'favoritas', n: 'Clássicas' },
  { k: 'todas', n: 'Todas' },
  { k: 'sertanejo', n: 'Sertanejo' },
  { k: 'romanticas', n: 'Românticas' },
  { k: 'mpb', n: 'MPB e Rock' },
  { k: 'festa', n: 'Pagode, Axé e Forró' },
  { k: 'minhas', n: 'Adicionadas' }
];
