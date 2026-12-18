import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FormulaEpiLogo } from './FormulaEpiLogo';
import { api } from '../services/api';
import {
  Mail,
  Lock,
  ArrowRight,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  Database,
  Server,
  AlertCircle
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Recovery States
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'login' | 'request' | 'reset'>('login');
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (!success) {
        setMsg({ type: 'error', text: 'Credenciais inválidas. Verifique seu e-mail e senha.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: (err as Error).message || 'Erro ao realizar login.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setIsLoading(true);
    try {
      const res = await api.requestPasswordRecovery(recoveryEmail);
      setMsg({ type: 'success', text: res.message });
      if (res.tokenDemo) {
        setResetToken(res.tokenDemo);
        setStep('reset');
      }
    } catch (err) {
      setMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setIsLoading(true);
    try {
      const res = await api.resetPassword(resetToken, newPassword);
      setMsg({ type: 'success', text: res.message });
      setTimeout(() => {
        setStep('login');
        setMsg(null);
      }, 2000);
    } catch (err) {
      setMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(145deg, #07152B 0%, #0F2C59 50%, #091E3D 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative',
      overflowX: 'hidden',
      boxSizing: 'border-box',
    }}>
      {/* Glow Effects */}
      <div style={{
        position: 'absolute', top: -100, left: -100, width: 450, height: 450,
        background: 'radial-gradient(circle, rgba(5,150,105,0.2) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: -100, right: -100, width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(15,44,89,0.4) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <header style={{
        width: '100%',
        maxWidth: 1200,
        margin: '0 auto',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: 10,
      }}>
        <FormulaEpiLogo size="lg" variant="full" theme="dark" />
   
      </header>

      {/* Main Container */}
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: 1200,
        margin: '0 auto',
        boxSizing: 'border-box',
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 48,
          width: '100%',
        }}>
          {/* Left Text */}
          <div style={{ flex: '1 1 450px', maxWidth: 560 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 99,
              background: 'rgba(5, 150, 105, 0.15)',
              border: '1px solid rgba(5, 150, 105, 0.3)',
              color: '#34d399',
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 20,
            }}>
              <Shield size={14} />
              Gestão Segura de Equipamentos de Proteção
            </div>

            <h1 style={{
              fontSize: 'clamp(2rem, 4vw, 3.2rem)',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              margin: '0 0 16px 0',
              color: '#ffffff',
            }}>
              Controle Inteligente de <br />
              <span style={{ color: '#34d399' }}>Estoque de EPIs</span>
            </h1>

            <p style={{
              fontSize: 15,
              color: '#94a3b8',
              lineHeight: 1.6,
              marginBottom: 32,
            }}>
              Gerencie movimentações de entrada e saída, monitore o estoque mínimo em tempo real, receba alertas automáticos por e-mail e exporte relatórios gerenciais em PDF/Excel.
            </p>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
         
            </div>
          </div>

          {/* Right Card */}
          <div style={{
            flex: '1 1 380px',
            maxWidth: 440,
            width: '100%',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: 24,
            padding: 32,
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(16px)',
            boxSizing: 'border-box',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px 0', color: '#ffffff' }}>
                {step === 'login' && 'Acesso ao Sistema'}
                {step === 'request' && 'Recuperar Senha'}
                {step === 'reset' && 'Redefinir Senha'}
              </h2>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
                {step === 'login' && 'Digite suas credenciais para acessar o painel.'}
                {step === 'request' && 'Informe seu e-mail para receber o código.'}
                {step === 'reset' && 'Digite o código recebido e a nova senha.'}
              </p>
            </div>

            {msg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: msg.type === 'error' ? 'rgba(220, 38, 38, 0.15)' : 'rgba(5, 150, 105, 0.15)',
                border: `1px solid ${msg.type === 'error' ? 'rgba(220, 38, 38, 0.3)' : 'rgba(5, 150, 105, 0.3)'}`,
                color: msg.type === 'error' ? '#fca5a5' : '#6ee7b7',
              }}>
                {msg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{msg.text}</span>
              </div>
            )}

            {step === 'login' && (
              <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
                    E-mail Corporativo
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@epi.com"
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        background: '#070d19',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: 12,
                        color: '#ffffff',
                        fontSize: 14,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#cbd5e1' }}>
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => setStep('request')}
                      style={{ background: 'none', border: 'none', color: '#34d399', fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      style={{
                        width: '100%',
                        padding: '12px 42px 12px 42px',
                        background: '#070d19',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: 12,
                        color: '#ffffff',
                        fontSize: 14,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 0 }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#94a3b8' }}>
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{ accentColor: '#059669', cursor: 'pointer' }}
                  />
                  <label htmlFor="rememberMe" style={{ cursor: 'pointer' }}>Manter conectado</label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    border: 'none',
                    borderRadius: 12,
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(5, 150, 105, 0.4)',
                    marginTop: 8,
                  }}
                >
                  {isLoading ? 'Entrando...' : <>Acessar Sistema FORMULA EPI <ArrowRight size={16} /></>}
                </button>
              </form>
            )}

            {step === 'request' && (
              <form onSubmit={handleRequestRecovery} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
                    E-mail Cadastrado
                  </label>
                  <input
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="admin@epi.com"
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#070d19',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 12,
                      color: '#ffffff',
                      fontSize: 14,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: '#059669',
                    border: 'none',
                    borderRadius: 12,
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Enviar Código
                </button>

                <button
                  type="button"
                  onClick={() => { setStep('login'); setMsg(null); }}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}
                >
                  ← Voltar ao Login
                </button>
              </form>
            )}

            {step === 'reset' && (
              <form onSubmit={handleConfirmReset} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
                    Código de Verificação
                  </label>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#070d19',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 12,
                      color: '#ffffff',
                      fontSize: 16,
                      fontWeight: 'bold',
                      textAlign: 'center',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
                    Nova Senha
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#070d19',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 12,
                      color: '#ffffff',
                      fontSize: 14,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: '#059669',
                    border: 'none',
                    borderRadius: 12,
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Redefinir Senha
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        width: '100%',
        maxWidth: 1200,
        margin: '0 auto',
        padding: '20px 24px',
        textAlign: 'center',
        fontSize: 12,
        color: '#64748b',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        zIndex: 10,
      }}>
        © {new Date().getFullYear()} FORMULA EPI — Sistema de Gestão de Estoque de EPIs. Todos os direitos reservados.
      </footer>
    </div>
  );
};
