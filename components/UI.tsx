import React from 'react';

// --- Card ---
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, action, ...props }) => (
  <div className={`bg-metallic-800 border border-gold-900/50 rounded-xl overflow-hidden shadow-lg shadow-black/50 ${className}`} {...props}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-gold-900/30 flex justify-between items-center bg-gradient-to-r from-metallic-800 to-metallic-900">
        {title && <h3 className="text-gold-400 font-serif text-lg font-bold tracking-wide">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', icon, ...props }) => {
  const baseStyle = "flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-gradient-to-r from-gold-500 to-gold-700 text-black font-bold hover:shadow-[0_0_15px_rgba(230,167,21,0.4)] border-none",
    secondary: "bg-metallic-700 text-gold-100 border border-metallic-600 hover:bg-metallic-600",
    danger: "bg-red-900/20 text-red-400 border border-red-900/50 hover:bg-red-900/40",
    outline: "bg-transparent border border-gold-500/50 text-gold-400 hover:bg-gold-500/10"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {icon}
      {children}
    </button>
  );
};

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => (
  <div className="mb-4 w-full">
    {label && <label className="block text-xs font-medium text-gold-500/80 uppercase tracking-wider mb-1.5 ml-1">{label}</label>}
    <input
      className={`w-full bg-metallic-900/50 border border-gold-900/50 rounded-lg px-4 py-3 text-gold-100 placeholder-gold-900/50 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all backdrop-blur-sm ${className}`}
      {...props}
    />
  </div>
);

// --- Select ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, options, className = '', ...props }) => (
  <div className="mb-4 w-full">
    {label && <label className="block text-xs font-medium text-gold-500/80 uppercase tracking-wider mb-1.5 ml-1">{label}</label>}
    <select
      className={`w-full bg-metallic-900/50 border border-gold-900/50 rounded-lg px-4 py-3 text-gold-100 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all backdrop-blur-sm appearance-none cursor-pointer ${className}`}
      {...props}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value} className="bg-metallic-900 text-gold-100">
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

// --- Badge ---
export const Badge: React.FC<{ children: React.ReactNode; variant?: 'gold' | 'orange' | 'green' | 'red' }> = ({ children, variant = 'gold' }) => {
  const styles = {
    gold: "bg-gold-500/10 text-gold-400 border-gold-500/30",
    orange: "bg-orange-500/10 text-orange-400 border-orange-500/30",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    red: "bg-red-500/10 text-red-400 border-red-500/30"
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[variant]} inline-flex items-center`}>
      {children}
    </span>
  );
};