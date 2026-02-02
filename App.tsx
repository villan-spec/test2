import React, { useState, useEffect } from 'react';
import { OHLCV, StrategyType, BacktestResult } from './types';
import { generateData, runSimulation } from './services/mockDataService';
import { MetricsPanel } from './components/MetricsPanel';
import { ChartContainer } from './components/ChartContainer';
import { StrategyEditor } from './components/StrategyEditor';
import { 
  ArrowPathIcon, 
  ChartBarIcon, 
  CodeBracketIcon, 
  Cog6ToothIcon, 
  ArrowUpTrayIcon 
} from '@heroicons/react/24/outline';

const DEFAULT_PYTHON_CODE = `from backtesting import Strategy
from backtesting.lib import crossover
from backtesting.test import SMA

class UserStrategy(Strategy):
    n1 = 10
    n2 = 20

    def init(self):
        price = self.data.Close
        self.sma1 = self.I(SMA, price, self.n1)
        self.sma2 = self.I(SMA, price, self.n2)

    def next(self):
        if crossover(self.sma1, self.sma2):
            self.buy()
        elif crossover(self.sma2, self.sma1):
            self.sell()`;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'EDITOR'>('DASHBOARD');
  const [selectedPair, setSelectedPair] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('1D');
  
  // Date State - Default to last 1 year
  const today = new Date().toISOString().split('T')[0];
  const lastYear = new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(lastYear);
  const [endDate, setEndDate] = useState(today);

  const [selectedStrategy, setSelectedStrategy] = useState<StrategyType>(StrategyType.SMA_CROSSOVER);
  const [customCode, setCustomCode] = useState(DEFAULT_PYTHON_CODE);
  const [isRunning, setIsRunning] = useState(false);
  
  // Data State
  const [marketData, setMarketData] = useState<OHLCV[]>([]);
  const [results, setResults] = useState<BacktestResult | null>(null);

  // Initialize Data
  useEffect(() => {
    // Pass timeframe and dates to generateData
    const data = generateData(timeframe, startDate, endDate);
    setMarketData(data);
  }, [selectedPair, timeframe, startDate, endDate]);

  const handleRunBacktest = async () => {
    setIsRunning(true);
    try {
      // In a real app, this would POST to the Python API
      // await axios.post('/api/backtest', { ...config })
      
      const res = await runSimulation(selectedStrategy, marketData, customCode);
      setResults(res);
      setActiveTab('DASHBOARD');
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Placeholder for CSV parsing logic
    alert("CSV Upload feature would process file and update marketData state.");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 h-16 flex items-center px-6 justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <ChartBarIcon className="w-6 h-6 text-emerald-500" />
          <h1 className="text-xl font-bold tracking-tight text-white">QuantForge <span className="text-emerald-500 font-light">Pro</span></h1>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-1 border border-slate-700">
              <button 
                onClick={() => setActiveTab('DASHBOARD')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'DASHBOARD' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('EDITOR')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'EDITOR' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
              >
                Strategy Editor
              </button>
           </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col overflow-y-auto">
          <div className="p-6 space-y-8">
            
            {/* Asset Selection */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Data Source</label>
              <select 
                value={selectedPair}
                onChange={(e) => setSelectedPair(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              >
                <option value="BTC/USDT">Bitcoin (BTC/USDT)</option>
                <option value="ETH/USDT">Ethereum (ETH/USDT)</option>
                <option value="SOL/USDT">Solana (SOL/USDT)</option>
              </select>
              
              {/* Timeframe & Upload */}
              <div className="grid grid-cols-2 gap-2">
                <select 
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="1M">1 Minute</option>
                  <option value="1H">1 Hour</option>
                  <option value="1D">1 Day</option>
                </select>
                <label className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md px-3 py-2 text-sm cursor-pointer transition-colors">
                  <ArrowUpTrayIcon className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">Upload CSV</span>
                  <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} />
                </label>
              </div>

              {/* Date Range Selection */}
              <div className="pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-500 font-semibold">Start Date</label>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-500 font-semibold">End Date</label>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Strategy Selection */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Strategy Engine</label>
              <div className="relative">
                <select 
                  value={selectedStrategy}
                  onChange={(e) => setSelectedStrategy(e.target.value as StrategyType)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none appearance-none"
                >
                  <optgroup label="Trend Following">
                    <option value={StrategyType.SMA_CROSSOVER}>SMA Golden Cross</option>
                    <option value={StrategyType.BOLLINGER_BREAKOUT}>Bollinger Breakout</option>
                  </optgroup>
                  <optgroup label="Mean Reversion">
                    <option value={StrategyType.RSI_MEAN_REVERSION}>RSI Mean Reversion</option>
                  </optgroup>
                  <optgroup label="Algorithmic">
                    <option value={StrategyType.GRID_TRADING}>Grid Trading Bot</option>
                  </optgroup>
                  <optgroup label="Developer">
                    <option value={StrategyType.CUSTOM_PYTHON}>Custom Python Script</option>
                  </optgroup>
                </select>
                <div className="absolute right-3 top-2.5 pointer-events-none">
                  <Cog6ToothIcon className="w-4 h-4 text-slate-500" />
                </div>
              </div>

              {/* Dynamic Parameters */}
              {selectedStrategy === StrategyType.CUSTOM_PYTHON && (
                <div className="mt-4 bg-slate-800/50 rounded-lg p-3 border border-slate-700/50 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-400 uppercase">Python Script</span>
                    <button 
                      onClick={() => setActiveTab('EDITOR')} 
                      className="text-[10px] text-emerald-500 hover:text-emerald-400 uppercase tracking-wide font-semibold"
                    >
                      Open Full Editor
                    </button>
                  </div>
                  <textarea
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    className="w-full h-40 bg-slate-900 border border-slate-700 rounded-md p-3 text-[11px] font-mono text-slate-300 focus:ring-1 focus:ring-emerald-500 outline-none resize-none"
                    spellCheck="false"
                    placeholder="Enter your backtesting.py strategy here..."
                  />
                  <div className="text-[10px] text-slate-500">
                    Changes sync automatically with the main editor.
                  </div>
                </div>
              )}

              {selectedStrategy === StrategyType.SMA_CROSSOVER && (
                <div className="bg-slate-800/50 rounded-md p-3 space-y-2 border border-slate-700/50">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Fast MA</span>
                    <input type="number" defaultValue={20} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right text-xs" />
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Slow MA</span>
                    <input type="number" defaultValue={50} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right text-xs" />
                  </div>
                </div>
              )}
               {selectedStrategy === StrategyType.GRID_TRADING && (
                <div className="bg-slate-800/50 rounded-md p-3 space-y-2 border border-slate-700/50">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Grid Levels</span>
                    <input type="number" defaultValue={10} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right text-xs" />
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Range %</span>
                    <input type="number" defaultValue={5} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right text-xs" />
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-800">
              <button 
                onClick={handleRunBacktest}
                disabled={isRunning}
                className={`w-full py-3 px-4 rounded-md font-semibold text-white shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 transition-all ${isRunning ? 'bg-slate-700 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500'}`}
              >
                {isRunning ? (
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <ArrowPathIcon className="w-5 h-5" />
                )}
                {isRunning ? 'Processing...' : 'Run Backtest'}
              </button>
            </div>
          </div>

          <div className="mt-auto p-6 text-xs text-slate-600 border-t border-slate-800">
            <p>Engine: Backtesting.py</p>
            <p>Environment: v2.4.0 (Stable)</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-slate-950 p-8">
          {activeTab === 'DASHBOARD' ? (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Metrics */}
              <MetricsPanel metrics={results ? results.metrics : null} />
              
              {/* Main Chart */}
              <ChartContainer data={results ? results.equityCurve : []} />
              
              {/* Recent Trades Table (Mockup) */}
              {results && results.trades.length > 0 && (
                <div className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800">
                    <h3 className="text-lg font-semibold text-slate-200">Trade Log</h3>
                  </div>
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-800 text-slate-400 uppercase text-xs font-semibold">
                      <tr>
                        <th className="px-6 py-3">Entry Time</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3 text-right">Entry Price</th>
                        <th className="px-6 py-3 text-right">Exit Price</th>
                        <th className="px-6 py-3 text-right">PnL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {results.trades.slice(-5).reverse().map((trade, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 text-slate-300">{trade.entryTime}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${trade.type === 'LONG' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                              {trade.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-mono text-slate-300">${trade.entryPrice.toFixed(2)}</td>
                          <td className="px-6 py-4 text-right font-mono text-slate-300">${trade.exitPrice.toFixed(2)}</td>
                          <td className={`px-6 py-4 text-right font-mono font-bold ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)} ({trade.pnlPercent.toFixed(2)}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full max-w-7xl mx-auto flex flex-col gap-4">
               <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">Custom Strategy Editor</h2>
                  <div className="text-sm text-slate-400 flex items-center gap-2">
                    <CodeBracketIcon className="w-4 h-4" />
                    Python 3.10
                  </div>
               </div>
               <div className="flex-grow">
                 <StrategyEditor code={customCode} onChange={setCustomCode} />
               </div>
               <div className="bg-amber-900/20 border border-amber-900/50 p-4 rounded-md text-sm text-amber-200">
                  <strong>Security Warning:</strong> Custom strategies run in a sandboxed environment. Network requests and file system access are disabled.
               </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;