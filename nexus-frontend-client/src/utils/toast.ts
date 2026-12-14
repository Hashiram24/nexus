// Simple toast notification system
type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  duration?: number;
}

function createToast(message: string, type: ToastType, options: ToastOptions = {}) {
  const { duration = 3500 } = options;
  const existing = document.getElementById('nexus-toast-container');
  let container = existing;
  if (!container) {
    container = document.createElement('div');
    container.id = 'nexus-toast-container';
    container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;';
    document.body.appendChild(container);
  }

  const colors: Record<ToastType, string> = {
    success: '#10b981',
    error: '#ef4444',
    info: '#6366f1',
    warning: '#f59e0b',
  };
  const icons: Record<ToastType, string> = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠',
  };

  const toast = document.createElement('div');
  toast.style.cssText = `
    display:flex;align-items:center;gap:10px;padding:12px 16px;background:white;
    border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.12);border-left:4px solid ${colors[type]};
    min-width:280px;max-width:380px;animation:slideIn 0.3s ease;font-family:inherit;
  `;
  const icon = document.createElement('span');
  icon.style.cssText = `width:20px;height:20px;border-radius:50%;background:${colors[type]};color:white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:bold;flex-shrink:0;`;
  icon.textContent = icons[type];
  const text = document.createElement('span');
  text.style.cssText = 'font-size:14px;color:#374151;font-weight:500;flex:1;';
  text.textContent = message;
  const close = document.createElement('button');
  close.textContent = '×';
  close.style.cssText = 'background:none;border:none;color:#9ca3af;font-size:18px;cursor:pointer;padding:0;line-height:1;flex-shrink:0;';
  close.onclick = () => remove();

  toast.append(icon, text, close);
  container.appendChild(toast);

  const style = document.getElementById('toast-style');
  if (!style) {
    const s = document.createElement('style');
    s.id = 'toast-style';
    s.textContent = '@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}@keyframes slideOut{from{transform:translateX(0);opacity:1}to{transform:translateX(120%);opacity:0}}';
    document.head.appendChild(s);
  }

  const remove = () => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  };
  const timer = setTimeout(remove, duration);
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => setTimeout(remove, 1000));
}

export const toast = {
  success: (msg: string, opts?: ToastOptions) => createToast(msg, 'success', opts),
  error: (msg: string, opts?: ToastOptions) => createToast(msg, 'error', opts),
  info: (msg: string, opts?: ToastOptions) => createToast(msg, 'info', opts),
  warning: (msg: string, opts?: ToastOptions) => createToast(msg, 'warning', opts),
};
