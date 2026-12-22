'use client';
export const PrintButton = () => <button type="button" className="ah-btn ah-btn-primary ah-btn-sm" onClick={() => window.print()} style={{ justifySelf: 'start' }}><span>Print / save PDF</span></button>;
