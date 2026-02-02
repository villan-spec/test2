export interface OHLCV {
  time: string; // ISO date
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Trade {
  entryTime: string;
  exitTime: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  pnlPercent: number;
}

export interface BacktestResult {
  metrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    profitFactor: number;
    tradesCount: number;
    sortinoRatio: number;
  };
  equityCurve: { time: string; equity: number; price: number }[];
  trades: Trade[];
}

export enum StrategyType {
  SMA_CROSSOVER = 'SMA_CROSSOVER',
  RSI_MEAN_REVERSION = 'RSI_MEAN_REVERSION',
  BOLLINGER_BREAKOUT = 'BOLLINGER_BREAKOUT',
  GRID_TRADING = 'GRID_TRADING', // From PDF context
  CUSTOM_PYTHON = 'CUSTOM_PYTHON',
}

export interface StrategyConfig {
  type: StrategyType;
  parameters: Record<string, number>;
  code?: string; // For custom python strategy
}
