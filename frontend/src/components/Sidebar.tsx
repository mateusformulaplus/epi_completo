import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Package, ArrowDownUp, AlertOctagon,
  History, FileSpreadsheet, Users, ShieldCheck,
  X, FlaskConical, PanelLeftClose, PanelLeftOpen,
  ChevronDown, ClipboardList, type LucideIcon,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab, setActiveTab, isOpen = false, onClose,
}) => {
  const { isAdmin, epis } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const activeGroup = activeTab.startsWith('formula-') || activeTab === 'formulas-retiradas' ? 'formulas' : 'epis';
  const [openGroup, setOpenGroup] = useState(activeGroup);

  useEffect(() => setOpenGroup(activeGroup), [activeGroup]);

  const low  = epis.filter((e) => e.status === 'low').length;
  const out  = epis.filter((e) => e.status === 'out_of_stock').length;
  const alerts = low + out;

  const navGroups: { id: string; label: string; icon: LucideIcon; items: { id: string; label: string; icon: LucideIcon; badge?: string | number | null; badgeStyle?: string }[] }[] = [
    {
      id: 'epis', label: 'EPIs', icon: Package, items: [
        { id: 'dashboard', label: 'Painel Principal', icon: LayoutDashboard },
        { id: 'epis', label: 'Estoque de EPIs', icon: Package, badge: epis.length, badgeStyle: 'neutral' },
        { id: 'movements', label: 'Movimentações', icon: ArrowDownUp },
        { id: 'alerts', label: 'Central de Alertas', icon: AlertOctagon, badge: alerts || null, badgeStyle: out > 0 ? 'danger' : 'warning' },
        { id: 'audit', label: 'Trilha de Auditoria', icon: History },
        { id: 'reports', label: 'Relatórios PDF/Excel', icon: FileSpreadsheet },
        ...(isAdmin ? [{ id: 'users', label: 'Gestão de Usuários', icon: Users, badge: 'Admin', badgeStyle: 'success' }] : []),
      ],
    },
    {
      id: 'formulas', label: 'Matéria-prima', icon: FlaskConical, items: [
        { id: 'formula-dashboard', label: 'Painel Principal', icon: LayoutDashboard },
        { id: 'formulas-retiradas', label: 'Cadastro', icon: ClipboardList },
        { id: 'formula-movements', label: 'Entrada e retirada', icon: ArrowDownUp },
        { id: 'formula-history', label: 'Histórico', icon: History },
        { id: 'formula-audit', label: 'Auditoria', icon: ShieldCheck },
        { id: 'formula-reports', label: 'Relatórios', icon: FileSpreadsheet },
      ],
    },
  ];

  const badgeBg: Record<string, string> = {
    danger:  '#DC2626',
    warning: '#D97706',
    success: '#059669',
    neutral: 'rgba(255,255,255,0.15)',
  };

  const SidebarContent: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => (
    <aside className={`sidebar ${collapsed ? 'sidebar-compact' : ''}`}>
      <div className="sidebar-inner">

        <div className="sidebar-topbar">
          <span className="sidebar-topbar-label hide-mobile">Navegação</span>
          <span className="sidebar-topbar-label show-mobile">Menu</span>
          <button
            type="button"
            className="sidebar-collapse-btn hide-mobile"
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            onClick={() => setIsCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
          <button type="button" className="sidebar-close-btn show-mobile" onClick={onClose} aria-label="Fechar menu">
            <X size={18} />
          </button>
        </div>

        {/* Nav section */}
        <nav className="sidebar-nav">
          {navGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = openGroup === group.id;
            const hasActiveItem = group.items.some((item) => item.id === activeTab);
            return (
              <div className="nav-group" key={group.id}>
                <button
                  type="button"
                  className={`nav-item nav-group-toggle ${hasActiveItem ? 'nav-group-active' : ''}`}
                  aria-expanded={isExpanded}
                  aria-controls={`nav-${group.id}-submenu`}
                  title={collapsed ? group.label : undefined}
                  onClick={() => setOpenGroup((current) => current === group.id ? '' : group.id)}
                >
                  <span className="nav-item-left"><GroupIcon size={16} /><span className="nav-item-copy">{group.label}{group.id === 'formulas' && <span className="nav-new-tag">Novo</span>}</span></span>
                  <ChevronDown className={`nav-group-chevron ${isExpanded ? 'expanded' : ''}`} size={14} />
                </button>
                {isExpanded && <div className="nav-submenu" id={`nav-${group.id}-submenu`}>
                  {group.items.map((item, index) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        id={`nav-${item.id}-btn`}
                        onClick={() => setActiveTab(item.id)}
                        className={`nav-item nav-subitem ${collapsed ? 'nav-item-collapsed' : ''} ${isActive ? 'active' : ''} slide-in-l d-${Math.min(index + 1, 6)}`}
                        title={collapsed ? item.label : undefined}
                      >
                        <span className="nav-item-left"><Icon size={15} style={{ opacity: isActive ? 1 : 0.7, flexShrink: 0 }} /><span className="nav-item-copy">{item.label}</span></span>
                        {item.badge != null && <span className={`nav-badge ${item.badgeStyle ? `nav-badge-${item.badgeStyle}` : ''}`}>{item.badge}</span>}
                      </button>
                    );
                  })}
                </div>}
              </div>
            );
          })}
        </nav>

        {/* Footer */}
     
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop: always visible */}
      <div className={`hide-mobile sidebar-desktop ${isCollapsed ? 'collapsed' : ''}`}>
        <SidebarContent collapsed={isCollapsed} />
      </div>

      {/* Mobile: drawer */}
      {isOpen && (
        <div
          className="show-mobile"
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex',
          }}
        >
          <div style={{ position: 'relative', zIndex: 1 }} onClick={e => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
};
