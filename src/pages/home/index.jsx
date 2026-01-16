"use client";

import { useState, useEffect } from 'react';
import { db } from '../api/usuarios.js'; 
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function Home() {
  const [tipoCaderno, setTipoCaderno] = useState('code');
  const [nome, setNome] = useState('');
  const [status, setStatus] = useState('Sistema Online');
  const [textoNota, setTextoNota] = useState('');
  const [linguagem, setLinguagem] = useState('javascript');
  const [minhasNotas, setMinhasNotas] = useState([]);
  const [editandoIndex, setEditandoIndex] = useState(null);
  
  const [modal, setModal] = useState({ aberto: false, titulo: '', mensagem: '', tipo: 'erro', acao: null });
  
  const router = useRouter();

  const tecnologias = [
    { id: 'javascript', nome: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
    { id: 'react', nome: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
    { id: 'nextjs', nome: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg' },
    { id: 'nodejs', nome: 'Node.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
    { id: 'php', nome: 'PHP', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg' },
    { id: 'java', nome: 'Java', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg' },
    { id: 'html5', nome: 'HTML', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
    { id: 'css3', nome: 'CSS', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' },
  ];

 
  useEffect(() => {
    const idUsuario = localStorage.getItem('usuario_id'); 
    if (!idUsuario) {
      router.push('/');
    } else {
      carregarDados(idUsuario);
    }
  }, []);

  const carregarDados = async (idNumerico) => {
    try {
    
      const docRef = doc(db, "usuarios", idNumerico);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setNome(docSnap.data().nome);
        setMinhasNotas(docSnap.data().anotacoes || []);
      }
    } catch (err) { 
      setStatus("Erro de Conexão"); 
    }
  };

 
  const salvarRegistro = async () => {
    if (!textoNota) {
      setModal({ aberto: true, titulo: 'Campo Vazio', mensagem: 'Por favor, digite algum código ou nota antes de salvar.', tipo: 'erro' });
      return;
    }
    
    setStatus("Sincronizando...");
    try {
      const idUsuario = localStorage.getItem('usuario_id'); 
      const docRef = doc(db, "usuarios", idUsuario);
      let notasAtualizadas = [...minhasNotas];

      const novoItem = { 
        texto: textoNota, 
        lang: linguagem, 
        tipo: tipoCaderno,
        criadoEm: new Date().toLocaleString('pt-BR') 
      };

      if (editandoIndex !== null) {
        notasAtualizadas[editandoIndex] = novoItem;
        setEditandoIndex(null);
      } else {
        notasAtualizadas.unshift(novoItem);
      }

      
      await updateDoc(docRef, { anotacoes: notasAtualizadas });
      
      setMinhasNotas(notasAtualizadas);
      setTextoNota('');
      setStatus("Salvo com sucesso!");
      setTimeout(() => setStatus("Sistema Online"), 2000);
    } catch (err) { 
        setStatus("Erro ao salvar"); 
    }
  };

  const confirmarExclusao = (index) => {
    setModal({
      aberto: true,
      titulo: 'Confirmar Exclusão',
      mensagem: 'Tem certeza que deseja apagar este registro permanentemente?',
      tipo: 'confirmar',
      acao: () => apagarRegistro(index)
    });
  };

  const apagarRegistro = async (index) => {
    setStatus("Apagando...");
    try {
      const idUsuario = localStorage.getItem('usuario_id');
      const docRef = doc(db, "usuarios", idUsuario);
      const novasNotas = minhasNotas.filter((_, i) => i !== index);
      
      await updateDoc(docRef, { anotacoes: novasNotas });
      
      setMinhasNotas(novasNotas);
      setStatus("Registro removido!");
    } catch (err) { 
        setStatus("Erro ao apagar"); 
    }
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-300 font-sans pb-20 selection:bg-cyan-500/30">
      
      <AnimatePresence>
        {modal.aberto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-[#0b0f1a] border border-white/10 p-8 rounded-3xl max-w-sm w-full shadow-2xl">
              <h2 className={`font-black mb-2 uppercase tracking-tighter ${modal.tipo === 'erro' ? 'text-red-500' : 'text-cyan-500'}`}>
                {modal.titulo}
              </h2>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">{modal.mensagem}</p>
              <div className="flex gap-3">
                {modal.tipo === 'confirmar' && (
                  <button onClick={() => setModal({aberto: false})} className="flex-1 px-4 py-3 rounded-xl text-xs font-bold text-slate-500 hover:bg-white/5 transition-all">CANCELAR</button>
                )}
                <button 
                  onClick={() => { if(modal.acao) modal.acao(); setModal({aberto: false}); }} 
                  className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${modal.tipo === 'erro' ? 'bg-red-500 text-white' : 'bg-cyan-500 text-black'}`}
                >
                  {modal.tipo === 'erro' ? 'ENTENDIDO' : 'CONFIRMAR'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto p-4 md:p-10">
        
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 border-b border-white/5 pb-10 gap-6">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">
              SEJA BEM-VINDO, <span className="text-cyan-400 underline decoration-cyan-500/30">{nome}</span>
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-mono">{status}</p>
            </div>
          </motion.div>

          <div className="flex bg-[#0b0f1a] p-1.5 rounded-2xl border border-white/5 shadow-inner">
            <button onClick={() => setTipoCaderno('code')} className={`px-8 py-3 rounded-xl text-[10px] font-black transition-all ${tipoCaderno === 'code' ? 'bg-cyan-500 text-black' : 'text-slate-500 hover:text-white'}`}>CÓDIGOS</button>
            <button onClick={() => setTipoCaderno('notes')} className={`px-8 py-3 rounded-xl text-[10px] font-black transition-all ${tipoCaderno === 'notes' ? 'bg-yellow-500 text-black' : 'text-slate-500 hover:text-white'}`}>NOTAS</button>
          </div>
        </header>

        <div className="flex flex-wrap gap-4 mb-10 justify-center">
          {tecnologias.map((tech) => (
            <button key={tech.id} onClick={() => setLinguagem(tech.id)} className={`flex flex-col items-center p-4 rounded-2xl border transition-all duration-300 ${linguagem === tech.id ? 'border-cyan-500 bg-cyan-500/10 scale-110 shadow-lg shadow-cyan-500/10' : 'border-white/5 opacity-40 hover:opacity-100 hover:bg-white/5'}`}>
              <img src={tech.icon} className="w-7 h-7 mb-2" alt={tech.nome} />
              <span className="text-[9px] font-bold tracking-tighter uppercase">{tech.nome}</span>
            </button>
          ))}
          <button 
            onClick={() => { const l = prompt("Qual a linguagem?"); if(l) setLinguagem(l.toLowerCase()) }} 
            className="flex flex-col items-center p-4 rounded-2xl border border-dashed border-white/20 hover:border-cyan-500 hover:bg-cyan-500/10 transition-all"
          >
            <div className="w-7 h-7 mb-2 flex items-center justify-center font-bold text-xl">+</div>
            <span className="text-[9px] font-bold uppercase">OUTROS</span>
          </button>
        </div>

        <section className="mb-20">
          <motion.div layout className={`rounded-3xl border overflow-hidden shadow-2xl bg-[#0b0f1a] transition-all duration-500 ${tipoCaderno === 'code' ? 'border-cyan-500/20' : 'border-yellow-500/20'}`}>
            <div className="bg-white/5 px-8 py-4 border-b border-white/5 flex justify-between items-center">
               <span className={`text-[11px] font-black tracking-widest ${tipoCaderno === 'code' ? 'text-cyan-400' : 'text-yellow-400'}`}>
                 MODO_{tipoCaderno.toUpperCase()} // {linguagem.toUpperCase()}
               </span>
               <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/40"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/40"></div>
               </div>
            </div>
            <textarea 
              value={textoNota} 
              onChange={(e) => setTextoNota(e.target.value)}
              className="w-full h-80 bg-transparent p-10 text-sm outline-none resize-none font-mono leading-relaxed placeholder:text-slate-800"
              placeholder={tipoCaderno === 'code' ? "// Comece a codar aqui..." : "Escreva suas anotações aqui..."}
            />
            <div className="p-6 bg-black/40 flex justify-end gap-5 items-center">
              {editandoIndex !== null && (
                <button onClick={() => {setEditandoIndex(null); setTextoNota('')}} className="text-[10px] font-black text-red-500 hover:underline">CANCELAR EDIÇÃO</button>
              )}
              <button onClick={salvarRegistro} className={`px-14 py-4 rounded-2xl font-black text-xs uppercase transition-all active:scale-95 shadow-2xl ${tipoCaderno === 'code' ? 'bg-cyan-500 text-black hover:bg-white' : 'bg-yellow-500 text-black hover:bg-white'}`}>
                {editandoIndex !== null ? 'ATUALIZAR REGISTRO' : 'SALVAR NO BANCO'}
              </button>
            </div>
          </motion.div>
        </section>

        <div className="space-y-10">
          <div className="flex items-center gap-6">
             <h2 className="text-[11px] font-black text-slate-700 tracking-[1em] uppercase whitespace-nowrap">ARQUIVOS_SALVOS</h2>
             <div className="h-[1px] w-full bg-white/5"></div>
          </div>
          
          <AnimatePresence>
            {minhasNotas.filter(n => n.tipo === tipoCaderno).map((nota, index) => (
              <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-[#0b0f1a]/50 border border-white/5 rounded-3xl overflow-hidden group hover:border-white/10 transition-all">
                <div className="px-8 py-5 flex justify-between items-center bg-white/[0.02]">
                  <div className="flex items-center gap-4">
                    <img src={tecnologias.find(t => t.id === nota.lang)?.icon} className="w-5 h-5 opacity-50" alt="" />
                    <div>
                      <span className="text-[10px] font-black text-white uppercase tracking-tighter">{nota.lang}</span>
                      <p className="text-[8px] text-slate-600 font-mono italic">{nota.criadoEm}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => { setTextoNota(nota.texto); setLinguagem(nota.lang); setEditandoIndex(index); window.scrollTo({top:0, behavior:'smooth'})}} className="text-[10px] font-black text-cyan-500 bg-cyan-500/5 px-5 py-2.5 rounded-xl border border-cyan-500/10 hover:bg-cyan-500 hover:text-black transition-all">EDITAR</button>
                    <button onClick={() => confirmarExclusao(index)} className="text-[10px] font-black text-red-500 bg-red-500/5 px-5 py-2.5 rounded-xl border border-red-500/10 hover:bg-red-500 hover:text-white transition-all">APAGAR</button>
                  </div>
                </div>
                <div className="p-4 bg-black/20 font-mono">
                  {tipoCaderno === 'code' ? (
                    <SyntaxHighlighter language={nota.lang} style={vscDarkPlus} customStyle={{ background: 'transparent', padding: '1.5rem', fontSize: '13px', borderRadius: '1.5rem' }}>
                      {nota.texto}
                    </SyntaxHighlighter>
                  ) : (
                    <div className="p-8 text-sm text-yellow-100/60 leading-relaxed italic border-l-2 border-yellow-500/30 ml-4 whitespace-pre-wrap">
                      {nota.texto}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}