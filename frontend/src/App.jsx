import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Bell, TrendingUp, Mail, CheckCircle, XCircle, Zap, Search } from 'lucide-react';

const popularStocks = [
  // US Tech
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corp.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  // Indian Stocks (Nifty 50 Examples)
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'INFY.NS', name: 'Infosys' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank' },
  { symbol: 'SBIN.NS', name: 'State Bank of India' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel' },
  { symbol: 'ITC.NS', name: 'ITC Limited' },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank' },
  { symbol: 'LT.NS', name: 'Larsen & Toubro' },
  { symbol: 'TATAMOTORS.NS', name: 'Tata Motors' },
];

function App() {
  const [email, setEmail] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filteredStocks, setFilteredStocks] = useState(popularStocks);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleStockChange = (e) => {
    const value = e.target.value.toUpperCase();
    setStock(value);

    if (value.trim() === '') {
      setFilteredStocks(popularStocks);
    } else {
      const filtered = popularStocks.filter(
        (s) =>
          s.symbol.toLowerCase().includes(value.toLowerCase()) ||
          s.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredStocks(filtered);
    }
    setIsDropdownOpen(true);
  };

  const selectStock = (selectedStock) => {
    setStock(selectedStock.symbol);
    setIsDropdownOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/subscriptions`, {
        email,
        stockSymbol: stock,
      });

      setStatus({ type: 'success', message: response.data.message });
      setStock('');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setStatus({ type: 'error', message: err.response.data.error });
      } else {
        setStatus({ type: 'error', message: 'Failed to subscribe. Server error.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!email || !stock) {
      setStatus({ type: 'error', message: 'Please enter both Email and Stock Symbol to unsubscribe.' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.delete(`${apiUrl}/api/subscriptions`, {
        data: { email, stockSymbol: stock }
      });

      setStatus({ type: 'success', message: response.data.message });
      setStock('');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setStatus({ type: 'error', message: err.response.data.error });
      } else {
        setStatus({ type: 'error', message: 'Failed to unsubscribe.' });
      }
    } finally {
      setLoading(false);
    }
  }

  const handleSendNow = async () => {
    if (!email || !stock) {
      setStatus({ type: 'error', message: 'Please enter both Email and Stock Symbol to send an immediate update.' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/subscriptions/send-now`, {
        email,
        stockSymbol: stock
      });

      setStatus({ type: 'success', message: response.data.message });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setStatus({ type: 'error', message: err.response.data.error });
      } else {
        setStatus({ type: 'error', message: 'Failed to send immediate update.' });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse"></div>
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-purple-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-primary-500/10 rounded-2xl mb-4 border border-primary-500/20 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <TrendingUp className="w-8 h-8 text-primary-500" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            Stock Alerts
          </h1>
          <p className="text-slate-400 font-medium">Daily opening & closing price updates delivered to your inbox.</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-8 rounded-3xl shadow-2xl transition-all duration-300 hover:shadow-primary-500/10 hover:border-slate-600">
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-slate-300 block">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-primary-400 transition-colors" />
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="stock" className="text-sm font-semibold text-slate-300 block">Stock Symbol</label>
              <div className="relative group" ref={dropdownRef}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Search className="h-5 w-5 text-slate-500 group-focus-within:text-primary-400 transition-colors" />
                </div>
                <input
                  type="text"
                  id="stock"
                  value={stock}
                  onChange={handleStockChange}
                  onFocus={() => setIsDropdownOpen(true)}
                  className="block w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all uppercase"
                  placeholder="AAPL, RELIANCE.NS..."
                  required
                  autoComplete="off"
                />

                {/* Autocomplete Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute z-20 w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto custom-scrollbar">
                    {filteredStocks.length > 0 ? (
                      <ul className="py-2">
                        {filteredStocks.map((s, index) => (
                          <li
                            key={index}
                            onClick={() => selectStock(s)}
                            className="px-4 py-2 hover:bg-slate-700/50 cursor-pointer flex justify-between items-center group/item transition-colors"
                          >
                            <span className="font-bold text-white group-hover/item:text-primary-400 transition-colors">{s.symbol}</span>
                            <span className="text-xs text-slate-400 font-medium truncate ml-3">{s.name}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-3 text-sm text-slate-400 text-center">
                        Press enter to use custom symbol "{stock}"
                      </div>
                    )}
                  </div>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">Hint: Add .NS for Indian stocks (e.g., RELIANCE.NS)</p>
            </div>

            <div className="pt-2 flex flex-col space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Bell className="w-4 h-4 mr-2" />
                    Subscribe to Alerts
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleUnsubscribe}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 transition-colors disabled:opacity-50"
              >
                Unsubscribe
              </button>

              <button
                type="button"
                onClick={handleSendNow}
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-primary-400 bg-primary-900/30 hover:bg-primary-900/50 border border-primary-500/30 hover:border-primary-500/60 transition-colors disabled:opacity-50 mt-4"
              >
                <Zap className="w-4 h-4 mr-2" />
                Send Update Now
              </button>
            </div>
          </form>

          {status.message && (
            <div className={`mt-6 p-4 rounded-xl flex items-start ${status.type === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-green-500/10 border border-green-500/20 text-green-400'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              {status.type === 'error' ? (
                <XCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
              )}
              <p className="text-sm font-medium leading-relaxed">{status.message}</p>
            </div>
          )}
        </div>

        <p className="text-center text-slate-500 text-xs mt-8">
          Powered by Yahoo Finance & Node Cron.
        </p>
      </div>
    </div>
  );
}

export default App;
