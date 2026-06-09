'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type ModalType = 'success' | 'error' | 'warning' | 'info';

interface ModalConfig {
    title: string;
    message: string;
    icon?: string;
    type?: ModalType;
    isConfirm?: boolean;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

interface ModalContextType {
    showAlert: (config: Omit<ModalConfig, 'isConfirm' | 'onConfirm' | 'onCancel'>) => void;
    showConfirm: (config: Omit<ModalConfig, 'isConfirm'> & { onConfirm: () => void }) => void;
    closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function useModal() {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within a ModalProvider');
    }
    return context;
}

export function ModalProvider({ children }: { children: ReactNode }) {
    const [modal, setModal] = useState<ModalConfig | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    const openModal = (config: ModalConfig) => {
        setModal(config);
        setTimeout(() => setIsVisible(true), 10); // Small delay to trigger CSS transition
    };

    const closeModal = () => {
        setIsVisible(false);
        setTimeout(() => setModal(null), 300); // Wait for transition to finish before unmounting
    };

    const showAlert = (config: Omit<ModalConfig, 'isConfirm' | 'onConfirm' | 'onCancel'>) => {
        openModal({ ...config, isConfirm: false });
    };

    const showConfirm = (config: Omit<ModalConfig, 'isConfirm'> & { onConfirm: () => void }) => {
        openModal({ ...config, isConfirm: true });
    };

    const handleConfirm = () => {
        if (modal?.onConfirm) modal.onConfirm();
        closeModal();
    };

    const handleCancel = () => {
        if (modal?.onCancel) modal.onCancel();
        closeModal();
    };

    const getTypeStyles = (type: ModalType = 'info') => {
        switch (type) {
            case 'success':
                return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)' };
            case 'error':
                return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)' };
            case 'warning':
                return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)' };
            case 'info':
            default:
                return { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)' };
        }
    };

    const styles = modal ? getTypeStyles(modal.type) : getTypeStyles('info');
    
    // Default icons
    let defaultIcon = '💡';
    if (modal?.type === 'success') defaultIcon = '✅';
    if (modal?.type === 'error') defaultIcon = '❌';
    if (modal?.type === 'warning') defaultIcon = '⚠️';

    return (
        <ModalContext.Provider value={{ showAlert, showConfirm, closeModal }}>
            {children}
            
            {/* Modal Overlay */}
            {modal && (
                <div 
                    style={{ 
                        position: 'fixed', 
                        inset: 0, 
                        zIndex: 9999, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        background: 'rgba(0, 0, 0, 0.6)',
                        backdropFilter: 'blur(8px)',
                        opacity: isVisible ? 1 : 0,
                        transition: 'opacity 0.3s ease',
                        padding: '20px'
                    }}
                    onClick={closeModal} // Click outside to close
                >
                    {/* Modal Content */}
                    <div 
                        style={{
                            background: 'var(--bg-card)',
                            border: '1px solid rgba(var(--fg-rgb),0.1)',
                            borderRadius: '24px',
                            padding: '32px',
                            maxWidth: '400px',
                            width: '100%',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                            transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
                            opacity: isVisible ? 1 : 0,
                            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center'
                        }}
                        onClick={e => e.stopPropagation()} // Prevent click outside
                    >
                        <div 
                            style={{ 
                                width: '64px', 
                                height: '64px', 
                                borderRadius: '50%', 
                                background: styles.bg, 
                                border: `1px solid ${styles.border}`,
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                fontSize: '2rem',
                                marginBottom: '24px'
                            }}
                        >
                            {modal.icon || defaultIcon}
                        </div>
                        
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '12px', color: 'var(--fg)' }}>
                            {modal.title}
                        </h2>
                        
                        <p style={{ opacity: 0.7, fontSize: '1rem', lineHeight: '1.5', marginBottom: '32px', color: 'var(--bg-card)' }}>
                            {modal.message}
                        </p>
                        
                        <div style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'center' }}>
                            {modal.isConfirm ? (
                                <>
                                    <button 
                                        onClick={handleCancel}
                                        style={{ flex: 1, padding: '12px 0', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.05)', color: 'var(--fg)', border: '1px solid rgba(var(--fg-rgb),0.1)', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'}
                                    >
                                        {modal.cancelText || 'Cancel'}
                                    </button>
                                    <button 
                                        onClick={handleConfirm}
                                        style={{ flex: 1, padding: '12px 0', borderRadius: '12px', background: styles.color, color: '#000', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: 'filter 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.2)'}
                                        onMouseLeave={e => e.currentTarget.style.filter = 'brightness(1)'}
                                    >
                                        {modal.confirmText || 'Confirm'}
                                    </button>
                                </>
                            ) : (
                                <button 
                                    onClick={handleConfirm}
                                    style={{ width: '100%', padding: '14px 0', borderRadius: '12px', background: styles.color, color: '#000', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: 'filter 0.2s', fontSize: '1.05rem' }}
                                    onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.2)'}
                                    onMouseLeave={e => e.currentTarget.style.filter = 'brightness(1)'}
                                >
                                    {modal.confirmText || 'OK'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </ModalContext.Provider>
    );
}
