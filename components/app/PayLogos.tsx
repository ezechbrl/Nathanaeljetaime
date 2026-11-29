// Logos des moyens de paiement (couleurs des marques), pour l'aperçu de la boutique.
// Sur la vraie boutique Shopify, ce sont les icônes officielles de Shopify des moyens réellement activés.
const box = "inline-grid h-[24px] w-[38px] place-items-center rounded-[4px] border border-[#e5e7eb] bg-white";

export function PayLogos({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`} aria-label="Moyens de paiement acceptés">
      <span className={box} title="Visa"><svg viewBox="0 0 38 24" width="38" height="24"><text x="19" y="16.5" textAnchor="middle" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontStyle="italic" fontSize="10.5" fill="#1A1F71">VISA</text></svg></span>
      <span className={box} title="Mastercard"><svg viewBox="0 0 38 24" width="38" height="24"><circle cx="15.5" cy="12" r="7" fill="#EB001B" /><circle cx="22.5" cy="12" r="7" fill="#F79E1B" /><path d="M19 6a7 7 0 0 1 0 12a7 7 0 0 1 0-12z" fill="#FF5F00" /></svg></span>
      <span className={box} title="Carte Bancaire"><svg viewBox="0 0 38 24" width="38" height="24"><rect x="5" y="5" width="28" height="14" rx="2" fill="#1C5E9E" /><rect x="5" y="5" width="14" height="14" rx="2" fill="#2BA249" /><text x="19" y="15.5" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="8" fill="#fff">CB</text></svg></span>
      <span className={box} title="PayPal"><svg viewBox="0 0 38 24" width="38" height="24"><text x="19" y="15.5" textAnchor="middle" fontFamily="Verdana,Arial,sans-serif" fontWeight="700" fontStyle="italic" fontSize="8"><tspan fill="#003087">Pay</tspan><tspan fill="#009CDE">Pal</tspan></text></svg></span>
      <span className={`${box} !bg-black !border-black`} title="Apple Pay"><svg viewBox="0 0 38 24" width="38" height="24"><path d="M10.6 9.2c.4-.5.7-1.2.6-1.9-.6 0-1.3.4-1.7.9-.4.4-.7 1.1-.6 1.8.7 0 1.3-.3 1.7-.8zm.6 1c-.9-.1-1.7.5-2.2.5-.4 0-1.1-.5-1.9-.5-1 0-1.8.6-2.3 1.4-1 1.7-.3 4.3.7 5.7.5.7 1 1.4 1.8 1.4.7 0 1-.5 1.9-.5s1.1.5 1.9.5 1.3-.7 1.8-1.4c.5-.8.7-1.6.8-1.6-1.2-.5-1.8-2.6-.4-3.7-.5-.7-1.3-1.1-2.1-1.2z" fill="#fff" /><text x="25" y="16.2" textAnchor="middle" fontFamily="-apple-system,Arial,sans-serif" fontWeight="600" fontSize="9" fill="#fff">Pay</text></svg></span>
      <span className={box} title="Google Pay"><svg viewBox="0 0 38 24" width="38" height="24"><text x="8.5" y="16" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="10"><tspan fill="#4285F4">G</tspan></text><text x="17" y="16" fontFamily="Arial,sans-serif" fontWeight="600" fontSize="9" fill="#5F6368">Pay</text></svg></span>
    </div>
  );
}
