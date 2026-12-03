import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle, AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  FileText, Info, Search, UploadCloud, X,
} from 'lucide-react';
import { useApp, STATUS_COLORS } from './store.jsx';

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, children, className = '', ...props }) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${className}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} aria-hidden="true" />}
      <span>{children}</span>
      {IconRight && <IconRight size={size === 'sm' ? 15 : 17} strokeWidth={2} aria-hidden="true" />}
    </button>
  );
}
export function LinkButton({ children, className = '', ...props }) {
  return <button className={`link-btn ${className}`} {...props}>{children}</button>;
}
export function IconButton({ icon: Icon, label, className = '', ...props }) {
  return <button className={`icon-btn ${className}`} aria-label={label} title={label} {...props}><Icon size={18} strokeWidth={2} /></button>;
}
export function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>;
}
export function StatusPill({ status, label }) {
  const tone = STATUS_COLORS[status] || 'neutral';
  const text = label || String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return <Badge tone={tone}>{text}</Badge>;
}
export function Card({ children, className = '', ...props }) {
  return <div className={`card ${className}`} {...props}>{children}</div>;
}
export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="card-header">
      <div className="card-header-text">
        {Icon && <span className="card-header-icon"><Icon size={18} /></span>}
        <div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
      </div>
      {action && <div className="card-header-action">{action}</div>}
    </div>
  );
}
export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="section-title">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action && <div>{action}</div>}
    </div>
  );
}
export function Field({ label, hint, error, required, htmlFor, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={htmlFor}>{label}{required && <span className="req"> *</span>}</label>}
      {children}
      {error ? <span className="field-error"><AlertCircle size={13} /> {error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
export function TextInput({ className = '', ...props }) { return <input className={`input ${className}`} {...props} />; }
export function TextArea({ className = '', rows = 4, ...props }) { return <textarea className={`input textarea ${className}`} rows={rows} {...props} />; }
export function Select({ className = '', children, ...props }) {
  return <div className="select-wrap"><select className={`input select ${className}`} {...props}>{children}</select><ChevronDown size={16} aria-hidden="true" /></div>;
}
export function Checkbox({ label, description, className = '', ...props }) {
  return (
    <label className={`checkbox ${className}`}>
      <input type="checkbox" {...props} />
      <span className="checkbox-box"><Check size={13} strokeWidth={3} /></span>
      <span className="checkbox-text"><span>{label}</span>{description && <small>{description}</small>}</span>
    </label>
  );
}
export function SearchInput({ value, onChange, placeholder = 'Search', className = '', ...props }) {
  return (
    <div className={`search-input ${className}`}>
      <Search size={17} aria-hidden="true" />
      <input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} {...props} />
      {value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><X size={15} /></button>}
    </div>
  );
}
export function Tabs({ tabs, value, onChange, className = '', style }) {
  return (
    <div className={`tabs ${className}`} style={style} role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={`tab ${value === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          {t.label}{t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><IconButton icon={X} label="Close" onClick={onClose} /></div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
export function ConfirmDialog({ open, onClose, title, message, confirmLabel = 'Confirm', destructive = false, onConfirm, requireReason = false, reasonLabel = 'Reason' }) {
  const [reason, setReason] = useState('');
  useEffect(() => { if (open) setReason(''); }, [open]);
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm" footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={destructive ? 'danger' : 'primary'} disabled={requireReason && !reason.trim()} onClick={() => { onConfirm(reason.trim()); onClose(); }}>{confirmLabel}</Button>
      </>
    }>
      <div className="confirm-icon">{destructive ? <AlertTriangle size={24} /> : <Info size={24} />}</div>
      <p className="confirm-message">{message}</p>
      {requireReason && <Field label={reasonLabel} required htmlFor="confirm-reason"><TextArea id="confirm-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter a reason" /></Field>}
    </Modal>
  );
}
export function Drawer({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="drawer-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer-head"><h2>{title}</h2><IconButton icon={X} label="Close filters" onClick={onClose} /></div>
        <div className="drawer-body">{children}</div>
        {footer && <div className="drawer-foot">{footer}</div>}
      </aside>
    </div>
  );
}
export function ToastHost() {
  const { toasts, dismissToast } = useApp();
  const iconFor = { success: CheckCircle2, error: AlertCircle, info: Info, warning: AlertTriangle };
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {toasts.map((t) => {
        const Icon = iconFor[t.type] || Info;
        return <div key={t.id} className={`toast toast-${t.type}`}><Icon size={18} /><span>{t.message}</span><button aria-label="Dismiss" onClick={() => dismissToast(t.id)}><X size={15} /></button></div>;
      })}
    </div>
  );
}
export function EmptyState({ icon: Icon = FileText, title, description, action, compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'compact' : ''}`}>
      <span className="empty-icon"><Icon size={compact ? 24 : 30} /></span>
      <h3>{title}</h3>{description && <p>{description}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state error-state">
      <span className="empty-icon"><AlertCircle size={30} /></span>
      <h3>Something went wrong</h3><p>{message || 'We could not load this content. Please try again.'}</p>
      {onRetry && <Button variant="secondary" icon={Info} onClick={onRetry}>Try again</Button>}
    </div>
  );
}
export function SkeletonCards({ count = 3 }) {
  return <div className="skeleton-list">{Array.from({ length: count }).map((_, i) => <div key={i} className="skeleton-card"><div className="sk sk-title" /><div className="sk sk-line" /><div className="sk sk-line short" /><div className="sk sk-button" /></div>)}</div>;
}
export function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (total === 0) return null;
  return (
    <div className="pagination">
      <span>Page {page} of {pages}</span>
      <div className="pagination-buttons">
        <IconButton icon={ChevronLeft} label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} />
        {Array.from({ length: pages }).slice(0, 8).map((_, i) => <button key={i} className={`page-num ${page === i + 1 ? 'active' : ''}`} onClick={() => onChange(i + 1)}>{i + 1}</button>)}
        <IconButton icon={ChevronRight} label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} />
      </div>
    </div>
  );
}
export function Stepper({ steps, current }) {
  return (
    <ol className="stepper">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <span className="step-num">{i < current ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
          <span className="step-label">{s}</span>
        </li>
      ))}
    </ol>
  );
}
export function Timeline({ items }) {
  if (!items?.length) return <p className="muted">No activity recorded yet.</p>;
  return (
    <ol className="timeline">
      {items.map((item, i) => (
        <li key={i} className={i === 0 ? 'latest' : ''}>
          <div><strong>{item.label}</strong><time>{new Date(item.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>{item.note && <p>{item.note}</p>}</div>
        </li>
      ))}
    </ol>
  );
}
export function FileUpload({ label, hint, accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png', value, onChange, error }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (progress <= 0 || progress >= 100) return;
    const t = setInterval(() => setProgress((p) => Math.min(100, p + 20 + Math.round(Math.random() * 15))), 180);
    return () => clearInterval(t);
  }, [progress]);
  useEffect(() => { if (progress === 100 && inputRef.current?.files?.[0]) { onChange(inputRef.current.files[0].name); setProgress(0); } }, [progress, onChange]);
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={(e) => { if (e.target.files?.[0]) setProgress(1); }} />
      {!value && progress === 0 ? (
        <button type="button" className={`upload-zone ${error ? 'has-error' : ''}`} onClick={() => inputRef.current?.click()}>
          <UploadCloud size={26} /><strong>Choose a file or drag it here</strong><span>{hint || 'PDF, DOC, JPG or PNG / max 10 MB'}</span>
        </button>
      ) : progress > 0 && progress < 100 ? (
        <div className="upload-progress"><FileText size={18} /><div><div className="progress-track"><div style={{ width: `${progress}%` }} /></div><small>Uploading {progress}%</small></div></div>
      ) : (
        <div className="uploaded-file"><FileText size={19} /><div><strong>{value}</strong><span>Uploaded / private and secure</span></div><Button type="button" size="sm" variant="ghost" onClick={() => inputRef.current?.click()}>Replace</Button><IconButton icon={X} label="Remove file" onClick={() => { onChange(''); if (inputRef.current) inputRef.current.value = ''; }} /></div>
      )}
      {error && <span className="field-error"><AlertCircle size={13} /> {error}</span>}
    </div>
  );
}
export function Avatar({ name = '', logo = '', size = 'md' }) {
  const initials = logo || name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{initials}</span>;
}
export function InfoRow({ label, children }) {
  return <div className="info-row"><dt>{label}</dt><dd>{children ?? 'Not provided'}</dd></div>;
}
export function Callout({ tone = 'info', icon: Icon = Info, title, children, action, style }) {
  return (
    <div className={`callout callout-${tone}`} style={style}>
      <Icon size={19} className="callout-icon" />
      <div className="callout-text"><strong>{title}</strong>{children && <p>{children}</p>}</div>
      {action && <div className="callout-action">{action}</div>}
    </div>
  );
}
export function StatCard({ label, value, hint, icon: Icon, tone = 'blue' }) {
  return (
    <Card className="stat-card">
      <div className={`stat-icon stat-${tone}`}><Icon size={20} /></div>
      <div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong>{hint && <small className="stat-hint">{hint}</small>}</div>
    </Card>
  );
}
export function Table({ children, className = '' }) {
  return <div className={`table-wrap ${className}`}><table>{children}</table></div>;
}
export function Breadcrumb({ items }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb">{items.map((item, i) => <span key={i}>{i > 0 && <ChevronRight size={13} />}{item.onClick ? <button onClick={item.onClick}>{item.label}</button> : <span>{item.label}</span>}</span>)}</nav>;
}
export function Accordion({ items }) {
  const [open, setOpen] = useState(null);
  return <div className="accordion">{items.map((item, i) => (
    <div className={`accordion-item ${open === i ? 'open' : ''}`} key={i}>
      <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{item.q}<ChevronDown size={18} /></button>
      {open === i && <div className="accordion-panel"><p>{item.a}</p></div>}
    </div>
  ))}</div>;
}
