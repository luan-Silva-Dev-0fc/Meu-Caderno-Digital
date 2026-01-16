"use client";

import { useState, useEffect } from 'react';
import { db } from '../api/usuarios.js'; 
import { doc, getDoc, updateDoc } from 'firebase/firestore';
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
  const [modal, setModal] = useState({ aberto: false, titulo: '', mensagem: '', tipo: 'info', acao: null });
  const [modalInput, setModalInput] = useState({ aberto: false, valor: '' });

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
      setModal({ aberto: true, titulo: 'ALERTA DE KERNEL', mensagem: 'O campo de dados está vazio. Insira uma informação válida.', tipo: 'erro' });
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
      titulo: 'CONFIRMAR DELETE',
      mensagem: 'Este registro será apagado permanentemente. Deseja prosseguir?',
      tipo: 'perigo',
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

  const handleOutraLinguagem = () => {
    if (modalInput.valor.trim()) {
      setLinguagem(modalInput.valor.toLowerCase());
      setModalInput({ aberto: false, valor: '' });
    }
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-300 font-sans pb-20 selection:bg-cyan-500/30">
      
      <AnimatePresence>
        {modal.aberto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-[#0b121f] border border-white/10 p-8 rounded-[2rem] max-w-sm w-full text-center">
              <div className={`text-3xl mb-4 ${modal.tipo === 'perigo' ? 'text-red-500' : 'text-cyan-500'}`}>{modal.tipo === 'perigo' ? '⚠️' : '💠'}</div>
              <h2 className="text-white font-black uppercase text-xs mb-2 italic tracking-widest">{modal.titulo}</h2>
              <p className="text-slate-400 text-[11px] mb-8">{modal.mensagem}</p>
              <div className="flex gap-3">
                {modal.acao ? (
                  <>
                    <button onClick={() => setModal({ aberto: false })} className="flex-1 py-3 text-[10px] font-black uppercase text-slate-500">Cancelar</button>
                    <button onClick={() => { modal.acao(); setModal({ aberto: false }); }} className="flex-1 py-3 bg-red-600 text-white text-[10px] font-black uppercase rounded-xl">Confirmar</button>
                  </>
                ) : (
                  <button onClick={() => setModal({ aberto: false })} className="w-full py-3 bg-cyan-600 text-black text-[10px] font-black uppercase rounded-xl">Entendido</button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        {modalInput.aberto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-[#0b121f] border border-cyan-500/30 p-8 rounded-[2rem] max-w-sm w-full">
              <h2 className="text-cyan-500 font-black uppercase text-xs mb-6 italic tracking-widest text-center">Definir Stack Tecnológica</h2>
              <input 
                autoFocus
                type="text" 
                value={modalInput.valor} 
                onChange={(e) => setModalInput({...modalInput, valor: e.target.value})}
                onKeyDown={(e) => e.key === 'Enter' && handleOutraLinguagem()}
                placeholder="Ex: Python, Ruby, Go..."
                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:border-cyan-500 mb-6 text-center uppercase text-xs font-bold tracking-widest"
              />
              <div className="flex gap-3">
                <button onClick={() => setModalInput({ aberto: false, valor: '' })} className="flex-1 py-3 text-[10px] font-black uppercase text-slate-500">Voltar</button>
                <button onClick={handleOutraLinguagem} className="flex-1 py-3 bg-cyan-600 text-black text-[10px] font-black uppercase rounded-xl">Aplicar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto p-4 md:p-10">
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 border-b border-white/5 pb-10 gap-6">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">SEJA BEM-VINDO, <span className="text-cyan-400">{nome}</span></h1>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-mono">{status}</p>
            </div>
          </motion.div>
          <div className="flex bg-[#0b0f1a] p-1.5 rounded-2xl border border-white/5">
            <button onClick={() => setTipoCaderno('code')} className={`px-8 py-3 rounded-xl text-[10px] font-black transition-all ${tipoCaderno === 'code' ? 'bg-cyan-500 text-black' : 'text-slate-500'}`}>CÓDIGOS</button>
            <button onClick={() => setTipoCaderno('notes')} className={`px-8 py-3 rounded-xl text-[10px] font-black transition-all ${tipoCaderno === 'notes' ? 'bg-yellow-500 text-black' : 'text-slate-500'}`}>NOTAS</button>
          </div>
        </header>

        <div className="flex flex-wrap gap-4 mb-10 justify-center">
          {tecnologias.map((tech) => (
            <button key={tech.id} onClick={() => setLinguagem(tech.id)} className={`flex flex-col items-center p-4 rounded-2xl border transition-all duration-300 ${linguagem === tech.id ? 'border-cyan-500 bg-cyan-500/10 scale-110' : 'border-white/5 opacity-40 hover:opacity-100'}`}>
              <img src={tech.icon} className="w-7 h-7 mb-2" alt={tech.nome} />
              <span className="text-[9px] font-bold uppercase">{tech.nome}</span>
            </button>
          ))}
          <button onClick={() => setModalInput({ ...modalInput, aberto: true })} className="flex flex-col items-center p-4 rounded-2xl border border-dashed border-white/20 hover:border-cyan-500 transition-all">
            <div className="w-7 h-7 mb-2 flex items-center justify-center font-bold text-xl">+</div>
            <span className="text-[9px] font-bold uppercase">OUTROS</span>
          </button>
        </div>

        <section className="mb-20">
          <motion.div layout className={`rounded-3xl border overflow-hidden bg-[#0b0f1a] ${tipoCaderno === 'code' ? 'border-cyan-500/20' : 'border-yellow-500/20'}`}>
            <div className="bg-white/5 px-8 py-4 border-b border-white/5 flex justify-between items-center">
               <span className={`text-[11px] font-black tracking-widest ${tipoCaderno === 'code' ? 'text-cyan-400' : 'text-yellow-400'}`}>MODO_{tipoCaderno.toUpperCase()} // {linguagem.toUpperCase()}</span>
               <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/40"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/40"></div>
               </div>
            </div>
            <textarea 
              value={textoNota} 
              onChange={(e) => setTextoNota(e.target.value)}
              className="w-full h-80 bg-transparent p-10 text-sm outline-none resize-none font-mono text-white placeholder:text-slate-800"
              placeholder={tipoCaderno === 'code' ? "// Inserir algoritmo..." : "Memória de sistema..."}
            />
            <div className="p-6 bg-black/40 flex justify-end gap-5 items-center">
              {editandoIndex !== null && (
                <button onClick={() => {setEditandoIndex(null); setTextoNota('')}} className="text-[10px] font-black text-red-500 uppercase">Cancelar</button>
              )}
              <button onClick={salvarRegistro} className={`px-14 py-4 rounded-2xl font-black text-xs uppercase transition-all ${tipoCaderno === 'code' ? 'bg-cyan-500 text-black' : 'bg-yellow-500 text-black'}`}>
                {editandoIndex !== null ? 'Atualizar' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        </section>

        <div className="space-y-10">
          <div className="flex items-center gap-6">
             <h2 className="text-[11px] font-black text-slate-700 tracking-[1em] uppercase">Arquivos_Salvos</h2>
             <div className="h-[1px] w-full bg-white/5"></div>
          </div>
          <AnimatePresence>
            {minhasNotas.filter(n => n.tipo === tipoCaderno).map((nota, index) => (
              <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#0b0f1a]/50 border border-white/5 rounded-3xl overflow-hidden">
                <div className="px-8 py-5 flex justify-between items-center bg-white/[0.02]">
                  <div className="flex items-center gap-4">
                    <img src={tecnologias.find(t => t.id === nota.lang)?.icon || 'https://cdn-icons-png.flaticon.com/512/2721/2721620.png'} className="w-5 h-5 opacity-50" />
                    <div>
                      <span className="text-[10px] font-black text-white uppercase tracking-tighter">{nota.lang}</span>
                      <p className="text-[8px] text-slate-600 font-mono italic">{nota.criadoEm}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => { setTextoNota(nota.texto); setLinguagem(nota.lang); setEditandoIndex(index); window.scrollTo({top:0, behavior:'smooth'})}} className="text-[10px] font-black text-cyan-500 bg-cyan-500/5 px-5 py-2.5 rounded-xl border border-cyan-500/10 transition-all">EDITAR</button>
                    <button onClick={() => confirmarExclusao(index)} className="text-[10px] font-black text-red-500 bg-red-500/5 px-5 py-2.5 rounded-xl border border-red-500/10 transition-all">APAGAR</button>
                  </div>
                </div>
                <div className="p-4 bg-black/20 font-mono">
                  {tipoCaderno === 'code' ? (
                    <SyntaxHighlighter language={nota.lang} style={vscDarkPlus} customStyle={{ background: 'transparent', padding: '1.5rem', fontSize: '13px' }}>
                      {nota.texto}
                    </SyntaxHighlighter>
                  ) : (
                    <div className="p-8 text-sm text-yellow-100/60 leading-relaxed italic border-l-2 border-yellow-500/30 ml-4 whitespace-pre-wrap">{nota.texto}</div>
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