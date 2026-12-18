import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ShieldAlert, Mail, Lock, Key, Shield, UserCheck, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { login, switchDemoUser, users } = useAuth();

  const [email, setEmail] = useState('admin@epi.com');
  const [password, setPassword] = useState('123456');
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'login' | 'request' | 'reset'>('login');
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const success = await login(email);
    if (success) {
      onClose();
    }
  };

  const handleQuickDemoLogin = (role: 'admin' | 'operador' | 'visualizador') => {
    switchDemoUser(role);
    onClose();
  };

  const handleRequestRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.requestPasswordRecovery(recoveryEmail);
      setMsg({ type: 'success', text: res.message });
      if (res.tokenDemo) {
        setResetToken(res.tokenDemo);
        setStep('reset');
      }
    } catch (err) {
      setMsg({ type: 'error', text: (err as Error).message });
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.resetPassword(resetToken, newPassword);
      setMsg({ type: 'success', text: res.message });
      setTimeout(() => {
        setStep('login');
        setMsg(null);
      }, 2000);
    } catch (err) {
      setMsg({ type: 'error', text: (err as Error).message });
    }
  };

  return (
    <div className="fixed inset-0 bg-[#2D3624]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-[#E6E8E1]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#5A634D] hover:text-[#2C3327] font-bold"
        >
          ✕
        </button>

        {/* Logo Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#2D3624] mx-auto flex items-center justify-center text-white shadow-md border border-[#8A9A5B]/30">
            <ShieldAlert className="w-7 h-7 text-[#8A9A5B]" />
          </div>
          <h2 className="text-xl font-bold text-[#2C3327] tracking-tight">
            Acesso ao EPI Guard
          </h2>
          <p className="text-xs text-[#5A634D]">
            Sistema de Controle de Estoque de Equipamentos de Proteção
          </p>
        </div>

        {/* Quick Demo Access Bar */}
        <div className="p-3 bg-[#F1F3EE] rounded-2xl border border-[#E6E8E1] space-y-2">
          <div className="text-[11px] font-bold text-[#5A634D] uppercase tracking-wider text-center">
            Acesso Rápido com Perfis Pré-configurados
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <button
              id="demo-login-admin"
              onClick={() => handleQuickDemoLogin('admin')}
              className="p-2 bg-[#E9EDC9] hover:bg-[#E9EDC9]/80 text-[#2D3624] font-bold rounded-xl flex flex-col items-center justify-center gap-1 transition-colors text-[11px] border border-[#8A9A5B]/30"
            >
              <Shield className="w-4 h-4 text-[#8A9A5B]" />
              Admin
            </button>

            <button
              id="demo-login-operador"
              onClick={() => handleQuickDemoLogin('operador')}
              className="p-2 bg-[#F8F9F5] hover:bg-white text-[#2C3327] font-bold rounded-xl flex flex-col items-center justify-center gap-1 transition-colors text-[11px] border border-[#E6E8E1]"
            >
              <UserCheck className="w-4 h-4 text-[#8A9A5B]" />
              Operador
            </button>

            <button
              id="demo-login-vis"
              onClick={() => handleQuickDemoLogin('visualizador')}
              className="p-2 bg-[#F1F3EE] hover:bg-[#E6E8E1] text-[#5A634D] font-bold rounded-xl flex flex-col items-center justify-center gap-1 transition-colors text-[11px] border border-[#E6E8E1]"
            >
              <Layers className="w-4 h-4 text-[#5A634D]" />
              Visualizador
            </button>
          </div>
        </div>

        {/* Messages */}
        {msg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold ${
              msg.type === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-[#E9EDC9] text-[#2D3624] border border-[#8A9A5B]/30'
            }`}
          >
            {msg.text}
          </div>
        )}

        {/* Step 1: Login Form */}
        {step === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-medium text-[#2C3327] mb-1">E-mail Corporativo</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5A634D]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#F1F3EE] border border-[#E6E8E1] text-[#2C3327] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#8A9A5B]/30"
                  placeholder="admin@epi.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-medium text-[#2C3327]">Senha de Acesso</label>
                <button
                  type="button"
                  onClick={() => setStep('request')}
                  className="text-xs text-[#8A9A5B] hover:underline font-semibold"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5A634D]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#F1F3EE] border border-[#E6E8E1] text-[#2C3327] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#8A9A5B]/30"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#8A9A5B] hover:bg-[#76854E] text-white rounded-full font-bold shadow-md transition-colors flex items-center justify-center gap-2"
            >
              Entrar no Sistema <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Step 2: Request Recovery Code */}
        {step === 'request' && (
          <form onSubmit={handleRequestRecovery} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-medium text-[#2C3327] mb-1">Digite seu e-mail cadastrado</label>
              <input
                type="email"
                required
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F1F3EE] border border-[#E6E8E1] text-[#2C3327] rounded-xl"
                placeholder="admin@epi.com"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8A9A5B] hover:bg-[#76854E] text-white rounded-full font-bold shadow-xs"
            >
              Enviar Código de Recuperação
            </button>

            <button
              type="button"
              onClick={() => setStep('login')}
              className="w-full text-center text-xs text-[#5A634D] hover:underline"
            >
              Voltar ao Login
            </button>
          </form>
        )}

        {/* Step 3: Reset Password with Code */}
        {step === 'reset' && (
          <form onSubmit={handleConfirmReset} className="space-y-3 text-xs sm:text-sm">
            <div>
              <label className="block font-medium text-[#2C3327] mb-1">Código de Verificação (6 dígitos)</label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="w-full px-3 py-2 bg-[#F1F3EE] border border-[#E6E8E1] text-[#2C3327] rounded-xl font-mono text-center font-bold text-base"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2C3327] mb-1">Nova Senha</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#F1F3EE] border border-[#E6E8E1] text-[#2C3327] rounded-xl"
                placeholder="Mínimo 6 caracteres..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8A9A5B] hover:bg-[#76854E] text-white rounded-full font-bold shadow-xs"
            >
              Redefinir Senha
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
