import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const App = () => {
  const [tab, setTab] = useState('finanzas');
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');
  const [historial, setHistorial] = useState([]);

  // Estados Crédito Colombia
  const [prestamo, setPrestamo] = useState('');
  const [tasaEA, setTasaEA] = useState('');
  const [plazo, setPlazo] = useState('');
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    const datos = localStorage.getItem('elite_pro_v5');
    if (datos) setHistorial(JSON.parse(datos));
  }, []);

  useEffect(() => {
    localStorage.setItem('elite_pro_v5', JSON.stringify(historial));
  }, [historial]);

  const registrarMovimiento = (tipo) => {
    if (!concepto || !monto) return;
    const nuevo = { id: Date.now(), concepto, monto: parseInt(monto), tipo, fecha: new Date().toLocaleDateString('es-CO') };
    setHistorial([nuevo, ...historial]);
    setConcepto(''); setMonto('');
  };

  const calcularCredito = (e) => {
    e.preventDefault();
    const P = parseFloat(prestamo), EA = parseFloat(tasaEA) / 100, n = parseInt(plazo);
    if (P > 0 && EA > 0 && n > 0) {
      const iM = Math.pow(1 + EA, 1 / 12) - 1;
      const cuota = (P * iM) / (1 - Math.pow(1 + iM, -n));
      const seguro = (P / 1000000) * 1150;
      setResultado({ cuota: Math.round(cuota), seguro: Math.round(seguro), total: Math.round(cuota + seguro), imv: (iM * 100).toFixed(2) });
    }
  };

  const formatoCOP = (v) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v);
  const saldoNeto = historial.reduce((acc, item) => item.tipo === 'Ahorro' ? acc + item.monto : acc - item.monto, 0);

  return (
    <div style={{ backgroundColor: '#020408', minHeight: '100vh', color: '#f1f5f9', overflowX: 'hidden' }}>

      {/* --- NAVBAR SUPERIOR ULTRA-MODERNO --- */}
      <nav className="navbar fixed-top shadow-lg" style={{ backgroundColor: 'rgba(5, 10, 20, 0.8)', backdropFilter: 'blur(25px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container py-2 d-flex justify-content-between align-items-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="d-flex align-items-center">
            <div className="logo-box">E</div>
            <span className="ms-2 fw-bold d-none d-sm-inline" style={{ letterSpacing: '1px' }}>ELITE <span className="text-info">CO</span></span>
          </motion.div>

          <div className="nav-pill-container">
            {['finanzas', 'simulador'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`nav-pill-btn ${tab === t ? 'active' : ''}`}
              >
                {t === 'finanzas' ? '💰 Sueldo' : '🏦 Crédito'}
                {tab === t && <motion.div layoutId="pill" className="nav-pill-bg" />}
              </button>
            ))}
          </div>

          <div className="text-end">
            <small className="text-secondary d-block" style={{ fontSize: '9px', fontWeight: '800' }}>DISPONIBLE</small>
            <span className={`fw-bold ${saldoNeto >= 0 ? 'text-info' : 'text-danger'}`}>{formatoCOP(saldoNeto)}</span>
          </div>
        </div>
      </nav>

      <div className="container" style={{ paddingTop: '110px', paddingBottom: '60px' }}>
        <AnimatePresence mode="wait">
          {tab === 'finanzas' ? (
            <motion.div key="f" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="row g-4">
              <div className="col-lg-5">
                <div className="glass-card p-4 h-100">
                  <h5 className="fw-bold mb-4 text-info">Nuevo Movimiento</h5>
                  <div className="mb-3">
                    <label className="input-label">Descripción</label>
                    <input type="text" className="premium-input" placeholder="Ej: Pago PAF S.A.S" value={concepto} onChange={e => setConcepto(e.target.value)} />
                  </div>
                  <div className="mb-4">
                    <label className="input-label">Monto (Pesos)</label>
                    <input type="number" className="premium-input" placeholder="$ 0" value={monto} onChange={e => setMonto(e.target.value)} />
                  </div>
                  <div className="d-flex gap-3">
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => registrarMovimiento('Gasto')} className="btn-premium btn-gasto">GASTO</motion.button>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => registrarMovimiento('Ahorro')} className="btn-premium btn-ahorro">AHORRO</motion.button>
                  </div>
                </div>
              </div>

              <div className="col-lg-7">
                <div className="glass-card p-4">
                  <h5 className="fw-bold mb-4 text-secondary">Historial Inteligente</h5>
                  <div className="custom-scroll" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                    {historial.map((item) => (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="history-item" key={item.id}>
                        <div className="d-flex align-items-center">
                          <div className={`indicator ${item.tipo === 'Gasto' ? 'bg-danger' : 'bg-info'}`} />
                          <div>
                            <div className="fw-bold small">{item.concepto}</div>
                            <div className="text-secondary" style={{ fontSize: '11px' }}>{item.fecha}</div>
                          </div>
                        </div>
                        <div className={`fw-bold ${item.tipo === 'Gasto' ? 'text-danger' : 'text-info'}`}>
                          {item.tipo === 'Gasto' ? '-' : '+'}{formatoCOP(item.monto)}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="s" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="row justify-content-center">
              <div className="col-lg-6">
                <div className="glass-card p-5 border-info-soft">
                  <div className="text-center mb-4">
                    <h3 className="fw-bold">Simulador Bancario</h3>
                    <p className="text-secondary small">Cálculo de cuota real con Tasa E.A.</p>
                  </div>
                  <form onSubmit={calcularCredito}>
                    <div className="mb-3">
                      <label className="input-label">Valor del Préstamo</label>
                      <input type="number" className="premium-input" placeholder="$ 0.000.000" value={prestamo} onChange={e => setPrestamo(e.target.value)} />
                    </div>
                    <div className="row g-3 mb-4">
                      <div className="col-6">
                        <label className="input-label">Tasa E.A. (%)</label>
                        <input type="number" step="0.01" className="premium-input" placeholder="Ej: 25.5" value={tasaEA} onChange={e => setTasaEA(e.target.value)} />
                      </div>
                      <div className="col-6">
                        <label className="input-label">Meses</label>
                        <input type="number" className="premium-input" placeholder="Plazo" value={plazo} onChange={e => setPlazo(e.target.value)} />
                      </div>
                    </div>
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="btn-premium btn-calc">CALCULAR MI CUOTA</motion.button>
                  </form>

                  {resultado && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="result-box mt-4">
                      <div className="d-flex justify-content-between mb-2"><span>Tasa M.V:</span><span className="text-info">{resultado.imv}%</span></div>
                      <div className="d-flex justify-content-between mb-3 border-bottom border-secondary pb-2"><span>Seguro Vida:</span><span>{formatoCOP(resultado.seguro)}</span></div>
                      <div className="text-center">
                        <small className="text-info fw-bold d-block mb-1">TOTAL MENSUAL</small>
                        <h2 className="fw-bold text-white m-0">{formatoCOP(resultado.total)}</h2>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        /* --- ESTILOS PREMIUM CUSTOM --- */
        .logo-box {
          width: 38px; height: 38px; border-radius: 12px;
          background: linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%);
          display: grid; place-items: center; color: white; font-weight: 900;
          box-shadow: 0 4px 15px rgba(0, 210, 255, 0.4);
        }

        .nav-pill-container {
          background: rgba(255,255,255,0.03); padding: 5px; border-radius: 50px;
          display: flex; gap: 5px; border: 1px solid rgba(255,255,255,0.05);
        }

        .nav-pill-btn {
          position: relative; border: none; background: none; color: #64748b;
          padding: 8px 20px; font-weight: 700; font-size: 14px; transition: 0.3s;
        }

        .nav-pill-btn.active { color: white; }
        .nav-pill-bg {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          border-radius: 50px; z-index: -1;
        }

        .glass-card {
          background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(10px);
          border-radius: 28px; border: 1px solid rgba(255,255,255,0.05);
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        }

        .input-label { font-size: 11px; font-weight: 700; color: #3b82f6; margin-bottom: 8px; display: block; text-transform: uppercase; letter-spacing: 1px; }

        .premium-input {
          width: 100%; background: #020617; border: 2px solid #1e293b;
          border-radius: 16px; padding: 14px; color: white; transition: 0.3s;
        }

        .premium-input:focus {
          border-color: #3b82f6; box-shadow: 0 0 15px rgba(59, 130, 246, 0.2); outline: none; transform: translateY(-1px);
        }

        .btn-premium {
          border: none; border-radius: 16px; padding: 15px; font-weight: 800; width: 100%;
          transition: 0.3s; letter-spacing: 1px;
        }

        .btn-gasto { background: transparent; border: 2px solid #ef4444; color: #ef4444; }
        .btn-gasto:hover { background: #ef4444; color: white; }

        .btn-ahorro { background: linear-gradient(45deg, #0ea5e9, #2563eb); color: white; box-shadow: 0 10px 20px rgba(37, 99, 235, 0.3); }

        .btn-calc { background: linear-gradient(90deg, #3b82f6, #8b5cf6); color: white; }

        .history-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 18px; background: rgba(255,255,255,0.02); border-radius: 18px;
          margin-bottom: 12px; transition: 0.3s; border: 1px solid transparent;
        }

        .history-item:hover { background: rgba(255,255,255,0.05); border-color: rgba(59, 130, 246, 0.2); }

        .indicator { width: 8px; height: 8px; border-radius: 50%; margin-right: 15px; box-shadow: 0 0 10px currentColor; }

        .result-box {
          background: rgba(0,0,0,0.2); padding: 20px; border-radius: 20px;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .custom-scroll::-webkit-scrollbar { width: 5px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;