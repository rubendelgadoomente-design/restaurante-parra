// Carta de vinos de Parra, transcrita de la foto de la carta del local (Roni, 03/12/2026).
// Precios tal cual en la carta, IVA incluido. "copa" y "media" (botella 3/8) solo si la carta los da.
// Los marcados con "POR CONFIRMAR" se leyeron con dudas en la foto: revisar con Roni.

export type Vino = {
  nombre: string;
  zona?: string; // D.O. o variedad cuando la carta la indica ("Rueda", "Albariño"...)
  botella: string;
  media?: string; // botella 3/8
  copa?: string;
};

export type GrupoVinos = {
  titulo: string;
  subgrupos: { titulo?: string; vinos: Vino[] }[];
};

export const VINOS_ACTUALIZADOS = '03/12/2026';

export const CARTA_VINOS: GrupoVinos[] = [
  {
    titulo: 'Rioja',
    subgrupos: [
      {
        vinos: [
          { nombre: 'Muga', botella: '33,00 €' },
          { nombre: 'Ramón Bilbao Reserva', botella: '28,00 €' },
          { nombre: 'Ramón Bilbao Edición Limitada', botella: '28,00 €' },
          { nombre: 'Tío Martín', botella: '23,50 €' },
          { nombre: 'Ramón Bilbao', botella: '22,00 €', media: '15,00 €' },
          { nombre: 'Azpilicueta', botella: '22,20 €' }, // POR CONFIRMAR precio
          { nombre: 'Cune', botella: '19,50 €' },
          { nombre: 'Rioja de la casa', botella: '18,50 €', copa: '3,90 €' },
        ],
      },
    ],
  },
  {
    titulo: 'Ribera del Duero',
    subgrupos: [
      {
        vinos: [
          { nombre: 'Pago de Carraovejas', botella: '57,00 €' },
          { nombre: 'Malleolus', botella: '50,00 €' },
          { nombre: 'Protos Grajo Viejo', botella: '67,00 €' }, // POR CONFIRMAR nombre
          { nombre: 'Matarromera', botella: '35,00 €' },
          { nombre: 'Gran Solorca Reserva', botella: '27,90 €' },
          { nombre: 'Emilio Moro', botella: '34,00 €' },
          { nombre: 'Arzuaga', botella: '34,00 €' },
          { nombre: 'Protos 27', botella: '32,80 €' },
          { nombre: 'Pesquera', botella: '32,00 €' },
          { nombre: 'López Cristóbal', botella: '31,90 €' },
          { nombre: 'Protos 3er año', botella: '29,00 €', media: '19,00 €' },
          { nombre: 'Lágrima Negra', botella: '25,90 €' },
          { nombre: 'Valdecuriel', botella: '22,90 €' },
          { nombre: 'Ribera de la casa', botella: '18,90 €', copa: '3,90 €' },
        ],
      },
    ],
  },
  {
    titulo: 'Por regiones',
    subgrupos: [
      {
        titulo: 'Castilla',
        vinos: [
          { nombre: 'Abadía Retuerta Selección Especial', botella: '42,90 €' },
          { nombre: 'Mauro 2023', botella: '50,00 €' },
        ],
      },
      {
        titulo: 'Madrid',
        vinos: [
          { nombre: 'Cómo no te voy a querer', botella: '24,50 €' },
          { nombre: 'Tagonius', botella: '25,90 €' },
        ],
      },
      {
        titulo: 'Extremadura',
        vinos: [{ nombre: 'Habla del Silencio', botella: '25,90 €' }],
      },
    ],
  },
  {
    titulo: 'Rosados y blancos',
    subgrupos: [
      {
        vinos: [
          { zona: 'Rueda', nombre: 'Protos Cuvée Blanco Verdejo', botella: '19,20 €' }, // POR CONFIRMAR nombre y precio
          { zona: 'Godello', nombre: 'Pondoria, criado sobre lías', botella: '24,20 €' }, // POR CONFIRMAR nombre
          { zona: 'Albariño', nombre: 'Martín Códax 2020', botella: '21,90 €' },
          { zona: 'Rueda', nombre: 'José Pariente', botella: '22,00 €' },
          { zona: 'Albariño', nombre: 'Camiño do Rei', botella: '19,90 €', copa: '4,00 €' }, // POR CONFIRMAR nombre
          { zona: 'Cigales', nombre: 'Rosado', botella: '16,50 €', copa: '3,60 €' }, // la carta pone "Rueda: Rosado Cigales": POR CONFIRMAR
          { zona: 'Rueda', nombre: 'Blanco Verdejo', botella: '16,50 €', copa: '3,60 €' },
        ],
      },
    ],
  },
  {
    titulo: 'Semidulces',
    subgrupos: [
      {
        vinos: [
          { nombre: 'Yllera 5.5 Frizzante', botella: '18,00 €', copa: '3,90 €' },
          { nombre: 'Libalis', botella: '16,50 €', copa: '3,60 €' },
        ],
      },
    ],
  },
];
