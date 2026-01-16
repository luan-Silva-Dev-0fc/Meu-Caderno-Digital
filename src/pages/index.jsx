"use client";

import { useState } from "react";
import { db } from "./api/usuarios.js";
import {
  doc,
  getDocs,
  setDoc,
  collection,
  query,
  where,
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Head from "next/head";

export default function Login() {
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [modal, setModal] = useState({ aberto: false, tipo: "", mensagem: "" });
  const router = useRouter();

  const exibirModal = (tipo, mensagem) => {
    setModal({ aberto: true, tipo, mensagem });
    if (tipo === "sucesso") {
      setTimeout(() => {
        setModal({ aberto: false, tipo: "", mensagem: "" });
        router.push("/home");
      }, 2500);
    }
  };

  const handleEntrar = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const usuariosRef = collection(db, "usuarios");
      const q = query(
        usuariosRef,
        where("nome_slug", "==", nome.toLowerCase().trim())
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        if (userData.senha === senha) {
          localStorage.setItem("usuario_id", userData.id_numerico);
          localStorage.setItem("usuario_logado", userData.nome);
          exibirModal(
            "sucesso",
            `SISTEMA: ACESSO GARANTIDO AO ID_${userData.id_numerico}.`
          );
        } else {
          exibirModal("erro", "ERRO: CHAVE DE ACESSO NÃO CONFERE.");
        }
      } else {
        exibirModal("erro", "ERRO: IDENTIFICADOR NÃO ENCONTRADO.");
      }
    } catch (err) {
      exibirModal("erro", "CRÍTICO: FALHA NA COMUNICAÇÃO COM O NÚCLEO.");
    } finally {
      setCarregando(false);
    }
  };

  const handleCadastrar = async () => {
    if (!nome || !senha)
      return exibirModal("erro", "ALERTA: DADOS INCOMPLETOS.");
    setCarregando(true);
    try {
      const idNumerico = Date.now().toString();
      const novoUsuario = {
        id_numerico: idNumerico,
        nome: nome,
        nome_slug: nome.toLowerCase().trim(),
        senha: senha,
        anotacoes: [],
      };
      await setDoc(doc(db, "usuarios", idNumerico), novoUsuario);
      exibirModal("sucesso", `SUCESSO: NOVO ID GERADO: ${idNumerico}`);
    } catch (err) {
      exibirModal("erro", "FALHA: NÃO FOI POSSÍVEL CRIAR REGISTRO.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <>
      <Head>
        <title>Meu Caderno - Login</title>
        <meta name="description" content="Acesso seguro ao sistema Meu Caderno." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="icon"
          href="https://cdn-icons-png.flaticon.com/512/2092/2092663.png"
        />
      </Head>

      <div className="min-h-screen flex items-center justify-center p-6 font-mono relative overflow-hidden bg-black">
        <div
          className="absolute inset-0 z-0 opacity-30 grayscale hover:grayscale-0 transition-all duration-1000 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')",
          }}
        ></div>

        <div className="absolute inset-0 z-1 bg-gradient-to-b from-black via-transparent to-black"></div>

        <AnimatePresence>
          {modal.aberto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4"
            >
              <motion.div
                initial={{ scale: 0.9, rotateX: 45 }}
                animate={{ scale: 1, rotateX: 0 }}
                className={`w-full max-w-sm p-10 border-t-4 ${
                  modal.tipo === "sucesso"
                    ? "border-cyan-500 bg-cyan-950/20"
                    : "border-red-500 bg-red-950/20"
                } rounded-b-[3rem] text-center shadow-[0_0_100px_rgba(0,0,0,1)]`}
              >
                <div
                  className={`text-5xl mb-6 ${
                    modal.tipo === "sucesso" ? "text-cyan-400" : "text-red-400"
                  }`}
                >
                  {modal.tipo === "sucesso" ? "💠" : "⚠️"}
                </div>
                <p className="text-xs font-black text-white uppercase tracking-[0.3em] leading-loose italic">
                  {modal.mensagem}
                </p>
                {modal.tipo === "erro" && (
                  <button
                    onClick={() => setModal({ aberto: false })}
                    className="mt-8 px-10 py-3 bg-white text-black text-[10px] font-black rounded-full hover:bg-red-500 hover:text-white transition-all"
                  >
                    REINICIAR
                  </button>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-lg"
        >
          <div className="bg-[#0b121f]/60 backdrop-blur-3xl border border-white/10 rounded-[4rem] p-12 shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

            <div className="text-center mb-16">
              <img
                src="https://cdn-icons-png.flaticon.com/512/2092/2092663.png"
                className="w-16 mx-auto mb-6 brightness-200 contrast-125 drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]"
                alt="Logo Segurança"
              />
              <h1 className="text-5xl font-black text-white italic tracking-[1px]">
                MEU CADERNO<span className="text-cyan-500">.</span>
              </h1>
              <p className="text-[10px] text-cyan-500/60 mt-4 uppercase tracking-[0.6em] font-bold">
                Acesso ao sistema
              </p>
            </div>

            <form onSubmit={handleEntrar} className="space-y-8">
              <div className="group">
                <label className="text-[10px] text-slate-500 ml-6 uppercase font-black tracking-widest group-focus-within:text-cyan-500 transition-colors">
                  Login
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-white/5 border-b-2 border-white/10 p-6 text-white outline-none focus:border-cyan-500 transition-all text-sm rounded-t-3xl mt-2"
                  placeholder="NOME OU IDENTIFICADOR"
                  required
                />
              </div>

              <div className="group">
                <label className="text-[10px] text-slate-500 ml-6 uppercase font-black tracking-widest group-focus-within:text-cyan-500 transition-colors">
                  Senha
                </label>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full bg-white/5 border-b-2 border-white/10 p-6 text-white outline-none focus:border-cyan-500 transition-all text-sm rounded-t-3xl mt-2 font-black tracking-widest"
                  placeholder="••••••••••••"
                  required
                />
              </div>

              <motion.button
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 0 30px rgba(6, 182, 212, 0.4)",
                }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-6 bg-cyan-600 text-white font-black rounded-3xl transition-all text-[12px] uppercase tracking-[0.4em] relative group overflow-hidden"
                disabled={carregando}
              >
                <span className="relative z-10">
                  {carregando ? "AUTENTICANDO..." : "EXECUTAR LOGIN"}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </motion.button>
            </form>

            <div className="mt-12 flex flex-col items-center gap-6">
              <button
                onClick={handleCadastrar}
                className="text-[10px] text-slate-400 hover:text-white transition-all uppercase font-black tracking-widest border-b border-white/5 pb-2"
              >
                [ + ] Registre Seu Identificador Aqui
              </button>

              <div className="flex gap-4">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></div>
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping delay-75"></div>
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping delay-150"></div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-between items-center px-10 text-[9px] text-slate-600 font-bold uppercase tracking-widest">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Fortaleza/CE
            </div>
            <div className="flex items-center gap-4">
              <span>WSS: Estável</span>
              <span>Latency: 14ms</span>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
