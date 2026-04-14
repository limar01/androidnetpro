/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Shield, Cpu, Activity, Info, ChevronRight, Github, ExternalLink, LayoutDashboard, Settings, Share2, Users, FileCode, ListTree, Search, Save, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SHELL_SCRIPTS, KOTLIN_CODE } from './android-code';
import { CodeBlock } from './components/CodeBlock';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';

export default function App() {
  // Gateway State
  const [gw1, setGw1] = useState('192.168.100.100');
  const [gw2, setGw2] = useState('192.168.100.1');
  const [isDetecting, setIsDetecting] = useState(false);
  const [alerts, setAlerts] = useState<{ id: number; msg: string; type: 'info' | 'error' | 'success' }[]>([]);

  // Monitoring State
  const [metrics, setMetrics] = useState({
    isp1: { latency: 12, download: 142.5, status: 'online' },
    isp2: { latency: 24, download: 48.2, status: 'online' }
  });

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        isp1: {
          latency: Math.max(8, prev.isp1.latency + (Math.random() * 4 - 2)),
          download: Math.max(100, prev.isp1.download + (Math.random() * 10 - 5)),
          status: prev.isp1.status
        },
        isp2: {
          latency: Math.max(15, prev.isp2.latency + (Math.random() * 6 - 3)),
          download: Math.max(30, prev.isp2.download + (Math.random() * 4 - 2)),
          status: prev.isp2.status
        }
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addAlert = (msg: string, type: 'info' | 'error' | 'success' = 'info') => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setAlerts(prev => prev.filter(a => a.id !== id)), 5000);
  };

  const handleDetect = () => {
    setIsDetecting(true);
    addAlert('Scanning network for gateways...', 'info');
    setTimeout(() => {
      setGw1('192.168.100.100');
      setGw2('192.168.100.1');
      setIsDetecting(false);
      addAlert('Gateways detected successfully', 'success');
    }, 2000);
  };

  const handleApply = (isp: number) => {
    addAlert(`Applying configuration for ISP ${isp}...`, 'info');
    setTimeout(() => {
      addAlert(`ISP ${isp} gateway updated to ${isp === 1 ? gw1 : gw2}`, 'success');
    }, 1000);
  };

  const toggleFailover = (isp: number) => {
    setMetrics(prev => {
      const newStatus = isp === 1 
        ? (prev.isp1.status === 'online' ? 'offline' : 'online')
        : (prev.isp2.status === 'online' ? 'offline' : 'online');
      
      if (newStatus === 'offline') {
        addAlert(`ISP ${isp} connection lost! Triggering failover...`, 'error');
      } else {
        addAlert(`ISP ${isp} connection restored. Resuming load balance.`, 'success');
      }

      return {
        ...prev,
        [isp === 1 ? 'isp1' : 'isp2']: {
          ...prev[isp === 1 ? 'isp1' : 'isp2'],
          status: newStatus,
          latency: newStatus === 'offline' ? -1 : prev[isp === 1 ? 'isp1' : 'isp2'].latency
        }
      };
    });
  };

  return (
    <div className="flex min-h-screen bg-bg text-text-main font-sans selection:bg-accent selection:text-black">
      {/* Alerts Overlay */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 w-80">
        <AnimatePresence>
          {alerts.map(alert => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`p-4 rounded-xl border shadow-2xl flex items-start gap-3 ${
                alert.type === 'error' ? 'bg-danger/10 border-danger text-danger' :
                alert.type === 'success' ? 'bg-success/10 border-success text-success' :
                'bg-card border-border text-accent'
              }`}
            >
              {alert.type === 'error' ? <AlertTriangle size={18} /> : 
               alert.type === 'success' ? <CheckCircle2 size={18} /> : 
               <Info size={18} />}
              <div className="text-xs font-bold uppercase tracking-tight leading-tight">
                {alert.msg}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar */}
      <aside className="w-64 border-r border-border p-8 flex flex-col gap-10 hidden lg:flex">
        <div className="flex items-center gap-2.5 text-accent font-extrabold text-lg uppercase tracking-widest">
          <Terminal size={20} />
          Nexus Router
        </div>
        
        <nav>
          <ul className="flex flex-col gap-3">
            {[
              { icon: LayoutDashboard, label: 'Dashboard', active: true },
              { icon: Settings, label: 'Interface Config' },
              { icon: Share2, label: 'Load Balancing' },
              { icon: Users, label: 'Hotspot Clients' },
              { icon: FileCode, label: 'IPTables Rules' },
              { icon: ListTree, label: 'System Logs' },
            ].map((item, i) => (
              <li 
                key={i} 
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm cursor-pointer transition-all border ${
                  item.active 
                    ? 'bg-card text-accent border-border' 
                    : 'text-text-dim border-transparent hover:text-text-main'
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto pt-5 border-t border-border">
          <div className="status-pill w-full justify-between">
            <span className="text-text-dim">Root Access</span>
            <span className="text-success font-bold">GRANTED</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto flex flex-col gap-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Network Overview</h1>
            <p className="text-text-dim text-sm mt-1">Mode: Multipath Round-Robin</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleDetect}
              disabled={isDetecting}
              className="status-pill hover:border-accent transition-colors disabled:opacity-50"
            >
              <Search size={14} className={isDetecting ? 'animate-spin' : ''} />
              {isDetecting ? 'Detecting...' : 'Detect Gateways'}
            </button>
            <div className="status-pill">
              <span className="dot dot-success animate-pulse"></span>
              Hotspot: ACTIVE (4 Clients)
            </div>
          </div>
        </header>

        {/* Gateway Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* ISP 1 */}
          <div className={`gateway-card transition-all ${metrics.isp1.status === 'offline' ? 'opacity-50 grayscale' : ''}`}>
            <div className="flex justify-between mb-5">
              <div className="flex-1 mr-4">
                <div className="text-[10px] text-text-dim uppercase tracking-widest mb-1">ISP 1 — CONVERGE</div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={gw1} 
                    onChange={(e) => setGw1(e.target.value)}
                    className="bg-black border border-border rounded px-2 py-1 font-mono text-sm w-full focus:border-accent outline-none"
                  />
                  <button 
                    onClick={() => handleApply(1)}
                    className="p-1.5 bg-accent text-black rounded hover:opacity-80 transition-opacity"
                    title="Apply Changes"
                  >
                    <Save size={14} />
                  </button>
                </div>
              </div>
              <button 
                onClick={() => toggleFailover(1)}
                className={`status-pill h-fit border-none ${metrics.isp1.status === 'online' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}
              >
                {metrics.isp1.status === 'online' ? 'ONLINE' : 'OFFLINE'}
              </button>
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t border-white/5">
              <div>
                <div className="text-[11px] text-text-dim uppercase">Download</div>
                <div className="text-2xl font-semibold">
                  {metrics.isp1.status === 'online' ? metrics.isp1.download.toFixed(1) : '0.0'} 
                  <span className="text-sm opacity-50 ml-1">Mbps</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-text-dim uppercase">Latency</div>
                <div className="text-2xl font-semibold">
                  {metrics.isp1.status === 'online' ? Math.round(metrics.isp1.latency) : '--'} 
                  <span className="text-sm opacity-50 ml-1">ms</span>
                </div>
              </div>
            </div>
          </div>

          {/* ISP 2 */}
          <div className={`gateway-card gateway-card-isp2 transition-all ${metrics.isp2.status === 'offline' ? 'opacity-50 grayscale' : ''}`}>
            <div className="flex justify-between mb-5">
              <div className="flex-1 mr-4">
                <div className="text-[10px] text-text-dim uppercase tracking-widest mb-1">ISP 2 — SKYINET</div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={gw2} 
                    onChange={(e) => setGw2(e.target.value)}
                    className="bg-black border border-border rounded px-2 py-1 font-mono text-sm w-full focus:border-accent outline-none"
                  />
                  <button 
                    onClick={() => handleApply(2)}
                    className="p-1.5 bg-[#7B61FF] text-white rounded hover:opacity-80 transition-opacity"
                    title="Apply Changes"
                  >
                    <Save size={14} />
                  </button>
                </div>
              </div>
              <button 
                onClick={() => toggleFailover(2)}
                className={`status-pill h-fit border-none ${metrics.isp2.status === 'online' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}
              >
                {metrics.isp2.status === 'online' ? 'ONLINE' : 'OFFLINE'}
              </button>
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t border-white/5">
              <div>
                <div className="text-[11px] text-text-dim uppercase">Download</div>
                <div className="text-2xl font-semibold">
                  {metrics.isp2.status === 'online' ? metrics.isp2.download.toFixed(1) : '0.0'} 
                  <span className="text-sm opacity-50 ml-1">Mbps</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-text-dim uppercase">Latency</div>
                <div className="text-2xl font-semibold">
                  {metrics.isp2.status === 'online' ? Math.round(metrics.isp2.latency) : '--'} 
                  <span className="text-sm opacity-50 ml-1">ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Routing Panel */}
        <div className="bg-card border border-border rounded-2xl p-6 flex-1 flex flex-col gap-6">
          <div className="flex justify-between items-center text-sm uppercase text-text-dim">
            <span>Traffic Distribution & Client Load</span>
            <span className="text-accent cursor-pointer hover:underline">Edit Rules</span>
          </div>
          
          <div className="h-10 bg-black rounded-lg flex overflow-hidden">
            <motion.div 
              animate={{ width: metrics.isp1.status === 'offline' ? '0%' : (metrics.isp2.status === 'offline' ? '100%' : '75%') }}
              className="h-full flex items-center justify-center text-[12px] font-bold bg-accent text-black overflow-hidden whitespace-nowrap"
            >
              CONVERGE ({metrics.isp1.status === 'offline' ? '0%' : (metrics.isp2.status === 'offline' ? '100%' : '75%')})
            </motion.div>
            <motion.div 
              animate={{ width: metrics.isp2.status === 'offline' ? '0%' : (metrics.isp1.status === 'offline' ? '100%' : '25%') }}
              className="h-full flex items-center justify-center text-[12px] font-bold bg-[#7B61FF] text-white overflow-hidden whitespace-nowrap"
            >
              SKYINET ({metrics.isp2.status === 'offline' ? '0%' : (metrics.isp1.status === 'offline' ? '100%' : '25%')})
            </motion.div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr>
                  <th className="p-4 text-text-dim font-medium uppercase text-[11px] border-b border-border">Device Name</th>
                  <th className="p-4 text-text-dim font-medium uppercase text-[11px] border-b border-border">Local IP</th>
                  <th className="p-4 text-text-dim font-medium uppercase text-[11px] border-b border-border">MAC Address</th>
                  <th className="p-4 text-text-dim font-medium uppercase text-[11px] border-b border-border">Gateway Affinity</th>
                  <th className="p-4 text-text-dim font-medium uppercase text-[11px] border-b border-border">Throughput</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'MacBook Pro 14', ip: '192.168.43.12', mac: 'BC:D1:77:4F:A1:02', affinity: 'Converge', affinityColor: 'text-accent', speed: '12.4 MB/s' },
                  { name: 'iPhone 15 Pro', ip: '192.168.43.45', mac: 'A4:67:3E:01:2C:99', affinity: 'Skyinet', affinityColor: 'text-[#7B61FF]', speed: '1.1 MB/s' },
                  { name: 'SmartTV-Office', ip: '192.168.43.8', mac: '10:FE:ED:B2:44:00', affinity: 'Converge', affinityColor: 'text-accent', speed: '4.8 MB/s' },
                ].map((client, i) => (
                  <tr key={i} className="hover:bg-white/2">
                    <td className="p-4 border-b border-white/3">{client.name}</td>
                    <td className="p-4 border-b border-white/3 font-mono">{client.ip}</td>
                    <td className="p-4 border-b border-white/3 font-mono text-text-dim">{client.mac}</td>
                    <td className={`p-4 border-b border-white/3 font-bold ${client.affinityColor}`}>{client.affinity}</td>
                    <td className="p-4 border-b border-white/3">{client.speed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Implementation Guide (Preserved Content) */}
        <div className="space-y-12 mt-8">
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Activity size={16} className="text-accent" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-text-dim">Network Topology</h2>
            </div>
            <ArchitectureDiagram />
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Terminal size={16} className="text-accent" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-text-dim">Linux Routing Strategy</h2>
              </div>
              <span className="text-[10px] font-mono bg-accent text-black px-2 py-0.5 rounded">SHELL</span>
            </div>
            <div className="space-y-6">
              <CodeBlock 
                code={SHELL_SCRIPTS.setup} 
                language="bash" 
                title="Initial Setup & Load Balancing" 
              />
              <CodeBlock 
                code={SHELL_SCRIPTS.detectGateways} 
                language="bash" 
                title="Gateway Detection Script" 
              />
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-accent" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-text-dim">Kotlin Core Implementation</h2>
              </div>
              <span className="text-[10px] font-mono bg-accent text-black px-2 py-0.5 rounded">KOTLIN</span>
            </div>
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-bold mb-2 uppercase tracking-tight">1. Monitoring & Detection Service</h3>
                <CodeBlock 
                  code={KOTLIN_CODE.service} 
                  language="kotlin" 
                  title="NetworkMonitorService.kt" 
                />
              </div>
            </div>
          </section>
        </div>

        {/* Mini Log Footer */}
        <div className="mini-log mt-auto">
          <div className="mb-1"><span className="text-accent">[21:34:02]</span> Routing table updated via iproute2: nexthop via {gw1} weight 3</div>
          <div className="mb-1"><span className="text-accent">[21:34:02]</span> Routing table updated via iproute2: nexthop via {gw2} weight 1</div>
          <div><span className="text-accent">[21:34:05]</span> Failover Watchdog: Gateway {gw1} is healthy. Ping 8.8.8.8 success (14ms).</div>
        </div>

        <footer className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] font-mono uppercase text-text-dim">
            © 2026 NetMaster Pro • Built for Android Rooted Environments
          </div>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 text-[11px] font-bold uppercase border border-border px-4 py-2 hover:bg-card transition-all">
              <Github size={14} />
              Source Repo
            </button>
            <button className="flex items-center gap-2 text-[11px] font-bold uppercase bg-accent text-black px-4 py-2 hover:opacity-90 transition-all">
              <ExternalLink size={14} />
              Documentation
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
