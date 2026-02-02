# ==============================================================================
# QuantForge Backend Blueprint
# Stack: FastAPI, Backtesting.py, Pandas, Uvicorn
# Usage: pip install fastapi uvicorn pandas backtesting
# ==============================================================================

from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import List, Dict, Optional
import pandas as pd
from backtesting import Backtest, Strategy
from backtesting.lib import crossover
from backtesting.test import SMA
import io

app = FastAPI(title="QuantForge Strategy Engine")

# --- DATA MODELS ---

class StrategyConfig(BaseModel):
    name: str
    params: Dict[str, float]
    code: Optional[str] = None

class BacktestRequest(BaseModel):
    strategy: StrategyConfig
    data_source: str # 'BTC', 'ETH', or 'UPLOADED_ID'
    timeframe: str

# --- STRATEGY IMPLEMENTATIONS ---

class SmaCross(Strategy):
    n1 = 10
    n2 = 20

    def init(self):
        close = self.data.Close
        self.sma1 = self.I(SMA, close, self.n1)
        self.sma2 = self.I(SMA, close, self.n2)

    def next(self):
        if crossover(self.sma1, self.sma2):
            self.buy()
        elif crossover(self.sma2, self.sma1):
            self.sell()

class GridTrading(Strategy):
    # Simplified Grid Logic from PDF Context
    grid_levels = 10
    grid_range_percent = 0.1 # 10%
    
    def init(self):
        self.grids = []
        # Dynamic grid setup would go here
        
    def next(self):
        # Grid logic implementation
        pass

# --- API ENDPOINTS ---

@app.post("/run-backtest")
async def run_backtest(request: BacktestRequest):
    """
    Executes the backtest logic. 
    NOTE: For custom user code, use docker containers (e.g. Docker SDK for Python)
    to isolate execution. 'exec()' below is for demonstration only and is UNSAFE in prod.
    """
    
    # 1. Load Data (Mocking data fetching)
    # df = pd.read_csv(f"data/{request.data_source}.csv", index_col=0, parse_dates=True)
    # For demo, creating dummy data
    import numpy as np
    index = pd.date_range("2023-01-01", periods=100, freq="D")
    df = pd.DataFrame(np.random.randint(100, 200, size=(100, 5)), columns=list("OHLCV"), index=index)
    df.columns = ["Open", "High", "Low", "Close", "Volume"]
    
    # 2. Select Strategy
    if request.strategy.name == "SMA_CROSSOVER":
        StrategyClass = SmaCross
        params = request.strategy.params
    elif request.strategy.name == "CUSTOM":
        # SECURITY WARNING: This requires sandboxing!
        # exec(request.strategy.code, globals())
        # StrategyClass = globals()['UserStrategy']
        return {"error": "Custom strategy execution requires Docker sandbox setup."}
    else:
        raise HTTPException(status_code=400, detail="Unknown strategy")

    # 3. Run Backtest
    bt = Backtest(df, StrategyClass, cash=10000, commission=.002)
    stats = bt.run(**params)
    
    # 4. Format Results
    return {
        "metrics": {
            "totalReturn": stats["Return [%]"],
            "sharpeRatio": stats["Sharpe Ratio"],
            "maxDrawdown": stats["Max. Drawdown [%]"],
            "winRate": stats["Win Rate [%]"],
            "profitFactor": stats["Profit Factor"],
            "tradesCount": stats["# Trades"],
            "sortinoRatio": stats["Sortino Ratio"]
        },
        "equityCurve": _format_equity_curve(stats._equity_curve),
        "trades": _format_trades(stats._trades)
    }

def _format_equity_curve(equity_df):
    # Convert backtesting.py equity dataframe to JSON friendly list
    return [{"time": str(i), "equity": v} for i, v in equity_df["Equity"].items()]

def _format_trades(trades_df):
    return trades_df.to_dict(orient="records")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
