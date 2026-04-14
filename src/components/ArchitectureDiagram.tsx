import React from 'react';
import { Smartphone, Wifi, Globe, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const ArchitectureDiagram: React.FC = () => {
  return (
    <div className="p-10 bg-black border border-border rounded-2xl my-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-10">
        {/* Clients */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-3 text-text-dim">
            <Smartphone size={28} />
            <Smartphone size={28} />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-text-dim">Hotspot Clients</span>
        </div>

        <ArrowRight className="hidden md:block opacity-20 text-text-dim" />

        {/* Android Device */}
        <motion.div 
          className="p-8 border border-border bg-card rounded-2xl relative"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex flex-col items-center gap-4">
            <Smartphone size={48} className="text-accent" />
            <div className="text-center">
              <div className="text-sm font-bold uppercase tracking-tight">Android Router</div>
              <div className="text-[10px] font-mono text-text-dim mt-1">iptables + iproute2</div>
            </div>
          </div>
          
          {/* Internal Logic Labels */}
          <div className="absolute -top-3 -right-3 bg-accent text-black text-[9px] font-bold px-2.5 py-1 rounded-full shadow-lg shadow-accent/20">
            ROOT ACCESS
          </div>
        </motion.div>

        <div className="flex flex-col gap-5">
          <ArrowRight className="hidden md:block opacity-20 text-text-dim rotate-[-20deg]" />
          <ArrowRight className="hidden md:block opacity-20 text-text-dim rotate-[20deg]" />
        </div>

        {/* Gateways */}
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-4 p-4 border border-border bg-card rounded-xl">
            <Wifi size={24} className="text-success" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-tight">ISP 1 (Converge)</div>
              <div className="text-[10px] font-mono text-text-dim">192.168.100.100</div>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 border border-border bg-card rounded-xl">
            <Wifi size={24} className="text-[#7B61FF]" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-tight">ISP 2 (Skyinet)</div>
              <div className="text-[10px] font-mono text-text-dim">192.168.100.1</div>
            </div>
          </div>
        </div>

        <ArrowRight className="hidden md:block opacity-20 text-text-dim" />

        {/* Internet */}
        <div className="flex flex-col items-center gap-3">
          <Globe size={40} className="text-accent animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-text-dim">Public Internet</span>
        </div>
      </div>
    </div>
  );
};
