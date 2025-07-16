import React from 'react';

interface DashboardCardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, children, className = '' }) => (
    <div className={`bg-light-card dark:bg-dark-card p-4 md:p-6 rounded-lg shadow-lg border border-border ${className}`}>
        <h2 className="text-xl font-bold text-primary mb-4">{title}</h2>
        {children}
    </div>
);

export default React.memo(DashboardCard);