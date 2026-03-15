export const LEVELS = [
  {
    id: 1,
    worldWidth: 1280,
    worldHeight: 720,
    playerStart: { x: 640, y: 360 },
    bgColor: '#1a1a2e',
    tileColor: '#16213e',
    waves: [
      {
        trigger: 'start',
        enemies: [{ type: 'grunt', count: 4, pattern: 'edges' }]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 3, pattern: 'edges' },
          { type: 'shooter', count: 2, pattern: 'edges' }
        ]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 5, pattern: 'edges' },
          { type: 'shooter', count: 3, pattern: 'edges' }
        ]
      }
    ]
  },
  {
    id: 2,
    worldWidth: 1280,
    worldHeight: 720,
    playerStart: { x: 640, y: 360 },
    bgColor: '#1a2a1a',
    tileColor: '#162616',
    waves: [
      {
        trigger: 'start',
        enemies: [
          { type: 'grunt', count: 3, pattern: 'edges' },
          { type: 'charger', count: 2, pattern: 'edges' }
        ]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 4, pattern: 'edges' },
          { type: 'shooter', count: 2, pattern: 'edges' },
          { type: 'charger', count: 2, pattern: 'edges' }
        ]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 6, pattern: 'edges' },
          { type: 'shooter', count: 3, pattern: 'edges' },
          { type: 'charger', count: 3, pattern: 'edges' }
        ]
      }
    ]
  },
  {
    id: 3,
    worldWidth: 1280,
    worldHeight: 720,
    playerStart: { x: 640, y: 360 },
    bgColor: '#2a1a1a',
    tileColor: '#261616',
    waves: [
      {
        trigger: 'start',
        enemies: [
          { type: 'grunt', count: 5, pattern: 'edges' },
          { type: 'shooter', count: 3, pattern: 'edges' },
          { type: 'charger', count: 2, pattern: 'edges' }
        ]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 6, pattern: 'edges' },
          { type: 'shooter', count: 4, pattern: 'edges' },
          { type: 'charger', count: 3, pattern: 'edges' }
        ]
      },
      {
        trigger: 'waveCleared',
        enemies: [
          { type: 'grunt', count: 8, pattern: 'edges' },
          { type: 'shooter', count: 5, pattern: 'edges' },
          { type: 'charger', count: 4, pattern: 'edges' }
        ]
      }
    ]
  }
];
