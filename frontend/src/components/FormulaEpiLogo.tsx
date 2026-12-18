
import React  from 'react';
import "@/assets/logo_formulaEpi.png"
import logoFormulaEpi from "@/assets/logo_formulaEpi.png";
import logoFormulaEpiBranca from "@/assets/logo_sem_fundo.png";

interface FormulaEpiLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
}

export const FormulaEpiLogo: React.FC<FormulaEpiLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  theme = 'light',
}) => {
  const iconSizes = {
    sm: 'h-7 w-auto',
    md: 'h-9 w-auto',
    lg: 'h-11 w-auto',
    xl: 'h-16 w-auto',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  const navyColor = theme === 'dark' ? '#FFFFFF' : '#0F2C59';
  const greenColor = '#059669';

  return (
    <div className={`flex items-center gap-2.5 ${className} select-none`}>
      {/* High precision SVG Emblem matching the FORMULA EPI logo */}
      <div className={`relative flex items-center shrink-0 ${iconSizes[size]}`}>
      
      </div>
{variant === "full" && (
<div
  style={{
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "center",
  }}
>
  <div

  >
  <img
  src={size === "lg" ? logoFormulaEpiBranca : logoFormulaEpi}
  alt="Formula EPI"
  style={{
    height:
      size === "sm"
        ? 28
        : size === "md"
        ? 40
        : size === "lg"
        ? 90
        : 64,
    width: "auto",
    display: "block",
  }}
/>
  </div>

</div>
)}
    </div>
  );
};
