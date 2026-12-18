import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building, Key, Mail, Shield, X } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, role } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen || !currentUser) return null;

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (newPassword.length < 6) {
      setMsg({ type: 'error', text: 'A nova senha deve possuir no mínimo 6 caracteres.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: 'A confirmação da nova senha não confere.' });
      return;
    }

    setMsg({ type: 'success', text: 'Sua senha foi alterada com sucesso!' });
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="profile-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
        <button
          onClick={onClose}
          className="profile-modal-close"
          type="button"
          aria-label="Fechar perfil"
        >
          <X size={18} />
        </button>

        <div className="profile-modal-user">
          <div className="profile-modal-avatar">
            {currentUser.name.charAt(0)}
          </div>
          <div className="profile-modal-user-details">
            <h2 id="profile-modal-title">{currentUser.name}</h2>
            <p className="profile-modal-email"><Mail size={14} /> {currentUser.email}</p>
            <div className="profile-modal-meta">
              <span className="profile-modal-role">
                <Shield size={12} />
                {currentUser.role}
              </span>
              <span className="profile-modal-department">
                <Building size={12} /> {currentUser.department || 'Geral'}
              </span>
            </div>
          </div>
        </div>

        <section className="profile-password-section">
          <h3 className="profile-password-title">
            <span><Key size={17} /></span>
            Alteração de senha
          </h3>

          {msg && (
            <div className={`profile-password-message ${msg.type}`} role={msg.type === 'error' ? 'alert' : 'status'}>
              {msg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="profile-password-form">
            <div className="profile-password-field">
              <label htmlFor="profile-current-password">Senha atual</label>
              <input
                id="profile-current-password"
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="profile-password-input"
                autoComplete="current-password"
              />
            </div>

            <div className="profile-password-field">
              <label htmlFor="profile-new-password">Nova senha</label>
              <input
                id="profile-new-password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="profile-password-input"
                placeholder="Mínimo 6 caracteres..."
                autoComplete="new-password"
              />
            </div>

            <div className="profile-password-field">
              <label htmlFor="profile-confirm-password">Confirmar nova senha</label>
              <input
                id="profile-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="profile-password-input"
                autoComplete="new-password"
              />
            </div>

            <div className="profile-password-actions">
              <button
                type="submit"
                className="btn btn-green"
              >
                Atualizar Senha
              </button>
            </div>
          </form>
        </section>
      </section>
    </div>
  );
};
